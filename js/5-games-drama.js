"use strict";
/* ============================================================
   30秒心动挑战
   ============================================================ */
const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21S3 15.3 3 9.3A4.9 4.9 0 0 1 12 6.5a4.9 4.9 0 0 1 9 2.8C21 15.3 12 21 12 21z"/></svg>`;
/* 唇印：心动挑战 / 接住飞吻 共用 */
const LIPS = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7.4c1.6-2 3.6-2.8 5.4-2.2 2 .7 2.9 2.7 2.3 4.6-.9 2.8-4 5.9-7.7 8.8-3.7-2.9-6.8-6-7.7-8.8-.6-1.9.3-3.9 2.3-4.6 1.8-.6 3.8.2 5.4 2.2z"/><path d="M4.6 9.6c2.4.9 4.9 1.3 7.4 1.3s5-.4 7.4-1.3c-2.2 2.6-4.7 5-7.4 7.2-2.7-2.2-5.2-4.6-7.4-7.2z" opacity=".45"/></svg>`;
const KISS_LINE = { sweet:"这个吻是奖励哦～（脸红）", queen:"拿去。只此一次。", cool:"……闭眼。给你了。" };
const GAME = { len:30, target:300, hit:10, comboBonus:5 };

/* 封面图形：每张各一套，避免「封面全部太过同意」 */
const SUN_SVG = `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5.4" fill="#FFD36E"/><g stroke="#FFD36E" stroke-width="2" stroke-linecap="round"><path d="M12 1.6v3M12 19.4v3M1.6 12h3M19.4 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M19.4 4.6l-2.1 2.1M6.7 17.3l-2.1 2.1"/></g></svg>`;
const ECG_SVG = `<svg viewBox="0 0 200 34" preserveAspectRatio="none"><path d="M0 22h42l8-14 10 26 9-20 7 8h32l8-12 9 22 8-18 6 8h51"
  fill="none" stroke="#F1D28A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"
  filter="drop-shadow(0 0 5px rgba(241,210,138,.9))"/></svg>`;
const BOTTLE_SVG = `<svg viewBox="0 0 24 24"><path d="M10.4 2.6h3.2v3.2c0 .9.4 1.3 1 1.9 1.2 1.2 1.8 2.4 1.8 4.4V20a1.2 1.2 0 0 1-1.2 1.2H8.8A1.2 1.2 0 0 1 7.6 20v-7.9c0-2 .6-3.2 1.8-4.4.6-.6 1-1 1-1.9z" fill="#ECC262" stroke="rgba(255,255,255,.85)" stroke-width="1.2"/><rect x="10" y="1.2" width="4" height="2" rx="1" fill="#FFD36E"/></svg>`;
const HAND_R_OLD = `<svg viewBox="0 0 24 24"><path d="M6.4 10.6c0-2.8 2.4-5 5.6-5s5.6 2.2 5.6 5v3c0 2.8-2.4 5-5.6 5s-5.6-2.2-5.6-5z"/></svg>`;
const HAND_P_OLD = `<svg viewBox="0 0 24 24"><rect x="4.6" y="7.4" width="14.8" height="10.4" rx="2"/></svg>`;
const HAND_S_OLD = `<svg viewBox="0 0 24 24"><path d="M7.6 3.4l4 8.4-2.2 1-4-8.4zM16.4 3.4l-4 8.4 2.2 1 4-8.4z"/><circle cx="9" cy="17.6" r="3"/><circle cx="15" cy="17.6" r="3"/></svg>`;
const HAND_R = `<img class="h3d" src="assets/icons/g/hand-rock.webp" alt="石头">`;
const HAND_P = `<img class="h3d" src="assets/icons/g/hand-paper.webp" alt="布">`;
const HAND_S = `<img class="h3d" src="assets/icons/g/hand-sci.webp" alt="剪刀">`;
const FX = {
  rps:`<div class="cv-fx fx-rps"><b><i>${HAND_R}</i><i>${HAND_P}</i><i>${HAND_S}</i></b></div>`,
  cam:`<div class="cv-fx fx-cam"><i></i><i></i><i></i><i></i><b></b></div>`,
  sun:`<div class="cv-fx fx-sun">${SUN_SVG}<b></b></div>`,
  ecg:`<div class="cv-fx fx-ecg">${ECG_SVG}</div>`,
  fog:`<div class="cv-fx fx-fog"><b></b></div>`,
  bottle:`<div class="cv-fx fx-bottle">${BOTTLE_SVG}</div>`,
  lips:`<div class="cv-fx fx-lips">${LIPS}${LIPS}${LIPS}</div>`,
  bub:`<div class="cv-fx fx-bub"><b>?</b></div>`,
  fall:`<div class="cv-fx fx-fall">${HEART}${HEART}${HEART}${HEART}</div>`
};
/* cover: 哪位角色、哪套造型、裁切点、色调、主题图形，十张各不相同 */
const GAMES = [
  /* 上线中：5 个 */
  { id:"rps",    name:"猜拳换装",     hook:"赢两局，一套一套换",  cls:"gx-5", icon:"game",      live:true, isNew:true, hot:true,
    cover:{ art:"assets/img/game-rps.webp?v=2", gid:"bunny", img:g => g.v3, pos:"50% 14%", tint:"cv-pink",   fx:"rps" } },
  { id:"photo",  name:"帮她拍写真",   hook:"抓住她最美那一秒",   cls:"gx-3", icon:"drama",     live:true, isNew:true,
    cover:{ art:"assets/img/game-photo.webp?v=2", gid:"maid",   img:g => g.v3,    pos:"50% 12%", tint:"cv-violet", fx:"cam" } },
  { id:"sun",    name:"帮她涂防晒",   hook:"她晒得有点烫",       cls:"gx-6", icon:"coin",      live:true, isNew:true, hot:true,
    cover:{ art:"assets/img/game-sun.webp?v=2", gid:"neko",   img:g => g.v3,    pos:"50% 12%", tint:"cv-gold",   fx:"sun" } },
  { id:"fog",    name:"擦掉雾气",     hook:"擦开镜子上的雾",     cls:"gx-4", icon:"coin",      live:true,
    cover:{ art:"assets/img/game-fog.webp?v=2", gid:"maid",  img:g => g.x,      pos:"50% 18%", tint:"cv-frost",  fx:"fog" } },
  { id:"memory", name:"记忆翻翻乐",   hook:"翻出成对的她",       cls:"gx-3", icon:"crown",     live:true,
    cover:{ art:"assets/img/game-mem.webp?v=3", fan:true,    tint:"cv-violet" } },
  /* KIV · 即将推出：代码保留，UI 不可进入 */
  { id:"truth",  name:"真心话大冒险", hook:"转瓶子，她来接招",   cls:"gx-2", icon:"chat-role",
    cover:{ art:"assets/img/game-truth.webp", gid:"neko",  img:g => g.v3,     pos:"42% 30%", tint:"cv-violet", fx:"bottle" } },
  { id:"heart",  name:"30秒心动挑战", hook:"接住她的飞吻和心",   cls:"gx-1", icon:"game",
    cover:{ art:"assets/img/game-heart.webp", gid:"maid",  img:g => g.lounge, pos:"54% 24%", tint:"cv-pink",   fx:"lips" } },
  { id:"quiz",   name:"默契问答",     hook:"5 道只有你答得上",   cls:"gx-2", icon:"chat-role",
    cover:{ art:"assets/img/game-quiz.webp", gid:"maid",  img:g => g.lounge, pos:"44% 20%", tint:"cv-gold",   fx:"bub" } },
  { id:"catch",  name:"接住飞吻",     hook:"别让情敌插队",       cls:"gx-6", icon:"gift",
    cover:{ art:"assets/img/game-catch.webp", gid:"neko",  img:g => g.lounge, pos:"50% 14%", tint:"cv-coral",  fx:"fall" } }
];
const LIVE  = GAMES.filter(g => g.live);
const SOON  = GAMES.filter(g => !g.live);
/* 撩她：从按钮弹出她嘟嘴的小头像贴纸 */
function popPout(g, from){
  const r = from.getBoundingClientRect(), el = document.createElement("div");
  el.className = "pout"; el.setAttribute("aria-hidden", "true");
  el.innerHTML = `<img src="assets/img/pout-${g.id}.webp?v=2" onerror="this.onerror=null;this.src='${g.v3}'" alt=""><i><img src="assets/icons/g/lips.webp" alt=""></i>`;
  el.style.left = (r.left + r.width / 2) + "px"; el.style.top = r.top + "px";
  document.querySelectorAll(".pout").forEach(x => x.remove());
  document.body.appendChild(el); setTimeout(() => el.remove(), 2700);
}
const liveVid = (x, pos = "50% 20%", worn = false) => x && (worn ? outfitVid(x) : x.video)
  ? `<video class="lv" src="${worn ? outfitVid(x) : x.video}" poster="${worn ? outfitImg(x) : x.v3}" muted autoplay loop playsinline preload="metadata"
      style="object-position:${pos}" aria-hidden="true" onerror="this.remove()"></video>` : "";
function gameCover(gm){
  const c = gm.cover || {};
  if(c.art) return phImg(c.art, "", gm.name, "", "50% 22%");
  if(c.fan){
    const FAN = { sweet:g => g.x, bunny:g => g.bikini, neko:g => g.lounge, summer:g => g.bikini, maid:g => g.x };
    return `<div class="cv-fan">${GIRLS.slice(0, 3).map(x =>
      `<span>${phImg((FAN[x.id] || (y => y.v3))(x), x.initial, "", "", "50% 16%")}</span>`).join("")}</div>
      <div class="cv-tint"></div>`;
  }
  const x = girl(c.gid);
  const src = (c.img && c.img(x)) || x.v3;
  return `${phImg(src, x.initial, "", "", c.pos || "50% 20%")}${liveVid(x, c.pos || "50% 20%")}
    <div class="cv-tint"></div>${FX[c.fx] || ""}`;
}
const gameOf = id => GAMES.find(x => x.id === id) || LIVE[0];

/* ---------- 段位：铜 → 银 → 金 → 钻石，按该游戏累计积分升段，越高倍率越高 ---------- */
const GTIERS = [
  { k:"bronze",  t:"铜牌", en:"Bronze",  at:0,   mul:1   },
  { k:"silver",  t:"银牌", en:"Silver",  at:60,  mul:1.2 },
  { k:"gold",    t:"金牌", en:"Gold",    at:180, mul:1.5 },
  { k:"diamond", t:"钻石", en:"Diamond", at:400, mul:2   }
];
const gtRec = id => (S.gt && S.gt[id]) || { xp:0, best:0, plays:0 };
function gTier(id){
  const xp = gtRec(id).xp || 0;
  let i = 0;
  for(let k = 0; k < GTIERS.length; k++) if(xp >= GTIERS[k].at) i = k;
  const cur = GTIERS[i], nxt = GTIERS[i + 1];
  return { ...cur, i, xp, next:nxt, need: nxt ? nxt.at - xp : 0,
    pct: nxt ? Math.min(1, (xp - cur.at) / (nxt.at - cur.at)) : 1 };
}
const MERCH_SVG = d => `<svg class="mart" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBE7A6"/><stop offset="1" stop-color="#B8862B"/></linearGradient></defs><g fill="none" stroke="url(#mg)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${d}</g></svg>`;
const MERCH_ART = {
  tee:MERCH_SVG('<path d="M22 10l-12 7 5 10 5-3v30h24V24l5 3 5-10-12-7c-1 4-5 7-10 7s-9-3-10-7z"/>'),
  cap:MERCH_SVG('<path d="M10 40c0-13 10-22 22-22s22 9 22 22"/><path d="M8 40h40c6 0 10 2 10 5H8z"/><path d="M32 18v-4"/>'),
  cup:MERCH_SVG('<path d="M18 14h24l-3 40H21z"/><path d="M16 14h28M20 24h20"/>'),
  bag:MERCH_SVG('<path d="M12 22h40l-4 32H16z"/><path d="M24 22v-5a8 8 0 0 1 16 0v5"/>')
};
const tierBadge = (id, cls = "") => {
  const T = gTier(id);
  return `<span class="tgb tg-${T.k} ${cls}">${ico("i-crown","ic")}${T.t}<em>×${T.mul}</em></span>`;
};
function tierBar(id){
  const T = gTier(id);
  return `<div class="tgbar" data-od-id="tierbar-${id}">
    <div class="tgbar-h">${tierBadge(id)}
      <span class="sm">${T.next ? `距离 ${T.next.t} 还差 ${T.need} 分` : "已达最高段位"}</span></div>
    <div class="tgbar-t"><i style="transform:scaleX(${T.pct})"></i></div>
    <div class="tgbar-f">${GTIERS.map((x, k) =>
      `<span class="${k <= T.i ? "on" : ""}">${x.t} ×${x.mul}</span>`).join("")}</div>
  </div>`;
}

/* ---------- 大厅 ---------- */
ROUTES.games = { view(){
  const g = girl();
  return {
    tab:"home",
    bar:`<div class="row-m"><div class="bar-t">亲密游戏</div></div>${ptLink()}`,
    html:`
    <div class="gpanel" data-od-id="games-pool">
      ${i3("game", 36)}
      <div class="row-m"><b style="font-size:15.5px;font-weight:700">每局都计分</b>
        <div class="sm" style="margin-top:3px">${LIVE.length} 个游戏 · 单局最多 +${RULES.gameMax} 积分 · 段位越高倍率越高</div></div>
      <b class="big gg" style="font-size:22px">×${Math.max(...LIVE.map(x => gTier(x.id).mul)).toFixed(1)}</b>
    </div>
    ${S.dbl ? `<div class="panel vhit" style="margin-top:10px;display:flex;align-items:center;gap:10px;padding:11px 14px" data-od-id="games-dbl">
      ${ico("i-coin")}<div class="row-m"><b style="font-size:13.5px">双倍积分卡已生效</b>
      <div class="sm" style="margin-top:2px">下一局计分的积分 ×2</div></div></div>` : ""}
    <div class="ghub" style="margin-top:12px" data-od-id="games-grid">
      ${LIVE.map((gm, i) => `<a class="gcardx ${i === 0 ? "wide" : ""} ${gm.cls} ${(gm.cover || {}).tint || ""}" href="#game/${gm.id}" data-od-id="gcard-${gm.id}">
        ${gameCover(gm)}
        ${gm.hot ? '<em class="h-badge hot">HOT</em>' : gm.isNew ? '<em class="h-badge">NEW</em>' : ""}
        <b>${esc(gm.name)}</b><em>${esc(gm.hook)}</em>
        ${tierBadge(gm.id, "oncard")}
      </a>`).join("")}
    </div>

    ${SOON.length ? `    <section class="sec" data-od-id="games-soon">
      <div class="sec-h"><h2 class="h2">即将推出</h2><span class="sm">Coming soon · ${SOON.length} 个</span></div>
      <div class="soonrow">
        ${SOON.map(gm => `<button class="scard" data-soon="${esc(gm.name)}" data-od-id="soon-${gm.id}">
          <span class="sc-ph">${gameCover(gm)}</span>
          <span class="sc-lk">${ico("i-lock")}</span>
          <b>${esc(gm.name)}</b><em>敬请期待</em>
        </button>`).join("")}
      </div>
    </section>` : ""}`,
    after(root){
      $$("[data-soon]", root).forEach(b => b.onclick = () => toast("即将上线，敬请期待", "i-lock"));
    }
  };
}};

/* ---------- 单个游戏的外壳 ---------- */
ROUTES.game = { view(id){
  const gm = gameOf(id || LIVE[0].id);
  if(!gm.live){                       /* KIV：直接敲 hash 也进不去 */
    setTimeout(() => { toast("即将上线，敬请期待", "i-lock"); nav("#games"); }, 0);
    return { tab:"home", bar:barBack("即将推出"), html:`<div class="empty"><p class="sm">这个游戏还在路上，敬请期待。</p>
      <a class="tbtn" href="#games" style="display:inline-block;margin-top:8px">回到亲密游戏</a></div>` };
  }
  const trial = !S.registered;
  return {
    tab:"home", noTabs:trial,
    bar:trial ? `<button class="ibtn hit" data-free onclick="nav('#front')" aria-label="返回">${ico("i-back")}</button>
      <div class="row-m"><div class="bar-t">${esc(gm.name)} · 免费试玩</div></div>${pgLogo}`
      : barBack(gm.name, "", `<div style="margin-left:auto">${ptLink()}</div>`),
    html:`<div id="gameHost" ${trial ? "data-free" : ""}>${gameIntro(gm)}</div>`,
    after(){ const b = $("#go"); if(b) b.onclick = () => startGame(gm); },
    leave(){ stopGame(); }
  };
}};

function gameIntro(gm){
  const g = girl(), rec = gtRec(gm.id);
  return `
  <section data-od-id="game-intro">
    <div class="panel" style="padding:0;overflow:hidden">
      <div class="rhero ${(gm.cover || {}).tint || ""}">
        ${phImg(outfitImg(g), g.initial, g.name + " 形象", "", "50% 16%")}${liveVid(g, "50% 14%", true)}
        <div class="cv-tint"></div>
        <div class="scrim"></div>
        <div style="position:absolute;z-index:3;left:16px;right:16px;bottom:14px">
          <div class="h1" style="font-size:22px">${esc(gm.name)}</div>
          <p class="sm" style="margin-top:4px;color:rgba(255,255,255,.85)">${esc(gm.hook)}</p>
        </div>
      </div>
      ${!S.registered ? `<p class="sm" style="padding:12px 16px 14px;color:var(--tx2)">免费试玩 1 局 · 注册后不限次数</p>` : `<div style="padding:14px 16px 16px">
        ${tierBar(gm.id)}
        <div style="margin-top:12px">${bondBar(g.id)}</div>
        <div class="row" style="border-top:1px solid var(--line-2)">
          <div class="row-m"><div class="row-t">这个游戏的最好成绩</div>
            <div class="row-s">已玩 ${rec.plays || 0} 局 · 累计段位分 ${rec.xp || 0}</div></div>
          <b class="big" style="font-size:19px;color:var(--gold-2)">${rec.best || 0}</b></div>
      </div>`}
    </div>
    <button class="btn btn-pri btn-w claim" id="go" style="margin-top:14px" data-od-id="game-start">
      ${ico("i-game")}${S.registered ? "开始游戏 · 本局计分" : "开始试玩"}</button>
    <a class="btn btn-gh btn-w" href="${S.registered ? "#games" : "#front"}" style="margin-top:9px">${S.registered ? "换个游戏" : "回到首页"}</a>
  </section>`;
}

/* ---------- 共用：开始 / 停止 / 结算 ---------- */
let G = null;
function stopGame(){
  if(!G) return;
  if(G.tick) clearInterval(G.tick);
  if(G.spawn) clearInterval(G.spawn);
  if(G.raf) cancelAnimationFrame(G.raf);
  if(G.off) try { G.off(); } catch(e){}
  G = null;
}
let settled = false;          /* 一局只能结算一次：超时与手动结束可能同时触发 */
function startGame(gm){
  if(!S.registered){                 /* 未注册只能玩 1 局 */
    if(S.trial) return pgGate("免费试玩已用完，注册后继续和她玩");
    S.trial = gm.id; save();
  }
  stopGame();
  settled = false;
  curGame = gm.id;
  const scored = true;              /* 每局都计分，没有练习模式 */
  ({ heart:playHeart, quiz:playQuiz, memory:playMemory, catch:playCatch, truth:playTruth, fog:playFog,
     rps:playRps, photo:playPhoto, sun:playSun })[gm.id](gm, scored);
}

/* ============================================================
   亲密游戏引擎：区块哈希最后一位数字开奖
   每局送 1000 体验筹码（不动积分余额），结束后按净赢折算积分（每局最多 +30）
   ============================================================ */
const HASH_START = 1000, HASH_ROUNDS = 8, HASH_CHIPS = [50, 100, 200];
const HASH_BETS = {
  hdress:[["odd","单","×1.95",1.95],["even","双","×1.95",1.95]],
  hoe:   [["odd","单","×1.95",1.95],["even","双","×1.95",1.95]],
  hbs:   [["small","小","0–4 · ×1.95",1.95],["big","大","5–9 · ×1.95",1.95]],
  hlucky:Array.from({length:10}, (_, n) => [String(n), String(n), "×9", 9]),
  hbp:   [["bank","庄","倒数第 2 位",1.95],["tie","和","相同 ×8",8],["play","闲","最后 1 位",1.95]]
};
const HASH_RULE = {
  hdress:"取哈希最后一位数字：单数（1 3 5 7 9）或双数（0 2 4 6 8）。猜中她就换下一套。",
  hoe:"取哈希最后一位数字：单数（1 3 5 7 9）或双数（0 2 4 6 8）。",
  hbs:"取哈希最后一位数字：0–4 为小，5–9 为大。",
  hlucky:"取哈希最后一位数字，猜中 0–9 中的那一个，赔 ×9。",
  hbp:"倒数第 2 位数字是庄、最后 1 位是闲，大的赢；相同为和，庄闲退回本金。"
};
const HEX = "0123456789abcdef";
const randHash = () => Array.from({ length:64 }, () => HEX[(Math.random() * 16) | 0]).join("");
function hashJudge(id, h){
  const idx = [];
  for(let i = h.length - 1; i >= 0 && idx.length < 2; i--) if(h[i] >= "0" && h[i] <= "9") idx.push(i);
  const d = idx[0] != null ? +h[idx[0]] : 0, d2 = idx[1] != null ? +h[idx[1]] : 0;
  const odd = d % 2 === 1, big = d >= 5, win = new Set();
  let push = false, tag, cls;
  if(id === "hbs"){ win.add(big ? "big" : "small"); tag = big ? "大" : "小"; cls = big ? "a" : "b"; }
  else if(id === "hlucky"){ win.add(String(d)); tag = String(d); cls = "n"; }
  else if(id === "hbp"){
    if(d2 === d){ win.add("tie"); push = true; tag = "和"; cls = "t"; }
    else { const bk = d2 > d; win.add(bk ? "bank" : "play"); tag = bk ? "庄" : "闲"; cls = bk ? "a" : "b"; }
  } else { win.add(odd ? "odd" : "even"); tag = odd ? "单" : "双"; cls = odd ? "a" : "b"; }
  return { d, d2, idx, win, push, tag, cls };
}
/* 显示：0x 开头 8 位 … 结尾若干位，开奖数字高亮 */
function hashHTML(h, idx){
  const from = Math.min(h.length - 14, ...(idx.length ? idx : [h.length - 1]));
  const tail = [...h.slice(from)].map((c, k) => idx.includes(from + k) ? `<mark>${c}</mark>` : c).join("");
  return `0x${h.slice(0, 8)}<i>…</i>${tail}`;
}

