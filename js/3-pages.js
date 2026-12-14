"use strict";
/* ============================================================
   路由
   ============================================================ */
const ROUTES = {};
let current = { name:"home", args:[] };
let leaveHook = null;

function parse(){
  const raw = (location.hash || "#home").slice(1);
  const parts = raw.split("/").filter(Boolean);
  const name = parts.shift() || "home";
  return { name: ROUTES[name] ? name : "home", args: parts };
}
/* 只播放屏幕里看得到的视频，滑出去就暂停（手机上更流畅、更省电） */
let vidIO = null;
function fitStage(){
  const st = document.getElementById("stage"), sg = document.getElementById("hStage");
  if(!st) return;
  const h = st.clientHeight;
  document.documentElement.style.setProperty("--stgH", h + "px");
  if(sg){ sg.classList.toggle("short", h < 640); sg.classList.toggle("tiny", h < 520); sg.classList.toggle("micro", h < 380); }
}
addEventListener("resize", fitStage);
addEventListener("orientationchange", () => setTimeout(fitStage, 300));
function watchVids(){
  if(!("IntersectionObserver" in window)) return;
  if(vidIO) vidIO.disconnect();
  const root = document.getElementById("stage");
  vidIO = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if(e.isIntersecting){ if(v.paused) v.play().catch(() => {}); }
    else { v.autoplay = false; v.pause(); }      /* 还没开始播的也要取消自动播放 */
  }), { root, threshold:0.15 });
  const scan = () => document.querySelectorAll("#stage video").forEach(v => vidIO.observe(v));
  setTimeout(scan, 50); setTimeout(scan, 800); setTimeout(scan, 2000);
}
/* 页面里后来才插入的视频也纳入管理 */
(() => {
  const st = document.getElementById("stage");
  if(!st || !("MutationObserver" in window)) return;
  new MutationObserver(ms => {
    if(!vidIO) return;
    for(const m of ms) m.addedNodes.forEach(n => {
      if(n.nodeType !== 1) return;
      if(n.tagName === "VIDEO") vidIO.observe(n);
      else n.querySelectorAll && n.querySelectorAll("video").forEach(v => vidIO.observe(v));
    });
  }).observe(st, { childList:true, subtree:true });
})();

/* ============================================================
   v2 · 干净版前台「Play Girl」：未注册只能看短剧前 2 集，点其他任何东西都弹注册
   ============================================================ */
const PG_FREE = 2, PG_OK = ["front", "pg", "greet", "join", "game"];
const pgLogo = `<span class="pg-logo"><b>Play</b><i>Girl</i></span>`;
const coBrand = `<span class="cobrand">${pgLogo}<em>×</em><img class="brandlogo" src="assets/logo/logo-hg.png" alt="MBA66" onerror="logoFail(this,22)"></span>`;   // 联名标：Play Girl × MBA66
function pgGate(why){
  const sh = sheet({
    title:"注册 / 登录 Play Girl", sub:why || "注册后解锁全部剧集和会员专区",
    body:`<div class="pg-reg">
      <div class="xm-seg pg-mode"><button class="on" data-m="reg" data-free>注册</button><button data-m="login" data-free>登录</button></div>
      <ul class="pg-perks pg-only-reg"><li>${ico("i-film")}全部 AI 短剧随便看</li><li>${ico("i-heart")}专属女友陪你聊天、玩游戏</li><li>${ico("i-game")}互动小游戏不限次数</li></ul>
      <label class="xm-f"><span>手机号码</span><input id="pgTel" type="tel" inputmode="tel" maxlength="15" placeholder="例如 012-345 6789"></label>
      <label class="xm-f"><span>密码</span><input id="pgPw" type="password" autocomplete="new-password" maxlength="32" placeholder="至少 6 位"></label>
      <label class="xm-f"><span>短信验证码</span><div class="pg-otp"><input id="pgOtp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6 位数字"><button class="btn btn-gh" id="pgSend" type="button" data-free>获取验证码</button></div><small class="pg-hint" id="pgHint"></small></label>
      <label class="xm-f pg-only-reg"><span>昵称</span><input id="pgNick" maxlength="12" placeholder="想让她怎么叫你"></label>
      <label class="pg-agree pg-only-reg"><input type="checkbox" id="pgAgree" checked> 我已年满 18 岁，并同意用户协议</label>
      <p class="sm" style="color:var(--tx2)">演示版：不会真的发短信，验证码直接显示在上面；资料只存在这台手机。</p></div>`,
    foot:`<button class="btn btn-pri btn-w" id="pgReg" data-free>${ico("i-sparkle")}注册并进入</button>
      <button class="btn btn-gh btn-w" id="pgQuick" data-free style="margin-top:9px">${ico("i-user")}演示账号 · 直接登录</button>`
  });
  const q = s => sh.querySelector(s), box = q(".pg-reg"), telOf = () => q("#pgTel").value.replace(/\D/g, "");
  let otp = "", otpTel = "", isLogin = false, live = false;
  API.live().then(l => { live = l; if(l && sh.isConnected){           // 正式模式：没有演示账号，验证码走短信
    const qk = sh.querySelector("#pgQuick"); if(qk) qk.remove();
    const nt = sh.querySelector(".pg-reg > p.sm"); if(nt) nt.textContent = "验证码会用短信发到你的手机；资料会送到 MBA66 开户口。";
  } });
  sh.querySelectorAll(".pg-mode button").forEach(b => b.onclick = () => {
    isLogin = b.dataset.m === "login"; box.classList.toggle("login", isLogin);
    sh.querySelectorAll(".pg-mode button").forEach(x => x.classList.toggle("on", x === b));
    q("#pgPw").autocomplete = isLogin ? "current-password" : "new-password";
    q("#pgReg").innerHTML = `${ico(isLogin ? "i-user" : "i-sparkle")}${isLogin ? "登录" : "注册并进入"}`;
  });
  q("#pgSend").onclick = async () => {
    const tel = telOf(), btn = q("#pgSend");
    if(tel.length < 8){ toast("先填手机号码", "i-user"); q("#pgTel").focus(); return; }
    if(live){                                   // 正式模式：后台转给 MBA66 发短信
      btn.disabled = true;
      try { await API.sendOtp(tel, isLogin ? "login" : "register"); }
      catch(e){ btn.disabled = false; toast(e.message, "i-user"); return; }
      otp = "sms"; otpTel = tel;
      q("#pgHint").textContent = `验证码已发到 ${tel}`;
      toast("验证码已发送", "i-check"); q("#pgOtp").focus();
    } else {
      otp = String(100000 + Math.floor(Math.random() * 900000)); otpTel = tel;   // 演示：本机生成；正式版由短信服务发送、服务器核对
      q("#pgHint").textContent = `演示验证码：${otp}（正式版会发短信到 ${tel}）`;
      toast(`验证码已发送（演示：${otp}）`, "i-check"); q("#pgOtp").focus();
    }
    let n = 60; btn.disabled = true; btn.textContent = `${n} 秒后重发`;
    const t = setInterval(() => { n--; if(!btn.isConnected || n <= 0){ clearInterval(t); btn.disabled = false; btn.textContent = "重新获取"; } else btn.textContent = `${n} 秒后重发`; }, 1000);
  };
  q("#pgReg").onclick = async () => {
    const tel = telOf(), pw = q("#pgPw").value, code = q("#pgOtp").value.trim();
    if(tel.length < 8){ toast("请填写手机号码", "i-user"); q("#pgTel").focus(); return; }
    if(pw.length < 6){ toast("密码至少 6 位", "i-user"); q("#pgPw").focus(); return; }
    if(!otp){ toast("先点「获取验证码」", "i-user"); return; }
    if(live ? code.length < 4 : code !== otp || tel !== otpTel){ toast("验证码不对，再看一下", "i-user"); q("#pgOtp").focus(); return; }
    if(!isLogin && !q("#pgAgree").checked){ toast("请先确认年满 18 岁", "i-user"); return; }
    if(live){                                   // 正式模式：资料送后台，后台转给 MBA66 核对、开户口
      const btn = q("#pgReg"), nick = isLogin ? "" : q("#pgNick").value.trim();
      btn.disabled = true;
      try {
        const j = isLogin ? await API.login({ tel, password:pw, otp:code })
                          : await API.register({ tel, password:pw, otp:code, nickname:nick, lang:UI_LANG });
        applyAcct(j); enter(nick || j.nickname || "", isLogin);
      } catch(e){ btn.disabled = false; toast(e.message, "i-user"); }
      return;
    }
    const h = await pgHash(pw);
    if(isLogin && S.acct && S.acct.tel === tel && h && S.acct.pw !== h){ toast("密码不对", "i-user"); q("#pgPw").focus(); return; }
    if(!isLogin) S.acct = { tel, pw:h };
    enter(isLogin ? "" : q("#pgNick").value.trim(), isLogin);
  };
  sh.querySelector("#pgQuick").onclick = () => enter(sh.querySelector("#pgNick").value.trim());   // demo：不用填资料直接进
  function enter(nick, back){
    S.registered = true; if(nick) S.nick = nick; save(); closeSheet();
    const w = document.createElement("div"); w.className = "pg-welcome";
    w.innerHTML = `<span class="cobrand big">${pgLogo}<em>×</em><img src="assets/logo/logo-hg.png" alt="MBA66"></span><b>${back ? "欢迎回来" : "欢迎加入"}${nick ? "，" + esc(nick) : ""}</b><small>正在进入会员专区…</small><i><u></u></i>`;
    document.body.appendChild(w);
    setTimeout(() => { w.classList.add("out"); location.hash = "#home"; render(); if(!S.coached) setTimeout(() => { try { startCoach(); } catch(e){} }, 500); }, 1700);
    setTimeout(() => w.remove(), 2300);
  }
}
async function pgHash(p){                 // 演示版只在本机存密码的 SHA-256，不存明文
  try { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(p)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); }
  catch(e){ return ""; }
}
/* 未注册时：除了标了 data-free 的，点任何按钮 / 链接都弹注册 */
document.addEventListener("click", e => {
  if(S.registered) return;
  const el = e.target.closest("a,button,[data-tab],[role=button]");
  if(!el || el.closest("[data-free]") || el.closest("#sheet")) return;
  e.preventDefault(); e.stopPropagation(); pgGate();
}, true);
I18N_SKIP.add("语言 · Language · Bahasa");
const LANG_SHORT = { zh:"中文", en:"EN", ms:"BM" }, LANG_NAME = { zh:"中文", en:"English", ms:"Bahasa Melayu" };
function langSheet(){
  const sh = sheet({ title:"语言 · Language · Bahasa", sub:"",
    body:`<div class="lang-list" translate="no">${["zh", "en", "ms"].map(k =>
      `<button class="lang-opt ${UI_LANG === k ? "on" : ""}" data-lg="${k}"><span>${LANG_NAME[k]}</span>${UI_LANG === k ? ico("i-check") : ""}</button>`).join("")}</div>`,
    foot:"" });
  sh.querySelectorAll("[data-lg]").forEach(b => b.onclick = () => {
    const l = b.dataset.lg; closeSheet(); if(l === UI_LANG) return;
    setLang(l); if(XS && !XS.custom) XS.lang = l === "zh" ? "both" : "en"; render();
  });
}
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-lang-open]"); if(b){ e.preventDefault(); langSheet(); } });

