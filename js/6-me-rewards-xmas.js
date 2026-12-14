"use strict";
/* ============================================================
   奖励兑换
   ============================================================ */
function nextLockedEp(){
  const order = [...DRAMAS].sort((a, b) => (S.last[b.id] || 0) - (S.last[a.id] || 0));
  for(const d of order){
    const un = S.eps[d.id] || [];
    for(let n = 1; n <= 6; n++) if(!un.includes(n)) return { d, n };
  }
  return null;
}
const CATALOG = [
  { id:"ep", title:"一集AI短剧", cat:"内容解锁", cost:PRICE.ep, stock:"不限量", limit:"每人每日 3 集", expiry:"2027-03-31",
    img:() => (nextLockedEp() || { d:DRAMAS[0] }).d.poster, initial:() => (nextLockedEp() || { d:DRAMAS[0] }).d.initial,
    target(){ const x = nextLockedEp(); return x ? `${x.d.title} · 第 ${x.n} 集` : null; },
    note:"全部剧集已解锁",
    buy(){ const x = nextLockedEp(); (S.eps[x.d.id] = S.eps[x.d.id] || []).push(x.n); S.eps[x.d.id].sort((a, b) => a - b); } },

  { id:"bg", title:"一个角色背景", cat:"场景", cost:PRICE.bg, stock:"不限量", limit:"每人每种 1 次", expiry:"2027-03-31",
    img:() => (BGS.find(b => !S.owned.bg.includes(b.id)) || BGS[0]).img,
    initial:() => (BGS.find(b => !S.owned.bg.includes(b.id)) || BGS[0]).initial,
    target(){ const b = BGS.find(x => !S.owned.bg.includes(x.id)); return b ? b.name : null; },
    note:"全部背景已拥有",
    buy(){ const b = BGS.find(x => !S.owned.bg.includes(x.id)); S.owned.bg.push(b.id); S.bg = b.id; } },

  { id:"act", title:"一个专属动作/语音", cat:"互动", cost:PRICE.act, stock:"库存 200", limit:"每人每种 1 次", expiry:"2027-01-31",
    img:() => outfitImg(girl()), initial:() => girl().initial,
    target(){ const a = ACTS.find(x => !S.owned.act.includes(x.id)); return a ? a.name : null; },
    note:"全部动作已拥有",
    buy(){ const a = ACTS.find(x => !S.owned.act.includes(x.id)); S.owned.act.push(a.id); } },

  { id:"outfit", title:"一套角色服装", cat:"造型", cost:PRICE.outfit, stock:"库存 60", limit:"每角色 1 套", expiry:"2027-01-31",
    img:() => girl().img2, initial:() => girl().initial,
    target(){ return S.owned.outfit.includes(S.girl) ? null : `${girl().name} · ${girl().outfit2}`; },
    note:"当前角色服装已拥有",
    buy(){ S.owned.outfit.push(S.girl); S.outfit[S.girl] = "alt"; } },

  { id:"gift", title:"虚拟女友礼物", cat:"互动", cost:PRICE.gift, stock:"不限量", limit:"每人每日 5 份", expiry:"2027-03-31",
    img:() => outfitImg(girl()), initial:() => girl().initial,
    target(){ return `${girl().name} · 玫瑰 / 咖啡 / 小蛋糕`; }, note:"",
    pick:true },

  { id:"tier", title:"一套新造型", cat:"换装衣柜", cost:null, stock:"每位角色 4 套", limit:"解锁后永久可穿", expiry:"2027-03-31",
    img:() => girl().bikini, initial:() => girl().initial,
    target(){ const g = girl(), t = TIERS.find(t => !ownTier(g.id, t.k));
      return t ? `${g.name} · ${t.t} · ${t.price} 积分` : null; },
    note:"当前角色全部造型已解锁",
    pickWardrobe:true },

  { id:"album", title:"一张私密照片", cat:"私密相册", cost:PRICE.album, stock:"每位角色 3 张", limit:"每张仅需解锁一次", expiry:"2027-03-31",
    img:() => girl().x, initial:() => girl().initial,
    target(){ const g = girl(), A = albumOf(g);
      const i = A.findIndex((_, k) => !albumOwned(g.id, k));
      return i < 0 ? null : `${g.name} · ${A[i].t}`; },
    note:"当前角色已全部解锁",
    buy(){ const g = girl(), A = albumOf(g);
      const i = A.findIndex((_, k) => !albumOwned(g.id, k));
      const a = S.owned.album = S.owned.album || {};
      (a[g.id] = a[g.id] || []).push(i); } },

  { id:"vid", title:"角色短视频", cat:"限定内容", cost:null, stock:"库存待定", limit:"每人 1 次", expiry:"待定",
    img:() => outfitImg(girl()), initial:() => girl().initial,
    target(){ return `${girl().name} · 限定短片`; }, note:"积分待确认" },

  { id:"merch", title:"指定礼券或周边", cat:"线下核销", cost:null, stock:"库存待定", limit:"每人每月 1 次", expiry:"待定",
    img:() => "assets/logo/mba-app-icon01.png", initial:() => "券",
    target(){ return "吉隆坡门店核销"; }, note:"积分待确认" }
];

/* MBA66 实物周边：用品牌标做砖，不编造实物照片 */
const MERCH = [
  { id:"tee", t:"MBA66 T恤",   sub:"黑金印花 · M / L / XL", cost:1200 },
  { id:"cap", t:"MBA66 帽子",  sub:"金标刺绣鸭舌帽",         cost:800  },
  { id:"cup", t:"MBA66 水杯",  sub:"保温 500ml",             cost:600  },
  { id:"bag", t:"MBA66 挎包",  sub:"限量联名款",             cost:1500 }
];
const RW_CATS = [
  { k:"merch", t:"周边" },
  { k:"girl",  t:"女友奖励" },
  { k:"drama", t:"剧集奖励" },
  { k:"vip",   t:"会员福利" }
];
const RW_IN = { girl:["album", "tier", "vid", "gift"], drama:["ep"] };
let rwCat = "merch";

/* 周边核销码：和福利码一样存进兑换记录 */
function redeemMerch(m, fromEl){
  let code = "";
  buy({ cost:m.cost, title:m.t, sub:"MBA66 周边", fromEl, before:liveRedeem("merch:" + m.id, m.cost, c => code = c),
    cond:["兑换后生成核销码，存入「兑换记录」", "凭核销码到 MBA66 门店领取实物"],
    done(){
      code = code || newCode();
      S.vouchers = S.vouchers || [];
      S.vouchers.unshift({ id:"merch:" + m.id, name:m.t, code, t:Date.now(), used:false });
      if(S.vouchers.length > 30) S.vouchers.length = 30;
      (S.owned.merch = S.owned.merch || []).push(m.id);
    },
    then(){ setTimeout(() => voucherDone({ title:m.t, sub:"到 MBA66 门店核销", icon:"crown" }, code), 340); } });
}

