// Recorded synthetic storefront requests. Each row is the same 24 quotes in order.
// Only the attempt pattern and elapsed times are needed for the local replay.
;(() => {
  'use strict';
  const direct = Array(24).fill('.');
  const conditions = [
    {
      title: 'Healthy', badge: 'No faults', pick: 0,
      verdict: 'Both serve fresh quotes',
      note: 'The fault rules were off. A healthy run alone can’t tell us whether retries work.',
      attempts: [direct, direct, direct],
      ms: [
        [45,41,42,44,45,43,46,42,48,48,50,49,45,41,42,46,41,42,46,43,42,44,42,42],
        [45,42,42,44,44,48,48,44,46,53,42,42,45,41,43,44,45,45,47,45,47,47,46,46],
        [45,41,43,47,42,45,49,44,44,44,41,43,45,42,43,47,43,43,46,41,43,48,44,45]
      ]
    },
    {
      title: 'Slow', badge: '+600 ms', pick: 0,
      verdict: 'A longer wait for every shopper',
      note: 'The extra 600 ms stayed inside the one-second timeout. Neither version had to retry.',
      attempts: [direct, direct, direct],
      ms: [
        [645,656,654,646,661,655,650,659,659,650,653,654,648,661,656,647,655,653,646,655,656,649,656,654],
        [648,654,654,643,652,658,644,656,655,651,658,650,650,663,657,648,654,657,646,652,654,646,654,660],
        [650,652,652,656,655,661,650,660,656,644,657,653,651,653,660,646,653,654,646,653,659,648,663,657]
      ]
    },
    {
      title: 'Intermittent', badge: '50% 503', pick: 2,
      verdict: '13 quotes failed on v2',
      note: 'Each call had a 50% chance of failing. Select v3 in the diagram to compare the same test with retries and a cache.',
      recovered: 'v3 matched all 24 outcomes',
      explanation: 'Both versions retried the catalog. Four quotes still needed a cached answer.',
      attempts: [
        'FFF|.|F.|.|.|.|.|FF.|.|FFF|F.|FF.|.|FFF|FFF|.|F.|.|FF.|.|.|F.|.|.'.split('|'),
        'F|F|F|.|F|.|.|.|.|.|F|F|.|.|F|F|F|F|.|F|F|.|.|F'.split('|'),
        'FFF|.|F.|.|.|.|.|FF.|.|FFF|F.|FF.|.|FFF|FFF|.|F.|.|FF.|.|.|F.|.|.'.split('|')
      ],
      ms: [
        [315,51,156,43,50,50,42,364,50,315,159,360,43,322,312,44,156,54,376,52,52,157,50,50],
        [2,2,2,42,2,49,43,53,49,43,2,1,43,49,1,2,2,2,42,2,2,42,49,2],
        [313,51,155,44,50,50,43,360,49,312,155,367,44,314,322,44,160,52,371,52,49,150,51,51]
      ]
    },
    {
      title: 'Outage', badge: 'All 503', pick: 0,
      verdict: 'Only the cached quotes survived',
      note: 'After three failed attempts, stable served the last known item. v2 had no fallback.',
      recovered: 'Both returned cached items',
      explanation: 'Every shopper got a quote, but all 24 answers per version could be out of date.',
      attempts: [Array(24).fill('FFF'), Array(24).fill('F'), Array(24).fill('FFF')],
      ms: [
        [314,315,320,317,323,316,319,315,315,315,315,324,316,322,312,317,332,324,316,316,317,316,323,313],
        [3,2,2,2,2,2,1,1,2,1,1,1,1,1,1,1,1,1,1,2,2,1,1,1],
        [311,318,315,314,312,318,311,313,319,324,316,324,316,319,317,323,317,315,315,316,319,315,315,317]
      ]
    }
  ];
  const versions = ['Stable', 'Candidate'];
  const states = ['Fresh', 'Cached', 'Failed'];
  // A dot is a normal catalog reply. Each F is a forced 503 on one attempt.
  const outcome = pattern => pattern.endsWith('.') ? 0 : pattern === 'FFF' ? 1 : 2;
  const counts = attempts => states.map((s,i) => {
    const n=attempts.filter(a=>outcome(a)===i).length;
    return n ? n+' '+s.toLowerCase() : '';
  }).filter(Boolean).join(' · ');
  const button = (attr, text) => '<button type="button" '+attr+'>'+text+'</button>';

  // The two paths use the same coordinate system as the four nodes in the CSS.
  const paths = ['M11 50H19Q24 50 24 42V32Q24 25 29 25H71Q76 25 76 32V42Q76 50 81 50H89',
                 'M11 50H19Q24 50 24 58V68Q24 75 29 75H71Q76 75 76 68V58Q76 50 81 50H89'];
  const diagram = `
    <div class="kc-map">
      <svg aria-hidden="true" class="kc-links" viewBox="0 0 100 100" preserveAspectRatio="none">
        ${paths.map(d=>`<path d="${d}"/><path class="kc-pulse" pathLength="100" d="${d}"/>`).join('')}
      </svg>
      <div class="kc-end kc-origin">
        <svg viewBox="0 0 44 44">
          <path d="M22 3 40 13 22 23 4 13Z" fill="currentColor" fill-opacity=".24"/>
          <path d="M4 13v18l18 10V23m18-10v18L22 41M4 22l18 10 18-10M13 8l18 10"/>
        </svg>
        Runner
      </div>
      <div class="kc-pod"><b>Stable · v1</b><span>Retries + cache</span></div>
      <div class="kc-pod kc-alternative">
        <div role="group" aria-label="Compare a candidate with stable">
          ${button('aria-label="Candidate v2, one attempt"','v2')}
          ${button('aria-label="Candidate v3, retries and cache"','v3')}
        </div>
        <span></span>
      </div>
      <div class="kc-end kc-source">
        <svg viewBox="0 0 44 44">
          <ellipse cx="22" cy="9" rx="16" ry="6" fill="currentColor" fill-opacity=".24"/>
          <path d="M6 9v25c0 8 32 8 32 0V9M6 17c0 8 32 8 32 0M6 26c0 8 32 8 32 0"/>
        </svg>
        Catalog
        <small></small>
      </div>
    </div>`;

  (window.nrFeatured ||= {}).stack = ({el, mountCompose}) => {
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const root=document.createElement('div');
    root.className='kc';
    root.innerHTML=`
      <div class="kc-tabs" role="group" aria-label="Test environment">
        ${button('aria-pressed="true"','Kubernetes')}${button('aria-pressed="false"','Compose')}
      </div>
      <div class="kc-play">
        <div class="kc-kicker"><strong>Replay 24 quotes</strong><span>Recorded test</span></div>
        <div class="kc-choices" role="group" aria-label="Choose a catalog condition to replay">
          ${conditions.map(c=>button('',c.title)).join('')}
        </div>
        ${diagram}
        <div class="kc-results">
          <div class="kc-tape">
            ${versions.map(name=>`<div class="kc-samples"><b>${name}</b><span></span><div aria-hidden="true"></div></div>`).join('')}
            <input aria-label="Inspect quote in both versions" type="range" min="1" max="24" step="1">
          </div>
          <div class="kc-trace">
            <div class="kc-nav">
              ${button('aria-label="Previous quote"','←')}
              <b></b>
              ${button('aria-label="Next quote"','→')}
            </div>
            <div class="kc-readout"></div>
          </div>
          <div class="kc-summary" role="status" aria-atomic="true"><strong></strong><p></p></div>
        </div>
      </div>
      <div class="kc-compose" hidden></div>`;
    el.replaceChildren(root);
    const get=q=>root.querySelector(q);
    const play=get('.kc-play'), compose=get('.kc-compose');
    const tabs=root.querySelectorAll('.kc-tabs button');
    const modes=root.querySelectorAll('.kc-choices button');
    const strips=root.querySelectorAll('.kc-samples');
    const candidates=root.querySelectorAll('.kc-alternative button');
    const slider=get('input'), [prev,next]=root.querySelectorAll('.kc-nav button');
    let dispose, condition, index, candidate=1;
    function inspect(n){
      index=(n+24)%24;
      slider.value=index+1;
      const label='Quote '+String(index+1).padStart(2,'0');
      get('.kc-nav b').textContent=label+' / 24';
      const strings=[];
      get('.kc-readout').innerHTML=[0,candidate].map((version,i)=>{
        const name=i?'v'+(version+1):'Stable';
        const pattern=condition.attempts[version][index];
        const codes=[...pattern].map(token=>token==='F'?'503':'200');
        const ms=condition.ms[version][index], status=states[outcome(pattern)];
        const strip=strips[i].querySelector('div');
        strip.querySelector('.kc-selected')?.classList.remove('kc-selected');
        strip.children[index].classList.add('kc-selected');
        strings.push(name+' '+codes.join(' then ')+', '+status+', '+ms+' ms');
        return `<div class="kc-row" data-result="${status}">
          <b>${name}</b><span>${codes.join(' → ')}</span>
          <strong>${status}</strong><small>${ms} ms</small></div>`;
      }).join('');
      slider.setAttribute('aria-valuetext',label+'. '+strings.join('. '));
      // The response path includes a 100 ms wait before the first retry, 200 before the second.
      const attempts=condition.attempts[0][index].length;
      if(attempts>1){
        const note=document.createElement('p');
        const actor=candidate===1?'Stable':'Both versions';
        note.textContent=actor+(attempts===2?' waited 100 ms before retrying.':' waited 100 ms, then 200 ms between attempts.');
        get('.kc-readout').append(note);
      }
    }
    function replay(i,n=conditions[i].pick){
      condition=conditions[i];
      modes.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      candidates.forEach((b,j)=>b.setAttribute('aria-pressed',String(candidate===j+1)));
      get('.kc-alternative span').textContent=candidate===1?'One attempt':'Retries + cache';
      play.dataset.problem=String(i>=2);
      play.dataset.regression=String(i>=2&&candidate===1);
      get('.kc-source small').textContent=condition.badge;
      strips.forEach((row,arm)=>{
        const samples=condition.attempts[arm?candidate:0];
        if(arm)row.querySelector('b').textContent='Candidate v'+(candidate+1);
        row.querySelector('span').textContent=counts(samples);
        row.querySelector('div').innerHTML=samples.map((s,j)=>
          `<i data-result="${states[outcome(s)]}" style="--kc-order:${j}"></i>`).join('');
      });
      const restored=candidate===2&&condition.recovered;
      get('.kc-summary strong').textContent=restored?condition.recovered:condition.verdict;
      get('.kc-summary p').textContent=restored?condition.explanation:condition.note;
      inspect(n);
      if(!motion.matches){
        root.querySelectorAll('.kc-pulse').forEach(p=>{
          p.getAnimations().forEach(a=>a.cancel());
          p.animate([{strokeDashoffset:'14',opacity:1},{strokeDashoffset:'-100',opacity:1}],
            {duration:760,easing:'ease-in-out'});
        });
      }
    }
    slider.oninput=()=>inspect(slider.valueAsNumber-1);
    prev.onclick=()=>inspect(index-1);
    next.onclick=()=>inspect(index+1);
    modes.forEach((b,i)=>b.onclick=()=>replay(i));
    candidates.forEach((b,i)=>b.onclick=()=>{
      candidate=i+1;
      replay(conditions.indexOf(condition),index);
    });
    tabs.forEach((b,i)=>b.onclick=()=>{
      if(b.getAttribute('aria-pressed')==='true')return;
      tabs.forEach((item,j)=>item.setAttribute('aria-pressed',String(i===j)));
      play.hidden=!!i;
      compose.hidden=!i;
      if(i)dispose=mountCompose(compose);
      else{dispose?.();dispose=null;compose.replaceChildren()}
    });
    replay(2);
    return ()=>{dispose?.();root.remove()};
  };
})();