ROUTES.front = { view(){
  const d = DRAMAS[0];
  return {
    flush:true, ghost:true, noTabs:true,
    bar:`${coBrand}<button class="lang-btn" data-free data-lang-open aria-label="Language">${ico("i-globe")}<span translate="no">${LANG_SHORT[UI_LANG]}</span></button><button class="pg-login" data-free id="pgLogin">登录 / 注册</button>`,
    html:`<section class="pg">
      <a class="pg-hero" href="#pg/1" data-free data-od-id="pg-hero">
        ${phImg(d.poster, d.initial, d.title, "", "50% 4%")}<video class="lv" style="object-position:50% 4%" src="${d.video}" poster="${d.poster}" muted autoplay loop playsinline preload="metadata"></video>
        <span class="pg-shade"></span>
        <span class="pg-ht"><em>AI 短剧 · 本周热播</em><b>${esc(d.title)}</b><small>${esc(d.desc)}</small>
          <span class="pg-tags">${d.tag.split("·").map(t => `<i>${esc(t.trim())}</i>`).join("")}<i class="free">前 ${PG_FREE} 集免费</i></span>
          <u>${ico("i-play")}免费看第 1 集</u></span>
      </a>
      <div class="pg-sec"><b>选集</b><small>共 ${d.eps.length} 集 · 第 ${PG_FREE + 1} 集起注册解锁</small></div>
      <div class="pg-eps">${d.eps.map((t, i) => { const k = i + 1, free = k <= PG_FREE;
        return `<a class="pg-ep ${free ? "" : "lk"}" href="#pg/${k}" ${free ? "data-free" : ""}><b>${String(k).padStart(2, "0")}</b><span>${esc(t)}</span><em>${free ? "免费" : ico("i-lock") + "注册"}</em></a>`; }).join("")}</div>
      <a class="xm-entry pg-xm" id="pgXm" role="button" tabindex="0" data-free>
        <span class="xm-ev">${phImg(xmImg(girl("maid")), "", "", "", "50% 14%")}<video class="lv" src="${xmVid(girl("maid"))}" poster="${xmImg(girl("maid"))}" muted autoplay loop playsinline preload="metadata" onerror="this.remove()"></video></span>
        <span class="xm-et"><em>限时 · 圣诞</em><b>圣诞祝福视频</b><small>放上你的照片，AI 生成你和她的圣诞合拍，发给朋友</small><u>${ico("i-lock")}注册后制作</u></span>
      </a>
      <div class="pg-sec"><b>注册后还能玩</b><small>会员专区</small></div>
      <div class="pg-more">
        ${[["她在等你", "4 位 AI 女友，陪你聊天、换装", girl("bunny").v3], ["更多 AI 短剧", "全部剧集随便看，每周上新", girl("neko").v3], ["圣诞祝福视频", "和她一起出镜，发给朋友", girl("maid").v3]]
          .map(([t, s2, img]) => `<a class="pg-card" href="#girls">${phImg(img, "", t, "", "50% 15%")}<span><b>${t}</b><small>${s2}</small></span><i>${ico("i-lock")}</i></a>`).join("")}
      </div>
      <button class="btn btn-pri btn-w pg-cta" id="pgCta">${ico("i-sparkle")}免费注册 · 解锁全部</button>
    </section>`,
    after(root){ $("#pgLogin").onclick = () => pgGate("注册 / 登录后解锁全部剧集");
      $("#pgXm").onclick = () => pgGate("注册后放上你的照片，AI 生成你和她的圣诞合拍视频"); }
  };
}};
ROUTES.pg = { view(epStr){
  const d = DRAMAS[0], n = Math.min(d.eps.length, Math.max(1, +epStr || 1));
  if(n > PG_FREE) setTimeout(() => pgGate(`第 ${n} 集起需要注册才能看`), 50);
  const ep = Math.min(n, PG_FREE);
  return {
    flush:true, noTabs:true, tab:"home",
    bar:`<button class="ibtn hit" data-free onclick="nav('#front')" aria-label="返回">${ico("i-back")}</button>
      <div class="row-m"><div class="bar-t">${esc(d.title)} · 第 ${ep} 集</div><div class="bar-s">${esc(d.eps[ep - 1])}</div></div>${pgLogo}`,
    html:`<div class="player ph pg-player" style="--pos:50% 50%" data-initial="${esc(d.initial)}">
        <video src="${d.video}" poster="${d.poster}" controls autoplay muted playsinline preload="metadata" onerror="vidFail(this)"></video>
        <button class="unmute" id="pgUnmute" data-free>${ico("i-mute")}点击开声音</button></div>
      <div style="padding:16px 18px 0">
        <div class="h3">第 ${ep} 集 · ${esc(d.eps[ep - 1])}</div>
        <div class="row-s" style="margin-top:4px">${esc(d.tag)} · 前 ${PG_FREE} 集免费</div>
        <div style="display:flex;gap:9px;margin-top:14px">
          ${ep < PG_FREE ? `<a class="btn btn-pri btn-w" data-free href="#pg/${ep + 1}">${ico("i-play")}下一集</a>`
            : `<button class="btn btn-pri btn-w" id="pgNext">${ico("i-lock")}注册看第 ${ep + 1} 集</button>`}
        </div>
        <div class="pg-sec" style="margin-top:18px"><b>选集</b></div>
        <div class="pg-eps">${d.eps.map((t, i) => { const k = i + 1, free = k <= PG_FREE;
          return `<a class="pg-ep ${free ? "" : "lk"} ${k === ep ? "on" : ""}" href="#pg/${k}" ${free ? "data-free" : ""}><b>${String(k).padStart(2, "0")}</b><span>${esc(t)}</span><em>${free ? "免费" : ico("i-lock") + "注册"}</em></a>`; }).join("")}</div>
      </div>`,
    after(root){
      const v = root.querySelector("video"), u = $("#pgUnmute", root);
      if(u) u.onclick = () => { v.muted = false; v.play().catch(() => {}); u.remove(); };
    }
  };
}};

