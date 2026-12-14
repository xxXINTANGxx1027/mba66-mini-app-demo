/* ============================================================
   MBA66 娱乐小程序 · 可点击演示 (vanilla, no backend)
   ============================================================ */

/* ---------- 数据 ---------- */
const PRICE = { ep:20, bg:100, act:150, outfit:300, gift:20, album:120 };
const FREE_EPS = 3;                 /* 第 1–3 集免费，第 4 集起用积分解锁 */
const RULES = { signup:800, checkin:10, gameMax:30, invite:20, inviteMax:5 };
/* 亲密经验：只累积、不消耗、不折现 */
const XPR = { checkin:5, game:5, drama:10, coach:20, gift:10 };
const LEVELS = [
  { lv:1, at:0,   name:"初识",     unlock:"基础互动 · 1 段招牌视频" },
  { lv:2, at:100, name:"熟悉",     unlock:"她的比基尼私密视频 + 更多造型" },
  { lv:3, at:300, name:"默契",     unlock:"更多私密视频 + 特别互动" },
  { lv:4, at:600, name:"专属羁绊", unlock:"全部私密视频 + 专属故事" }
];
const GIFTS = [
  { id:"rose",   name:"玫瑰",   en:"Rose",   icon:"i-rose" },
  { id:"coffee", name:"咖啡",   en:"Coffee", icon:"i-coffee" },
  { id:"cake",   name:"小蛋糕", en:"Cake",   icon:"i-cake" }
];

const GIRLS = [
  { id:"bunny", name:"兔兔", en:"Bunny", type:"兔女郎", initial:"兔", age:22,
    tags:["爱逗人","腿长","会撒野"],
    v3:"assets/img/girl-bunny-v3.webp", x:"assets/img/girl-bunny-x.webp",
    bikini:"assets/img/girl-bunny-bikini.webp", sun:"assets/img/girl-bunny-sun.webp",
    lounge:"assets/img/girl-bunny-lounge.webp?v=2", img:"assets/img/girl-bunny.webp", img2:"assets/img/girl-bunny-2.webp",
    video:"assets/video/girl-bunny.mp4", sunv:"assets/video/girl-bunny-sun.mp4", bkv:"assets/video/girl-bunny-bikini.mp4", videos:["assets/video/girl-bunny.mp4","assets/video/girl-bunny-v-img.mp4"],
    line:"耳朵戴好了，今晚我负责发牌，你负责输。",
    about:"22 岁，派对场子里最会逗人的兔女郎，专挑你撑不住的时候凑过来。",
    outfit2:"限定 · 午夜兔尾",
    react:{ hit:["这就对了","哦～","不错哦"], combo:["手够快","继续啊","喜欢"], win:["赢了嘛","过来领奖","服了你"], idle:["看着你","别走啊","喂～"] } },

  { id:"neko", name:"喵喵", en:"Mimi", type:"猫女郎", initial:"喵", age:21,
    tags:["黏人","爱蹭","小脾气"],
    v3:"assets/img/girl-neko-v3.webp", x:"assets/img/girl-neko-x.webp",
    bikini:"assets/img/girl-neko-bikini.webp", sun:"assets/img/girl-neko-sun.webp",
    lounge:"assets/img/girl-neko-lounge.webp", img:"assets/img/girl-neko.webp", img2:"assets/img/girl-neko-2.webp",
    video:"assets/video/girl-neko.mp4", bkv:"assets/video/girl-neko-bikini.mp4", videos:["assets/video/girl-neko.mp4","assets/video/girl-neko-v-lounge.mp4"],
    line:"喵～你手给我，我要蹭一下。",
    about:"21 岁，挂在你身上的猫咪系女友，三句话里两句带「喵」，不理她会闹。",
    outfit2:"限定 · 铃铛夜",
    react:{ hit:["喵～","好耶","蹭一下"], combo:["喵喵喵","再来嘛","好快"], win:["喵！赢了","抱我","最棒的"], idle:["喵……","在这呢","摸摸头"] } },

  { id:"summer", name:"夏夏", en:"Summer", type:"比基尼辣妹", initial:"夏", age:22,
    tags:["俏皮","爱撒娇","身材火辣"],
    v3:"assets/img/girl-summer-v3.webp?v=2", x:"assets/img/girl-summer-x.webp?v=2",
    bikini:"assets/img/girl-summer-bikini.webp?v=2", sun:"assets/img/girl-summer-sun.webp?v=2",
    lounge:"assets/img/girl-summer-lounge.webp?v=2", img:"assets/img/girl-summer.webp?v=2", img2:"assets/img/girl-summer-2.webp?v=2",
    video:"assets/video/girl-summer.mp4?v=2", sunv:"assets/video/girl-summer-sun.mp4?v=2", bkv:"assets/video/girl-summer-bikini.mp4?v=2", videos:["assets/video/girl-summer.mp4?v=2","assets/video/girl-summer-v-lounge.mp4?v=2"],
    line:"这套桃红色的，是专门穿给你看的哦～",
    about:"22 岁，奶茶金色长卷发的甜妹，最爱穿比基尼在泳池边晒太阳等你，嘴甜又会撒娇。",
    outfit2:"限定 · 夜色约会",
    react:{ hit:["可以哦","漂亮","就这样"], combo:["越来越顺","别停","帅"], win:["赢得好看","奖励你","过来"], idle:["等你呢","晒着呢","嗨～"] } },

  { id:"maid", name:"奈奈", en:"Nana", type:"女仆", initial:"奈", age:21,
    tags:["乖","会照顾人","叫你主人"],
    v3:"assets/img/girl-maid-v3.webp", x:"assets/img/girl-maid-x.webp",
    bikini:"assets/img/girl-maid-bikini.webp", sun:"assets/img/girl-maid-sun.webp",
    lounge:"assets/img/girl-maid-lounge.webp", img:"assets/img/girl-maid.webp", img2:"assets/img/girl-maid-2.webp",
    video:"assets/video/girl-maid.mp4", bkv:"assets/video/girl-maid-bikini.mp4", videos:["assets/video/girl-maid.mp4","assets/video/girl-maid-v-lounge.mp4"],
    line:"主人，今天也要我陪着吗？",
    about:"21 岁，说话轻轻的女仆系女友，什么都帮你记着，只求你多看她两眼。",
    outfit2:"限定 · 蕾丝围裙",
    react:{ hit:["做得好","主人厉害","请继续"], combo:["好顺手","主人加油","再来一次"], win:["赢了呢","恭喜主人","给你奖励"], idle:["在的","主人～","等您"] } }
];

