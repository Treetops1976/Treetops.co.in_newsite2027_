// A link marked data-movie opens its video in a player over the page. Without this script the link simply opens the file.
(() => {
  const links = document.querySelectorAll('a[data-movie]');
  if (!links.length || !window.HTMLDialogElement) return;
  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const PLAY = icon('M7 5l12 7-12 7z'), PAUSE = icon('M8 5v14M16 5v14'), SOUND = icon('M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12'),
    MUTED = icon('M4 9v6h4l5 4V5L8 9zM16.5 9.5l5 5M21.5 9.5l-5 5'), FULL = icon('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'),
    SMALL = icon('M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5'), CLOSE = icon('M6 6l12 12M18 6L6 18');
  const clock = s => { s = Math.floor(s || 0); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  let box, stage, video, seek, time, big, playBtn, muteBtn, fullBtn, end, fail, timer, opener, held, resume = 0;

  const build = link => {
    box = document.createElement('dialog');
    box.className = 'movie';
    box.setAttribute('aria-label', link.dataset.movie);
    box.innerHTML = `<div class="movie-stage">
      <video playsinline preload="auto" tabindex="-1"></video>
      <div class="movie-wait" aria-hidden="true"></div>
      <div class="movie-top"><p></p><button type="button" data-close aria-label="Close the film">${CLOSE}</button></div>
      <button type="button" class="movie-big" data-play aria-label="Play">${PLAY}</button>
      <div class="movie-end" hidden><button type="button" data-again>Watch again</button><a>See base camp</a></div>
      <div class="movie-fail" hidden><a target="_blank" rel="noopener">The film did not load here. Open it directly</a></div>
      <p class="movie-hint">Turn your phone for a bigger picture</p>
      <div class="movie-bar">
        <input class="movie-seek" type="range" min="0" max="1000" value="0" aria-label="Position in the film">
        <div class="movie-row"><button type="button" data-play data-toggle aria-label="Play">${PLAY}</button><span class="movie-time">0:00</span>
        <button type="button" data-mute aria-label="Mute">${SOUND}</button><button type="button" data-full aria-label="Full screen">${FULL}</button></div>
      </div></div>`;
    document.body.append(box);
    const q = s => box.querySelector(s);
    stage = q('.movie-stage'); video = q('video'); seek = q('.movie-seek'); time = q('.movie-time'); big = q('.movie-big');
    playBtn = q('[data-toggle]'); muteBtn = q('[data-mute]'); fullBtn = q('[data-full]'); end = q('.movie-end'); fail = q('.movie-fail');
    q('.movie-top p').textContent = link.dataset.movie;
    end.querySelector('a').href = link.dataset.more;
    fail.querySelector('a').href = link.href;
    video.poster = link.querySelector('img')?.src || '';
    video.src = link.href;

    const toggle = () => { video.paused || video.ended ? video.play().catch(() => {}) : video.pause(); };
    const wake = () => {
      stage.classList.remove('quiet');
      clearTimeout(timer);
      if (!video.paused) timer = setTimeout(() => { if (!stage.querySelector('.movie-bar :focus-visible, .movie-top :focus-visible')) stage.classList.add('quiet'); }, 2600);
    };
    const state = () => {
      const on = !video.paused && !video.ended;
      for (const b of [big, playBtn]) { b.innerHTML = on ? PAUSE : PLAY; b.setAttribute('aria-label', on ? 'Pause' : 'Play'); }
      end.hidden = !video.ended; big.hidden = on || video.ended;
      wake();
    };
    const progress = () => {
      const d = video.duration || 0, t = video.currentTime;
      if (d) {
        seek.value = Math.round(t / d * 1000);
        seek.style.setProperty('--done', t / d * 100 + '%');
        const b = video.buffered;
        seek.style.setProperty('--got', (b.length ? b.end(b.length - 1) / d * 100 : 0) + '%');
      }
      seek.setAttribute('aria-valuetext', `${clock(t)} of ${clock(d)}`);
      time.textContent = `${clock(t)} / ${clock(d)}`;
    };
    for (const e of ['play', 'pause', 'ended']) video.addEventListener(e, state);
    for (const e of ['timeupdate', 'loadedmetadata', 'progress']) video.addEventListener(e, progress);
    video.addEventListener('loadedmetadata', () => { if (resume) video.currentTime = resume; }, { once: true });
    video.addEventListener('waiting', () => stage.classList.add('busy'));
    for (const e of ['playing', 'canplay', 'pause']) video.addEventListener(e, () => stage.classList.remove('busy'));
    video.addEventListener('error', () => { fail.hidden = false; big.hidden = true; stage.classList.remove('busy', 'quiet'); });
    video.addEventListener('volumechange', () => { muteBtn.innerHTML = video.muted ? MUTED : SOUND; muteBtn.setAttribute('aria-label', video.muted ? 'Unmute' : 'Mute'); });

    const skip = s => { video.currentTime = Math.min(video.duration || 0, Math.max(0, video.currentTime + s)); wake(); };
    const full = () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (stage.requestFullscreen) stage.requestFullscreen().then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => {});
      else video.webkitEnterFullscreen?.(); // iPhone plays full screen in its own player
    };
    document.addEventListener('fullscreenchange', () => {
      fullBtn.innerHTML = document.fullscreenElement ? SMALL : FULL;
      fullBtn.setAttribute('aria-label', document.fullscreenElement ? 'Leave full screen' : 'Full screen');
    });
    seek.addEventListener('input', () => { if (video.duration) video.currentTime = seek.value / 1000 * video.duration; wake(); });
    box.querySelectorAll('[data-play]').forEach(b => b.addEventListener('click', toggle));
    q('[data-again]').addEventListener('click', () => { video.currentTime = 0; video.play(); });
    q('[data-mute]').addEventListener('click', () => { video.muted = !video.muted; wake(); });
    fullBtn.addEventListener('click', full);
    q('[data-close]').addEventListener('click', () => box.close());

    // a mouse click pauses; a finger tap shows or hides the controls, and a double tap at either side skips
    let lastTap = 0;
    video.addEventListener('pointerup', e => {
      if (e.pointerType === 'mouse') { toggle(); return; }
      const side = e.clientX < innerWidth / 3 ? -10 : e.clientX > innerWidth * 2 / 3 ? 10 : 0;
      if (side && e.timeStamp - lastTap < 320) { skip(side); lastTap = 0; return; }
      lastTap = e.timeStamp;
      if (stage.classList.contains('quiet') || video.paused) wake(); else { clearTimeout(timer); stage.classList.add('quiet'); }
    });
    video.addEventListener('dblclick', () => { if (matchMedia('(pointer: fine)').matches) full(); });
    stage.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') wake(); });
    box.addEventListener('keydown', e => {
      wake();
      const onControl = e.target.closest('button, a, input');
      if ((e.key === ' ' && !onControl) || e.key === 'k') { e.preventDefault(); toggle(); }
      else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && e.target !== seek) { e.preventDefault(); skip(e.key === 'ArrowRight' ? 5 : -5); }
      else if (e.key === 'm') video.muted = !video.muted;
      else if (e.key === 'f') full();
    });
    box.addEventListener('close', () => {
      resume = video.ended ? 0 : video.currentTime;
      video.pause(); video.removeAttribute('src'); video.load();
      clearTimeout(timer);
      if (document.fullscreenElement) document.exitFullscreen();
      document.documentElement.classList.remove('movie-open');
      box.remove(); box = null;
      held?.play().catch(() => {});
      if (history.state?.movie) history.back();
      opener.focus({ preventScroll: true });
    });
  };

  // the phone's back button closes the film and stays on the page
  addEventListener('popstate', () => box?.close());
  links.forEach(link => link.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || box) return;
    e.preventDefault();
    opener = link;
    // the banner film on this page rests while ours plays
    held = [...document.querySelectorAll('video')].find(v => !v.paused);
    held?.pause();
    build(link);
    document.documentElement.classList.add('movie-open');
    history.pushState({ film: true }, '');
    box.showModal();
    video.focus();
    video.play().catch(() => {}); // if the browser refuses, the big play button is waiting
  }));
})();
