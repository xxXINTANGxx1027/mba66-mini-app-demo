"""MBA66 圣诞祝福 · AI 双人视频后台（参考实现：演示期跑在 Seeder 的 Mac 上，正式版请搬到 MBA66 服务器）。

流程：手机传「你的照片 + 选的女友 + 祝福字卡(透明 PNG)」→ PixVerse v6 reference-to-video
（两张参考图一起放进去，直接出两人同框、她开口说祝福的竖屏视频）→ ffmpeg 裁成 720x1280、盖上字卡、保留声音。

只用标准库 + opencv（转图）+ ffmpeg。密钥只从同目录 .env 读（格式见 .env.example），不要提交 .env。
"""
import base64, json, os, re, subprocess, threading, time, urllib.request, urllib.error, uuid
from datetime import date
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).resolve().parent
DEMO = HERE.parent   # 仓库根目录（assets/ 在这里）
OUT = HERE / "out"; OUT.mkdir(exist_ok=True)
BASE = "https://tokenhub-intl.tencentcloudmaas.com/v1/wand/pixverse"
MODEL, DURATION, QUALITY = "pixverse-video-v6.0", 8, "720p"   # 8 秒 ≈ 0.43 美元
DAILY_CAP = int(os.environ.get("XMAS_DAILY_CAP", "40"))          # 公网地址谁都能打，先封顶
GIRLS = {"bunny", "neko", "maid", "summer"}
FAIL = {6: "Deleted", 7: "ModerationFailed", 8: "GenerationFailed"}


def api_key() -> str:
    for env in (HERE / ".env",):
        if env.exists():
            m = re.search(r"^TOKENHUB_API_KEY=(.+)$", env.read_text(), re.M)
            if m and m.group(1).strip():
                return m.group(1).strip().strip('"')
    return ""   # 只用模板换脸（/api/swap）可以不填；PixVerse（/api/xmas）才需要


KEY = api_key()


# ── 模板换脸（腾讯云国际站 人脸融合 · 视频换脸）：模板视频固定，只把用户的脸换进男生那张脸 ──
ENVS = (HERE / ".env",)


def env(key: str) -> str:
    """每次现读：XT 在控制台拿到素材 ID 填进 xmas-ai/.env 后不用重启"""
    for f in ENVS:
        if f.exists():
            m = re.search(rf"^{key}=(.+)$", f.read_text(), re.M)
            if m and m.group(1).strip().strip('"'): return m.group(1).strip().strip('"')
    return ""


def swap_model(girl: str) -> str: return env(f"SWAP_MODEL_{girl.upper()}")   # 每位女生一条圣诞模板的素材 ID


def tc_call(action: str, params: dict) -> dict:
    from tencentcloud.common import credential
    from tencentcloud.common.common_client import CommonClient
    from tencentcloud.common.profile.client_profile import ClientProfile
    from tencentcloud.common.profile.http_profile import HttpProfile
    c = CommonClient("facefusion", "2022-09-27", credential.Credential(env("TENCENTCLOUD_SECRET_ID"), env("TENCENTCLOUD_SECRET_KEY")),
                     "ap-singapore", ClientProfile(httpProfile=HttpProfile(endpoint="facefusion.intl.tencentcloudapi.com")))
    return c.call_json(action, params)["Response"]
JOBS: dict[str, dict] = {}
LOCK = threading.Lock()
COUNT = {"day": "", "n": 0}


