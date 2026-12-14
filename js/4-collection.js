"use strict";

const BGS = [
  { id:"cafe",  name:"咖啡馆", en:"Cafe",  img:"assets/img/bg-cafe.webp",  initial:"咖" },
  { id:"beach", name:"海边",   en:"Beach", img:"assets/img/bg-beach.webp", initial:"海" },
  { id:"night", name:"夜景",   en:"Night", img:"assets/img/bg-night.webp", initial:"夜" }
];
const ACTS = [
  { id:"heart", name:"比心", en:"Heart",     icon:"i-heart",   say:"比心" },
  { id:"wave",  name:"挥手", en:"Wave",      icon:"i-sparkle", say:"挥手" },
  { id:"cheer", name:"庆祝", en:"Celebrate", icon:"i-star",    say:"庆祝" }
];

ROUTES.wardrobe = { view(id){
  const g = girl(id);
  const cur = wornTier(g.id);
  const OUT = TIERS.map(t => ({ k:t.k, t:t.t, price:t.price, img:t.img(g), own:ownTier(g.id, t.k) }));
  return {
    tab:"girls",
    bar:barBack("换装与场景", "", `<div style="margin-left:auto">${ptLink()}</div>`),
    html:`
    <section class="sec" style="margin-top:4px" data-od-id="wardrobe-outfits">
      <div class="sec-h"><h2 class="h2">造型</h2><span class="sm">${OUT.filter(o => o.own).length} / ${TIERS.length} 可用</span></div>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px">
        ${OUT.map(o => `<button class="item tall ${o.own ? "" : "tierlk"}" data-outfit="${o.k}" data-od-id="outfit-${o.k}">
          ${phImg(o.img, g.initial, o.own ? g.name + " " + o.t : "未解锁造型", "", "50% 20%")}
          <span class="shine"></span>
          ${o.own
            ? (cur === o.k ? `<span class="pill g badge">${ico("i-check")}穿着中</span>` : "")
            : `<span class="lkbox">${ico("i-lock")}<span class="pill g">${o.price} 积分</span></span>`}
          <div class="item-b"><div class="item-t" style="font-size:13px">${esc(o.t)}</div>
            <div class="sm" style="font-size:11px">${o.own ? (cur === o.k ? "穿着中" : "点击换上") : o.price + " 积分解锁"}</div></div>
        </button>`).join("")}
      </div>
    </section>

    <section class="sec" data-od-id="wardrobe-bgs">
      <div class="sec-h"><h2 class="h2">约会场景</h2><span class="sm">${S.owned.bg.length} / ${BGS.length} 已拥有</span></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:9px">
        ${BGS.map(b => {
          const own = S.owned.bg.includes(b.id);
          return `<button class="sw ${S.bg === b.id ? "on" : ""}" data-bg="${b.id}" data-od-id="bg-${b.id}">
            ${phImg(b.img, b.initial, b.name + " 场景")}
            <div class="scrim"></div>
            <span>${esc(b.name)}${own ? "" : ` · ${PRICE.bg}`}</span>
            ${own ? "" : `<span style="position:absolute;z-index:4;top:7px;right:7px;color:var(--gold)">${ico("i-lock","ic")}</span>`}
          </button>`;
        }).join("")}
      </div>
      <p class="sm" style="margin-top:10px">解锁的场景会永久保存在你的收藏里。</p>
    </section>

    <section class="sec" data-od-id="wardrobe-acts">
      <div class="sec-h"><h2 class="h2">专属动作 / 语音</h2><span class="sm">每项 ${PRICE.act} 积分</span></div>
      <div style="display:flex;flex-direction:column;gap:9px">
        ${ACTS.map(a => {
          const own = S.owned.act.includes(a.id);
          return `<button class="lrow" data-act="${a.id}" data-od-id="act-${a.id}">
            ${ico(a.icon)}<div class="row-m">${esc(a.name)}<div class="row-s">在角色页点按触发她的回应</div></div>
            <span class="cv">${own ? `<span class="pill ok">${ico("i-check")}已拥有</span>` : `<span class="pill g">${PRICE.act}</span>`}</span>
          </button>`;
        }).join("")}
      </div>
    </section>`,
    after(root){
      $$("[data-outfit]", root).forEach(b => b.onclick = () => {
        const v = b.dataset.outfit, o = OUT.find(x => x.k === v);
        if(!o.own){
          return buy({ cost:o.price, title:"一套角色服装", sub:`${g.name} · ${o.t}`, fromEl:b,
            cond:["解锁后永久可切换","仅对该角色生效"],
            done(){
              const t = S.owned.tier = S.owned.tier || {};
              (t[g.id] = t[g.id] || []).push(v);
              S.outfit[g.id] = v;
            },
            then(){
              const card = $(`[data-outfit="${v}"]`);
              if(card){ card.classList.remove("tierlk"); pulseOnce(card, "unl", 1000); }
              if(TIER_LINE[v]) toast(`${g.name}：${TIER_LINE[v]}`, "i-heart");
              setTimeout(render, 900);
            } });
        }
        S.outfit[g.id] = v; save(); toast(`${g.name} 换上了${o.t}`, "i-shirt"); render();
      });
      $$("[data-bg]", root).forEach(b => b.onclick = () => {
        const bg = BGS.find(x => x.id === b.dataset.bg);
        if(!S.owned.bg.includes(bg.id)){
          return buy({ cost:PRICE.bg, title:"一个角色背景", sub:bg.name, fromEl:b,
            cond:["解锁后永久可用","所有角色通用"],
            done(){ S.owned.bg.push(bg.id); S.bg = bg.id; } });
        }
        S.bg = bg.id; save(); toast(`场景已切换到${bg.name}`, "i-star"); render();
      });
      $$("[data-act]", root).forEach(b => b.onclick = () => {
        const a = ACTS.find(x => x.id === b.dataset.act);
        if(S.owned.act.includes(a.id)){ toast(`「${a.name}」已拥有，在角色页可触发`); return; }
        buy({ cost:PRICE.act, title:"一个专属动作/语音", sub:a.name, fromEl:b,
          cond:["解锁后永久可用","在角色页点按触发"],
          done(){ S.owned.act.push(a.id); } });
      });
    }
  };
}};