ROUTES.rewards = { view(){
  const vs = S.vouchers || [];
  const cat = RW_CATS.some(c => c.k === rwCat) ? rwCat : "merch";
  const list = cat === "merch" || cat === "vip" ? [] : CATALOG.filter(c => (RW_IN[cat] || []).includes(c.id));
  return {
    tab:"rewards",
    bar:`<div class="row-m"><div class="bar-t">积分奖励</div></div>${ptLink()}`,
    html:`
    ${(() => { const M = memberLv(); return `
    <a class="vipc" href="#points" data-od-id="rewards-balance">
      <span class="vipc-sheen"></span>
      <span class="vipc-top"><img src="assets/logo/logo-hg.png" alt="MBA66" onerror="logoFail(this,18)">
        <em>${esc(M.t)}<small>${esc(M.en.toUpperCase())}</small></em></span>
      <span class="vipc-mid"><small>可用娱乐积分</small><b data-pts>${S.pts}</b></span>
      <span class="vipc-bot">
        <span class="vipc-prog"><i><u style="width:${Math.round(M.pct * 100)}%"></u></i>
          <small>${M.next ? `再获得 ${M.need} 积分升级${esc(M.next.t)}` : "已是最高等级"}</small></span>
        <span class="vipc-link">积分记录${ico("i-next")}</span>
      </span>
      <span class="vipc-no">MBA66 ···· 0066</span>
    </a>`; })()}

    <section class="mx" data-od-id="rewards-merch-hero">
      <div class="h-sec"><h2>MBA66 官方周边</h2><span class="mx-note">积分兑换 · 门店核销</span></div>
      ${(() => { const f = MERCH.find(m => m.id === "bag"), own = (S.owned.merch || []).includes(f.id); return `
      <button class="mx-feat" data-merch="${f.id}" data-od-id="merch-${f.id}">
        <span class="mx-img"><img src="assets/img/merch-${f.id}.webp" alt="${esc(f.t)}" loading="lazy"></span>
        <span class="mx-ft"><em class="mx-tag">限量联名</em><b>${esc(f.t)}</b><small>${esc(f.sub)}</small>
          <span class="mx-price">${i3("coin", 18)}${f.cost}<small>积分</small></span>
          <span class="mx-btn ${own ? "own" : ""}">${own ? "已兑换" : "立即兑换"}</span></span>
      </button>`; })()}
      <div class="mx-grid">
        ${MERCH.filter(m => m.id !== "bag").map(m => { const own = (S.owned.merch || []).includes(m.id); return `
        <button class="mx-it" data-merch="${m.id}" data-od-id="merch-${m.id}">
          <span class="mx-img"><img src="assets/img/merch-${m.id}.webp" alt="${esc(m.t)}" loading="lazy"></span>
          <b>${esc(m.t.replace("MBA66 ", ""))}</b>
          <span class="mx-price">${i3("coin", 14)}${m.cost}</span>
          <span class="mx-btn sm ${own ? "own" : ""}">${own ? "已兑换" : "兑换"}</span>
        </button>`; }).join("")}
      </div>
      <p class="mx-foot">实物以门店实际发放为准</p>
    </section>

    <div class="chiprow" data-od-id="rewards-cats">
      ${RW_CATS.map(c => `<button class="catchip ${c.k === cat ? "on" : ""}" data-cat="${c.k}">${esc(c.t)}</button>`).join("")}
    </div>

    <div id="rwBody" data-od-id="rewards-body">
      ${cat === "merch" ? `<p class="sm" style="margin-top:4px">上面的 ${MERCH.length} 件周边都可以用娱乐积分兑换，兑换后在「我的 · 兑换记录」里查看核销码。</p>`
      : cat === "vip" ? `
        <div class="vxlist">
          ${VOUCHERS.map(v => {
            const off = v.cost === null || (v.once && vs.some(x => x.id === v.id));
            return `<div class="vx vx-${v.id} ${off ? "off" : ""}" data-od-id="voucher-${v.id}">
              <div class="vx-stub"><img src="assets/icons/g/${({crown:"crown", coin:"coin", gift:"gift"})[v.icon] || "gift"}.webp" alt="" onerror="this.remove()"><em>BONUS</em></div>
              <div class="vx-body">
                <b>${esc(v.short || v.title)}</b>
                <small class="vx-en">${esc(v.en || "")}</small>
                <small class="vx-sub">${esc(v.sub)}</small>
                <div class="vx-f">
                  <span class="vx-c">${v.cost === null ? "敬请期待" : `${ico("i-coin")}${v.cost}`}</span>
                  <button class="vb" data-vc="${v.id}" ${off ? 'aria-disabled="true"' : ""}>${
                    v.cost === null ? "待开放" : (v.once && vs.some(x => x.id === v.id)) ? "已兑换" : "兑换"}</button>
                </div>
              </div>
            </div>`;
          }).join("")}
        </div>
        <p class="sm" style="margin-top:11px">兑换后生成福利码，到店或客服出示核销。</p>`
      : `<div class="g2">
          ${list.map(c => {
            const tgt = c.target(), tbd = c.cost === null;
            return `<button class="item" data-rw="${c.id}" data-od-id="reward-${c.id}">
              ${phImg(c.img(), c.initial(), c.title)}
              <span class="pill ${tbd ? "tbd" : "g"} badge">${tbd ? "积分待定" : c.cost + " 积分"}</span>
              <div class="item-b">
                <div class="lbl">${esc(c.cat)}</div>
                <div class="item-t">${esc(c.title)}</div>
                <div class="sm" style="margin-top:auto">${esc(tgt ? "本次兑换：" + tgt : c.note)}</div>
                <div class="sm" style="color:var(--faint)">${esc(c.stock)} · ${esc(c.limit)}</div>
              </div></button>`;
          }).join("")}
        </div>
        ${cat === "drama" ? `<p class="sm" style="margin-top:11px">第 1–${FREE_EPS} 集免费，第 ${FREE_EPS + 1} 集起每集 ${PRICE.ep} 积分，解锁后永久可看。</p>` : ""}`}
    </div>

    <details class="rules" data-od-id="rewards-rules">
      <summary>规则说明<small>积分怎么赚 · 亲密经验怎么涨</small></summary>
      <div class="sec-h" style="margin-top:14px"><h2 class="h2">积分规则</h2></div>
      <div class="panel" style="padding:4px 16px">
        ${[["首次注册", `+${RULES.signup}`, "仅一次"],
           ["每日打卡", `+${RULES.checkin}`, "每日一次"],
           ["亲密游戏", `最多 +${RULES.gameMax}`, "每局都计分 · 段位最高 ×2"],
           ["带来有效新观众", `+${RULES.invite}`, `每人，每日最多 ${RULES.inviteMax} 人`]].map(r =>
          `<div class="row"><div class="row-m"><div class="row-t">${r[0]}</div><div class="row-s">${r[2]}</div></div>
            <b style="color:#92CD9D;font-size:14px">${r[1]}</b></div>`).join("")}
      </div>
      <div class="sec-h" style="margin-top:22px"><h2 class="h2">亲密经验</h2><span class="sm">按角色累积</span></div>
      <div class="panel" style="padding:4px 16px">
        ${[["每日打卡", `+${XPR.checkin}`, "每日一次"],
           ["亲密游戏每局", `+${XPR.game}`, "不限局数"],
           ["首次看完一集已解锁剧集", `+${XPR.drama}`, "每集一次"],
           ["送出一份礼物", `+${XPR.gift}`, `每份 ${PRICE.gift} 积分`],
           ["完成新手引导", `+${XPR.coach}`, "仅一次"]].map(r =>
          `<div class="row"><div class="row-m"><div class="row-t">${r[0]}</div><div class="row-s">${r[2]}</div></div>
            <b style="color:var(--rose);font-size:14px">${r[1]}</b></div>`).join("")}
      </div>
      <p class="sm" style="margin-top:12px">亲密经验不可消耗、不可转让，只用于提升与该角色的关系等级。</p>
    </details>`,
    after(root){
      $$("[data-cat]", root).forEach(b => b.onclick = () => {
        const st = $("#stage"), y = st ? st.scrollTop : 0;      /* 切分类不跳回顶部 */
        rwCat = b.dataset.cat; render();
        const keep = () => { const s2 = $("#stage"); if(s2) s2.scrollTop = y; };
        keep(); requestAnimationFrame(keep); setTimeout(keep, 60);
      });
      $$("[data-merch]", root).forEach(b => b.onclick = () =>
        redeemMerch(MERCH.find(m => m.id === b.dataset.merch), b));
      $$("[data-vc]", root).forEach(b => b.onclick = () => redeemVoucher(vcOf(b.dataset.vc), b));
      $$("[data-rw]", root).forEach(b => b.onclick = () => {
        const c = CATALOG.find(x => x.id === b.dataset.rw);
        const tgt = c.target();
        if(c.cost === null){
          return sheet({
            title:c.title, sub:c.cat,
            body:`<div class="panel">${phImg(c.img(), c.initial(), c.title)}</div>
              <div class="panel" style="margin-top:12px;padding:4px 16px">
                <div class="row"><div class="row-m"><div class="row-t">所需积分</div></div><span class="pill tbd">积分待定</span></div>
                <div class="row"><div class="row-m"><div class="row-t">库存 / 有效期</div></div><span class="sm">${esc(c.stock)} · ${esc(c.expiry)}</span></div>
                <div class="row"><div class="row-m"><div class="row-t">每人限量</div></div><span class="sm">${esc(c.limit)}</span></div>
              </div>
              <p class="sm" style="margin-top:14px">该项的兑换积分尚未由客户确认，演示中不开放兑换。确认后补入即可上线。</p>`,
            foot:`<button class="btn btn-pri btn-w" aria-disabled="true">积分待确认</button>
                  <button class="btn btn-qt btn-w" onclick="closeSheet()">关闭</button>`
          });
        }
        if(c.pickWardrobe) return nav("#wardrobe");
        if(c.pick) return giftSheet();
        if(!tgt){ toast(c.note); return; }
        buy({ cost:c.cost, title:c.title, sub:tgt, fromEl:b,
          cond:["兑换后加入「已解锁内容」", "解锁内容永久可用，不重复扣分"],
          stock:c.stock.replace(/^库存\s*/, ""), limit:c.limit, expiry:c.expiry,
          done(){ c.buy(); } });
      });
    }
  };
}};

/* ============================================================
   我的
   ============================================================ */
/* ============================================================
   我的积分（brand-02 右机）
   ============================================================ */
const LEDGER_ICON = label =>
  /打卡|签到/.test(label) ? "checkin" :
  /挑战|游戏/.test(label) ? "game" :
  /短剧|剧集|集/.test(label) ? "drama" :
  /礼物|玫瑰|咖啡|蛋糕/.test(label) ? "gift" :
  /互动|引导/.test(label) ? "chat-role" : "coin";

function unlockedThumbs(){
  const out = [];
  const d = DRAMAS[0];
  (S.eps[d.id] || []).filter(x => x > 2).forEach(ep =>
    out.push({ img:d.poster, ini:d.initial, cap:`${d.title} 第${ep}集`, href:`#play/${d.id}/${ep}` }));
  S.owned.vid.forEach(id => { const x = girl(id);
    out.push({ img:outfitImg(x), ini:x.initial, cap:`${x.name} 问候短片`, href:"#videos" }); });
  GIRLS.forEach(x => ((S.owned.album || {})[x.id] || []).forEach(i =>
    out.push({ img:albumOf(x)[i].img, ini:x.initial, cap:`${x.name} · ${albumOf(x)[i].t}`, href:`#girl/${x.id}` })));
  GIRLS.forEach(x => ((S.owned.tier || {})[x.id] || []).forEach(k =>
    out.push({ img:tierImg(x, k), ini:x.initial, cap:`${x.name} · ${tierOf(k).t}`, href:"#wardrobe" })));
  GIRLS.forEach(x => shotsOf(x.id).forEach(sh =>
    out.push({ img:sh.img, ini:x.initial, cap:`${x.name} · ${sh.t}`, href:`#girl/${x.id}` })));

  S.owned.bg.filter(b => b !== "cafe").forEach(b => { const bg = BGS.find(z => z.id === b);
    out.push({ img:bg.img, ini:bg.initial, cap:`背景 · ${bg.name}`, href:"#wardrobe" }); });
  return out;
}

ROUTES.points = { view(){
  const rows = S.ledger.slice(0, 5);
  const thumbs = unlockedThumbs();
  return {
    tab:"me",
    bar:`<button class="ibtn hit" onclick="history.length>1?history.back():nav('#home')" aria-label="返回">${ico("i-back")}</button>
      <div class="row-m" style="text-align:center"><div class="bar-t">我的积分</div></div>
      <a class="ibtn hit" href="#me" aria-label="账户设置">${ico("i-user")}</a>`,
    html:`
    <div class="ptcard" data-od-id="points-card">
      ${i3("coin", 56)}
      <div class="row-m" style="position:relative;z-index:2">
        <div class="sm" style="color:rgba(255,255,255,.82)">我的积分</div>
        <div class="n gg"><span data-pts>${S.pts}</span></div>
      </div>
      <a class="tbtn" href="#rewards" style="position:relative;z-index:2;white-space:nowrap">去兑换${ico("i-next")}</a>
    </div>

    <section class="sec" data-od-id="points-ledger">
      <div class="sec-h"><h2 class="h2">积分记录</h2><a class="tbtn" href="#me">查看全部${ico("i-next")}</a></div>
      <div class="panel" style="padding:6px 16px">
        ${rows.length ? rows.map(l => `
          <div class="lgrow">
            <span class="tile">${ico(l.d > 0 ? "i-coin" : "i-gift")}</span>
            <div class="row-m"><div class="row-t">${esc(l.label)}</div>
              <div class="row-s">${fmtTime(l.t)}</div></div>
            <b class="big" style="font-size:15px;color:${l.d > 0 ? "#5BE3B0" : "var(--rose)"}">${l.d > 0 ? "+" : ""}${l.d}</b>
          </div>`).join("")
          : `<div class="lgrow"><div class="row-m sm">还没有积分记录</div></div>`}
      </div>
      <div class="panel" style="margin-top:10px;padding:6px 16px">
        ${[["每日打卡", `+${RULES.checkin}`, "checkin"], ["玩亲密游戏", `最多 +${RULES.gameMax}`, "game"],
           ["观看 AI 剧集", `第 ${FREE_EPS + 1} 集起 ${PRICE.ep}/集`, "drama"], ["送她礼物", `-${PRICE.gift} 积分`, "gift"]].map(r => `
          <div class="lgrow"><span class="tile">${ico(r[2] === "checkin" ? "i-cal" : r[2] === "game" ? "i-game" : r[2] === "drama" ? "i-film" : "i-chat")}</span>
            <div class="row-m"><div class="row-t">${r[0]}</div></div>
            <b style="font-size:13.5px;color:var(--gold-2)">${r[1]}</b></div>`).join("")}
      </div>
    </section>

    <section class="sec" data-od-id="points-unlocked">
      <div class="sec-h"><h2 class="h2">已解锁内容</h2><span class="sm">${thumbs.length} 项</span></div>
      ${thumbs.length ? `<div class="unlocked">
        ${thumbs.slice(0, 6).map(t => `<a class="uthumb" href="${t.href}">
          ${phImg(t.img, t.ini, t.cap)}<span class="tag">已解锁</span><span class="cap">${esc(t.cap)}</span></a>`).join("")}
      </div>` : `<div class="empty"><p class="sm">还没有解锁内容。打卡和心动挑战可以攒积分。</p>
        <a class="tbtn" href="#rewards" style="display:inline-block;margin-top:8px">去奖励页看看</a></div>`}
    </section>

    <a class="btn btn-gold btn-w" href="#rewards" style="margin-top:22px" data-od-id="points-cta">
      ${ico("i-gift")}去兑换奖励</a>`
  };
}};