function playHash(gm, scored){
  const g = girl(), bets = HASH_BETS[gm.id], dress = gm.id === "hdress";
  const L = RPS_LINE[g.id] || RPS_LINE.bunny;
  G = { chips:HASH_START, round:0, wins:0, chip:100, stake:{}, road:[], step:0, lock:false, surprise:false,
        blk:39000000 + ((Math.random() * 900000) | 0) };
  const tierAt = i => RPS_LADDER[Math.min(i, RPS_LADDER.length - 1)];
  const media = () => {
    const k = dress ? tierAt(G.step) : wornTier(g.id), img = tierImg(g, k), v = tierVid(g, k);
    return phImg(img, g.initial, g.name, "", "50% 18%") +
      (v ? `<video class="lv" src="${v}" poster="${img}" muted autoplay loop playsinline style="object-position:50% 18%" aria-hidden="true" onerror="this.remove()"></video>` : "");
  };
  const ladder = () => RPS_LADDER.map((k, i) => {
    const got = i <= G.step;
    return `<span class="rstep ${got ? "got" : ""} ${i === G.step ? "cur" : ""}">${phImg(tierImg(g, k), g.initial, "", "", "50% 18%")}
      ${got ? "" : `<i class="lk">${ico("i-lock","ic")}</i>`}<b>${esc(tierOf(k).t)}</b></span>`;
  }).join(`<i class="rarrow">${ico("i-next","ic")}</i>`);
  const fmt = n => n.toLocaleString("en-US");
  const staked = () => Object.values(G.stake).reduce((a, b) => a + b, 0);

  $("#gameHost").innerHTML = `
  <section data-od-id="game-run" class="hx hx-${gm.id}">
    <div class="hx-top">
      <span><small>体验筹码</small><b id="hxChips">${fmt(G.chips)}</b></span>
      <span><small>局数</small><b><u id="hxRound">1</u> / ${HASH_ROUNDS}</b></span>
      <span><small>区块高度</small><b id="hxBlk">#${fmt(G.blk)}</b></span>
    </div>
    <div class="hx-stage" id="hxStage" data-react-pos="right:10px;bottom:58px">
      <div class="hx-ph" id="hxPh">${media()}</div>
      <div class="hx-shade"></div>
      ${dress ? `<div class="rladder hx-lad" id="hxLad">${ladder()}</div>` : ""}
      <div class="hx-dealer"><em>荷官</em>${esc(g.name)}<small id="hxWear">${esc(tierOf(dress ? tierAt(0) : wornTier(g.id)).t)}</small></div>
      <div class="hx-say" id="hxSay">${dress ? "猜中单双，我就换下一套给你看～" : "下注吧，我来开奖～"}</div>
      <div class="hx-res" id="hxRes"></div>
    </div>
    <div class="hx-hash" data-od-id="hash-box">
      <div class="hx-hh"><b>区块哈希</b><small>${esc(HASH_RULE[gm.id])}</small></div>
      <code id="hxHash">0x········<i>…</i>··············</code>
    </div>
    <div class="hx-road" id="hxRoad" aria-label="开奖走势"><span class="hx-rl">走势</span></div>
    <div class="hx-bets n${bets.length}" id="hxBets">
      ${bets.map(([k, t, sub]) => `<button class="hx-bet" data-hb="${k}" data-od-id="hb-${k}"><b>${t}</b><small>${sub}</small><em class="hx-stk"></em></button>`).join("")}
    </div>
    <div class="hx-chips">
      ${HASH_CHIPS.map(c => `<button class="hx-chip ${c === G.chip ? "on" : ""}" data-chip="${c}">${c}</button>`).join("")}
      <button class="hx-clear" id="hxClear">清空</button>
    </div>
    <button class="btn btn-pri btn-w hx-go" id="hxGo" disabled>${ico("i-coin")}下注开奖</button>
    ${modeBar(scored)}
    <p class="sm" style="margin-top:10px;text-align:center">体验筹码只在本局使用，结束后按净赢折算积分（每局最多 +${RULES.gameMax}）。</p>
  </section>`;

  const paintStake = () => {
    $$("[data-hb]").forEach(b => { const v = G.stake[b.dataset.hb] || 0; b.classList.toggle("on", v > 0); b.querySelector(".hx-stk").textContent = v ? fmt(v) : ""; });
    $("#hxGo").disabled = !staked();
    $("#hxGo").lastChild.textContent = staked() ? `下注 ${fmt(staked())} · 开奖` : "下注开奖";
  };
  $$("[data-chip]").forEach(b => b.onclick = () => {
    G.chip = +b.dataset.chip; $$("[data-chip]").forEach(x => x.classList.toggle("on", x === b));
  });
  $$("[data-hb]").forEach(b => b.onclick = () => {
    if(!G || G.lock) return;
    if(staked() + G.chip > G.chips){ toast("筹码不够了，换小一点的筹码", "i-coin"); return; }
    G.stake[b.dataset.hb] = (G.stake[b.dataset.hb] || 0) + G.chip;
    burst(b.getBoundingClientRect(), { n:6, kind:"dot", spread:26 });
    paintStake();
  });
  $("#hxClear").onclick = () => { if(G && !G.lock){ G.stake = {}; paintStake(); } };
  $("#quit").onclick = done;
  $("#hxGo").onclick = draw;

  function draw(){
    if(!G || G.lock || !staked()) return;
    G.lock = true;
    const put = staked();
    G.chips -= put; $("#hxChips").textContent = fmt(G.chips);
    $$(".hx-bet,.hx-chip,#hxGo,#hxClear").forEach(b => b.setAttribute("disabled", ""));
    G.blk += 1 + ((Math.random() * 3) | 0); $("#hxBlk").textContent = "#" + fmt(G.blk);
    $("#hxRes").className = "hx-res"; $("#hxSay").textContent = "开奖中…";
    const code = $("#hxHash"), final = randHash(), r = hashJudge(gm.id, final);
    code.classList.add("rolling");
    const t0 = Date.now(), dur = rm() ? 0 : 1500;
    const roll = setInterval(() => {
      if(!G){ clearInterval(roll); return; }
      if(Date.now() - t0 < dur){ code.innerHTML = hashHTML(randHash(), []); return; }
      clearInterval(roll); code.classList.remove("rolling");
      code.innerHTML = hashHTML(final, gm.id === "hbp" ? r.idx : r.idx.slice(0, 1));
      settle(put, r);
    }, 55);
    G.roll = roll;
  }

  function settle(put, r){
    if(!G) return;
    let back = 0;
    for(const [k, , , odds] of bets){
      const v = G.stake[k] || 0; if(!v) continue;
      if(r.win.has(k)) back += Math.round(v * odds);
      else if(r.push && (k === "bank" || k === "play")) back += v;
    }
    const net = back - put;
    G.chips += back; G.round++; if(net > 0) G.wins++;
    $("#hxChips").textContent = fmt(G.chips);
    const res = $("#hxRes");
    res.innerHTML = `<b>${gm.id === "hbp" ? `庄 ${r.d2} · 闲 ${r.d}` : `尾数 ${r.d}`}</b><span>${r.tag}</span><em>${net > 0 ? "+" + fmt(net) : net < 0 ? "−" + fmt(-net) : "退回"}</em>`;
    res.className = "hx-res show " + (net > 0 ? "win" : net < 0 ? "lose" : "push");
    G.road.push(r); if(G.road.length > 20) G.road.shift();
    $("#hxRoad").innerHTML = `<span class="hx-rl">走势</span>` + G.road.map(x => `<i class="${x.cls}">${x.tag}</i>`).join("");
    $$("[data-hb]").forEach(b => b.classList.toggle("hit", r.win.has(b.dataset.hb)));
    const stage = $("#hxStage");
    if(net > 0){
      burst(res.getBoundingClientRect(), { n:16, kind:"heart", spread:60 });
      react(stage, "win", g.id);
      if(dress && G.step < RPS_LADDER.length - 1){
        G.step++;
        setTimeout(() => {
          if(!G) return;
          $("#hxPh").innerHTML = media(); $("#hxLad").innerHTML = ladder();
          $("#hxWear").textContent = tierOf(tierAt(G.step)).t;
          pulseOnce(stage, "flick", 600);
        }, rm() ? 0 : 700);
        $("#hxSay").textContent = L.win[Math.min(G.step - 1, L.win.length - 1)];
      } else if(dress && !G.surprise){
        G.surprise = true; $("#hxSay").textContent = RPS_SURPRISE[g.id] || RPS_SURPRISE.bunny;
      } else $("#hxSay").textContent = L.win[(G.wins - 1) % L.win.length];
    } else {
      react(stage, net < 0 ? "hit" : "idle", g.id);
      $("#hxSay").textContent = net < 0 ? L.lose[(G.round - G.wins - 1) % L.lose.length] : L.tie[0];
    }
    $("#hxRound").textContent = Math.min(G.round + 1, HASH_ROUNDS);
    setTimeout(() => {
      if(!G) return;
      G.stake = {}; G.lock = false;
      $$(".hx-bet,.hx-chip,#hxClear").forEach(b => b.removeAttribute("disabled"));
      $$("[data-hb]").forEach(b => b.classList.remove("hit"));
      paintStake();
      if(G.round >= HASH_ROUNDS || G.chips < HASH_CHIPS[0]) done();
    }, rm() ? 200 : 1700);
  }

  function done(){
    if(!G) return;
    if(G.roll) clearInterval(G.roll);
    const net = G.chips - HASH_START, rounds = G.round, wins = G.wins;
    const earned = rounds ? (net > 0 ? Math.min(RULES.gameMax, Math.max(6, Math.round(net / 25))) : 3) : 0;
    gameFinish(gm, { score:Math.max(0, net), scored, earned,
      detail:`赢 ${wins} 局 / 共 ${rounds} 局 · ${net >= 0 ? "净赢" : "净输"} ${fmt(Math.abs(net))} 筹码` });
  }
}


/* ---------- 共用：她当前造型的照片 + 视频 ---------- */
function herMedia(g, k, pos = "50% 18%"){
  const img = tierImg(g, k), v = tierVid(g, k);
  return phImg(img, g.initial, g.name, "", pos) +
    (v ? `<video class="lv" src="${v}" poster="${img}" muted autoplay loop playsinline style="object-position:${pos}" aria-hidden="true" onerror="this.remove()"></video>` : "");
}

/* ============================================================
   圈地揭图（Gals Panic 式）：在雾面上画线圈地，圈掉 75% 就把她整个揭开
   ============================================================ */