/* 余额三行：每次抽屉打开时现算，不缓存 */
function balanceRows(cost){
  const after = S.pts - cost, ok = after >= 0;
  return `<div class="panel" style="padding:4px 16px" data-od-id="sheet-balance">
    <div class="row"><div class="row-m"><div class="row-t">消耗积分</div></div>
      <b class="big" style="font-size:15px">${cost}</b></div>
    <div class="row"><div class="row-m"><div class="row-t">当前余额</div></div>
      <b class="big" style="font-size:15px">${S.pts}</b></div>
    <div class="row"><div class="row-m"><div class="row-t">${cost > 0 ? "兑换后余额" : "余额"}</div>
      ${ok ? "" : `<div class="row-s rose">积分不足，还差 ${cost - S.pts}</div>`}</div>
      <b class="big" style="font-size:15px;color:${ok ? "var(--gold)" : "var(--rose)"}">${ok ? after : S.pts}</b></div>
  </div>`;
}

/* 统一的「确认兑换」确认单 */
/* 她的私密视频：玩久了（亲密度升级）自动解锁，或用积分提前解锁 */
const CLIP_RULE = [ { lv:1, cost:0 }, { lv:2, cost:150 }, { lv:3, cost:200 }, { lv:4, cost:300 }, { lv:4, cost:300 } ];
function clipsOf(g){
  const V = k => `assets/video/girl-${g.id}-${k}.mp4?v=2`;
  const L = {
    bunny:  [["招牌兔女郎", g.video, g.v3], ["泳池比基尼", g.bkv, g.bikini], ["海边防晒", g.sunv, g.sun], ["咖啡厅约会", V("v-img"), g.img], ["夜店派对", V("v-lounge"), g.lounge], ["清晨睡衣", V("v-x"), g.x]],
    neko:   [["招牌猫女郎", g.video, g.v3], ["泳池比基尼", g.bkv, g.bikini], ["咖啡厅约会", V("v-img"), g.img], ["夜店派对", V("v-lounge"), g.lounge], ["夜色街拍", V("v-night"), g.img2]],
    maid:   [["招牌女仆", g.video, g.v3], ["泳池比基尼", g.bkv, g.bikini], ["咖啡厅约会", V("v-img"), g.img], ["派对香槟", V("v-lounge"), g.lounge], ["清晨睡衣", V("v-x"), g.x]],
    summer: [["酒店比基尼", g.video, g.v3], ["泳池比基尼", g.bkv, g.bikini], ["海边度假", g.sunv, g.sun], ["咖啡厅约会", V("v-img"), g.img], ["夜店派对", V("v-lounge"), g.lounge], ["清晨睡衣", V("v-x"), g.x]]
  }[g.id] || [["招牌", g.video, g.v3]];
  return L.map(([t, src, poster], i) => ({ i, t, src, poster, ...CLIP_RULE[Math.min(i, CLIP_RULE.length - 1)] }));
}
const clipOwned = (gid, i) => ((S.owned.clips || {})[gid] || []).includes(i);
const clipOpen = (g, c) => c.cost === 0 || bondOf(g.id).lv >= c.lv || clipOwned(g.id, c.i);
function clipGrid(g){
  return `<div class="clg">${clipsOf(g).map(c => { const open = clipOpen(g, c); return `
    <button class="clt ${open ? "" : "lk"}" data-clip="${c.i}" data-od-id="clip-${g.id}-${c.i}">
      ${phImg(c.poster, g.initial, c.t, "", "50% 16%")}
      ${open ? `<video class="lv" src="${c.src}" poster="${c.poster}" muted autoplay loop playsinline preload="metadata" aria-hidden="true" onerror="this.remove()"></video>` : ""}
      ${open ? `<span class="clt-play">${ico("i-play")}</span>`
             : `<span class="clt-lock">${ico("i-lock")}<b>Lv.${c.lv} 解锁</b><small>或 ${c.cost} 积分</small></span>`}
      <span class="clt-t">${esc(c.t)}</span>
    </button>`; }).join("")}</div>`;
}
function playClip(g, c){
  let v = $("#clipView");
  if(!v){ v = document.createElement("div"); v.id = "clipView"; ($("#stage") ? $("#stage").parentElement : document.body).appendChild(v); }
  v.innerHTML = `<video src="${c.src}" poster="${c.poster}" autoplay loop playsinline muted></video>
    <div class="cv-top"><b>${esc(g.name)} · ${esc(c.t)}</b><button aria-label="关闭">${ico("i-close")}</button></div>
    <button class="cv-snd" aria-label="开声音">${ico("i-sound")}</button>`;
  v.classList.add("on");
  const vid = v.querySelector("video"); vid.play().catch(() => {});
  v.querySelector(".cv-top button").onclick = () => { vid.pause(); v.classList.remove("on"); v.innerHTML = ""; };
  v.querySelector(".cv-snd").onclick = () => { vid.muted = !vid.muted; };
}
function openClip(g, i, el){
  const c = clipsOf(g)[i];
  if(clipOpen(g, c)) return playClip(g, c);
  buy({ cost:c.cost, title:`${g.name} · ${c.t}`, sub:"私密视频",
    cond:[`亲密度达到 Lv.${c.lv} 会自动解锁`, "提前用积分解锁，永久可看"], fromEl:el,
    done(){ const o = S.owned.clips = S.owned.clips || {}; (o[g.id] = o[g.id] || []).push(i); } });
}
function buy({ cost, title, sub, cond = [], stock, limit, expiry, done, then, fromEl, before }){   // before：正式模式先问后台，失败就不扣分
  const after = S.pts - cost;
  const ok = after >= 0;
  const sh = sheet({
    title:"确认兑换", sub:`${title}${sub ? " · " + sub : ""}`,
    body:`${balanceRows(cost)}
      <div class="sec" style="margin-top:18px">
        <div class="lbl" style="margin-bottom:9px">兑换条件</div>
        <ul style="list-style:none;display:flex;flex-direction:column;gap:8px">
          ${[...cond,
             stock ? `库存 ${stock}` : null,
             limit || null,
             expiry ? `有效期至 ${expiry}` : null].filter(Boolean)
            .map(c => `<li class="sm" style="display:flex;gap:8px;color:var(--muted)"><span class="gold">${ico("i-check","ic")}</span><span>${esc(c)}</span></li>`).join("")}
        </ul>
      </div>`,
    foot: ok
      ? `<button class="btn btn-pri btn-w" id="yes">确认兑换 · ${cost} 积分</button>
         <button class="btn btn-qt btn-w" onclick="closeSheet()">再想想</button>`
      : `<a class="btn btn-pri btn-w" href="#games" onclick="closeSheet()">${ico("i-game")}去玩亲密游戏赚积分</a>
         <button class="btn btn-qt btn-w" onclick="closeSheet()">关闭</button>`
  });
  const y = sh.querySelector("#yes");
  if(y) y.onclick = async () => {
    if(S.pts < cost){ toast("积分不足"); return; }
    const src = fromEl && fromEl.isConnected ? fromEl : null;
    let r = null;
    if(before){
      y.disabled = true;
      try { r = await before(); } catch(e){ y.disabled = false; toast(e.message || "兑换没成功，积分没扣", "i-coin"); return; }
    }
    done(); save(); addPts(-cost, `兑换 ${title}`, !!r);
    if(r && typeof r.balance === "number"){ S.pts = r.balance; save(); bumpChips(); }
    closeSheet();
    setTimeout(() => flyToCollect(src, `${title} 已加入收藏`), 220);
    if(then) then(); else setTimeout(render, 760);
  };
}
window.closeSheet = closeSheet; window.nav = nav;

