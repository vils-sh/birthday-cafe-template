// The stations on the cord. Every one is a finished interaction; all words and
// photos come from content.js (window.CONTENT) so they can be swapped later.
(function () {
  const C = window.CONTENT;
  const NAME = C.name;
  const BUILD = {};
  // Templates contain fixed markup. Keep names, messages and captions as plain text.
  const escapeText = (value) =>
    String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;');

  const LIST = [
    { id: 'wish', en: 'wish', zh: '许愿' },
    { id: 'angel', en: 'angel', zh: '拍立得' },
    { id: 'card', en: 'card', zh: '特典小卡' },
    { id: 'dream', en: 'dream', zh: '扭蛋' },
    { id: 'film', en: 'film', zh: '回忆胶卷' },
    { id: 'echo', en: 'echo', zh: '留言墙' },
    { id: 'love', en: 'love', zh: '一封信' },
  ];

  let ov,
    panel,
    body,
    fxCanvas,
    current = null,
    cleanup = null,
    opts = {};
  function ensureShell() {
    if (ov) return;
    ov = document.createElement('div');
    ov.className = 'ov';
    ov.innerHTML = `<div class="ov-bg"></div><div class="ov-panel"><header class="ov-header"><button class="ov-close">← 回到咖啡厅</button><div class="ov-kicker"></div></header><canvas class="fx" aria-hidden="true"></canvas><div class="ov-body"></div></div>`;
    document.body.appendChild(ov);
    panel = ov.querySelector('.ov-panel');
    body = ov.querySelector('.ov-body');
    fxCanvas = ov.querySelector('.fx');
    ov.querySelector('.ov-close').onclick = () => close();
    ov.querySelector('.ov-bg').onclick = () => close();
  }
  async function open(id, o = {}) {
    ensureShell();
    opts = o;
    const st = LIST.find((s) => s.id === id);
    if (!st) return;
    current = st;
    ov.querySelector('.ov-kicker').textContent = `${st.en} · ${st.zh}`;
    if (cleanup) {
      cleanup();
      cleanup = null;
    }
    body.innerHTML = '';
    ov.dataset.station = id;
    ov.classList.add('open');
    try {
      if (window.Photos) await window.Photos.load();
    } catch {}
    if (current !== st) return;
    cleanup = BUILD[id](body, st) || null;
    body.scrollTop = 0;
  }
  function close(done) {
    if (!ov) return;
    ov.classList.remove('open');
    if (cleanup) {
      cleanup();
      cleanup = null;
    }
    const st = current;
    current = null;
    if (done && opts.onDone) opts.onDone(st.id);
    if (opts.onClose) opts.onClose(st && st.id, !!done);
  }
  const btn = (label, cb, ghost) => {
    const b = document.createElement('button');
    b.className = 'btn' + (ghost ? ' ghost' : '');
    b.textContent = label;
    b.onclick = cb;
    return b;
  };
  const nextBtn = (label = '下一站 →') => btn(label, () => close(true));
  const $ = (el, s) => el.querySelector(s);

  // ---------------- sparkle burst ----------------
  function burst(x, y, n = 70) {
    const c = fxCanvas,
      dpr = Math.min(2, devicePixelRatio || 1);
    c.width = Math.round(panel.clientWidth * dpr);
    c.height = Math.round(panel.clientHeight * dpr);
    const g = c.getContext('2d');
    g.scale(dpr, dpr);
    const cols = ['#22362c', '#b3232f', '#ffffff', '#e6c377', '#7e1622'],
      P = [];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2,
        v = 2 + Math.random() * 6;
      P.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 2,
        s: 2 + Math.random() * 5,
        l: 1,
        star: Math.random() > 0.5,
        c: cols[i % 5],
      });
    }
    let raf;
    const step = () => {
      g.clearRect(0, 0, c.width, c.height);
      let alive = 0;
      for (const p of P) {
        if (p.l <= 0) continue;
        alive++;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.12;
        p.vx *= 0.985;
        p.l -= 0.012;
        g.globalAlpha = Math.max(0, p.l);
        g.fillStyle = p.c;
        if (p.star) {
          g.beginPath();
          for (let k = 0; k < 8; k++) {
            const rr = k % 2 ? p.s * 0.35 : p.s,
              a = (k * Math.PI) / 4;
            g.lineTo(p.x + Math.cos(a) * rr, p.y + Math.sin(a) * rr);
          }
          g.fill();
        } else {
          g.fillRect(p.x, p.y, p.s * 0.7, p.s);
        }
      }
      if (alive) raf = requestAnimationFrame(step);
      else g.clearRect(0, 0, c.width, c.height);
    };
    step();
    return () => {
      cancelAnimationFrame(raf);
      g.clearRect(0, 0, c.width, c.height);
    };
  }
  const centerOf = (el) => {
    const a = el.getBoundingClientRect(),
      p = fxCanvas.getBoundingClientRect();
    return [a.left - p.left + a.width / 2, a.top - p.top + a.height / 2];
  };

  // =================================================================
  // angel · polaroid booth with stickers → hangs in the window frame
  // =================================================================
  const STICKERS = [
    {
      n: '光环',
      svg: `<svg viewBox="0 0 100 100"><defs><linearGradient id="hg" x1="0" x2="1"><stop offset="0" stop-color="#f6dfa4"/><stop offset=".5" stop-color="#fff6d8"/><stop offset="1" stop-color="#d9b36a"/></linearGradient></defs><ellipse cx="50" cy="50" rx="40" ry="13" fill="none" stroke="url(#hg)" stroke-width="9"/><ellipse cx="50" cy="50" rx="40" ry="13" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/></svg>`,
    },
    {
      n: '翅膀',
      svg: `<svg viewBox="0 0 100 100"><g fill="#fff" stroke="#b9a99a" stroke-width="1.6"><path d="M48 52 C 36 30, 18 22, 4 24 C 9 30, 2 33, 8 38 C 2 42, 10 46, 12 49 C 8 54, 16 57, 20 59 C 20 65, 30 66, 34 66 C 40 66, 46 60, 48 52 Z"/><path d="M52 52 C 64 30, 82 22, 96 24 C 91 30, 98 33, 92 38 C 98 42, 90 46, 88 49 C 92 54, 84 57, 80 59 C 80 65, 70 66, 66 66 C 60 66, 54 60, 52 52 Z"/></g><g fill="none" stroke="#d8cbbd" stroke-width="1.2"><path d="M44 54 C 32 44, 20 38, 10 36"/><path d="M42 58 C 32 52, 24 50, 16 50"/><path d="M56 54 C 68 44, 80 38, 90 36"/><path d="M58 58 C 68 52, 76 50, 84 50"/></g></svg>`,
    },
    {
      n: '蝴蝶结',
      svg: `<svg viewBox="0 0 100 100"><defs><pattern id="pd" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#b3232f"/><circle cx="5" cy="5" r="1.8" fill="#22362c"/></pattern></defs><g stroke="#22362c" stroke-width="2.4" fill="url(#pd)"><path d="M50 50 C 30 26, 10 30, 12 50 C 14 70, 32 70, 50 50 Z"/><path d="M50 50 C 70 26, 90 30, 88 50 C 86 70, 68 70, 50 50 Z"/><path d="M46 54 L 34 88 L 44 84 L 50 92 L 52 56 Z"/><path d="M54 54 L 66 88 L 56 84 L 50 92 L 48 56 Z"/></g><circle cx="50" cy="50" r="8" fill="#22362c"/></svg>`,
    },
    {
      n: '爱心',
      svg: `<svg viewBox="0 0 100 100"><path d="M50 86 C 14 62, 6 38, 20 24 C 32 12, 46 18, 50 30 C 54 18, 68 12, 80 24 C 94 38, 86 62, 50 86 Z" fill="#22362c"/><path d="M30 30 C 26 34, 26 40, 28 44" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".55"/></svg>`,
    },
    {
      n: '星星',
      svg: `<svg viewBox="0 0 100 100"><path d="M50 6 L 62 36 L 94 38 L 69 58 L 78 90 L 50 72 L 22 90 L 31 58 L 6 38 L 38 36 Z" fill="#fff6dc" stroke="#22362c" stroke-width="4" stroke-linejoin="round"/></svg>`,
    },
    {
      n: '皇冠',
      svg: `<svg viewBox="0 0 100 100"><path d="M12 74 L 8 30 L 32 50 L 50 18 L 68 50 L 92 30 L 88 74 Z" fill="#f2d593" stroke="#a8823f" stroke-width="3" stroke-linejoin="round"/><rect x="12" y="74" width="76" height="10" rx="3" fill="#e5c27a" stroke="#a8823f" stroke-width="3"/><circle cx="50" cy="56" r="6" fill="#8f1b26"/><circle cx="28" cy="62" r="4.5" fill="#8f1b26"/><circle cx="72" cy="62" r="4.5" fill="#8f1b26"/></svg>`,
    },
    {
      n: '蛋糕',
      svg: `<svg viewBox="0 0 100 100"><path d="M14 46 L 86 34 L 86 82 L 14 86 Z" fill="#eef8f3" stroke="#22362c" stroke-width="3"/><path d="M14 46 L 86 34 L 86 46 C 80 54, 76 44, 70 52 C 64 60, 60 46, 52 54 C 44 62, 40 50, 32 58 C 26 64, 20 52, 14 58 Z" fill="#22362c"/><circle cx="62" cy="30" r="7" fill="#3b2418"/><path d="M66 24 C 70 16, 76 18, 74 22" stroke="#4f9a6a" stroke-width="3" fill="none"/></svg>`,
    },
    {
      n: '闪光',
      svg: `<svg viewBox="0 0 100 100"><g fill="#fff8e6" stroke="#d9b36a" stroke-width="2"><path d="M30 10 C 33 28, 36 31, 52 34 C 36 37, 33 40, 30 58 C 27 40, 24 37, 8 34 C 24 31, 27 28, 30 10 Z"/><path d="M72 44 C 74 56, 76 58, 88 60 C 76 62, 74 64, 72 76 C 70 64, 68 62, 56 60 C 68 58, 70 56, 72 44 Z"/></g><circle cx="78" cy="22" r="5" fill="#b3232f"/></svg>`,
    },
  ];
  const svgImage = (svg) => {
    const im = new Image();
    im.src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
    return im;
  };

  // ---- instant-film looks
  const FILMS = {
    p600: { name: '宝丽来 600' },
    mint: { name: '薄荷胶片' },
    bw: { name: '奶油黑白' },
  };
  // gradeInto(src, dst, key): soft lens + per-pixel film grade + vignette + grain + leak.
  // The viewfinder runs this every frame on a small canvas and the shutter runs it
  // at full size, so what you see in the finder is what comes out of the camera.
  const SOFT = document.createElement('canvas');
  function gradeInto(src, dst, key) {
    const S = src.width;
    if (dst.width !== S) {
      dst.width = dst.height = S;
    }
    const g = dst.getContext('2d', { willReadFrequently: true });
    if (SOFT.width !== S / 2) {
      SOFT.width = SOFT.height = S / 2;
    }
    SOFT.getContext('2d').drawImage(src, 0, 0, S / 2, S / 2);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    g.drawImage(src, 0, 0);
    g.globalAlpha = 0.45;
    g.imageSmoothingQuality = 'high';
    g.drawImage(SOFT, 0, 0, S, S);
    g.globalAlpha = 1;
    const im = g.getImageData(0, 0, S, S),
      d = im.data,
      mint = key === 'mint',
      bw = key === 'bw';
    for (let i = 0, px = 0, py = 0; i < d.length; i += 4) {
      let r = d[i] / 255,
        gg = d[i + 1] / 255,
        b = d[i + 2] / 255;
      let lum = 0.299 * r + 0.587 * gg + 0.114 * b;
      if (bw) {
        let l = 0.06 + lum * 0.9;
        l = (l - 0.5) * 1.06 + 0.5;
        r = l * 1.03 + 0.012;
        gg = l;
        b = l * 0.93;
      } else {
        r = 0.06 + r * 0.89;
        gg = (mint ? 0.075 : 0.05) + gg * 0.9;
        b = (mint ? 0.075 : 0.07) + b * 0.86;
        lum = 0.299 * r + 0.587 * gg + 0.114 * b;
        const sh = (1 - lum) * (1 - lum),
          hi = lum * lum;
        if (mint) {
          r += -sh * 0.045 + hi * 0.02;
          gg += sh * 0.03 + hi * 0.035;
          b += sh * 0.035 + hi * 0.005;
        } else {
          r += hi * 0.085 - sh * 0.025;
          gg += hi * 0.04 + sh * 0.02;
          b += -hi * 0.07 + sh * 0.045;
        }
        const sat = mint ? 0.78 : 0.86;
        lum = 0.299 * r + 0.587 * gg + 0.114 * b;
        r = lum + (r - lum) * sat;
        gg = lum + (gg - lum) * sat;
        b = lum + (b - lum) * sat;
      }
      const dx = px / S - 0.5,
        dy = py / S - 0.5,
        dist = Math.sqrt(dx * dx + dy * dy) / 0.707;
      const v = 1 - 0.32 * Math.pow(Math.min(1, Math.max(0, (dist - 0.55) / 0.45)), 1.6),
        n = (Math.random() - 0.5) * 0.07;
      d[i] = (r * v + n) * 255;
      d[i + 1] = (gg * v + n) * 255;
      d[i + 2] = (b * v + n) * 255;
      if (++px === S) {
        px = 0;
        py++;
      }
    }
    g.putImageData(im, 0, 0);
    if (!bw) {
      // light leak in the top-left corner
      g.globalCompositeOperation = 'screen';
      const lk = g.createRadialGradient(0, 0, 0, 0, 0, S * 0.55);
      lk.addColorStop(0, mint ? 'rgba(160,255,225,.45)' : 'rgba(255,150,105,.62)');
      lk.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = lk;
      g.fillRect(0, 0, S, S);
      g.globalCompositeOperation = 'source-over';
    }
    return dst;
  }
  // little synth sounds for the countdown + shutter
  let actx;
  function beep(f = 880, dur = 0.08, vol = 0.12, type = 'sine') {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(),
        gn = actx.createGain();
      o.type = type;
      o.frequency.value = f;
      gn.gain.setValueAtTime(vol, actx.currentTime);
      gn.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
      o.connect(gn).connect(actx.destination);
      o.start();
      o.stop(actx.currentTime + dur);
    } catch (e) {
      /* no audio */
    }
  }
  function shutterSound() {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const n = actx.createBufferSource(),
        buf = actx.createBuffer(1, actx.sampleRate * 0.12, actx.sampleRate),
        ch = buf.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (actx.sampleRate * 0.02));
      n.buffer = buf;
      const gn = actx.createGain();
      gn.gain.value = 0.35;
      n.connect(gn).connect(actx.destination);
      n.start();
      setTimeout(() => beep(140, 0.6, 0.05, 'sawtooth'), 160); // the motor pushing the print out
    } catch (e) {
      /* no audio */
    }
  }

  BUILD.angel = (el) => {
    let film = 'p600',
      stream = null,
      mirror = true,
      photo = null,
      stopBurst;
    let closed = false,
      cameraRequest = null,
      countdown = 0;
    const timers = [];
    el.innerHTML = `
      <p class="st-line">${escapeText(C.angel.title)}</p>
      <div class="booth3">
        <div>
          <div class="camera3">
            <span class="brand">${escapeText(NAME)}</span><i class="flashwin"></i><button class="shutter" id="shut" title="按快门"></button>
            <div class="vf" id="vf"><video id="vid" playsinline muted autoplay></video><canvas id="live"></canvas><div class="count" id="count"></div><div class="msg" id="msg"><button class="btn ghost" id="start-camera">开启摄像头</button></div></div>
            <span class="lensdot">instant · 600</span>
          </div>
          <div class="chips" id="chips">${Object.entries(FILMS)
            .map(([k, f]) => `<button data-k="${k}" class="${k === film ? 'on' : ''}">${f.name}</button>`)
            .join('')}</div>
          <div class="acts" id="acts"><button class="btn" id="snap">📸 拍照</button><button class="btn ghost" id="pick">从相册选</button></div>
          <input class="hidden-file" type="file" accept="image/*" id="file">
          <input class="hidden-file" type="file" accept="image/*" capture="user" id="filecam">
        </div>
        <div class="out3">
          <div class="slot"></div>
          <div class="pola3" id="pola"><div class="shot" id="shot"></div><div class="cap">${escapeText(C.angel.caption)}</div></div>
          <div class="empty-hint" id="print-hint">拍好的照片会从这里吐出来<br>可以加贴纸，挂到这个浏览器的照片墙上</div>
          <div class="tray3" id="tray">${STICKERS.map((s, i) => `<button data-i="${i}" title="${s.n}">${s.svg}</button>`).join('')}</div>
          <div class="acts2" id="acts2"></div>
        </div>
      </div>
      <small class="st-sub" id="tip">选一种胶片，按红色快门或「拍照」，会倒数 3 秒</small>`;
    const vid = $(el, '#vid'),
      live = $(el, '#live'),
      vf = $(el, '#vf'),
      msg = $(el, '#msg'),
      count = $(el, '#count');
    const pola = $(el, '#pola'),
      shot = $(el, '#shot'),
      tray = $(el, '#tray'),
      acts2 = $(el, '#acts2'),
      tip = $(el, '#tip'),
      hint = $(el, '#print-hint');
    const flash = document.createElement('div');
    flash.className = 'flash';
    document.body.appendChild(flash);
    const setFilm = (k) => {
      film = k;
      $(el, '#chips')
        .querySelectorAll('button')
        .forEach((b) => b.classList.toggle('on', b.dataset.k === k));
    };
    $(el, '#chips')
      .querySelectorAll('button')
      .forEach((b) => (b.onclick = () => setFilm(b.dataset.k)));
    setFilm(film);
    msg.style.background = 'linear-gradient(rgba(36,30,26,.21), rgba(36,30,26,.32)), ' + Photos.css('hero', 260, 260);
    const startButton = $(msg, '#start-camera');
    const snapButton = $(el, '#snap');
    const prevSrc = document.createElement('canvas');
    let raf = 0, lastPreview = -Infinity;

    function releaseCamera() {
      const wasInUse = cameraRequest || stream;
      cameraRequest = null;
      clearInterval(countdown);
      countdown = 0;
      count.textContent = '';
      cancelAnimationFrame(raf);
      raf = 0;
      lastPreview = -Infinity;
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
        stream = null;
      }
      vid.pause();
      vid.srcObject = null;
      if (!wasInUse) return;
      live.getContext('2d').clearRect(0, 0, live.width, live.height);
      prevSrc.getContext('2d').clearRect(0, 0, prevSrc.width, prevSrc.height);
      if (!closed) {
        msg.replaceChildren(startButton);
        msg.style.display = '';
        snapButton.disabled = false;
      }
    }
    function releaseWhenHidden() {
      if (document.hidden) releaseCamera();
    }
    document.addEventListener('visibilitychange', releaseWhenHidden);
    window.addEventListener('pagehide', releaseCamera);
    async function startCam() {
      if (closed || document.hidden || cameraRequest || stream) return;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia)
        return camFail('这个浏览器不能直接打开摄像头');
      // Permission and video playback can both finish after this station has been left and reopened.
      const request = {};
      cameraRequest = request;
      msg.textContent = '正在打开摄像头……';
      try {
        const granted = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
          audio: false,
        });
        if (cameraRequest !== request || document.hidden) {
          granted.getTracks().forEach((track) => track.stop());
          if (cameraRequest === request) releaseCamera();
          return;
        }
        stream = granted;
        vid.srcObject = stream;
        await vid.play();
        if (cameraRequest !== request) return;
        const set = stream.getVideoTracks()[0].getSettings ? stream.getVideoTracks()[0].getSettings() : {};
        mirror = set.facingMode !== 'environment';
        msg.style.display = 'none';
        snapButton.disabled = false;
        previewLoop();
      } catch {
        if (cameraRequest !== request) return;
        releaseCamera();
        camFail('未能打开摄像头');
      } finally {
        if (cameraRequest === request) cameraRequest = null;
      }
    }
    function camFail(why) {
      msg.innerHTML = `${why}<br>可以用手机相机拍一张，或者从相册选一张<br><button class="btn ghost" id="cambtn" style="margin-top:6px">用手机相机拍</button>`;
      $(msg, '#cambtn').onclick = () => $(el, '#filecam').click();
      $(el, '#snap').disabled = true;
    }
    startButton.onclick = startCam;
    // capture → square crop → grade → print
    // square centre crop (mirrored for the front camera) — shared by finder and shutter
    function crop(srcEl, sw, sh, mirrorIt, S, into) {
      const c = into || document.createElement('canvas');
      if (c.width !== S) {
        c.width = c.height = S;
      }
      const g = c.getContext('2d'),
        m = Math.min(sw, sh);
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (mirrorIt) {
        g.translate(S, 0);
        g.scale(-1, 1);
      }
      g.drawImage(srcEl, (sw - m) / 2, (sh - m) / 2, m, m, 0, 0, S, S);
      return c;
    }
    function fromSource(srcEl, sw, sh, mirrorIt) {
      return gradeInto(crop(srcEl, sw, sh, mirrorIt, 720), document.createElement('canvas'), film);
    }
    function previewLoop(time = 0) {
      if (!stream || document.hidden) return;
      if (vid.readyState >= 2 && vid.videoWidth && time - lastPreview >= 45) {
        gradeInto(crop(vid, vid.videoWidth, vid.videoHeight, mirror, 240, prevSrc), live, film);
        lastPreview = time;
      }
      raf = requestAnimationFrame(previewLoop);
    }
    function print(graded) {
      photo = graded;
      shot.innerHTML = '';
      shot.appendChild(Object.assign(graded, { className: '' }));
      hint.style.display = 'none';
      pola.classList.remove('out', 'dev');
      void pola.offsetWidth;
      timers.push(setTimeout(() => pola.classList.add('out'), 200));
      timers.push(setTimeout(() => pola.classList.add('dev'), 1200));
      tip.textContent = '照片正在慢慢显影……';
      timers.push(
        setTimeout(() => {
          tip.textContent = '可以把贴纸拖到照片上：拖动挪位置，点一下换大小，双击删掉。';
          tray.classList.add('on');
          acts2.innerHTML = '';
          acts2.appendChild(btn('挂到照片墙', hang));
          acts2.appendChild(btn('下载拍立得', save, true));
          acts2.appendChild(
            btn(
              '再拍一张',
              () => {
                pola.classList.remove('out', 'dev');
                tray.classList.remove('on');
                acts2.innerHTML = '';
                hint.style.display = '';
                tip.textContent = '再来一张！';
              },
              true,
            ),
          );
        }, 3600),
      );
    }
    function snap() {
      if (!stream) {
        startCam();
        return;
      }
      if (!vid.videoWidth || vid.readyState < 2 || $(el, '#snap').disabled) return;
      $(el, '#snap').disabled = true;
      let n = 3;
      count.textContent = n;
      beep(660);
      countdown = setInterval(() => {
        if (document.hidden || !stream || !vid.videoWidth || vid.readyState < 2) {
          releaseCamera();
          return;
        }
        n--;
        if (n > 0) {
          count.textContent = n;
          beep(660);
          return;
        }
        clearInterval(countdown);
        countdown = 0;
        count.textContent = '';
        shutterSound();
        flash.classList.remove('go');
        void flash.offsetWidth;
        flash.classList.add('go');
        print(fromSource(vid, vid.videoWidth, vid.videoHeight, mirror));
        $(el, '#snap').disabled = false;
      }, 800);
    }
    $(el, '#snap').onclick = snap;
    $(el, '#shut').onclick = snap;
    $(el, '#pick').onclick = () => $(el, '#file').click();
    for (const id of ['#file', '#filecam'])
      $(el, id).onchange = (e) => {
        const f = e.target.files[0];
        if (!f) return;
        e.target.value = '';
        const im = new Image(),
          url = URL.createObjectURL(f);
        im.onerror = () => {
          URL.revokeObjectURL(url);
          if (!closed) tip.textContent = '读不到这张照片，换一张再试试。';
        };
        im.onload = () => {
          try {
            if (closed) return;
            flash.classList.remove('go');
            void flash.offsetWidth;
            flash.classList.add('go');
            print(fromSource(im, im.naturalWidth, im.naturalHeight, false));
          } finally {
            URL.revokeObjectURL(url);
          }
        };
        im.src = url;
      };
    // stickers onto the print
    const sizes = [64, 88, 48];
    function addSticker(i, x, y) {
      const s = document.createElement('div');
      s.className = 'stk';
      s.innerHTML = STICKERS[i].svg;
      s.dataset.i = i;
      s.dataset.sz = 0;
      s.dataset.rot = ((Math.random() - 0.5) * 24).toFixed(1);
      s.style.width = s.style.height = sizes[0] + 'px';
      s.style.left = x - 32 + 'px';
      s.style.top = y - 32 + 'px';
      s.style.transform = `rotate(${s.dataset.rot}deg)`;
      shot.appendChild(s);
      bindMove(s);
    }
    function bindMove(s) {
      let d = null;
      s.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        d = { x: e.clientX, y: e.clientY, l: s.offsetLeft, t: s.offsetTop, m: 0 };
        s.setPointerCapture(e.pointerId);
      });
      s.addEventListener('pointermove', (e) => {
        if (!d) return;
        const dx = e.clientX - d.x,
          dy = e.clientY - d.y;
        d.m = Math.max(d.m, Math.abs(dx) + Math.abs(dy));
        s.style.left = d.l + dx + 'px';
        s.style.top = d.t + dy + 'px';
      });
      s.addEventListener('pointerup', () => {
        if (d && d.m < 4) {
          const z = (+s.dataset.sz + 1) % sizes.length,
            old = s.offsetWidth,
            nw = sizes[z];
          s.dataset.sz = z;
          s.style.width = s.style.height = nw + 'px';
          s.style.left = s.offsetLeft - (nw - old) / 2 + 'px';
          s.style.top = s.offsetTop - (nw - old) / 2 + 'px';
        }
        d = null;
      });
      s.addEventListener('dblclick', () => s.remove());
    }
    tray.querySelectorAll('button').forEach((b) =>
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        const i = +b.dataset.i,
          ghost = document.createElement('div');
        ghost.className = 'stk';
        ghost.innerHTML = STICKERS[i].svg;
        Object.assign(ghost.style, {
          position: 'fixed',
          zIndex: 70,
          pointerEvents: 'none',
          width: '64px',
          height: '64px',
          left: e.clientX - 32 + 'px',
          top: e.clientY - 32 + 'px',
        });
        document.body.appendChild(ghost);
        const mv = (ev) => {
          ghost.style.left = ev.clientX - 32 + 'px';
          ghost.style.top = ev.clientY - 32 + 'px';
        };
        const up = (ev) => {
          removeEventListener('pointermove', mv);
          removeEventListener('pointerup', up);
          ghost.remove();
          const r = shot.getBoundingClientRect();
          if (ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom)
            addSticker(i, ev.clientX - r.left, ev.clientY - r.top);
        };
        addEventListener('pointermove', mv);
        addEventListener('pointerup', up);
      }),
    );
    // final print with stickers + caption, like a real instant photo
    async function compose() {
      const W = 600,
        H = 730,
        c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const g = c.getContext('2d'),
        P = 536,
        k = P / shot.clientWidth;
      g.fillStyle = '#fdfcf8';
      g.fillRect(0, 0, W, H);
      for (let i = 0; i < 1800; i++) {
        g.fillStyle = `rgba(120,100,80,${Math.random() * 0.05})`;
        g.fillRect(Math.random() * W, Math.random() * H, 2, 2);
      }
      g.drawImage(photo, 32, 32, P, P);
      for (const s of shot.querySelectorAll('.stk')) {
        const im = svgImage(STICKERS[s.dataset.i].svg);
        if (!im.complete)
          await new Promise((resolve) => {
            im.onload = im.onerror = resolve;
          });
        if (!im.naturalWidth) continue;
        const w = s.offsetWidth * k,
          rot = ((+s.dataset.rot || 0) * Math.PI) / 180;
        g.save();
        g.beginPath();
        g.rect(32, 32, P, P);
        g.clip();
        g.translate(32 + (s.offsetLeft + s.offsetWidth / 2) * k, 32 + (s.offsetTop + s.offsetHeight / 2) * k);
        g.rotate(rot);
        g.drawImage(im, -w / 2, -w / 2, w, w);
        g.restore();
      }
      g.font = '54px "Princess Sofia", cursive';
      g.fillStyle = '#22362c';
      g.textAlign = 'center';
      g.fillText(C.angel.caption, W / 2, H - 58);
      return c;
    }
    async function hang() {
      const c = await compose();
      if (closed) return;
      if (opts.onPhoto) opts.onPhoto(c);
      tip.textContent = '挂好啦！这张照片已挂到这个浏览器的照片墙上。';
      acts2.innerHTML = '';
      acts2.appendChild(btn('去照片墙看看 →', () => close(true)));
      acts2.appendChild(
        btn(
          '再拍一张',
          () => {
            pola.classList.remove('out', 'dev');
            tray.classList.remove('on');
            acts2.innerHTML = '';
            hint.style.display = '';
            tip.textContent = '再来一张！';
          },
          true,
        ),
      );
      const [x, y] = centerOf(pola);
      stopBurst = burst(x, y, 70);
    }
    async function save() {
      const image = await compose();
      image.toBlob((blob) => {
        if (!blob || closed) return;
        const link = document.createElement('a');
        link.download = NAME + '-polaroid.png';
        link.href = URL.createObjectURL(blob);
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      }, 'image/png');
    }
    return () => {
      closed = true;
      document.removeEventListener('visibilitychange', releaseWhenHidden);
      window.removeEventListener('pagehide', releaseCamera);
      releaseCamera();
      timers.forEach(clearTimeout);
      flash.remove();
      if (stopBurst) stopBurst();
    };
  };

  // =================================================================
  // card · benefit photocards in polka sleeves
  // =================================================================
  BUILD.card = (el) => {
    const CARDS = C.cards;
    let idx = 0,
      stopBurst,
      sleeveTimer;
    el.innerHTML = `
      <p class="st-line">圣诞特典 · 拆一张小卡</p>
      <div class="pc-zone" id="zone"></div>
      <small class="st-sub" id="cs">点一下卡套，撕开</small>
      <div class="pc-shelf" id="shelf">${CARDS.map(() => '<i class="empty"></i>').join('')}</div>
      <div class="st-actions" id="ca"></div>`;
    const zone = $(el, '#zone'),
      cs = $(el, '#cs'),
      ca = $(el, '#ca'),
      shelf = $(el, '#shelf');
    const coarse = matchMedia('(pointer: coarse)').matches;
    function deal() {
      const c = CARDS[idx],
        fit = (C.photos[c.photo] && C.photos[c.photo].fit) || 'cover',
        bg = Photos.css(c.photo, 200, 292, fit);
      zone.innerHTML = `
        <div class="pc" id="pc" role="button" tabindex="-1" aria-label="翻转小卡" aria-pressed="false"><div class="pc-tilt"><div class="pc-inner">
          <div class="pc-face pc-front"><div class="ph"></div><span class="no">No.${escapeText(c.no)}</span><div class="holo"></div></div>
          <div class="pc-face pc-back"><div class="script">${escapeText(C.cafe)}</div><p>${escapeText(c.text)}</p></div>
        </div></div></div>
        <button class="sleeve" id="sl" aria-label="撕开第 ${idx + 1} 张小卡的卡套"><span class="tear"></span><span class="lbl"><span class="big-script">XMAS</span><span class="sleeve-no">christmas benefit · No.${escapeText(c.no)}</span></span></button>`;
      const pc = $(zone, '#pc'),
        sl = $(zone, '#sl'),
        inner = $(pc, '.pc-inner');
      $(pc, '.pc-front .ph').style.background = bg;
      sl.onclick = () => {
        sl.disabled = true;
        sl.classList.add('opened');
        pc.tabIndex = 0;
        sleeveTimer = setTimeout(() => pc.classList.add('out'), 120);
        cs.textContent = coarse ? '轻点翻面 · 拖动小卡看镭射' : '轻点翻面 · 移动鼠标看镭射';
      };
      let flipped = false,
        drag = null,
        ignoreClick = false;
      pc.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          ignoreClick = false;
          pc.click();
        }
      };
      pc.onclick = () => {
        if (ignoreClick || !pc.classList.contains('out')) return;
        flipped = !flipped;
        inner.style.transform = flipped ? 'rotateY(180deg)' : '';
        pc.setAttribute('aria-pressed', String(flipped));
        if (flipped && !ca.children.length) {
          const last = idx === CARDS.length - 1;
          ca.appendChild(
            btn(last ? '收好，集齐了' : '收好，再拆一张', () => {
              const slot = shelf.children[idx];
              slot.className = '';
              slot.style.background = bg;
              ca.innerHTML = '';
              idx++;
              if (idx < CARDS.length) {
                deal();
                cs.textContent = '点一下卡套，撕开';
              } else {
                zone.classList.add('collected');
                zone.innerHTML = '<div class="big-script">complete!</div>';
                cs.textContent = `${CARDS.length} 张特典都收好了。`;
                ca.appendChild(nextBtn());
                const [x, y] = centerOf(zone);
                stopBurst = burst(x, y, 80);
              }
            }),
          );
        }
      };
      const tilt = $(pc, '.pc-tilt');
      function shine(e, rect) {
        const unit = (coord, start, length) => Math.max(-1, Math.min(1, ((coord - start) / length - 0.5) * 2.8));
        const x = unit(e.clientX, rect.left, rect.width),
          y = unit(e.clientY, rect.top, rect.height);
        tilt.style.transform = `rotateY(${x * 15}deg) rotateX(${-y * 12}deg)`;
        pc.style.setProperty('--hx', 50 + x * 48 + '%');
        pc.style.setProperty('--hy', 50 + y * 48 + '%');
      }
      pc.onpointerdown = (e) => {
        if (!pc.classList.contains('out') || drag || e.button !== 0) return;
        ignoreClick = false;
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, rect: pc.getBoundingClientRect() };
        pc.setPointerCapture(e.pointerId);
        pc.classList.add('tracking');
        shine(e, drag.rect);
      };
      pc.onpointermove = (e) => {
        if (drag && drag.id === e.pointerId) {
          if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) ignoreClick = true;
          shine(e, drag.rect);
        } else if (!drag && e.pointerType === 'mouse' && pc.classList.contains('out')) {
          pc.classList.add('tracking');
          shine(e, pc.getBoundingClientRect());
        }
      };
      function settle() {
        pc.classList.remove('tracking');
        tilt.style.transform = '';
      }
      function end(e) {
        if (drag && e.pointerId === drag.id) {
          drag = null;
          settle();
        }
      }
      pc.onpointerup = end;
      pc.onpointercancel = end;
      pc.onlostpointercapture = end;
      pc.onpointerleave = () => {
        if (!drag) settle();
      };
    }
    if (CARDS.length) deal();
    else {
      cs.textContent = '卡架暂时空着，去下一站逛逛吧。';
      ca.appendChild(nextBtn());
    }
    return () => {
      clearTimeout(sleeveTimer);
      if (stopBurst) stopBurst();
    };
  };

  // =================================================================
  // dream · turn the gacha, open the capsule, scratch the wish coupon
  // =================================================================
  const GACHA = `<svg viewBox="0 0 240 300">
    <circle cx="120" cy="92" r="86" fill="rgba(255,240,214,.6)" stroke="#22362c" stroke-width="4"/>
    <g class="dome-caps">${[
      [70, 120],
      [100, 136],
      [134, 130],
      [166, 118],
      [86, 92],
      [122, 100],
      [156, 86],
      [104, 64],
      [140, 58],
      [72, 62],
    ]
      .map(
        ([x, y], i) =>
          `<g><circle cx="${x}" cy="${y}" r="17" fill="${['#22362c', '#b3232f', '#e6c377', '#fff8ea', '#7e1622'][i % 5]}"/><path d="M${x - 17} ${y} a17 17 0 0 0 34 0 Z" fill="#fff" opacity=".75"/><circle cx="${x - 6}" cy="${y - 7}" r="4" fill="#fff" opacity=".6"/></g>`,
      )
      .join('')}</g>
    <ellipse cx="96" cy="44" rx="34" ry="14" fill="#fff" opacity=".45" transform="rotate(-25 96 44)"/>
    <rect x="34" y="170" width="172" height="124" rx="18" fill="#22362c"/><rect x="50" y="184" width="140" height="58" rx="10" fill="#fff8ea"/>
    <text x="120" y="222" text-anchor="middle" font-family="Princess Sofia, cursive" font-size="28" fill="#22362c">lucky dream</text>
    <rect x="94" y="252" width="52" height="34" rx="8" fill="#132a22"/><rect x="96" y="254" width="48" height="10" rx="4" fill="#b3232f"/>
    <g class="knob"><circle cx="180" cy="266" r="20" fill="#b3232f" stroke="#fff8ea" stroke-width="4"/><rect x="164" y="262" width="32" height="8" rx="4" fill="#fff8ea"/></g>
    <rect x="30" y="164" width="180" height="12" rx="6" fill="#3c5a49"/></svg>`;
  BUILD.dream = (el) => {
    const CP = C.coupons;
    let ci = 0,
      rot = 0,
      busy = false,
      stopBurst;
    const timers = [];
    el.innerHTML = `
      <p class="st-line">转一下扭蛋，看看今年的好运</p>
      <div class="gacha-stage" id="stage">
        <div class="gacha" id="gacha">${GACHA}</div>
        <div class="capsule" id="cap"><div class="top"></div><div class="bot"></div></div>
        <div class="coupon" id="cp"></div>
      </div>
      <small class="st-sub" id="ds">点扭蛋机右下角的旋钮，转一下</small>
      <div class="wallet" id="wallet">${CP.map(() => '<i class="empty">·</i>').join('')}</div>
      <div class="st-actions" id="da"></div>`;
    const gacha = $(el, '#gacha'),
      knob = $(gacha, '.knob'),
      cap = $(el, '#cap'),
      cp = $(el, '#cp'),
      ds = $(el, '#ds'),
      da = $(el, '#da'),
      wallet = $(el, '#wallet');
    if (!CP.length) {
      ds.textContent = '扭蛋机今天补货中，去下一站逛逛吧。';
      da.appendChild(nextBtn());
    }
    function turn() {
      if (busy || ci >= CP.length) return;
      busy = true;
      rot += 360;
      knob.style.transform = `rotate(${rot}deg)`;
      gacha.classList.remove('shake');
      void gacha.offsetWidth;
      gacha.classList.add('shake');
      ds.textContent = '咔哒、咔哒……';
      timers.push(
        setTimeout(() => {
          cap.className = 'capsule drop';
          ds.textContent = '掉出来一颗扭蛋，点开它';
        }, 1100),
      );
    }
    gacha.addEventListener('click', turn);
    cap.onclick = () => {
      if (!cap.classList.contains('drop') || cap.classList.contains('open')) return;
      cap.classList.add('open');
      gacha.classList.add('dim');
      const c = CP[ci];
      cp.innerHTML = `<div><div class="k">LUCKY DREAM · No.0${ci + 1}</div><div class="t">for ${escapeText(NAME)}</div><div class="n">刮开涂层，收下好运<br>有效期：一辈子</div></div>
        <div class="scr"><div class="prize" aria-hidden="true"><em>${escapeText(c.icon)}</em><b>${escapeText(c.title)}</b><span>${escapeText(c.desc)}</span></div><canvas role="button" tabindex="0" aria-label="刮开涂层，键盘按回车揭晓"></canvas></div>`;
      setupScratch($(cp, 'canvas'));
      timers.push(
        setTimeout(() => {
          cp.classList.add('show');
          ds.textContent = '用手指或鼠标刮开涂层';
        }, 350),
      );
    };
    function setupScratch(cv) {
      const width = cv.clientWidth,
        height = cv.clientHeight,
        dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(width * dpr);
      cv.height = Math.round(height * dpr);
      const g = cv.getContext('2d');
      g.scale(cv.width / width, cv.height / height);
      const gr = g.createLinearGradient(0, 0, width, height);
      gr.addColorStop(0, '#d9eeea');
      gr.addColorStop(0.35, '#f7fdfb');
      gr.addColorStop(0.55, '#c6e6df');
      gr.addColorStop(1, '#e9f6f3');
      g.fillStyle = gr;
      g.fillRect(0, 0, width, height);
      g.fillStyle = 'rgba(91,58,41,.8)';
      for (let y = 8, row = 0; y < height; y += 16, row++) {
        for (let x = 8 + (row % 2) * 8; x < width; x += 16) {
          g.beginPath();
          g.arc(x, y, 1.6, 0, 7);
          g.fill();
        }
      }
      g.fillStyle = '#22362c';
      g.font = '500 14px ' + getComputedStyle(cv).getPropertyValue('--cn');
      g.textAlign = 'center';
      g.fillText('刮开这里', width / 2, height / 2 + 4);
      const radius = 16,
        prize = $(cp, '.prize');
      g.globalCompositeOperation = 'destination-out';
      g.lineCap = 'round';
      g.lineWidth = 2 * radius;
      // Track a small grid of evenly spaced sample points without reading GPU pixels on touchmove.
      const samples = [];
      for (let y = 0; y < 12; y++)
        for (let x = 0; x < 16; x++)
          samples.push({ x: ((x + 0.5) * width) / 16, y: ((y + 0.5) * height) / 12, cleared: false });
      let cleared = 0,
        pointer = null,
        last = null,
        done = false;
      function reveal() {
        if (done) return;
        done = true;
        prize.style.visibility = 'visible';
        prize.removeAttribute('aria-hidden');
        cv.style.opacity = '0';
        cv.tabIndex = -1;
        revealed();
      }
      function stroke(e) {
        const r = cv.getBoundingClientRect(),
          x = ((e.clientX - r.left) * width) / r.width,
          y = ((e.clientY - r.top) * height) / r.height;
        const from = last || { x, y },
          dx = x - from.x,
          dy = y - from.y,
          length2 = dx * dx + dy * dy;
        g.beginPath();
        g.moveTo(from.x, from.y);
        g.lineTo(x, y);
        g.stroke();
        g.beginPath();
        g.arc(x, y, radius, 0, Math.PI * 2);
        g.fill();
        last = { x, y };
        for (const point of samples) {
          if (point.cleared) continue;
          const distance =
            length2 && Math.max(0, Math.min(1, ((point.x - from.x) * dx + (point.y - from.y) * dy) / length2));
          const nearX = point.x - from.x - distance * dx,
            nearY = point.y - from.y - distance * dy;
          if (nearX * nearX + nearY * nearY <= radius * radius) {
            point.cleared = true;
            cleared++;
          }
        }
        if (cleared >= samples.length / 2) reveal();
      }
      cv.onpointerdown = (e) => {
        if (done || pointer !== null || e.button !== 0) return;
        pointer = e.pointerId;
        last = null;
        cv.setPointerCapture(pointer);
        stroke(e);
        prize.style.visibility = 'visible';
      };
      cv.onpointermove = (e) => {
        if (!done && e.pointerId === pointer) stroke(e);
      };
      cv.onpointerup =
        cv.onpointercancel =
        cv.onlostpointercapture =
          (e) => {
            if (e.pointerId === pointer) pointer = null;
          };
      cv.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          reveal();
        }
      };
    }
    function revealed() {
      ds.textContent = `是「${CP[ci].title}」！`;
      da.innerHTML = '';
      da.appendChild(
        btn('收进券包', () => {
          const w = wallet.children[ci];
          w.className = '';
          w.textContent = CP[ci].icon + ' ' + CP[ci].title;
          cp.classList.remove('show');
          cap.className = 'capsule';
          gacha.classList.remove('dim');
          da.innerHTML = '';
          ci++;
          busy = false;
          if (ci < CP.length) ds.textContent = `还有 ${CP.length - ci} 颗，再转一下`;
          else {
            ds.textContent = '把好运带走吧。夸夸券随时找我兑！';
            da.appendChild(nextBtn());
            const [x, y] = centerOf(wallet);
            stopBurst = burst(x, y, 70);
          }
        }),
      );
    }
    return () => {
      timers.forEach(clearTimeout);
      if (stopBurst) stopBurst();
    };
  };

  // =================================================================
  // film · pull the roll out of the canister, one memory per frame
  // =================================================================
  const CANISTER = `<svg viewBox="0 0 92 150"><rect x="30" y="2" width="32" height="14" rx="3" fill="#3c5a49"/><rect x="8" y="14" width="76" height="122" rx="12" fill="#b3232f" stroke="#22362c" stroke-width="3"/>
    <rect x="8" y="40" width="76" height="70" fill="#22362c"/><text x="46" y="70" text-anchor="middle" font-family="Princess Sofia, cursive" font-size="22" fill="#fff8ea">XMAS</text><text x="46" y="94" text-anchor="middle" font-family="Georgia" font-size="13" fill="#b3232f">200 · 36</text>
    <rect x="8" y="132" width="76" height="12" rx="4" fill="#3c5a49"/><rect x="80" y="58" width="12" height="40" rx="3" fill="#2a2422"/></svg>`;
  BUILD.film = (el) => {
    const F = C.film.frames,
      FW = 166,
      LEADER = 70;
    el.innerHTML = `
      <p class="st-line">这一卷，是我们的日常</p>
      <div class="film-stage" id="fs">
        <div class="canister">${CANISTER}</div>
        <div class="strip-win" id="win"><div class="strip" id="strip">
          <div class="leader"></div>
          ${F.map(() => '<div class="fr ph"></div>').join('')}
          <div class="fr empty">${escapeText(C.film.last)}</div>
        </div></div>
        <div class="pull-hint" id="ph">按住胶片往右拉 →</div>
      </div>
      <div class="film-cap" id="cap" hidden><time></time><p></p></div>
      <div class="film-dots" id="dots">${F.map(() => '<i></i>').join('')}<i></i></div>
      <div class="st-actions" id="fa"></div>`;
    const win = $(el, '#win'),
      strip = $(el, '#strip'),
      cap = $(el, '#cap'),
      dots = $(el, '#dots'),
      fa = $(el, '#fa'),
      ph = $(el, '#ph');
    strip.querySelectorAll('.fr.ph').forEach((frame, i) => {
      frame.style.background = Photos.css(F[i].photo, 300, 208);
    });
    const total = LEADER + FW * (F.length + 1);
    let L = 40,
      shown = -1,
      done = false;
    const place = (anim) => {
      strip.style.transition = anim ? 'left .45s cubic-bezier(.2,.9,.2,1)' : 'none';
      strip.style.left = L - total + 'px';
    };
    place(false);
    function update() {
      const k = Math.min(F.length + 1, Math.floor((L - LEADER + 24) / FW)); // frames fully out
      if (k >= 1 && k - 1 !== shown) {
        shown = k - 1;
        const frame = F[shown];
        cap.querySelector('time').textContent = frame?.date || '';
        cap.querySelector('p').textContent = frame?.text || '';
        cap.hidden = !frame?.date && !frame?.text;
        [...dots.children].forEach((d, i) => d.classList.toggle('on', i <= shown));
      }
      if (!done && shown >= F.length) {
        done = true;
        fa.appendChild(nextBtn());
        ph.style.display = 'none';
      }
    }
    let drag = null;
    win.addEventListener('pointerdown', (e) => {
      drag = { x: e.clientX, L };
      win.setPointerCapture(e.pointerId);
      ph.style.opacity = 0;
    });
    win.addEventListener('pointermove', (e) => {
      if (!drag) return;
      L = Math.max(40, Math.min(total, drag.L + (e.clientX - drag.x)));
      place(false);
      update();
    });
    const end = () => {
      if (!drag) return;
      drag = null;
      L = Math.max(40, Math.min(total, LEADER + Math.round((L - LEADER) / FW) * FW));
      place(true);
      update();
    };
    win.addEventListener('pointerup', end);
    win.addEventListener('pointercancel', end);
    fa.appendChild(
      btn(
        '拉出一格',
        () => {
          ph.style.opacity = 0;
          const currentFrame = Math.max(0, Math.round((L - LEADER) / FW));
          L = Math.min(total, LEADER + (currentFrame + 1) * FW);
          place(true);
          update();
        },
        true,
      ),
    );
  };

  // =================================================================
  // echo · public guestbook
  // =================================================================
  const NOTE_COLORS = ['#fff8e4', '#dff3ed', '#efe0cf', '#ffffff', '#f7e9dc', '#e6f6f1'];
  BUILD.echo = (el) => {
    const store = window.CafeGuestData;
    let closed = false;
    const signature = C.guestbookSignature || NAME;
    el.innerHTML = `
      <p class="st-line">大家写给你的话</p>
      <div class="wall" id="wall"></div>
      <dialog class="note-full" id="full" aria-labelledby="note-author" aria-describedby="note-message">
        <div class="card"><b id="note-author"></b><p id="note-message"></p><div class="st-actions"></div></div>
      </dialog>
      <small class="st-sub">轻点便签可放大</small>
      <div class="compose" id="comp"><textarea id="ta" maxlength="60" aria-label="新便签，仅保存在这个浏览器" placeholder="写一句话，只贴在这个浏览器里……"></textarea><button class="btn" id="stick">贴上去</button></div>
      <div class="st-actions" id="ea"></div>`;
    const wall = $(el, '#wall'),
      full = $(el, '#full'),
      ea = $(el, '#ea');
    let audio = null;
    full.onclose = () => {
      audio?.pause();
      audio = null;
    };
    function addNote(n) {
      const index = wall.children.length;
      const b = document.createElement('button');
      b.className = 'note' + (index % 3 === 1 ? ' heart' : '');
      b.style.setProperty('--paper-color', NOTE_COLORS[index % NOTE_COLORS.length]);
      b.style.setProperty('--paper-angle', (((index * 37) % 9) - 4) * 0.55 + 'deg');
      if (b.classList.contains('heart')) {
        b.innerHTML =
          '<svg class="heart-paper" viewBox="0 0 118 104" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M59 103 C 42 91 2 70 2 36 C 2 8 34 -9 59 17 C 84 -9 116 8 116 36 C 116 68 79 91 59 103 Z"/></svg>';
      }
      b.setAttribute('aria-haspopup', 'dialog');
      const author = document.createElement('b'),
        message = document.createElement('span');
      author.textContent = n.from;
      message.textContent = n.text;
      b.append(author, message);
      if (n.audio) {
        const mic = document.createElement('i');
        mic.className = 'mic';
        mic.textContent = '🎙';
        b.append(mic);
      }
      b.onclick = () => {
        b.classList.add('read');
        $(full, '#note-author').textContent = n.from;
        $(full, '#note-message').textContent = n.text;
        const acts = $(full, '.st-actions');
        acts.textContent = '';
        if (n.audio)
          acts.appendChild(
            btn(
              '▶ 听语音',
              () => {
                audio?.pause();
                audio = new Audio(n.audio);
                audio.play();
              },
              true,
            ),
          );
        acts.appendChild(btn('收起', () => full.close()));
        b.focus({ preventScroll: true });
        full.showModal();
      };
      wall.appendChild(b);
      return b;
    }
    C.guestbook.forEach(addNote);
    store.ready.then(() => {
      if (!closed) store.getNotes().forEach((text) => addNote({ from: signature, text }));
    });
    const comp = $(el, '#comp'),
      input = $(el, '#ta');
    ea.appendChild(
      btn(
        '我也写一张',
        () => {
          if (comp.classList.toggle('on')) input.focus();
        },
        true,
      ),
    );
    ea.appendChild(nextBtn());
    $(el, '#stick').onclick = async () => {
      const text = input.value.trim();
      if (!text) return;
      const save = store.addNote(text);
      const hint = el.querySelector('.st-sub');
      input.value = '';
      comp.classList.remove('on');
      addNote({ from: signature, text }).focus();
      const kept = await save;
      if (!closed)
        hint.textContent = kept ? '贴好啦 · 这张便签只保存在你的设备上' : '贴好啦 · 这张便签仅在本次体验里可见';
    };
    return () => {
      closed = true;
      audio?.pause();
      if (full.open) full.close();
    };
  };

  // =================================================================
  // love · break the seal, open the envelope, read the letter → finale
  // =================================================================
  BUILD.love = (el) => {
    const Lt = C.letter;
    const timers = [];
    el.innerHTML = `
      <p class="st-line" id="ll">最后，有一封写给你的信</p>
      <div class="letter-stage">
        <div class="envelope" id="env"><div class="body"></div><div class="flap"></div><div class="to">To ${escapeText(NAME)}</div><div class="seal" id="seal" title="揭开封蜡"><span>${escapeText(NAME[0])}</span></div></div>
        <div class="paper" id="paper"><div class="to">${escapeText(Lt.to)}</div>${Lt.body.map((p) => `<p>${escapeText(p)}</p>`).join('')}<div class="sign">${escapeText(Lt.from)}<br><span class="script">${escapeText(Lt.date)}</span></div></div>
      </div>
      <small class="st-sub" id="ls">点一下封蜡</small>
      <div class="st-actions" id="la"></div>`;
    const env = $(el, '#env'),
      seal = $(el, '#seal'),
      paper = $(el, '#paper'),
      ls = $(el, '#ls'),
      la = $(el, '#la');
    seal.onclick = () => {
      if (seal.classList.contains('broken')) return;
      seal.classList.add('broken');
      ls.textContent = '';
      timers.push(setTimeout(() => env.classList.add('open'), 400));
      timers.push(
        setTimeout(() => {
          env.classList.add('gone');
          env.style.position = 'absolute';
          paper.style.display = 'block';
          void paper.offsetWidth;
          paper.classList.add('show');
          $(el, '#ll').textContent = '';
        }, 1400),
      );
      const ps = [...paper.querySelectorAll('p')];
      ps.forEach((p, i) => timers.push(setTimeout(() => p.classList.add('on'), 1800 + i * 900)));
      timers.push(
        setTimeout(
          () => {
            $(paper, '.sign').classList.add('on');
            la.appendChild(btn('点亮整间咖啡厅', () => close(true)));
          },
          1800 + ps.length * 900 + 400,
        ),
      );
    };
    return () => timers.forEach(clearTimeout);
  };

  function cakeSVG() {
    const candles = [118, 150, 182]
      .map(
        (x, i) => `
      <g class="candle">
        <rect x="${x - 4}" y="66" width="8" height="42" rx="3" fill="url(#cdl)"/>
        <line x1="${x}" y1="66" x2="${x}" y2="60" stroke="#6b7c7a" stroke-width="1.4"/>
        <g class="flame" data-i="${i}">
          <ellipse cx="${x}" cy="48" rx="13" ry="16" fill="url(#halo)"/>
          <path d="M${x} 34 C ${x + 7} 44, ${x + 6} 58, ${x} 60 C ${x - 6} 58, ${x - 7} 44, ${x} 34 Z" fill="url(#fl)"/>
        </g>
      </g>`,
      )
      .join('');
    const pearls = (n) => Array.from({ length: n }, (_, i) => i);
    return `<svg viewBox="0 0 300 300" aria-label="圣诞蛋糕">
      <defs>
        <linearGradient id="tier" x1="0" x2="1"><stop offset="0" stop-color="#e3f1ee"/><stop offset=".35" stop-color="#ffffff"/><stop offset="1" stop-color="#d8ebe7"/></linearGradient>
        <linearGradient id="cdl" x1="0" x2="1"><stop offset="0" stop-color="#bff3f6"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#9fe3ea"/></linearGradient>
        <radialGradient id="fl" cx=".5" cy=".7" r=".6"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#fff3b8"/><stop offset="1" stop-color="#ffb36b" stop-opacity=".2"/></radialGradient>
        <radialGradient id="halo"><stop offset="0" stop-color="#fff6cc" stop-opacity=".9"/><stop offset="1" stop-color="#fff6cc" stop-opacity="0"/></radialGradient>
        <pattern id="lacep" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="2.4" fill="none" stroke="#bcd7d2" stroke-width="1"/><circle cx="0" cy="0" r="1.2" fill="#cfe3df"/><circle cx="16" cy="16" r="1.2" fill="#cfe3df"/></pattern>
      </defs>
      <ellipse cx="150" cy="268" rx="128" ry="16" fill="rgba(110,160,150,.18)"/>
      <ellipse cx="150" cy="258" rx="124" ry="15" fill="#f4fbfa" stroke="#ffffff" stroke-width="2"/>
      <rect x="52" y="172" width="196" height="84" rx="8" fill="url(#tier)"/>
      <rect x="52" y="200" width="196" height="34" fill="url(#lacep)" opacity=".9"/>
      <ellipse cx="150" cy="172" rx="98" ry="15" fill="#fbfffe"/>
      <path d="M52 174 q8 18 16 0 q8 22 16 0 q8 14 16 0 q8 24 16 0 q8 16 16 0 q8 20 16 0 q8 14 16 0 q8 22 16 0 q8 16 16 0 q8 20 16 0 q8 14 16 0 q8 18 16 0 q2 6 4 0 Z" fill="#a9eef3" opacity=".9"/>
      ${pearls(14)
        .map((i) => `<circle cx="${60 + i * 13.5}" cy="254" r="4.2" fill="#ffffff" stroke="#cfe6e2"/>`)
        .join('')}
      <rect x="88" y="108" width="124" height="66" rx="7" fill="url(#tier)"/>
      <ellipse cx="150" cy="108" rx="62" ry="11" fill="#fbfffe"/>
      <path d="M88 110 q7 14 14 0 q7 18 14 0 q7 12 14 0 q7 18 14 0 q7 12 14 0 q7 16 14 0 q7 12 14 0 q7 18 14 0 q5 10 12 0 Z" fill="#a9eef3" opacity=".9"/>
      ${pearls(9)
        .map((i) => `<circle cx="${95 + i * 13.8}" cy="172" r="3.4" fill="#ffffff" stroke="#cfe6e2"/>`)
        .join('')}
      <text x="150" y="152" text-anchor="middle" font-family="Princess Sofia, cursive" font-size="20" fill="#7fd9e1">${escapeText(NAME.slice(0, 10))}</text>
      ${candles}
    </svg>`;
  }

  BUILD.wish = (el) => {
    el.innerHTML = `
      <p class="st-line" id="wl">${escapeText(C.wish.line)}</p>
      <div class="cake-wrap" id="cake">${cakeSVG()}</div>
      <div class="mic-meter" id="mm"><i></i></div>
      <small class="st-sub" id="ws">想好了再点下面</small>
      <div class="st-actions" id="wa"><button class="btn" id="wb">许好了</button></div>`;
    const flames = [...el.querySelectorAll('.flame')];
    const svg = el.querySelector('svg');
    let phase = 0,
      blow = 0,
      holding = false,
      raf,
      mic,
      stopBurst;
    let previous = performance.now();
    const strength = new Array(flames.length).fill(1);
    const wl = el.querySelector('#wl'),
      ws = el.querySelector('#ws'),
      wa = el.querySelector('#wa');
    el.querySelector('#wb').onclick = () => {
      phase = 1;
      wl.textContent = '现在，吹灭蜡烛';
      wa.innerHTML = '<button type="button" class="btn" id="mic">用麦克风吹蜡烛</button>';
      mic = window.bindCandleMicrophone(el.querySelector('#mic'), ws, el.querySelector('#mm'));
    };
    const cake = el.querySelector('#cake');
    cake.addEventListener('pointerdown', (e) => {
      if (phase !== 1) return;
      holding = true;
      if (cake.setPointerCapture) cake.setPointerCapture(e.pointerId);
    });
    const up = () => {
      holding = false;
    };
    window.addEventListener('pointerup', up);
    cake.addEventListener('pointercancel', up);
    cake.addEventListener('lostpointercapture', up);
    const whenHidden = () => {
      if (document.hidden) up();
    };
    document.addEventListener('visibilitychange', whenHidden);
    function puff(x) {
      for (let k = 0; k < 4; k++) {
        const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        c.setAttribute('cx', x + (Math.random() - 0.5) * 6);
        c.setAttribute('cy', 56 - k * 4);
        c.setAttribute('r', 4 + Math.random() * 3);
        c.setAttribute('class', 'smoke');
        c.style.setProperty('--dx', (Math.random() - 0.5) * 30 + 'px');
        c.style.animationDelay = k * 0.12 + 's';
        svg.appendChild(c);
        setTimeout(() => c.remove(), 2200);
      }
    }
    function loop(now) {
      const step = Math.min(3, Math.max(0, (now - previous) / (1000 / 60)));
      previous = now;
      if (phase === 1) {
        const lvl = mic ? mic.level() : 0;
        const push = (holding ? 0.022 : 0) + (lvl > 0.09 ? lvl * 0.18 : 0);
        blow = push > 0 ? Math.min(1.4, blow + push * step) : Math.max(0, blow - 0.01 * step);
        flames.forEach((f, i) => {
          if (strength[i] <= 0) return;
          const target = 1 - blow * (0.8 + i * 0.12) + (push > 0 ? (Math.random() - 0.5) * 0.25 : 0);
          strength[i] += (target - strength[i]) * 0.25;
          f.style.setProperty('--f', Math.max(0.15, strength[i]).toFixed(2));
          if (strength[i] < 0.12) {
            strength[i] = 0;
            f.classList.add('out');
            puff([118, 150, 182][i]);
          }
        });
        if (strength.every((v) => v <= 0)) finish();
      }
      if (phase < 2) raf = requestAnimationFrame(loop);
    }
    function finish() {
      phase = 2;
      if (mic) {
        mic.dispose();
        mic = null;
      }
      el.querySelector('#mm').style.display = 'none';
      wl.innerHTML = '<span class="glow-title big-glow">wish granted</span>';
      ws.textContent = C.wish.after;
      wa.innerHTML = '';
      wa.appendChild(nextBtn());
      const [x, y] = centerOf(cake);
      stopBurst = burst(x, y - 60, 90);
    }
    loop(previous);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointerup', up);
      document.removeEventListener('visibilitychange', whenHidden);
      if (mic) mic.dispose();
      if (stopBurst) stopBurst();
    };
  };

  window.Stations = { LIST, open, close, NAME };
})();