const RV_COLS = 24, RV_ROWS = 32, RV_WIN = 75, RV_LEN = 90;
function playReveal(gm, scored){
  const g = girl(), img = new Image();
  img.src = bkImg(g);
  $("#gameHost").innerHTML = `
  <section data-od-id="game-run" class="rv">
    <div class="rv-top"><span><small>已揭开</small><b id="rvPct">0%</b></span><span><small>生命</small><b id="rvLife">♥♥♥</b></span><span><small>剩余</small><b id="rvTm">${RV_LEN}</b></span></div>
    <div class="rv-bar"><i id="rvBar"></i><em style="left:${RV_WIN}%"></em></div>
    <div class="rv-wrap" id="rvWrap"><canvas id="rvC"></canvas><div class="rv-tip" id="rvTip">从边上出发画线，绕回边上就能圈走一块。别让小精灵碰到你的线！</div></div>
    <div class="rv-pad">
      <button data-d="0,-1" aria-label="上">▲</button><button data-d="-1,0" aria-label="左">◀</button>
      <button data-d="0,1" aria-label="下">▼</button><button data-d="1,0" aria-label="右">▶</button>
    </div>
    ${modeBar(scored)}
  </section>`;
  const cv = $("#rvC"), wrap = $("#rvWrap"), ctx = cv.getContext("2d");
  const avail = Math.max(260, (document.getElementById("stage").clientHeight || 700) - (innerHeight < 760 ? 235 : 290));
  const W = Math.min(wrap.clientWidth, Math.floor(avail * 3 / 4)), H = Math.round(W * 4 / 3);
  const dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px"; ctx.scale(dpr, dpr);
  const cw = W / RV_COLS, ch = H / RV_ROWS;
  const grid = new Uint8Array(RV_COLS * RV_ROWS);   // 0 雾面 / 1 已揭开 / 2 正在画的线
  const at = (x, y) => grid[y * RV_COLS + x];
  const set = (x, y, v) => { grid[y * RV_COLS + x] = v; };
  for(let x = 0; x < RV_COLS; x++){ set(x, 0, 1); set(x, RV_ROWS - 1, 1); }
  for(let y = 0; y < RV_ROWS; y++){ set(0, y, 1); set(RV_COLS - 1, y, 1); }
  G = { px:(RV_COLS / 2) | 0, py:RV_ROWS - 1, dx:0, dy:0, draw:false, trail:[], start:null, life:3, t:0,
        ex:RV_COLS / 2, ey:RV_ROWS / 3, vx:.075, vy:.058, pct:0, over:false };
  const fog = document.createElement("canvas"); fog.width = W; fog.height = H;
  function paintFog(){
    const f = fog.getContext("2d"); f.clearRect(0, 0, W, H);
    for(let y = 0; y < RV_ROWS; y++) for(let x = 0; x < RV_COLS; x++) if(at(x, y) === 0){
      f.fillStyle = (x + y) % 2 ? "rgba(26,20,30,.96)" : "rgba(32,25,36,.96)"; f.fillRect(x * cw, y * ch, cw + .5, ch + .5);
    }
    f.strokeStyle = "rgba(233,196,106,.12)"; f.lineWidth = 1;
    for(let x = 1; x < RV_COLS; x++){ f.beginPath(); f.moveTo(x * cw, 0); f.lineTo(x * cw, H); f.stroke(); }
    for(let y = 1; y < RV_ROWS; y++){ f.beginPath(); f.moveTo(0, y * ch); f.lineTo(W, y * ch); f.stroke(); }
    let c = 0; for(let i = 0; i < grid.length; i++) if(grid[i] === 1) c++;
    G.pct = Math.round(c / grid.length * 100);
    $("#rvPct").textContent = G.pct + "%"; $("#rvBar").style.transform = `scaleX(${G.pct / 100})`;
  }
  function frame(){
    if(!G) return;
    ctx.clearRect(0, 0, W, H);
    if(img.complete && img.naturalWidth){
      const s = Math.max(W / img.naturalWidth, H / img.naturalHeight), iw = img.naturalWidth * s, ih = img.naturalHeight * s;
      ctx.drawImage(img, (W - iw) / 2, (H - ih) * .2, iw, ih);
    }
    if(!G.over) ctx.drawImage(fog, 0, 0, W, H);
    ctx.fillStyle = "#FFD43B";
    for(const [x, y] of G.trail) ctx.fillRect(x * cw + cw * .2, y * ch + ch * .2, cw * .6, ch * .6);
    if(!G.over){
      // 小精灵
      ctx.beginPath(); ctx.arc(G.ex * cw, G.ey * ch, Math.min(cw, ch) * .7, 0, 7);
      ctx.fillStyle = "#FF4F7B"; ctx.shadowColor = "#FF4F7B"; ctx.shadowBlur = 14; ctx.fill(); ctx.shadowBlur = 0;
      // 玩家
      ctx.beginPath(); ctx.arc(G.px * cw + cw / 2, G.py * ch + ch / 2, Math.min(cw, ch) * .62, 0, 7);
      ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = "#FFC400"; ctx.stroke();
    }
  }
  function close(){
    for(const [x, y] of G.trail) set(x, y, 1);
    G.trail = []; G.draw = false;
    // 小精灵所在的那块保留雾面，其余没连到它的全部揭开
    const seen = new Uint8Array(grid.length), st = [[G.ex | 0, G.ey | 0]];
    while(st.length){
      const [x, y] = st.pop(); if(x < 0 || y < 0 || x >= RV_COLS || y >= RV_ROWS) continue;
      const i = y * RV_COLS + x; if(seen[i] || grid[i] !== 0) continue; seen[i] = 1;
      st.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    let gained = 0;
    for(let i = 0; i < grid.length; i++) if(grid[i] === 0 && !seen[i]){ grid[i] = 1; gained++; }
    paintFog();
    if(gained > 20) burst(cv.getBoundingClientRect(), { n:10, kind:"heart", spread:60 });
    if(G.pct >= RV_WIN) win();
  }
  function hit(){
    G.life--; $("#rvLife").textContent = "♥".repeat(Math.max(0, G.life)) || "—";
    for(const [x, y] of G.trail) set(x, y, 0);
    G.trail = []; G.draw = false;
    if(G.start){ G.px = G.start[0]; G.py = G.start[1]; }
    G.dx = G.dy = 0;
    pulseOnce(wrap, "flick", 520); toast(`${g.name}：哎呀，被抓到了～`, "i-heart");
    if(G.life <= 0) done();
  }
  function step(){
    if(!G || G.over || (!G.dx && !G.dy)) return;
    const nx = G.px + G.dx, ny = G.py + G.dy;
    if(nx < 0 || ny < 0 || nx >= RV_COLS || ny >= RV_ROWS){ G.dx = G.dy = 0; return; }
    const c = at(nx, ny);
    if(c === 2){ G.dx = G.dy = 0; return; }
    if(c === 0){ if(!G.draw){ G.draw = true; G.start = [G.px, G.py]; } set(nx, ny, 2); G.trail.push([nx, ny]); }
    G.px = nx; G.py = ny;
    if(c === 1 && G.draw) close();
  }
  function moveEnemy(){
    if(!G || G.over) return;
    let nx = G.ex + G.vx, ny = G.ey + G.vy;
    const free = (x, y) => { const cx = x | 0, cy = y | 0; return cx >= 0 && cy >= 0 && cx < RV_COLS && cy < RV_ROWS && at(cx, cy) !== 1; };
    if(!free(nx, G.ey)){ G.vx = -G.vx; nx = G.ex + G.vx; }
    if(!free(G.ex, ny)){ G.vy = -G.vy; ny = G.ey + G.vy; }
    if(free(nx, ny)){ G.ex = nx; G.ey = ny; }
    if(at(G.ex | 0, G.ey | 0) === 2) hit();
  }
  function loop(){ if(!G) return; moveEnemy(); frame(); G.raf = requestAnimationFrame(loop); }
  function win(){
    G.over = true; frame();
    toast(`${g.name}：被你全部看光了…（脸红）`, "i-heart");
    confetti(wrap);
    setTimeout(done, rm() ? 300 : 1800);
  }
  function done(){
    if(!G) return;
    const pct = G.pct, won = pct >= RV_WIN;
    gameFinish(gm, { score:pct, scored, earned:Math.min(RULES.gameMax, Math.round(pct * .3) + (won ? 8 : 0)),
      detail:`揭开 ${pct}% · ${won ? "完整揭开她" : "差一点就看光了"}` });
  }
  const go = (dx, dy) => { if(!G) return; G.dx = dx; G.dy = dy; const t = $("#rvTip"); if(t) t.remove(); };
  $$("[data-d]").forEach(b => b.onpointerdown = e => { e.preventDefault(); const [dx, dy] = b.dataset.d.split(",").map(Number); go(dx, dy); });
  let sx = 0, sy = 0;
  cv.addEventListener("pointerdown", e => { sx = e.clientX; sy = e.clientY; });
  cv.addEventListener("pointerup", e => {
    const ddx = e.clientX - sx, ddy = e.clientY - sy;
    if(Math.max(Math.abs(ddx), Math.abs(ddy)) < 14) return;
    Math.abs(ddx) > Math.abs(ddy) ? go(Math.sign(ddx), 0) : go(0, Math.sign(ddy));
  });
  const key = e => { const m = { ArrowUp:[0,-1], ArrowDown:[0,1], ArrowLeft:[-1,0], ArrowRight:[1,0] }[e.key]; if(m){ e.preventDefault(); go(...m); } };
  addEventListener("keydown", key); G.off = () => removeEventListener("keydown", key);
  $("#quit").onclick = done;
  paintFog(); img.onload = frame;
  G.spawn = setInterval(step, 75);
  G.tick = setInterval(() => { if(!G) return; G.t++; $("#rvTm").textContent = RV_LEN - G.t; if(G.t >= RV_LEN) done(); }, 1000);
  loop();
}

/* ============================================================
   抽卡收集：每局 10 张抽卡券，抽她们的写真卡（R / SR / SSR）
   ============================================================ */
const GC_RATE = { SSR:.08, SR:.30 }, GC_PT = { R:1, SR:3, SSR:10 }, GC_TICKETS = 10;
function gcPool(){
  const out = [];
  for(const x of GIRLS){
    const add = (k, r, t) => { const src = k === "sun" ? x.sun : tierImg(x, k); if(src) out.push({ id:`${x.id}:${k}`, g:x, src, r, t }); };
    add("daily", "R", "日常"); add("lounge", "R", "夜店派对"); add("v3", "SR", "招牌造型"); add("x", "SR", "睡衣");
    add("bikini", "SSR", "比基尼"); if(x.sun) add("sun", "SSR", "海边私房");
  }
  return out;
}
function playGacha(gm, scored){
  const pool = gcPool(), byR = r => pool.filter(c => c.r === r);
  S.cards = S.cards || [];
  G = { left:GC_TICKETS, pts:0, got:[], news:0, best:"R", lock:false };
  const roll = () => {
    const x = Math.random(), r = x < GC_RATE.SSR ? "SSR" : x < GC_RATE.SSR + GC_RATE.SR ? "SR" : "R";
    const list = byR(r); return list[(Math.random() * list.length) | 0];
  };
  const owned = () => pool.filter(c => S.cards.includes(c.id)).length;
  $("#gameHost").innerHTML = `
  <section data-od-id="game-run" class="gc">
    <div class="gc-top"><span><small>抽卡券</small><b id="gcLeft">${G.left}</b></span><span><small>本局积分</small><b id="gcPts">0</b></span><span><small>图鉴</small><b id="gcOwn">${owned()} / ${pool.length}</b></span></div>
    <div class="gc-stage" id="gcStage">
      <div class="gc-card" id="gcCard"><div class="gc-back"><img src="assets/icons/g/crown.webp" alt=""><b>MBA66</b><small>私房写真卡</small></div><div class="gc-front" id="gcFront"></div></div>
      <div class="gc-rays" id="gcRays"></div>
    </div>
    <div class="gc-rates"><em class="ssr">SSR 8%</em><em class="sr">SR 30%</em><em class="r">R 62%</em></div>
    <div class="gc-row" id="gcRow"></div>
    <div class="gc-btns"><button class="btn btn-gh" id="gc1">单抽 · 1 张券</button><button class="btn btn-pri" id="gc10">十连抽 · 全部</button></div>
    ${modeBar(scored)}
  </section>`;
  const paintTop = () => { $("#gcLeft").textContent = G.left; $("#gcPts").textContent = G.pts; $("#gcOwn").textContent = `${owned()} / ${pool.length}`;
    $("#gc1").disabled = $("#gc10").disabled = G.left <= 0 || G.lock; };
  function take(c){
    const isNew = !S.cards.includes(c.id);
    if(isNew){ S.cards.push(c.id); G.news++; }
    G.pts += GC_PT[c.r] + (isNew ? 0 : 0); G.got.push(c);
    if(GC_PT[c.r] > GC_PT[G.best]) G.best = c.r;
    save();
    $("#gcRow").insertAdjacentHTML("afterbegin", `<span class="gc-mini ${c.r.toLowerCase()}">${phImg(c.src, c.g.initial, "", "", "50% 18%")}<b>${c.r}</b></span>`);
    return isNew;
  }
  function showOne(c, isNew, cb){
    const card = $("#gcCard"), rays = $("#gcRays");
    $("#gcFront").innerHTML = `${phImg(c.src, c.g.initial, c.g.name + " " + c.t, "", "50% 18%")}
      <span class="gc-tag ${c.r.toLowerCase()}">${c.r}</span>${isNew ? `<span class="gc-new">NEW</span>` : ""}
      <span class="gc-cap"><b>${esc(c.g.name)}</b><small>${esc(c.t)}</small></span>`;
    card.className = "gc-card"; rays.className = "gc-rays"; void card.offsetWidth;
    card.classList.add("flip", c.r.toLowerCase()); rays.classList.add("on", c.r.toLowerCase());
    if(c.r === "SSR"){ setTimeout(() => { confetti($("#gcStage")); toast(`${c.g.name}：SSR！这张只给你看哦～`, "i-heart"); }, 420); }
    else if(c.r === "SR") setTimeout(() => burst(card.getBoundingClientRect(), { n:12, kind:"heart", spread:60 }), 420);
    setTimeout(cb, rm() ? 100 : (c.r === "SSR" ? 1500 : 900));
  }
  function pull(n){
    if(!G || G.lock || G.left <= 0) return;
    G.lock = true; n = Math.min(n, G.left); G.left -= n; paintTop();
    const cards = Array.from({ length:n }, roll);
    if(n >= 10 && !cards.some(c => c.r !== "R")){ const sr = byR("SR"); cards[9] = sr[(Math.random() * sr.length) | 0]; }   // 十连保底 SR
    let i = 0;
    const nextOne = () => {
      if(!G) return;
      if(i >= cards.length){ G.lock = false; paintTop(); if(G.left <= 0) setTimeout(done, 700); return; }
      const c = cards[i++], isNew = take(c); paintTop();
      showOne(c, isNew, nextOne);
    };
    nextOne();
  }
  function done(){
    if(!G) return;
    gameFinish(gm, { score:G.pts, scored, earned:Math.min(RULES.gameMax, G.pts),
      detail:`抽了 ${G.got.length} 张 · 新卡 ${G.news} 张 · 最好 ${G.best}` });
  }
  $("#gc1").onclick = () => pull(1);
  $("#gc10").onclick = () => pull(10);
  $("#quit").onclick = done;
  paintTop();
}

/* ============================================================
   放置养成：点她涨爱心，升级后自动涨；爱心攒够她就换装。离线也在涨（最多 8 小时）
   ============================================================ */
const ID_UP = [
  { k:"a", t:"送她花", s:"每点一下 +1", base:20,  mul:1.6 },
  { k:"b", t:"陪她聊天", s:"每秒自动 +1", base:60,  mul:1.7 },
  { k:"c", t:"带她约会", s:"每秒自动 +5", base:400, mul:1.8 }
];
const ID_STAGE = [[0, "daily"], [300, "lounge"], [1200, "x"], [3000, "bikini"]];
function playIdle(gm, scored){
  const g = girl();
  const st = (S.idle = S.idle || {})[g.id] = S.idle[g.id] || { h:0, tot:0, a:0, b:0, c:0, t:Date.now() };
  const tapV = () => 1 + st.a, rate = () => st.b + st.c * 5;
  const cost = u => Math.round(u.base * Math.pow(u.mul, st[u.k]));
  const stageOf = () => ID_STAGE.filter(x => st.tot >= x[0]).pop()[1];
  const nextOf = () => ID_STAGE.find(x => st.tot < x[0]);
  const away = Math.min(8 * 3600, (Date.now() - (st.t || Date.now())) / 1000), offline = Math.floor(away * rate() * .5);
  if(offline > 0){ st.h += offline; st.tot += offline; }
  st.t = Date.now(); save();
  G = { gain:0, cur:stageOf() };
  $("#gameHost").innerHTML = `
  <section data-od-id="game-run" class="id">
    <div class="id-top"><span><small>爱心</small><b id="idH">${Math.floor(st.h)}</b></span><span><small>每秒</small><b id="idR">+${rate()}</b></span><span><small>每点</small><b id="idT">+${tapV()}</b></span></div>
    <div class="id-stage" id="idStage" data-react-pos="right:10px;top:10px">
      <div class="id-ph" id="idPh">${herMedia(g, G.cur)}</div>
      <div class="id-shade"></div>
      <div class="id-tap">${ico("i-heart")}点她涨爱心</div>
      <div class="id-next" id="idNext"></div>
    </div>
    <div class="id-ups" id="idUps"></div>
    ${modeBar(scored)}
  </section>`;
  if(offline > 0) setTimeout(() => toast(`${g.name}：你不在的时候我好想你，攒了 ${offline} 颗爱心～`, "i-heart"), 400);
  function paint(){
    if(!G || !$("#idH")) return;
    $("#idH").textContent = Math.floor(st.h); $("#idR").textContent = "+" + rate(); $("#idT").textContent = "+" + tapV();
    const nx = nextOf();
    $("#idNext").innerHTML = nx ? `<span>再攒 <b>${Math.ceil(nx[0] - st.tot)}</b> 颗爱心，她换上「${esc(tierOf(nx[1]).t)}」</span><i><u style="width:${Math.min(100, st.tot / nx[0] * 100)}%"></u></i>`
      : `<span>她已经换上最性感的一套了～</span><i><u style="width:100%"></u></i>`;
    $("#idUps").innerHTML = ID_UP.map(u => `<button class="id-up" data-up="${u.k}" ${st.h < cost(u) ? "disabled" : ""}>
      <span class="id-ui">${ico(u.k === "a" ? "i-rose" : u.k === "b" ? "i-lips" : "i-heart")}</span>
      <span class="id-um"><b>${u.t} <em>Lv.${st[u.k]}</em></b><small>${u.s}</small></span>
      <span class="id-uc">${ico("i-heart")}${cost(u)}</span></button>`).join("");
    $$("[data-up]").forEach(b => b.onclick = () => buyUp(b.dataset.up));
    const now = stageOf();
    if(now !== G.cur){
      G.cur = now; $("#idPh").innerHTML = herMedia(g, now);
      confetti($("#idStage")); toast(`${g.name}：攒了这么多爱心…我换一套给你看～`, "i-heart");
    }
  }
  function add(n){ st.h += n; st.tot += n; G.gain += n; }
  function buyUp(k){
    const u = ID_UP.find(x => x.k === k), c = cost(u);
    if(st.h < c) return;
    st.h -= c; st[k]++; save(); paint();
    toast(`${u.t} 升到 Lv.${st[k]}`, "i-heart");
  }
  $("#idStage").addEventListener("pointerdown", e => {
    if(!G) return;
    add(tapV());
    const f = document.createElement("i"); f.className = "id-float"; f.textContent = "+" + tapV() + " ♥";
    const r = $("#idStage").getBoundingClientRect(); f.style.left = (e.clientX - r.left) + "px"; f.style.top = (e.clientY - r.top) + "px";
    $("#idStage").appendChild(f); setTimeout(() => f.remove(), 900);
    if(Math.random() < .12) react($("#idStage"), "hit", g.id);
    paint();
  });
  G.tick = setInterval(() => { if(!G) return; add(rate()); st.t = Date.now(); paint(); if(G.gain && G.gain % 50 < rate()) save(); }, 1000);
  function done(){
    if(!G) return;
    st.t = Date.now(); save();
    gameFinish(gm, { score:Math.floor(G.gain), scored, earned:Math.min(RULES.gameMax, Math.floor(G.gain / 30) + (G.gain ? 2 : 0)),
      detail:`这次攒了 ${Math.floor(G.gain)} 颗爱心 · 她现在穿「${tierOf(G.cur).t}」` });
  }
  $("#quit").onclick = done;
  paint();
}

/* ============================================================
   美女老虎机：每局 10 次免费转，三个一样就中奖，三个比基尼她直接换上
   ============================================================ */
const SL_SYM = [
  { k:"bikini", w:1, pay:200 }, { k:"lips", w:2, pay:80 }, { k:"crown", w:2, pay:60 },
  { k:"heart", w:3, pay:40 }, { k:"coin", w:3, pay:30 }, { k:"rose", w:3, pay:20 }
];
const SL_SPINS = 10;
function playSlot(gm, scored){
  const g = girl();
  G = { left:SL_SPINS, win:0, jack:false, lock:false, hits:0 };
  const pick = () => { const tot = SL_SYM.reduce((a, x) => a + x.w, 0); let r = Math.random() * tot; for(const x of SL_SYM){ r -= x.w; if(r < 0) return x; } return SL_SYM[5]; };
  const icon = k => `<img src="assets/icons/g/${k}.webp" alt="">`;
  $("#gameHost").innerHTML = `
  <section data-od-id="game-run" class="sl">
    <div class="sl-top"><span><small>剩余次数</small><b id="slLeft">${G.left}</b></span><span><small>本局赢得</small><b id="slWin">0</b></span></div>
    <div class="sl-stage" id="slStage" data-react-pos="right:10px;top:10px"><div class="sl-ph" id="slPh">${herMedia(g, wornTier(g.id))}</div><div class="sl-shade"></div>
      <div class="sl-say" id="slSay">转一下嘛，三个比基尼我就换给你看～</div></div>
    <div class="sl-mach">
      <div class="sl-reels">${[0,1,2].map(i => `<div class="sl-reel"><div class="sl-strip" id="slR${i}">${icon(SL_SYM[(i * 2) % 6].k)}</div></div>`).join("")}</div>
      <div class="sl-line"></div>
      <div class="sl-msg" id="slMsg">三个一样就中奖</div>
    </div>
    <div class="sl-pay">${SL_SYM.map(x => `<span>${icon(x.k)}${icon(x.k)}${icon(x.k)}<b>${x.pay}</b></span>`).join("")}</div>
    <button class="btn btn-pri btn-w sl-go" id="slGo">${ico("i-coin")}转一下</button>
    ${modeBar(scored)}
  </section>`;
  function spin(){
    if(!G || G.lock || G.left <= 0) return;
    G.lock = true; G.left--; $("#slLeft").textContent = G.left; $("#slGo").disabled = true; $("#slMsg").textContent = "转动中…";
    let res = [pick(), pick(), pick()];
    if(Math.random() < .16){ res = [res[0], res[0], res[0]]; }            // 演示：中奖机会高一点
    else if(Math.random() < .3){ res[1] = res[0]; }
    res.forEach((sym, i) => {
      const el = $("#slR" + i), n = 14 + i * 5;
      el.innerHTML = Array.from({ length:n }, () => icon(pick().k)).join("") + icon(sym.k);
      const h = el.parentElement.clientHeight;
      el.querySelectorAll("img").forEach(m => { m.style.height = m.style.flexBasis = h + "px"; });
      el.style.transition = "none"; el.style.transform = "translateY(0)"; void el.offsetWidth;
      el.style.transition = rm() ? "none" : `transform ${0.9 + i * 0.35}s cubic-bezier(.15,.8,.25,1.02)`;
      el.style.transform = `translateY(${-n * h}px)`;
    });
    setTimeout(() => settle(res), rm() ? 50 : 0.9 * 1000 + 2 * 350 + 120);
  }
  function settle(res){
    if(!G) return;
    const three = res[0].k === res[1].k && res[1].k === res[2].k, two = res[0].k === res[1].k;
    let won = 0;
    if(three) won = res[0].pay; else if(two) won = 10;
    G.win += won; if(won) G.hits++;
    $("#slWin").textContent = G.win;
    const msg = $("#slMsg"), stage = $("#slStage");
    if(three && res[0].k === "bikini"){
      msg.textContent = `大奖！+${won}`; G.jack = true;
      $("#slPh").innerHTML = herMedia(g, "bikini"); confetti(stage);
      $("#slSay").textContent = "三个比基尼！好吧…我换上了，只给你看哦～";
    } else if(three){
      msg.textContent = `三连！+${won}`; burst(msg.getBoundingClientRect(), { n:14, kind:"heart", spread:60 }); react(stage, "win", g.id);
      $("#slSay").textContent = ["好厉害！再转一下嘛～", "手气这么好，奖励你一个飞吻～", "继续！说不定下一次就是比基尼～"][G.hits % 3];
    } else if(two){ msg.textContent = `两个一样 +${won}`; react(stage, "hit", g.id); }
    else { msg.textContent = "差一点～"; $("#slSay").textContent = ["再来一次嘛～", "别灰心，我陪你转～", "下一次一定中！"][G.left % 3]; }
    G.lock = false; $("#slGo").disabled = G.left <= 0;
    if(G.left <= 0) setTimeout(done, 1300);
  }
  function done(){
    if(!G) return;
    gameFinish(gm, { score:G.win, scored, earned:Math.min(RULES.gameMax, Math.round(G.win / 10) + (G.jack ? 10 : 0)),
      detail:`转了 ${SL_SPINS - G.left} 次 · 中奖 ${G.hits} 次${G.jack ? " · 比基尼大奖" : ""}` });
  }
  $("#slGo").onclick = spin;
  $("#quit").onclick = done;
}

/* ---------- 斗地主规则核心：牌型判断 / 比大小 / 出牌 AI ---------- */
/* 点数：3..13 = 3..K，14 = A，15 = 2，16 = 小王，17 = 大王 */
const DDZ_RANK = { 11:"J", 12:"Q", 13:"K", 14:"A", 15:"2", 16:"小王", 17:"大王" };
const ddzLabel = r => DDZ_RANK[r] || String(r);
function ddzDeck(){
  const d = []; let id = 0;
  for(let r = 3; r <= 15; r++) for(let s = 0; s < 4; s++) d.push({ r, s, id:id++ });
  d.push({ r:16, s:4, id:id++ }, { r:17, s:4, id:id++ });
  for(let i = d.length - 1; i > 0; i--){ const j = (Math.random() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}
const ddzSort = cs => cs.slice().sort((a, b) => a.r - b.r || a.s - b.s);
function ddzCount(cs){ const m = new Map(); for(const c of cs) m.set(c.r, (m.get(c.r) || 0) + 1); return m; }
const isRun = rs => rs.every((r, i) => i === 0 || r === rs[i - 1] + 1) && rs[rs.length - 1] <= 14;
/* 判断一手牌的牌型；不合法返回 null */
function ddzType(cs){
  const n = cs.length; if(!n) return null;
  const m = ddzCount(cs), ranks = [...m.keys()].sort((a, b) => a - b), cnt = r => m.get(r);
  if(n === 2 && m.has(16) && m.has(17)) return { t:"rocket", main:17, len:1 };
  if(ranks.length === 1){
    if(n === 1) return { t:"single", main:ranks[0], len:1 };
    if(n === 2) return { t:"pair", main:ranks[0], len:1 };
    if(n === 3) return { t:"trio", main:ranks[0], len:1 };
    if(n === 4) return { t:"bomb", main:ranks[0], len:1 };
  }
  if(n === 4 && ranks.length === 2){ const t = ranks.find(r => cnt(r) === 3); if(t) return { t:"trio1", main:t, len:1 }; }
  if(n === 5 && ranks.length === 2){ const t = ranks.find(r => cnt(r) === 3); if(t && ranks.some(r => cnt(r) === 2)) return { t:"trio2", main:t, len:1 }; }
  if(n === 6){ const f = ranks.find(r => cnt(r) === 4); if(f) return { t:"four2", main:f, len:1 }; }
  if(n >= 5 && ranks.every(r => cnt(r) === 1) && isRun(ranks)) return { t:"straight", main:ranks[n - 1], len:n };
  if(n >= 6 && n % 2 === 0 && ranks.every(r => cnt(r) === 2) && isRun(ranks)) return { t:"pairs", main:ranks[ranks.length - 1], len:ranks.length };
  // 飞机：连续的三张（≥2 组），可带同样数量的单张或对子
  const trios = ranks.filter(r => cnt(r) >= 3);
  for(let k = trios.length; k >= 2; k--){
    for(let i = 0; i + k <= trios.length; i++){
      const run = trios.slice(i, i + k);
      if(!isRun(run)) continue;
      const rest = n - 3 * k;
      if(rest === 0) return { t:"plane", main:run[k - 1], len:k, w:0 };
      if(rest === k) return { t:"plane", main:run[k - 1], len:k, w:1 };
      if(rest === 2 * k){
        const left = new Map(m); run.forEach(r => left.set(r, left.get(r) - 3));
        if([...left.values()].every(v => v === 0 || v === 2)) return { t:"plane", main:run[k - 1], len:k, w:2 };
      }
    }
  }
  return null;
}
/* a 能不能压过 b */
function ddzBeats(a, b){
  if(!a) return false;
  if(!b) return true;
  if(a.t === "rocket") return true;
  if(b.t === "rocket") return false;
  if(a.t === "bomb" && b.t !== "bomb") return true;
  if(a.t !== b.t || a.len !== b.len || (a.w || 0) !== (b.w || 0)) return false;
  return a.main > b.main;
}
/* 列出手里所有能出的组合（AI 和「提示」用） */
function ddzOptions(hand){
  const m = new Map(); for(const c of ddzSort(hand)){ if(!m.has(c.r)) m.set(c.r, []); m.get(c.r).push(c); }
  const ranks = [...m.keys()], out = [], take = (r, k) => m.get(r).slice(0, k);
  const singles = ranks.map(r => take(r, 1)), pairs = ranks.filter(r => m.get(r).length >= 2);
  for(const r of ranks){
    const g = m.get(r).length;
    out.push(take(r, 1));
    if(g >= 2) out.push(take(r, 2));
    if(g >= 3){
      out.push(take(r, 3));
      const kick1 = ranks.find(x => x !== r && m.get(x).length === 1) ?? ranks.find(x => x !== r);
      if(kick1 != null) out.push([...take(r, 3), ...take(kick1, 1)]);
      const kick2 = pairs.find(x => x !== r && m.get(x).length === 2) ?? pairs.find(x => x !== r);
      if(kick2 != null) out.push([...take(r, 3), ...take(kick2, 2)]);
    }
    if(g === 4) out.push(take(r, 4));
  }
  for(let i = 0; i < ranks.length; i++)            // 顺子
    for(let j = i + 4; j < ranks.length && ranks[j] <= 14; j++){
      const run = ranks.slice(i, j + 1); if(!isRun(run)) break; out.push(run.map(r => take(r, 1)[0]));
    }
  for(let i = 0; i < pairs.length; i++)            // 连对
    for(let j = i + 2; j < pairs.length && pairs[j] <= 14; j++){
      const run = pairs.slice(i, j + 1); if(!isRun(run)) break; out.push(run.flatMap(r => take(r, 2)));
    }
  if(m.has(16) && m.has(17)) out.push([...m.get(16), ...m.get(17)]);
  return out.map(cs => ({ cs, ty:ddzType(cs) })).filter(o => o.ty);
}
const ddzBig = o => o.ty.t === "bomb" || o.ty.t === "rocket";
/* AI：领出时出含最小牌、张数最多的组合；跟牌时用最小能压的，不得已才用炸弹 */
function ddzAI(hand, last, oppLeft){
  const opts = ddzOptions(hand);
  const whole = ddzType(hand); if(whole && ddzBeats(whole, last)) return hand.slice();
  if(!last){
    const low = Math.min(...hand.map(c => c.r));
    const pool = opts.filter(o => !ddzBig(o) && o.cs.some(c => c.r === low));
    pool.sort((a, b) => b.cs.length - a.cs.length || a.ty.main - b.ty.main);
    return (pool[0] || opts.sort((a, b) => a.ty.main - b.ty.main)[0]).cs;
  }
  const can = opts.filter(o => ddzBeats(o.ty, last));
  const norm = can.filter(o => !ddzBig(o)).sort((a, b) => a.ty.main - b.ty.main || a.cs.length - b.cs.length);
  if(norm.length) return norm[0].cs;
  const big = can.filter(ddzBig).sort((a, b) => (a.ty.t === "rocket") - (b.ty.t === "rocket") || a.ty.main - b.ty.main);
  if(big.length && (oppLeft <= 6 || hand.length <= 6 || Math.random() < .35)) return big[0].cs;
  return null;
}

/* ============================================================
   脱衣斗地主（二人）：你当地主 20 张，她 17 张；你赢一局她脱一件，最多 5 局
   ============================================================ */
const DZ_DEALS = 5, DZ_SUIT = ["♠", "♥", "♣", "♦"];
function pkHTML(c, cls = ""){
  if(c.r >= 16) return `<span class="pk jk ${c.r === 17 ? "red" : ""} ${cls}" data-id="${c.id}"><b>${c.r === 17 ? "大" : "小"}<br>王</b><i>JOKER</i></span>`;
  return `<span class="pk ${c.s % 2 ? "red" : ""} ${c.r === 10 ? "ten" : ""} ${cls}" data-id="${c.id}"><b>${ddzLabel(c.r)}</b><i>${DZ_SUIT[c.s]}</i></span>`;
}
function playDdz(gm, scored){
  const g = girl(), L = RPS_LINE[g.id] || RPS_LINE.bunny;
  G = { deal:0, wins:0, loss:0, step:0, you:[], her:[], last:null, lastBy:-1, sel:new Set(), lock:true, surprise:false, hint:0 };
  const tierAt = i => RPS_LADDER[Math.min(i, RPS_LADDER.length - 1)];
  const ladder = () => RPS_LADDER.map((k, i) => `<span class="rstep ${i <= G.step ? "got" : ""} ${i === G.step ? "cur" : ""}">${phImg(tierImg(g, k), g.initial, "", "", "50% 18%")}
      ${i <= G.step ? "" : `<i class="lk">${ico("i-lock","ic")}</i>`}<b>${esc(tierOf(k).t)}</b></span>`).join(`<i class="rarrow">${ico("i-next","ic")}</i>`);
  $("#gameHost").innerHTML = `
  <section data-od-id="game-run" class="dz">
    <div class="dz-top"><span><small>局数</small><b id="dzDeal">1 / ${DZ_DEALS}</b></span><span><small>比分</small><b id="dzScore">你 0 : 0 她</b></span><span><small>她穿着</small><b id="dzWear">${esc(tierOf(tierAt(0)).t)}</b></span></div>
    <div class="dz-stage" id="dzStage" data-react-pos="right:10px;top:52px">
      <div class="dz-ph" id="dzPh">${herMedia(g, tierAt(0))}</div><div class="dz-shade"></div>
      <div class="rladder dz-lad" id="dzLad">${ladder()}</div>
      <div class="dz-her"><span class="dz-back"></span><b id="dzLeft">17</b><small>张</small></div>
      <div class="dz-say" id="dzSay">输一局我就脱一件…不过你得先赢我哦～</div>
      <div class="dz-hp" id="dzHerPlay"></div>
    </div>
    <div class="dz-mid" id="dzMid"></div>
    <div class="dz-hand" id="dzHand"></div>
    <div class="dz-btns"><button class="btn btn-gh" id="dzPass">不出</button><button class="btn btn-gh" id="dzHint">提示</button><button class="btn btn-pri" id="dzPlay">出牌</button></div>
    ${modeBar(scored)}
  </section>`;
  const say = t => { const e = $("#dzSay"); if(e){ e.textContent = t; pulseOnce(e, "pop", 360); } };
  const byId = (hand, ids) => hand.filter(c => ids.has(c.id));
  function paintHand(){
    const box = $("#dzHand"); if(!box) return;
    const cs = G.you.slice().reverse(), n = cs.length, W = box.clientWidth, cw = 46;
    const step = n > 1 ? Math.min(30, (W - cw) / (n - 1)) : 0, off = (W - (cw + step * (n - 1))) / 2;
    box.innerHTML = cs.map((c, i) => pkHTML(c, G.sel.has(c.id) ? "sel" : "").replace('class="pk', `style="left:${off + i * step}px" class="pk`)).join("");
    $$(".pk", box).forEach(el => el.onclick = () => { if(G.lock) return; const id = +el.dataset.id; G.sel.has(id) ? G.sel.delete(id) : G.sel.add(id); el.classList.toggle("sel"); });
  }
  function paintBtns(){
    const mine = !G.lock;
    $("#dzPlay").disabled = !mine; $("#dzHint").disabled = !mine;
    $("#dzPass").disabled = !mine || !G.last;
  }
  const show = (el, cs, txt) => { el.innerHTML = cs && cs.length ? `<span class="pkrow">${ddzSort(cs).reverse().map(c => pkHTML(c, "sm")).join("")}</span>` : `<em>${txt || ""}</em>`; };
  function newDeal(){
    G.deal++; G.sel.clear(); G.hint = 0;
    const d = ddzDeck(); G.you = ddzSort(d.slice(0, 20)); G.her = ddzSort(d.slice(20, 37));
    const dipai = d.slice(17, 20);
    G.last = null; G.lastBy = -1;
    $("#dzDeal").textContent = `${G.deal} / ${DZ_DEALS}`; $("#dzLeft").textContent = G.her.length;
    show($("#dzHerPlay"), null, "");
    $("#dzMid").innerHTML = `<div class="dz-dp"><small>你是地主 · 底牌</small><span class="pkrow">${dipai.map(c => pkHTML(c, "sm")).join("")}</span></div>`;
    G.lock = false; paintHand(); paintBtns();
    say(["发牌啦～你先出", "这局我可不会让你哦～", "再输我就…真的要脱了（脸红）", "最后几件了…你手下留情嘛～", "最后一局，赢了给你惊喜～"][Math.min(G.deal - 1, 4)]);
  }
  function youPlay(){
    if(G.lock) return;
    const cs = byId(G.you, G.sel), ty = ddzType(cs);
    if(!cs.length){ toast("先点选要出的牌", "i-coin"); return; }
    if(!ty){ toast("这几张不是合法的牌型", "i-coin"); return; }
    if(!ddzBeats(ty, G.last)){ toast("压不过她的牌", "i-coin"); return; }
    G.you = G.you.filter(c => !G.sel.has(c.id)); G.sel.clear(); G.hint = 0;
    G.last = ty; G.lastBy = 0;
    show($("#dzMid"), cs);
    if(ty.t === "bomb" || ty.t === "rocket"){ pulseOnce($("#dzStage"), "flick", 520); say("炸弹！你好坏～"); }
    paintHand();
    if(!G.you.length) return endDeal(true);
    G.lock = true; paintBtns(); setTimeout(herTurn, rm() ? 50 : 750);
  }
  function youPass(){
    if(G.lock || !G.last) return;
    G.sel.clear(); paintHand(); show($("#dzMid"), null, "你：不出");
    G.lock = true; paintBtns(); setTimeout(herTurn, rm() ? 50 : 600);
  }
  function hint(){
    if(G.lock) return;
    const opts = ddzOptions(G.you).filter(o => ddzBeats(o.ty, G.last))
      .sort((a, b) => ddzBig(a) - ddzBig(b) || a.ty.main - b.ty.main || b.cs.length - a.cs.length);
    if(!opts.length){ toast("没有压得过的牌，点「不出」", "i-coin"); return; }
    const o = opts[G.hint++ % opts.length]; G.sel = new Set(o.cs.map(c => c.id)); paintHand();
  }
  function herTurn(){
    if(!G) return;
    if(G.lastBy === 1) G.last = null;
    const play = ddzAI(G.her, G.last, G.you.length);
    if(play){
      const ids = new Set(play.map(c => c.id)), ty = ddzType(play);
      G.her = G.her.filter(c => !ids.has(c.id)); G.last = ty; G.lastBy = 1;
      show($("#dzHerPlay"), play); $("#dzLeft").textContent = G.her.length;
      if(ty.t === "bomb" || ty.t === "rocket"){ pulseOnce($("#dzStage"), "flick", 520); say("炸弹！嘿嘿～这局你要输了吧"); }
      else if(G.her.length <= 3 && G.her.length) say(`我只剩 ${G.her.length} 张咯～`);
      if(!G.her.length) return endDeal(false);
    } else {
      show($("#dzHerPlay"), null, "不要");
      if(Math.random() < .5) say(["要不起…", "哼，让你一手～", "这都压不过…"][(Math.random() * 3) | 0]);
      G.last = null; G.lastBy = 0;
    }
    if(G.lastBy === 0) G.last = null;
    G.lock = false; paintBtns();
  }
  function endDeal(won){
    G.lock = true; paintBtns();
    const st = $("#dzStage");
    if(won){
      G.wins++;
      if(G.step < RPS_LADDER.length - 1){
        G.step++;
        setTimeout(() => {
          if(!G) return;
          $("#dzPh").innerHTML = herMedia(g, tierAt(G.step)); $("#dzLad").innerHTML = ladder();
          $("#dzWear").textContent = tierOf(tierAt(G.step)).t; confetti(st); react(st, "win", g.id);
        }, rm() ? 0 : 500);
        say(L.win[Math.min(G.step - 1, L.win.length - 1)]);
      } else if(!G.surprise){ G.surprise = true; confetti(st); say(RPS_SURPRISE[g.id] || RPS_SURPRISE.bunny); }
    } else { G.loss++; react(st, "hit", g.id); say(L.lose[(G.loss - 1) % L.lose.length]); }
    $("#dzScore").textContent = `你 ${G.wins} : ${G.loss} 她`;
    const last = G.deal >= DZ_DEALS || G.surprise;
    $("#dzMid").innerHTML = `<div class="dz-res ${won ? "win" : "lose"}"><b>${won ? "你赢了！" : "她赢了～"}</b>
      <small>${won ? (G.surprise ? "她已经脱到最后一件了…" : `她脱掉一件，换成「${esc(tierOf(tierAt(G.step)).t)}」`) : "她还穿得好好的，再来！"}</small>
      <button class="btn btn-pri" id="dzNext">${last ? "看结算" : "下一局"}</button></div>`;
    $("#dzNext").onclick = () => last ? done() : newDeal();
  }
  function done(){
    if(!G) return;
    gameFinish(gm, { score:G.wins, scored, earned:Math.min(RULES.gameMax, G.wins * 10 + (G.surprise ? 10 : 0) + (G.deal ? 2 : 0)),
      detail:`赢 ${G.wins} 局 / 共 ${G.deal} 局 · 她脱到「${tierOf(tierAt(G.step)).t}」` });
  }
  $("#dzPlay").onclick = youPlay; $("#dzPass").onclick = youPass; $("#dzHint").onclick = hint;
  $("#quit").onclick = done;
  newDeal();
}

/* 把一局的得分折算成积分并出结算页 */
function gameFinish(gm, { score, scored, earned, detail }){
  if(settled) return;
  settled = true;
  stopGame();
  const g = girl();
  if(!S.registered){
    $("#gameHost").innerHTML = `<section class="pg-trialend" data-od-id="trial-end">
      <span class="ph">${phImg(outfitImg(g), g.initial, g.name, "", "50% 14%")}</span>
      <b>你拿了 ${score} 分！</b><p>${esc(g.name)}：「才一局就要走了？注册一下，我们继续玩～」</p>
      <button class="btn btn-pri btn-w" id="trialReg">${ico("i-sparkle")}免费注册 · 继续玩</button>
      <a class="btn btn-gh btn-w" href="#front" style="margin-top:9px">回到首页看剧</a></section>`;
    $("#trialReg").onclick = () => pgGate("注册后游戏不限次数");
    setTimeout(() => pgGate("试玩结束！注册后继续和她玩"), 900);
    return;
  }
  /* 基础分 → 段位加成 → 双倍卡，三段分开展示 */
  const T0 = gTier(gm.id);
  const base = earned;
  const tbonus = Math.round(base * (T0.mul - 1));
  let dbl = false, dbonus = 0;
  if(S.dbl > 0 && base > 0){            /* 双倍积分卡：一次性，用掉即失效 */
    dbl = true; dbonus = base + tbonus; S.dbl = 0; useVoucher("x2");
  }
  const total = base + tbonus + dbonus;
  const rec = (S.gt = S.gt || {})[gm.id] = S.gt[gm.id] || { xp:0, best:0, plays:0 };
  rec.plays = (rec.plays || 0) + 1;
  rec.best = Math.max(rec.best || 0, score);
  rec.xp = (rec.xp || 0) + base;         /* 段位分按基础积分累积 */
  S.rounds = (S.rounds || 0) + 1;
  S.tasks.game = true; save();
  const T = gTier(gm.id);
  const promoted = T.i > T0.i;
  reward(gm.name, total, XPR.game, g.id);
  if(total > 0) setTimeout(() => winPop(total, `${gm.name} · ${T.t}${promoted ? " · 段位升级！" : ""}`), 700);
  const mood = total >= 36 ? "win" : total >= 15 ? "ok" : "low";
  const cheer = BOND[g.id].cheer[mood];
  $("#gameHost").innerHTML = `
  <section data-od-id="game-result">
    <div class="panel gframe" style="padding:0;overflow:hidden">
      <div class="rhero" data-od-id="result-companion">
        ${phImg(outfitImg(g), g.initial, g.name + " 的庆祝")}
        <div class="scrim"></div>
        <span class="pill g badge" style="position:absolute;top:12px;right:12px;z-index:4">
          ${ico(mood === "win" ? "i-star" : "i-heart")}${mood === "win" ? "特别庆祝" : "她的回应"}</span>
        <div style="position:absolute;z-index:3;left:16px;right:16px;bottom:14px">
          <div class="h3">${esc(g.name)}<span class="en">${esc(g.en)}</span></div>
          <p class="p" style="margin-top:5px;color:rgba(255,255,255,.9)">「${esc(cheer)}」</p>
        </div>
      </div>
      <div style="text-align:center;padding:18px 18px 20px">
        <div class="lbl">${esc(gm.name)} · 本局结果</div>
        <div class="big xl" id="finalScore" style="margin-top:6px;font-size:46px">${score}</div>
        <div class="sm" style="margin-top:3px">${esc(detail)}</div>
        <div class="scorelist" data-od-id="result-breakdown">
          <div class="row"><div class="row-m"><div class="row-t">基础积分</div></div>
            <b class="big stat-n" style="font-size:18px">+${base}</b></div>
          <div class="row"><div class="row-m"><div class="row-t">段位加成</div>
            <div class="row-s">${T0.t} ×${T0.mul}</div></div>
            <b class="big stat-n" style="font-size:18px;color:${tbonus ? "var(--gold-2)" : "var(--muted)"}">+${tbonus}</b></div>
          ${dbl ? `<div class="row"><div class="row-m"><div class="row-t">双倍积分卡</div>
            <div class="row-s">已用掉，下一局恢复</div></div>
            <b class="big stat-n" style="font-size:18px;color:var(--gold-2)">+${dbonus}</b></div>` : ""}
          <div class="row total"><div class="row-m"><div class="row-t">本局合计</div>
            <div class="row-s">亲密 +${XPR.game}</div></div>
            <b class="big stat-n gg" style="font-size:24px">+${total}</b></div>
        </div>
        ${promoted ? `<div class="panel vhit" style="margin-top:12px;padding:11px 14px;display:flex;align-items:center;gap:10px">
          ${ico("i-up")}<div class="row-m" style="text-align:left"><b style="font-size:13.5px">段位提升 · ${T.t}</b>
          <div class="sm" style="margin-top:2px">${esc(gm.name)} 的积分倍率升到 ×${T.mul}</div></div></div>` : ""}
        <div style="margin-top:14px;text-align:left">${tierBar(gm.id)}</div>
        <div style="margin-top:12px;text-align:left">${bondBar(g.id)}</div>
      </div>
    </div>
    <button class="btn btn-pri btn-w" id="again" style="margin-top:14px">再来一局</button>
    <div style="display:flex;gap:9px;margin-top:9px">
      <a class="btn btn-gh" href="#games" style="flex:1">换个游戏</a>
      <a class="btn btn-gh" href="#girl/${g.id}" style="flex:1">去看${esc(g.name)}</a>
    </div>
  </section>`;
  if(promoted) setTimeout(() => { confetti($(".rhero")); toast(`${gm.name} 升到 ${T.t} · 倍率 ×${T.mul}`, "i-crown"); }, 320);
  $("#again").onclick = () => startGame(gm);
  if(!rm()){
    countTo($("#finalScore"), 0, score);
    $$(".stat-n").forEach((el, i) => { el.classList.add("seq"); el.style.animationDelay = (220 + i * 150) + "ms"; });
  }
}
/* 每个游戏的顶部状态条 */
function gstat(cols, scored){
  return `<div class="gstat">${cols.map(c => `<div><span class="lbl">${c[0]}</span><b id="${c[1]}">${c[2]}</b></div>`).join("")}</div>
    <div class="tbar"><i id="tb" style="transform:scaleX(1)"></i></div>`;
}
let curGame = null;                /* 对局内状态条要显示当前游戏的段位 */
const modeBar = () => `<div style="display:flex;align-items:center;gap:10px;margin-top:13px">
  ${curGame ? tierBadge(curGame) : `<span class="pill g">本局计分</span>`}
  <button class="tbtn" id="quit" style="margin-left:auto">结束本局</button></div>`;

/* ============================================================
   游戏 1 · 30 秒心动挑战
   ============================================================ */
function playHeart(gm, scored){
  const g = girl();
  $("#gameHost").innerHTML = `
  <section data-od-id="game-run">
    ${gstat([["得分","sc",0],["连击","cb",0],["剩余","tm",GAME.len]], scored)}
    <div class="arena" id="arena" data-react-pos="right:12px;bottom:12px"><div class="combo" id="comboTag"></div></div>
    ${modeBar(scored)}
  </section>`;
  const arena = $("#arena"), bar = $(".tbar"), tmEl = $("#tm");
  G = { score:0, combo:0, best:0, hits:0, left:GAME.len, celebrated:false, arena };
  react(arena, "idle", g.id);
  G.tick = setInterval(() => {
    G.left--;
    tmEl.textContent = Math.max(0, G.left);
    $("#tb").style.transform = `scaleX(${Math.max(0, G.left / GAME.len)})`;
    const low = G.left <= 5 && G.left > 0;
    bar.classList.toggle("low", low); tmEl.classList.toggle("low", low);
    if(G.left <= 0) done();
  }, 1000);
  G.spawn = setInterval(pop, 620);
  pop(); pop();
  $("#quit").onclick = done;

  function done(){
    const { score, best, hits } = G;
    const earned = scored ? Math.min(RULES.gameMax, Math.round(score / 10)) : 0;
    const host = $("#gameHost");
    if(!rm() && host){                       // 奖励吻：唇印盖在屏幕中间
      const st = document.createElement("div");
      st.className = "lipstamp"; st.innerHTML = LIPS;
      host.appendChild(st); setTimeout(() => st.remove(), 1600);
    }
    toast(`${g.name}：${KISS_LINE[g.id]}`, "i-heart");
    setTimeout(() => gameFinish(gm, { score, scored, earned,
      detail:`接住 ${hits} 次 · 最高 ${best} 连击` }), rm() ? 0 : 900);
  }
  function pop(){
    if(!G) return;
    const w = arena.clientWidth || 320, h = arena.clientHeight || 396;
    const b = document.createElement("button");
    const gold = Math.random() < 0.14;
    b.className = "hbtn kiss" + (gold ? " gold" : "");
    b.type = "button"; b.setAttribute("aria-label", gold ? "点击飞吻" : "点击心形");
    b.innerHTML = gold ? LIPS : HEART;
    b.style.left = (18 + Math.random() * Math.max(10, w - 92)) + "px";
    b.style.top  = (18 + Math.random() * Math.max(10, h - 92)) + "px";
    arena.appendChild(b);
    const life = setTimeout(() => {
      if(!b.isConnected) return;
      b.classList.add("fade"); setTimeout(() => b.remove(), 300);
      if(G){ G.combo = 0; $("#cb").textContent = 0; $("#comboTag").classList.remove("on"); }
    }, 1500);
    b.onclick = () => {
      if(!G) return;
      clearTimeout(life);
      const r = b.getBoundingClientRect();
      b.classList.add("pop"); setTimeout(() => b.remove(), 340);
      splash(r, gold);
      G.hits++; G.combo++; G.best = Math.max(G.best, G.combo);
      const gain = (GAME.hit + (G.combo >= 5 ? GAME.comboBonus : 0)) * (gold ? 2 : 1);
      G.score += gain;
      popNum(r, "+" + gain, !gold);
      $("#sc").textContent = G.score; $("#cb").textContent = G.combo;
      const tag = $("#comboTag");
      if(G.combo >= 2){ tag.textContent = `${G.combo} 连击${gold ? " · 双倍" : ""}`; tag.classList.add("on"); }
      else tag.classList.remove("on");
      if(G.combo === 5 || G.combo === 10 || G.combo === 20){
        pulseOnce(tag, "hit", 460);
        burst(r, { n:7, kind:"heart", spread:48 });   // 连击时她送一串飞吻
      }
      if(G.score >= GAME.target && !G.celebrated){ G.celebrated = true; react(arena, "win", g.id); }
      else if(G.combo >= 5){ if(G.combo % 3 === 0) react(arena, "combo", g.id); }
      else if(G.hits % 4 === 0) react(arena, "hit", g.id);
    };
  }
}

/* ============================================================
   游戏 2 · 默契问答（题目全部出自她的人物小传）
   ============================================================ */
const SCENE = { cafe:BGS[0], beach:BGS[1], night:BGS[2] };
const QUIZ = {
  sweet:[
    { q:"她最想你陪她做什么？", pic:1, o:[["在家看电影","night"],["泡温泉","cafe"],["看夜景","beach"]], a:0 },
    { q:"她最喜欢你夸她哪里？", o:["笑起来的酒窝","手艺好","个子高"].map(x=>[x]), a:0 },
    { q:"她吃醋的时候会？", o:["突然不说话，然后问你在看谁","直接骂人","假装没看见"].map(x=>[x]), a:0 },
    { q:"她的睡衣是什么颜色？", o:["草莓粉","纯黑","army 绿"].map(x=>[x]), a:0 },
    { q:"约会到一半下雨了，她会？", o:["拉你躲进店里，说这样更好","立刻回家","怪你没看天气"].map(x=>[x]), a:0 }
  ],
  queen:[
    { q:"她最想你陪她做什么？", pic:1, o:[["看夜景","beach"],["泡温泉","cafe"],["在家看电影","night"]], a:0 },
    { q:"她最喜欢你夸她哪里？", o:["眼神","发型","包好看"].map(x=>[x]), a:0 },
    { q:"她吃醋的时候会？", o:["语速变慢，叫你全名","摔东西","发十条消息"].map(x=>[x]), a:0 },
    { q:"她的睡衣是什么颜色？", o:["黑色真丝","卡通图案","白棉 T"].map(x=>[x]), a:0 },
    { q:"你迟到半小时，她会？", o:["已经点好你爱吃的，不提这件事","转身就走","冷战三天"].map(x=>[x]), a:0 }
  ],
  cool:[
    { q:"她最想你陪她做什么？", pic:1, o:[["泡温泉","cafe"],["看夜景","beach"],["在家看电影","night"]], a:0 },
    { q:"她最喜欢你夸她哪里？", o:["手","声音","衣品"].map(x=>[x]), a:0 },
    { q:"她吃醋的时候会？", o:["只回一个「嗯」","直接问清楚","当场离开"].map(x=>[x]), a:0 },
    { q:"她的睡衣是什么颜色？", o:["白色","酒红","没有，T恤"].map(x=>[x]), a:0 },
    { q:"你盯着她看太久，她会？", o:["把头发拨到一边，说「看够了没」","叫你别看","也盯回来"].map(x=>[x]), a:0 }
  ]
};
const QUIZ_PT = 6;
function playQuiz(gm, scored){
  const g = girl();
  const qs = QUIZ[g.id].map(q => {
    const idx = q.o.map((_, i) => i);
    for(let i = idx.length - 1; i > 0; i--){ const j = (Math.random() * (i + 1)) | 0; [idx[i], idx[j]] = [idx[j], idx[i]]; }
    return { q:q.q, pic:q.pic, o:idx.map(i => q.o[i]), a:idx.indexOf(q.a) };
  });
  G = { i:0, right:0, locked:false };
  paint();
  function paint(){
    if(!G) return;
    const q = qs[G.i];
    $("#gameHost").innerHTML = `
    <section data-od-id="game-run">
      <div class="qprog">${qs.map((_, i) => `<i class="${i < G.i ? "on" : i === G.i ? "cur" : ""}"></i>`).join("")}</div>
      <div class="panel" style="display:flex;align-items:center;gap:12px;padding:12px 14px">
        <span class="av-s">${phImg(outfitImg(g), g.initial, "", "", AV)}</span>
        <div class="row-m"><b style="font-size:16px;font-weight:700">${esc(q.q)}</b>
          <div class="sm" style="margin-top:2px">第 ${G.i + 1} / ${qs.length} 题 · 答对 +${QUIZ_PT} 分</div></div>
      </div>
      <div style="display:flex;flex-direction:column;gap:9px;margin-top:12px" id="opts">
        ${q.o.map((o, i) => `<button class="qopt" data-o="${i}" data-od-id="quiz-opt-${i}">
          ${q.pic && o[1] ? phImg(SCENE[o[1]].img, SCENE[o[1]].initial, o[0]) : ""}
          <span>${esc(o[0])}</span>
          <span class="mark"><svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M4.8 12.6 9.6 17.4 19.2 6.6"/></svg></span>
        </button>`).join("")}
      </div>
      <div style="display:flex;align-items:center;gap:10px;margin-top:14px">
        ${curGame ? tierBadge(curGame) : ""}
        <span class="pill">已答对 ${G.right}</span>
        <button class="btn btn-pri" id="nextQ" style="margin-left:auto;min-height:42px;font-size:13.5px" aria-disabled="true">
          ${G.i === qs.length - 1 ? "看结果" : "下一题"}</button>
      </div>
    </section>`;
    const nx = $("#nextQ");
    $$("[data-o]").forEach(b => b.onclick = () => {
      if(!G || G.locked) return;
      G.locked = true;
      const pick = +b.dataset.o, ok = pick === q.a;
      b.classList.add("sel", ok ? "right" : "wrong");
      if(!ok) $$("[data-o]")[q.a].classList.add("right");
      $$("[data-o]").forEach(x => x.setAttribute("disabled", ""));
      if(ok){ G.right++; burst(b.getBoundingClientRect(), { n:9, kind:"heart", spread:46 }); popNum(b.getBoundingClientRect(), "+" + QUIZ_PT); }
      react($("#gameHost"), ok ? (G.right >= 4 ? "win" : "hit") : "idle", g.id);
      nx.removeAttribute("aria-disabled");
      nx.classList.add("claim");
    });
    nx.onclick = () => {
      if(!G || !G.locked) return;
      G.locked = false;
      if(G.i >= qs.length - 1) return done();
      G.i++; paint();
    };
  }
  function done(){
    const right = G.right;
    const score = right * QUIZ_PT;
    const earned = scored ? Math.min(RULES.gameMax, score) : 0;
    gameFinish(gm, { score, scored, earned, detail:`答对 ${right} / ${qs.length} 题` });
  }
}

/* ============================================================
   游戏 3 · 记忆翻翻乐
   ============================================================ */
const CROWN_SVG = `<svg viewBox="0 0 24 24"><path d="M2.6 7.2 7 11l5-6.6 5 6.6 4.4-3.8-1.8 11.4H4.4z"/><rect x="4.4" y="19" width="15.2" height="1.8" rx=".9"/></svg>`;
const MEM_GLYPH = {
  lip:LIPS,
  rose:`<svg viewBox="0 0 24 24"><path d="M12 11.4c2.4 0 4.2-1.7 4.2-3.9S14.4 3.4 12 3.4 7.8 5.3 7.8 7.5s1.8 3.9 4.2 3.9z"/><path d="M12 11.4V21M12 15.6c-2.2 0-3.6-1.1-4.3-2.9 2.1-.5 3.6.4 4.3 1.6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`,
  coin:`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m12 6.6 1.7 3.5 3.8.6-2.8 2.7.7 3.8-3.4-1.8-3.4 1.8.7-3.8-2.8-2.7 3.8-.6z" fill="#181613"/></svg>`,
  gift:`<svg viewBox="0 0 24 24"><path d="M3.4 10.6h17.2V20a1 1 0 0 1-1 1H4.4a1 1 0 0 1-1-1z"/><rect x="2" y="6.6" width="20" height="4.2" rx="1.4"/><path d="M12 6.6S10.4 3 8.2 3a2.1 2.1 0 0 0 0 3.6zm0 0S13.6 3 15.8 3a2.1 2.1 0 0 1 0 3.6z"/></svg>`,
  heart:`<svg viewBox="0 0 24 24"><path d="M12 21S3 15.3 3 9.3A4.9 4.9 0 0 1 12 6.5a4.9 4.9 0 0 1 9 2.8C21 15.3 12 21 12 21z"/></svg>`,
  crown:CROWN_SVG
};
const MEM_LEN = 45;
function playMemory(gm, scored){
  const g = girl();
  const kinds = [
    { k:"p1", img:g.v3, her:true }, { k:"p2", img:g.x, her:true },
    { k:"p3", img:g.bikini, her:true }, { k:"p4", img:g.lounge, her:true },
    { k:"lip" }, { k:"rose" }
  ];
  const HER_LINE = {
    sweet:["这张是我最喜欢的。","又翻到我啦？","再翻一次试试～"],
    queen:["眼光不错。","记性挺好。","continue。"],
    cool:["……找到了。","嗯。","再来。"],
    bunny:["翻到兔兔啦～","记性不错嘛！","再找一个试试～"],
    neko:["喵！找到我了～","主人好厉害喵。","继续翻喵～"],
    maid:["主人找到奈奈了～","主人记性真好。","还有呢，主人加油。"],
    summer:["被你找到了！","眼力不错嘛～","再来一对！"]
  }[g.id] || ["找到我啦～","记性真好。","再来～"];
  const deck = kinds.concat(kinds).map(c => ({ ...c, id:Math.random() }));
  for(let i = deck.length - 1; i > 0; i--){ const j = (Math.random() * (i + 1)) | 0; [deck[i], deck[j]] = [deck[j], deck[i]]; }
  $("#gameHost").innerHTML = `
  <section data-od-id="game-run">
    ${gstat([["已配对","mp","0 / 6"],["用时","tm","0"],["翻牌","mf","0"]], scored)}
    <div class="mgrid" id="mgrid" data-react-pos="right:10px;bottom:10px">
      ${deck.map((c, i) => `<button class="mcard" data-c="${i}" aria-label="翻牌">
        <span class="face back">${CROWN_SVG}</span>
        <span class="face front">${c.img ? phImg(c.img, g.initial, "", "", "50% 24%") : `<svg class="ic3" viewBox="0 0 24 24">${MEM_GLYPH[c.k].replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`}</span>
      </button>`).join("")}
    </div>
    ${modeBar(scored)}
  </section>`;
  const grid = $("#mgrid");
  G = { open:[], pairs:0, flips:0, t:0, lock:false, herPairs:0 };
  G.tick = setInterval(() => {
    if(!G) return;
    G.t++;
    $("#tm").textContent = G.t;
    $("#tb").style.transform = `scaleX(${Math.max(0, (MEM_LEN - G.t) / MEM_LEN)})`;
    const low = MEM_LEN - G.t <= 8 && G.t < MEM_LEN;
    $(".tbar").classList.toggle("low", low); $("#tm").classList.toggle("low", low);
    if(G.t >= MEM_LEN) done(false);
  }, 1000);
  $("#quit").onclick = () => done(false);
  $$("[data-c]", grid).forEach(b => b.onclick = () => {
    if(!G || G.lock) return;
    const i = +b.dataset.c;
    if(b.classList.contains("flip")) return;
    b.classList.add("flip");
    G.flips++; $("#mf").textContent = G.flips;
    G.open.push({ i, b });
    if(G.open.length < 2) return;
    G.lock = true;
    const [x, y] = G.open;
    if(deck[x.i].k === deck[y.i].k){
      G.pairs++; $("#mp").textContent = `${G.pairs} / 6`;
      setTimeout(() => {
        x.b.classList.add("done"); y.b.classList.add("done");
        const her = deck[x.i].her;
        burst(y.b.getBoundingClientRect(), { n:her ? 9 : 8, kind:her ? "heart" : "dot", spread:36 });
        if(her) toast(`${g.name}：${HER_LINE[G.herPairs++ % HER_LINE.length]}`, "i-heart");
        react(grid, G.pairs >= 5 ? "win" : "hit", g.id);
        G.open = []; G.lock = false;
        if(G.pairs === 6) done(true);
      }, 280);
    } else {
      setTimeout(() => {
        if(!G) return;
        x.b.classList.remove("flip"); y.b.classList.remove("flip");
        G.open = []; G.lock = false;
      }, 700);
    }
  });
  function done(won){
    const t = G ? G.t : MEM_LEN, pairs = G ? G.pairs : 0;
    const score = won ? Math.max(6, Math.min(30, Math.round(30 - t / 1.5))) : pairs * 3;
    const earned = scored ? Math.min(RULES.gameMax, score) : 0;
    gameFinish(gm, { score, scored, earned,
      detail: won ? `${t} 秒完成 · 翻牌 ${G ? G.flips : 0} 次` : `配对 ${pairs} / 6 · 时间到` });
  }
}

/* ============================================================
   游戏 4 · 接住礼物
   ============================================================ */
const FALL = {
  kiss:{ v:4, n:"飞吻", svg:`<svg viewBox="0 0 24 24"><path d="M12 7.4c1.6-2 3.6-2.8 5.4-2.2 2 .7 2.9 2.7 2.3 4.6-.9 2.8-4 5.9-7.7 8.8-3.7-2.9-6.8-6-7.7-8.8-.6-1.9.3-3.9 2.3-4.6 1.8-.6 3.8.2 5.4 2.2z" fill="#ECC262"/><path d="M4.6 9.6c2.4.9 4.9 1.3 7.4 1.3s5-.4 7.4-1.3c-2.2 2.6-4.7 5-7.4 7.2-2.7-2.2-5.2-4.6-7.4-7.2z" fill="#F3D89B"/></svg>` },
  heart:{ v:2, n:"心", svg:`<svg viewBox="0 0 24 24"><path d="M12 21S3 15.3 3 9.3A4.9 4.9 0 0 1 12 6.5a4.9 4.9 0 0 1 9 2.8C21 15.3 12 21 12 21z" fill="#EFCD7E"/></svg>` },
  rose:{ v:3, n:"玫瑰", svg:`<svg viewBox="0 0 24 24"><path d="M12 11.4c2.4 0 4.2-1.7 4.2-3.9S14.4 3.4 12 3.4 7.8 5.3 7.8 7.5s1.8 3.9 4.2 3.9z" fill="#ECC262"/><path d="M11.2 11.4h1.6V21h-1.6z" fill="#4AA86A"/><path d="M11.2 15.4c-2 0-3.3-1-4-2.6 2-.5 3.4.4 4 1.5z" fill="#4AA86A"/></svg>` },
  rival:{ v:-1, n:"情敌的白眼", svg:`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#9A8CA8"/><path d="M7 10.4h3.4M13.6 10.4H17" stroke="#3A2E44" stroke-width="1.8" stroke-linecap="round" fill="none"/><path d="M8.4 16c1.6-1.2 5.6-1.2 7.2 0" stroke="#3A2E44" stroke-width="1.8" stroke-linecap="round" fill="none"/><circle cx="9.3" cy="12.6" r="1.1" fill="#3A2E44"/><circle cx="14.7" cy="12.6" r="1.1" fill="#3A2E44"/></svg>` }
};
const CATCH_LEN = 30;
function playCatch(gm, scored){
  const g = girl();
  $("#gameHost").innerHTML = `
  <section data-od-id="game-run">
    ${gstat([["得分","sc",0],["连击","cb",0],["剩余","tm",CATCH_LEN]], scored)}
    <div class="cstage" id="stage2" data-react-pos="right:10px;bottom:52px">
      <div class="basket" id="basket"><div class="bk"></div></div>
      <div class="chint">拖动或点击左右移动篮子 · 躲开情敌的白眼</div>
    </div>
    ${modeBar(scored)}
  </section>`;
  const st = $("#stage2"), basket = $("#basket");
  let W = st.clientWidth || 330;
  G = { score:0, combo:0, best:0, caught:0, left:CATCH_LEN, items:[], x:W / 2 - 38, last:0 };
  const place = () => { basket.style.transform = `translateX(${G.x}px)`; };
  place();
  react(st, "idle", g.id);

  const moveTo = cx => {
    if(!G) return;
    W = st.clientWidth || W;
    G.x = Math.max(0, Math.min(W - 76, cx - 38));
    place();
  };
  const onPtr = e => {
    const r = st.getBoundingClientRect();
    const cx = (e.clientX != null ? e.clientX : (e.touches && e.touches[0] ? e.touches[0].clientX : 0)) - r.left;
    moveTo(cx);
  };
  const onDown = e => { st.setPointerCapture && e.pointerId != null && st.setPointerCapture(e.pointerId); onPtr(e); };
  st.addEventListener("pointerdown", onDown);
  st.addEventListener("pointermove", e => { if(e.buttons) onPtr(e); });
  const onKey = e => {
    if(!G) return;
    if(e.key === "ArrowLeft"){ moveTo(G.x + 38 - 34); e.preventDefault(); }
    if(e.key === "ArrowRight"){ moveTo(G.x + 38 + 34); e.preventDefault(); }
  };
  window.addEventListener("keydown", onKey);
  G.off = () => { st.removeEventListener("pointerdown", onDown); window.removeEventListener("keydown", onKey); };

  G.tick = setInterval(() => {
    if(!G) return;
    G.left--;
    $("#tm").textContent = Math.max(0, G.left);
    $("#tb").style.transform = `scaleX(${Math.max(0, G.left / CATCH_LEN)})`;
    const low = G.left <= 5 && G.left > 0;
    $(".tbar").classList.toggle("low", low); $("#tm").classList.toggle("low", low);
    if(G.left <= 0) done();
  }, 1000);
  G.spawn = setInterval(spawn, 620);
  spawn();

  const step = now => {
    if(!G) return;
    const dt = G.last ? Math.min(48, now - G.last) : 16;
    G.last = now;
    const H = st.clientHeight || 340;
    for(let i = G.items.length - 1; i >= 0; i--){
      const it = G.items[i];
      it.y += it.sp * dt / 16;
      it.el.style.transform = `translate(${it.x}px,${it.y}px) rotate(${it.r}deg)`;
      it.r += it.spin;
      if(it.y > H - 48 && it.y < H - 6 && it.x + 17 > G.x && it.x + 17 < G.x + 76){
        hit(it); G.items.splice(i, 1); continue;
      }
      if(it.y > H){ it.el.remove(); G.items.splice(i, 1); if(it.k !== "rival") breakCombo(); }
    }
    G.raf = requestAnimationFrame(step);
  };
  G.raf = requestAnimationFrame(step);

  function spawn(){
    if(!G) return;
    W = st.clientWidth || W;
    const roll = Math.random();
    const k = roll < .2 ? "rival" : roll < .5 ? "kiss" : roll < .76 ? "heart" : "rose";
    const el = document.createElement("div");
    el.className = "falling"; el.innerHTML = FALL[k].svg;
    st.appendChild(el);
    G.items.push({ k, el, x:8 + Math.random() * Math.max(10, W - 50), y:-36,
      sp:1.9 + Math.random() * 1.5, r:0, spin:(Math.random() - .5) * 6 });
  }
  function hit(it){
    const r = it.el.getBoundingClientRect();
    it.el.remove();
    if(it.k === "rival"){
      G.combo = 0; $("#cb").textContent = 0;
      G.score = Math.max(0, G.score - 4);
      $("#sc").textContent = G.score;
      popNum(r, "-4", true);
      splash(r, false);
      pulseOnce(st, "shake", 420);
      return;
    }
    G.caught++; G.combo++; G.best = Math.max(G.best, G.combo);
    const gain = FALL[it.k].v * (G.combo >= 5 ? 2 : 1);
    G.score += gain;
    $("#sc").textContent = G.score; $("#cb").textContent = G.combo;
    popNum(r, "+" + gain, it.k !== "rose");
    splash(r, it.k === "rose");
    if(G.combo === 5 || G.combo === 10 || G.combo === 20) react(st, "combo", g.id);
    else if(G.caught % 5 === 0) react(st, "hit", g.id);
  }
  function breakCombo(){ if(!G) return; G.combo = 0; $("#cb").textContent = 0; }
  function done(){
    const { score, caught, best } = G;
    const earned = scored ? Math.min(RULES.gameMax, Math.round(score / 4)) : 0;
    gameFinish(gm, { score, scored, earned, detail:`接住 ${caught} 个飞吻 · 最高 ${best} 连击` });
  }
  $("#quit").onclick = done;
}

/* ============================================================
   游戏 5 · 真心话大冒险（转瓶子）
   ============================================================ */
const BOTTLE = `<svg viewBox="0 0 120 120"><defs>
  <linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#FBE8BA"/><stop offset=".5" stop-color="#ECC262"/><stop offset="1" stop-color="#AC7F15"/>
  </linearGradient></defs>
  <path d="M52 16h16v16c0 4 2 6 5 9 6 6 9 12 9 22v41a6 6 0 0 1-6 6H44a6 6 0 0 1-6-6V63c0-10 3-16 9-22 3-3 5-5 5-9z"
    fill="url(#bg1)" stroke="rgba(255,255,255,.65)" stroke-width="2"/>
  <rect x="50" y="10" width="20" height="9" rx="3" fill="#FFD36E"/>
  <ellipse cx="54" cy="72" rx="5" ry="17" fill="rgba(255,255,255,.4)"/>
  <path d="M60 96l3.4 6.9 7.6 1.1-5.5 5.3 1.3 7.5-6.8-3.5-6.8 3.5 1.3-7.5-5.5-5.3 7.6-1.1z" fill="#FFD36E" opacity=".9"/>
</svg>`;
const TRUTH = {
  sweet:{
    t:["你觉得我穿哪套最好看？我猜你会选那套粉的。","我最性感的是哪里？……我自己觉得是锁骨。（脸红）",
       "我手机里有一个只放你消息的文件夹。","我睡前会把你最后一条消息再读一遍。","我吃醋的时候会装作在忙。"],
    d:[{ k:"tap", t:"连续点我 10 下，我就告诉你一件事" },
       { k:"say", t:"对我说一句情话，挑一个", o:["你笑起来比糖还甜","今天最好的事就是遇到你","以后甜品我只吃你做的"] },
       { k:"heart", t:"给我比个心嘛" },
       { k:"wear", t:"选一套衣服，我换给你看" },
       { k:"tap", t:"再点我 10 下，这次我数着" },
       { k:"say", t:"再说一句，我要听更好听的", o:["你一出现我就走神","想把今晚存起来","下次换我请你"] }]
  },
  queen:{
    t:["你觉得我穿哪套最好看？别挑最保守的那套。","我最性感的是哪里？我知道答案，是锁骨。",
       "我说「随便」的时候，其实已经决定了。","有一次我为了等你，把会推到了十一点。","我吃醋不说，我记账。"],
    d:[{ k:"tap", t:"点我 10 下。我看你有多想" },
       { k:"say", t:"说一句，别敷衍我", o:["你比今晚所有的灯都亮","我愿意等你把话讲完","你一进门我就不看别人了"] },
       { k:"heart", t:"比个心。就一次" },
       { k:"wear", t:"挑一套。我听你的" },
       { k:"tap", t:"再来 10 下，这次快一点" },
       { k:"say", t:"最后一句，好好说", o:["我记住你每一次的停顿","你不用赢我，我已经输了","明晚我还在这里"] }]
  },
  cool:{
    t:["你觉得我穿哪套最好看？……别说全部。","我最性感的是哪里？锁骨。别看太久。",
       "我手机壁纸换过一次。就一次。","凌晨三点我想过给你打电话，没按。","我吃醋的时候只会回一个字。"],
    d:[{ k:"tap", t:"点我 10 下。别出声" },
       { k:"say", t:"说一句。我听着", o:["你安静的样子最好看","我愿意陪你走到海墘街","你弹什么我都听得完"] },
       { k:"heart", t:"比个心。快点" },
       { k:"wear", t:"你选。我去换" },
       { k:"tap", t:"再 10 下" },
       { k:"say", t:"再一句。然后我就睡了", o:["晚安，明天还想见你","今天因为你变好了","你先睡，我守着"] }]
  }
};
const TD_ROUNDS = 5, TD_PT = 6;
function playTruth(gm, scored){
  const g = girl(), D = TRUTH[g.id];
  G = { i:0, done:0, blush:0, phase:"spin" };
  paint();
  function paint(){
    if(!G) return;
    const isTruth = G.i % 2 === 0;
    $("#gameHost").innerHTML = `
    <section data-od-id="game-run">
      <div class="qprog">${Array.from({length:TD_ROUNDS}, (_, i) =>
        `<i class="${i < G.i ? "on" : i === G.i ? "cur" : ""}"></i>`).join("")}</div>
      <div class="panel" style="display:flex;align-items:center;gap:12px;padding:12px 14px">
        <span class="av-s">${phImg(outfitImg(g), g.initial, "", "", AV)}</span>
        <div class="row-m"><b style="font-size:15.5px;font-weight:700">${esc(g.name)} 的脸红度</b>
          <div class="blush"><i id="blush" style="transform:scaleX(${G.blush / TD_ROUNDS})"></i></div></div>
        <span class="pill g">第 ${G.i + 1} / ${TD_ROUNDS} 轮</span>
      </div>
      <div class="bottlebox" style="margin-top:12px">
        <div class="bottle" id="bottle">${BOTTLE}</div>
      </div>
      <div id="tdBody" style="margin-top:12px"></div>
      <div style="display:flex;align-items:center;gap:10px;margin-top:13px">
        ${curGame ? tierBadge(curGame) : ""}
        <button class="tbtn" id="quit" style="margin-left:auto">结束本局</button>
      </div>
    </section>`;
    $("#quit").onclick = finish;
    const body = $("#tdBody");
    body.innerHTML = `<button class="btn btn-pri btn-w claim" id="spin">${ico("i-sparkle")}转瓶子</button>`;
    $("#spin").onclick = () => {
      const bot = $("#bottle");
      const turns = 3 + Math.random() * 2;
      const land = isTruth ? 0 : 180;
      if(!rm()) bot.style.transform = `rotate(${turns * 360 + land}deg)`;
      $("#spin").setAttribute("aria-disabled", "true");
      setTimeout(() => show(isTruth), rm() ? 0 : 2500);
    };
  }
  function show(isTruth){
    if(!G) return;
    const body = $("#tdBody");
    if(isTruth){
      const line = D.t[(G.i / 2) | 0] || D.t[0];
      body.innerHTML = `<div class="tdcard">
        <span class="kind t">真心话</span>
        <p class="p" style="margin-top:10px;color:#fff;font-size:15px">「${esc(line)}」</p>
        <button class="btn btn-pri btn-w claim" id="nextT" style="margin-top:13px">${ico("i-heart")}我收下了</button>
      </div>`;
      react($("#gameHost"), "hit", g.id);
      $("#nextT").onclick = () => step(true);
      return;
    }
    const d = D.d[G.i] || D.d[0];
    if(d.k === "say"){
      body.innerHTML = `<div class="tdcard">
        <span class="kind d">大冒险</span>
        <p class="p" style="margin-top:10px;color:#fff;font-size:15px">${esc(d.t)}</p>
        <div class="dareopt" style="margin-top:12px">
          ${d.o.map((o, i) => `<button data-say="${i}">${esc(o)}</button>`).join("")}
        </div></div>`;
      $$("[data-say]").forEach(b => b.onclick = () => {
        toast(`${g.name}：……（脸红）你从哪里学的。`, "i-heart");
        burst(b.getBoundingClientRect(), { n:9, kind:"heart", spread:50 });
        step(true);
      });
      return;
    }
    if(d.k === "wear"){
      const owned = TIERS.filter(t => ownTier(g.id, t.k));
      body.innerHTML = `<div class="tdcard">
        <span class="kind d">大冒险</span>
        <p class="p" style="margin-top:10px;color:#fff;font-size:15px">${esc(d.t)}</p>
        <div style="display:grid;grid-template-columns:repeat(${Math.min(3, owned.length)},1fr);gap:9px;margin-top:12px">
          ${owned.map(t => `<button class="item tall" data-wear="${t.k}" style="min-height:0">
            ${phImg(t.img(g), g.initial, t.t, "", "50% 18%")}
            <div class="item-b"><div class="item-t" style="font-size:12px">${esc(t.t)}</div></div>
          </button>`).join("")}
        </div>
        ${owned.length < TIERS.length ? `<p class="sm" style="margin-top:9px">想看更多？<a class="tbtn" href="#wardrobe">去衣柜解锁</a></p>` : ""}
      </div>`;
      $$("[data-wear]").forEach(b => b.onclick = () => {
        const k = b.dataset.wear;
        S.outfit[g.id] = k; save();
        burst(b.getBoundingClientRect(), { n:9, kind:"heart", spread:48 });
        toast(`${g.name} 换上了${tierOf(k).t}`, "i-shirt");
        step(true);
      });
      return;
    }
    if(d.k === "heart"){
      body.innerHTML = `<div class="tdcard">
        <span class="kind d">大冒险</span>
        <p class="p" style="margin-top:10px;color:#fff;font-size:15px">${esc(d.t)}</p>
        <div class="tapzone" id="tz" style="margin-top:12px" role="button" tabindex="0" aria-label="比心">
          <span style="font-size:52px;line-height:1;color:var(--pink)">${HEART}</span></div>
      </div>`;
      const tz = $("#tz");
      tz.querySelector("svg").style.cssText = "width:62px;height:62px;fill:var(--pink)";
      const fire = () => {
        burst(tz.getBoundingClientRect(), { n:12, kind:"heart", spread:60 });
        toast(`${g.name}：收到了。（脸红）`, "i-heart");
        step(true);
      };
      tz.onclick = fire;
      tz.onkeydown = e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); fire(); } };
      return;
    }
    // tap：连点 10 下
    let c = 0;
    body.innerHTML = `<div class="tdcard">
      <span class="kind d">大冒险</span>
      <p class="p" style="margin-top:10px;color:#fff;font-size:15px">${esc(d.t)}</p>
      <div class="tapzone" id="tz" style="margin-top:12px" role="button" tabindex="0" aria-label="连续点她">
        <span class="ph" style="width:96px;height:96px">${phImg(outfitImg(g), g.initial, "", "", AV).replace('<div class="ph "', '<div class="ph" style="width:100%;height:100%"')}</span>
      </div>
      <p class="sm" style="margin-top:9px;text-align:center" id="tapN">0 / 10</p>
    </div>`;
    const tz = $("#tz");
    const tap = () => {
      if(!G) return;
      c++; $("#tapN").textContent = `${Math.min(10, c)} / 10`;
      pulseOnce(tz, "hit", 320);
      if(c % 3 === 0) popNum(tz.getBoundingClientRect(), "♥", true);
      if(c >= 10){
        tz.onclick = null;
        burst(tz.getBoundingClientRect(), { n:12, kind:"heart", spread:58 });
        toast(`${g.name}：好啦好啦，我认输。（脸红）`, "i-heart");
        step(true);
      }
    };
    tz.onclick = tap;
    tz.onkeydown = e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); tap(); } };
  }
  function step(ok){
    if(!G) return;
    if(ok){ G.done++; G.blush++; }
    G.i++;
    if(G.i >= TD_ROUNDS) return finish();
    setTimeout(paint, 520);
  }
  function finish(){
    const done = G ? G.done : 0;
    const score = done * TD_PT;
    const earned = scored ? Math.min(RULES.gameMax, score) : 0;
    gameFinish(gm, { score, scored, earned, detail:`完成 ${done} / ${TD_ROUNDS} 轮 · 脸红度 ${done * 20}%` });
  }
}