/* ---------- 送礼物 ---------- */
function giftSheet(gid){
  const g = girl(gid), b = bondOf(g.id);
  const sh = sheet({
    title:`<span style="display:inline-flex;align-items:center;gap:8px">${i3("gift", 26)}送礼物</span>`,
    sub:`${g.name} · 每件 ${PRICE.gift} 积分 · +${XPR.gift} 亲密`,
    body:`<div class="gifts" data-od-id="gift-grid">
        ${GIFTS.map(x => `<button class="gift" data-gift="${x.id}" data-od-id="gift-${x.id}">
          ${ico(x.icon)}<span>${esc(x.name)}</span><em>${PRICE.gift} 积分</em></button>`).join("")}
      </div>
      <div style="margin-top:14px">${balanceRows(PRICE.gift)}</div>
      <div class="panel" style="margin-top:11px;padding:4px 16px">
        <div class="row"><div class="row-m"><div class="row-t">${esc(g.name)} 的亲密度</div>
          <div class="row-s">${b.max ? "已满级" : "距 Lv." + (b.lv + 1) + " 还差 " + (b.next - b.xp) + " 点"}</div></div>
          <b style="font-size:15px;color:var(--gold)">Lv.${b.lv} ${esc(b.name)}</b></div>
      </div>
      <p class="sm" style="margin-top:14px">选中即送出，她会立刻回你一句。礼物为虚拟物品，不可转让、不折现。</p>`,
    foot:`<button class="btn btn-qt btn-w" onclick="closeSheet()">再看看</button>`
  });
  $$("[data-gift]", sh).forEach(btn => btn.onclick = () => sendGift(g, GIFTS.find(x => x.id === btn.dataset.gift), btn));
}
function sendGift(g, gift, fromEl){
  if(S.pts < PRICE.gift){ closeSheet(); toast(`积分不足，还差 ${PRICE.gift - S.pts}`, "i-coin"); return; }
  S.tasks.gift = true;
  const from = fromEl ? fromEl.getBoundingClientRect() : lastTap;
  closeSheet();
  const to = rectOf("#fab") || rectOf(".ptchip");
  flyIcon(from, to, gift.icon, () => burst(to, { n:9, kind:"heart", spread:36 }));
  reward(`送出${gift.name}`, -PRICE.gift, XPR.gift, g.id);
  toast(`${g.name}：${BOND[g.id].thanks[gift.id]}`, "i-heart");
  giftDance(g);
}