def http(method, url, body=None):
    req = urllib.request.Request(url, data=json.dumps(body).encode() if body else None, method=method,
                                 headers={"Authorization": f"Bearer {KEY}", "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        return {"ErrCode": e.code, "ErrMsg": e.read().decode(errors="replace")[:300]}


def jpg_b64(img, max_side=1280) -> str:
    h, w = img.shape[:2]; k = min(1.0, max_side / max(h, w))
    if k < 1: img = cv2.resize(img, (int(w * k), int(h * k)), interpolation=cv2.INTER_AREA)
    ok, buf = cv2.imencode(".jpg", img, [cv2.IMWRITE_JPEG_QUALITY, 90]); assert ok
    return base64.b64encode(buf.tobytes()).decode()


def data_url_bytes(u: str) -> bytes:
    return base64.b64decode(u.split(",", 1)[1] if u.startswith("data:") else u)


def build_prompt(lang: str, to: str, line: str) -> str:
    # 他先说选的祝福，她挽着他补一句 Merry Christmas（不分语言）；to 不念出来，字卡上有
    say = f"用普通话、低沉的成年男声，清楚自然地说：「{line}」" if lang != "en" else f"用英文、低沉的成年男声，清楚自然地说：“{line}”"
    return (
        "@me 是参考照片里的这个男生（用户本人），@her 是参考照片里穿红色圣诞装的女生。"
        "两个人并肩站在温馨的圣诞节客厅里，背后是挂满暖色彩灯的圣诞树，窗外下着小雪。"
        "两人的长相、脸型、发型、五官、服装都和各自的参考照片完全一样。"
        f"一开始男生看着镜头，{say}，说话时女生安静地微笑，不说话。"
        "男生说完后，女生亲昵地挽住他的手臂，头轻轻靠向他，看着镜头用甜美的女声说：“Merry Christmas!”，然后两人一起向镜头挥手微笑。"
        "先男声后女声，两人不同时说话，嘴型清晰。竖屏构图，两人上半身都完整在画面里，固定机位，不推拉镜头。没有字幕，没有旁白，轻柔的圣诞背景音乐。"
    )


def compose(raw: Path, overlay: Path | None, dst: Path):
    vf = "scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,setsar=1"
    cmd = ["ffmpeg", "-loglevel", "error", "-y", "-i", str(raw)]
    if overlay:
        cmd += ["-i", str(overlay), "-filter_complex", f"[0:v]{vf}[b];[b][1:v]overlay=0:0[v]", "-map", "[v]", "-map", "0:a?"]
    else:
        cmd += ["-vf", vf]
    cmd += ["-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-movflags", "+faststart", str(dst)]
    subprocess.run(cmd, check=True)


def run(jid: str, body: dict):
    job = JOBS[jid]
    try:
        me = cv2.imdecode(np.frombuffer(data_url_bytes(body["me"]), np.uint8), cv2.IMREAD_COLOR)
        her = cv2.imread(str(DEMO / f"assets/img/xmas-{body['girl']}.webp"), cv2.IMREAD_COLOR)
        if me is None or her is None: raise ValueError("照片读不了")
        overlay = None
        if body.get("overlay"):
            overlay = OUT / f"{jid}-overlay.png"; overlay.write_bytes(data_url_bytes(body["overlay"]))
        resp = http("POST", f"{BASE}/reference-to-video", {
            "model": MODEL, "prompt": build_prompt(body.get("lang", "zh"), body.get("to", ""), body.get("line", "圣诞快乐！")),
            "image_references": [{"img_id": jpg_b64(me), "type": "subject", "ref_name": "me"},
                                 {"img_id": jpg_b64(her), "type": "subject", "ref_name": "her"}],
            "duration": DURATION, "quality": QUALITY, "aspect_ratio": "9:16", "generate_audio_switch": True})
        if resp.get("ErrCode") != 0: raise RuntimeError(f"提交失败 {resp.get('ErrCode')} {resp.get('ErrMsg')}")
        tid = resp["Resp"]["video_id"]; job.update(status="generating", task=tid)
        t0 = time.time()
        while True:
            time.sleep(5)
            r = http("GET", f"{BASE}/tasks/{tid}")
            st = (r.get("Resp") or {}).get("status")
            if r.get("ErrCode") == 0 and st == 1: url = r["Resp"]["url"]; break
            if st in FAIL: raise RuntimeError(FAIL[st])
            if time.time() - t0 > 900: raise RuntimeError("超过 15 分钟没生成好")
        finish(jid, url, overlay)
    except Exception as e:
        job.update(status="failed", error=str(e)[:200])
    (OUT / f"{jid}.json").write_text(json.dumps(job, ensure_ascii=False))


def finish(jid: str, url: str, overlay: Path | None):
    job = JOBS[jid]
    raw = OUT / f"{jid}-raw.mp4"; urllib.request.urlretrieve(url, raw)
    job["status"] = "composing"
    compose(raw, overlay, OUT / f"{jid}.mp4")
    job.update(status="done", url=f"/files/{jid}.mp4", secs=round(time.time() - job["t"]))


def run_swap(jid: str, body: dict):
    job = JOBS[jid]
    try:
        me = cv2.imdecode(np.frombuffer(data_url_bytes(body["me"]), np.uint8), cv2.IMREAD_COLOR)
        if me is None: raise ValueError("照片读不了")
        overlay = None
        if body.get("overlay"):
            overlay = OUT / f"{jid}-overlay.png"; overlay.write_bytes(data_url_bytes(body["overlay"]))
        try:
            r = tc_call("SubmitVideoFaceFusionJob", {"ProjectId": env("FACEFUSION_PROJECT_ID"), "ModelId": swap_model(body["girl"]),
                                                     "MergeInfos": [{"Image": jpg_b64(me, 1280)}]})
        except Exception as e:   # 照片里找不到脸、不清楚等，腾讯会直接拒绝
            raise RuntimeError(f"照片没通过：{getattr(e, 'message', e)}")
        job.update(status="generating", task=r["JobId"]); t0 = time.time()
        while True:
            time.sleep(3)
            q = tc_call("QueryVideoFaceFusionJob", {"JobId": r["JobId"]})
            if q.get("JobStatusCode") == 7: url = (q.get("VideoFaceFusionOutput") or {}).get("VideoUrl"); break
            if q.get("JobStatusCode") == 5: raise RuntimeError(f"换脸失败：{q.get('JobErrorMsg') or q.get('JobErrorCode')}")
            if time.time() - t0 > 300: raise RuntimeError("超过 5 分钟没换好")
        finish(jid, url, overlay)
    except Exception as e:
        job.update(status="failed", error=str(e)[:200])
    (OUT / f"{jid}.json").write_text(json.dumps(job, ensure_ascii=False))


class H(BaseHTTPRequestHandler):
    def _send(self, code, obj=None, raw=None, ctype="application/json"):
        data = raw if raw is not None else json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Content-Type", ctype); self.send_header("Content-Length", str(len(data)))
        self.end_headers(); self.wfile.write(data)

    def do_OPTIONS(self): self._send(204, raw=b"")

    def do_GET(self):
        if self.path == "/api/health":
            return self._send(200, {"ok": True, "left": DAILY_CAP - COUNT["n"], "swap": sorted(g for g in GIRLS if swap_model(g))})
        m = re.fullmatch(r"/api/(?:xmas|swap)/([0-9a-f]{12})", self.path)
        if m:
            job = JOBS.get(m.group(1))
            return self._send(200, {k: job.get(k) for k in ("status", "url", "error", "secs")}) if job else self._send(404, {"error": "没有这个任务"})
        m = re.fullmatch(r"/files/([0-9a-f]{12})\.mp4", self.path)
        if m and (OUT / f"{m.group(1)}.mp4").exists():
            return self._send(200, raw=(OUT / f"{m.group(1)}.mp4").read_bytes(), ctype="video/mp4")
        self._send(404, {"error": "not found"})

    def do_POST(self):
        if self.path not in ("/api/xmas", "/api/swap"): return self._send(404, {"error": "not found"})
        swap = self.path == "/api/swap"
        n = int(self.headers.get("Content-Length") or 0)
        if n > 15_000_000: return self._send(413, {"error": "照片太大"})
        try: body = json.loads(self.rfile.read(n))
        except ValueError: return self._send(400, {"error": "格式不对"})
        if body.get("girl") not in GIRLS or not str(body.get("me", "")).startswith("data:image/"):
            return self._send(400, {"error": "缺少照片或女友"})
        for k, lim in (("to", 16), ("line", 80)): body[k] = str(body.get(k, ""))[:lim]
        if swap and not swap_model(body["girl"]): return self._send(400, {"error": "这位女友的换脸模板还没上架"})
        with LOCK:
            if COUNT["day"] != str(date.today()): COUNT.update(day=str(date.today()), n=0)
            if COUNT["n"] >= DAILY_CAP: return self._send(429, {"error": "今天的 AI 生成次数用完了"})
            COUNT["n"] += 1
        jid = uuid.uuid4().hex[:12]
        JOBS[jid] = {"status": "queued", "t": time.time(), "girl": body["girl"]}
        threading.Thread(target=run_swap if swap else run, args=(jid, body), daemon=True).start()
        self._send(200, {"id": jid})

    def log_message(self, fmt, *a): print(time.strftime("%H:%M:%S"), self.address_string(), fmt % a, flush=True)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8790"))
    print(f"圣诞 AI 后台 http://localhost:{port}  每日上限 {DAILY_CAP} 次", flush=True)
    ThreadingHTTPServer(("0.0.0.0", port), H).serve_forever()