function render(){
  if(leaveHook){ try { leaveHook(); } catch(e){} leaveHook = null; }
  if(sheetOpen) closeSheet();
  { const cv = document.getElementById("clipView"); if(cv && cv.classList.contains("on")){ const vv = cv.querySelector("video"); if(vv) vv.pause(); cv.classList.remove("on"); cv.innerHTML = ""; } }
  current = parse();
  if(!S.registered && !PG_OK.includes(current.name)) current = { name:"front", args:[] };
  $("#bd-logo").style.display = S.registered ? "" : "none"; $("#bd-pg").style.display = S.registered ? "none" : "";
  $("#bd-note").innerHTML = S.registered ? "娱乐小程序 · 可点击演示<br>Entertainment Mini App Demo" : "AI 短剧 · 互动游戏<br>AI Drama &amp; Games";
  const r = ROUTES[current.name];
  const out = r.view(...current.args);
  $("#bar").className = out.ghost ? "ghost" : "";
  $("#bar").innerHTML = out.bar || "";
  const st = $("#stage");
  st.innerHTML = `<div class="scr ${out.flush ? "flush" : ""}">${out.html}</div>`;
  st.scrollTop = 0;
  const tab = out.tab || current.name;
  $$("#tabs a").forEach(a => a.classList.toggle("on", a.dataset.tab === tab));
  $("#tabs").style.display = out.noTabs ? "none" : "";
  afterRender($(".scr", st), current.name);
  if(out.after) out.after($(".scr", st));
  leaveHook = out.leave || null;
  watchVids(); fitStage();
}
window.addEventListener("hashchange", render);

const barBack = (title, sub, right="") => `
  <button class="ibtn hit" onclick="history.length>1?history.back():nav('#home')" aria-label="返回">${ico("i-back")}</button>
  <div class="row-m"><div class="bar-t">${title}</div>${sub ? `<div class="bar-s">${sub}</div>` : ""}</div>${right}`;
const ptLink = () => `<a class="ptchip" href="#me" aria-label="积分余额">${ico("i-coin")}<b data-pts>${S.pts}</b></a>`;

/* ============================================================
   首页
   ============================================================ */
/* 首页广告位：4 张海报，自动轮播 */
/* 链接带 ?layout=lobby 时，首页用之前的大厅式布局 */
const LOBBY = new URLSearchParams(location.search).get("layout") === "lobby";
const ADS = [
  { gid:"bunny",  tag:"每日福利",   h:"打卡即获积分",        sub:"更多奖励 · 连续 7 天送大礼", t:"打卡即获积分 · 更多奖励",            cta:"去打卡",   cls:"ad-1", pos:"50% 10%", act:"check" },
  { gid:"maid",   tag:"今日提醒",   h:"Hi，你今天<br>打卡了吗？", sub:"她在等你 · 打卡 +10 积分", t:"Hi，你今天打卡了吗？",   cta:"马上打卡", cls:"ad-2", pos:"50% 10%", act:"check" },
  { gid:"bunny",  img:g => g.sun, vid:g => g.sunv, vpos:"50% 55%", tag:"MBA66 限时", h:"充值马上赢奖",        sub:"充值即拿积分 · 大奖等你拿",  t:"充值马上能赢奖和拿积分",              cta:"去充值",   cls:"ad-3", pos:"50% 62%", act:"topup" },
  { gid:"neko",   tag:"亲密游戏",   h:"陪女友玩游戏",        sub:"赢积分 · 换奖励",            t:"与女友互动玩游戏，即能获取积分换奖励", cta:"去玩",     cls:"ad-4", pos:"50% 10%", go:"#games" }
];
let adStop = null, bnStop = null;
/* 精彩推荐：卖点卡，各自有去处 */
const PROMOS = [
  { k:"games", gid:"maid",   img:g => g.v3,     pos:"50% 14%", kick:"GAMES",  t:"与女友互动 · 亲密游戏", sub:"赢积分换奖励 · 段位越高倍率越高", href:"#games" },
  { k:"drama", gid:"maid",   img:g => g.lounge, pos:"50% 20%", kick:"DRAMA",  t:"更多更新剧情 · 紧张刺激", sub:"看剧也能累积积分，前 3 集免费", href:"#drama" },
  { k:"girls", gid:"bunny",  img:g => g.v3,     pos:"50% 12%", kick:"NEW",    t:"新女友上线", sub:"兔女郎 / 猫女郎 / 高叉比基尼", href:"#girls" },
  { k:"topup", gid:"summer", img:g => g.bikini, pos:"50% 16%", kick:"MBA66",  t:"充值多多 · 赢奖多多", sub:"MBA66 平台活动，积分与奖品一起拿", href:null }
];