/* 送礼后她开心跳一段舞：首页 / 详情页正在播她的那段视频临时换成「同一套衣服」的跳舞片，跳完换回原来的。
   只换 src，不重画页面（送礼不跳画面）。正在跳时再送一件就不打断。 */
const danceVid = (gid, tier) => `assets/video/dance/dance-${gid}-${tier}.mp4?v=1`;
function giftDance(g){
  const v = $("#stgVid") || $("#gVid");
  if(!v || !v.isConnected || v._dance) return;
  const back = v.getAttribute("src"), oldErr = v.onerror;
  let t = 0;
  const restore = () => {
    if(!v._dance) return;
    v._dance = false; clearTimeout(t); v.loop = true; v.onerror = oldErr;
    if(back){ v.setAttribute("src", back); v.play().catch(() => {}); } else { v.removeAttribute("src"); v.load(); }
  };
  v._dance = true; v.loop = false;
  v.onerror = null;                                   // 详情页的视频出错会自删，跳舞片加载失败时只换回去
  v.addEventListener("ended", restore, { once:true });
  v.addEventListener("error", restore, { once:true });
  t = setTimeout(restore, 9000);                      // 保底：片子卡住也会换回来
  v.setAttribute("src", danceVid(g.id, v.dataset.tier || wornTier(g.id)));
  v.play().catch(() => {});
}

