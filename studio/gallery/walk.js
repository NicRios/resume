// The four quadrants of a single film carry the original Working Standard
// print treatments. Switching plates never seeks or restarts the walk.
;(() => {
  'use strict';
  const plates = ['Linework', 'Spot color', 'Overprint', 'Cut paper'];
  const src = 'studio/gallery/walk-plates';
  const frames = 143, fps = 30;
  (window.nrFeatured ||= {}).ws = ({el}) => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const phone = matchMedia('(max-width: 600px)');
    const off = new AbortController();
    const on = (target, event, handle) => target.addEventListener(event, handle, {signal:off.signal});
    const find = query => el.querySelector(query);
    el.innerHTML = `
      <div class="walkPrint">
        <div class="walkFrame" role="img">
          <div class="walkGate">
            <div class="walkPlates">
              <img src="${src}.webp" alt="" width="1920" height="800">
              <video muted loop playsinline disablepictureinpicture aria-hidden="true"></video>
            </div>
          </div>
        </div>
        <div class="walkTools">
          <div class="walkInks" role="group" aria-label="Print treatment">
            ${plates.map(name => `<button type="button">${name}</button>`).join('')}
          </div>
          <div class="walkTransport">
            <button class="walkPlay" type="button"></button>
            <input type="range" aria-label="Walk cycle" min="0" max="${frames-1}" value="0" step="1" disabled>
            <span class="walkTime" aria-hidden="true">0.00 s</span>
          </div>
          <span class="walkFallback" hidden>Still frames. Select a print to compare.</span>
        </div>
      </div>`;
    const player = find('video');
    const frame = find('.walkFrame');
    const sheet = find('.walkPlates');
    const buttons = [...el.querySelectorAll('.walkInks button')];
    const play = find('.walkPlay');
    const slider = find('input');
    const clock = find('.walkTime');
    let active = 1, visible = false, running = !reduced.matches;
    let filmURL, tick;
    function pick(index) {
      active = index;
      buttons.forEach((b,i) => b.setAttribute('aria-pressed',String(index===i)));
      sheet.style.transform = `translate(${index%2*-50}%,${Math.floor(index/2)*-50}%)`;
      const cast = phone.matches ? '' : ' with a poodle and a retriever';
      frame.setAttribute('aria-label', plates[index] + '. Two illustrated walkers carry a portfolio and a rolled drawing' + cast + '.');
    }
    buttons.forEach((button,i) => on(button,'click',()=>pick(i)));
    pick(active);
    on(phone,'change',()=>pick(active));

    function sync() {
      play.textContent = running ? 'Pause' : 'Play';
      play.setAttribute('aria-label',play.textContent+' walk cycle');
      if (!running || !visible || document.hidden || !player.src) {
        player.pause();
        return;
      }
      player.play().catch(error => {
        if (!off.signal.aborted && error.name!=='AbortError') {
          running=false;
          sync();
        }
      });
    }
    function stamp(frameIndex) {
      const seconds = (frameIndex/fps).toFixed(2)+' s';
      slider.value = frameIndex;
      slider.setAttribute('aria-valuetext',seconds);
      clock.textContent = seconds;
    }
    on(play,'click',()=>{running=!running; sync()});
    on(slider,'input',()=>{
      if (running) { running=false; sync() }
      const index=slider.valueAsNumber;
      stamp(index);
      player.currentTime=(index+.25)/fps;
    });
    function update() {
      const index = Math.min(frames-1,Math.floor(player.currentTime*fps));
      if (!player.seeking && index!==slider.valueAsNumber) stamp(index);
      if (!player.paused) tick=requestAnimationFrame(update);
    }
    on(player,'playing',()=>{cancelAnimationFrame(tick);update()});
    on(player,'pause',()=>{cancelAnimationFrame(tick);update()});
    on(player,'loadeddata',()=>{
      player.style.opacity='1';
      slider.disabled=false;
    });
    function showStills(){
      player.style.opacity='0';
      find('.walkTransport').hidden=true;
      find('.walkFallback').hidden=false;
    }
    on(player,'error',showStills);
    on(reduced,'change',()=>{ if(reduced.matches){ running=false; sync() } });
    on(document,'visibilitychange',sync);
    const watcher = new IntersectionObserver(entries=>{
      visible=entries[entries.length-1].isIntersecting;
      sync();
    });
    player.muted = true;
    // Loading the small, same-origin sheet once keeps the scrubber frame
    // accurate even on a static preview server without HTTP range support.
    async function load(){
      try{
        const url=src+'.mp4';
        if(location.protocol==='file:') player.src=url;
        else{
          const response=await fetch(url,{signal:off.signal});
          if(!response.ok) throw Error('Film unavailable');
          const film=await response.blob();
          if(off.signal.aborted) return;
          filmURL=URL.createObjectURL(film);
          player.src=filmURL;
        }
        sync();
      }catch{
        if(!off.signal.aborted) showStills();
      }
    }
    watcher.observe(frame);
    stamp(0);
    sync();
    load();
    return () => {
      watcher.disconnect();
      off.abort();
      cancelAnimationFrame(tick);
      player.pause();
      player.removeAttribute('src');
      player.load();
      if(filmURL) URL.revokeObjectURL(filmURL);
    };
  };
})();