/* ============================================================
   游戏 6 · 擦掉雾气（canvas destination-out）
   ============================================================ */
const FOG_LEN = 20, FOG_GOAL = 0.8;
function playFog(gm, scored){
  const g = girl();
  $("#gameHost").innerHTML = `
  <section data-od-id="game-run">
    ${gstat([["擦开","fp","0%"],["剩余","tm",FOG_LEN],["目标","fg","80%"]], scored)}
    <div class="fogbox" id="fogbox">
      <img src="${ownTier(g.id, "bikini") ? g.bikini : g.x}" alt="${esc(g.name)} 私房照">
      <canvas id="fog"></canvas>
      <div class="hintf" id="fhint">用手指擦掉雾气</div>
    </div>
    ${modeBar(scored)}
  </section>`;
  const box = $("#fogbox"), cv = $("#fog"), ctx = cv.getContext("2d");
  const W = Math.max(60, box.clientWidth || 300), H = Math.max(80, box.clientHeight || 400);
  cv.width = W; cv.height = H;
  G = { pct:0, left:FOG_LEN, wiping:false, won:false };
  gameClip(box, `fog-${g.id}-${ownTier(g.id, "bikini") ? "bikini" : "x"}`, "50% 22%", true);   // 点「开始」这一下先解锁播放

  const fog = () => {
    const gr = ctx.createLinearGradient(0, 0, W, H);
    gr.addColorStop(0, "rgba(252,236,198,.97)");
    gr.addColorStop(.5, "rgba(253,244,223,.95)");
    gr.addColorStop(1, "rgba(246,227,184,.97)");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  };
  fog();
  // 雾慢慢回来：每 1.4s 补一层很淡的雾
  G.spawn = setInterval(() => {
    if(!G || G.won) return;
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "rgba(253,242,215,.1)";
    ctx.fillRect(0, 0, W, H);
    measure();
  }, 1400);

  const wipe = (x, y) => {
    ctx.globalCompositeOperation = "destination-out";
    const r = Math.max(22, Math.min(W, H) * .11);
    const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, "rgba(0,0,0,1)");
    gr.addColorStop(.6, "rgba(0,0,0,.85)");
    gr.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  };
  function measure(){
    if(!G) return 0;
    let clear = 0, total = 0;
    try {
      const d = ctx.getImageData(0, 0, W, H).data;
      for(let i = 3; i < d.length; i += 4 * 97){ total++; if(d[i] < 120) clear++; }
    } catch(e){ return G.pct; }
    G.pct = total ? clear / total : 0;
    const el = $("#fp"); if(el) el.textContent = Math.round(G.pct * 100) + "%";
    if(G.pct >= FOG_GOAL && !G.won){ G.won = true; done(true); }
    return G.pct;
  }
  const at = e => {
    const r = cv.getBoundingClientRect();
    const cx = e.clientX != null ? e.clientX : (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
    const cy = e.clientY != null ? e.clientY : (e.touches && e.touches[0] ? e.touches[0].clientY : 0);
    return [(cx - r.left) * (W / (r.width || W)), (cy - r.top) * (H / (r.height || H))];
  };
  const down = e => { G && (G.wiping = true); const [x, y] = at(e); wipe(x, y); measure();
    const h = $("#fhint"); if(h) h.style.display = "none"; };
  const move = e => { if(!G || !G.wiping) return; const [x, y] = at(e); wipe(x, y); };
  const up = () => { if(G){ G.wiping = false; measure(); } };
  cv.addEventListener("pointerdown", down);
  cv.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  G.off = () => { window.removeEventListener("pointerup", up); };

  G.tick = setInterval(() => {
    if(!G) return;
    G.left--;
    $("#tm").textContent = Math.max(0, G.left);
    $("#tb").style.transform = `scaleX(${Math.max(0, G.left / FOG_LEN)})`;
    const low = G.left <= 5 && G.left > 0;
    $(".tbar").classList.toggle("low", low); $("#tm").classList.toggle("low", low);
    if(G.left <= 0) done(false);
  }, 1000);
  $("#quit").onclick = () => done(false);

  function done(won){
    if(G && G.fin) return;
    if(G){ G.fin = true; clearInterval(G.tick); clearInterval(G.spawn); }
    const pct = G ? Math.round(G.pct * 100) : 0;
    const used = FOG_LEN - (G ? G.left : 0);
    const score = won ? Math.max(10, Math.min(30, Math.round(30 - used * .6))) : Math.round(pct * .25);
    const earned = scored ? Math.min(RULES.gameMax, score) : 0;
    toast(`${g.name}：被你看到了啦～（脸红）`, "i-heart");
    const fin = () => setTimeout(() => gameFinish(gm, { score, scored, earned,
      detail: won ? `${used} 秒擦开 ${pct}%` : `只擦开 ${pct}% · 时间到` }), rm() ? 0 : 700);
    if(!won) return fin();
    // 擦开了：雾全散，她比心 + 飞吻，播完再结算
    ctx.clearRect(0, 0, W, H);
    afterClip(gameClip(box, `fog-${g.id}-${ownTier(g.id, "bikini") ? "bikini" : "x"}`, "50% 22%"), fin);
  }
}