/* ---------- 私密相册：解锁 + 全屏看图 ---------- */
const ALB_LINE = {
  sweet:["这张是我最喜欢的一张。","只给你看哦～（脸红）","那天房间里只开了串灯……","这套是我自己挑的，好看吗？"],
  queen:["看吧。我允许了。","这张我删过一次，又找回来了。","别传出去。","你眼神有点不老实。"],
  cool:["……别看太久。","就一眼。","这张是凌晨拍的。","嗯。现在你知道了。"],
  bunny:["这张兔兔拍了好多次才满意～","只给你看，不许截图哦。","那天穿得有点少…你懂的。","好看吗？说实话！"],
  neko:["喵～这张是偷偷拍的。","只给主人看喵。","别一直盯着看啦…喵。","还想看更多吗？"],
  maid:["主人…这张有点害羞。","奈奈只给主人看哦。","那天在酒店拍的…","主人喜欢就好～"],
  summer:["这张够辣吧？","只给你看哦～","那天太阳好大，我好热…","想看更多？多陪陪我呀。"]
};
function albumGrid(gid){
  const g = girl(gid), A = albumOf(g);
  const shots = shotsOf(gid);
  return `<div class="alb" data-od-id="album-${gid}">
    ${shots.map(sh => `<button class="albc" data-shot="1" data-od-id="shot-${gid}">
      ${phImg(sh.img, g.initial, g.name + " " + sh.t, "", "50% 18%")}
      <span class="cap">${esc(sh.t)}</span></button>`).join("")}
    ${A.map((ph, i) => {
      const own = albumOwned(gid, i);
      return `<button class="albc ${own ? "" : "lk"}" data-alb="${i}" data-od-id="alb-${gid}-${i}"
        aria-label="${esc(ph.t)}${own ? "" : " 未解锁"}">
        ${phImg(ph.img, g.initial, own ? g.name + " " + ph.t : "未解锁照片", "", "50% 22%")}
        <span class="shine"></span>
        ${own ? "" : `<span class="lkbox">${ico("i-lock")}
          <span class="pill g">${PRICE.album} 积分解锁</span></span>`}
        <span class="cap">${own ? esc(ph.t) : "私密照片"}</span>
      </button>`;
    }).join("")}
  </div>`;
}
function bindAlbum(root, gid){
  $$("[data-shot]", root).forEach(b => b.onclick = () => openViewer(gid, 0));
  $$("[data-alb]", root).forEach(b => b.onclick = () => {
    const i = +b.dataset.alb;
    if(albumOwned(gid, i)) return openViewer(gid, i);
    const g = girl(gid), ph = albumOf(g)[i];
    buy({ cost:PRICE.album, title:"一张私密照片", sub:`${g.name} · ${ph.t}`, fromEl:b,
      cond:["解锁后永久可看","仅解锁这一张"],
      done(){
        const a = S.owned.album = S.owned.album || {};
        (a[gid] = a[gid] || []).push(i);
      },
      then(){
        const card = $(`[data-alb="${i}"]`);
        if(card){ card.classList.remove("lk"); pulseOnce(card, "unl", 1000); }
        toast(`${g.name}：${(ALB_LINE[gid] || [])[i] || "只给你看哦～"}`, "i-heart");
        setTimeout(render, 900);
      } });
  });
}
let VW = null;
function openViewer(gid, i){
  const g = girl(gid), A = albumOf(g);
  const idx = A.map((_, k) => k).filter(k => albumOwned(gid, k));
  let at = Math.max(0, idx.indexOf(i));
  const v = $("#viewer");
  v.innerHTML = `
    <div class="vtop">
      <button class="ibtn hit" id="vClose" aria-label="关闭">${ico("i-close")}</button>
      <b>${esc(g.name)} · 私密相册</b>
      <span class="sm" id="vNum"></span>
    </div>
    <div class="vwrap"><div class="vtrack" id="vTrack">
      ${idx.map(k => `<div class="vslide"><img src="${A[k].img}" alt="${esc(g.name)} ${esc(A[k].t)}"></div>`).join("")}
    </div></div>
    <div class="vbot">
      <div class="vdots">${idx.map(() => `<i></i>`).join("")}</div>
      <div class="vline" id="vLine"></div>
    </div>`;
  v.classList.add("on"); v.setAttribute("aria-hidden", "false");
  VW = { gid, idx, at };
  paint();
  $("#vClose").onclick = closeViewer;
  const wrap = v.querySelector(".vwrap");
  let x0 = null;
  wrap.addEventListener("pointerdown", e => { x0 = e.clientX; });
  wrap.addEventListener("pointerup", e => {
    if(x0 == null) return;
    const dx = e.clientX - x0; x0 = null;
    if(Math.abs(dx) < 40) return;
    VW.at = Math.max(0, Math.min(VW.idx.length - 1, VW.at + (dx < 0 ? 1 : -1)));
    paint();
  });
  function paint(){
    $("#vTrack").style.transform = `translateX(${-VW.at * 100}%)`;
    $("#vNum").textContent = `${VW.at + 1} / ${VW.idx.length}`;
    $("#vLine").textContent = (ALB_LINE[gid] || [])[VW.idx[VW.at]] || "";
    $$("#viewer .vdots i").forEach((d, k) => d.classList.toggle("on", k === VW.at));
  }
}
function closeViewer(){
  const v = $("#viewer");
  v.classList.remove("on"); v.setAttribute("aria-hidden", "true"); v.innerHTML = "";
  VW = null;
}
window.closeViewer = closeViewer;