/* ============================================================
   会员福利兑换
   ============================================================ */
const VOUCHERS = [
  { id:"welcome",  short:"新人礼", en:"WELCOME BONUS", title:"Welcome Bonus 新人礼",   sub:"首次兑换专享",        cost:300, icon:"crown", once:true },
  { id:"free",     short:"免费礼金", en:"FREE BONUS", title:"Free Bonus 免费礼金",    sub:"每周一次",            cost:500, icon:"coin" },
  { id:"comeback", short:"回归礼", en:"COMEBACK BONUS", title:"回归礼 Comeback Bonus",  sub:"7 天未登录后可领",     cost:200, icon:"gift" },
  { id:"x2",       short:"双倍积分卡", en:"DOUBLE POINTS", title:"双倍积分卡",             sub:"下一局亲密游戏积分 ×2",  cost:250, icon:"coin", act:"x2" },
  { id:"birthday", short:"生日礼", en:"BIRTHDAY GIFT", title:"生日礼",                 sub:"生日月专享 · 敬请期待", cost:null, icon:"gift" }
];
const vcOf = id => VOUCHERS.find(v => v.id === id);
const newCode = () => "MB66-" + Array.from({ length:4 },
  () => "ACDEFGHJKLMNPQRTUVWXY3456789"[(Math.random() * 28) | 0]).join("");
/* 正式模式：兑换先问后台（后台再调 MBA66 入账），用后台给的福利码；演示模式返回 null，照旧本机生成 */
const liveRedeem = (id, cost, setCode) => async () => {
  if(!(await API.live())) return null;
  const j = await API.redeem(id, cost); if(j.code) setCode(j.code); return j;
};
/* 有效果的券用掉时标记已使用 */
function useVoucher(id){
  const v = (S.vouchers || []).find(x => x.id === id && !x.used);
  if(v){ v.used = true; save(); }
}
async function copyText(t){
  try { await navigator.clipboard.writeText(t); return true; }
  catch(e){
    const ta = document.createElement("textarea");
    ta.value = t; ta.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch(e2){}
    ta.remove();
    return ok;
  }
}
function voucherDone(v, code){
  const sh = sheet({
    title:"兑换成功", sub:v.title,
    body:`<div class="panel vhit" style="text-align:center;padding:22px 16px" data-od-id="voucher-code">
        ${i3(v.icon, 46)}
        <div class="lbl" style="margin-top:12px">福利码</div>
        <div class="vcode" style="margin-top:7px;font-size:23px">${code}</div>
        <p class="sm" style="margin-top:10px">已存入「兑换记录」</p>
      </div>
      <div class="panel" style="margin-top:12px;padding:4px 16px">
        <div class="row"><div class="row-m"><div class="row-t">${esc(v.sub)}</div>
          <div class="row-s">${v.act === "x2" ? "下一局亲密游戏的积分自动 ×2" : "到店或客服出示福利码核销"}</div></div></div>
        <div class="row"><div class="row-m"><div class="row-t">当前余额</div></div>
          <b class="big" style="font-size:15px;color:var(--gold)">${S.pts}</b></div>
      </div>`,
    foot:`<button class="btn btn-pri btn-w" id="cpv">${ico("i-copy")}复制福利码</button>
          <button class="btn btn-qt btn-w" id="okv">知道了</button>`
  });
  sh.querySelector("#cpv").onclick = async () =>
    toast(await copyText(code) ? "福利码已复制" : "请长按上方福利码手动复制", "i-check");
  sh.querySelector("#okv").onclick = () => { closeSheet(); render(); };
}
function redeemVoucher(v, fromEl){
  if(v.cost === null) return toast("生日礼敬请期待", "i-gift");
  if(v.once && (S.vouchers || []).some(x => x.id === v.id))
    return toast("新人礼每个账号限兑一次", "i-crown");
  let code = "";
  buy({
    cost:v.cost, title:v.title, sub:v.sub, fromEl, before:liveRedeem(v.id, v.cost, c => code = c),
    cond:["兑换后生成福利码，存入「兑换记录」",
          v.act === "x2" ? "下一局亲密游戏积分 ×2，用后失效" : "福利码可在「兑换记录」里复制"],
    done(){
      code = code || newCode();
      S.vouchers = S.vouchers || [];
      S.vouchers.unshift({ id:v.id, code, t:Date.now(), used:false });
      if(S.vouchers.length > 30) S.vouchers.length = 30;
      if(v.act === "x2") S.dbl = 1;
    },
    then(){ setTimeout(() => voucherDone(v, code), 340); }
  });
}

/* ============================================================
   我的 · 先兑换福利，再是她们
   ============================================================ */
let meAllLog = false;
/* MBA66 会员等级：按累计积分流入算，纯展示 */
const MLEVELS = [
  { at:0,    t:"普通会员", en:"Member" },
  { at:1000, t:"白银会员", en:"Silver" },
  { at:2500, t:"黄金会员", en:"Gold" },
  { at:5000, t:"钻石会员", en:"Diamond" }
];
function memberLv(){
  const got = (S.ledger || []).filter(l => l.d > 0).reduce((a, l) => a + l.d, 0);
  let i = 0;
  for(let k = 0; k < MLEVELS.length; k++) if(got >= MLEVELS[k].at) i = k;
  const nxt = MLEVELS[i + 1];
  return { ...MLEVELS[i], got, next:nxt, need: nxt ? nxt.at - got : 0,
    pct: nxt ? Math.min(1, (got - MLEVELS[i].at) / (nxt.at - MLEVELS[i].at)) : 1 };
}
const vName = x => (vcOf(x.id) || {}).title || x.name || "福利";
/* 段位最高的那个游戏，用来在女友行上显示玩家实力 */
const bestGameId = () => LIVE.reduce((best, gm) =>
  gTier(gm.id).i > gTier(best).i ? gm.id : best, LIVE[0].id);