/* 游戏里她的动作短片（PixVerse v6 图生视频，4 秒无声，scratchpad gv.py 生成），在 assets/video/game/ */
const gclip = n => `assets/video/game/${n}.mp4?v=82`;   // 重做过片子就改这个数，手机才不会用缓存里的旧片
const warmClips = ns => ns.forEach(n => fetch(gclip(n)).catch(() => {}));
/* 在 host 上盖一段一次性短片，播完停在最后一帧；这段不存在（加载失败）就自己移除，游戏照旧。
   同一个 host 一直复用同一个 <video>：手机内置浏览器（Telegram 等）和 iPhone 低电量模式只认「手指点下去」那一刻的播放，
   所以点「开始」时先 prime（静音播一下马上停、先藏起来），之后定时器 / 手指滑动里再播也不会被拦。
   注意：别叫 playClip——那个名字是「她的私密视频」全屏播放器。 */
const RPS_STOP = { "summer-lounge-paper":2.6 };   // 这段 2.7 秒后就收手了
function gameClip(host, name, pos, prime){
  if(!host) return null;   // 她的动作是内容不是装饰：手机开了「减弱动态效果」也照播
  let v = host.querySelector("video.clip");
  if(!v){
    v = document.createElement("video");
    v.className = "clip"; v.muted = true; v.playsInline = true; v.preload = "auto";
    ["muted", "playsinline"].forEach(a => v.setAttribute(a, ""));
    v.setAttribute("aria-hidden", "true");
    v.addEventListener("error", () => v.remove());
    const img = host.querySelector(":scope > img");
    img ? img.after(v) : host.appendChild(v);
  }
  if(pos) v.style.objectPosition = pos;
  const src = gclip(name);
  if(v.getAttribute("src") !== src) v.setAttribute("src", src); else v.currentTime = 0;
  v.style.visibility = prime ? "hidden" : "";
  const tok = v._tok = (v._tok || 0) + 1;             // prime 还没停下时如果真的要播，别被那次 pause 掉
  const pr = v.play();
  if(pr) pr.then(() => { if(prime && v._tok === tok) v.pause(); }).catch(() => {});
  return v;
}
/* 等短片播完（或出错 / 超时）再继续 */
function afterClip(v, cb, max = 4400){
  if(!v) return cb();
  let fired = false;
  const go = () => { if(fired) return; fired = true; clearTimeout(t); cb(); };
  const t = setTimeout(go, max);
  v.addEventListener("ended", go); v.addEventListener("error", go);
}

