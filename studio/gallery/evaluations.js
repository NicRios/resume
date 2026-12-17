// Paired evaluation of the same held-out requests. Each row of source data
// represents 54 checks on one service. No prompts, payloads or IDs are stored.
;(() => {
'use strict';
const featured = window.nrFeatured ||= {};
const services = ['CouchDB', 'Meilisearch', 'PocketBase', 'PostgREST', 'Shlink'];
// Expected status minus 200. Each run has two 270-entry strings (before, after).
// A base-20 digit encodes the returned status index and two check bits:
// 2 = schema passed, 1 = request values passed. These three checks reproduce
// the historical usable verdict for all 1,620 responses in this experiment.
const expected = '000000000000000000000000000000111111111111000000000001000000000000000000000000000000222222222222222222000000000000000000000000000000000000000000000000444444000000000000000000000000000000000000111111000000000000000000000000000000000000000000000000000000000000444004000000';
const runs = {
  42: [
    '111100003301001000000000110g00010040007707333303010114' +
    '111111000000000010333311011110999999989999099889000000' +
    '330303100111111101101111100011000100010011000000101001' +
    '310111100000133101100011113000000547210213330001110111' +
    '000000000000000011111100000000000000000000000000g00040',
    '001101013301001010000000100111077077007707232333011105' +
    '111111002030200210111111333000bbbbbbbbbbbb0bbbbb101018' +
    '333333332233312313222233332110323113033000ffffff111101' +
    '333333333233333301222233333303000555333302333303101113' +
    '000000320000332201000011000000000000303323fffccf201310',
  ],
  43: [
    '111100003001001000000000100g01010040007507333303011105' +
    '111111000000001000333301011100889998889900089999000000' +
    '303333010110111100333300111010000100010001000000001101' +
    '111111100000033101103011113010000545210213010001110111' +
    '000000000000000011111100000000000000000001000000g00040',
    '111101010301001030000000100111077077007707333333000114' +
    '111111002030200010313111033100bbbbbbbbb9bb0bbbbb100000' +
    '333233332233312303222222330110000111330011ffffff111101' +
    '333333333232131331233233333332000545033333333323100013' +
    '000000330000332001000011000002000000333323fffccf000110',
  ],
  44: [
    '111100000001001010000000100g01010040007507033300010105' +
    '111111000000100010333011011000999899999990089899000000' +
    '000000310011111110333311000001000100010011000000000000' +
    '000111301000133101103011103001000547210213110101110011' +
    '000000000000000011010000000000000000000000000000g00040',
    '111111013301001030000000110311077077007707333333010105' +
    '111111000000000210011111110100bbbbbbbbba9b0bb9bb101018' +
    '333333332032313210222230333111323113233311ffffff110101' +
    '333333133331133301233211330110000557331312333110100113' +
    '000000330033332201000001000003000000333333fff10f200100',
  ],
};

const outcomes = {gain:'Improved', loss:'Regressed', kept:'Passed both', miss:'Failed both'};
function result(code, target) {
  const digit = parseInt(code, 20);
  const status = [200, 201, 202, 204, 404][digit >> 2];
  const failed = [];
  if (status !== target) failed.push('HTTP status');
  if (!(digit & 2)) failed.push('schema');
  if (!(digit & 1)) failed.push('request values');
  return {status, failed, pass:!failed.length};
}
function compare(seed) {
  const [before, after] = runs[seed];
  return Array.from(expected, (n, i) => {
    const target = 200 + Number(n);
    const a = result(before[i], target);
    const b = result(after[i], target);
    const group = a.pass ? (b.pass ? 'kept' : 'loss') : (b.pass ? 'gain' : 'miss');
    return {a, b, target, group};
  });
}
const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h19m-8-8 8 8-8 8"/></svg>';
const number = i => String(i+1).padStart(3, '0');
featured.adapter = ({el, mountRank}) => {
  el.innerHTML = `<div class="nr-study ev-paired">
    <div class="ev-top">
      <strong>Usable replies <span>/ 270</span></strong>
      <label>Seed<select aria-label="Training seed">${Object.keys(runs).map(s=>`<option>${s}</option>`).join('')}</select></label>
    </div>
    <div class="ev-inset">
      <div class="ev-totals">
        <div><span>Baseline</span><b></b></div>
        <i aria-hidden="true"></i>
        <div><span>Revised</span><b></b></div>
      </div>
      <div class="ev-grid" aria-hidden="true">${Array.from(expected,(_,i)=>`<i style="--ev-delay:${11*(i%27)}ms"></i>`).join('')}</div>
      <div role="group" aria-label="Filter by outcome" class="ev-filters">
        ${Object.entries(outcomes).map(([group,label])=>`<button data-kind="${group}" type="button"><i></i><b></b> ${label}</button>`).join('')}
      </div>
      <div class="ev-reader">
        <button type="button" aria-label="Previous request">${arrow}</button>
        <div><b></b><span></span></div>
        <button type="button" aria-label="Next request">${arrow}</button>
      </div>
      <div class="ev-receipt" role="status" aria-atomic="true"></div>
    </div>
    <details class="ev-fold"><summary>How I scored the replies</summary>
      <p>I ran both recipes on the same 270 requests. Each pair of rows represents 54 requests to one API. A pass required the right HTTP status, a matching response schema and correct values from the request.</p>
      <p>I raised the learning rate and trained for more steps together, then repeated the comparison with three random seeds. These checks cover only part of each API contract.</p>
    </details>
    <details class="ev-fold"><summary>Try a different adapter rank</summary><div class="ev-calculator"></div></details>
  </div>`;
  const root = el.firstElementChild;
  const seed = root.querySelector('select');
  const cells = [...root.querySelector('.ev-grid').children];
  const filters = [...root.querySelectorAll('.ev-filters button')];
  const [baseline, revised] = root.querySelectorAll('.ev-totals b');
  const [prev, next] = root.querySelectorAll('.ev-reader button');
  const title = root.querySelector('.ev-reader b');
  const ordinal = root.querySelector('.ev-reader span');
  const receipt = root.querySelector('.ev-receipt');
  let rows, filter = '', selected = -1, choices;
  function inspect(i) {
    if (selected >= 0) cells[selected].classList.remove('ev-selected');
    selected = i;
    const {a,b,target,group} = rows[i];
    const service = services[Math.floor(i / 54)];
    cells[i].classList.add('ev-selected');
    title.textContent = service + ' · ' + number(i);
    ordinal.textContent = (filter ? `${choices.indexOf(i)+1}/${choices.length} · ` : '') + 'Expected ' + target;
    const describe = (label, reply) => `<div>
      <span>${label} · HTTP ${reply.status}</span>
      <b data-pass="${reply.pass}">${reply.pass ? 'Passed' : 'Failed'}</b>
      ${reply.pass ? 'All three checks' : reply.failed.join(', ').replace(/^./, s=>s.toUpperCase())}
    </div>`;
    receipt.innerHTML = `<span class="nrHidden">Seed ${seed.value}. ${baseline.textContent} to ${revised.textContent} usable replies. ${service}, request ${i+1}. ${outcomes[group]}. Expected HTTP ${target}.</span>` +
      describe('Baseline', a) + describe('Revised', b);
  }
  function focusGroup(nextFilter, keepSelection) {
    filter = nextFilter;
    choices = [];
    rows.forEach(({group},i)=>{
      const show = !filter || filter === group;
      cells[i].classList.toggle('ev-dim', !show);
      if (show) choices.push(i);
    });
    filters.forEach(btn=>btn.setAttribute('aria-pressed', String(filter === btn.dataset.kind)));
    const firstRegression = rows.findIndex(r=>r.group === 'loss');
    inspect(keepSelection && choices.includes(selected) ? selected : filter ? choices[0] : firstRegression);
  }
  function redraw() {
    rows = compare(seed.value);
    baseline.textContent = rows.filter(r=>r.a.pass).length;
    revised.textContent = rows.filter(r=>r.b.pass).length;
    rows.forEach(({group}, i)=>cells[i].dataset.kind=group);
    filters.forEach(btn=>{
      btn.querySelector('b').textContent = rows.filter(r=>r.group === btn.dataset.kind).length;
    });
    focusGroup(filter, true);
  }
  function move(step) {
    inspect(choices[(choices.indexOf(selected)+step+choices.length)%choices.length]);
  }
  prev.onclick = ()=>move(-1);
  next.onclick = ()=>move(1);
  root.querySelector('.ev-reader').onkeydown = e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();
      move(e.key==='ArrowRight'?1:-1);
    }
  };
  filters.forEach(btn=>btn.onclick=()=>focusGroup(filter===btn.dataset.kind?'':btn.dataset.kind, false));
  root.querySelector('.ev-grid').onclick=e=>{
    const i=cells.indexOf(e.target);
    if(i>=0){
      if(!choices.includes(i))focusGroup('',true);
      inspect(i);
    }
  };
  seed.onchange = redraw;
  redraw();
  const disposeRank = mountRank(root.querySelector('.ev-calculator'));
  return ()=>disposeRank?.();
};

