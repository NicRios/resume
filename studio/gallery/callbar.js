// Local presence simulation. Both application windows stay visible across events.
;(window.nrFeatured ||= {}).talkdesk = ({el, callMap}) => {
  const receiver = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01z"/></svg>';
  el.className='callbarDemo';
  el.innerHTML=`
    <div class="cbApps">
      <div class="cbPhone">
        <div class="cbHead">
          <svg viewBox="0 0 24 33" aria-hidden="true"><circle cx="3.06" cy="10.78" r="3.06"/><circle cx="3.06" cy="19.3" r="3.06"/><circle cx="3.06" cy="27.81" r="3.06"/><path d="M18.19 0h-6v24.03c0 6.38 3.02 8.75 11.26 7.82v-5.44c-3.45.18-5.26.14-5.26-2.38V13.9h5.26V8.13h-5.26Z"/></svg>
          Talkdesk Callbar
        </div>
        <div class="cbScreen">
          <div class="cbWave" aria-hidden="true">${[3,8,15,6,17,27,14,8,22,38,19,7,12,24,11,20,36,18,9,23,13,7,11,5,3].map((h,i)=>'<i style="--h:'+h+'px;--d:-'+(i*127)+'ms"></i>').join('')}</div>
          <strong>Incoming call</strong>
          <button type="button">${receiver}<span>Answer</span></button>
        </div>
      </div>
      <div class="cbTeams">
        <div class="cbHead">
          <svg viewBox="0 0 100 100" aria-hidden="true"><circle fill="#827efa" cx="84" cy="29" r="12"/><rect x="65" y="46" width="34" height="35" rx="12" fill="#5551bf"/><circle cx="56" cy="19" r="17" fill="#827efa"/><rect x="32" y="40" width="48" height="55" rx="18" fill="#706be5"/><rect y="24" width="54" height="54" rx="5" fill="#4942b1"/><path fill="white" d="M14 36h26v6h-9v25h-8V42h-9Z"/></svg>
          Microsoft Teams
        </div>
        <div class="cbScreen">
          <div class="cbAvatar" aria-hidden="true">NR<i></i></div>
          <strong>Nick Rios</strong>
          <span class="cbStatus" role="status" aria-label="Teams presence">Available</span>
        </div>
      </div>
    </div>
    <div class="cbDetails">
      <span>Simulation</span>
      <details><summary>Follow the call to CRM</summary><div id="system"></div></details>
    </div>`;
  const $=selector=>el.querySelector(selector);
  const time=$('.cbPhone strong');
  const button=$('button');
  let state='ringing',timer;
  function showMap(){
    if($('details').open)$('#system').innerHTML=callMap(state==='answered');
  }
  $('details').ontoggle=showMap;
  function transition(next){
    clearInterval(timer);
    state=next;
    el.dataset.call=state;
    const live=state==='answered';
    const ended=state==='ended';
    button.querySelector('span').textContent=live?'End call':ended?'New call':'Answer';
    $('.cbStatus').textContent=live?'Busy':'Available';
    if(live){
      const teams=$('.cbTeams');
      if(teams.getBoundingClientRect().bottom>innerHeight){
        teams.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
      }
      const start=performance.now();
      const pad=n=>String(n).padStart(2,'0');
      function clock(){
        const elapsed=Math.floor((performance.now()-start)/1000);
        time.textContent='On call · '+pad(Math.floor(elapsed/60))+':'+pad(elapsed%60);
      }
      clock();
      timer=setInterval(clock,1000);
    } else time.textContent=ended?'Call ended':'Incoming call';
    showMap();
  }
  transition('ringing');
  button.onclick=()=>transition({ringing:'answered',answered:'ended',ended:'ringing'}[state]);
  return ()=>clearInterval(timer);
};