/* ============================================================
   游戏 7 · 猜拳换装（赢了她换下一套，顶到比基尼为止）
   ============================================================ */
const RPS = [
  { k:"rock",  t:"石头", svg:HAND_R },
  { k:"paper", t:"布",   svg:HAND_P },
  { k:"sci",   t:"剪刀", svg:HAND_S }
];
const RPS_BEATS = { rock:"sci", paper:"rock", sci:"paper" };
/* 换装阶梯：礼服 → 睡衣 → 比基尼，赢一局上一档 */
const RPS_LADDER = ["lounge", "x", "bikini"];
const RPS_LINE = {
  sweet:{ win:["那…我去换一套。", "说好只看一眼哦。（脸红）", "最后一套了，不许笑我。"],
          lose:["哼～弹你额头。", "笨手笨脚的。", "再来呀，我可不让。"],
          tie:["平手！不算不算。"] },
  queen:{ win:["说话算话。等我两分钟。", "你赢了。看仔细了。", "这是最后一套。"],
          lose:["弹一下。记住这感觉。", "太急了。", "再来。我还没尽兴。"],
          tie:["一样。重来。"] },
  cool:{ win:["……行。我去换。", "嗯。看吧。", "就这一套了。"],
         lose:["弹你。", "输了。", "再来。"],
         tie:["又一样。"] },
  bunny:{ win:["好吧算你厉害，我去换～", "兔兔说话算话，看好了哦。", "最后一套…你可别眨眼。"],
          lose:["嘿嘿，弹你额头～", "兔兔赢啦，再来！", "手慢了哦～"],
          tie:["一样耶，再来！"] },
  neko:{ win:["喵…输了就换嘛。", "这套给你看，喵～", "最后一套了，不许乱看喵。"],
         lose:["喵！猫爪弹你～", "主人好弱喵。", "再来喵～"],
         tie:["喵？平手！"] },
  maid:{ win:["主人赢了…奈奈这就去换。", "请主人慢慢看。", "这是最后一套了，主人…"],
         lose:["主人要加油哦～", "奈奈轻轻弹一下～", "再来一次吧主人。"],
         tie:["和主人出的一样呢～"] },
  summer:{ win:["行啊，愿赌服输～", "这套够辣吧？", "最后一套，看完要请我喝东西哦。"],
           lose:["哈！弹你～", "太慢啦～", "再来再来！"],
           tie:["平手，不算！"] }
};
const RPS_SURPRISE = {
  sweet:"被你赢走了…这套只给你看（脸红）",
  queen:"被你赢走了…这套只给你看（脸红）",
  cool:"被你赢走了…这套只给你看（脸红）",
  bunny:"兔兔认输啦…这套比基尼只给你一个人看哦（脸红）",
  neko:"喵…被你全部赢走了，这套只给主人看～",
  maid:"主人好厉害…奈奈的比基尼，只给主人看。",
  summer:"服了你！这套最辣的，就给你一个人看～"
};
const RPS_ROUNDS = 5, RPS_PT = 15, RPS_BONUS = 20;   /* 赢两局到顶 = 30 封顶 + 20 惊喜 */
const RPS_BEAT = ["石头…", "剪刀…", "布！"];