ROUTES.home = { view(){
  const g = girl();
  const d = DRAMAS[0];
  const streak = S.streak || 0;
  const todayIdx = S.checkedIn ? streak : streak + 1;
  const ARR = '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>';
  const secH = (t, href, more = "查看全部") => `<div class="h-sec"><h2>${t}</h2>${href ? `<a href="${href}">${more}${ARR}</a>` : ""}</div>`;
  const live = GAMES.filter(x => x.live);
  const gameTile = gm => {
    const c = gm.cover || {}, x = girl(c.gid || "bunny");
    const img = c.art || (c.img ? c.img(x) : x.v3);
    return `<a class="h-gt" href="#game/${gm.id}" data-od-id="hg-${gm.id}">
      ${phImg(img, x.initial, gm.name, "", c.art ? "50% 50%" : (c.pos || "50% 14%"))}${c.art ? "" : liveVid(x, "50% 14%")}
      ${gm.hot ? '<em class="h-badge hot">HOT</em>' : gm.isNew ? '<em class="h-badge">NEW</em>' : ""}
      <b>${esc(gm.name)}</b></a>`;
  };
  return {
    flush:true, ghost:!LOBBY, tab:"home",
    bar:`${coBrand}
         <div class="h-topr">${ptLink()}<button class="h-dep" id="hDep">充值</button></div>`,
    html:`
    ${LOBBY ? "" : (() => { const bd = bondOf(g.id); return `
    <section class="stg" id="hStage" data-od-id="home-stage">
      <img class="stg-v stg-bg" id="stgBg" src="${outfitImg(g)}" alt="" aria-hidden="true">
      <video class="stg-v stg-mv" id="stgVid" data-tier="${wornTier(g.id)}" ${outfitVid(g) ? `src="${outfitVid(g)}"` : ""} poster="${outfitImg(g)}" muted autoplay loop playsinline preload="auto" aria-label="${esc(g.name)}"></video>
      <div class="stg-shade"></div>
      <a class="stg-hud" href="#girl/${g.id}" data-od-id="stage-hud">
        <span class="stg-av">${phImg(g.v3, g.initial, "", "", "50% 10%")}</span>
        <span class="stg-id"><b>${esc(g.name)}<em>Lv.${bd.lv} ${esc(bd.name)}</em></b>
          <span class="stg-bar"><i><u style="width:${Math.round(bd.pct * 100)}%"></u></i><small>亲密 ${bd.xp}</small></span></span>
      </a>
      <div class="stg-say" id="stgSay">${esc(g.line)}</div>
      <nav class="stg-rail" aria-label="快捷入口">
        <a href="#xmas" class="stg-xm"><img class="ic xmi" src="${xmImg(g)}" alt="" draggable="false"><b>圣诞</b></a>
        <button data-stg="check">${ico("i-cal")}<b>打卡</b>${S.checkedIn ? "" : '<i class="rd"></i>'}</button>
        <a href="#games">${ico("i-game")}<b>游戏</b></a>
        <a href="#drama">${ico("i-film")}<b>剧集</b></a>
        <a href="#rewards">${ico("i-gift")}<b>福利</b></a>
        <button data-stg="show" class="stg-show">${ico("i-share")}<b>炫耀她</b></button>
      </nav>
      <div class="stg-act">
        <button data-stg="gift">${ico("i-rose")}<b>送礼</b><small>${PRICE.gift} 积分</small></button>
        <button data-stg="tease">${ico("i-lips")}<b>撩她</b><small>免费</small></button>
        <a href="#wardrobe">${ico("i-shirt")}<b>换装</b><small>衣柜</small></a>
        <button data-stg="bikini">${ico("i-bikini")}<b>比基尼</b><small>看她</small></button>
      </div>
      <div class="stg-more">${ico("i-up")}上滑查看更多福利</div>
    </section>`; })()}
    <div class="hm">
      <div class="adwrap" data-od-id="home-ads">
        <div class="adtrack" id="adTrack">
          ${ADS.map((a, i) => {
            const x = girl(a.gid);
            if(i === 0) return `<div class="adslide ad-cal ad-cal2" data-ad="${i}" data-od-id="ad-${i}" aria-label="${esc(a.t)}">
              <span class="cg-rays" aria-hidden="true"></span><span class="cg-glow" aria-hidden="true"></span>
              ${[1,2,3,4,5].map(n => `<img class="cg-coin k${n}" src="assets/icons/g/coin.webp" alt="" aria-hidden="true">`).join("")}
              <span class="cg-gw" aria-hidden="true"><img class="cg-gift" src="assets/icons/g/gift.webp" alt=""><em class="cg-plus">+10</em></span>
              <span class="cg-t"><em class="cg-tag">${esc(a.tag)}</em><b class="cg-h">${a.h}</b><small class="cg-sub">${esc(a.sub)}</small>
                <span class="cg-cta">${esc(a.cta)}${ARR}</span></span>
              <span class="cg-shine" aria-hidden="true"></span><span class="cg-spark s1"></span><span class="cg-spark s2"></span><span class="cg-spark s3"></span>
            </div>`;
            if(i === 1) return `<div class="adslide ad-chat" data-ad="${i}" data-od-id="ad-${i}" aria-label="${esc(a.t)}">
              <span class="cht-ph">${phImg(x.v3, x.initial, x.name, "", "50% 12%")}${liveVid(x, "50% 12%")}</span>
              <span class="cht-c"><span class="cht-who"><i></i>${esc(x.name)} · 刚刚</span>
                <span class="cht-b">Hi，你今天打卡了吗？<br>我在等你哦～</span>
                <span class="cht-row"><span class="cht-typ"><i></i><i></i><i></i></span><span class="ad-cta">${esc(a.cta)}${ARR}</span></span></span>
            </div>`;
            if(i === 3) return `<div class="adslide ad-play" data-ad="${i}" data-od-id="ad-${i}" aria-label="${esc(a.t)}">
              <span class="ply-fan">${["rps", "sun", "photo"].map(k => `<img src="assets/img/game-${k}.webp?v=2" alt="">`).join("")}</span>
              <span class="ad-c"><em class="ad-tag">${esc(a.tag)}</em><b class="ad-h">${a.h}</b><small class="ad-sub">${esc(a.sub)}</small>
                <span class="ad-cta">${esc(a.cta)}${ARR}</span></span>
            </div>`;
            return `<div class="adslide ${a.cls}" data-ad="${i}" data-od-id="ad-${i}">
              <span class="ad-ph">${phImg(a.img ? a.img(x) : (x.bikini || x.v3), x.initial, x.name, "", a.pos || "50% 18%")}${(a.vid ? a.vid(x) : x.bkv) ? `<video class="ad-v" src="${a.vid ? a.vid(x) : x.bkv}" muted autoplay loop playsinline preload="metadata" aria-hidden="true" onerror="this.remove()" style="object-position:${a.vpos || "50% 6%"}"></video>` : ""}</span>
              <span class="ad-shade"></span><span class="ad-streak"></span>
              <span class="ad-coin c1"></span><span class="ad-coin c2"></span><span class="ad-coin c3"></span>
              <span class="ad-c" aria-label="${esc(a.t)}"><em class="ad-tag">${esc(a.tag)}</em>
                <b class="ad-h">${a.h}</b><small class="ad-sub">${esc(a.sub)}</small>
                <span class="ad-cta">${esc(a.cta)}${ARR}</span></span>
            </div>`;
          }).join("")}
        </div>
      </div>
      <div class="h-dots" id="adDots">${ADS.map((_, i) =>
        `<button class="${i ? "" : "on"}" data-dot="${i}" aria-label="第 ${i + 1} 张广告"></button>`).join("")}</div>

      <nav class="h-chips" aria-label="分类">
        <a href="#games">${ico("i-game")}亲密游戏</a>
        <a href="#drama">${ico("i-play")}AI 剧集</a>
        <a href="#girls">${ico("i-heart")}女友</a>
        <a href="#rewards">${ico("i-gift")}周边</a>
        <a href="#guide" class="h-chip-guide">${ico("i-sparkle")}玩法指南</a>
      </nav>

      <a class="xm-entry" href="#xmas" data-od-id="home-xmas">
        <span class="xm-ev">${phImg(xmImg(g), g.initial, g.name, "", "50% 14%")}<video class="lv" src="${xmVid(g)}" poster="${xmImg(g)}" muted autoplay loop playsinline preload="metadata" onerror="this.remove()"></video></span>
        <span class="xm-et"><em>限时 · 圣诞</em><b>圣诞祝福视频</b><small>3 步生成 · 中英双语 · 让${esc(g.name)}帮你祝福朋友</small><u>马上制作${ico("i-next")}</u></span>
      </a>
      <section class="h-card h-ck" data-od-id="home-checkin">
        <div class="h-ckh"><b>每日打卡</b><span>${S.checkedIn ? "今日已打卡" : "+" + RULES.checkin + " 积分"} · 连续 7 天送大礼</span></div>
        <div class="h-days">
          ${[1,2,3,4,5,6,7].map(dn => {
            const done = dn <= streak, isToday = dn === todayIdx && !S.checkedIn, gift = dn === 7 && !done;
            return `<button class="h-day ${done ? "on" : ""} ${gift ? "gift" : ""} ${isToday ? "today" : ""}"
              ${isToday ? 'data-ck="1"' : "disabled"} data-od-id="ckday-${dn}"
              aria-label="第 ${dn} 天${done ? " 已打卡" : isToday ? " 今天可打卡" : ""}">
              <i>${gift ? GIFTLINE : done ? HRT_FILL : HRT_LINE}</i><small>${gift ? "大礼" : "第" + dn + "天"}</small></button>`;
          }).join("")}
        </div>
      </section>

      <div class="h-hs h-bonus" id="hBonus">
        <button class="h-bn" id="hFree" data-od-id="bn-free">
          <span class="h-bn-t"><b>每日免费积分</b><small>打卡就送，连续 7 天更多</small><u>立即领取</u></span>
          <span class="h-bn-art">${i3("coin", 64)}</span></button>
        <a class="h-bn" href="#girls" data-od-id="bn-new">
          <span class="h-bn-t"><b>新女友上线</b><small>兔女郎 · 猫女郎 · 高叉泳装</small><u>去看看</u></span>
          <span class="h-bn-img">${phImg(girl("neko").v3, "喵", "新女友", "", "50% 10%")}${liveVid(girl("neko"), "50% 12%")}</span></a>
        <a class="h-bn" href="#rewards" data-od-id="bn-merch">
          <span class="h-bn-t"><b>MBA66 周边</b><small>积分兑换 T恤 / 帽子 / 水杯</small><u>去兑换</u></span>
          <span class="h-bn-art">${i3("gift", 64)}</span></a>
      </div>

      <section class="h-block">${secH("亲密游戏", "#games")}
        <div class="h-hs h-games">${live.map(gameTile).join("")}</div></section>

      <section class="h-block">${secH("我的女友", "#girls")}
        <div class="h-hs h-girls">${GIRLS.map(x => `<a class="h-gl ${x.id === g.id ? "cur" : ""}" href="#girl/${x.id}">
          ${phImg(x.v3, x.initial, x.name, "", "50% 8%")}<span class="h-gl-v">${liveVid(x, "50% 12%")}</span><span><b>${esc(x.name)}</b><small>${esc(x.type)}</small></span></a>`).join("")}</div></section>

      <section class="h-block">${secH("AI 剧集", "#drama")}
        <a class="h-card h-drama" href="#show/${d.id}">
          <span class="h-dr-img">${phImg(d.poster, d.initial, d.title, "", "50% 20%")}<video class="lv" src="${d.video}" poster="${d.poster}" muted autoplay loop playsinline preload="metadata" aria-hidden="true" style="object-position:50% 20%" onerror="this.remove()"></video></span>
          <span class="h-dr-t"><em>前 3 集免费</em><b>《${esc(d.title)}》</b><small>${esc(d.desc)}</small><u>立即观看</u></span></a></section>

      <section class="h-block" data-od-id="home-tasks">${secH(`每日任务 <span class="h-cnt">${TASKS().filter(t => t.done).length}/5</span>`, "")}
        <div class="h-card h-list">
          ${TASKS().map(t => `<div class="h-row">
            <span class="h-ri ${t.done ? "ok" : ""}">${t.done ? ico("i-check") : ico("i-next")}</span>
            <span class="h-rm"><b>${t.t}</b><small><span class="gold">${t.p}</span>${t.x ? ` · ${t.x}` : ""}</small></span>
            ${t.done ? `<span class="h-done">完成</span>` : t.go ? `<a class="h-go" href="${t.go}">前往</a>` : `<button class="h-go" id="taskCheck">打卡</button>`}
          </div>`).join("")}
        </div></section>
    </div>`,
    after(root){
      const doCheck = () => {
        if(S.checkedIn){ toast("今天已经打卡过了"); return; }
        S.checkedIn = true; S.tasks.checkin = true;
        S.streak = (S.streak || 0) >= 7 ? 1 : (S.streak || 0) + 1;
        save();
        const tile = root.querySelector("[data-ck] i") || root;
        burst(lastTap || tile.getBoundingClientRect(), { n:14, spread:54 });
        reward("每日打卡", RULES.checkin, XPR.checkin);
        setTimeout(() => { render(); winPop(RULES.checkin, `第 ${S.streak} 天打卡 · 连续 7 天送大礼`); }, 820);
      };
      const ck = root.querySelector("[data-ck]"); if(ck) ck.onclick = doCheck;
      const tc = $("#taskCheck", root); if(tc) tc.onclick = doCheck;
      const fr = $("#hFree", root); if(fr) fr.onclick = doCheck;
      const sv = $("#stgVid", root), say = $("#stgSay", root);
      const LINES = [g.line, "今天也想见你～", "陪我玩一局嘛，赢了有奖励哦", "打卡了没？我在等你", "你看我今天这样穿，好看吗？", "别走嘛，再陪我一会儿"];
      let li = 0;
      const setSay = t => { if(!say) return; say.classList.remove("in"); void say.offsetWidth; say.textContent = t; say.classList.add("in"); };
      const sayT = setInterval(() => { if(!say || !say.isConnected) return clearInterval(sayT); li = (li + 1) % LINES.length; setSay(LINES[li]); }, 4200);
      let bk = false;
      $$("[data-stg]", root).forEach(b => b.onclick = () => {
        const k = b.dataset.stg;
        if(k === "check") return doCheck();
        if(k === "show") return showOff(g.id);
        if(k === "gift") return giftSheet(g.id);
        if(k === "tease"){ burst(b.getBoundingClientRect(), { n:10, kind:"heart", spread:48 }); popPout(g, b);
          const R = (g.react && [...(g.react.hit || []), ...(g.react.win || [])]) || ["讨厌～"];
          return setSay(R[Math.floor(Math.random() * R.length)] + "（脸红）"); }
        if(k === "bikini"){
          if(!g.bkv){ return playClip(g, clipsOf(g)[0]); }
          bk = !bk; swapStage(bk ? g.bkv : outfitVid(g), bk ? bkImg(g) : outfitImg(g));
          if(sv) sv.dataset.tier = bk ? "bikini" : wornTier(g.id);
          b.querySelector("b").textContent = bk ? "换回来" : "比基尼";
          setSay(bk ? "这套只穿给你看哦～" : g.line);
        }
      });
      const bg = $("#stgBg", root);
      function swapStage(src, img){
        if(!sv) return;
        sv._dance = false; sv.loop = true;              // 正在跳舞时换衣服：直接换，不再换回去
        bg.src = img; sv.poster = img; sv.classList.remove("ok");
        if(src){ sv.src = src; sv.play().catch(() => {}); } else { sv.removeAttribute("src"); sv.load(); }
      }
      if(sv){ sv.addEventListener("playing", () => sv.classList.add("ok")); sv.play().catch(() => {}); }
      const dep = $("#hDep"); if(dep) dep.onclick = () => toast("跳转 MBA66 充值页（演示）", "i-coin");
      /* 广告轮播：自动播放 + 可拖拽 + 圆点 + 循环 */
      const track = $("#adTrack", root), dots = $$("#adDots button", root);
      if(track){
        let ai = 0, atimer = null, drag = null;
        const go = i => {
          ai = (i + ADS.length) % ADS.length;
          track.style.transform = `translate3d(${-ai * 100}%,0,0)`;
          dots.forEach((d, k) => d.classList.toggle("on", k === ai));
        };
        const start = () => { if(rm()) return; stop(); atimer = setInterval(() => go(ai + 1), 3600); };
        const stop = () => { if(atimer) clearInterval(atimer); atimer = null; };
        dots.forEach(d => d.onclick = () => {
          const k = +d.dataset.dot;
          if(k === ai){ const sl = track.children[ai]; sl.classList.remove("adnudge"); void sl.offsetWidth; sl.classList.add("adnudge"); }
          go(k); start();
        });
        track.addEventListener("pointerdown", e => { drag = { x:e.clientX, moved:0 }; stop(); track.classList.add("grabbing"); });
        track.addEventListener("pointermove", e => {
          if(!drag) return;
          drag.moved = e.clientX - drag.x;
          track.style.transform = `translate3d(calc(${-ai * 100}% + ${drag.moved}px),0,0)`;
        });
        const endDrag = () => {
          if(!drag) return;
          const m = drag.moved; drag = null;
          track.classList.remove("grabbing");
          go(Math.abs(m) > 42 ? (m < 0 ? ai + 1 : ai - 1) : ai);
          start();
        };
        track.addEventListener("pointerup", endDrag);
        track.addEventListener("pointercancel", endDrag);
        track.addEventListener("pointerleave", endDrag);
        $$("[data-ad]", root).forEach(el => el.onclick = () => {
          if(Math.abs((drag && drag.moved) || 0) > 6) return;
          const a = ADS[+el.dataset.ad];
          if(a.act === "check") return doCheck();
          if(a.act === "topup") return toast("跳转 MBA66 充值页（演示）", "i-coin");
          nav(a.go);
        });
        go(0); start();
        adStop = stop;
      }
      const bn = $("#hBonus", root);
      if(bn && !rm()){
        let bi = 0, held = false, bt = null;
        const cards = [...bn.children];
        const step = () => {
          if(held || !bn.isConnected) return;
          bi = (bi + 1) % cards.length;
          bn.scrollTo({ left: bi ? cards[bi].offsetLeft - parseFloat(getComputedStyle(bn).paddingLeft) : 0, behavior:"smooth" });
        };
        bt = setInterval(step, 3000);
        const hold = () => { held = true; };
        const release = () => {
          held = false;
          const x = bn.scrollLeft;   // 手动滑过之后，从最近的那张继续
          bi = cards.reduce((k, c, i) => Math.abs(c.offsetLeft - x) < Math.abs(cards[k].offsetLeft - x) ? i : k, 0);
        };
        bn.addEventListener("pointerdown", hold);
        bn.addEventListener("touchstart", hold, { passive:true });
        bn.addEventListener("pointerup", release);
        bn.addEventListener("touchend", release);
        bn.addEventListener("pointerleave", release);
        bnStop = () => clearInterval(bt);
      }
    },
    leave(){ if(adStop){ adStop(); adStop = null; } if(bnStop){ bnStop(); bnStop = null; } }
  };
}};


