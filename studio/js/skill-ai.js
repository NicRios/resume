;(()=>{
  const art=window.nrSkillArt=window.nrSkillArt||{};
  const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const ink='#181817',paper='#f7f6f1';
  const marks='<path d="M16 23h14m-7-7v14M470 477h14m-7-7v14M16 477h14m-7-7v14" fill="none" stroke="#74736f"/>';
  const axis=(x,y,w)=>`<path stroke="#575753" stroke-width="1" d="${repeat(w,i=>`M${x+i*6} ${y}v${i%5?4:10}`)}"/>`;

  // The adapter projects a wide input down to a small rank, then back up.
  // The four validation scores come from the same run as Checkpoint 03.
  const loss=window.nrCases.find(p=>p.id==='epochs').loss;
  const [lo,hi]=loss.extent;
  const checkpoints=loss.values.map((v,i)=>[274+i*54,454-(v-lo)/(hi-lo)*42]);
  // Step through each epoch, then return to the saved checkpoint.
  const sequence=[...loss.values.keys(),loss.best];
  const timeline=at=>sequence.map((epoch,i)=>{
    const t=i*100/sequence.length, end=(i+1)*100/sequence.length-2;
    return `${t}%,${end}%${i===0?',100%':''}{transform:${at(epoch)}}`;
  }).join('');
  const input=[143,199,255,311,367], latent=[239,341], output=[218,256,294,332,370];
  function projection(from,x1,to,x2,offset){
    return from.map((y1,i)=>to.map((y2,j)=>{
      const d=`M${x1} ${y1}L${x2} ${y2}`;
      const delay=offset+(i+j)%3*.082;
      return `<path d="${d}" stroke="${ink}" stroke-width="2" opacity=".75"/>
        <path class="sca-signal" pathLength="100" style="animation-delay:${delay}s"
          d="${d}" stroke="var(--accent)" stroke-width="6" stroke-linecap="round" stroke-dasharray="13 110"/>`;
    }).join('')).join('');
  }
  function neurons(x,ys,scale,large=false){
    return ys.map((y,i)=>`<g transform="translate(${x} ${y})">
      <g transform="scale(${scale})" stroke="${ink}" stroke-width="2">
        <circle r="20" cy="4" fill="${ink}"/>
        <circle r="20" fill="${large?'var(--accent)':paper}"/>
        <circle r="15" stroke-width="1.3" fill="${large?'url(#sca-etch)':'#d9d9d5'}"/>
        <circle r="9.5" fill="${large?paper:ink}"/>
        <circle r="5" fill="${large?ink:'var(--accent)'}" stroke="none"/>
        <path d="M-15 -5Q-11 -16 0 -16" fill="none" stroke="white" stroke-linecap="round"/>
      </g>
      ${large?`<g class="sca-tune" style="animation-direction:${i?'reverse':'normal'}" fill="none">
        <circle r="39" stroke="${ink}" stroke-dasharray="1.6 4.53" stroke-width="5"/>
        <path d="M0 -44A44 44 0 0 1 44 0" stroke="var(--accent)" stroke-width="6"/>
        <circle cy="-44" r="6" fill="${ink}"/>
      </g>`:''}
    </g>`).join('');
  }
  art.ai=`
   <style>
     @keyframes sca-signal{0%{stroke-dashoffset:13;opacity:0}6%,34%{opacity:1}42%,100%{stroke-dashoffset:-100;opacity:0}}
     @keyframes sca-tune{0%,18%{transform:rotate(0)}48%,63%{transform:rotate(126deg)}92%,100%{transform:rotate(360deg)}}
     @keyframes sca-score{${timeline(i=>'translateY('+(-40*i)+'px)')}}
     @keyframes sca-point{${timeline(i=>'translate('+checkpoints[i].join('px,')+'px)')}}
     @keyframes sca-saved{0%,78%,100%{opacity:0}82%,97%{opacity:1}}
     .sca-saved{animation:sca-saved 9s ease infinite}
     .sca-signal{animation:sca-signal 1.8s linear infinite;opacity:0}
     .sca-tune{animation:sca-tune 1.8s cubic-bezier(.42,0,.18,1) infinite}
     .sca-score{animation:sca-score 9s ease infinite}
     .sca-point{animation:sca-point 9s ease infinite}
   </style>
   <defs>
     <pattern id="sca-etch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(38)">
       <path d="M0 0V3" stroke="${ink}" stroke-width="1.7"/>
     </pattern>
     <clipPath id="sca-readout"><rect x="148" y="415" width="107" height="36"/></clipPath>
   </defs>
   ${marks}${axis(44,29,19)}
   <g fill="none" stroke="#a2a29d">
    <path stroke-dasharray="4 5" d="M56 100V500M221 0V500M422 0V500M0 260H500M0 372H500M0 148H500"/>
    <circle cx="221" cy="280" r="174"/><circle cx="221" cy="280" r="165" stroke-dasharray="2 6"/>
    <path d="M221 174V386" stroke="${ink}"/>
   </g>
   <g transform="translate(28 56)" stroke="${ink}" stroke-width="3.5">
     <path d="M0 3H41M0 17H41M0 31H41"/>
     ${[12,31,18].map((x,i)=>`<circle cx="${x}" cy="${3+i*14}" r="5.6" fill="var(--accent)"/>`).join('')}
     <text x="53" y="32" font-family="monospace" font-size="35" letter-spacing="-2" font-weight="700" stroke="none" fill="${ink}">LoRA</text>
   </g>
   <g stroke="${ink}" fill="none" stroke-width="2">
     ${input.map((y,i)=>`<path d="M-10 ${y-32}L56 ${y}L-10 ${y+32}M422 ${output[i]}l90 -40m-90 40l90 40"/>`).join('')}
   </g>
   ${projection(input,56,latent,221,0)}
   ${projection(latent,221,output,422,.73)}
   ${neurons(56,input,1)}${neurons(422,output,.8)}${neurons(221,latent,1.6,true)}
   <rect x="23" y="399" width="454" height="70" rx="35" fill="${ink}"/>
   <g font-family="monospace" font-size="24" font-weight="600" letter-spacing="-1">
     <text x="46" y="442" fill="${paper}">Val loss</text>
     <g clip-path="url(#sca-readout)">
       <g class="sca-score" transform="translate(0 ${loss.best*-40})" fill="#c6affe">
         ${loss.values.map((v,i)=>`<text x="160" y="${442+i*40}">${v.toFixed(4)}</text>`).join('')}
       </g>
     </g>
   </g>
   <path d="M${checkpoints.join('L')}" stroke="#ad8aff" stroke-width="3.8" fill="none" stroke-linejoin="round"/>
   ${checkpoints.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.6" fill="white"/>`).join('')}
   <circle class="sca-point" transform="translate(${checkpoints[loss.best]})" r="9" fill="var(--accent)" stroke="white" stroke-width="3"/>
   <g class="sca-saved" transform="translate(${checkpoints[loss.best]})">
     <circle r="14" fill="var(--accent)" stroke="white" stroke-width="2"/>
     <path d="M-7 0L-2 5L7 -5" fill="none" stroke="white" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
   </g>`;

  // The same four shapes enter as loose symbols and leave in aligned rows.
  const symbols=['M-10-10H10V10H-10Z','M-11 0a11 11 0 1 1 22 0a11 11 0 1 1-22 0','M0-12L13 10H-13Z','M0-13L13 0L0 13L-13 0Z'];
  const slot=(x,y,width)=>`<g transform="translate(${x} ${y})" stroke="${ink}" stroke-width="2">
    <rect x="3" y="7" width="${width}" height="43" rx="14" fill="${ink}"/>
    <rect width="${width}" height="43" rx="14" fill="#d7d7d2"/>
    <path d="M8 10Q9 5 17 5H${width-12}" stroke="white" fill="none" stroke-width="4"/>
    <rect x="25" y="13" width="${width-50}" height="16" rx="8" fill="${ink}"/>
    <circle r="4" cx="13" cy="21" fill="var(--accent)" stroke="none"/>
    <path d="M${width-17} 24l7-7" stroke-linecap="round"/>
  </g>`;
  art.data=`
    <style>
      @keyframes sca-feed{to{transform:translateY(180px)}}
      @keyframes sca-records{to{transform:translateY(152px)}}
      @keyframes sca-transfer{to{stroke-dashoffset:-120}}
      .sca-feed{animation:sca-feed 4.8s linear infinite}
      .sca-records{animation:sca-records 4.8s linear infinite}
      .sca-transfer{animation:sca-transfer 4.8s linear infinite}
    </style>
    <defs>
      <clipPath id="sca-input"><path d="M0-90H280V132H0Z"/></clipPath>
      <clipPath id="sca-output"><path d="M100 359H425V570H100Z"/></clipPath>
    </defs>
    ${marks}${axis(377,474,14)}
    <g transform="rotate(-12 250 250)">
      <g stroke="#aaa" fill="none" stroke-dasharray="5 5"><path d="M21-90V540M254-90V544M440 130V560M-50 136H550M-50 367H550"/></g>
      <g clip-path="url(#sca-input)">
        <g class="sca-feed">
          ${repeat(12,r=>repeat(5,c=>{
            const j=(r%4)*5+c;
            return `<path d="${symbols[(j*7+Math.floor(j/5))%4]}" transform="translate(${54+c*41+Math.round(7*Math.sin(17*j))} ${-350+r*45+Math.round(7*Math.cos(13*j))}) rotate(${j*37})" fill="${[ink,'var(--accent)',paper,'#999'][j%4]}" stroke="${ink}" stroke-width="1.7"/>`
          }))}
        </g>
      </g>
      ${repeat(5,i=>{
        const x=54+i*41,y=286-i*26,b=138+i*59;
        const d=`M${x} 140V${y-28}q0 28 28 28H${b-28}q28 0 28 28V350`;
        return `<path d="${d}" fill="none" stroke="${ink}" stroke-width="19"/>
          <path d="${d}" fill="none" stroke="#dededa" stroke-width="16"/>
          <path d="${d}" fill="none" stroke="#a9aaa6" stroke-width="3"/>
          <path class="sca-transfer" d="${d}" pathLength="100" fill="none" stroke="var(--accent)" stroke-width="12" stroke-dasharray="13 27" style="animation-delay:-${.7*i}s"/>`
      })}
      ${slot(22,107,230)}
      ${slot(86,328,336)}
      <g clip-path="url(#sca-output)">
        <rect x="115" y="354" width="278" height="230" fill="${paper}" stroke="${ink}" stroke-width="2"/>
        <g class="sca-records">
          ${repeat(10,j=>`<g transform="translate(115 ${220+j*38})">
            <path d="M0 0H278" stroke="${ink}"/>
            ${symbols.map((d,i)=>`<path d="${d}" transform="translate(${22+40*i} 19)scale(.76)" fill="${i===2?'var(--accent)':ink}"/>`).join('')}
            <path d="M180 14h${[64,42,52,56][j%4]}M180 23h32" stroke="#878882" stroke-width="4"/>
            <path d="M250 18l6 6 11-13" stroke="var(--accent)" stroke-width="4" fill="none"/>
          </g>`)}
        </g>
      </g>
    </g>`;
})();