function playRps(gm, scored){
  const g = girl();
  G = { i:0, win:0, lose:0, step:0, lock:false, surprise:false };

  const tierAt = i => RPS_LADDER[Math.min(i, RPS_LADDER.length - 1)];
  const wornSrc = () => tierImg(g, tierAt(G.step));
  const wornName = () => tierOf(tierAt(G.step)).t;
  const wornVid = () => {
    const v = tierVid(g, tierAt(G.step));
    return v ? `<video class="lv" src="${v}" poster="${wornSrc()}" muted autoplay loop playsinline style="object-position:50% 14%" aria-hidden="true" onerror="this.remove()"></video>` : "";
  };

  function ladder(){
    return RPS_LADDER.map((k, i) => {
      const got = i <= G.step, cur = i === G.step;
      return `<span class="rstep ${got ? "got" : ""} ${cur ? "cur" : ""}">
        ${phImg(tierImg(g, k), g.initial, got ? tierOf(k).t : "未解锁造型", "", "50% 18%")}
        ${got ? "" : `<i class="lk">${ico("i-lock","ic")}</i>`}
        <b>${esc(tierOf(k).t)}</b></span>`;
    }).join(`<i class="rarrow">${ico("i-next","ic")}</i>`);
  }
  function paint(){
    if(!G) return;
    // 输了 / 平手（没换装）时，留着她停在出拳那一帧的短片，直到下一拳；不然重画会把她的手势瞬间换回静态照
    const keep = $("#rph video.clip"), keepIt = keep && keep._tier === tierAt(G.step);
    $("#gameHost").innerHTML = `
    <section data-od-id="game-run">
      <div class="qprog">${Array.from({length:RPS_ROUNDS}, (_, i) =>
        `<i class="${i < G.i ? "on" : i === G.i ? "cur" : ""}"></i>`).join("")}</div>
      <div class="rstage cv-pink" id="rstage" data-react-pos="right:12px;bottom:84px">
        <div class="rph" id="rph">${phImg(wornSrc(), g.initial, g.name + " " + wornName(), "", "50% 14%")}${wornVid()}</div>
        <div class="cv-tint"></div>
        <div class="scrim"></div>
        <div class="rladder" id="rladder">${ladder()}</div>
        <div class="rhand" id="herHand">${HAND_R}</div>
        <div class="rbeat" id="rbeat"></div>
        <div class="rcap" id="rcap"><b>${esc(g.name)} · <span id="rtier">${esc(wornName())}</span></b>
          <span class="pill g" id="rwl">赢 ${G.win} · 输 ${G.lose}</span></div>
        <div class="rwipe" id="rwipe"></div>
      </div>
      <div class="rpsrow" style="margin-top:13px" id="rpsrow">
        ${RPS.map(r => `<button class="rpsbtn" data-rps="${r.k}" data-od-id="rps-${r.k}">
          ${r.svg}<span>${r.t}</span></button>`).join("")}
      </div>
      ${modeBar(scored)}
      <p class="sm" style="margin-top:10px;text-align:center">连赢两局就能一路换到比基尼，最后有惊喜。</p>
    </section>`;
    if(keepIt) $("#rph").appendChild(keep);
    $("#quit").onclick = done;
    $$("[data-rps]").forEach(b => b.onclick = () => throwHand(b.dataset.rps));
    warmClips(RPS.map(r => `rps-${g.id}-${tierAt(G.step)}-${r.k}`));
  }
  const lockBtns = on => $$("[data-rps]").forEach(b => on ? b.setAttribute("disabled","") : b.removeAttribute("disabled"));

  /* 石头…剪刀…布！三拍，然后开手 */
  function throwHand(mine){
    if(!G || G.lock) return;
    G.lock = true; lockBtns(true);
    // 偏向玩家：约 5 成赢、2 成平、3 成输，演示时不会一直输
    const mk = typeof mine === "string" ? mine : mine.k, r = Math.random();
    const want = r < 0.5 ? RPS_BEATS[mk] : r < 0.7 ? mk : Object.keys(RPS_BEATS).find(k => RPS_BEATS[k] === mk);
    const hers = RPS.find(x => x.k === want) || RPS[(Math.random() * 3) | 0];
    const hand = $("#herHand"), beat = $("#rbeat");
    // 有她真人出拳的短片：跟着片子数「石头…剪刀…布！」，片子约 2.4 秒出手；没有短片就按原来的快节奏
    const clip = gameClip($("#rph"), `rps-${g.id}-${tierAt(G.step)}-${hers.k}`, "50% 14%");
    const gap = clip ? 950 : rm() ? 0 : 420, lead = clip ? 500 : 0;
    // 片子 2.75 秒左右手势最清楚（之后有的会把手收回去），停在这一帧。手机上 timeupdate 约 0.25 秒才来一次，
    // 所以到点后退回停点，不然会停在已经收手的帧；同一个 video 会复用，监听只挂一次，停点存在元素上
    if(clip){
      clip._tier = tierAt(G.step);
      clip._stop = RPS_STOP[`${g.id}-${tierAt(G.step)}-${hers.k}`] || 2.75;
      if(!clip._stopOn){ clip._stopOn = true;
        clip.addEventListener("timeupdate", () => { if(!clip.paused && clip.currentTime >= clip._stop){ clip.pause(); clip.currentTime = clip._stop; } }); }
    }
    RPS_BEAT.forEach((t, i) => setTimeout(() => {
      if(!G || !$("#rbeat")) return;
      beat.textContent = t;
      pulseOnce(beat, "pop", 360);
      if(i < 2) pulseOnce(hand, "shakeh", 380);
    }, lead + gap * i));
    setTimeout(() => {
      if(!G) return;
      pulseOnce(hand, "flip", 480);
      setTimeout(() => { if(G && $("#herHand")) hand.innerHTML = hers.svg; }, rm() ? 0 : 210);
      setTimeout(() => { if(G) settle(mine, hers); }, rm() ? 10 : 460);
    }, lead + gap * 2 + (clip ? 400 : rm() ? 10 : 320));
  }

  function settle(mine, hers){
    const L = RPS_LINE[g.id] || RPS_LINE.bunny, beat = $("#rbeat");
    if(mine === hers.k){
      if(beat) beat.textContent = "平手";
      toast(`${g.name}：${L.tie[0]}`, "i-heart");
      G.i++;
      return next();
    }
    if(RPS_BEATS[mine] === hers.k){
      G.win++;
      if(beat) beat.textContent = "你赢了";
      const last = G.step >= RPS_LADDER.length - 1;
      burst($("#herHand").getBoundingClientRect(), { n:12, kind:"heart", spread:58 });
      if(last){                                     /* 已经是比基尼：直接给惊喜 */
        G.i++; return surprise();
      }
      G.step++;
      toast(`${g.name}：${L.win[Math.min(G.step - 1, L.win.length - 1)]}`, "i-heart");
      changeOutfit(() => {
        G.i++;
        if(G.step >= RPS_LADDER.length - 1) return surprise();
        next();
      });
      return;
    }
    G.lose++;
    if(beat) beat.textContent = "她赢了";
    pulseOnce($("#rstage"), "flick", 520);          /* 弹额头 */
    toast(`${g.name}：${L.lose[(G.lose - 1) % L.lose.length]}`, "i-heart");
    G.i++;
    next();
  }

  /* 闪光横扫换装 */
  function changeOutfit(cb){
    const w = $("#rwipe"), ph = $("#rph");
    const swap = () => {
      if(!G || !$("#rph")) return;
      ph.innerHTML = phImg(wornSrc(), g.initial, g.name + " " + wornName(), "", "50% 14%") + wornVid();
      const t = $("#rtier"); if(t) t.textContent = wornName();
      const l = $("#rladder"); if(l) l.innerHTML = ladder();
      react($("#rstage"), "win", g.id);
    };
    if(rm() || !w){ swap(); return setTimeout(cb, 240); }
    w.classList.remove("on"); void w.offsetWidth; w.classList.add("on");
    setTimeout(swap, 300);
    setTimeout(() => { if(w) w.classList.remove("on"); cb(); }, 760);
  }

  function next(){
    const wl = $("#rwl"); if(wl) wl.textContent = `赢 ${G.win} · 输 ${G.lose}`;
    setTimeout(() => {
      if(!G || G.surprise) return;
      if(G.i >= RPS_ROUNDS) return done();
      G.lock = false;
      paint();
    }, rm() ? 60 : 820);
  }

  /* 惊喜：庆祝 + 奖励卡 + 比基尼进衣柜 */
  function surprise(){
    if(!G || G.surprise) return;
    G.surprise = true;
    const t = S.owned.tier = S.owned.tier || {};
    const arr = t[g.id] = t[g.id] || [];
    const isNew = !arr.includes("bikini");
    if(isNew) arr.push("bikini");
    S.outfit[g.id] = "bikini";
    save();
    const bonus = scored ? RPS_BONUS : 0;
    $("#gameHost").innerHTML = `
    <section data-od-id="rps-surprise">
      <div class="rstage cv-pink surp" id="rstage">
        <div class="rph">${phImg(tierImg(g, "bikini"), g.initial, g.name + " 比基尼造型", "", "50% 14%")}</div>
        <div class="cv-tint"></div>
        <div class="scrim"></div>
        <span class="pill g badge" style="position:absolute;top:12px;left:12px;z-index:5">${ico("i-star")}惊喜</span>
        <div class="rcap big-cap">
          <div class="h1" style="font-size:21px">一路赢到比基尼</div>
          <p class="p" style="margin-top:6px;color:rgba(255,255,255,.93)">「${esc(RPS_SURPRISE[g.id] || RPS_SURPRISE.bunny)}」</p>
        </div>
      </div>
      <div class="panel vhit" style="margin-top:13px;padding:4px 16px" data-od-id="rps-bonus">
        <div class="row"><span class="gold" style="width:18px">${ico("i-coin")}</span>
          <div class="row-m"><div class="row-t">惊喜奖励</div>
            <div class="row-s">点「收下」后到账</div></div>
          <b class="big" style="font-size:17px;color:${bonus ? "var(--gold-2)" : "var(--muted)"}">${bonus ? "+" + bonus : "0"}</b></div>
        <div class="row"><span class="gold" style="width:18px">${ico("i-game")}</span>
          <div class="row-m"><div class="row-t">本局结算</div>
            <div class="row-s">收下后结算，封顶 +${RULES.gameMax}，再按段位加成</div></div>
          <b class="big" style="font-size:17px;color:var(--gold-2)">+${RULES.gameMax}</b></div>
        <div class="row"><span class="gold" style="width:18px">${ico("i-shirt")}</span>
          <div class="row-m"><div class="row-t">比基尼造型 已加入衣柜试穿</div>
            <div class="row-s">${isNew ? "新解锁 · 永久可切换" : "已在衣柜里"}</div></div>
          <a class="tbtn" href="#wardrobe">去衣柜</a></div>
      </div>
      <button class="btn btn-pri btn-w claim" id="takeit" style="margin-top:14px">${ico("i-gift")}收下惊喜 · +${RPS_BONUS} 积分</button>
    </section>`;
    setTimeout(() => confetti($("#rstage")), rm() ? 0 : 240);
    /* 领取时才发放：中途离开不会反复白拿 +20 */
    $("#takeit").onclick = () => {
      if(bonus) reward("猜拳换装 · 惊喜奖励", bonus, 0, g.id);
      setTimeout(() => done(true), bonus ? 420 : 0);
    };
  }

  paint();                                        /* 放在所有 const 之后，避免 TDZ */

  function done(full){
    const win = G ? G.win : 0, lose = G ? G.lose : 0, step = G ? G.step : 0;
    if(G && G.surprise && !full) return;            /* 惊喜页上不要被计时器抢走 */
    const score = win * RPS_PT;
    const earned = scored ? Math.min(RULES.gameMax, score) : 0;
    gameFinish(gm, { score, scored, earned,
      detail:`赢 ${win} · 输 ${lose} · 换到${tierOf(RPS_LADDER[Math.min(step, 2)]).t}` });
  }
}

/* ============================================================
   游戏 8 · 帮她拍写真（抓拍指定姿势）
   ============================================================ */
const POSES = [
  { k:"hair",  t:"撩头发" }, { k:"wink", t:"抛媚眼" },
  { k:"kiss",  t:"飞吻"   }, { k:"smile", t:"回眸笑" }
];
const SHOT_N = 5, POSE_MS = 2400;   /* 每个姿势放一段她摆 pose 的短片 */
function playPhoto(gm, scored){
  const g = girl();
  const frames = [g.v3, g.lounge, g.x, g.bikini].filter(Boolean);
  G = { shot:0, hit:0, cur:0, target:0, lock:false };
  pick();
  render2();
  const poseClip = () => gameClip($("#shootbox .ph"), `pose-${g.id}-${POSES[G.cur].k}`);
  warmClips(POSES.map(p => `pose-${g.id}-${p.k}`));
  poseClip();
  G.spawn = setInterval(() => {
    if(!G || G.lock) return;
    G.cur = (G.cur + 1) % POSES.length;
    const box = $("#shootbox"), img = box && box.querySelector("img"), lab = $("#poselab");
    if(img) img.setAttribute("src", frames[G.cur % frames.length]);
    poseClip();
    if(box){ box.classList.remove("z1", "z2"); box.classList.add(G.cur % 2 ? "z1" : "z2"); }
    if(lab){
      lab.textContent = POSES[G.cur].t;
      lab.classList.toggle("hit", G.cur === G.target);
    }
  }, POSE_MS);
  function pick(){ G.target = (Math.random() * POSES.length) | 0; }
  function render2(){
    if(!G) return;
    $("#gameHost").innerHTML = `
    <section data-od-id="game-run">
      ${gstat([["已拍","sp",`0 / ${SHOT_N}`],["抓准","sh",0],["目标","st",POSES[G.target].t]], scored)}
      <div class="shootbox vf z2" id="shootbox" data-react-pos="right:12px;bottom:12px">
        ${phImg(frames[0], g.initial, g.name + " 写真", "", "50% 14%")}
        <i></i><i></i><i></i><i></i>
        <div class="poselab" id="poselab">${POSES[0].t}</div>
        <div class="flashfx" id="flash"></div>
      </div>
      <button class="shutter" id="shutter" aria-label="按下快门"><span></span></button>
      <p class="sm" style="margin-top:9px;text-align:center">目标姿势亮起时按快门</p>
      ${modeBar(scored)}
    </section>`;
    $("#quit").onclick = done;
    $("#shutter").onclick = shoot;
  }
  function shoot(){
    if(!G || G.lock) return;
    G.lock = true;
    const ok = G.cur === G.target;
    const fl = $("#flash"); if(fl){ fl.classList.remove("on"); void fl.offsetWidth; fl.classList.add("on"); }
    G.shot++;
    if(ok){
      G.hit++;
      const box = $("#shootbox");
      burst(box.getBoundingClientRect(), { n:10, kind:"heart", spread:56 });
      popNum(box.getBoundingClientRect(), "+6");
      react(box, "win", g.id);
      const sc = S.shots = S.shots || {};
      sc[g.id] = (sc[g.id] || 0) + 1; save();
      toast(`抓到了！已存进她的相册 · 写真 · 第 ${sc[g.id]} 张`, "i-star");
    } else {
      toast(`${g.name}：这张我不要，重拍。`, "i-heart");
    }
    $("#sp").textContent = `${G.shot} / ${SHOT_N}`;
    $("#sh").textContent = G.hit;
    setTimeout(() => {
      if(!G) return;
      G.lock = false;
      if(G.shot >= SHOT_N) return done();
      pick();
      const st = $("#st"); if(st) st.textContent = POSES[G.target].t;
    }, 520);
  }
  function done(){
    const hit = G ? G.hit : 0, shot = G ? G.shot : 0;
    const score = hit * 6;
    const earned = scored ? Math.min(RULES.gameMax, score) : 0;
    gameFinish(gm, { score, scored, earned, detail:`抓准 ${hit} / ${shot} 张 · 已存进相册` });
  }
}

/* ============================================================
   游戏 9 · 帮她涂防晒（只在肩膀 / 上背 / 手臂）
   ============================================================ */
const SUN_SPOTS = [          /* 只在肩膀、上背与手臂，避开脸与腰 */
  { x:39, y:54 }, { x:56, y:51 }, { x:48, y:58 },
  { x:61, y:55 }, { x:33, y:60 }, { x:26, y:67 }
];
const SUN_SAY = ["凉凉的～", "左边一点…对，就是那里", "你手好暖", "嗯……再轻一点", "这里晒到了", "好了，谢谢你～"];
const SUN_LEN = 20;
function playSun(gm, scored){
  let g = girl();
  let note = "";
  if(!g.sun){                                   // 只有夏夏有海边泳装图，其他人由夏夏顶上
    note = g.name + "去换泳衣了，夏夏来陪你";
    g = girl("summer");
  }
  G = { left:SUN_LEN, done:0, drag:false };
  $("#gameHost").innerHTML = `
  <section data-od-id="game-run">
    ${gstat([["已涂","sd","0 / 6"],["剩余","tm",SUN_LEN],["当前","sg",esc(g.name)]], scored)}
    ${note ? `<p class="sm" style="margin:-4px 0 10px;text-align:center">${esc(note)}</p>` : ""}
    <div class="sunbox" id="sunbox" data-react-pos="right:12px;bottom:12px">
      <img src="${g.sun}" alt="${esc(g.name)} 在沙滩椅上">
      ${SUN_SPOTS.map((p, i) => `<span class="spot" data-spot="${i}"
        style="left:${p.x}%;top:${p.y}%"><i></i></span>`).join("")}
    </div>
    <p class="sm" style="margin-top:9px;text-align:center">在发光的圈上来回涂抹</p>
    ${modeBar(scored)}
  </section>`;
  const box = $("#sunbox");
  const fill = {};
  const touch = e => {
    if(!G || !G.drag) return;
    const r = box.getBoundingClientRect();
    const cx = e.clientX - r.left, cy = e.clientY - r.top;
    $$("[data-spot]", box).forEach(sp => {
      const i = sp.dataset.spot;
      if(sp.classList.contains("done")) return;
      const sr = sp.getBoundingClientRect();
      const dx = cx - (sr.left - r.left + sr.width / 2), dy = cy - (sr.top - r.top + sr.height / 2);
      if(dx * dx + dy * dy > 34 * 34) return;
      fill[i] = (fill[i] || 0) + .14;
      sp.querySelector("i").style.transform = `scale(${Math.min(1, fill[i])})`;
      if(fill[i] >= 1){
        sp.classList.add("done");
        G.done++;
        $("#sd").textContent = `${G.done} / 6`;
        burst(sp.getBoundingClientRect(), { n:7, spread:30 });
        toast(`${g.name}：${SUN_SAY[(G.done - 1) % SUN_SAY.length]}`, "i-heart");
        react(box, G.done >= 5 ? "win" : "hit", g.id);
        // 每涂好一处她动一下；最后一处她回头飞吻，播完再结算
        if(G.done >= 6){ G.end = true; afterClip(gameClip(box, `sun-${g.id}-done`), done); }
        else if(!G.react || G.react.paused || G.react.ended) G.react = gameClip(box, `sun-${g.id}-react`);
      }
    });
  };
  // 手指一碰到她（这一下是真人点击，手机一定让播）就开始反应；正在播就不打断
  const down = e => { if(!G) return; G.drag = true;
    if(!G.end && (!G.react || G.react.paused || G.react.ended)) G.react = gameClip(box, `sun-${g.id}-react`);
    touch(e); };
  const up = () => { if(G) G.drag = false; };
  box.addEventListener("pointerdown", down);
  box.addEventListener("pointermove", touch);
  window.addEventListener("pointerup", up);
  G.off = () => { window.removeEventListener("pointerup", up); };
  warmClips([`sun-${g.id}-react`, `sun-${g.id}-done`]);
  gameClip(box, `sun-${g.id}-react`, "", true);          // 点「开始」这一下先解锁播放
  G.tick = setInterval(() => {
    if(!G || G.end) return;
    G.left--;
    $("#tm").textContent = Math.max(0, G.left);
    $("#tb").style.transform = `scaleX(${Math.max(0, G.left / SUN_LEN)})`;
    const low = G.left <= 5 && G.left > 0;
    $(".tbar").classList.toggle("low", low); $("#tm").classList.toggle("low", low);
    if(G.left <= 0) done();
  }, 1000);
  $("#quit").onclick = done;
  function done(){
    const d = G ? G.done : 0, used = SUN_LEN - (G ? G.left : 0);
    const score = d * 5;
    const earned = scored ? Math.min(RULES.gameMax, score) : 0;
    gameFinish(gm, { score, scored, earned, detail:`涂好 ${d} / 6 处 · 用时 ${used} 秒` });
  }
}

/* ============================================================
   短剧
   ============================================================ */
