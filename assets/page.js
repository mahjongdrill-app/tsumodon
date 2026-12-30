/* ページの動き。動きを減らす設定の端末と「動きを止める」を押したときは、すべて止まる */
(() => {
  const root = document.documentElement, $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let still = calm.matches;
  root.classList.add('js');

  /* ---------- 画面に入ったら現れる／画面の外の動きは止めて電池を節約 ---------- */
  const show = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); show.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('.rv').forEach((el) => show.observe(el));
  const live = new IntersectionObserver((list) => list.forEach((e) => e.target.classList.toggle('off', !e.isIntersecting)));
  $$('.live').forEach((el) => live.observe(el));

  /* ---------- 役満の映像：見えている間だけ流す ---------- */
  const films = $$('video');
  const run = (v) => { if (!still && v.dataset.seen === '1') v.play().catch(() => { /* 省電力などで自動再生できないときは、触れば再生する */ }); else v.pause(); };
  const watch = new IntersectionObserver((list) => list.forEach((e) => { e.target.dataset.seen = e.isIntersecting ? '1' : '0'; run(e.target); }), { threshold: 0.25 });
  films.forEach((v) => { watch.observe(v); v.addEventListener('click', () => { if (v.paused) v.play().catch(() => {}); else v.pause(); }); });

  /* ---------- キャラ：触るたびに表情が変わって跳ねる ---------- */
  const SHEET = ['happy', 'normal', 'wow', 'wink', 'star', 'sad'], FACES = ['wow', 'wink', 'star', 'sad', 'happy']; // SHEET は絵の中の並び順、FACES は触ったときの順番
  $$('.cast button').forEach((b) => {
    const img = b.querySelector('.face'); let i = -1, back = 0;
    const face = (f) => { img.style.setProperty('--f', SHEET.indexOf(f)); b.dataset.face = f; };
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { clearTimeout(back); face('wink'); } });
    b.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { clearTimeout(back); back = setTimeout(() => face('happy'), 500); } });
    b.addEventListener('click', () => {
      i = (i + 1) % FACES.length; face(FACES[i]); clearTimeout(back); back = setTimeout(() => face('happy'), 2600);
      if (still) return;
      const sad = FACES[i] === 'sad';
      img.animate(sad ? [{ transform: 'none' }, { transform: 'translateX(-5px) rotate(-4deg)' }, { transform: 'translateX(5px) rotate(4deg)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }]
        : [{ transform: 'scale(1.12,.84)' }, { transform: 'translateY(-34px) scale(.94,1.08) rotate(5deg)', offset: 0.4 }, { transform: 'scale(1.1,.88)', offset: 0.75 }, { transform: 'none' }], { duration: sad ? 420 : 560, easing: 'ease-out' });
      for (let n = 0; n < 8; n++) {
        const p = document.createElement('i'), a = (n / 8) * Math.PI * 2; b.append(p);
        p.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * 74}px),calc(-50% + ${Math.sin(a) * 66}px)) scale(.2)`, opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = () => p.remove();
      }
    });
  });

  /* ---------- 動きを止める／動かす ---------- */
  const button = document.getElementById('motion');
  const apply = () => { root.classList.toggle('still', still); if (button) button.textContent = still ? button.dataset.on : button.dataset.off; films.forEach(run); if (still) $$('.rv').forEach((el) => el.classList.add('in')); };
  if (button) button.addEventListener('click', () => { still = !still; apply(); });
  calm.addEventListener('change', () => { still = calm.matches; apply(); });
  apply();
})();