/* ---------- Lv.3 / Lv.4 内容 ---------- */
function bondStory(gid, kind){
  const g = girl(gid), b = bondOf(g.id);
  const need = kind === "scene" ? 3 : 4;
  const c = BOND[g.id][kind];
  if(b.lv < need){
    const lv = LEVELS[need - 1];
    return sheet({
      title:`Lv.${need} 解锁`, sub:`${g.name} · ${lv.name}`,
      body:`<div class="panel">${bondBar(g.id)}</div>
        <p class="p" style="margin-top:14px">${esc(kind === "scene" ? "特别互动及剧情" : "专属故事及互动")}需要和${esc(g.name)}的亲密度达到 Lv.${need}。
          还差 ${lv.at - b.xp} 点亲密经验。</p>
        <div class="panel" style="margin-top:12px;padding:4px 16px">
          ${[["每日签到", `+${XPR.checkin}`], ["陪她玩一局亲密游戏", `+${XPR.game}`],
             ["亲密游戏每局", `+${XPR.game}`],
             ["看完一集已解锁短剧", `+${XPR.drama}`], ["送出一份礼物", `+${XPR.gift}`]]
            .map(r => `<div class="row"><div class="row-m"><div class="row-t">${r[0]}</div></div>
              <b style="color:var(--rose);font-size:14px">${r[1]} 亲密</b></div>`).join("")}
        </div>`,
      foot:`<a class="btn btn-pri btn-w" href="#games" onclick="closeSheet()">${ico("i-game")}去陪${esc(g.name)}玩</a>
            <button class="btn btn-qt btn-w" onclick="closeSheet()">关闭</button>`
    });
  }
  sheet({
    title:c.t, sub:`${g.name} · Lv.${need} ${LEVELS[need - 1].name}`,
    body:`<div class="lvup">${phImg(kind === "scene" ? outfitImg(g) : g.img2, g.initial, g.name + " 形象")}
        <div class="cap"><div class="lbl">${kind === "scene" ? "特别互动" : "专属故事"}</div></div></div>
      <p class="p" style="margin-top:14px">${esc(c.x)}</p>`,
    foot:`<a class="btn btn-pri btn-w" href="#girl/${g.id}" onclick="closeSheet()">${ico("i-heart")}去看${esc(g.name)}</a>
          <button class="btn btn-qt btn-w" onclick="closeSheet()">关闭</button>`
  });
}