ROUTES.drama = { view(){
  const d = DRAMAS[0];
  const last = S.last[d.id] || 0;
  const rows = d.eps.map((t, i) => {
    const nn = i + 1;
    return { n:nn, t, ok:epOpen(d, nn), free:nn <= FREE_EPS,
      seen:S.watched.some(w => w.d === d.id && w.e === nn) };
  });
  const un = rows.filter(r => r.ok);
  return {
    tab:"drama",
    bar:`<div class="row-m"><div class="bar-t">我的剧集</div><div class="bar-s">AI Drama · 本周推荐</div></div><button class="topshare" data-share="1" aria-label="分享给好友，好友观看 +20 积分">${ico("i-share")}分享<em>+20</em></button>`,
    html:`
    <a class="poster" href="#show/${d.id}" style="display:block;border-radius:var(--r-panel)" data-od-id="drama-hero">
      ${phImg(d.poster, d.initial, d.title + " 海报", "", "50% 42%")}<video class="lv" src="${d.video}" poster="${d.poster}" muted autoplay loop playsinline preload="metadata" aria-hidden="true" style="object-position:50% 42%" onerror="this.remove()"></video>
      <div class="scrim"></div>
      <div style="position:absolute;z-index:3;left:16px;right:16px;bottom:14px">
        <h1 class="h1" style="font-size:26px"><span class="gg">${esc(d.title)}</span></h1>
        <div class="ichips" style="margin-top:9px">
          ${d.tag.split(" · ").map(t => `<span class="ichip">${esc(t)}</span>`).join("")}
          <span class="ichip">已解锁 ${epsOpenCount(d)}/6</span></div>
      </div>
    </a>

    <div class="tabs2" style="margin-top:14px" data-od-id="drama-tabs">
      <button class="on" data-f="all">全部</button>
      <button data-f="un">已解锁</button>
      <button data-f="seen">已观看</button>
    </div>

    <div id="epList" style="display:flex;flex-direction:column;gap:9px;margin-top:12px"></div>
    <p class="sm" id="epEmpty" style="margin-top:14px;text-align:center;display:none">这个分类下还没有内容</p>
    <p class="sm" style="margin-top:16px;text-align:center">第 1–${FREE_EPS} 集免费 · 第 ${FREE_EPS + 1} 集起每集 ${PRICE.ep} 积分，解锁后永久可看</p>`,
    after(root){
      $$("#bar [data-share]").forEach(b => b.onclick = () => shareSheet(d));
      const host = $("#epList", root), empty = $("#epEmpty", root);
      const paint = f => {
        const list = rows.filter(r => f === "all" || (f === "un" ? r.ok : r.seen));
        empty.style.display = list.length ? "none" : "";
        host.innerHTML = list.map(r => `<button class="lrow" data-ep="${r.n}" data-od-id="eprow-${r.n}">
          <span class="epnum ${r.ok ? "" : "lk"}">${String(r.n).padStart(2, "0")}</span>
          <div class="row-m"><div class="row-t">第 ${r.n} 集 · ${esc(r.t)}</div>
            <div class="row-s">${r.ok ? (r.seen ? "已观看" : r.free ? "免费 · 未观看" : "已解锁 · 未观看") : PRICE.ep + " 积分解锁"}</div></div>
          <span class="cv">${r.ok ? (r.seen ? `<span class="pill ok">已看</span>` : `<span class="pill g">${r.free ? "免费" : "可看"}</span>`)
            : `<span class="pill tbd">${ico("i-lock")}${PRICE.ep}</span>`}${ico("i-next")}</span></button>`).join("");
        $$("[data-ep]", host).forEach(b => b.onclick = () => openEp(d, +b.dataset.ep, b));
      };
      paint("all");
      $$("[data-f]", root).forEach(b => b.onclick = () => {
        $$("[data-f]", root).forEach(x => x.classList.toggle("on", x === b));
        paint(b.dataset.f);
      });
    }
  };
}};

ROUTES.show = { view(id){
  const d = drama(id);
  const last = S.last[d.id] || 0;
  const next = Math.min(6, last + 1);
  const nextLocked = [1,2,3,4,5,6].find(x => !epOpen(d, x)) || null;
  const genres = d.tag.split(" · ").concat(["6 集"]);
  return {
    tab:"drama", ghost:true, flush:true,
    bar:`<button class="ibtn hit" onclick="history.length>1?history.back():nav('#drama')" aria-label="返回">${ico("i-back")}</button>
      <div class="row-m" style="text-align:center"><div class="bar-t gg" style="letter-spacing:.04em">AI DRAMA</div></div>
      <button class="topshare" data-share="1" aria-label="分享给好友，好友观看 +20 积分">${ico("i-share")}分享<em>+20</em></button>`,
    html:`
    <div style="position:relative" data-od-id="show-poster">
      ${phImg(d.poster, d.initial, d.title + " 海报")}<video class="lv" src="${d.video}" poster="${d.poster}" muted autoplay loop playsinline preload="metadata" aria-hidden="true" style="object-position:50% 30%" onerror="this.remove()"></video>
      <div class="scrim"></div>
      <div style="position:absolute;z-index:3;left:16px;right:16px;bottom:14px">
        <h1 class="h1" style="font-size:30px;font-weight:700"><span class="sweep">${esc(d.title)}</span></h1>
        <div class="ichips" style="margin-top:10px">${genres.map(t => `<span class="ichip">${esc(t)}</span>`).join("")}</div>
      </div>
    </div>
    <div style="padding:0 14px">
      <section class="panel" style="margin-top:14px" data-od-id="show-desc">
        <div class="h3 gg">剧情简介</div>
        <p class="p" style="margin-top:8px;color:var(--muted)">${esc(d.desc)}</p>
      </section>

      <div class="acts3" style="margin-top:14px" data-od-id="show-actions">
        <button class="act3 a3-gold" id="a-unlock" ${nextLocked ? "" : 'aria-disabled="true"'}>
          ${i3("coin", 40)}<span>${nextLocked ? "积分解锁" : "全部已解锁"}</span></button>
        <a class="act3 a3-blue" href="#play/${d.id}/${next}" id="a-play">
          ${i3("drama", 40)}<span>${last ? "继续观看" : "开始观看"}</span></a>
        <button class="act3 a3-deep" id="a-share">
          ${i3("share", 40)}<span>分享剧集</span></button>
      </div>
      <p class="sm" style="margin-top:10px;text-align:center">第 1–${FREE_EPS} 集免费 · 第 ${FREE_EPS + 1} 集起每集 ${PRICE.ep} 积分，解锁后永久可看</p>

      <section class="sec" data-od-id="show-eps">
        <div class="sec-h"><h2 class="h2">剧集</h2><span class="sm">已解锁 ${epsOpenCount(d)}/6</span></div>
        <div class="epgrid">
          ${d.eps.map((t, i) => {
            const nn = i + 1, ok = epOpen(d, nn), seen = S.watched.some(w => w.d === d.id && w.e === nn);
            return `<button class="ep ${seen ? "on" : ""}" data-ep="${nn}" data-od-id="ep-${d.id}-${nn}">
              <span style="display:flex;align-items:center;gap:5px">
                ${ok ? (seen ? ico("i-check") : ico("i-play")) : ico("i-lock")}第 ${nn} 集</span>
              <em>${ok ? esc(t) : PRICE.ep + " 积分"}</em></button>`;
          }).join("")}
        </div>
      </section>
    </div>`,
    after(root){
      $$("[data-ep]", root).forEach(b => b.onclick = () => openEp(d, +b.dataset.ep, b));
      const doShare = () => shareSheet(d);
      $$("[data-share]", root).forEach(b => b.onclick = doShare);
      $$("#bar [data-share]").forEach(b => b.onclick = doShare);
      $("#a-share", root).onclick = doShare;
      const au = $("#a-unlock", root);
      au.onclick = () => nextLocked ? openEp(d, nextLocked, au) : toast("全部剧集已解锁", "i-check");
    }
  };
}};

/* 每集视频上方的亮色分享横幅 + 看完后的弹窗，都走同一个 shareSheet */
const shareBanner = () => `<div class="shbar gframe" data-od-id="share-banner">
  <span class="shbar-i">${i3("share", 34)}</span>
  <div class="row-m"><b>马上分享给朋友，获取更多积分和奖品</b>
    <em>好友有效观看 +${RULES.invite} 积分/人</em></div>
  <button class="btn btn-gold shbar-b" data-share="1">${ico("i-share")}分享给好友</button>
</div>`;
function epEndSheet(d, n){
  if(sheetOpen) return;
  const next = n < 6 ? n + 1 : null;
  const sh = sheet({
    title:"记得分享给朋友，获得更多积分和奖品！",
    sub:`${d.title} · 第 ${n} 集 看完了`,
    body:`<div class="panel gframe" style="padding:0;overflow:hidden" data-od-id="ep-end-card">
        <div class="rhero" style="height:min(26vh,210px)">
          ${phImg(d.poster, d.initial, d.title, "", "50% 38%")}
          <div class="scrim"></div>
          <span class="pill g badge" style="position:absolute;top:11px;left:11px;z-index:4">${ico("i-check")}已看完</span>
          <div style="position:absolute;z-index:3;left:14px;right:14px;bottom:12px">
            <div class="h3">${esc(d.title)} · 第 ${n} 集</div>
            <p class="sm" style="margin-top:4px;color:rgba(255,255,255,.88)">${esc(d.eps[n - 1])}</p></div>
        </div>
      </div>
      <div class="panel" style="margin-top:12px;padding:4px 16px">
        <div class="row"><span class="gold" style="width:18px">${ico("i-share")}</span>
          <div class="row-m"><div class="row-t">分享给好友</div>
            <div class="row-s">每位好友有效观看 +${RULES.invite} 积分，每天最多 ${RULES.inviteMax} 人</div></div></div>
        <div class="row"><span class="gold" style="width:18px">${ico("i-heart")}</span>
          <div class="row-m"><div class="row-t">看完这一集</div>
            <div class="row-s">亲密 +${XPR.drama}，已记入进度</div></div></div>
      </div>`,
    foot:`<button class="btn btn-gold btn-w claim" id="epShare">${ico("i-share")}分享给好友</button>
      ${next
        ? `<button class="btn btn-qt btn-w" id="epNext">${epOpen(d, next) ? ico("i-play") + "下一集" : ico("i-lock") + `解锁第 ${next} 集`}</button>`
        : `<button class="btn btn-qt btn-w" onclick="closeSheet()">${ico("i-check")}全剧看完了</button>`}`
  });
  sh.querySelector("#epShare").onclick = () => { closeSheet(); setTimeout(() => shareSheet(d, n), 220); };
  const nx = sh.querySelector("#epNext");
  if(nx) nx.onclick = () => { closeSheet(); setTimeout(() => openEp(d, next), 200); };
}

let justUnlocked = null;
const epOpen = (d, n) => n <= FREE_EPS || (S.eps[d.id] || []).includes(n);
const epsOpenCount = d => d.eps.filter((_, i) => epOpen(d, i + 1)).length;
function openEp(d, n, el){
  const un = S.eps[d.id] || (S.eps[d.id] = []);
  if(epOpen(d, n)) return nav(`#play/${d.id}/${n}`);
  if(el && S.pts < PRICE.ep) pulseOnce(el, "shake", 460);
  buy({ cost:PRICE.ep, title:"一集AI短剧", sub:`${d.title} · 第 ${n} 集 ${d.eps[n - 1]}`, fromEl:el,
    cond:["解锁后永久可看，不重复扣分","仅解锁本集"],
    done(){ un.push(n); un.sort((a, b) => a - b); justUnlocked = `${d.id}-${n}`; },
    then(){ const h = `#play/${d.id}/${n}`; if(location.hash === h) render(); else nav(h); } });
}

ROUTES.play = { view(id, epStr){
  const d = drama(id), n = Math.min(6, Math.max(1, +epStr || 1));
  if(!epOpen(d, n)) return { ...ROUTES.show.view(id), after(root){ ROUTES.show.view(id).after(root); setTimeout(() => openEp(d, n), 260); } };
  // 记录进度
  S.last[d.id] = Math.max(S.last[d.id] || 0, n);
  S.watched = [{ d:d.id, e:n, t:Date.now() }, ...S.watched.filter(w => !(w.d === d.id && w.e === n))].slice(0, 20);
  S.tasks.drama = true; save();
  const prev = n > 1 ? n - 1 : null, next = n < 6 ? n + 1 : null;
  return {
    tab:"drama", flush:true, noTabs:true,
    bar:barBack(`${d.title} · 第 ${n} 集`, esc(d.eps[n - 1]), `<button class="topshare" data-share="1" aria-label="分享给好友，好友观看 +20 积分">${ico("i-share")}分享<em>+20</em></button>`),
    html:`
    <div style="padding:12px 14px 0">${shareBanner()}</div>
    <div class="player ph" style="--pos:50% 50%" data-initial="${esc(d.initial)}" data-od-id="player-${d.id}-${n}">
      <video src="${d.video}" poster="${d.poster}" data-alt="${esc(d.title)}" controls autoplay muted playsinline
        preload="metadata" onerror="vidFail(this)"></video>
      <button class="unmute" id="unmute" data-od-id="player-unmute">${ico("i-mute")}点击开声音</button>
      <i class="pprog"><b id="pbar"></b></i>
    </div>
    <div style="padding:16px 18px 0">
      <div style="display:flex;align-items:center;gap:10px">
        <div class="row-m"><div class="h3">第 ${n} 集 · ${esc(d.eps[n - 1])}</div>
          <div class="row-s">${esc(d.tag)} · 演示中各集复用同一段样片</div></div>
        ${S.epXp.includes(d.id + "-" + n)
          ? `<span class="pill ok">${ico("i-check")}已看完</span>`
          : `<button class="tbtn" id="epDone">标记看完 · +${XPR.drama} 亲密</button>`}
      </div>
      <div style="display:flex;gap:9px;margin-top:16px">
        ${prev ? `<button class="btn btn-gh" style="flex:1" data-go="${prev}">${ico("i-back")}第 ${prev} 集</button>` : ""}
        ${next
          ? `<button class="btn btn-pri" style="flex:1.4" data-go="${next}" data-od-id="player-next">
               ${epOpen(d, next) ? ico("i-play") + "下一集" : ico("i-lock") + `解锁第 ${next} 集`}</button>`
          : `<button class="btn btn-pri" style="flex:1.4" id="epFin" data-od-id="player-fin">${ico("i-check")}看完了</button>`}
      </div>
      <section class="sec">
        <div class="sec-h"><h2 class="h2">剧集</h2><a class="tbtn" href="#show/${d.id}">剧集详情</a></div>
        <div class="epgrid">
          ${d.eps.map((t, i) => {
            const k = i + 1, ok = epOpen(d, k);
            return `<button class="ep ${k === n ? "on" : ""}" data-go="${k}">
              <span style="display:flex;align-items:center;gap:5px">${ok ? (k === n ? ico("i-pause") : ico("i-play")) : ico("i-lock")}第 ${k} 集</span>
              <em>${ok ? esc(t) : PRICE.ep + " 积分"}</em></button>`;
          }).join("")}
        </div>
      </section>
    </div>`,
    after(root){
      $$("[data-go]", root).forEach(b => b.onclick = () => openEp(d, +b.dataset.go, b));
      $$("[data-share]", root).forEach(b => b.onclick = () => shareSheet(d, n));
      $$("#bar [data-share]").forEach(b => b.onclick = () => shareSheet(d, n));
      const key = `${d.id}-${n}`;
      const credit = () => {
        if(S.epXp.includes(key)) return;
        S.epXp.push(key); save();
        reward(`看完《${d.title}》第 ${n} 集`, 0, XPR.drama);
        const b = $("#epDone", root);
        if(b) b.outerHTML = `<span class="pill ok">${ico("i-check")}已看完</span>`;
      };
      const done = $("#epDone", root); if(done) done.onclick = credit;
      const fin = $("#epFin", root); if(fin) fin.onclick = () => { credit(); epEndSheet(d, n); };
      if(!next){
        const b = root.querySelector('[data-od-id="player-fin"]');
        if(b) b.classList.add("claim");
      }
      const player = root.querySelector(".player"), pbar = $("#pbar", root);
      if(justUnlocked === key && player){
        justUnlocked = null;
        pulseOnce(player, "shimmer", 1150);
      }
      const v = root.querySelector("video"), um = $("#unmute", root);
      if(v){
        v.addEventListener("timeupdate", () => {
          if(pbar && v.duration) pbar.style.transform = `scaleX(${(v.currentTime / v.duration).toFixed(4)})`;
        });
        v.addEventListener("ended", () => { credit(); epEndSheet(d, n); });
        v.addEventListener("timeupdate", () => {
          if(v.duration && v.currentTime / v.duration > 0.95) credit();
        });
        v.addEventListener("error", () => um && um.remove());
        um.onclick = () => {
          v.muted = !v.muted;
          um.innerHTML = (v.muted ? ico("i-mute") + "点击开声音" : ico("i-sound") + "静音");
          if(!v.muted) v.play().catch(() => {});
        };
      } else if(um) um.remove();
    }
  };
}};

function shareSheet(d, n){
  const code = (d.id + "-" + (S.nick || "demo")).split("").reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 99991, 7).toString(36).toUpperCase();
  // demo: share the demo itself so the recipient lands on this drama
  const link = `${location.origin}${location.pathname}?s=${code}#show/${d.id}`;
  const txt = `${d.title}${n ? " 第 " + n + " 集" : ""} · MBA66 AI 剧集`;
  const sh = sheet({
    title:"分享给朋友", sub:`${d.title}${n ? " · 第 " + n + " 集" : ""}`,
    body:`<div class="shrow" data-od-id="share-targets">
        <button class="shbtn sh-wa" data-sh="wa" data-od-id="share-whatsapp">
          <i><svg viewBox="0 0 24 24"><path d="M12 2.6a9.3 9.3 0 0 0-8 14.1L2.6 21.4l4.9-1.3A9.3 9.3 0 1 0 12 2.6zm5.1 13c-.2.6-1.2 1.2-1.7 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1-1.4-1-2.6s.6-1.8.9-2.1c.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .5l-.4.5c-.1.2-.3.3-.1.6.1.3.6 1.1 1.4 1.8 1 .9 1.8 1.1 2 1.2.3.1.4.1.6-.1l.8-1c.2-.2.4-.2.6-.1l1.8.9c.5.3.6.4.6.5s0 .8-.1 1.4z"/></svg></i>
          WhatsApp</button>
        <button class="shbtn sh-tg" data-sh="tg" data-od-id="share-telegram">
          <i><svg viewBox="0 0 24 24"><path d="M21.3 4.3 2.9 11.4c-1 .4-1 1 0 1.3l4.6 1.4 1.8 5.4c.2.6.4.8 1 .3l2.5-2.3 4.8 3.5c.9.5 1.4.2 1.6-.8l2.8-13c.2-1.2-.4-1.7-1.7-1.2zM8.9 13.8l9.1-5.7c.4-.3.8-.1.5.2l-7.6 6.9-.3 3z"/></svg></i>
          Telegram</button>
        <button class="shbtn sh-cp" data-sh="cp" data-od-id="share-copy">
          <i><svg viewBox="0 0 24 24"><path d="M10.6 13.4a3.4 3.4 0 0 0 5.1.4l2.6-2.6a3.4 3.4 0 0 0-4.8-4.8l-1.5 1.5 1.4 1.4 1.5-1.5a1.4 1.4 0 0 1 2 2l-2.6 2.6a1.4 1.4 0 0 1-2-.1zm2.8-2.8a3.4 3.4 0 0 0-5.1-.4l-2.6 2.6a3.4 3.4 0 0 0 4.8 4.8l1.5-1.5-1.4-1.4-1.5 1.5a1.4 1.4 0 0 1-2-2l2.6-2.6a1.4 1.4 0 0 1 2 .1z"/></svg></i>
          复制链接</button>
      </div>
      <div class="panel" style="margin-top:14px">
        <div class="lbl">你的专属链接</div>
        <p style="margin-top:8px;font-size:13px;word-break:break-all;color:var(--gold-2);line-height:1.7">${esc(link)}</p>
      </div>
      <div class="panel" style="margin-top:11px;padding:6px 16px">
        <div class="lgrow"><span class="tile">${ico("i-coin")}</span>
          <div class="row-m"><div class="row-t">好友完成有效观看</div>
            <div class="row-s">每天最多 ${RULES.inviteMax} 人 · 分享本身不计分</div></div>
          <b style="font-size:14px;color:var(--gold-2)">+${RULES.invite} 积分</b></div>
        <div class="lgrow"><span class="tile">${ico("i-eye")}</span>
          <div class="row-m"><div class="row-t">今日已计入</div></div>
          <b style="font-size:14px">${S.invited} / ${RULES.inviteMax}</b></div>
      </div>`,
    foot:`<button class="btn btn-qt btn-w" onclick="closeSheet()">关闭</button>`
  });
  const done = msg => { S.tasks.share = true; save(); closeSheet(); toast(msg, "i-share"); };
  $$("[data-sh]", sh).forEach(b => b.onclick = async () => {
    const k = b.dataset.sh;
    if(k === "cp"){
      let ok = false;
      try { await navigator.clipboard.writeText(link); ok = true; }
      catch(e){
        const ta = document.createElement("textarea");
        ta.value = link; ta.style.cssText = "position:fixed;opacity:0";
        document.body.appendChild(ta); ta.select();
        try { ok = document.execCommand("copy"); } catch(e2){}
        ta.remove();
      }
      return done(ok ? "链接已复制，发给好友即可" : "请长按上方链接手动复制");
    }
    const url = k === "wa"
      ? `https://wa.me/?text=${encodeURIComponent(txt + " " + link)}`
      : `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(txt)}`;
    try { window.open(url, "_blank", "noopener"); } catch(e){}
    done(k === "wa" ? "已打开 WhatsApp 分享" : "已打开 Telegram 分享");
  });
}
