/* 「하루 in 도쿄」 소개 사이트 — 동작. 글과 그림은 data.js에서 고친다 */
(() => {
  const D = 하루, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const src = (d, n) => `${D.그림경로}${d}/${n}.webp`, AV = D.그림경로 + "av.webp";
  const el = (tag, html, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; };
  const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
  const swap = (e, c = "swap") => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const esc = s => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  /* 일본어는 일본어 글꼴로, (*뜻*)은 작게 */
  const rich = s => esc(s)
    .replace(/[\u3040-\u30ff\u4e00-\u9fff々][\u3040-\u30ff\u4e00-\u9fff々ー、。！？]*/g, m => `<span class="jp">${m}</span>`)
    .replace(/\(\*(.+?)\*\)/g, `<small class="gloss">($1)</small>`);
  const face = n => D.초점[n] || [50, 25];
  /* 그림이 잘릴 때 하루 얼굴이 보이는 자리에 오게 맞춘다 */
  const aim = (im, n, ty = .34) => {
    const r = im.parentNode.getBoundingClientRect(); if (!r.height) return;
    const [fx, fy] = face(n), c = r.width / r.height, R = D.비율; let px = 50, py = 30;
    if (c < R) { const b = c / R; px = clamp((fx / 100 - b / 2) / (1 - b)) * 100; }
    else if (c > R) { const b = R / c; py = clamp((fy / 100 - b * ty) / (1 - b)) * 100; }
    im.style.objectPosition = `${px}% ${py}%`;
  };

  /* 글 채우기 */
  $$("[data-t]").forEach(e => e.textContent = e.dataset.t.split(".").reduce((o, k) => o[k], D));
  $$("[data-crack]").forEach(a => { a.href = D.크랙주소; a.addEventListener("click", e => { if (D.크랙주소 === "#") { e.preventDefault(); toast(D.공개전); } }); });
  $("#nav nav").innerHTML = D.nav.map(([id, jp, kr]) => `<a href="#${id}" data-id="${id}"><b>${jp}</b><small>${kr}</small></a>`).join("");
  $(".tape div").innerHTML = Array(4).fill(D.띠).flat().map(t => `<span>${t}</span>`).join("");
  $(".air div").innerHTML = `<p>${Array(6).fill(D.항공띠).flat().map(t => `<span>${t}</span>`).join("")}</p>`;
  $$(".sec").forEach(s => { const g = $(".ghost", s), k = $(".kick span", s); if (g && k) g.textContent = (k.textContent + "　").repeat(5); });
  const chars = (e, text) => { let i = 0; e.innerHTML = text.split(" ").map(w => `<span class="w">${[...w].map(c => `<span style="--i:${i++}">${c}</span>`).join("")}</span>`).join(" "); };
  $$(".split").forEach(e => chars(e, e.textContent));

  /* ── 효과음: 파일 없이 만들어 낸다. 유리 종 · 마림바 · 물방울 · 종이 소리에 잔향을 입힌다. 처음 누르기 전에는 나지 않는다 ── */
  const SFX = (() => {
    let ac, out, wet, hiss, on = true, ok = false, n = 0; try { on = localStorage.getItem("haru-snd") !== "0"; } catch {}
    const P = [1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093], UP = [0, 2, 3, 4, 5, 4, 3, 2];   // 도 레 미 솔 라 도. 5음 음계라 어느 음이 나도 어울린다
    const boot = () => {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const cp = ac.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 3; cp.connect(ac.destination);
      out = ac.createGain(); out.gain.value = 1.5; out.connect(cp);
      const len = ac.sampleRate * 1.9 | 0, ir = ac.createBuffer(2, len, ac.sampleRate);   // 잔향: 잦아드는 잡음으로 만든 울림
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let k = 0; k < len; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / len) ** 3.4; }
      const cv = ac.createConvolver(), lp = ac.createBiquadFilter(); cv.buffer = ir; lp.type = "lowpass"; lp.frequency.value = 6000;
      wet = ac.createGain(); wet.gain.value = .3; wet.connect(cv).connect(lp).connect(cp);
      hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const h = hiss.getChannelData(0); for (let k = 0; k < h.length; k++) h[k] = Math.random() * 2 - 1;
    };
    const bus = (g, rv) => { const v = ac.createGain(); v.gain.value = g; v.connect(out); if (rv) { const s = ac.createGain(); s.gain.value = rv; v.connect(s).connect(wet); } return v; };
    const part = (dst, f, t, d, lv, f2) => { const o = ac.createOscillator(), p = ac.createGain(); o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d * .7); p.gain.setValueAtTime(.0001, t); p.gain.exponentialRampToValueAtTime(lv, t + .005); p.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(p).connect(dst); o.start(t); o.stop(t + d + .05); };
    /* 유리 종: 바탕음에 금속성 배음 둘 */
    const bell = (f, t0 = 0, d = .9, g = .1, rv = 1) => { const t = ac.currentTime + t0, v = bus(g, rv); part(v, f, t, d, 1); part(v, f * 2.76, t, d * .42, .26); part(v, f * 5.4, t, d * .2, .1); };
    /* 마림바: 짧고 동그란 소리 */
    const mallet = (f, t0 = 0, d = .2, g = .1, rv = .5) => { const t = ac.currentTime + t0, v = bus(g, rv); part(v, f, t, d, 1); part(v, f * 4, t, d * .22, .16); };
    /* 물방울: 음이 톡 미끄러진다 */
    const drop = (f, f2, t0 = 0, d = .12, g = .1, rv = .4) => part(bus(g, rv), f, ac.currentTime + t0, d, 1, f2);
    /* 바람 · 종이: 걸러 낸 잡음 */
    const air = (t0, d, g, f, f2, q = 1, rv = .3) => { const t = ac.currentTime + t0, s = ac.createBufferSource(), bp = ac.createBiquadFilter(), p = ac.createGain(); s.buffer = hiss; s.loop = true; bp.type = "bandpass"; bp.Q.value = q; bp.frequency.setValueAtTime(f, t); bp.frequency.exponentialRampToValueAtTime(f2, t + d); p.gain.setValueAtTime(.0001, t); p.gain.exponentialRampToValueAtTime(1, t + d * .35); p.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(bp).connect(p).connect(bus(g, rv)); s.start(t, Math.random() * .5); s.stop(t + d + .05); };
    const play = fn => () => { if (!on || !ok || document.hidden) return; try { if (ac.state === "suspended") ac.resume(); fn(); } catch (e) { console.warn("sfx", e); } };
    return {
      get on() { return on; },
      set(v) { on = v; try { localStorage.setItem("haru-snd", v ? "1" : "0"); } catch {} },
      unlock() { if (ok) return; try { boot(); ac.resume(); ok = true; } catch {} },
      pop: play(() => { drop(560, 1120, 0, .1, .1); bell(P[4], .03, .45, .022); }),                                   // 말풍선 · 알림
      send: play(() => { air(0, .2, .05, 900, 5200, .9); mallet(P[1], .02, .16, .07); mallet(P[3], .1, .3, .08); }),   // 보내기
      tick: play(() => mallet(P[UP[n++ % UP.length]], 0, .2, .085)),                                                    // 고르기: 누를 때마다 한 음씩 오르내린다
      station: play(() => { bell(P[2], 0, .7, .075); bell(P[0], .17, 1, .075); }),                                      // 역 바꾸기: 딩동
      key: play(() => air(0, .03, .05, 3400, 2400, 2.5, 0)),                                                            // 타자
      flap: play(() => air(0, .04, .08, 2400, 1100, 2, .1)),                                                            // 전광판
      page: play(() => { air(0, .3, .13, 600, 3800, .8); air(.06, .2, .055, 2600, 6400, 1.2); }),                        // 종이 넘기기
      stamp: play(() => { drop(170, 58, 0, .17, .18, .15); air(0, .05, .05, 1000, 500, 1); bell(P[2], .07, .7, .04); bell(P[4], .15, .9, .03); }),   // 도장
      shutter: play(() => { air(0, .03, .12, 3600, 2200, 1.4, .1); air(.075, .05, .09, 2000, 1200, 1.4, .1); bell(P[5], .1, .5, .016); }),         // 사진
      like: play(() => { bell(P[2], 0, .5, .07); bell(P[4], .09, .6, .07); bell(P[5], .18, .9, .06); }),                // 하트
      chime: play(() => [523.25, 659.25, 783.99, 1046.5].forEach((f, k) => bell(f, k * .2, 1.7, .11, 1.3))),            // 도착 안내 종
      open: play(() => { air(0, 1.1, .06, 400, 5200, .6, .6); P.forEach((f, k) => bell(f, .08 + k * .055, .9, .035, 1.2)); bell(P[5] * 1.5, .46, 1.4, .03, 1.4); }),   // 문이 열린다
    };
  })();
  const sndBtns = $$(".snd");
  const sndShow = () => sndBtns.forEach(b => { b.setAttribute("aria-pressed", SFX.on); b.setAttribute("aria-label", SFX.on ? "소리 끄기" : "소리 켜기"); });
  sndBtns.forEach(b => b.addEventListener("click", e => { e.stopPropagation(); SFX.unlock(); SFX.set(!SFX.on); sndShow(); SFX.pop(); BGM.master(SFX.on); }));
  sndShow();
  addEventListener("pointerdown", () => SFX.unlock(), { once: true });

  /* ── 노래: 주제곡. 들어올 때 첫 곡이 나오고, 끝나면 다음 곡으로 넘어간다. 곡과 글은 data.js의 「노래」 ── */
  const BGM = (() => {
    const N = D.노래, L = N.곡, a = new Audio(), song = $("#song"), np = $("#nav .np"), VOL = .66, ms = navigator.mediaSession;
    const IC = { pl: `<path class="i-pl" d="M8.2 5.3v13.4L19 12z"/><path class="i-pa" d="M7.4 5.5h3.3v13H7.4zm5.9 0h3.3v13h-3.3z"/>`, nx: `<path d="M6 5.6v12.8L15.4 12zM16.4 5.6h2.4v12.8h-2.4z"/>`, pv: `<path d="M18 5.6v12.8L8.6 12zM5.2 5.6h2.4v12.8H5.2z"/>` };
    const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, two = k => String(k).padStart(2, "0");
    const pic = (t, s = "") => `${D.그림경로}s/${t.그림}${s}.webp`, fmt = s => `${s / 60 | 0}:${two(s % 60 | 0)}`, eq = `<i class="eq"><i></i><i></i><i></i></i>`;
    let i = 0, loaded = false, warm = false, held = false, fadeT;
    a.preload = "none";
    $(".art", song).innerHTML = L.map((t, k) => `<img ${k ? "data-src" : `loading="lazy" src`}="${pic(t)}" alt="" draggable="false">`).join("") + `<span class="live">${eq}<b></b></span><span class="pp">${svg(IC.pl)}</span>`;
    $(".ctl", song).innerHTML = `<div class="ti"><b></b><small></small></div><div class="bt"><button class="pv" type="button" aria-label="이전 곡">${svg(IC.pv)}</button><button class="pl" type="button">${svg(IC.pl)}</button><button class="nx" type="button" aria-label="다음 곡">${svg(IC.nx)}</button></div><div class="bar"><span class="t0">0:00</span><div class="seek" role="slider" tabindex="0" aria-label="재생 위치" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div><span class="t1"></span></div>`;
    $(".tracks", song).innerHTML = L.map((t, k) => `<li><button type="button" data-i="${k}"><span class="no"><b>${two(k + 1)}</b>${eq}</span><img src="${pic(t, "s")}" alt="" loading="lazy"><span class="tx"><b>${t.일문}</b><small>${t.설명}</small></span><span class="len">${t.길이}</span></button></li>`).join("");
    $(".by", song).textContent = N.덧붙임;
    np.innerHTML = `<button class="np-t" type="button"><span class="disc"><img alt=""></span>${svg(IC.pl)}</button><a class="np-n" href="#song"><small>♪ ${D.구역.노래.일문}</small><b></b></a><button class="np-x" type="button" aria-label="다음 곡">${svg(IC.nx)}</button>`;
    const imgs = $$(".art img", song), rows = $$(".tracks li", song), seek = $(".seek", song);
    const paint = () => {
      const t = L[i], on = !a.paused && !warm, lab = on ? "노래 멈추기" : "노래 재생";
      document.body.classList.toggle("bgm", on); song.style.setProperty("--tone", t.색);
      imgs.forEach((im, k) => { if (k === i && im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; } im.classList.toggle("on", k === i); });
      rows.forEach((r, k) => r.classList.toggle("on", k === i));
      $(".ti b", song).textContent = t.일문; $(".ti small", song).textContent = `${t.읽기} · ${t.뜻}`;
      $(".live b", song).textContent = `${two(i + 1)} / ${two(L.length)}`;
      $(".t1", song).textContent = a.duration && isFinite(a.duration) ? fmt(a.duration) : t.길이;
      $(".np-n b", np).textContent = t.일문; const th = $(".np-t img", np); if (th.dataset.k !== String(i)) { th.dataset.k = i; th.src = pic(t, "s"); }
      [$(".art", song), $(".pl", song), $(".np-t", np)].forEach(b => b.setAttribute("aria-label", lab));
      if (ms && window.MediaMetadata) try { ms.metadata = new MediaMetadata({ title: t.일문, artist: D.제목, artwork: [{ src: pic(t, "s"), sizes: "480x270", type: "image/webp" }] }); } catch {}
    };
    const time = () => { const d = a.duration, p = d && isFinite(d) ? a.currentTime / d : 0; seek.style.setProperty("--p", p); seek.setAttribute("aria-valuenow", Math.round(p * 100)); $(".t0", song).textContent = fmt(a.currentTime); };
    const ramp = (to, dur) => { clearInterval(fadeT); const from = a.volume, t0 = performance.now(); fadeT = setInterval(() => { const p = clamp((performance.now() - t0) / dur); a.volume = clamp(from + (to - from) * p); if (p >= 1) clearInterval(fadeT); }, 50); };
    const load = k => { i = (k + L.length) % L.length; a.src = N.경로 + L[i].파일; loaded = true; };
    const go = () => { if (!loaded) load(i); warm = false; a.muted = false; if (!SFX.on) { SFX.set(true); sndShow(); } const p = a.play(); if (p) p.catch(() => {}); };
    const pick = k => { clearInterval(fadeT); a.volume = VOL; load(k); paint(); time(); go(); };
    const toggle = () => { if (a.paused || warm) { clearInterval(fadeT); a.volume = VOL; go(); } else a.pause(); };
    ["play", "pause", "loadedmetadata"].forEach(ev => a.addEventListener(ev, paint));
    a.addEventListener("timeupdate", time); a.addEventListener("ended", () => pick(i + 1));
    a.addEventListener("error", () => { if (loaded && !warm) toast(N.오류); });
    [$(".art", song), $(".pl", song), $(".np-t", np)].forEach(b => b.addEventListener("click", toggle));
    [$(".nx", song), $(".np-x", np)].forEach(b => b.addEventListener("click", () => pick(i + 1)));
    $(".pv", song).addEventListener("click", () => { if (a.currentTime > 4) { a.currentTime = 0; time(); } else pick(i - 1); });
    $(".tracks", song).addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const k = +b.dataset.i; k === i && loaded ? toggle() : pick(k); });
    const seekTo = e => { const r = seek.getBoundingClientRect(); if (a.duration && isFinite(a.duration)) { a.currentTime = clamp((e.clientX - r.left) / r.width) * a.duration; time(); } };
    seek.addEventListener("pointerdown", e => { seek.setPointerCapture(e.pointerId); seekTo(e); const up = () => { seek.removeEventListener("pointermove", seekTo); seek.removeEventListener("pointerup", up); }; seek.addEventListener("pointermove", seekTo); seek.addEventListener("pointerup", up); });
    seek.addEventListener("keydown", e => { const d = { ArrowRight: 5, ArrowLeft: -5 }[e.key]; if (d && a.duration) { a.currentTime = clamp(a.currentTime + d, 0, a.duration); time(); } });
    if (ms) try { ms.setActionHandler("play", toggle); ms.setActionHandler("pause", toggle); ms.setActionHandler("nexttrack", () => pick(i + 1)); ms.setActionHandler("previoustrack", () => pick(i - 1)); } catch {}
    paint();
    return {
      /* 누르는 순간에 소리 없이 한 번 틀어 둔다. 그래야 문이 열릴 때 폰에서도 노래가 나온다 */
      bless() { if (!SFX.on || loaded) return; load(0); warm = true; a.muted = true; const p = a.play(); if (p) p.then(() => { if (warm) a.pause(); }).catch(() => { warm = false; }); },
      enter() { if (!warm) return; warm = false; a.muted = false; a.volume = 0; if (a.paused) { try { a.currentTime = 0; } catch {} const p = a.play(); if (p) p.catch(() => {}); } paint(); ramp(VOL, 2600); },
      master(v) { if (!v) { held = !a.paused && !warm; warm = false; a.pause(); } else if (held) { held = false; go(); } },
    };
  })();

  /* ── 벚꽃잎: 화면 전체에 천천히 흩날린다 ── */
  const pc = $("#petals"), px = pc.getContext("2d"); let PW = 1, PH = 1, pd = 1, petals = [], wind = 0, petalRun = false;
  const pfit = () => { pd = Math.min(devicePixelRatio || 1, 2); PW = pc.width = innerWidth * pd; PH = pc.height = innerHeight * pd; };
  const petal = (top, x, y) => ({ x: x ?? Math.random() * PW, y: y ?? (top ? -20 * pd : Math.random() * PH), s: (5 + Math.random() * 7) * pd, vy: (.45 + Math.random() * 1.1) * pd, vx: (-.2 + Math.random() * .9) * pd, a: Math.random() * 6.3, va: (Math.random() - .5) * .05, f: Math.random() * 6.3, vf: .02 + Math.random() * .05, o: .5 + Math.random() * .45, c: ["#ffc4d8", "#ff9fbf", "#ffd9e5", "#fff"][Math.random() * 4 | 0], life: 0 });
  const petalDraw = () => {
    px.clearRect(0, 0, PW, PH); wind *= .96;
    for (const p of petals) {
      p.y += p.vy; p.x += p.vx + Math.sin(p.f) * .6 * pd + wind * pd; p.a += p.va; p.f += p.vf;
      if (p.burst) { p.vy += .05 * pd; p.life -= .012; }
      if (!p.burst && (p.y > PH + 30 || p.x > PW + 40 || p.x < -40)) Object.assign(p, petal(true), p.x > PW + 40 ? { x: -30 } : {});
      const s = p.s; px.save(); px.translate(p.x, p.y); px.rotate(p.a); px.scale(1, .25 + Math.abs(Math.cos(p.f)) * .75);
      px.globalAlpha = p.burst ? Math.max(0, Math.min(p.o, p.life)) : p.o; px.fillStyle = p.c;
      px.beginPath(); px.moveTo(0, -s); px.bezierCurveTo(s * .95, -s * .55, s * .7, s * .75, 0, s); px.bezierCurveTo(-s * .7, s * .75, -s * .95, -s * .55, 0, -s); px.fill(); px.restore();
    }
    petals = petals.filter(p => !p.burst || p.life > 0);
    if (!document.hidden) requestAnimationFrame(petalDraw); else petalRun = false;
  };
  const gust = (x, y, n = 30) => { if (calm) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = (2 + Math.random() * 7) * pd; petals.push({ ...petal(false, x * pd, y * pd), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2 * pd, burst: true, life: 1.4 }); } };
  if (!calm) {
    pfit(); petals = Array.from({ length: innerWidth < 700 ? 18 : 40 }, () => petal());
    petalRun = true; petalDraw();
    document.addEventListener("visibilitychange", () => { if (!document.hidden && !petalRun) { petalRun = true; petalDraw(); } });
    addEventListener("resize", pfit);
  }

  /* ── 메인: 역 이름판. 전철이 다음 역에 닿으면 그림이 바뀐다 ── */
  const hero = $("#hero"), kv = $(".kv"), S = D.메인.역, eki = $(".eki"), say = $(".say"), mark = $(".mark"), line = $(".line"); let si = -1, auto = false;
  { const [a, mid, b] = D.제목.split(" "); let ti = 0;
    $("#title").innerHTML = `<span class="furi">${D.일문}</span>` + [...a].map(c => `<span class="c hl" style="--i:${ti++}">${c}</span>`).join("") + `<span class="mid2">${mid}</span>` + [...b].map(c => `<span class="c" style="--i:${ti++ + 1}">${c}</span>`).join(""); }
  kv.innerHTML = S.map((s, i) => `<figure><img ${i ? "data-" : ""}src="${src("h", s.n)}" alt="" draggable="false"></figure>`).join("");
  mark.innerHTML = `<svg viewBox="0 0 120 120"><defs><path id="mk" d="M60,60 m-48,0 a48,48 0 1,1 96,0 a48,48 0 1,1 -96,0"/></defs><text><textPath href="#mk" textLength="294">TOKYO ✿ ひと月 ✿ 2027 SPRING ✿</textPath></text></svg><div><small>${D.메인.날짜말}</small><b></b><small>${D.메인.날짜단위}</small></div>`;
  line.innerHTML = S.map((s, i) => `<li><i class="seg"></i><i class="train"></i><button type="button" data-i="${i}" aria-label="${s.한글} ${s.곳}"></button><span>${s.곳}</span></li>`).join("");
  const figs = $$("figure", kv), stops = $$("li", line);
  const heroFit = () => figs.forEach((f, i) => aim($("img", f), S[i].n));
  const heroLoad = i => { const im = $("img", figs[(i + S.length) % S.length]); if (im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; } };
  const stage = (i, user) => {
    i = (i + S.length) % S.length; if (i === si) return;
    const s = S[i], old = figs[si], prev = S[(i - 1 + S.length) % S.length], next = S[(i + 1) % S.length];
    si = i; heroLoad(i); heroLoad(i + 1); heroFit();
    figs.forEach(f => f.classList.remove("off")); if (old) { old.classList.remove("on"); old.classList.add("off"); }
    figs[i].classList.add("on");
    stops.forEach((l, j) => { l.classList.toggle("done", j < i); l.classList.toggle("on", j === i); l.classList.remove("run"); });
    void stops[i].offsetWidth; if (auto) stops[i].classList.add("run");
    eki.innerHTML = `<p class="kana">${s.가나}</p><p class="nm">${s.일문}</p><p class="en">${s.영문}</p><p class="kr"><b>${s.한글}</b> · ${s.곳}</p><div class="band"><span>◀ ${prev.일문}</span><b>HT ${String(i + 1).padStart(2, "0")}</b><span>${next.일문} ▶</span></div>`;
    swap(eki); say.innerHTML = rich(s.말); swap(say);
    $("b", mark).textContent = s.날; swap(mark, "pop");
    if (user) SFX.station();
  };
  line.addEventListener("animationend", e => { if (e.animationName === "prog") stage(si + 1); });
  stops.forEach((l, i) => $("button", l).addEventListener("click", () => stage(i, true)));
  [$(".dock"), line].forEach(n => { n.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hero.classList.add("hold"); }); n.addEventListener("pointerleave", () => hero.classList.remove("hold")); });
  let swx = 0, swy = 0;
  hero.addEventListener("touchstart", e => { swx = e.touches[0].clientX; swy = e.touches[0].clientY; }, { passive: true });
  hero.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - swx, dy = e.changedTouches[0].clientY - swy; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) stage(si + (dx < 0 ? 1 : -1), true); }, { passive: true });
  new IntersectionObserver(([e]) => hero.classList.toggle("away", !e.isIntersecting)).observe(hero);
  addEventListener("resize", heroFit);
  if (!calm) hero.addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; kv.style.setProperty("--mx", (e.clientX / innerWidth - .5) * 2); kv.style.setProperty("--my", (e.clientY / innerHeight - .5) * 2); });

  /* ── 소개 ── */
  const A = D.소개;
  $(".letter .body").innerHTML = `<p class="to">${A.받는이}</p>` + A.글.map(p => `<p>${p}</p>`).join("");
  $(".hanko").textContent = A.도장;
  $(".nums").innerHTML = A.숫자.map((n, i) => `<li class="rv" style="--d:${i * .09}s"><small>${n.이름}</small><b data-count="${n.값}">0</b><em>${n.단위}</em></li>`).join("");
  const pileAt = [["2%", "0%", "-7deg"], ["28%", "19%", "5deg"], ["0%", "38%", "-3deg"], ["30%", "56%", "7deg"]];
  $(".pile").innerHTML = A.그림.map(([n, kr, jp], i) => `<figure style="--i:${i};--x:${pileAt[i][0]};--y:${pileAt[i][1]};--r:${pileAt[i][2]}"><img src="${src("p", n)}" alt="" loading="lazy">\n<figcaption>${kr}<span>${jp}</span></figcaption></figure>`).join("");
  const countUp = (e, to, ms = 1400) => { const t0 = performance.now(); const f = now => { const p = Math.min(1, (now - t0) / ms); e.textContent = Math.round(to * (1 - Math.pow(1 - p, 4))).toLocaleString(); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };

  /* ── 하루: 프로필과 표정 ── */
  const F = D.프로필, stageImg = $(".stage img"), line2 = $(".line2"), chips = $(".mood .chips"); let mi = -1, moodAuto = true, moodOn = false;
  $(".ring img").src = AV; $(".card .nm").innerHTML = `${F.이름}<i>${F.일문이름}</i>`; $(".card .hd").textContent = F.아이디; $(".card .meta").textContent = F.한줄;
  $(".card .bio").innerHTML = rich(F.소개글);
  $(".lang").innerHTML = F.언어.map(l => `<li><b>${l.이름}</b><span class="bar">${[0, 1, 2, 3, 4].map(k => `<i ${k < l.칸 ? `class="f" style="--i:${k}"` : ""}></i>`).join("")}</span><small>${l.설명}</small></li>`).join("");
  $(".card dl").innerHTML = F.항목.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("");
  $(".tags").innerHTML = F.꼬리표.map(t => `<li>${t}</li>`).join("");
  chips.innerHTML = F.표정.map((m, i) => `<button type="button" data-i="${i}" aria-pressed="false">${m.이름}</button>`).join("");
  const mood = (i, user) => {
    i = (i + F.표정.length) % F.표정.length; if (i === mi) return; mi = i; const m = F.표정[i];
    stageImg.src = src("e", m.n); swap(stageImg); line2.innerHTML = `<span>${rich(m.말)}</span>`; swap(line2);
    $$("button", chips).forEach((b, j) => b.setAttribute("aria-pressed", j === i));
    if (user) { moodAuto = false; SFX.pop(); }
  };
  chips.addEventListener("click", e => { const b = e.target.closest("button"); if (b) mood(+b.dataset.i, true); });
  mood(0);
  if (!calm) { const st = $(".mood .stage");   // 마우스를 따라 살짝 기운다
    st.addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; const r = st.getBoundingClientRect(); st.style.transform = `perspective(900px) rotateY(${((e.clientX - r.left) / r.width - .5) * 9}deg) rotateX(${((e.clientY - r.top) / r.height - .5) * -9}deg)`; });
    st.addEventListener("pointerleave", () => st.style.transform = ""); }
  setInterval(() => { if (moodAuto && moodOn && !document.hidden && !calm) mood(mi + 1); }, 3400);
  new IntersectionObserver(([e]) => moodOn = e.isIntersecting, { threshold: .3 }).observe($(".mood"));

  /* ── 코토바코 채팅 ── */
  const bubble = it => typeof it === "string" ? `<p>${rich(it)}</p>`
    : it.표정 ? `<img class="stk" src="${src("e", it.표정)}" alt="">`
    : it.사진 ? `<img class="ph" src="${src("t", it.사진)}" data-big="${it.사진}" alt="">`
    : `<p class="fixp">${esc(it.고침[0]).replace(it.고침[1], `<s>${it.고침[1]}</s><ins>${it.고침[2]}</ins>`)}<em>添削</em></p>`;
  const sayTo = async (box, items, alive) => {
    for (const it of items) {
      const row = el("div", `<img class="av" src="${AV}" alt=""><p><span class="dots"><i></i><i></i><i></i></span></p>`, "msg"); box.append(row);
      await wait(typeof it === "string" ? 480 + it.length * 20 : 620); if (!alive()) return false;
      row.innerHTML = `<img class="av" src="${AV}" alt="">` + bubble(it); SFX.pop();
      if (it.고침) { await wait(950); if (!alive()) return false; $(".fixp", row).classList.add("fixed"); SFX.stamp(); await wait(650); }
      await wait(340); if (!alive()) return false;
      while (box.children.length > 14) box.firstChild.remove();
    }
    return true;
  };
  const T = D.채팅, chat = $(".chat"), phone = $(".phone"), acts = $(".acts"); let run = 0, talked = false;
  $(".phone .av img").src = AV; $(".phone .top b").textContent = T.이름; $(".phone .top small").textContent = T.상태;
  $(".floaters").innerHTML = [..."あ가い나う다え라春桜ことばこ♡"].map(c => `<i style="--x:${Math.random() * 100}%;--s:${1.4 + Math.random() * 4}rem;--t:${10 + Math.random() * 14}s;--dl:${-Math.random() * 24}s;--w:${(Math.random() - .5) * 200}px">${c}</i>`).join("");
  acts.innerHTML = T.할일.map((a, i) => `<button type="button" data-i="${i}" disabled>${a.이름}</button>`).join("");
  const lock = v => $$("button", acts).forEach(b => b.disabled = v);
  const startTalk = async () => { const id = ++run; lock(true); if (await sayTo(chat, T.첫마디, () => id === run)) lock(false); };
  acts.addEventListener("click", async e => {
    const b = e.target.closest("button"); if (!b || b.disabled) return; const a = T.할일[+b.dataset.i], id = run; lock(true);
    chat.append(el("div", `<p>${esc(a.보냄)}</p>`, "msg me")); SFX.send();
    await wait(650); if (id !== run) return;
    if (await sayTo(chat, a.답, () => id === run)) lock(false);
  });
  $(".tr").addEventListener("click", e => { const b = e.currentTarget, v = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", v); phone.classList.toggle("notr", !v); SFX.tick(); });
  chat.addEventListener("click", e => { const p = e.target.closest(".ph"); if (p) openViewer([[+p.dataset.big, ""]], 0); });

  /* ── 도쿄: 노선도와 엽서 ── */
  const K = D.도쿄, map = $(".map"), cardsBox = $("#tokyo .cards"), ah = $(".areahead"), names = $(".names div"); let ai = -1;
  map.innerHTML = `<svg viewBox="0 0 600 520" aria-hidden="true">
    <path class="bay" d="M385,520 C395,472 430,455 470,442 C520,426 560,400 600,360 L600,520Z"/>
    <path class="river" d="M545,0 C528,60 528,110 540,160 C552,215 548,262 528,300 C512,335 508,380 528,440"/>
    <text class="wm" x="215" y="262">東京</text>
    <path class="sub" d="M185,318 C230,332 270,337 300,335 C335,332 365,318 385,300"/>
    <path class="br" d="M175,205 L60,215"/><path class="br" d="M385,130 L470,105"/><path class="br" d="M405,215 L500,215"/><path class="br" d="M385,300 C420,340 445,380 455,420"/>
    <path id="loop" class="loop" d="M255,110 C320,90 365,105 385,130 C405,160 412,185 405,215 C400,250 395,275 385,300 C375,350 360,420 320,440 C285,455 250,430 230,400 C205,370 190,345 185,318 C178,280 172,240 175,205 C180,160 215,125 255,110Z"/>
    <circle class="tr1" r="6.5"><animateMotion dur="26s" repeatCount="indefinite"><mpath href="#loop"/></animateMotion></circle>
    <circle class="tr1" r="6.5"><animateMotion dur="26s" begin="-13s" repeatCount="indefinite"><mpath href="#loop"/></animateMotion></circle>
  </svg>` + K.권역.map((a, i) => `<button type="button" data-i="${i}" style="--x:${a.x};--y:${a.y}" aria-pressed="false"><i></i><b>${a.일문}</b><small>${a.이름}</small></button>`).join("") + `<span class="pin"><img src="${AV}" alt=""></span>`;
  const area = (i, user) => {
    if (i === ai) return; ai = i; const a = K.권역[i], pin = $(".pin", map);
    $$("button", map).forEach((b, j) => b.setAttribute("aria-pressed", j === i));
    pin.style.setProperty("--x", a.x); pin.style.setProperty("--y", a.y); swap(pin, "hop");
    ah.innerHTML = `<b>${a.일문}</b><strong>${a.이름}</strong><span>명소 ${a.곳.length}곳</span>`; swap(ah);
    names.innerHTML = Array(a.곳.length < 8 ? 4 : 2).fill(a.곳).flat().map(n => `<span>${n}</span>`).join("");
    cardsBox.dataset.n = a.엽서.length;
    cardsBox.innerHTML = a.엽서.map((c, k) => `<div class="pc" tabindex="0" role="button" aria-label="${a.이름} ${c.곳} 엽서 뒤집기" style="--i:${k};--r:${[-2, 1.5, 2, -1.5][k % 4]}deg">
      <div class="in"><div class="f"><img src="${src("p", c.n)}" alt="" loading="lazy">${c.가까이 ? `<img class="near" src="${src("p", c.가까이)}" alt="" loading="lazy"><button class="zm" type="button">${K.가까이}</button>` : ""}<span class="cap"><b>${c.일문}</b><span>${c.곳}</span></span></div>
      <div class="b"><p>${rich(c.글)}<small>하루 ✿</small></p><div class="adr"><img src="${src("t", c.n)}" alt=""><i class="pm">TOKYO<br>${a.일문}<br>2027</i><span>${K.받는이}</span><span class="jp">${c.일문}</span><span>${a.이름} · ${c.곳}</span></div></div></div></div>`).join("");
    if (user) SFX.tick();
  };
  map.addEventListener("click", e => { const b = e.target.closest("button"); if (b) area(+b.dataset.i, true); });
  const flip = (pc, e) => {
    const z = e.target.closest(".zm");
    if (z) { const v = pc.classList.toggle("near"); z.textContent = v ? K.멀리 : K.가까이; SFX.shutter(); return; }
    pc.classList.toggle("flip"); SFX.page();
  };
  cardsBox.addEventListener("click", e => { const pc = e.target.closest(".pc"); if (pc) flip(pc, e); });
  cardsBox.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.classList.contains("pc")) flip(e.target, e); });
  area(0);

  /* ── 같이 보낸 순간 ── */
  const M = D.순간, tracks = $$(".reel .track"), half = Math.ceil(M.length / 2);
  const cheki = ([n, cap, like], i) => `<figure class="cheki" data-i="${i}" style="--r:${[-3, 2, -1.5, 3, -2.5, 1.5][i % 6]}deg;--tr:${[-4, 3, 6, -6][i % 4]}deg"><img src="${src("t", n)}" alt="" loading="lazy" style="object-position:${face(n)[0]}% 30%"><p>${cap}</p><small><span>${F.아이디}</span><b>♥ ${like}</b></small></figure>`;
  [M.slice(0, half), M.slice(half)].forEach((row, r) => tracks[r].innerHTML = [...row, ...row].map((m, i) => cheki(m, r * half + i % row.length)).join(""));
  $$(".reel").forEach(r => r.addEventListener("click", e => { const c = e.target.closest(".cheki"); if (c) openViewer(M.map(m => [m[0], m[1]]), +c.dataset.i); }));

  /* 크게 보기 */
  const vw = $("#viewer"), vfig = $("figure", vw); let vList = [], vi = 0, vTap = 0;
  const vShow = i => { vi = (i + vList.length) % vList.length; const [n, cap] = vList[vi], fc = $("figcaption", vw); $("img", vw).src = src("p", n); fc.innerHTML = cap ? rich(cap) : ""; fc.hidden = !cap; };
  const openViewer = (list, i) => { vList = list; vw.hidden = false; document.body.style.overflow = "hidden"; $(".pv", vw).hidden = $(".nx", vw).hidden = list.length < 2; vShow(i); SFX.shutter(); };
  const closeViewer = () => { if (vw.hidden) return; vw.hidden = true; document.body.style.overflow = ""; };
  $(".x", vw).addEventListener("click", closeViewer);
  vw.addEventListener("click", e => { if (e.target === vw) closeViewer(); });
  $(".pv", vw).addEventListener("click", () => vShow(vi - 1)); $(".nx", vw).addEventListener("click", () => vShow(vi + 1));
  const vLike = () => { const h = el("span", "♥", "heart"); vfig.append(h); setTimeout(() => h.remove(), 900); SFX.like(); };
  vfig.addEventListener("dblclick", vLike);
  vfig.addEventListener("touchend", () => { const n = Date.now(); if (n - vTap < 320) vLike(); vTap = n; });
  addEventListener("keydown", e => { if (vw.hidden) return; if (e.key === "Escape") closeViewer(); if (e.key === "ArrowLeft") vShow(vi - 1); if (e.key === "ArrowRight") vShow(vi + 1); });

  /* ── 수첩 ── */
  const N = D.수첩, book = $(".book"), page = $(".page"); let peekT;
  $(".cover span").textContent = N.표지[0]; $(".cover b").textContent = N.표지[1]; $(".cover em").textContent = N.표지[2];
  page.innerHTML = `<h3>${N.제목}</h3><ol>` + N.줄.map(([t, d, c, done], i) => `<li class="${done ? "done" : ""}" style="--i:${i};--k:${i}"><span class="t">${t}</span>${d ? `<small>${d} ${c}</small>` : ""}</li>`).join("")
    + Array.from({ length: N.가린줄 }, (_, k) => `<li class="hid" style="--i:${N.줄.length + k};--k:${N.줄.length + k + 1}"><span class="t">${"가나다라마바사".slice(0, 7 - k * 2)}</span></li>`).join("") + `</ol><span class="st">${N.도장}</span><figure class="snap"><img src="${src("t", N.사진[0])}" alt="" loading="lazy"><figcaption>${N.사진[1]}</figcaption></figure>`;
  $(".peek img").src = src("e", N.비밀표정); $(".peek p").textContent = N.비밀;
  const peek = () => { if (!book.classList.contains("peeking")) SFX.pop(); book.classList.add("peeking"); clearTimeout(peekT); peekT = setTimeout(() => book.classList.remove("peeking"), 2300); };
  page.addEventListener("click", e => {
    const li = e.target.closest("li"); if (!li) return; if (li.classList.contains("hid")) return peek();
    if (li.classList.toggle("done")) { SFX.stamp(); const r = li.getBoundingClientRect(); burst(r.left + 14, r.top + r.height / 2, 10); }
  });
  page.addEventListener("pointerover", e => { if (e.pointerType === "mouse" && e.target.closest("li.hid")) peek(); });

  /* ── 플레이 안내 ── */
  const day = $(".day"), dayLi = () => $$("li", day), pre = $(".info pre"); let typed = false;
  $(".day ol").innerHTML = D.하루의하루.map(([a, b], i) => `<li><small>0${i + 1}</small><b>${a}</b><p>${b}</p></li>`).join("");
  $(".walker").src = src("c", D.걷는그림); $(".buddy").src = src("c", D.끝그림); $(".bub").innerHTML = rich(D.끝말);
  $(".info .cap").textContent = D.정보창.설명;
  const typeInfo = async () => {
    if (typed) return; typed = true; const cs = Array.from(D.정보창.글.join("\n"));
    if (calm) { pre.textContent = cs.join(""); return; }
    pre.classList.add("typing");
    for (let i = 0; i <= cs.length; i += 2) { pre.textContent = cs.slice(0, i).join(""); if (i % 6 === 0) SFX.key(); await new Promise(r => setTimeout(r, 16)); }
    pre.textContent = cs.join(""); pre.classList.remove("typing");
  };
  $(".feat").innerHTML = D.특징.map((f, i) => `<li class="rv" style="--d:${i * .1}s"><small>${f.딱지}</small><b>${f.이름}</b><p>${f.글}</p>${f.예 ? `<q>${rich(f.예)}</q>` : ""}${f.그림 ? `<div class="th">${f.그림.map(n => `<img src="${src("t", n)}" alt="" loading="lazy">`).join("")}</div>` : ""}</li>`).join("");

  /* ── 알림 · 안내 글 ── */
  const pings = $("#pings"), toastEl = $("#toast"); let toastT;
  const ping = text => { const p = el("div", `<img src="${AV}" alt=""><div><small>${D.앱.일문} · ${D.입장.이름}</small><b>${rich(text)}</b></div>`, "ping"); pings.append(p); SFX.pop(); setTimeout(() => p.remove(), 4400); };
  function toast(t) { toastEl.textContent = t; toastEl.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("on"), 2800); }

  /* ── 스크롤 등장 ── */
  $$(".head .kick,.head .note,.acts,.atlas .side,.book,.day,.cta,.pile").forEach(e => e.classList.add("rv"));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; const t = e.target; t.classList.add("in"); io.unobserve(t);
    $$("[data-count]", t).forEach(n => countUp(n, +n.dataset.count));
    if (t.classList.contains("letter")) { t.classList.add("shake"); setTimeout(SFX.stamp, 1300); }
    if (t.classList.contains("phone") && !talked) { talked = true; startTalk(); }
    if (t.classList.contains("book")) setTimeout(() => { book.classList.add("open"); SFX.page(); setTimeout(SFX.stamp, 1800); }, 400);
    if (t.classList.contains("info")) typeInfo();
  }), { threshold: .18, rootMargin: "0px 0px -6% 0px" });
  $$(".rv,.split").forEach(e => io.observe(e));
  const navA = $$("#nav nav a"), pinged = {};
  const so = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; const id = e.target.id;
    navA.forEach(a => a.classList.toggle("cur", a.dataset.id === id));
    if (D.알림[id] && !pinged[id] && document.body.classList.contains("in")) { pinged[id] = 1; setTimeout(() => ping(D.알림[id]), 700); }
  }), { rootMargin: "-45% 0px -45% 0px" });
  $$("main > section").forEach(s => so.observe(s));

  const ghosts = $$("[data-par]"), rail = $("#rail"), nav = $("#nav"); let tick = false, lastY = scrollY;
  const onScroll = () => {
    tick = false; const y = scrollY, H = innerHeight, max = document.documentElement.scrollHeight - H;
    rail.style.setProperty("--p", max ? clamp(y / max) : 0); nav.classList.toggle("solid", y > H * .6);
    wind = clamp(wind + (y - lastY) * .01, -3, 3); lastY = y;
    if (calm) return;
    ghosts.forEach(g => { const r = g.parentElement.getBoundingClientRect(); if (r.bottom > 0 && r.top < H) g.style.setProperty("--px", (r.top - H / 2) * .3 * g.dataset.par - 80); });
    const dr = day.getBoundingClientRect();
    if (dr.bottom > 0 && dr.top < H) { const p = clamp((H * .88 - dr.top) / (H * .62)); day.style.setProperty("--p", p * .97); dayLi().forEach((l, i, a) => l.classList.toggle("on", i / (a.length - 1) <= p + .04)); }
  };
  addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ── 커서와 꽃잎 ── */
  const cur = $("#cursor"); let mx = 0, my = 0, cx = 0, cy = 0;
  addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; mx = e.clientX; my = e.clientY; cur.classList.add("on"); cur.classList.toggle("big", !!e.target.closest("a,button,.pc,.cheki,.page li,.ph,.pile figure")); });
  (function follow() { cx += (mx - cx) * .22; cy += (my - cy) * .22; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(follow); })();
  function burst(x, y, n = 7) {
    if (calm) return;
    for (let i = 0; i < n; i++) { const s = el("i", i % 3 ? "✿" : "♥", "spark"), a = Math.random() * 6.28, d = 28 + Math.random() * (n > 8 ? 110 : 60);
      s.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;--c:${["#ff5c93", "#ffc4d8", "#ffd54a", "#ff9fbf"][i % 4]}`; document.body.append(s); setTimeout(() => s.remove(), 760); }
  }
  addEventListener("pointerdown", e => burst(e.clientX, e.clientY));

  /* ── 입장: 채팅 → 도착 전광판 → 문이 열린다 ── */
  const gate = $("#gate"), log = $(".log", gate), board = $(".board", gate), G = D.입장, timers = []; let opened = false, started = false;
  $(".who img", gate).src = AV;
  const rows = G.전광판, BW = Math.max(...rows.map(r => [...r].length));
  const mid = r => { const n = BW - [...r].length; return [..." ".repeat(n >> 1) + r + " ".repeat(n - (n >> 1))]; };
  board.innerHTML = rows.map(() => `<div class="row">${"<span></span>".repeat(BW)}</div>`).join("");
  const flapRun = (ms = 1150) => {
    const cells = $$(".row", board).map(r => $$("span", r)), tgt = rows.map(mid), abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", t0 = performance.now();
    const step = () => {
      const p = (performance.now() - t0) / ms; let all = true;
      cells.forEach((row, y) => row.forEach((c, x) => {
        if (p >= (x / BW) * .7 + y * .08 + .2) { if (c.textContent !== tgt[y][x]) { c.textContent = tgt[y][x]; swap(c, "f"); } }
        else { all = false; if (tgt[y][x] !== " ") c.textContent = abc[Math.random() * 36 | 0]; }
      }));
      SFX.flap(); if (!all && !opened) setTimeout(step, 55);
    };
    step();
  };
  const open = () => {
    if (opened) return; opened = true; timers.forEach(clearTimeout);
    gate.classList.add("open"); $("#flash").classList.add("on"); document.body.classList.remove("locked"); document.body.classList.add("in");
    setTimeout(() => gate.remove(), 1500);
    stage(0); gust(innerWidth / 2, innerHeight / 2, 46); SFX.open(); BGM.enter();
    if (!calm) setTimeout(() => { auto = true; stops[si].classList.add("run"); }, 2600);
  };
  const start = () => {
    if (started) return; started = true; SFX.unlock(); BGM.bless();
    if (calm) return open();
    log.append(el("div", `<p>${esc(G.보냄)}</p>`, "msg me")); SFX.send();
    timers.push(setTimeout(() => { gate.classList.add("fly"); flapRun(); }, 560));
    timers.push(setTimeout(SFX.chime, 1700));
    timers.push(setTimeout(open, 2500));
  };
  $("#enter").addEventListener("click", start);
  $("#skip").addEventListener("click", () => { started = true; SFX.unlock(); BGM.bless(); open(); });
  if (location.hash === "#skip" || /[?&]skip/.test(location.search)) { started = true; open(); }
  else (async () => { log.append(el("span", G.날짜, "chip")); await wait(450); await sayTo(log, G.글, () => !started); })();
})();