/* ---------- 玩法指南：给玩家看，怎么赚积分、怎么宠她、怎么花积分 ---------- */
ROUTES.guide = { view(){
  const g = girl();
  const row = (n, icon, t, desc, nums, cta, act) => `
    <div class="gde-c" data-od-id="guide-${n}">
      <span class="gde-n">${n}</span>
      <span class="gde-i">${ico(icon)}</span>
      <div class="gde-m"><b>${t}</b><p>${desc}</p>
        ${nums.length ? `<div class="gde-k">${nums.map(x => `<em>${x}</em>`).join("")}</div>` : ""}</div>
      <button class="gde-go" data-go="${act}">${cta}</button>
    </div>`;
  const sec = (k, t, sub) => `<div class="gde-sh"><span class="gde-tag ${k}">${t}</span><small>${sub}</small></div>`;
  return {
    tab:"me",
    bar:`<button class="ibtn hit" onclick="history.length>1?history.back():nav('#home')" aria-label="返回">${ico("i-back")}</button>
      <div class="row-m" style="text-align:center"><div class="bar-t">玩法指南</div></div><span style="width:40px"></span>`,
    html:`
    <section class="gde-hero" data-od-id="guide-hero">
      ${phImg(outfitImg(g), g.initial, g.name, "", "50% 16%")}${liveVid(g, "50% 14%", true)}
      <span class="gde-shade"></span>
      <div class="gde-ht"><em>新手必看</em><h1>3 分钟看懂<br>怎么玩</h1><p>赚积分 · 宠女友 · 换周边</p>
        <span class="gde-gift">${ico("i-coin")}注册即送 <b>${RULES.signup}</b> 积分</span></div>
    </section>

    <div class="gde-flow" data-od-id="guide-flow">
      <span><i>${ico("i-coin")}</i><b>赚积分</b><small>打卡 · 游戏 · 邀请</small></span><u>›</u>
      <span><i>${ico("i-heart")}</i><b>宠她</b><small>送礼 · 换装 · 升级</small></span><u>›</u>
      <span><i>${ico("i-gift")}</i><b>换奖励</b><small>剧集 · 周边 · 会员</small></span>
    </div>

    ${sec("earn", "① 赚积分", "每天都能拿")}
    ${row(1, "i-cal", "每日打卡", `每天点一次「打卡」，连续打满 7 天送大礼。`, [`+${RULES.checkin} 积分 / 天`, `+${XPR.checkin} 亲密`, "第 7 天大礼"], "去打卡", "check")}
    ${row(2, "i-game", "亲密游戏", `${LIVE.length} 个小游戏：${LIVE.map(x => x.name).join("、")}。赢了她换装、解锁写真，玩得越多段位越高，积分倍率越高。`,
        [`每局最多 +${RULES.gameMax}`, GTIERS.map(t => `${t.t} ×${t.mul}`).join(" · ")], "去玩", "#games")}
    ${row(3, "i-share", "炫耀她 · 邀请好友", `把女友海报分享到朋友圈或群组，好友用你的邀请码注册，你和好友都有奖励。`,
        [`你 +${RULES.invite} / 人`, `最多 ${RULES.inviteMax} 人`, `好友送 ${RULES.signup}`], "去炫耀", "show")}
    ${row(4, "i-film", "分享剧集", `看剧时点右上角「分享」，好友打开观看你就有积分。`, [`+${RULES.invite} 积分 / 人`], "去看剧", "#drama")}

    ${sec("love", "② 宠她 · 涨亲密度", "亲密度只会涨，不会掉")}
    ${row(5, "i-heart", "选一位女友", `${GIRLS.map(x => x.name).join("、")}，随时可以换人陪你，每位的造型和性格都不一样。`, [], "去选她", "#girls")}
    ${row(6, "i-rose", "和她互动", `首页下方：「送礼」花 ${PRICE.gift} 积分涨亲密；「撩她」免费，她会害羞回应；「比基尼」直接看她换装。`,
        [`送礼 ${PRICE.gift} 积分`, `+${XPR.gift} 亲密`, "撩她免费"], "去互动", "#home")}
    <div class="gde-lv" data-od-id="guide-levels">
      <b>亲密度等级</b>
      ${LEVELS.map(l => `<div><em>Lv.${l.lv} ${esc(l.name)}</em><span>${l.at} 亲密</span><small>${esc(l.unlock)}</small></div>`).join("")}
    </div>
    ${row(7, "i-shirt", "给她换装", `衣柜里用积分解锁新造型，换上后首页、详情页、游戏里的她都会跟着换。`, ["100 – 500 积分 / 套", "永久可切换"], "去衣柜", "#wardrobe")}
    ${row(8, "i-play", "私密视频", `亲密度升到对应等级就会解锁，等不及也可以直接用积分解锁。`, ["Lv.2 起解锁", "或用积分解锁"], "去看看", `#girl/${g.id}`)}

    ${sec("spend", "③ 花积分", "积分可以换这些")}
    ${row(9, "i-film", "AI 剧集", `每部剧前 ${FREE_EPS} 集免费，第 ${FREE_EPS + 1} 集起用积分解锁，看过的随时回看。`, [`前 ${FREE_EPS} 集免费`, `${PRICE.ep} 积分 / 集`], "去看剧", "#drama")}
    ${row(10, "i-gift", "MBA66 周边", `T 恤、帽子、水杯、挎包，用积分兑换后到 MBA66 门店出示核销码领取。`, ["600 – 1500 积分", "门店核销"], "去兑换", "#rewards")}
    ${row(11, "i-crown", "会员等级", `按累计获得的积分升级，等级越高福利越多。`, MLEVELS.slice(1).map(m => `${m.t} ${m.at}`), "看我的", "#me")}

    <section class="gde-faq" data-od-id="guide-faq">
      <b>常见问题</b>
      <details><summary>积分用完了怎么办？</summary><p>每天打卡、玩亲密游戏、邀请好友都能再赚；也可以在 MBA66 充值获得更多积分。</p></details>
      <details><summary>亲密度会减少吗？</summary><p>不会。亲密度只累积、不消耗、不折现，送礼和游戏只会让它越来越高。</p></details>
      <details><summary>换了女友，之前的进度还在吗？</summary><p>在。每位女友的亲密度、衣服和私密视频都分开保存，随时换回来继续。</p></details>
      <details><summary>她们是真人吗？</summary><p>不是，都是 AI 角色，形象仅作演示用途。</p></details>
    </section>

    <button class="gde-start" data-go="#home">${ico("i-heart")}开始陪她</button>`,
    after(root){
      $$("[data-go]", root).forEach(b => b.onclick = () => {
        const k = b.dataset.go;
        if(k === "show") return showOff(S.girl);
        if(k === "check"){ nav("#home"); setTimeout(() => { const c = document.querySelector('[data-stg="check"]'); if(c) c.click(); }, 450); return; }
        nav(k);
      });
    }
  };
} };


/* ============================================================
   圣诞祝福视频：3 步（选她 → 写祝福 → 生成分享），中 / 英 / 双语
   生成 = 用 canvas 把她的圣诞视频 + 飘雪 + 逐句出现的祝福合成，可直接保存成视频文件
   ============================================================ */
const XMAS_MSG = {
  zh:["圣诞快乐！愿你今年所有的愿望都实现～", "今晚的雪是为你下的，圣诞快乐，记得想我哦！", "新的一年，好运和我都会陪着你。圣诞快乐！"],
  en:["Merry Christmas! May all your wishes come true this year~", "This snow is falling just for you. Merry Christmas, think of me tonight!", "Wishing you a cozy Christmas full of love and luck!"]
};
XMAS_MSG.zh.forEach(m => I18N_SKIP.add(m));     // 用户选的中文祝福语：界面换语言也保持原文
const xmVid = g => `assets/video/xmas-${g.id}.mp4`, xmImg = g => `assets/img/xmas-${g.id}.webp`;
let XS = null;
// 用演示照片预先生成好的 AI 合拍（无字卡）：他说选的祝福，她挽着他补一句 Merry Christmas
// shortcut: 自己写的祝福没有对应视频，用第 1 句的视频（字卡照样显示自己写的）；接真人生成时再按原文生成
const xmTpl = (g, cfg) => `assets/video/xmas-ai-${g.id}-${cfg.lang === "en" ? "en" : "zh"}-${cfg.custom ? 0 : cfg.msg || 0}.mp4`;
function xmCard(v, cfg){                                   // 在视频上盖一层祝福字卡（包一层，字卡贴着视频）
  const w = document.createElement("div"); w.className = "xm-vw"; v.before(w); w.appendChild(v);
  xmOverlay(cfg).then(src => { const im = new Image(); im.className = "xm-ov"; im.alt = ""; im.src = src; w.insertBefore(im, v.nextSibling); });
  const u = document.createElement("button"); u.className = "unmute"; u.innerHTML = `${ico("i-mute")}点击听祝福`;
  u.onclick = () => { v.muted = false; v.play().catch(() => {}); u.remove(); };
  (w.closest(".xm-stage") || w).after(u);                  // 放在视频下面，不挡字卡（圣诞页的视频框会裁掉框外的东西）
}
const XM_DEMO = "assets/img/xmas-demo-me.jpg";              // 演示用的「你的照片」，点一下就拿它去生成
const SWAP_COST = 100;                                      // AI 换脸每次扣的积分（成本约 RM0.9，1 分 ≈ RM0.01）
function xmShrink(file){                                    // 手机照片缩到长边 1280 的 JPG 再上传，省流量
  return new Promise((ok, no) => {
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const k = Math.min(1, 1280 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas");
      c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL("image/jpeg", .9)); };
    im.onerror = () => { URL.revokeObjectURL(u); no(new Error("读不了这张照片")); };
    im.src = u;
  });
}
const b64e = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64d = t => { try { return JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g, "+").replace(/_/g, "/"))))); } catch(e){ return null; } };
function xmLines(cfg){
  const zh = cfg.custom || XMAS_MSG.zh[cfg.msg], en = XMAS_MSG.en[cfg.msg];
  return cfg.custom ? [cfg.custom] : cfg.lang === "zh" ? [zh] : cfg.lang === "en" ? [en] : [zh, en];   // 自己写的只有一句，不配默认英文
}
/* 在 canvas 上播放祝福；record=true 时录成视频文件 */
function xmPlayer(cv, cfg){
  const g = girl(cfg.g), ctx = cv.getContext("2d"), W = cv.width, H = cv.height;
  const v = document.createElement("video");
  v.src = xmVid(g); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.crossOrigin = "anonymous";
  const poster = new Image(); poster.src = xmImg(g);
  const logo = new Image(); logo.src = "assets/logo/logo-hg.png";
  const me = new Image(); if(cfg.me) me.src = cfg.me;     // 用户照片只在本机合成，不进分享链接
  const flakes = Array.from({ length:70 }, () => ({ x:Math.random() * W, y:Math.random() * H, r:1.5 + Math.random() * 3.5, s:.6 + Math.random() * 1.6, d:Math.random() * 6 }));
  const lines = xmLines(cfg), en = cfg.lang === "en";
  let t0 = performance.now(), raf = 0, alive = true;
  const fade = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  function wrap(text, maxW, font){
    ctx.font = font; const out = []; let cur = "";
    const parts = /[一-鿿]/.test(text) ? [...text] : text.split(/(\s+)/);
    for(const p of parts){ const t = cur + p; if(ctx.measureText(t).width > maxW && cur.trim()){ out.push(cur.trim()); cur = p.trimStart(); } else cur = t; }
    if(cur.trim()) out.push(cur.trim()); return out;
  }
  function cover(img, iw, ih){
    const k = Math.max(W / iw, H / ih), w = iw * k, h = ih * k;
    ctx.drawImage(img, 0, (H - h) * .25, w, h);           // 贴左边画 → 她站到画面右侧，给拍立得让位
  }
  function polaroid(t){
    const a = fade(t, .4, 1.1); if(!a) return;
    const pw = W * .44, ph = pw * 1.2, x = W * .05, y = H * .25, pad = pw * .06, side = pw - pad * 2;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x + pw / 2, y + ph / 2); ctx.rotate(-.07); ctx.scale(.9 + .1 * a, .9 + .1 * a);
    ctx.translate(-pw / 2, -ph / 2);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 24; ctx.fillStyle = "#FFFDF7"; ctx.fillRect(0, 0, pw, ph); ctx.shadowBlur = 0;
    if(me.complete && me.naturalWidth){
      const k = Math.max(side / me.naturalWidth, side / me.naturalHeight), w = me.naturalWidth * k, h = me.naturalHeight * k;
      ctx.save(); ctx.beginPath(); ctx.rect(pad, pad, side, side); ctx.clip();
      ctx.drawImage(me, pad + (side - w) / 2, pad + (side - h) * .3, w, h); ctx.restore();
    } else {
      const gr = ctx.createLinearGradient(0, pad, 0, pad + side); gr.addColorStop(0, "#7A1020"); gr.addColorStop(1, "#2A0710");
      ctx.fillStyle = gr; ctx.fillRect(pad, pad, side, side);
      ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.textAlign = "center"; ctx.font = `800 ${side * .42}px "PingFang SC", sans-serif`;
      ctx.fillText((cfg.from || "你").slice(0, 1).toUpperCase(), pad + side / 2, pad + side * .64);
    }
    // 圣诞帽
    const hx = pad + side * .78, hy = pad + side * .04;
    ctx.fillStyle = "#D7192F"; ctx.beginPath(); ctx.moveTo(hx - side * .2, hy + side * .06); ctx.quadraticCurveTo(hx + side * .05, hy - side * .32, hx + side * .26, hy - side * .12);
    ctx.lineTo(hx + side * .2, hy + side * .06); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#FFFFFF"; ctx.fillRect(hx - side * .23, hy + side * .02, side * .46, side * .08);
    ctx.beginPath(); ctx.arc(hx + side * .27, hy - side * .12, side * .055, 0, 7); ctx.fill();
    // 名字
    ctx.fillStyle = "#3A1418"; ctx.textAlign = "center"; ctx.font = `700 ${pw * .085}px "PingFang SC", sans-serif`;
    ctx.fillText(`${cfg.from || (en ? "Me" : "我")} ♥ ${en ? (g.en || g.name) : g.name}`, pw / 2, pad + side + (ph - pad - side) * .62);
    ctx.restore();
  }
  function draw(){
    if(!alive) return;
    const t = ((performance.now() - t0) / 1000) % 7;
    if(v.readyState >= 2) cover(v, v.videoWidth, v.videoHeight);
    else if(poster.complete && poster.naturalWidth) cover(poster, poster.naturalWidth, poster.naturalHeight);
    else { ctx.fillStyle = "#200808"; ctx.fillRect(0, 0, W, H); }
    let gr = ctx.createLinearGradient(0, 0, 0, H * .32); gr.addColorStop(0, "rgba(40,0,0,.75)"); gr.addColorStop(1, "rgba(40,0,0,0)");
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H * .32);
    gr = ctx.createLinearGradient(0, H * .5, 0, H); gr.addColorStop(0, "rgba(10,4,4,0)"); gr.addColorStop(1, "rgba(10,4,4,.92)");
    ctx.fillStyle = gr; ctx.fillRect(0, H * .5, W, H * .5);
    // 飘雪
    ctx.fillStyle = "rgba(255,255,255,.85)";
    for(const f of flakes){ f.y += f.s; f.x += Math.sin((f.y + f.d * 50) / 40) * .6; if(f.y > H){ f.y = -5; f.x = Math.random() * W; }
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill(); }
    polaroid(t);
    // 标题
    ctx.textAlign = "center"; ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 12;
    ctx.globalAlpha = fade(t, .2, .9);
    ctx.fillStyle = "#FFE7A6"; ctx.font = `italic 800 ${W * .095}px Georgia, "Times New Roman", serif`;
    ctx.fillText("Merry Christmas", W / 2, H * .105);
    if(!en){ ctx.fillStyle = "#FFFFFF"; ctx.font = `900 ${W * .06}px "PingFang SC", "Noto Sans SC", sans-serif`; ctx.fillText("圣 诞 快 乐", W / 2, H * .165); }
    // 致谁
    ctx.globalAlpha = fade(t, .9, 1.4); ctx.textAlign = "left";
    ctx.fillStyle = "#FFD43B"; ctx.font = `800 ${W * .05}px "PingFang SC", sans-serif`;
    ctx.fillText(en ? `To ${cfg.to || "you"},` : `致 ${cfg.to || "你"}：`, W * .08, H * .70);
    // 祝福（逐字出现）
    let y = H * .70 + W * .085, start = 1.4;
    for(const ln of lines){
      const isZh = /[一-鿿]/.test(ln), size = W * (isZh ? .052 : .044);
      const font = `${isZh ? 700 : 600} ${size}px "PingFang SC", "Helvetica Neue", sans-serif`;
      const shown = Math.floor(Math.max(0, t - start) * (isZh ? 14 : 26));
      let left = shown;
      ctx.globalAlpha = 1; ctx.fillStyle = isZh ? "#FFFFFF" : "rgba(255,240,220,.9)";
      for(const row of wrap(ln, W * .84, font)){
        ctx.font = font; ctx.fillText(row.slice(0, Math.max(0, left)), W * .08, y); left -= row.length; y += size * 1.45;
      }
      start += ln.length / (isZh ? 14 : 26) + .3; y += size * .3;
    }
    // 署名 + logo
    ctx.globalAlpha = fade(t, start + .2, start + .8); ctx.textAlign = "right";
    ctx.fillStyle = "#FFE7A6"; ctx.font = `700 ${W * .042}px "PingFang SC", sans-serif`;
    ctx.fillText(`— ${cfg.from || (en ? "Me" : "我")} & ${g.en || g.name}`, W * .92, Math.min(y + W * .04, H * .93));
    ctx.globalAlpha = .9; ctx.shadowBlur = 0;
    if(logo.complete && logo.naturalWidth){ const lw = W * .26, lh = lw * logo.naturalHeight / logo.naturalWidth; ctx.drawImage(logo, W * .08, H * .955 - lh, lw, lh); }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(draw);
  }
  v.play().catch(() => {}); draw();
  return {
    stop(){ alive = false; cancelAnimationFrame(raf); v.pause(); v.removeAttribute("src"); v.load(); },
    restart(){ t0 = performance.now(); try { v.currentTime = 0; } catch(e){} },
    async record(sec = 7){
      if(!cv.captureStream || !window.MediaRecorder) throw new Error("不支持");
      const types = ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm"];
      const mime = types.find(m => MediaRecorder.isTypeSupported(m)) || "";
      const rec = new MediaRecorder(cv.captureStream(30), mime ? { mimeType:mime, videoBitsPerSecond:5e6 } : undefined);
      const chunks = []; rec.ondataavailable = e => e.data.size && chunks.push(e.data);
      this.restart(); rec.start();
      await new Promise(r => setTimeout(r, sec * 1000)); rec.stop();
      await new Promise(r => rec.onstop = r);
      return new Blob(chunks, { type:(mime || "video/webm").split(";")[0] });
    }
  };
}
let xmP = null;
async function xmApi(){                     /* AI 后台在线就返回地址，不在线返回 null → 用快速版 */
  try {
    const j = await (await fetch(`ai.json?t=${Date.now()}`, { cache:"no-store" })).json();
    const c = new AbortController(); setTimeout(() => c.abort(), 4000);
    const h = await fetch(`${j.api}/api/health`, { signal:c.signal });
    return h.ok ? { ...(await h.json()), api:j.api } : null;
  } catch(e){ return null; }
}
/* AI 视频上要盖的祝福字卡：透明底，上面标题、下面祝福 + 署名 + logo */
function xmOverlay(cfg){
  const g = girl(cfg.g), W = 720, H = 1280, c = document.createElement("canvas"); c.width = W; c.height = H;
  const ctx = c.getContext("2d"), en = cfg.lang === "en", lines = xmLines(cfg);
  let gr = ctx.createLinearGradient(0, 0, 0, H * .24); gr.addColorStop(0, "rgba(40,0,0,.72)"); gr.addColorStop(1, "rgba(40,0,0,0)");
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H * .24);
  gr = ctx.createLinearGradient(0, H * .6, 0, H); gr.addColorStop(0, "rgba(10,4,4,0)"); gr.addColorStop(1, "rgba(10,4,4,.9)");
  ctx.fillStyle = gr; ctx.fillRect(0, H * .6, W, H * .4);
  ctx.textAlign = "center"; ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 12;
  ctx.fillStyle = "#FFE7A6"; ctx.font = `italic 800 ${W * .095}px Georgia, "Times New Roman", serif`; ctx.fillText("Merry Christmas", W / 2, H * .085);
  if(!en){ ctx.fillStyle = "#FFFFFF"; ctx.font = `900 ${W * .055}px "PingFang SC", "Noto Sans SC", sans-serif`; ctx.fillText("圣 诞 快 乐", W / 2, H * .14); }
  ctx.textAlign = "left"; ctx.fillStyle = "#FFD43B"; ctx.font = `800 ${W * .048}px "PingFang SC", sans-serif`;
  let y = H * .755; ctx.fillText(en ? `To ${cfg.to || "you"},` : `致 ${cfg.to || "你"}：`, W * .08, y); y += W * .075;
  for(const ln of lines){
    const zh = /[一-鿿]/.test(ln), size = W * (zh ? .046 : .04);
    ctx.font = `${zh ? 700 : 600} ${size}px "PingFang SC", "Helvetica Neue", sans-serif`; ctx.fillStyle = zh ? "#FFFFFF" : "rgba(255,240,220,.92)";
    let cur = ""; const rows = [];
    for(const ch of (zh ? [...ln] : ln.split(/(\s+)/))){ if(ctx.measureText(cur + ch).width > W * .84 && cur.trim()){ rows.push(cur.trim()); cur = ch.trimStart(); } else cur += ch; }
    if(cur.trim()) rows.push(cur.trim());
    for(const r of rows){ ctx.fillText(r, W * .08, y); y += size * 1.42; }
    y += size * .25;
  }
  ctx.textAlign = "right"; ctx.fillStyle = "#FFE7A6"; ctx.font = `700 ${W * .04}px "PingFang SC", sans-serif`;
  ctx.fillText(`— ${cfg.from || (en ? "Me" : "我")} & ${en ? (g.en || g.name) : g.name}`, W * .92, Math.min(y + W * .02, H * .93));
  return new Promise(res => {
    const logo = new Image();
    logo.onload = () => { ctx.shadowBlur = 0; ctx.globalAlpha = .9; const lw = W * .24, lh = lw * logo.naturalHeight / logo.naturalWidth;
      ctx.drawImage(logo, W * .08, H * .965 - lh, lw, lh); res(c.toDataURL("image/png")); };
    logo.onerror = () => res(c.toDataURL("image/png"));
    logo.src = "assets/logo/logo-hg.png";
  });
}
ROUTES.xmas = { view(){
  XS = XS || { step:1, g:S.girl, to:"", from:S.nick || "", lang:UI_LANG === "zh" ? "both" : "en", msg:0, custom:"" };
  const steps = ["选她", "写祝福", "生成分享"];
  const head = `<div class="xm-steps">${steps.map((t, i) => `<span class="${i + 1 === XS.step ? "on" : i + 1 < XS.step ? "ok" : ""}"><i>${i + 1}</i>${t}</span>`).join("<u></u>")}</div>`;
  let body = "";
  if(XS.step === 1) body = `
    <p class="xm-tip">选一位女友，再放上你的照片，她会陪你一起出镜，给朋友送圣诞祝福</p>
    <div class="xm-girls">${GIRLS.map(x => `<button class="xm-g ${x.id === XS.g ? "on" : ""}" data-xg="${x.id}">
      ${phImg(xmImg(x), x.initial, x.name, "", "50% 18%")}<b>${esc(x.name)}</b>${x.id === XS.g ? `<i>${ico("i-heart")}</i>` : ""}</button>`).join("")}</div>
    <label class="xm-me xm-own ${XS.own ? "on" : ""}" data-od-id="xmas-upload"><span class="xm-up">${XS.own ? `<img src="${XS.me}" alt="你的照片">` : ico("i-user")}</span>
      <span class="row-m"><b>${XS.own ? "已放上你的照片" : "上传你的照片 · AI 换脸"}</b><small>正脸、清楚、照片里只有你一个人 · 每次 ${SWAP_COST} 积分</small></span>
      <span class="tbtn">${XS.own ? "换一张" : "上传"}</span><input type="file" accept="image/*" id="xmFile" hidden></label>
    <button class="xm-me" id="xmDemo" data-od-id="xmas-me"><span class="xm-up"><img src="${XM_DEMO}" alt="演示照片"></span>
      <span class="row-m"><b>用这张照片 · 一键制作</b><small>演示版直接用这张照片，马上看到你们俩一起出镜的圣诞视频</small></span>
      <span class="tbtn">制作</span></button>
    <button class="btn btn-pri btn-w" id="xmNext">下一步 · 写祝福</button>`;
  if(XS.step === 2){
    const pick = XS.lang === "en" ? XMAS_MSG.en : XMAS_MSG.zh;
    body = `
    <label class="xm-f"><span>送给谁</span><input id="xmTo" maxlength="16" placeholder="朋友的名字" value="${esc(XS.to)}"></label>
    <label class="xm-f"><span>你的名字</span><input id="xmFrom" maxlength="16" placeholder="署名" value="${esc(XS.from)}"></label>
    <div class="xm-f"><span>语言</span><div class="xm-seg">${[["zh","中文"],["en","English"],["both","中英双语"]].map(([k, t]) => `<button data-xl="${k}" class="${XS.lang === k ? "on" : ""}">${t}</button>`).join("")}</div></div>
    <div class="xm-f"><span>选一句祝福</span>${pick.map((m, i) => `<button class="xm-m ${XS.msg === i && !XS.custom ? "on" : ""}" data-xm="${i}">${esc(m)}${XS.lang === "both" ? `<small>${esc(XMAS_MSG.en[i])}</small>` : ""}</button>`).join("")}
      <textarea id="xmCustom" maxlength="60" placeholder="或者自己写一句（最多 60 字）">${esc(XS.custom)}</textarea></div>
    <div class="xm-btns"><button class="btn btn-gh" id="xmBack">上一步</button><button class="btn btn-pri" id="xmGo">${ico("i-sparkle")}生成祝福视频</button></div>`;
  }
  if(XS.step === 3) body = `
    <div class="xm-stage"><canvas id="xmC" width="720" height="1280"></canvas>
      <div class="xm-gen ${XS.me ? "done" : ""}" id="xmGen"><b id="xmGenT">正在为你生成圣诞祝福…</b><small id="xmGenS"></small><i><u id="xmBar"></u></i></div></div>
    <div class="shrow sho-row xm-share">
      <button class="shbtn" data-xs="wa"><i class="so-wa">${ico("i-chat")}</i>WhatsApp</button>
      <button class="shbtn" data-xs="tg"><i class="so-tg">${ico("i-send")}</i>Telegram</button>
      <button class="shbtn" data-xs="fb"><i class="so-fb">f</i>Facebook</button>
      <button class="shbtn" data-xs="cp"><i class="so-cp">${ico("i-copy")}</i>复制链接</button>
    </div>
    <button class="btn btn-gold btn-w" id="xmSave">${ico("i-up")}保存视频到手机</button>
    <div class="xm-btns" style="margin-top:9px"><button class="btn btn-gh" id="xmEdit">改一下祝福</button><button class="btn btn-gh" id="xmNew">换一位女友</button></div>
    <p class="sm" style="margin-top:10px;text-align:center;color:var(--tx2)">朋友打开链接就能看到这段祝福 · 每天分享首次 +${RULES.invite} 积分</p>`;
  return {
    tab:"home",
    bar:barBack("圣诞祝福视频", "", `<div style="margin-left:auto">${ptLink()}</div>`),
    html:`<section class="xm" data-od-id="xmas">${head}${body}</section>`,
    after(root){
      const go = st => { if(st < 3) XS.ai = null; XS.step = st; render(); };
      $$("[data-xg]", root).forEach(b => b.onclick = () => { XS.g = b.dataset.xg; render(); });
      const nx = $("#xmNext", root); if(nx) nx.onclick = () => go(2);
      const demoMe = async () => {                  // 演示：不用选照片，一律拿演示照片去 AI 生成
        if(XS.me) return true;
        try {
          const blob = await (await fetch(XM_DEMO)).blob();
          XS.me = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob); });
          return true;
        } catch(e){ toast("照片没载入，再点一次", "i-user"); return false; }
      };
      const dm = $("#xmDemo", root); if(dm) dm.onclick = async () => { if(XS.own){ XS.own = false; XS.me = null; } if(await demoMe()){ XS.to = XS.to || "朋友"; go(3); } };
      const fi = $("#xmFile", root); if(fi) fi.onchange = async () => {
        const f = fi.files && fi.files[0]; if(!f) return;
        try { XS.me = await xmShrink(f); XS.own = true; XS.ai = null; render(); toast("照片放好了，下一步写祝福", "i-user"); }
        catch(e){ toast("这张照片读不了，换一张试试", "i-user"); }
      };
      const keep = () => { const t = $("#xmTo", root), f = $("#xmFrom", root), c = $("#xmCustom", root);
        if(t) XS.to = t.value.trim(); if(f) XS.from = f.value.trim(); if(c) XS.custom = c.value.trim(); };
      $$("[data-xl]", root).forEach(b => b.onclick = () => { keep(); XS.lang = b.dataset.xl; render(); });
      $$("[data-xm]", root).forEach(b => b.onclick = () => { keep(); XS.msg = +b.dataset.xm; XS.custom = ""; render(); });
      const bk = $("#xmBack", root); if(bk) bk.onclick = () => { keep(); go(1); };
      const gn = $("#xmGo", root); if(gn) gn.onclick = async () => {
        keep(); if(!XS.to){ toast("先填上朋友的名字", "i-heart"); $("#xmTo", root).focus(); return; }
        if(!await demoMe()) return;
        go(3);
      };
      if(XS.step === 3){
        const cv = $("#xmC", root), bar = $("#xmBar", root), gen = $("#xmGen", root);
        const quick = () => { let pct = 0; const tk = setInterval(() => { pct += 7; bar.style.width = Math.min(100, pct) + "%";
          if(pct >= 100){ clearInterval(tk); gen.classList.add("done"); xmP = xmPlayer(cv, XS); toast("圣诞祝福生成好了！", "i-sparkle"); } }, 90); };
        const showAi = () => {                     // 换成 AI 视频（带声音）
          const v = document.createElement("video"); Object.assign(v, { src:XS.ai.blobUrl, loop:true, muted:true, autoplay:true, playsInline:true, controls:!XS.ai.tpl });
          v.className = "xm-aiv"; v.setAttribute("playsinline", ""); cv.replaceWith(v); gen.classList.add("done"); v.play().catch(() => {});
          if(XS.ai.tpl) return xmCard(v, XS);
          const u = document.createElement("button"); u.className = "unmute"; u.innerHTML = `${ico("i-mute")}点击听祝福`;
          u.onclick = () => { v.muted = false; v.play().catch(() => {}); u.remove(); }; (v.closest(".xm-stage") || v).after(u);   // 放视频下面，不挡烧进视频的字卡
        };
        const aiGen = async () => {
          const h = await xmApi(); if(!h || !(h.left > 0)) return false; const api = h.api;
          const T = $("#xmGenT", root), S2 = $("#xmGenS", root), t0 = Date.now(), cfg = { ...XS };
          T.textContent = "AI 正在生成你们俩的圣诞视频…";
          const line = XS.custom || (XS.lang === "en" ? XMAS_MSG.en : XMAS_MSG.zh)[XS.msg];
          const r = await (await fetch(`${api}/api/xmas`, { method:"POST", headers:{ "Content-Type":"application/json" },
            body:JSON.stringify({ me:XS.me, girl:XS.g, lang:XS.lang, to:XS.to, line, overlay:await xmOverlay(cfg) }) })).json();
          if(!r.id) throw new Error(r.error || "提交失败");
          const tips = ["把你和她放进同一个画面", "布置圣诞树和雪景", "你说祝福、她补一句 Merry Christmas", "盖上祝福字卡"];
          while(true){
            await new Promise(res => setTimeout(res, 4000));
            const sec = Math.round((Date.now() - t0) / 1000);
            bar.style.width = Math.min(95, sec / 1.6) + "%"; S2.textContent = `${tips[Math.min(tips.length - 1, Math.floor(sec / 40))]} · 已用 ${sec} 秒，一般 1–3 分钟`;
            const j = await (await fetch(`${api}/api/xmas/${r.id}`)).json();
            if(j.status === "failed") throw new Error(j.error || "生成失败");
            if(j.status === "done"){
              const blob = await (await fetch(api + j.url)).blob();
              XS.ai = { blob, blobUrl:URL.createObjectURL(blob), url:api + j.url };
              if(root.isConnected && XS.step === 3){ bar.style.width = "100%"; showAi(); toast("AI 圣诞视频生成好了！", "i-sparkle"); }
              return true;
            }
          }
        };
        const swapGen = async () => {             // 自己的照片：把脸换进她的圣诞模板（腾讯视频换脸，一般 10 秒左右）
          const T = $("#xmGenT", root), S2 = $("#xmGenS", root), t0 = Date.now();
          const h = await xmApi();
          if(!h || !(h.left > 0) || !(h.swap || []).includes(XS.g)){ if(root.isConnected){ toast("换脸服务现在没开，先给你看示范版", "i-sparkle"); tpl(); } return; }
          if(S.pts < SWAP_COST){ toast(`积分不足，AI 换脸要 ${SWAP_COST} 积分`, "i-coin"); return tpl(); }
          T.textContent = "AI 正在把你换进圣诞视频…";
          const r = await (await fetch(`${h.api}/api/swap`, { method:"POST", headers:{ "Content-Type":"application/json" },
            body:JSON.stringify({ me:XS.me, girl:XS.g, overlay:await xmOverlay({ ...XS }) }) })).json();
          if(!r.id) throw new Error(r.error || "提交失败");
          addPts(-SWAP_COST, "AI 换脸圣诞视频");
          try {
            while(true){
              await new Promise(res => setTimeout(res, 2000));
              const sec = Math.round((Date.now() - t0) / 1000);
              bar.style.width = Math.min(95, sec * 6) + "%"; S2.textContent = `${sec < 6 ? "找到你的脸" : sec < 12 ? "换进她身边的位置" : "盖上祝福字卡"} · 已用 ${sec} 秒`;
              const j = await (await fetch(`${h.api}/api/swap/${r.id}`)).json();
              if(j.status === "failed") throw new Error(j.error || "生成失败");
              if(j.status === "done"){
                const blob = await (await fetch(h.api + j.url)).blob();
                XS.ai = { blob, blobUrl:URL.createObjectURL(blob), url:h.api + j.url };
                if(root.isConnected && XS.step === 3){ bar.style.width = "100%"; showAi(); toast("你们俩的圣诞视频好了！", "i-sparkle"); }
                return;
              }
            }
          } catch(e){ addPts(SWAP_COST, "换脸没成功，积分退回"); throw e; }
        };
        const tpl = () => {                        // 演示：视频是现成的，直接播，不演生成过程
          const src = xmTpl(girl(XS.g), XS); XS.ai = { tpl:true, blobUrl:src, url:new URL(src, location.href).href }; showAi();
        };
        // shortcut: 演示一律用模板视频；接真人照片时把 tpl() 换回 aiGen()（Mac 上的 xmas-ai 后台）
        if(XS.ai) showAi();
        else if(XS.own) swapGen().catch(e => { if(!root.isConnected) return;
          toast(/detect face|face|照片没通过/i.test(e.message) ? "照片里找不到清楚的正脸，换一张试试" : "AI 现在有点忙，等一下再试", "i-user");
          XS.step = 1; render(); });
        else if(XS.me) tpl();
        else if(false) aiGen().then(ok => { if(!ok) quick(); }).catch(e => { if(root.isConnected){ toast("AI 现在有点忙，先给你做了快速版", "i-sparkle"); quick(); } });
        else quick();
        const link = () => `${location.origin}${location.pathname}?gt=${b64e({ g:XS.g, to:XS.to, from:XS.from, lang:XS.lang, msg:XS.msg, custom:XS.custom, av:XS.ai ? XS.ai.url : "" })}#greet`;
        const txt = () => `${XS.from || "我"} 送你一段圣诞祝福 🎄 Merry Christmas!`;
        const shareDone = msg => {                          // 每天第一次分享发积分
          if(S.xmShare !== today()){ S.xmShare = today(); save(); try { reward("圣诞祝福分享", RULES.invite, 0, XS.g); } catch(e){} }
          toast(msg, "i-share");
        };
        $$("[data-xs]", root).forEach(b => b.onclick = async () => {
          const k = b.dataset.xs, L = link();
          if(k === "cp"){ try { await navigator.clipboard.writeText(txt() + " " + L); } catch(e){} return shareDone("祝福链接已复制"); }
          const url = k === "wa" ? `https://wa.me/?text=${encodeURIComponent(txt() + " " + L)}`
            : k === "tg" ? `https://t.me/share/url?url=${encodeURIComponent(L)}&text=${encodeURIComponent(txt())}`
            : `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(L)}`;
          try { window.open(url, "_blank", "noopener"); } catch(e){}
          shareDone({ wa:"已打开 WhatsApp", tg:"已打开 Telegram", fb:"已打开 Facebook" }[k]);
        });
        $("#xmSave", root).onclick = async () => {
          if(XS.ai){ const a = document.createElement("a"); a.href = XS.ai.blobUrl; a.download = `圣诞祝福-${girl(XS.g).name}-AI.mp4`;   // 模板版保存的是不带字卡的视频
            document.body.appendChild(a); a.click(); a.remove(); return toast("视频已保存", "i-up"); }
          if(!xmP) return toast("还在生成，稍等一下", "i-sparkle");
          const b = $("#xmSave", root); b.disabled = true; b.lastChild.textContent = "正在录制视频…（约 7 秒）";
          try {
            const blob = await xmP.record(7);
            const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
            a.download = `圣诞祝福-${girl(XS.g).name}.${blob.type.includes("mp4") ? "mp4" : "webm"}`; document.body.appendChild(a); a.click(); a.remove();
            toast("视频已保存", "i-up");
          } catch(e){ toast("这个浏览器不支持直接保存，请用分享链接", "i-share"); }
          b.disabled = false; b.lastChild.textContent = "保存视频到手机";
        };
        $("#xmEdit", root).onclick = () => go(2);
        $("#xmNew", root).onclick = () => go(1);
      }
    },
    leave(){ if(xmP){ xmP.stop(); xmP = null; } }
  };
}};
/* 朋友打开分享链接看到的祝福页 */
ROUTES.greet = { view(){
  const cfg = b64d(new URLSearchParams(location.search).get("gt") || "") || { g:"bunny", to:"", from:"", lang:"both", msg:0 };
  const g = girl(cfg.g);
  return {
    flush:true, ghost:true, noTabs:true, tab:"home",
    bar:`${coBrand}<span style="margin-left:auto"></span>`,
    html:`<section class="xm-greet" data-od-id="greet">
      <canvas id="xgC" width="720" height="1280"></canvas>
      <div class="xg-c"><b>${esc(cfg.from || "朋友")} 送你一段圣诞祝福</b>
        <a class="btn btn-pri btn-w" href="#xmas">${ico("i-sparkle")}我也送朋友一段</a>
        <a class="btn btn-gh btn-w" href="?g=${g.id}#join">认识 ${esc(g.name)}</a></div>
    </section>`,
    after(root){
      const cv = $("#xgC", root);
      if(!cfg.av) return xmP = xmPlayer(cv, cfg);
      const v = document.createElement("video"); Object.assign(v, { src:cfg.av, loop:true, muted:true, autoplay:true, playsInline:true, controls:true });
      v.className = "xm-aiv"; v.setAttribute("playsinline", ""); v.onerror = () => { v.replaceWith(cv); xmP = xmPlayer(cv, cfg); }; cv.replaceWith(v);
      if(/xmas-ai-/.test(cfg.av)){ v.controls = false; xmCard(v, cfg); }
    },
    leave(){ if(xmP){ xmP.stop(); xmP = null; } }
  };
}};