const BOND = {
  sweet:{
    cheer:{ win:"这就是我说的那种厉害！今天的糖我请。", ok:"接住这么多，手不酸吗？", low:"没关系呀，我一直在旁边给你喊加油。" },
    thanks:{ rose:"玫瑰我收下了，等会儿压进本子里。", coffee:"这杯我慢慢喝，喝完讲今天的事给你听。", cake:"蛋糕……你怎么知道我正想吃甜的。" },
    scene:{ t:"奶茶店打烊前", x:"店里只剩你们两个，她把最后一杯做成双份糖，说这杯不收钱，但你要听她讲完今天被客人气到的三件事。" },
    story:{ t:"她偷偷存的那罐糖", x:"她从十六岁开始存糖纸，一张不丢。她说等攒满一罐就送给最想见的人，罐子现在差三张。" }
  },
  bunny:{
    cheer:{ win:"漂亮。这手速我给满分，过来领奖。", ok:"稳，再快一点会更好看。", low:"别急嘛，我还没玩够呢。" },
    thanks:{ rose:"花别别在耳朵上，兔耳朵会歪。", coffee:"这杯我端着，你陪我站会儿。", cake:"甜的我吃一口，剩下喂你。" },
    scene:{ t:"派对散场的后台", x:"音乐停了，她把兔耳摘下来挂在你手指上，说这东西今晚归你保管，明天记得亲自还给她。" },
    story:{ t:"她为什么挑兔子", x:"第一份工让她选个造型，她挑了最吵的那套，因为兔子跑得快——她说那时候她只想有个随时能跑掉的理由。" }
  },
  neko:{
    cheer:{ win:"喵！你赢了，奖励是让我抱一下。", ok:"还可以喵，下一局我帮你盯着。", low:"没事喵……我陪你再来一次。" },
    thanks:{ rose:"花花！我放在枕头边喵。", coffee:"热的，我慢慢舔……啊不是，慢慢喝。", cake:"这个归我喵，不许抢。" },
    scene:{ t:"午睡的窗台", x:"阳光刚好，她整个人缩在你旁边的窗台上，说只睡五分钟，结果醒来第一句是「你怎么还没走喵」。" },
    story:{ t:"她捡过一只猫", x:"她高中捡过一只没人要的小猫，养了两个月被家里送走。她说从那天起她就决定，谁对她好她就黏到底。" }
  },
  summer:{
    cheer:{ win:"赢得漂亮，这杯椰子我请。", ok:"节奏不错，再热一点就赢了。", low:"没关系，太阳还没下去，再来。" },
    thanks:{ rose:"花别碰水，我放遮阳伞下面。", coffee:"冰的才行，这个点喝热的会晒晕。", cake:"分我一半，剩下的你吃完才准走。" },
    scene:{ t:"退潮之后", x:"人都走了，她拉你去踩湿掉的沙，说这时候的沙最软。你们一路走到灯塔，她一句话都没问你要不要回去。" },
    story:{ t:"她不敢游的那片海", x:"她十二岁在这片海差点溺水，之后三年不下水。现在她每天都来，只是从不往深处走——除了有人陪的时候。" }
  },
  maid:{
    cheer:{ win:"恭喜主人！这局我都看着呢。", ok:"做得很好，下一局我继续替您记分。", low:"没关系的主人，我帮您准备好下一局了。" },
    thanks:{ rose:"花我插在您的杯子旁边好不好？", coffee:"主人的咖啡，两份糖，和上次一样。", cake:"这块我切好了，叉子在这边。" },
    scene:{ t:"打扫完的午后", x:"活都干完了，她却不走，端着托盘站在门边问：主人今天可以多留我十分钟吗？我不说话也行。" },
    story:{ t:"她记的那本小册子", x:"她有一本手写的小册子，记着你说过的每一句随口的话——哪天没睡好，哪种甜度不喝。她说这不是工作，是她自己想记。" }
  }
};

const DRAMAS = [
  { id:"d1", title:"午夜来电", en:"Midnight Call", tag:"都市 · 职场", initial:"午",
    poster:"assets/img/drama-1b.webp", video:"assets/video/drama-1b.mp4",
    desc:"凌晨一点，整层楼只剩她还在加班。一通陌生来电，是三年前说过再见的人。六集说完一段没讲完的话。",
    eps:["陌生号码","她还在那间房","第三通","旧录音","雨停之前","最后一次来电"] }
];

/* ---------- state ---------- */
const KEY = "mba66.demo.v2";
const today = () => new Date().toISOString().slice(0,10);

function fresh(){
  return {
    pts:0, day:today(), checkedIn:false, rounds:0, invited:0,
    girl:"bunny", bg:"cafe", outfit:{}, nick:"演示用户",
    owned:{ bg:["cafe"], act:[], outfit:[], outfitC:[], outfitL:[], vid:[], album:{}, tier:{} },
    eps:{ d1:[] }, watched:[], last:{},        /* 第 1–3 集对所有人免费，不记进已购 */
    tasks:{ checkin:false, game:false, drama:false, share:false, gift:false },
    streak:0,
    ledger:[], coached:false, booted:false,
    vouchers:[], dbl:0, gt:{},                 /* gt: 每个游戏的段位进度 */
    xp:{ bunny:80, neko:0, summer:0, maid:0 },   // 演示起点：兔兔差一步到 Lv.2
    shots:{},
    epXp:[], coachXp:false
  };
}
const GIDS = ["bunny", "neko", "summer", "maid"];
/* 旧存档里 queen / cool / sweet 已下线：按角色存的东西丢弃，当前陪伴回落到兔兔 */
function migrateGirls(s){
  const ok = id => GIDS.includes(id);
  if(!ok(s.girl)) s.girl = "bunny";
  const pick = o => {
    const out = {};
    for(const k in (o || {})) if(ok(k)) out[k] = o[k];
    return out;
  };
  s.xp = Object.assign({ bunny:0, neko:0, summer:0, maid:0 }, pick(s.xp));
  s.outfit = pick(s.outfit);
  s.shots  = pick(s.shots);
  s.gt     = s.gt || {};
  const o = s.owned = s.owned || {};
  o.album = pick(o.album);
  o.tier  = pick(o.tier);
  o.vid    = (o.vid    || []).filter(ok);
  o.outfit = (o.outfit || []).filter(ok);
  delete s.chats; delete s.chatXp; delete s.extra;   /* 聊天与每日计分局都已下线 */
}
let S = load();
/* demo：每次打开（含刷新）都是全新用户，从 Play Girl 前台开始；网址带 ?keep 才保留进度（测试用）。
   正式模式登录过（手机里有 pg.token）就不清，进度留着，余额以后台为准 */
