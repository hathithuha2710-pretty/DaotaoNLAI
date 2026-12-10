// Hiệu ứng vui chủ đề robot/AI: khởi động, robot chào, chữ gõ, tia sáng khi bấm,
// mắt nhìn theo, mạng nơ-ron, thẻ nảy, vạch quét, robot đổi biểu cảm khi tìm kiếm.
// Tất cả tự tắt khi người dùng bật "giảm chuyển động" trong hệ điều hành.
(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => motion.matches;
  const session = {
    get(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch {} },
  };

  function robot() {
    return `<svg class="bot" viewBox="0 0 120 150" aria-hidden="true" focusable="false">
<line x1="60" y1="10" x2="60" y2="24" class="bot-line"/><circle cx="60" cy="9" r="6" class="bot-bulb"/>
<rect x="12" y="44" width="10" height="22" rx="5" class="bot-ear"/><rect x="98" y="44" width="10" height="22" rx="5" class="bot-ear"/>
<rect x="34" y="92" width="52" height="44" rx="16" class="bot-body"/><circle cx="60" cy="113" r="7" class="bot-heart"/>
<rect x="22" y="97" width="11" height="28" rx="5.5" class="bot-body"/>
<g class="bot-arm"><rect x="87" y="97" width="11" height="28" rx="5.5" class="bot-body"/><circle cx="92.5" cy="127" r="7" class="bot-hand"/></g>
<rect x="18" y="22" width="84" height="68" rx="24" class="bot-head"/>
<rect x="28" y="34" width="64" height="42" rx="15" class="bot-screen"/>
<g class="bot-eyes"><circle cx="46" cy="53" r="8" class="bot-eye"/><circle cx="74" cy="53" r="8" class="bot-eye"/>
<g class="bot-look"><g class="bot-pupils"><circle cx="46" cy="53" r="3.6" class="bot-pupil"/><circle cx="74" cy="53" r="3.6" class="bot-pupil"/></g></g></g>
<path d="M39 56 Q46 46 53 56 M67 56 Q74 46 81 56" class="bot-happy-eyes"/>
<path d="M50 66 Q60 72 70 66" class="bot-mouth bot-mouth-idle"/>
<path d="M47 63 Q60 76 73 63 Z" class="bot-mouth bot-mouth-happy"/>
<path d="M51 68 Q55.5 64 60 68 Q64.5 72 69 68" class="bot-mouth bot-mouth-think"/>
</svg>`;
  }
  const setMood = (el, mood) => { if (el && el.dataset.mood !== mood) el.dataset.mood = mood; };

  // A. Robot khởi động: thanh pin đầy dần, mắt sáng lên rồi trang hiện ra (một lần mỗi phiên).
  let booted = Promise.resolve();
  if (!reduced() && !session.get('bot-boot')) {
    session.set('bot-boot', '1');
    const overlay = document.createElement('div');
    overlay.id = 'robot-boot';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML = `<div class="boot-bot bot-wrap asleep" data-mood="idle">${robot()}</div><p>Đang khởi động… 🔋</p><div class="boot-battery"><i></i></div>`;
    document.body.append(overlay);
    booted = new Promise(resolve => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        overlay.classList.add('leaving');
        setTimeout(() => { overlay.remove(); resolve(); }, 450);
      };
      setTimeout(() => { overlay.querySelector('.boot-bot').classList.remove('asleep'); overlay.classList.add('awake'); }, 1200);
      setTimeout(finish, 1900);
      overlay.addEventListener('click', finish);
    });
  }

  // A. Chữ gõ như máy cho tiêu đề trang chủ.
  function typeTitle(h1) {
    if (!h1 || reduced()) return;
    const em = h1.querySelector('em');
    const first = [...h1.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
    const second = em ? em.textContent.trim() : '';
    h1.setAttribute('aria-label', `${first} ${second}`.trim());
    h1.classList.add('typing');
    const overlay = document.createElement('span');
    overlay.className = 'type-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML = '<span class="t1"></span><br><em class="t2"></em>';
    const caret = document.createElement('span');
    caret.className = 'type-caret';
    h1.append(overlay);
    const t1 = overlay.querySelector('.t1'), t2 = overlay.querySelector('.t2');
    const steps = [...[...first].map(c => [t1, c]), ...[...second].map(c => [t2, c])];
    let i = 0;
    t1.append(caret);
    const timer = setInterval(() => {
      if (!h1.isConnected || i >= steps.length) {
        clearInterval(timer);
        setTimeout(() => { overlay.remove(); h1.classList.remove('typing'); h1.removeAttribute('aria-label'); }, 1400);
        return;
      }
      const [target, char] = steps[i++];
      if (caret.parentNode !== target) target.append(caret);
      caret.before(char);
    }, 55);
  }

  // A. Robot ló lên từ góc banner, chớp mắt, vẫy tay, nói lời chào rồi thu nhỏ vào góc.
  function heroBot(hero) {
    if (hero.querySelector('.hero-bot')) return;
    hero.classList.add('has-bot');
    const bot = document.createElement('button');
    bot.type = 'button';
    bot.className = 'hero-bot bot-wrap';
    bot.dataset.mood = 'idle';
    bot.setAttribute('aria-label', 'Robot AI: Xin chào! Cùng khám phá AI nhé!');
    bot.innerHTML = `<span class="bot-bubble">Xin chào! Cùng khám phá AI nhé!</span>${robot()}`;
    hero.append(bot);
    const wave = () => {
      if (reduced()) { bot.classList.add('talking'); }
      else { bot.classList.remove('waving'); void bot.offsetWidth; bot.classList.add('waving', 'talking'); }
      clearTimeout(bot.talkTimer);
      bot.talkTimer = setTimeout(() => bot.classList.remove('talking'), 2800);
    };
    bot.addEventListener('click', wave);
    bot.addEventListener('animationend', e => { if (e.animationName === 'bot-wave') bot.classList.remove('waving'); });
    if (reduced() || session.get('bot-hello')) { bot.classList.add('peek', 'docked'); return; }
    session.set('bot-hello', '1');
    booted.then(() => {
      if (!bot.isConnected) return;
      requestAnimationFrame(() => requestAnimationFrame(() => bot.classList.add('peek')));
      setTimeout(wave, 750);
      setTimeout(() => bot.classList.add('docked'), 3800);
      typeTitle(hero.querySelector('h1'));
    });
  }

  // B. Mạng nơ-ron: chấm nối dây; rê chuột tới đâu, chấm gần đó sáng lên và nối tới con trỏ.
  function neural(host) {
    if (host.querySelector(':scope > canvas.neural')) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'neural';
    canvas.setAttribute('aria-hidden', 'true');
    host.prepend(canvas);
    host.classList.add('has-neural');
    const ctx = canvas.getContext('2d');
    let width = 0, height = 0, nodes = [], pointer = null, frame = 0, visible = true;
    function draw() {
      ctx.clearRect(0, 0, width, height);
      const dark = document.documentElement.dataset.theme === 'dark';
      const base = dark ? '255,210,63' : '160,115,0', glow = dark ? '126,240,196' : '20,170,120';
      const reach = 115, pull = 150;
      for (let a = 0; a < nodes.length; a++) {
        for (let b = a + 1; b < nodes.length; b++) {
          const d = Math.hypot(nodes[a].x - nodes[b].x, nodes[a].y - nodes[b].y);
          if (d < reach) {
            ctx.strokeStyle = `rgba(${base},${(1 - d / reach) * (dark ? .2 : .17)})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(nodes[a].x, nodes[a].y); ctx.lineTo(nodes[b].x, nodes[b].y); ctx.stroke();
          }
        }
      }
      for (const n of nodes) {
        const d = pointer ? Math.hypot(n.x - pointer.x, n.y - pointer.y) : Infinity;
        if (d < pull) {
          ctx.strokeStyle = `rgba(${glow},${(1 - d / pull) * .85})`;
          ctx.lineWidth = 1.3;
          ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(pointer.x, pointer.y); ctx.stroke();
          ctx.fillStyle = `rgba(${glow},.95)`;
          ctx.beginPath(); ctx.arc(n.x, n.y, 3.4, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = `rgba(${base},${dark ? .5 : .38})`;
          ctx.beginPath(); ctx.arc(n.x, n.y, 1.9, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    function resize() {
      const rect = host.getBoundingClientRect(), ratio = Math.min(devicePixelRatio || 1, 2);
      width = rect.width; height = rect.height;
      canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.max(14, Math.min(70, Math.round(width * height / 9000)));
      if (nodes.length !== count) nodes = Array.from({length: count}, () => ({x: Math.random() * width, y: Math.random() * height, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3}));
      draw();
    }
    function tick() {
      frame = 0;
      if (!canvas.isConnected) { sizeWatch.disconnect(); viewWatch?.disconnect(); return; }
      for (const n of nodes) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
      }
      draw();
      if (visible && !reduced() && !document.hidden) frame = requestAnimationFrame(tick);
    }
    const start = () => { if (!frame && !reduced()) frame = requestAnimationFrame(tick); };
    const sizeWatch = new ResizeObserver(resize);
    sizeWatch.observe(host);
    const viewWatch = 'IntersectionObserver' in window ? new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }) : null;
    viewWatch?.observe(host);
    host.addEventListener('pointermove', e => {
      const rect = canvas.getBoundingClientRect();
      pointer = {x: e.clientX - rect.left, y: e.clientY - rect.top};
      if (reduced()) draw(); else start();
    }, {passive: true});
    host.addEventListener('pointerleave', () => { pointer = null; if (reduced()) draw(); });
    document.addEventListener('visibilitychange', start);
    start();
  }

  // Nền: các đốm màu mint và vàng trôi chậm phía sau nội dung.
  const blobs = document.createElement('div');
  blobs.className = 'bg-blobs';
  blobs.setAttribute('aria-hidden', 'true');
  blobs.innerHTML = '<span></span><span></span><span></span><span></span>';
  document.body.prepend(blobs);

  // B. Tia sáng, ngôi sao và bánh răng bung ra ở chỗ bấm.
  const fx = document.createElement('div');
  fx.className = 'fx-layer';
  fx.setAttribute('aria-hidden', 'true');
  document.body.append(fx);
  addEventListener('pointerdown', e => {
    if (reduced() || e.button > 0) return;
    const count = 9;
    for (let i = 0; i < count; i++) {
      const kind = ['star', 'gear', 'dot'][i % 3];
      const spark = document.createElement('span');
      spark.className = `fx fx-${kind} ${i % 2 ? 'fx-sun' : 'fx-mint'}`;
      spark.textContent = kind === 'star' ? '✦' : kind === 'gear' ? '⚙︎' : '';
      spark.style.left = `${e.clientX}px`;
      spark.style.top = `${e.clientY}px`;
      fx.append(spark);
      const angle = Math.PI * 2 * i / count + Math.random() * .6, distance = 34 + Math.random() * 42;
      spark.animate([
        {transform: 'translate(-50%,-50%) scale(.4) rotate(0deg)', opacity: 1},
        {transform: `translate(calc(-50% + ${Math.cos(angle) * distance}px), calc(-50% + ${Math.sin(angle) * distance}px)) scale(1) rotate(${(Math.random() - .5) * 320}deg)`, opacity: 0},
      ], {duration: 620 + Math.random() * 260, easing: 'cubic-bezier(.2,.7,.3,1)'}).onfinish = () => spark.remove();
    }
  }, {passive: true});

  // B. Mắt robot nhìn theo chuột (trên điện thoại: theo ngón tay).
  let pointer = null, eyeFrame = 0;
  function updateEyes() {
    eyeFrame = 0;
    if (!pointer) return;
    document.querySelectorAll('.bot-look').forEach(look => {
      const box = look.ownerSVGElement.getBoundingClientRect();
      if (!box.width) return;
      const dx = pointer.x - (box.left + box.width / 2), dy = pointer.y - (box.top + box.height * 53 / 150);
      const d = Math.hypot(dx, dy) || 1, m = Math.min(3.3, d / 30);
      look.style.transform = `translate(${(dx / d * m).toFixed(2)}px, ${(dy / d * m).toFixed(2)}px)`;
    });
  }
  const track = e => { pointer = {x: e.clientX, y: e.clientY}; if (!eyeFrame) eyeFrame = requestAnimationFrame(updateEyes); };
  addEventListener('pointermove', track, {passive: true});
  addEventListener('pointerdown', track, {passive: true});

  // C. Vạch quét như camera AI khi thẻ bài học hiện ra.
  const scanWatch = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach((e, i) => {
      e.target.style.setProperty('--scan-delay', `${i * 110}ms`);
      e.target.classList.add('scan');
      scanWatch.unobserve(e.target);
    });
  }, {threshold: .3}) : null;

  // C. Robot đổi biểu cảm: cười khi tìm thấy, gãi đầu khi chưa tìm thấy.
  function miniBot(container, before) {
    const bot = document.createElement('span');
    bot.className = 'mini-bot bot-wrap';
    bot.dataset.mood = 'idle';
    bot.innerHTML = robot();
    container.insertBefore(bot, before || null);
    return bot;
  }
  function moods() {
    const list = document.querySelector('.list-search');
    if (list) {
      const bot = list.querySelector('.mini-bot') || miniBot(list);
      const hasQuery = list.querySelector('input')?.value.trim();
      setMood(bot, document.querySelector('#results .empty') ? 'think' : hasQuery ? 'happy' : 'idle');
    }
    const field = document.querySelector('.search-field');
    if (field) {
      const bot = field.querySelector('.mini-bot') || miniBot(field, field.querySelector('.close-search'));
      const results = document.querySelector('.search-results');
      const hasQuery = field.querySelector('input')?.value.trim();
      setMood(bot, results?.querySelector('.search-empty') ? 'think' : hasQuery && results?.querySelector('.search-hit') ? 'happy' : 'idle');
    }
  }

  function enhance() {
    document.querySelectorAll('.home-hero, .page-heading').forEach(neural);
    const hero = document.querySelector('.home-hero');
    if (hero) heroBot(hero);
    document.querySelectorAll('.lesson-card:not([data-scan])').forEach(card => {
      card.dataset.scan = '1';
      if (!reduced()) scanWatch?.observe(card);
    });
    document.querySelectorAll('.robot-slot:not(.filled)').forEach(slot => {
      slot.classList.add('filled');
      slot.innerHTML = `<span class="slot-bot bot-wrap" data-mood="${slot.dataset.mood || 'think'}">${robot()}</span>`;
    });
    moods();
  }
  let pending = 0;
  new MutationObserver(() => { if (!pending) pending = requestAnimationFrame(() => { pending = 0; enhance(); }); })
    .observe(document.body, {childList: true, subtree: true});
  document.addEventListener('input', e => { if (e.target.closest('.list-search, .search-field')) requestAnimationFrame(moods); });
  enhance();
})();