ROUTES.me = { view(){
  const vs = S.vouchers || [];
  const ml = memberLv();
  const d = DRAMAS[0];
  const epsOpen = epsOpenCount(d), epsSeen = d.eps.filter((_, i) =>
    S.watched.some(w => w.d === d.id && w.e === i + 1)).length;
  const cont = Math.min(6, (S.last[d.id] || 0) + 1);
  const mine = GIRLS.filter(x => S.owned.vid.includes(x.id) || x.id === S.girl);
  const logN = meAllLog ? 12 : 3;
  return {
    tab:"me",
    bar:`<div class="row-m"><div class="bar-t">我的</div></div>${ptLink()}`,
    html:`
    <div class="ptcard" data-od-id="me-account">
      ${i3("coin", 52)}
      <div class="row-m" style="position:relative;z-index:2">
        <div class="sm" style="color:rgba(255,255,255,.82)">${esc(S.nick)} · ${esc(ml.t)}</div>
        <div class="n gg"><span data-pts>${S.pts}</span></div>
      </div>
      <a class="tbtn" href="#points" style="position:relative;z-index:2;white-space:nowrap">积分记录${ico("i-next")}</a>
    </div>
    <div class="gpanel" style="margin-top:11px" data-od-id="me-member">
      ${i3("crown", 32)}
      <div class="row-m"><b style="font-size:14px">MBA66 ${esc(ml.t)}</b>
        <div class="sm" style="margin-top:3px">${ml.next ? `累计获取 ${ml.got} 积分 · 距 ${ml.next.t} 还差 ${ml.need}` : `累计获取 ${ml.got} 积分 · 已是最高等级`}</div>
        <div class="tgbar-t" style="margin-top:8px"><i style="transform:scaleX(${ml.pct})"></i></div>
      </div>
    </div>

    <a class="gde-entry xm-me" href="#xmas" data-od-id="me-xmas">${ico("i-gift")}<span><b>圣诞祝福视频</b><small>3 步生成，让她帮你祝福朋友</small></span>${ico("i-next")}</a>
    <a class="gde-entry" href="#guide" data-od-id="me-guide">${ico("i-sparkle")}<span><b>玩法指南</b><small>怎么赚积分、宠女友、换周边</small></span>${ico("i-next")}</a>
    <section class="sec" data-od-id="me-girls">
      <div class="sec-h"><h2 class="h2">我的女友</h2><span class="sm">已解锁 ${mine.length} / ${GIRLS.length}</span></div>
      <div style="display:flex;flex-direction:column;gap:9px">
        ${GIRLS.map(x => {
          const b = bondOf(x.id), has = mine.includes(x);
          return `<a class="mgrow gframe ${has ? "" : "lk"}" href="#girl/${x.id}" data-od-id="mygirl-${x.id}">
            <span class="ring" style="--p:${Math.round(b.pct * 100)}">
              <span class="av-s">${phImg(outfitImg(x), x.initial, "", "", AV)}</span></span>
            <span class="row-m"><b>${esc(x.name)}<em>${esc(x.type)}</em></b>
              <span class="sm" style="display:block;margin-top:3px">${has
                ? `Lv.${b.lv} ${esc(b.name)} · 亲密度 ${Math.round(b.pct * 100)}%`
                : "未解锁 · 选她陪我即可解锁"}</span></span>
            <span class="mgrow-r">${has ? tierBadge(bestGameId())
              : `<span class="pill tbd">${ico("i-lock")}未解锁</span>`}</span>
          </a>`;
        }).join("")}
      </div>
    </section>

    <section class="sec" data-od-id="me-gameprog">
      <div class="sec-h"><h2 class="h2">游戏进度</h2><a class="tbtn" href="#games">去玩${ico("i-next")}</a></div>
      <div class="panel" style="padding:4px 16px">
        ${LIVE.map(gm => { const r = gtRec(gm.id), T = gTier(gm.id);
          return `<div class="row" data-od-id="gprog-${gm.id}">
            <div class="row-m"><div class="row-t">${esc(gm.name)}</div>
              <div class="row-s">${r.plays ? `已玩 ${r.plays} 局 · 最好 ${r.best} 分` : "还没玩过"}${
                T.next ? ` · 距${T.next.t} ${T.need} 分` : " · 已满段位"}</div></div>
            <span class="cv" style="margin-left:auto">${tierBadge(gm.id)}</span>
          </div>`; }).join("")}
      </div>
    </section>

    <section class="sec" data-od-id="me-dramaprog">
      <div class="sec-h"><h2 class="h2">剧集进度</h2><span class="sm">${esc(d.title)}</span></div>
      <div class="panel" style="padding:4px 16px">
        <div class="row"><span class="gold" style="width:18px">${ico("i-film")}</span>
          <div class="row-m"><div class="row-t">已解锁 ${epsOpen} / 6 集</div>
            <div class="row-s">第 1–${FREE_EPS} 集免费 · 其余每集 ${PRICE.ep} 积分</div></div></div>
        <div class="row"><span class="gold" style="width:18px">${ico("i-eye")}</span>
          <div class="row-m"><div class="row-t">已观看 ${epsSeen} / 6 集</div>
            <div class="row-s">${S.watched.length ? "最近：第 " + S.watched[0].e + " 集 · " + fmtTime(S.watched[0].t) : "还没有观看记录"}</div></div></div>
        <div class="row"><span class="gold" style="width:18px">${ico("i-play")}</span>
          <div class="row-m"><div class="row-t">继续观看 · 第 ${cont} 集</div>
            <div class="row-s">${esc(d.eps[cont - 1])}</div></div>
          <a class="tbtn" href="#play/${d.id}/${cont}">继续</a></div>
      </div>
    </section>

    <section class="sec" data-od-id="me-redeems">
      <div class="sec-h"><h2 class="h2">兑换记录</h2><span class="sm">${vs.length} 条</span></div>
      ${vs.length ? `<div class="panel" style="padding:4px 16px">
        ${vs.slice(0, 8).map((x, i) => `<div class="row" data-od-id="redeem-${i}">
            <span class="gold" style="width:18px">${ico(x.used ? "i-check" : "i-gift")}</span>
            <div class="row-m"><div class="row-t">${esc(vName(x))}</div>
              <div class="row-s vcode" style="font-size:11.5px">${x.code} · ${fmtTime(x.t)}</div></div>
            <span style="margin-left:auto;display:flex;align-items:center;gap:9px">
              <span class="pill ${x.used ? "tbd" : "g"}">${x.used ? "已使用" : "未使用"}</span>
              <button class="tbtn" data-cp="${x.code}">复制</button></span>
          </div>`).join("")}
        </div>`
        : `<div class="empty"><p class="sm">还没有兑换记录。</p>
           <a class="tbtn" href="#rewards" style="display:inline-block;margin-top:8px">去奖励页兑换</a></div>`}
    </section>

    <section class="sec" data-od-id="me-ledger">
      <div class="sec-h"><h2 class="h2">积分流水</h2>
        ${S.ledger.length > 3 ? `<button class="tbtn" id="moreLog">${meAllLog ? "收起" : "查看全部"}${ico("i-next")}</button>` : ""}</div>
      <div class="panel" style="padding:4px 16px">
        ${S.ledger.length ? S.ledger.slice(0, logN).map(l => `
          <div class="lg"><span style="width:18px;color:${l.d > 0 ? "#92CD9D" : "var(--rose)"}">${ico(l.d > 0 ? "i-coin" : "i-gift")}</span>
            <div class="row-m"><div class="row-t">${esc(l.label)}</div><div class="row-s">${fmtTime(l.t)}</div></div>
            <b class="${l.d > 0 ? "up" : "dn"}">${l.d > 0 ? "+" : ""}${l.d}</b></div>`).join("")
          : `<div class="lg"><div class="row-m sm">暂无记录</div></div>`}
      </div>
      <div style="display:flex;flex-direction:column;gap:9px;margin-top:10px">
        <a class="lrow" href="#points">${ico("i-star")}<div class="row-m">已解锁内容<div class="row-s">造型、照片、剧集</div></div><span class="cv">${unlockedThumbs().length} 项${ico("i-next")}</span></a>
        <a class="lrow" href="#girl/${S.girl}">${ico("i-lock")}<div class="row-m">私密相册<div class="row-s">${esc(girl().name)} · 已解锁 ${albumCount(S.girl)}/${albumOf(girl()).length}</div></div><span class="cv">${ico("i-next")}</span></a>
      </div>
    </section>

    <section class="sec" data-od-id="me-settings">
      <div class="sec-h"><h2 class="h2">设置</h2></div>
      <div style="display:flex;flex-direction:column;gap:9px">
        <button class="lrow" data-lang-open>${ico("i-globe")}<div class="row-m" translate="no">语言 · Language · Bahasa<div class="row-s">中文 · English · Bahasa Melayu</div></div><span class="cv" translate="no">${LANG_NAME[UI_LANG]}${ico("i-next")}</span></button>
        <button class="lrow" id="editNick2">${ico("i-user")}<div class="row-m">昵称<div class="row-s">仅保存在本机</div></div><span class="cv">${esc(S.nick)}${ico("i-next")}</span></button>
        <button class="lrow" id="guide">${ico("i-sparkle")}<div class="row-m">重看新手引导<div class="row-s">3 步说明</div></div><span class="cv">${ico("i-next")}</span></button>
        <button class="lrow" id="reset">${ico("i-refresh")}<div class="row-m">重置演示数据<div class="row-s">积分、兑换、解锁、进度全部恢复初始</div></div><span class="cv">${ico("i-next")}</span></button>
      </div>
    </section>

    <div class="panel" style="margin-top:22px;text-align:center" data-od-id="me-disclaimer">
      <img src="assets/logo/logo-hg.png" alt="MBA66" class="brandlogo" style="height:24px;opacity:.92"
        onerror="logoFail(this,20)">
      <p class="sm" style="margin-top:12px">角色为 AI 虚拟形象 · 演示版本 · 数据仅存于本机</p>
    </div>`,
    after(root){
      const nickSheet = () => {
        const sh = sheet({ title:"修改昵称", sub:"仅保存在本机浏览器",
          body:`<label class="lbl" for="nk">昵称</label>
            <input id="nk" value="${esc(S.nick)}" maxlength="12" style="margin-top:9px;width:100%;min-height:48px;padding:0 15px;
              border-radius:var(--r-ctl);background:rgba(242,237,227,.07);border:1px solid var(--line-2);color:var(--fg);
              font-family:var(--sans);font-size:14px">`,
          foot:`<button class="btn btn-pri btn-w" id="sv">保存</button>` });
        const inp = sh.querySelector("#nk"); inp.focus(); inp.select();
        sh.querySelector("#sv").onclick = () => {
          const v = inp.value.trim(); if(!v){ toast("昵称不能为空"); return; }
          S.nick = v.slice(0, 12); save(); closeSheet(); toast("昵称已更新"); render();
        };
      };
      $$("[data-cp]", root).forEach(b => b.onclick = async () =>
        toast(await copyText(b.dataset.cp) ? "核销码已复制" : "请手动复制核销码", "i-check"));
      const ml2 = $("#moreLog", root);
      if(ml2) ml2.onclick = () => { meAllLog = !meAllLog; render(); };
      $("#editNick2", root).onclick = nickSheet;
      $("#guide", root).onclick = () => startCoach(true);
      $("#reset", root).onclick = () => {
        const sh = sheet({ title:"重置演示数据", sub:"此操作不可撤销",
          body:`<p class="p">将清除本机保存的全部演示状态：娱乐积分、兑换记录、打卡、已解锁内容、游戏段位、观看进度与偏好，并重新发放首次注册 +${RULES.signup} 积分。</p>`,
          foot:`<button class="btn btn-pri btn-w" id="yes2">确认重置</button>
                <button class="btn btn-qt btn-w" onclick="closeSheet()">取消</button>` });
        sh.querySelector("#yes2").onclick = () => {
          try { localStorage.removeItem(KEY); } catch(e){}
          S = load(); save(); meAllLog = false; rwCat = "merch"; closeSheet(); nav("#home"); render();
          toast(`演示数据已重置 · 首次注册 +${RULES.signup} 积分`, "i-refresh");
        };
      };
    }
  };
}};

