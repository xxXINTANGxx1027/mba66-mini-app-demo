/* ============================================================
   后台接口层：前台要跟后台说话的地方，全部只走这一个文件。
   - config.json 的 "api" 留空 = 演示模式：注册、积分、兑换都在本机算（线上 demo 现在就是这样）。
   - 填上后台网址（例如 "https://api.playgirl.example"）= 正式模式：走下面的接口。
   接口格式见 docs/API.md。AI 换脸是另一个服务，地址在 ai.json，不经过这里。
   ============================================================ */
"use strict";
const API = (() => {
  let cfg = null;
  const conf = () => cfg || (cfg = fetch(`config.json?t=${Date.now()}`, { cache:"no-store" })
    .then(r => r.ok ? r.json() : {}).catch(() => ({}))
    .then(j => ({ base:String(j.api || "").replace(/\/+$/, "") })));
  const TOKEN = "pg.token";
  const tok = {
    get(){ try { return localStorage.getItem(TOKEN) || ""; } catch(e){ return ""; } },
    set(v){ try { v ? localStorage.setItem(TOKEN, v) : localStorage.removeItem(TOKEN); } catch(e){} }
  };
  /* 后台回的错误代码 → 给用户看的话（和对接说明「账号对接」那张表一致） */
  const MSG = {
    PHONE_EXISTS:"这个号码已经是 MBA66 会员，请直接登录", PHONE_NOT_FOUND:"这个号码还没注册",
    OTP_WRONG:"验证码不对或已过期，请重新获取", OTP_EXPIRED:"验证码不对或已过期，请重新获取",
    OTP_TOO_MANY:"请 60 秒后再试", PASSWORD_WEAK:"密码至少 6 位",
    WRONG_PASSWORD:"手机号或密码不对", LOCKED:"户口暂时不能登录，请联系客服",
    NOT_ENOUGH_POINTS:"积分不足", LIMIT_REACHED:"今天的次数用完了", NETWORK:"网络不稳，请稍后再试"
  };
  async function call(method, path, body){
    const { base } = await conf();
    let r, j = {};
    try {
      r = await fetch(base + path, { method,
        headers:{ "Content-Type":"application/json", ...(tok.get() ? { Authorization:"Bearer " + tok.get() } : {}) },
        body:body ? JSON.stringify(body) : undefined });
      j = await r.json().catch(() => ({}));
    } catch(e){ throw Object.assign(new Error(MSG.NETWORK), { code:"NETWORK" }); }
    if(r.status === 401){ tok.set(""); }
    if(!r.ok || j.ok === false){
      const code = j.code || "HTTP_" + r.status;
      throw Object.assign(new Error(MSG[code] || j.error || MSG.NETWORK), { code });
    }
    return j;
  }
  /* 手机号统一成 +60123456789 */
  const phone = d => { d = String(d).replace(/\D/g, ""); return "+" + (d.startsWith("60") ? d : d.startsWith("0") ? "6" + d : "60" + d); };
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
  return {
    live:async () => !!(await conf()).base,              // true = 正式模式
    phone, hasToken:() => !!tok.get(), logout:() => tok.set(""),
    sendOtp:(tel, purpose) => call("POST", "/auth/otp", { phone:phone(tel), purpose }),
    register:async ({ tel, password, otp, nickname, lang }) => {
      const j = await call("POST", "/auth/register", { phone:phone(tel), password, otp, nickname, lang }); tok.set(j.token); return j; },
    login:async ({ tel, password, otp }) => {
      const j = await call("POST", "/auth/login", { phone:phone(tel), password, otp }); tok.set(j.token); return j; },
    me:() => call("GET", "/me"),
    /* 每一笔积分变化（赚、花、退）报给后台；后台检查规则后入账，回传余额 */
    ledger:(change, label) => call("POST", "/points/ledger", { id:uid(), change, label }),
    /* 兑换 MBA66 奖励：后台先调 MBA66 入账，成功才扣分，回传福利码和余额 */
    redeem:(reward_id, points) => call("POST", "/rewards/redeem", { id:uid(), reward_id, points })
  };
})();