/* ============================================================
   视频收藏
   ============================================================ */
ROUTES.videos = { view(){
  return {
    tab:"girls",
    bar:barBack("视频收藏", "", `<div style="margin-left:auto">${ptLink()}</div>`),
    html:`
    <p class="p">选择一位角色后，会获得她的问候短片。短片为 AI 生成的非写实内容。</p>
    <div style="display:flex;flex-direction:column;gap:13px;margin-top:20px" data-od-id="videos-list">
      ${GIRLS.map(g => {
        const own = S.owned.vid.includes(g.id);
        return `<div class="card" data-od-id="clip-${g.id}">
          <div style="position:relative">
            ${own
              ? phVid(g.video, outfitImg(g), g.initial, g.name + " 问候短片", "", "autoplay muted loop playsinline onclick=\"this.muted=!this.muted\"")
              : phImg(outfitImg(g), g.initial, g.name + " 形象")}
            ${own ? "" : `<div class="scrim"></div>
              <div style="position:absolute;z-index:4;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px">
                <span class="gold">${ico("i-lock")}</span>
                <span class="sm" style="color:var(--fg)">选择 ${esc(g.name)} 后解锁</span>
                <a class="btn btn-gh" href="#girl/${g.id}" style="min-height:40px;font-size:13px">去看看她</a>
              </div>`}
          </div>
          <div style="padding:13px 14px;display:flex;align-items:center;gap:10px">
            <div class="row-m"><div class="h3">${esc(g.name)} · 问候</div>
              <div class="row-s">${esc(g.type)} · ${own ? "已解锁" : "未解锁"}</div></div>
            ${own ? `<span class="pill ok">${ico("i-check")}收藏中</span>` : `<span class="pill tbd">锁定</span>`}
          </div>
        </div>`;
      }).join("")}
    </div>
    <div class="panel" style="margin-top:20px">
      <div class="lbl">限定短片</div>
      <p class="sm" style="margin-top:9px">奖励页的「角色短视频」所需积分尚未由客户确认，演示中以
        <span class="pill tbd" style="margin:0 2px">积分待定</span> 标注，不做兑换。</p>
    </div>`
  };
}};
