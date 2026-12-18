// The card video is a capture of this same timeline. The project view can be paused or scrubbed.
;(window.nrFeatured ||= {}).clearbit = ({ el }) => {
  const email = 'kit@echo.example';
  const values = [['First name', 'Kit'], ['Last name', 'Bell'], ['Company', 'Echo Records'], ['Industry', 'Music']];
  const duration = 8000;
  el.innerHTML = `
    <div class="cb-film" role="img" aria-label="Illustrative form. Entering kit@echo.example fills first name, last name, company and industry behind the scenes. The visitor only needs to add job title and team size.">
      <div class="cb-hidden">
        <div class="cb-label">
          <svg viewBox="0 0 24 24"><path d="M2 3l20 18M8 5.5C9 5.1 10.5 5 12 5c5 0 8 3.5 10 7a14 14 0 0 1-3 4M5 7.5A16 16 0 0 0 2 12c2 3.5 5 7 10 7 1.5 0 3-.2 4-.6M10 10a3 3 0 0 0 4.2 4.2"/></svg>
          Hidden fields
        </div>
        <div class="cb-data">${values.map(([k,v])=>`<div>${k}<strong>${v}</strong></div>`).join('')}</div>
      </div>
      <div class="cb-paper">
        <div class="cb-label">Work email</div>
        <div class="cb-input">
          <span></span><i></i>
          <svg viewBox="0 0 24 24"><path d="M4 12l5 5L20 6"/></svg>
        </div>
        <div class="cb-missing">
          <div>Job title</div>
          <div>Team size<svg viewBox="0 0 24 24"><path d="M5 9l7 7 7-7"/></svg></div>
        </div>
      </div>
    </div>
    <div class="cb-controls">
      <button type="button" data-cb-play>Play</button>
      <input aria-label="Form animation position" type="range" min="0" max="${duration}" step="20" value="0">
    </div>`;

  const get = s => el.querySelector(s);
  const play = get('[data-cb-play]'), seek = get('.cb-controls input');
  const film = get('.cb-film'), letters = get('.cb-input span');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !motion.matches, time = playing ? 0 : duration, visible = false, tick = 0, last = 0;

  const ease = (ms, span) => {
    const x = Math.min(1, Math.max(0, (time-ms)/span));
    return 1-(1-x)**3;
  };
  const paper = get('.cb-paper'), hidden = get('.cb-hidden');
  const check = get('.cb-input svg'), caret = get('.cb-input i');
  const fields = [...hidden.querySelectorAll('strong')];
  const missing = [...get('.cb-missing').children];

  function draw() {
    const count = Math.min(email.length, Math.max(0, Math.floor((time-270)/94)));
    if(letters.textContent.length !== count) letters.textContent = email.slice(0, count);
    caret.style.opacity = time < 1920 ? 1 : 0;
    const done = ease(1910, 300), open = ease(2140, 730), more = ease(4540, 630);
    check.style.opacity = done;
    check.style.transform = `scale(${.45+.55*done})`;
    paper.style.top = (38 + open*22 - more*8)+'%';
    paper.style.height = (24 + more*13)+'%';
    hidden.style.top = (39 - open*22 - more*8)+'%';
    hidden.style.opacity = Math.min(1,open*3);
    fields.forEach((f,i)=>{
      const n = ease(2650+i*230,390);
      f.style.opacity = n;
      f.style.transform = `translateY(${(1-n)*30}%)`;
    });
    missing.forEach((f,i)=>{
      const n = ease(4600+i*125,420);
      f.style.opacity = n;
      f.style.transform = `translateY(${(1-n)*33}%)`;
    });
    seek.value = time;
    seek.setAttribute('aria-valuetext', time<2140?'Work email':time<4540?'Auto-filling hidden fields':'Only job title and team size remain');
  }
  function advance(now) {
    if(last) time = Math.min(duration, time+now-last);
    last = now;
    draw();
    if(time===duration) {
      playing=false;
      sync();
    } else tick=requestAnimationFrame(advance);
  }
  function sync(){
    cancelAnimationFrame(tick);
    last = 0;
    play.textContent = playing?'Pause':time===duration?'Replay ↺':'Play';
    if(visible && playing && !document.hidden) tick=requestAnimationFrame(advance);
  }
  function start(){
    if(time===duration) time=0;
    playing=true;
    sync();
  }
  function reduce(){
    if(motion.matches){ playing=false; time=duration; draw(); sync() }
  }
  play.onclick=()=>{ if(playing){playing=false;sync()}else start() };
  seek.oninput=()=>{playing=false;time=seek.valueAsNumber;draw();sync()};
  const observer=new IntersectionObserver(entries=>{
    visible=entries.at(-1).isIntersecting;
    sync();
  },{threshold:.2});
  observer.observe(film);
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener('change',reduce);
  draw();
  sync();
  return ()=>{
    observer.disconnect();
    cancelAnimationFrame(tick);
    document.removeEventListener('visibilitychange',sync);
    motion.removeEventListener('change',reduce);
  }
};