if(!/[?&]keep\b/.test(location.search) && !API.hasToken()){ try { localStorage.removeItem(KEY); } catch(e){} S = load(); }
function load(){
  let s;
  try { s = JSON.parse(localStorage.getItem(KEY)); } catch(e){ s = null; }
  if(!s || typeof s !== "object"){ s = fresh(); }
  else { const f = fresh(); for(const k in f) if(!(k in s)) s[k] = f[k]; }
  if(s.day !== today()){
    s.day = today(); s.checkedIn = false; s.rounds = 0; s.invited = 0;
    s.tasks = { checkin:false, game:false, drama:false, share:false, gift:false };
  }
  migrateGirls(s);
  if(!s.owned.outfitC) s.owned.outfitC = [];
  if(!s.owned.outfitL) s.owned.outfitL = [];
  if(!s.owned.album) s.owned.album = {};
  if(!s.owned.tier) s.owned.tier = {};
  if(!s.shots) s.shots = {};
  if(!s.gt) s.gt = {};
  if(!s.vouchers) s.vouchers = [];
  if(!Array.isArray(s.eps.d1)) s.eps.d1 = [];
  s.eps.d1 = s.eps.d1.filter(n => n > FREE_EPS);     /* 免费集不再当作已购 */
  if(!s.booted){
    s.booted = true; s.pts = RULES.signup;
    s.ledger = [{ t:Date.now(), label:"首次注册奖励", d:RULES.signup }];
    s.owned.vid = ["bunny"];
  }
  return s;
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} };