/* ============================================================
   炫耀我的女友：生成海报 → 分享到社交平台 → 朋友打开链接注册
   ============================================================ */
const myInvite = () => "MB66-" + ((S.nick || "demo") + "x").split("").reduce((a, c) => (a * 33 + c.charCodeAt(0)) % 1679616, 9).toString(36).toUpperCase().padStart(4, "7").slice(-4);
const daysWith = () => Math.max(1, S.streak || 1);
/* 演示用二维码图案（按邀请码生成的固定花纹，正式版换成真二维码） */
function fakeQR(seed){
  let h = 0; for(const c of seed) h = (h * 131 + c.charCodeAt(0)) >>> 0;
  const N = 21, cells = [];
  const fin = (x, y) => (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
  for(let y = 0; y < N; y++) for(let x = 0; x < N; x++){
    if(fin(x, y)){
      const fx = x > 13 ? x - 14 : x, fy = y > 13 ? y - 14 : y;
      const ring = fx === 0 || fy === 0 || fx === 6 || fy === 6, core = fx > 1 && fx < 5 && fy > 1 && fy < 5;
      if(ring || core) cells.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`);
      continue;
    }
    h = (h * 1103515245 + 12345) >>> 0;
    if((h >>> 16) & 1) cells.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`);
  }
  return `<svg viewBox="-1 -1 23 23" class="qr" aria-hidden="true"><rect x="-1" y="-1" width="23" height="23" fill="#fff"/><g fill="#111">${cells.join("")}</g></svg>`;
}
function showOff(gid){
  const g = girl(gid || S.girl), bd = bondOf(g.id), code = myInvite();
  const link = `${location.origin}${location.pathname}?inv=${code}&g=${g.id}#join`;
  const txt = `我在 MBA66 的女友 ${g.name}，羡慕吗？用我的邀请码 ${code} 注册，送你 800 积分，也来认识你的专属女友 👉`;
  const sh = sheet({
    title:"炫耀我的女友", sub:"发到朋友圈 / 群组，朋友注册你也得奖励",
    body:`<div class="sho" data-od-id="showoff-card">
        <video class="sho-v" src="${g.video}" poster="${g.v3}" muted autoplay loop playsinline></video>
        <div class="sho-shade"></div>
        <div class="sho-top"><img src="assets/logo/logo-hg.png" alt="MBA66"><em>我的女友</em></div>
        <div class="sho-bot">
          <b>${esc(g.name)}<small>Lv.${bd.lv} ${esc(bd.name)}</small></b>
          <span class="sho-m">${esc(g.type)} · 已陪伴我 ${daysWith()} 天 · 亲密 ${bd.xp}</span>
          <div class="sho-inv">${fakeQR(code)}
            <span><small>扫码 / 用邀请码注册</small><b>${code}</b><i>送你 800 积分 · 认识你的专属女友</i></span></div>
        </div>
      </div>
      <div class="shrow sho-row" data-od-id="showoff-targets">
        <button class="shbtn" data-so="wa"><i class="so-wa">${ico("i-chat")}</i>WhatsApp</button>
        <button class="shbtn" data-so="tg"><i class="so-tg">${ico("i-send")}</i>Telegram</button>
        <button class="shbtn" data-so="fb"><i class="so-fb">f</i>Facebook</button>
        <button class="shbtn" data-so="ig"><i class="so-ig">${ico("i-star")}</i>Instagram</button>
        <button class="shbtn" data-so="cp"><i class="so-cp">${ico("i-copy")}</i>复制链接</button>
      </div>
      <p class="sm" style="margin-top:10px;text-align:center;color:var(--tx2)">朋友用你的邀请码注册 · 你得 +${RULES.invite} 积分，朋友得 800 积分</p>`,
    foot:`<button class="btn btn-gold btn-w" data-so="save">${ico("i-up")}保存海报到相册</button>`
  });
  const v = sh.querySelector(".sho-v"); if(v) v.play().catch(() => {});
  const done = msg => { S.tasks.share = true; save(); toast(msg, "i-share"); };
  $$("[data-so]", sh).forEach(b => b.onclick = async () => {
    const k = b.dataset.so;
    if(k === "save") return done("海报已保存到相册（演示）");
    if(k === "ig") return done("已保存海报，发到 Instagram 快拍即可（演示）");
    if(k === "cp"){
      try { await navigator.clipboard.writeText(txt + " " + link); } catch(e){}
      return done("邀请文字和链接已复制");
    }
    const url = k === "wa" ? `https://wa.me/?text=${encodeURIComponent(txt + " " + link)}`
      : k === "tg" ? `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(txt)}`
      : `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`;
    try { window.open(url, "_blank", "noopener"); } catch(e){}
    done({ wa:"已打开 WhatsApp", tg:"已打开 Telegram", fb:"已打开 Facebook" }[k]);
  });
}
/* 朋友打开邀请链接看到的落地页（演示：不收集、不发送任何资料） */
ROUTES.join = { view(){
  const q = new URLSearchParams(location.search);
  const g = girl(q.get("g") || "bunny"), code = (q.get("inv") || myInvite()).toUpperCase().slice(0, 12);
  return {
    flush:true, ghost:true, noTabs:true, tab:"home",
    bar:`${coBrand}<span style="margin-left:auto"></span>`,
    html:`
    <section class="jn" data-od-id="join">
      <video class="stg-v" src="${g.video}" poster="${g.v3}" muted autoplay loop playsinline></video>
      <div class="stg-shade"></div>
      <div class="jn-c">
        <span class="jn-k">你的朋友邀请你</span>
        <h1>来认识 <b>${esc(g.name)}</b></h1>
        <p>${esc(g.about)}</p>
        <ul class="jn-perks">
          <li>${ico("i-coin")}注册即领 <b>800 积分</b></li>
          <li>${ico("i-play")}${esc(g.name)} 的专属欢迎视频</li>
          <li>${ico("i-gift")}每日打卡、亲密游戏赢更多奖励</li>
        </ul>
        <form class="jn-form" onsubmit="return false">
          <input type="tel" inputmode="tel" placeholder="手机号（演示，不会发送）" aria-label="手机号" autocomplete="off">
          <div class="jn-code">邀请码 <b>${esc(code)}</b></div>
          <button class="btn btn-gold btn-w" id="jnGo">${ico("i-gift")}注册领取 800 积分</button>
        </form>
        <a class="jn-skip" href="#home">先逛逛</a>
      </div>
    </section>`,
    after(root){
      const v = root.querySelector("video"); if(v) v.play().catch(() => {});
      $("#jnGo", root).onclick = () => { toast("演示：注册成功，800 积分已到账", "i-coin"); setTimeout(() => nav("#home"), 900); };
    }
  };
}};

/* 每日任务（首页与别处共用） */
function TASKS(){
  const g = girl();
  return [
    { k:"checkin", t:"每日打卡",       p:`+${RULES.checkin} 积分`,      x:`+${XPR.checkin} 亲密`, done:S.tasks.checkin, go:null },
    { k:"game",    t:"玩一局亲密游戏",   p:`最多 +${RULES.gameMax} 积分`, x:`+${XPR.game} 亲密`,    done:S.tasks.game,    go:"#games" },
    { k:"drama",   t:"看完一集短剧",   p:"解锁后续内容",                x:`+${XPR.drama} 亲密`,   done:S.tasks.drama,   go:"#drama" },
    { k:"gift",    t:"送她一份礼物",   p:`-${PRICE.gift} 积分`,         x:`+${XPR.gift} 亲密`,    done:S.tasks.gift,    go:"#girl/" + g.id },
    { k:"share",   t:"分享给好友",     p:`好友有效观看 +${RULES.invite}/人`, x:"", done:S.tasks.share, go:"#drama" }
  ];
}

/* ============================================================
   女友列表 / 详情
   ============================================================ */
ROUTES.girls = { view(){
  return {
    tab:"girls",
    bar:`<div class="row-m"><div class="bar-t">我的女友</div></div>${ptLink()}`,
    html:`
    <div class="gl2" data-od-id="girls-grid">
      ${GIRLS.map(g => { const cur = S.girl === g.id, bd = bondOf(g.id); return `
        <div class="gcard gl2-c ${cur ? "cur" : ""}" data-od-id="girl-card-${g.id}">
          <a class="gl2-ph" href="#girl/${g.id}" aria-label="${esc(g.name)} 角色详情">
            ${phImg(g.v3, g.initial, g.name + " 形象", "", "50% 12%")}${liveVid(g, "50% 14%")}
            ${cur ? `<em class="gl2-cur">${ico("i-check")}陪伴中</em>` : ""}
            <span class="gl2-n"><b>${esc(g.name)}</b><small>${esc(g.type)} · ${g.age} 岁</small></span>
          </a>
          <div class="gl2-b">
            <div class="gl2-lv"><span>Lv.${bd.lv} ${esc(bd.name)}</span><i><u style="width:${Math.round(bd.pct * 100)}%"></u></i></div>
            ${cur ? `<a class="gl2-btn ghost" href="#games">陪她玩</a>`
                  : `<button class="gl2-btn" data-pick="${g.id}">选她陪我</button>`}
          </div>
        </div>`; }).join("")}
    </div>
    <p class="sm" style="margin-top:20px;text-align:center;color:var(--tx2)">角色形象仅作演示用途</p>`,
    after(root){
      $$("[data-pick]", root).forEach(b => b.onclick = () => {
        const g = girl(b.dataset.pick);
        burst(b.getBoundingClientRect(), { n:10, kind:"heart", spread:56 });
        pulseOnce(b.closest(".gcard"), "flip", 460);
        S.girl = g.id;
        if(!S.owned.vid.includes(g.id)) S.owned.vid.push(g.id);
        save(); toast(`已选择 ${g.name} · 问候短片已加入视频收藏`, "i-heart");
        setTimeout(render, 430);
      });
    }
  };
}};

ROUTES.girl = { view(id){
  const g = girl(id);
  const isCur = S.girl === g.id;
  const bd = bondOf(g.id);
  const ownsVid = S.owned.vid.includes(g.id);
  return {
    tab:"girls", ghost:true, flush:true,
    bar:`<button class="ibtn hit" onclick="history.length>1?history.back():nav('#girls')" aria-label="返回">${ico("i-back")}</button>
      <div class="row-m" style="text-align:center"><div class="bar-t">角色详情</div></div>
      <button class="topshare" id="girlShow" aria-label="炫耀她">${ico("i-share")}炫耀她</button>`,
    html:`
    <section class="hero" id="gHero" style="border-radius:0" data-react-pos="right:14px;bottom:170px" data-od-id="girl-hero-${g.id}">
      <div class="ph gvid" style="--pos:50% 24%;height:clamp(380px,60vh,500px)">
        <img src="${outfitImg(g)}" alt="${esc(g.name)} 形象" onerror="imgFail(this)">
        <video id="gVid" data-tier="${wornTier(g.id)}" ${outfitVid(g) ? `src="${outfitVid(g)}"` : ""} poster="${outfitImg(g)}" muted autoplay loop playsinline
          preload="auto" aria-label="${esc(g.name)} 动态形象" onerror="this.remove()"></video></div>
      <div class="scrim"></div>
      <div class="hero-c" style="bottom:14px">
        <h1 class="h1" style="font-size:28px">${esc(g.name)}<span class="agechip">${g.age}岁 ${ico("i-heart","ic f")}</span></h1>
        <div class="ichips" style="margin-top:10px">${g.tags.map(t => `<span class="ichip">${esc(t)}</span>`).join("")}</div>
      </div>
    </section>
    <div class="stg-act gd-act" data-od-id="girl-actions">
      <button data-gd="gift">${ico("i-rose")}<b>送礼</b><small>${PRICE.gift} 积分</small></button>
      <a href="#wardrobe/${g.id}">${ico("i-shirt")}<b>换装</b><small>衣柜</small></a>
      <a href="#games">${ico("i-game")}<b>陪她玩</b><small>亲密游戏</small></a>
      <button data-gd="bikini">${ico("i-bikini")}<b>比基尼</b><small>看她</small></button>
    </div>
    <div style="padding:0 14px">
      <section class="panel" style="margin-top:12px" data-od-id="girl-about">
        <div class="h3 gg">角色简介</div>
        <p class="p" style="margin-top:7px;color:var(--muted)">${esc(g.about)}</p>
      </section>
      <div style="margin-top:12px">${bondBar(g.id)}</div>
      <div style="margin-top:12px">
        ${isCur
          ? `<a class="btn btn-pri btn-w claim" href="#games" data-od-id="girl-cta-games">${ico("i-game")}和${esc(g.name)}玩亲密游戏</a>`
          : `<button class="btn btn-gold btn-w claim" id="pick" data-od-id="girl-cta-pick">${ico("i-heart")}选她陪我</button>`}
      </div>
      ${S.owned.act.length && isCur ? `
      <div style="display:flex;gap:8px;margin-top:11px;flex-wrap:wrap">
        ${ACTS.filter(a => S.owned.act.includes(a.id)).map(a =>
          `<button class="btn btn-qt" data-act="${a.id}" style="min-height:40px;font-size:13px">${ico(a.icon)}${a.name}</button>`).join("")}
      </div>` : ""}

      <section class="sec">
        <div class="sec-h"><h2 class="h2">她的空间</h2></div>
        <div style="display:flex;flex-direction:column;gap:9px">
          <a class="lrow" href="#wardrobe/${g.id}">${ico("i-shirt")}<div class="row-m">换装与场景<div class="row-s">${TIERS.length} 套造型 · 已解锁 ${TIERS.filter(t => ownTier(g.id, t.k)).length}</div></div><span class="cv">${ico("i-next")}</span></a>
          <a class="lrow" href="#videos">${ico("i-play")}<div class="row-m">视频收藏<div class="row-s">${ownsVid ? "已解锁 " + g.name + " 的问候短片" : "未解锁"}</div></div><span class="cv">${S.owned.vid.length}/${GIRLS.length}${ico("i-next")}</span></a>
          <a class="lrow" href="#games">${ico("i-game")}<div class="row-m">陪她玩亲密游戏<div class="row-s">${LIVE.length} 个游戏 · 每局都计分</div></div><span class="cv">${ico("i-next")}</span></a>
        </div>
      </section>

      <section class="sec" data-od-id="girl-clips">
        <div class="sec-h"><h2 class="h2">她的私密视频</h2>
          <span class="sm">${clipsOf(g).filter(c => clipOpen(g, c)).length} / ${clipsOf(g).length} 已解锁 · 亲密度越高解锁越多</span></div>
        ${clipGrid(g)}
      </section>

      <section class="sec" data-od-id="girl-album">
        <div class="sec-h"><h2 class="h2">她的私密相册</h2>
          <span class="sm">${albumCount(g.id)} / 4 已解锁${shotsOf(g.id).length ? " · 写真 " + shotsOf(g.id).length + " 张" : ""}</span></div>
        ${albumGrid(g.id)}
      </section>

      <section class="sec" data-od-id="girl-bond">
        <div class="sec-h"><h2 class="h2">亲密内容</h2><span class="sm">Lv.${bd.lv} ${esc(bd.name)}</span></div>
        <div style="display:flex;flex-direction:column;gap:9px">
          <button class="lrow" data-bond-open="scene" data-od-id="girl-scene">
            ${ico(bd.lv >= 3 ? "i-sparkle" : "i-lock")}
            <div class="row-m">特别互动：${esc(BOND[g.id].scene.t)}<div class="row-s">Lv.3 默契 解锁</div></div>
            <span class="cv">${bd.lv >= 3 ? `<span class="pill ok">已解锁</span>` : `<span class="pill tbd">Lv.3 解锁</span>`}${ico("i-next")}</span>
          </button>
          <button class="lrow" data-bond-open="story" data-od-id="girl-story">
            ${ico(bd.lv >= 4 ? "i-star" : "i-lock")}
            <div class="row-m">专属故事：${esc(BOND[g.id].story.t)}<div class="row-s">Lv.4 专属羁绊 解锁</div></div>
            <span class="cv">${bd.lv >= 4 ? `<span class="pill ok">已解锁</span>` : `<span class="pill tbd">Lv.4 解锁</span>`}${ico("i-next")}</span>
          </button>
        </div>
      </section>
    </div>`,
    after(root){
      $$("[data-clip]", root).forEach(b => b.onclick = () => openClip(g, +b.dataset.clip, b));
      $$("[data-gd]", root).forEach(b => b.onclick = () => {
        if(b.dataset.gd === "gift") return giftSheet(g.id);
        const v = $("#gVid", root);
        if(!g.bkv || !v) return playClip(g, clipsOf(g)[0]);
        const on = b.dataset.on !== "1";
        b.dataset.on = on ? "1" : "0";
        const im = v.parentNode.querySelector("img"); if(im) im.src = on ? bkImg(g) : outfitImg(g);
        v.poster = on ? bkImg(g) : outfitImg(g);
        if(on || outfitVid(g)){ v.src = on ? g.bkv : outfitVid(g); v.play().catch(() => {}); } else { v.removeAttribute("src"); v.load(); }
        b.querySelector("b").textContent = on ? "换回来" : "比基尼";
        const st = $("#stage"); if(st) st.scrollTo({ top:0, behavior:"smooth" });
        toast(on ? `${g.name} 换上比基尼了～` : `${g.name} 换回来了`, "i-sparkle");
      });
      const gv = $("#gVid", root);
      if(gv) gv.play().catch(() => {});
      const hero = $("#gHero", root);
      hero.addEventListener("click", () => react(hero, "idle", g.id));
      const p = $("#pick", root);
      if(p) p.onclick = () => {
        S.girl = g.id;
        if(!S.owned.vid.includes(g.id)) S.owned.vid.push(g.id);
        save(); toast(`已选择 ${g.name} · 问候短片已加入视频收藏`, "i-heart");
        render();
      };
      $$("[data-act]", root).forEach(b => b.onclick = () => {
        const a = ACTS.find(x => x.id === b.dataset.act);
        react(hero, "win", g.id); toast(`${g.name} 回应了「${a.name}」`, a.icon);
      });
      $("#girlShow").onclick = () => showOff(g.id);
      bindAlbum(root, g.id);
      $$("[data-bond-open]", root).forEach(b => b.onclick = () => bondStory(g.id, b.dataset.bondOpen));
    }
  };
}};