/* ============================================================
   新手引导（3 步）
   ============================================================ */
const COACH = [
  { sel:'#tabs a[data-tab="girls"]', t:"先选一位 AI 女友", s:`${GIRLS.length} 位虚拟女友，造型和性格都不一样。随时可以更换，已解锁的内容不会消失。` },
  { sel:'.stg-xm', t:"限时：圣诞祝福视频", s:"放上你的照片，AI 生成你和她一起出镜的圣诞视频，你说出祝福，她挽着你补一句 Merry Christmas，可以直接发给朋友。" },
  { sel:'[data-od-id="home-checkin"]', t:"每天打卡攒积分", s:`打卡 +${RULES.checkin}，亲密游戏每局都计分，单局最多 +${RULES.gameMax}，段位越高倍率越高。` },
  { sel:'#tabs a[data-tab="rewards"]', t:"两套数值，各管各的", s:`娱乐积分解锁内容：短剧单集 ${PRICE.ep}、礼物 ${PRICE.gift}、场景 ${PRICE.bg}、造型 ${TIERS[1].price}–${TIERS[4].price}，也能在「我的」兑换会员福利。亲密经验只累积，升到 Lv.4 解锁她的专属故事。` }
];
let coachI = 0;
function startCoach(manual){
  if(location.hash !== "#home" && location.hash !== ""){ nav("#home"); setTimeout(() => startCoach(manual), 380); return; }
  coachI = 0; $("#coach").classList.add("on"); $("#coach").setAttribute("aria-hidden","false");
  drawCoach();
}
function drawCoach(){
  const step = COACH[coachI];
  const el = $(step.sel);
  const host = $("#phone").getBoundingClientRect();
  const stg = $("#stage");                                // 只滚内容区：scrollIntoView 会连外框一起推上去
  if(el && stg.contains(el)){ const r0 = el.getBoundingClientRect(), sr = stg.getBoundingClientRect();
    if(r0.top < sr.top || r0.bottom > sr.bottom) stg.scrollTop += r0.top - sr.top - (sr.height - r0.height) / 2; }
  let ring = "";
  let cardPos = "top:120px";
  if(el){
    const r = el.getBoundingClientRect();
    const t = r.top - host.top, l = r.left - host.left;
    ring = `<div class="ring" style="left:${l - 6}px;top:${t - 6}px;width:${r.width + 12}px;height:${r.height + 12}px"></div>`;
    cardPos = (t > host.height * 0.5) ? `bottom:${Math.max(16, host.height - t + 18)}px` : `top:${Math.min(t + r.height + 18, host.height - 260)}px`;
  }
  $("#coach").innerHTML = `${el ? ring : `<div class="mask"></div>`}
    <div class="cc" style="${cardPos}">
      <div class="lbl">新手引导 · ${coachI + 1} / ${COACH.length}</div>
      <div class="h2" style="margin-top:8px">${esc(step.t)}</div>
      <p class="p" style="margin-top:8px">${esc(step.s)}</p>
      <div class="dots">${COACH.map((_, i) => `<i class="${i === coachI ? "on" : ""}"></i>`).join("")}</div>
      <div style="display:flex;gap:9px;margin-top:16px">
        <button class="btn btn-qt" id="skip" style="flex:1;min-height:42px;font-size:13px">跳过</button>
        <button class="btn btn-pri" id="nextC" style="flex:1.3;min-height:42px;font-size:13px">
          ${coachI === COACH.length - 1 ? (S.coachXp ? "开始体验" : `开始体验 · +${XPR.coach} 亲密`) : "下一步"}</button>
      </div>
    </div>`;
  $("#skip").onclick = () => endCoach(false);
  $("#nextC").onclick = () => { if(coachI === COACH.length - 1) endCoach(true); else { coachI++; drawCoach(); } };
}
function endCoach(finished){
  $("#coach").classList.remove("on"); $("#coach").setAttribute("aria-hidden","true"); $("#coach").innerHTML = "";
  S.coached = true; save();
  $("#stage").scrollTo({ top:0, behavior:"smooth" });       // 引导中途滚到了打卡，结束后回到她的大图
  if(finished && !S.coachXp){
    S.coachXp = true; save();
    reward("完成新手引导", 0, XPR.coach);   // bumpBonds 已就地刷新进度条，不要再 render
  }
}

/* ============================================================
   启动
   ============================================================ */
$("#fab").onclick = () => nav("#games");
if(!location.hash) location.hash = "#home";
render();
/* 正式模式：手机里有登录凭证就向后台拿户口资料（余额、积分明细），不用再登录 */
API.live().then(live => live && API.hasToken() && API.me().then(j => { applyAcct(j); render(); }).catch(() => {}));
if(!S.coached && S.registered){
  setTimeout(() => startCoach(), 620);
  toast(`欢迎加入 · 首次注册 +${RULES.signup} 积分`, "i-crown");
}
window.addEventListener("resize", () => { if($("#coach").classList.contains("on")) drawCoach(); });