/* ---------- 工具 ---------- */
const $  = (s,r=document) => r.querySelector(s);
const $$ = (s,r=document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const girl = id => GIRLS.find(g => g.id === (id || S.girl)) || GIRLS[0];
const drama = id => DRAMAS.find(d => d.id === id) || DRAMAS[0];
const nav = h => { location.hash = h; };
const GOLD = { "i-home":"home", "i-heart":"heart", "i-film":"film", "i-gift":"gift", "i-user":"user", "i-game":"game",
  "i-cal":"cal", "i-coin":"coin", "i-crown":"crown", "i-share":"share", "i-rose":"rose", "i-shirt":"dress", "i-lock":"lock",
  "i-play":"play", "i-sparkle":"crown2", "i-bikini":"bikini", "i-lips":"lips", "i-star":"crown2" };
const ico = (n,cls="ic") => GOLD[n]
  ? `<img class="${cls} gi" src="assets/icons/g/${GOLD[n]}.webp" alt="" aria-hidden="true" draggable="false">`
  : `<svg class="${cls}" aria-hidden="true"><use href="#${n}"/></svg>`;

/* ---------- 3D 光泽图标：PNG 优先，缺文件时回落到 CSS 玻璃砖 ---------- */
const I3FB = {
  checkin:   `<svg viewBox="0 0 24 24"><path d="M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm-2 6h18v2H3z"/><path d="M8 2h2v4H8zm6 0h2v4h-2z"/><path d="m7.6 15.4 2.6 2.6 5-5-1.4-1.4-3.6 3.6-1.2-1.2z"/></svg>`,
  "chat-role":`<svg viewBox="0 0 24 24"><circle cx="9.5" cy="8" r="3.6"/><path d="M3 20c.5-3.4 3.2-5.6 6.5-5.6S15.5 16.6 16 20z"/><circle cx="17" cy="6.6" r="2.6"/><path d="M14.6 13.2c.7-.4 1.5-.6 2.4-.6 2.4 0 4.2 1.6 4.6 4h-5.3c-.2-1.3-.8-2.5-1.7-3.4z"/></svg>`,
  game:      `<svg viewBox="0 0 24 24"><path d="M7.4 6.5h9.2a5 5 0 0 1 4.9 4l.9 5a3.1 3.1 0 0 1-5.6 2.4l-1.3-1.8H8.5l-1.3 1.8a3.1 3.1 0 0 1-5.6-2.4l.9-5a5 5 0 0 1 4.9-4z"/><rect x="5.6" y="10.4" width="1.8" height="4.4" rx=".9" fill="#D69D1A"/><rect x="4" y="12" width="5" height="1.8" rx=".9" fill="#D69D1A"/><circle cx="16.4" cy="11.6" r="1.2" fill="#D69D1A"/><circle cx="18.6" cy="13.8" r="1.2" fill="#D69D1A"/></svg>`,
  drama:     `<svg viewBox="0 0 24 24"><rect x="2.6" y="5" width="18.8" height="14" rx="2.6"/><path d="M10.2 9.4 15 12l-4.8 2.6z" fill="#C9552A"/></svg>`,
  coin:      `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m12 6.6 1.7 3.5 3.8.6-2.8 2.7.7 3.8-3.4-1.8-3.4 1.8.7-3.8-2.8-2.7 3.8-.6z" fill="#FFF0C6"/></svg>`,
  gift:      `<svg viewBox="0 0 24 24"><path d="M3.4 10.6h17.2V20a1 1 0 0 1-1 1H4.4a1 1 0 0 1-1-1z"/><rect x="2" y="6.6" width="20" height="4.2" rx="1.4"/><path d="M10.8 6.6V21h2.4V6.6z" fill="#E3A920"/><path d="M12 6.6S10.4 3 8.2 3a2.1 2.1 0 0 0 0 3.6zm0 0S13.6 3 15.8 3a2.1 2.1 0 0 1 0 3.6z"/></svg>`,
  share:     `<svg viewBox="0 0 24 24"><path d="M13.4 3.2 21 10l-7.6 6.8v-3.6c-4 .2-6.8 1.6-8.8 4.6.5-5.3 3.6-8.4 8.8-9z"/></svg>`,
  crown:     `<svg viewBox="0 0 24 24"><path d="M2.6 7.2 7 11l5-6.6 5 6.6 4.4-3.8-1.8 11.4H4.4z"/><rect x="4.4" y="19" width="15.2" height="1.8" rx=".9"/></svg>`
};
const I3MAP = { coin:"i-coin", crown:"i-crown", drama:"i-film", game:"i-game", gift:"i-gift", share:"i-share", checkin:"i-cal", "chat-role":"i-heart" };
const I3G = { coin:"coin", crown:"crown", drama:"film", game:"game", gift:"gift", share:"share", checkin:"cal", "chat-role":"heart" };
function i3(name, size = 44, cls = ""){
  return `<span class="i3g i3-${name} ${cls}" style="--s:${size}px" aria-hidden="true"><img src="assets/icons/g/${I3G[name] || "crown2"}.webp" alt=""></span>`;
}
function i3Fail(img){
  const h = img.closest(".i3");
  img.remove();
  if(h) h.classList.add("fb");
}
window.i3Fail = i3Fail;
const HRT_PATH = "M12 20.4S3.5 15.1 3.5 9.3A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.5 2.7c0 5.8-8.5 11.1-8.5 11.1z";
/* 打卡格子：已打卡 = 实心爱心，未打卡 = 描边爱心 */
const HRT_FILL = `<svg viewBox="0 0 24 24" class="hf"><path d="${HRT_PATH}"/></svg>`;
const HRT_LINE = `<svg viewBox="0 0 24 24" class="hl" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${HRT_PATH}"/></svg>`;
const GIFTLINE = `<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.6h16V20H4zM2.8 6.8h18.4v3.8H2.8zM12 6.8V20M12 6.8S10.6 3.4 8.6 3.4a1.9 1.9 0 0 0 0 3.4zm0 0s1.4-3.4 3.4-3.4a1.9 1.9 0 0 1 0 3.4z"/></svg>`;
const fmtTime = t => { const d = new Date(t); return `${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`; };

/* 图片占位：加载失败时露出金/蓝渐变 + 首字 */
function imgFail(el){
  if(!el.dataset.retry){   // 网络偶尔失败：先重试一次，再显示占位字
    el.dataset.retry = "1";
    const u = el.getAttribute("src"); setTimeout(() => { el.src = u + (u.includes("?") ? "&" : "?") + "r=" + Date.now(); }, 600);
    return;
  }
  const p = el.closest(".ph"); if(p) p.classList.add("gone");
}
/* logo 文件缺失时退回金色字标 */
function logoFail(el, size){
  const b = document.createElement("div");
  b.className = "h2 gg";
  b.style.cssText = `font-size:${size || 20}px;letter-spacing:.04em`;
  b.textContent = "MBA66";
  el.replaceWith(b);
}
/* 视频缺失：退回 poster 图 + 轻微 Ken-Burns */
function vidFail(el){
  const p = el.closest(".ph"); const poster = el.getAttribute("poster");
  if(!p) return;
  el.remove();
  if(poster){
    const i = document.createElement("img");
    i.className = "kb"; i.src = poster; i.alt = el.getAttribute("data-alt") || "";
    i.onerror = () => imgFail(i);
    p.insertBefore(i, p.firstChild);
  } else { p.classList.add("gone"); }
}
window.imgFail = imgFail; window.vidFail = vidFail;

/* 人像默认把脸放在上三分之一（素材脸部在 26-31% 高度）；场景与标识用中心取景 */
const posOf = src => /\/(bg-|drama-|logo|mba-app)/.test(src) ? "50% 50%" : "50% 20%";
function phImg(src, initial, alt, cls="", pos){
  return `<div class="ph ${cls}" style="--pos:${pos || posOf(src)}" data-initial="${esc(initial)}"><img src="${src}" alt="${esc(alt)}" loading="lazy" onerror="imgFail(this)"></div>`;
}
const AV = "50% 20%";   // 1:1 圆形头像：v3 新图脸在 22-30% 高度，配合下方 CSS 放大到脸部
function phVid(src, poster, initial, alt, cls="", attrs="autoplay muted loop playsinline"){
  return `<div class="ph ${cls}" style="--pos:${posOf(poster)}" data-initial="${esc(initial)}"><video src="${src}" poster="${poster}" data-alt="${esc(alt)}" ${attrs} preload="metadata" onerror="vidFail(this)"></video></div>`;
}

/* ---------- 积分 + 亲密经验 ---------- */
function bondOf(gid){
  const xp = S.xp[gid] || 0;
  let i = 0;
  for(let k = 0; k < LEVELS.length; k++) if(xp >= LEVELS[k].at) i = k;
  const cur = LEVELS[i], nxt = LEVELS[i + 1];
  return { lv:cur.lv, name:cur.name, unlock:cur.unlock, xp, max:!nxt,
    next: nxt ? nxt.at : cur.at,
    pct: nxt ? Math.min(1, (xp - cur.at) / (nxt.at - cur.at)) : 1 };
}
const lvOf = gid => bondOf(gid).lv;

/* 一次发放：积分进流水，亲密按角色累积，合并成一条 toast */
function reward(label, pts, xp, gid, synced){
  const g = girl(gid);
  if(pts){
    S.pts = Math.max(0, S.pts + pts);
    S.ledger.unshift({ t:Date.now(), label, d:pts });
    if(S.ledger.length > 60) S.ledger.length = 60;
    if(!synced) syncPts(pts, label);
  }
  let up = null;
  if(xp){
    const before = lvOf(g.id);
    S.xp[g.id] = (S.xp[g.id] || 0) + xp;
    if(lvOf(g.id) > before) up = LEVELS[lvOf(g.id) - 1];
  }
  save(); bumpChips(); bumpBonds();
  flyReward(pts, xp);
  rewardToast(label, pts, xp, g);
  if(up) setTimeout(function show(){
    const v = $("#stgVid") || $("#gVid");
    if(v && v._dance) return setTimeout(show, 400);   // 送礼后她在跳舞：跳完再弹升级，不挡住她（跳舞最多 9 秒就会换回）
    levelSheet(g, up);
  }, 820);
  return up;
}
const addPts = (n, label, synced) => reward(label, n, 0, undefined, synced);   // synced = 后台已经记过这笔（例如兑换），不再重复报

/* 正式模式：每笔积分报给后台，以后台回的余额为准（演示模式什么都不做） */
function syncPts(change, label){
  API.live().then(live => live && S.registered && API.ledger(change, label)
    .then(j => { if(typeof j.balance === "number" && j.balance !== S.pts){ S.pts = j.balance; save(); bumpChips(); } })
    .catch(e => { toast(e.message, "i-coin"); API.me().then(applyAcct).catch(() => {}); }));
}
/* 正式模式：用后台的户口资料盖掉本机的 */
function applyAcct(j){
  if(!j) return;
  S.registered = true;
  if(j.member_id) S.member = j.member_id;
  if(j.nickname) S.nick = j.nickname;
  if(typeof j.balance === "number") S.pts = j.balance;
  if(Array.isArray(j.ledger)) S.ledger = j.ledger.slice(0, 60).map(x => ({ t:Date.parse(x.created_at) || Date.now(), label:x.label, d:x.change }));
  save(); bumpChips();
}

function bumpBonds(){
  $$("[data-bond]").forEach(el => {
    const b = bondOf(el.dataset.bond);
    const lb = el.querySelector(".bond-h b"), st = el.querySelector(".bond-h .st"),
          nm = el.querySelector(".bond-h .nm"), fi = el.querySelector(".bond-t i");
    if(lb) lb.textContent = "Lv." + b.lv;
    if(st) st.textContent = b.name;
    if(nm) nm.textContent = b.max ? "已满级" : `${b.xp} / ${b.next}`;
    if(fi){ fi.style.transform = `scaleX(${b.pct})`; pulseOnce(fi.parentElement, "swept", 980); }
  });
  /* 首页舞台 HUD 不是 bondBar，单独就地更新（不重画页面，视频不会重播/跳动） */
  const hud = $("#hStage .stg-id");
  if(hud){
    const b = bondOf(girl().id), em = hud.querySelector("em"), u = hud.querySelector(".stg-bar u"), sm = hud.querySelector(".stg-bar small");
    if(em) em.textContent = `Lv.${b.lv} ${b.name}`;
    if(u) u.style.width = Math.round(b.pct * 100) + "%";
    if(sm) sm.textContent = "亲密 " + b.xp;
  }
}
function bondBar(gid, cls = ""){
  const b = bondOf(gid);
  return `<div class="bond ${cls}" data-bond="${gid}">
    <div class="bond-h"><b>Lv.${b.lv}</b><span class="st">心动值 · ${esc(b.name)}</span>
      <span class="nm">${b.max ? "已满级" : b.xp + " / " + b.next}</span></div>
    <div class="bond-t"><i style="transform:scaleX(${b.pct})"></i></div>
  </div>`;
}
function levelSheet(g, lv){
  const sh = sheet({
    title:`亲密度升到 Lv.<span class="rollN"><i>${Math.max(1, lv.lv - 1)}</i><i>${lv.lv}</i></span>`,
    sub:`${g.name} · ${lv.name}`,
    body:`<div class="lvup">
        ${phImg(outfitImg(g), g.initial, g.name + " 形象")}
        <div class="cap">
          <div class="lbl">${esc(g.type)} · Lv.${lv.lv}</div>
          <div class="h1" style="margin-top:6px;font-size:24px">${esc(lv.name)}</div>
        </div>
      </div>
      <div class="panel" style="margin-top:12px;padding:4px 16px">
        <div class="row"><span class="gold" style="width:18px">${ico("i-up")}</span>
          <div class="row-m"><div class="row-t">解锁：${esc(lv.unlock)}</div>
            <div class="row-s">累计亲密经验 ${S.xp[g.id] || 0}</div></div></div>
        ${lv.lv >= 2 ? `<div class="row"><span class="gold" style="width:18px">${ico("i-shirt")}</span>
          <div class="row-m"><div class="row-t">解锁更多造型与私密照片</div>
            <div class="row-s">在她的空间里查看</div></div></div>` : ""}
        ${lv.lv >= 3 ? `<div class="row"><span class="gold" style="width:18px">${ico("i-sparkle")}</span>
          <div class="row-m"><div class="row-t">特别互动：${esc(BOND[g.id].scene.t)}</div>
            <div class="row-s">在她的空间里查看</div></div></div>` : ""}
        ${lv.lv >= 4 ? `<div class="row"><span class="gold" style="width:18px">${ico("i-star")}</span>
          <div class="row-m"><div class="row-t">专属故事：${esc(BOND[g.id].story.t)}</div>
            <div class="row-s">在她的空间里查看</div></div></div>` : ""}
      </div>
      <p class="sm" style="margin-top:14px">亲密经验只累积，不消耗、不折现。</p>`,
    foot:`<a class="btn btn-pri btn-w" href="#girl/${g.id}" onclick="closeSheet()">${ico("i-heart")}去看${esc(g.name)}</a>
          <button class="btn btn-qt btn-w" onclick="closeSheet()">知道了</button>`
  });
  setTimeout(() => confetti(sh.querySelector(".lvup")), 320);
}
function bumpChips(){
  $$("[data-pts]").forEach(el => {
    const from = parseInt(el.textContent.replace(/\D/g,""), 10) || 0;
    countTo(el, from, S.pts);
  });
}
function countTo(el, from, to){
  if(from === to){ el.textContent = to; return; }
  const t0 = performance.now(), dur = 620;
  (function step(t){
    const k = Math.min(1, (t - t0) / dur);
    const e = 1 - Math.pow(1 - k, 3);
    el.textContent = Math.round(from + (to - from) * e);
    if(k < 1) requestAnimationFrame(step);
  })(performance.now());
}
function toast(msg, icon="i-check"){
  const box = $("#toast");
  if($("#winpop.on")) return;              /* 弹窗开着时不再冒气泡 */
  box.querySelectorAll(".tst").forEach(x => x.remove());   /* 一次只留一条 */
  const d = document.createElement("div");
  d.className = "tst";
  d.innerHTML = `${ico(icon)}<span>${esc(msg)}</span>`;
  box.appendChild(d);
  setTimeout(() => { d.classList.add("out"); setTimeout(() => d.remove(), 320); }, 2300);
}
/* 积分与亲密并排显示在同一条 toast 上 */
function winPop(pts, sub){
  let w = $("#winpop");
  if(!w){ w = document.createElement("div"); w.id = "winpop"; ($("#stage") ? $("#stage").parentElement : document.body).appendChild(w); }
  w.innerHTML = `<div class="wp" role="dialog" aria-label="恭喜获得"><div class="rays"></div><div class="rb">恭喜获得</div>
    <div class="coin">${i3("coin", 74)}</div>
    <div class="num">+${pts}<small>积分</small></div><div class="sub">${esc(sub)}</div>
    <button class="btn btn-gold btn-w" data-wpok>立即收下</button></div>`;
  $("#toast").innerHTML = "";
  w.classList.add("on");
  const close = () => w.classList.remove("on");
  w.querySelector("[data-wpok]").onclick = close;
  w.onclick = e => { if(e.target === w) close(); };
}
function rewardToast(label, pts, xp, g){
  const box = $("#toast");
  if($("#winpop.on")) return;
  box.querySelectorAll(".tst").forEach(x => x.remove());
  const d = document.createElement("div");
  d.className = "tst";
  d.innerHTML = `${ico(!pts ? "i-heart" : pts < 0 ? "i-gift" : "i-coin")}<span>${esc(label)}</span>
    <span class="tst-r">
      ${pts ? `<b>${pts > 0 ? "+" : ""}${pts} 积分</b>` : ""}
      ${xp ? `<b class="xp">${ico("i-heart")}+${xp} 亲密</b>` : ""}
    </span>`;
  box.appendChild(d);
  setTimeout(() => { d.classList.add("out"); setTimeout(() => d.remove(), 320); }, 2500);
}


/* ============================================================
   动效引擎 · 只写 transform / opacity，不碰布局
   ============================================================ */
const RMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
const rm = () => RMQ.matches;
const HRT = `<svg viewBox="0 0 24 24"><path d="M12 21S3 15.3 3 9.3A4.9 4.9 0 0 1 12 6.5a4.9 4.9 0 0 1 9 2.8C21 15.3 12 21 12 21z"/></svg>`;

/* 最后一次按下的位置：飞行物从这里出发 */
let lastTap = null;
const RIP = ".btn,.quick a,.lrow,.ep,.item,.gift";
document.addEventListener("pointerdown", e => {
  const t = e.target.closest("button,a,[data-gift],[data-rw],[data-pick],[data-ep]");
  lastTap = t ? t.getBoundingClientRect()
              : { left:e.clientX - 1, top:e.clientY - 1, width:2, height:2 };
  if(rm()) return;
  const host = e.target.closest(RIP);
  if(!host) return;
  const r = host.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2;
  const i = document.createElement("i");
  i.className = "rip";
  i.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left}px;top:${e.clientY - r.top}px`;
  host.appendChild(i);
  setTimeout(() => i.remove(), 520);
}, true);

/* 全局点击动画：按下回弹 + 手指位置金色光圈（不改元素自身 transform，用独立的 scale 属性） */
const TAPSEL = "button,a,[data-gift],[data-rw],[data-pick],[data-ep],[data-clip],[data-outfit],[data-tier],[data-merch],[data-vc],[data-c],[data-rps],[data-ad],[role=button]";
document.addEventListener("pointerdown", e => {
  const t = e.target.closest(TAPSEL);
  if(!t || rm()) return;
  t.classList.remove("tapd"); void t.offsetWidth; t.classList.add("tapd");
  setTimeout(() => t.classList.remove("tapd"), 360);
  const ring = document.createElement("i");
  ring.className = "tapring"; ring.style.left = e.clientX + "px"; ring.style.top = e.clientY + "px";
  document.body.appendChild(ring); setTimeout(() => ring.remove(), 620);
}, true);

const fxBox = () => $("#fx").getBoundingClientRect();
function fxAt(r){
  if(!r) return null;
  const b = fxBox();
  return { x:r.left - b.left + (r.width || 0) / 2, y:r.top - b.top + (r.height || 0) / 2 };
}
function fxAdd(el, ms){ $("#fx").appendChild(el); setTimeout(() => el.remove(), ms); return el; }
const rectOf = sel => { const e = typeof sel === "string" ? $(sel) : sel; return e ? e.getBoundingClientRect() : null; };

/* 4. 「+10 积分 / +5 亲密」沿弧线飞向积分芯片 */
function flyReward(pts, xp, from){
  const chip = $(".ptchip");
  if(rm() || !chip) return;
  const a = fxAt(from || lastTap) || { x:195, y:400 };
  const b = fxAt(chip.getBoundingClientRect());
  const items = [];
  if(pts) items.push([`${pts > 0 ? "+" : ""}${pts} 积分`, "gold"]);
  if(xp)  items.push([`+${xp} 亲密`, "rose"]);
  items.forEach(([txt, cls], i) => arcFly(txt, cls, a, b, i * 120));
  setTimeout(() => { chip.classList.add("pulse"); setTimeout(() => chip.classList.remove("pulse"), 660); }, 640);
}
function arcFly(txt, cls, a, b, delay){
  const el = document.createElement("div");
  el.className = "fly " + cls; el.textContent = txt; el.style.opacity = "0";
  fxAdd(el, delay + 1100);
  const cx = (a.x + b.x) / 2, cy = Math.min(a.y, b.y) - 72;
  const t0 = performance.now() + delay, dur = 800;
  (function step(now){
    if(!el.isConnected) return;
    const k = (now - t0) / dur;
    if(k < 0) return requestAnimationFrame(step);
    const p = Math.min(1, k), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    const x = (1 - e) * (1 - e) * a.x + 2 * (1 - e) * e * cx + e * e * b.x;
    const y = (1 - e) * (1 - e) * a.y + 2 * (1 - e) * e * cy + e * e * b.y;
    el.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(${1 - .42 * e})`;
    el.style.opacity = p < .1 ? p / .1 : p > .85 ? (1 - p) / .15 : 1;
    if(p < 1) requestAnimationFrame(step);
  })(performance.now());
}

