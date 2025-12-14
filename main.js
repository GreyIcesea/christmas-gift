const $ = (id) => document.getElementById(id);

const fx = $("fx");
const ctx = fx.getContext("2d", { alpha: true });

const card = $("card");
const openBtn = $("openBtn");
const closeBtn = $("closeBtn");

const toName = $("toName");
const headline = $("headline");
const subline = $("subline");

const ornaments = Array.from(document.querySelectorAll(".ornament"));
const progress = $("progress");

const gift = $("gift");
const giftBtn = $("giftBtn");

const msgTitle = $("msgTitle");
const msgText = $("msgText");

const toast = $("toast");
const drawBtn = $("drawBtn");
const shareBtn = $("shareBtn");

const nameInput = $("nameInput");
const makeLinkBtn = $("makeLinkBtn");

const params = new URLSearchParams(location.search);
const nameParam = (params.get("name") || "").trim();

const who = nameParam || "你";
toName.textContent = who;
headline.textContent = `给 ${who} 的圣诞卡片`;

let lit = 0;
let giftOpened = false;

/** Toast */
let toastTimer = null;
function showToast(text){
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 1200);
}

/** 卡片开合 */
function openCard(){
  card.classList.add("open");
  showToast("卡片打开了");
}
function closeCard(){
  card.classList.remove("open");
  showToast("卡片合上了");
}

openBtn.addEventListener("click", openCard);
closeBtn.addEventListener("click", closeCard);

// 键盘辅助
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeCard();
});

/** 点亮树 */
function updateProgress(){
  progress.textContent = `${lit}/${ornaments.length}`;
  if (lit === ornaments.length){
    subline.textContent = "树亮了。现在拆礼物，会更顺手。";
    msgTitle.textContent = "恭喜";
    msgText.textContent = "你把这棵树点亮了。接下来发生的事，算你应得的。";
    burstConfetti(1.0);
    showToast("点亮完成");
  } else {
    subline.textContent = "先做两件事：点亮树，再拆礼物。";
  }
}

ornaments.forEach((btn) => {
  btn.addEventListener("click", () => {
    if (!btn.classList.contains("on")){
      btn.classList.add("on");
      lit += 1;
      burstConfetti(0.35);
    } else {
      btn.classList.remove("on");
      lit -= 1;
    }
    updateProgress();
  });
});

updateProgress();

/** 礼物 */
function revealGift(){
  if (!giftOpened){
    giftOpened = true;
    gift.classList.add("open");
    msgTitle.textContent = "礼物内容";
    msgText.textContent = `${who}，今年辛苦了。接下来这段时间，麻烦你对自己好一点。`;
    burstConfetti(0.9);
    showToast("礼物拆开了");
  } else {
    // 二次点击：换一句更“恶搞但不土”
    const extra = [
      "另外：如果你现在笑了一下，那就算我赢。",
      "另外：别太用力认真，圣诞就是用来偷懒的。",
      "另外：允许你今天稍微任性一点点。",
      "另外：我刚刚偷偷把你的烦恼缩小了 1%（有效期到明天）。"
    ];
    msgTitle.textContent = "追加一条";
    msgText.textContent = extra[Math.floor(Math.random()*extra.length)];
    burstConfetti(0.45);
  }
}

gift.addEventListener("click", revealGift);
giftBtn.addEventListener("click", revealGift);

/** 抽一句（更像人写的短句，不用emoji、不报错） */
const lines = [
  "祝你这段时间：睡得更稳，烦恼更轻。",
  "愿你今年的遗憾，明年都能用别的方式补回来。",
  "你已经做得很好了，别被“应该”绑架。",
  "希望你身边的好事，能来得再理直气壮一点。",
  "愿你总能遇到，愿意认真听你说话的人。",
  "圣诞快乐。也祝你每个普通的日子都不太难。"
];

drawBtn.addEventListener("click", () => {
  const pick = lines[Math.floor(Math.random()*lines.length)];
  msgTitle.textContent = "抽到一句";
  msgText.textContent = pick;
  burstConfetti(0.3);
  showToast("已更新一句");
});