const axes = [
  {title:'Validation loss', values:[.3273,.2404,.2178,.2311], range:[.20,.34], unit:'Lower', best:2, format:n=>n.toFixed(4)},
  {title:'Token accuracy', values:[91.60,93.98,94.81,95.19], range:[91,96], unit:'Higher', best:3, format:n=>n.toFixed(2)+'%'}
];
const decisions = [
  'After one pass the model got 91.60% of tokens right. Loss was still at its highest.',
  'The second pass cut loss by 0.0869. Accuracy rose by 2.38 percentage points.',
  'I kept epoch 3. This was the lowest loss on the 128 held-out examples.',
  'Accuracy rose by 0.38 points, but loss increased by 0.0133. The trainer kept epoch 3.'
];
function plot({title,values,range:[lo,hi],unit,best,format}) {
  const points=values.map((v,i)=>({x:12.5+i*25, y:88-65*(v-lo)/(hi-lo)}));
  const line=points.map(({x,y},i)=>(i?'L':'M')+x+' '+y).join(' ');
  return `<div class="ev-metric">
    <div class="ev-track-label"><strong>${title}</strong><span>${unit} is better</span></div>
    <div class="ev-plot" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="${line} V100 H12.5 Z" class="ev-fill"/>
        <path d="${line}" vector-effect="non-scaling-stroke"/>
      </svg>
      ${points.map(({x,y},i)=>`<span class="ev-point" style="left:${x}%;top:${y}%"><b>${format(values[i])}</b><i></i>${i===best?'<em>Best</em>':''}</span>`).join('')}
    </div>
  </div>`;
}
featured.epochs=({el})=>{
  el.innerHTML=`<div class="nr-study ev-epochs">
    <div class="ev-top"><strong>Checkpoints</strong><span>128 held out</span></div>
    <div class="ev-inset">
      <div class="ev-graphs">
        ${axes.map(plot).join('')}
        <div class="ev-marker" aria-hidden="true"></div>
        <div class="ev-epochs-pick" role="group" aria-label="Compare epochs">
        ${decisions.map((_,i)=>`<button type="button" aria-label="Epoch ${i+1}, ${axes.map(a=>a.title+' '+a.format(a.values[i])+(i===a.best?', best':'')).join(', ')}"><span>Epoch ${i+1}</span></button>`).join('')}
        </div>
      </div>
      <p role="status"></p>
    </div>
  </div>`;
  const root = el.firstElementChild;
  const buttons = [...root.querySelectorAll('button')];
  const points = root.querySelectorAll('.ev-point');
  function select(i) {
    root.style.setProperty('--epoch',i);
    buttons.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)));
    points.forEach((pt,j)=>pt.classList.toggle('ev-active',j%4===i));
    root.querySelector('[role=status]').textContent=decisions[i];
  }
  buttons.forEach((btn,i)=>{
    btn.onclick=()=>select(i);
    btn.onkeydown=e=>{
      const key=e.key;
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(key))return;
      e.preventDefault();
      const j=key==='Home'?0:key==='End'?3:(i+(key==='ArrowLeft'?3:1))%4;
      select(j);
      buttons[j].focus({preventScroll:true});
    };
  });
  select(2);
};
})();