/* 粒子：金色小点或心形，只用这两种颜色 */
function burst(r, { n = 12, kind = "dot", spread = 46 } = {}){
  const p = fxAt(r); if(rm() || !p) return;
  for(let i = 0; i < n; i++){
    const el = document.createElement("div");
    const rose = kind === "heart" ? i % 3 !== 0 : i % 4 === 0;
    el.className = "spark" + (kind === "heart" ? " hrt" + (rose ? "" : " g") : rose ? " r" : "");
    if(kind === "heart") el.innerHTML = HRT;
    const ang = (Math.PI * 2 * i) / n + Math.random() * .6, dist = spread * (.55 + Math.random() * .7);
    el.style.left = p.x + "px"; el.style.top = p.y + "px";
    el.style.setProperty("--x", (Math.cos(ang) * dist).toFixed(1) + "px");
    el.style.setProperty("--y", (Math.sin(ang) * dist - 14).toFixed(1) + "px");
    el.style.animationDelay = Math.round(Math.random() * 110) + "ms";
    fxAdd(el, 1000);
  }
}
function splash(r, gold){
  const p = fxAt(r); if(rm() || !p) return;
  const el = document.createElement("div");
  el.className = "splash" + (gold ? " g" : "");
  el.style.left = p.x + "px"; el.style.top = p.y + "px";
  fxAdd(el, 520);
}
function popNum(r, txt, rose){
  const p = fxAt(r); if(rm() || !p) return;
  const el = document.createElement("div");
  el.className = "pop-n" + (rose ? " r" : ""); el.textContent = txt;
  el.style.left = p.x + "px"; el.style.top = p.y + "px";
  fxAdd(el, 1050);
}
/* 一个小图标从 A 飞到 B（送礼物用） */
function flyIcon(from, to, icon, done){
  const a = fxAt(from), b = fxAt(to);
  if(rm() || !a || !b){ if(done) done(); return; }
  const el = document.createElement("div");
  el.className = "flyico"; el.innerHTML = ico(icon);
  fxAdd(el, 760);
  const cx = (a.x + b.x) / 2, cy = Math.min(a.y, b.y) - 56, t0 = performance.now(), dur = 620;
  (function step(now){
    if(!el.isConnected) return;
    const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
    const x = (1 - e) * (1 - e) * a.x + 2 * (1 - e) * e * cx + e * e * b.x;
    const y = (1 - e) * (1 - e) * a.y + 2 * (1 - e) * e * cy + e * e * b.y;
    el.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(${1 - .3 * e}) rotate(${e * 200}deg)`;
    el.style.opacity = p > .88 ? (1 - p) / .12 : 1;
    if(p < 1) requestAnimationFrame(step); else if(done) done();
  })(performance.now());
}
/* 11. 卡片飞进「已加入收藏」药丸 */
function flyToCollect(fromEl, label){
  if(rm()){ toast(label, "i-star"); return; }   // 降级时特效层是隐藏的，确认信息必须换回 toast
  const pill = document.createElement("div");
  pill.className = "collect hitnow";
  pill.innerHTML = ico("i-star") + esc(label);
  $("#fx").appendChild(pill);
  setTimeout(() => pill.remove(), 2200);
  if(rm() || !fromEl) return;
  const img = fromEl.querySelector("img");
  const a = fxAt(fromEl.getBoundingClientRect());
  requestAnimationFrame(() => {
    const b = fxAt(pill.getBoundingClientRect());
    if(!a || !b) return;
    const el = document.createElement("div");
    el.className = "ghost-card";
    el.style.cssText = `width:62px;height:46px;left:0;top:0`;
    if(img) el.innerHTML = `<img src="${img.getAttribute("src")}" alt="">`;
    fxAdd(el, 700);
    const t0 = performance.now(), dur = 560;
    (function step(now){
      if(!el.isConnected) return;
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.style.transform = `translate3d(${a.x + (b.x - a.x) * e}px,${a.y + (b.y - a.y) * e}px,0) translate(-50%,-50%) scale(${1 - .62 * e})`;
      el.style.opacity = p > .8 ? (1 - p) / .2 : 1;
      if(p < 1) requestAnimationFrame(step); else burst(pill.getBoundingClientRect(), { n:8, spread:26 });
    })(performance.now());
  });
}
/* 6. 升级庆祝：金 / 玫瑰两色心形飘落 */
function confetti(host){
  if(rm() || !host) return;
  const b = host.getBoundingClientRect(), f = fxBox();
  for(let i = 0; i < 16; i++){
    const el = document.createElement("div");
    el.className = "spark hrt" + (i % 2 ? "" : " g");
    el.innerHTML = HRT;
    el.style.left = (b.left - f.left + 20 + Math.random() * (b.width - 40)) + "px";
    el.style.top = (b.top - f.top + b.height * .35) + "px";
    el.style.setProperty("--x", (Math.random() * 70 - 35).toFixed(0) + "px");
    el.style.setProperty("--y", (-70 - Math.random() * 70).toFixed(0) + "px");
    el.style.animationDelay = Math.round(Math.random() * 420) + "ms";
    el.style.animationDuration = "1.25s";
    fxAdd(el, 1800);
  }
}
const pulseOnce = (el, cls, ms) => { if(!el || rm()) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); };

/* 1. 重复卡片错峰进场 */
function stagger(scr){
  if(rm()) return;
  const seen = new Map();
  scr.querySelectorAll(".gcard,.gcardx,.dcard,.item,.quick a,.ep,.lrow,.gift,.qt,.poster").forEach(el => {
    const k = el.parentElement, i = seen.get(k) || 0;
    seen.set(k, i + 1);
    el.classList.add("rv");
    el.style.animationDelay = Math.min(i * 40, 240) + "ms";
  });
}
/* 5. 已完成任务的对勾描线 */
function drawChecks(scr){
  if(rm()) return;
  scr.querySelectorAll('.pill.ok .ic,.row .ic').forEach(el => {
    if(el.querySelector('use[href="#i-check"]')) el.classList.add("chk-draw");
  });
}
/* 12. tab 指示条滑动 */
function moveTabInd(){
  const a = $("#tabs a.on"), ind = $("#tabInd"), bar = $("#tabs");
  if(!a || !ind) return;
  const r = a.getBoundingClientRect(), p = bar.getBoundingClientRect();
  ind.style.transform = `translateX(${(r.left - p.left + r.width / 2 - 13).toFixed(1)}px)`;
  ind.style.opacity = bar.style.display === "none" ? "0" : "1";
}
/* 3. 悬浮陪伴头像：只在首页 / 短剧 / 奖励 / 我的出现 */
const FAB_ON = ["drama", "rewards", "me", "points", "games"];
const FAB_SAY = ["来玩一局嘛", "想你了", "陪我玩", "偷偷看你一眼", "今天想我没"];
let fabTimer = null;
function syncFab(name){
  const f = $("#fab"); if(!f) return;
  clearTimeout(fabTimer);
  const show = FAB_ON.includes(name);
  f.classList.toggle("on", show);
  if(!show){ f.innerHTML = ""; return; }
  const g = girl();
  f.setAttribute("aria-label", `和${g.name}玩亲密游戏`);
  f.innerHTML = `${phImg(outfitImg(g), g.initial, "", "", AV)}<span class="dot"></span><span class="ring"></span>`;
  if(rm()) return;
  const pop = () => {
    if(!f.classList.contains("on")) return;
    f.querySelectorAll(".fabsay").forEach(x => x.remove());
    const b = document.createElement("span");
    b.className = "fabsay";
    b.textContent = FAB_SAY[(Math.random() * FAB_SAY.length) | 0];
    f.appendChild(b);
    setTimeout(() => b.remove(), 4600);
    fabTimer = setTimeout(pop, 9000 + Math.random() * 6000);
  };
  fabTimer = setTimeout(pop, 2600);
}

function afterRender(scr, name){
  stagger(scr); drawChecks(scr); syncFab(name);
  requestAnimationFrame(moveTabInd);
}

/* ---------- 底部抽屉 ---------- */
let sheetOpen = false;
function sheet({ title, sub, body, foot }){
  const sh = $("#sheet");
  sh.innerHTML = `<div class="grab"></div>
    <div class="sh-h">
      <div class="row-m"><div class="h2">${title}</div>${sub ? `<div class="sm" style="margin-top:5px">${sub}</div>` : ""}</div>
      <button class="ibtn hit" data-close aria-label="关闭">${ico("i-close")}</button>
    </div>
    <div class="sh-b">${body || ""}</div>
    <div class="sh-f">${foot || ""}</div>`;
  sh.setAttribute("aria-hidden","false");
  sh.classList.add("on"); $("#veil").classList.add("on"); sheetOpen = true;
  sh.querySelector("[data-close]").onclick = closeSheet;
  const f = sh.querySelector("button:not([data-close]),textarea,input");
  if(f) f.focus({ preventScroll:true });
  return sh;
}
function closeSheet(){
  const sh = $("#sheet");
  sh.classList.remove("on"); sh.setAttribute("aria-hidden","true");
  $("#veil").classList.remove("on"); sheetOpen = false;
  // 弹窗里的输入框获得焦点时，手机浏览器会把整个 app 往上卷；关掉时复位，免得弹窗边缘露在底部导航上
  if(sh.contains(document.activeElement)) document.activeElement.blur();
  const app = sh.closest(".app"); if(app) app.scrollTop = 0;
}
$("#veil").addEventListener("click", closeSheet);
document.addEventListener("keydown", e => {
  if(e.key !== "Escape") return;
  if(typeof VW !== "undefined" && VW) return closeViewer();
  if(sheetOpen) closeSheet();
});

/* ---------- 反应气泡（角落） ---------- */
let reactTimer = null;
function react(host, kind="idle", gid){
  if(!host) return;
  const g = girl(gid);
  const pool = g.react[kind] || g.react.idle;
  const say = pool[Math.floor(Math.random() * pool.length)];
  host.querySelectorAll(".react").forEach(n => n.remove());
  const d = document.createElement("div");
  d.className = "react k-" + kind;
  d.style.cssText = host.dataset.reactPos || "right:12px;bottom:12px";
  d.innerHTML = `<div class="av">${phImg(outfitImg(g), g.initial, "", "", AV)}</div><span>${esc(g.name)} · ${esc(say)}</span>`;
  host.appendChild(d);
  clearTimeout(reactTimer);
  reactTimer = setTimeout(() => { d.classList.add("hide"); setTimeout(() => d.remove(), 300); }, 1800);
}
/* 主图 = lounge；经典照与限定照都是可解锁造型 */
/* 五级衣柜：一次性解锁，价格递增；比基尼是顶级，没有内衣级 */
const TIERS = [
  { k:"daily",  t:"日常",     price:0,   img:g => g.img },
  { k:"lounge", t:"夜店派对",     price:100, img:g => g.lounge },
  { k:"v3",     t:"招牌 Cosplay", price:200, img:g => g.v3 },
  { k:"x",      t:"睡衣",         price:300, img:g => g.x },
  { k:"bikini", t:"高叉比基尼",   price:500, img:g => g.bikini }
];
const tierOf = k => TIERS.find(t => t.k === k) || TIERS[0];
const tierImg = (g, k) => tierOf(k).img(g);
const ownTier = (gid, k) => k === "daily" || k === "v3"
  || ((S.owned.tier || {})[gid] || []).includes(k);
const wornTier = gid => {
  const k = S.outfit[gid];
  return (k && ownTier(gid, k)) ? k : "v3";   // 主图/头像一律用 v3 新形象
};
const outfitImg = g => tierImg(g, wornTier(g.id));
const TIER_VID = { lounge:["bunny","neko","maid","summer"], x:["bunny","maid","summer"] };
const tierVid = (g, k) => k === "v3" ? g.video : k === "bikini" ? g.bkv : k === "daily" ? `assets/video/girl-${g.id}-v-img.mp4?v=2`
  : (TIER_VID[k] || []).includes(g.id) ? `assets/video/girl-${g.id}-v-${k}.mp4?v=2` : "";
const outfitVid = g => tierVid(g, wornTier(g.id));
const bkImg = g => g.bikini;
const TIER_LINE = {
  lounge:"这身是为今晚挑的，陪我久一点。", v3:"招牌造型，只给你看全套。",
  x:"……这套只在家里穿。（脸红）", bikini:"第一次穿给你看…不许乱看哦（脸红）"
};
/* 私密相册：主图 + 私房照 + 两套旧造型；0 号免费，其余 120 解锁 */
const albumOf = g => [
  { img:g.v3,     t:"主形象",   free:true },
  { img:g.x,      t:"私房照",   free:false },
  { img:g.lounge, t:"蓝调沙龙", free:false },
  { img:g.img2,   t:g.outfit2,  free:false }
];
const albumOwned = (gid, i) => i === 0 || ((S.owned.album || {})[gid] || []).includes(i);
const albumCount = gid => albumOf(girl(gid)).filter((_, i) => albumOwned(gid, i)).length;
const shotsOf = gid => {
  const n = (S.shots || {})[gid] || 0, g = girl(gid);
  const pool = [g.v3, g.lounge, g.x, g.bikini].filter(Boolean);
  return Array.from({ length:n }, (_, i) => ({ img:pool[i % pool.length], t:`写真 · 第 ${i + 1} 张` }));
};
const bgOf = () => BGS.find(b => b.id === S.bg) || BGS[0];