/** 分享：优先系统分享，退化到复制链接 */
shareBtn.addEventListener("click", async () => {
  const url = location.href;
  try{
    if (navigator.share){
      await navigator.share({ title: "一张圣诞卡片", text: "点开就知道，不长。", url });
      showToast("已唤起分享");
    } else {
      await navigator.clipboard.writeText(url);
      showToast("链接已复制");
    }
  } catch {
    // 用户取消也算正常
    showToast("没关系，随时再发");
  }
});

/** 生成专属链接 */
makeLinkBtn.addEventListener("click", async () => {
  const n = (nameInput.value || "").trim();
  const base = `${location.origin}${location.pathname}`;
  const url = n ? `${base}?name=${encodeURIComponent(n)}` : base;

  try{
    await navigator.clipboard.writeText(url);
    showToast("专属链接已复制");
  } catch {
    // 兼容极少数环境
    prompt("复制这个链接：", url);
  }
});

/** ========== Canvas 氛围：雪 + 彩纸（不土、不重） ========== */
let W = 0, H = 0, DPR = 1;
function resize(){
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = Math.floor(window.innerWidth * DPR);
  H = Math.floor(window.innerHeight * DPR);
  fx.width = W;
  fx.height = H;
}
window.addEventListener("resize", resize);
resize();

const snow = [];
const confetti = [];

function rand(min, max){ return min + Math.random()*(max-min); }

function seedSnow(){
  snow.length = 0;
  const count = Math.floor(Math.min(140, Math.max(70, window.innerWidth/8)));
  for (let i=0;i<count;i++){
    snow.push({
      x: rand(0, W),
      y: rand(0, H),
      r: rand(0.8, 2.2) * DPR,
      vy: rand(0.35, 1.15) * DPR,
      vx: rand(-0.25, 0.25) * DPR,
      a: rand(0.15, 0.45)
    });
  }
}
seedSnow();

function burstConfetti(power=0.6){
  const n = Math.floor(32 * power);
  for (let i=0;i<n;i++){
    confetti.push({
      x: (W/2) + rand(-120,120)*DPR,
      y: (H/2) + rand(-80,80)*DPR,
      vx: rand(-2.6, 2.6)*DPR,
      vy: rand(-4.2, -1.8)*DPR,
      g: rand(0.06, 0.12)*DPR,
      life: rand(45, 90),
      rot: rand(0, Math.PI),
      vr: rand(-0.18, 0.18),
      w: rand(4, 8)*DPR,
      h: rand(2, 5)*DPR,
      t: Math.random() // 用来变换色相（不用固定“彩虹土味”）
    });
  }
}

function draw(){
  ctx.clearRect(0,0,W,H);

  // 雪
  for (const s of snow){
    s.y += s.vy;
    s.x += s.vx + Math.sin((s.y/H)*Math.PI*2) * 0.12*DPR;
    if (s.y > H + 10*DPR){ s.y = -10*DPR; s.x = rand(0,W); }
    if (s.x < -10*DPR) s.x = W + 10*DPR;
    if (s.x > W + 10*DPR) s.x = -10*DPR;

    ctx.globalAlpha = s.a;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI*2);
    ctx.fillStyle = "rgba(255,255,255,1)";
    ctx.fill();
  }

  // 彩纸（很克制）
  ctx.globalAlpha = 1;
  for (let i=confetti.length-1;i>=0;i--){
    const c = confetti[i];
    c.x += c.vx;
    c.y += c.vy;
    c.vy += c.g;
    c.rot += c.vr;
    c.life -= 1;

    const fade = Math.max(0, Math.min(1, c.life/30));
    ctx.globalAlpha = 0.65 * fade;

    // 轻柔的“暖色系”插值（避免土味高饱和）
    const a = 0.22 + 0.25*c.t;
    const b = 0.18 + 0.18*(1-c.t);
    ctx.fillStyle = `rgba(255, 216, 166, ${a})`;
    if (c.t > 0.55) ctx.fillStyle = `rgba(255, 183, 200, ${a})`;
    if (c.t < 0.18) ctx.fillStyle = `rgba(174, 247, 211, ${b})`;

    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillRect(-c.w/2, -c.h/2, c.w, c.h);
    ctx.restore();

    if (c.life <= 0 || c.y > H + 40*DPR) confetti.splice(i,1);
  }

  ctx.globalAlpha = 1;
  requestAnimationFrame(draw);
}
draw();
