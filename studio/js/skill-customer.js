;(()=>{
 const art=window.nrSkillArt=window.nrSkillArt||{};
 const ticks='<path d="M16 23h14m-7-7v14M470 477h14m-7-7v14M16 477h14m-7-7v14" fill="none" stroke="#74736f"/>';
 const lines=(n,cb)=>Array.from({length:n},(_,i)=>cb(i)).join('');
 // The two keyed connectors meet before the request and response travel through.
 const leads='M-310 -196H-71Q-46 -196 -46 -171V-113Q-46 -84 -85 -84H-142Q-184 -84 -184 -42T-142 0H-114';
 const route=leads+'H142Q184 0 184 42T142 84H85Q46 84 46 113V171Q46 196 71 196H310';
 function connector(socket){
  return `<g transform="${socket?'rotate(180)':''}">
   <g class="scj-plug">
    <g fill="none">
     <path d="${leads}" stroke="#181818" stroke-width="37"/>
     <path d="${leads}" stroke="${socket?'#777875':'var(--accent)'}" stroke-width="31"/>
     <path d="${leads}" stroke="#fff" stroke-width="3" transform="translate(0 -7)" opacity=".65"/>
     <path d="${leads}" stroke="#161615" stroke-opacity=".48" stroke-width="5" transform="translate(0 10)"/>
    </g>
    <path stroke="#141414" stroke-width="2.4" fill="#cccac6" d="M-144-26H-93V26H-144Z"/>
    ${Array.from({length:5},(_,i)=>'<rect x="'+(-144+10*i)+'" y="-27" width="6" height="54" rx="2" fill="#141414"/>').join('')}
    ${socket?`<rect x="-21" y="-45" width="23" height="90" rx="4" fill="#131313"/>`:`
     <rect x="-28" y="-27" width="69" height="54" rx="5" stroke="#181818" stroke-width="2" fill="url(#scj-metal)"/>
     <path d="M-3 -15h33m-33 10h33M-3 5h33M-3 15h33" stroke="#303030" stroke-width="5"/>
     <path d="M3 -15H29M3 -5H29M3 5H29M3 15H29" stroke="#faf7ea" stroke-width="1.7"/>`}
    <path d="M-113-32L-101-45H-13V45H-101L-113 32Z" fill="${socket?'url(#scj-metal)':'#fcfaf4'}" stroke="#151515" stroke-width="2.6"/>
    <path d="M-110 26L-100 34H-13V44H-100L-111 32Z" fill="#111" opacity=".17"/>
    <path d="M-108-28L-99-36H-20" stroke="white" stroke-width="5" fill="none"/>
    <rect x="-27" y="-47" width="20" height="94" rx="3" fill="${socket?'#282827':'var(--accent)'}" stroke="#151515" stroke-width="2.6"/>
    <path d="M-21-39V38" stroke="#fff" opacity=".6" stroke-width="2"/>
    <g transform="translate(-72 0) rotate(${socket?180:0})" stroke="#141414" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="4">
      ${socket?'<path d="M-12 -13L-26 0L-12 13M12 -13L26 0L12 13M4 -19L-4 19"/>':'<path d="M-9-18Q-18-18-18-10T-24 0Q-18 0-18 10T-9 18M9-18Q18-18 18-10T24 0Q18 0 18 10T9 18"/>'}
    </g>
    <circle cx="-41" cy="-29" r="5" fill="#111"/><circle class="scj-on" cx="-41" cy="-29" r="3.5" fill="#ff603d"/>
   </g></g>`
 }
 art.integrations=`
 <style>
 @keyframes scj-join{0%,10%,95%,100%{transform:translateX(-56px)}28%{transform:translateX(2px)}32%,78%{transform:none}}
 @keyframes scj-on{0%,26%,81%,100%{opacity:0}30%,78%{opacity:1}}
 @keyframes scj-pulse{0%,27%{opacity:0;transform:scale(.45)}29%{opacity:1}47%,100%{opacity:0;transform:scale(1.24)}}
 @keyframes scj-send{0%,31%{stroke-dashoffset:6;opacity:0}32%{opacity:1}51%{stroke-dashoffset:-100;opacity:1}52%,100%{stroke-dashoffset:-100;opacity:0}}
 @keyframes scj-response{0%,68%,91%,100%{opacity:0;transform:translateY(10px)}72%,86%{opacity:1;transform:none}}
 .scj-plug{animation:scj-join 5s cubic-bezier(.48,.02,.24,1) infinite}
 .scj-on{animation:scj-on 5s infinite}
 .scj-pulse{opacity:0;animation:scj-pulse 5s ease-out infinite}
 .scj-send{animation:scj-send 5s linear infinite;stroke-dasharray:6 110;stroke-dashoffset:-100}
 .scj-response{animation:scj-response 5s ease-out infinite}
 </style>
 <defs>
  <linearGradient id="scj-metal" x2="0" y2="1"><stop stop-color="#959592"/><stop offset=".22" stop-color="#fcfbf8"/><stop offset=".55" stop-color="#d6d5d2"/><stop offset="1" stop-color="#a09f9b"/></linearGradient>
 </defs>
 ${ticks}
 <g transform="translate(244 279) rotate(-21)">
  <g fill="none" stroke="#a8a9a4">
   <circle r="170"/><circle r="164" stroke-dasharray="1 6" stroke-width="6"/>
   <path d="M-370-65H350M-370 65H350M0-344V315" stroke-dasharray="6 6"/>
   <g class="scj-pulse" stroke="var(--accent)" stroke-width="3"><circle r="120"/><circle r="130"/></g>
  </g>
  ${connector(false)}${connector(true)}
  <g class="scj-on">
    <rect x="-8" y="-41" width="16" height="82" fill="#161616"/>
    <rect x="-3" y="-41" width="6" height="82" fill="var(--accent)"/>
  </g>
  <g stroke-linecap="round" fill="none" stroke-width="9">
   <path class="scj-send" stroke="#fff" pathLength="100" d="${route}"/>
   <path class="scj-send" transform="rotate(180)" style="animation-delay:1.12s" stroke="#ffe99b" pathLength="100" d="${route}"/>
  </g>
 </g>
 <g transform="translate(294 404)">
  <g class="scj-response">
   <rect width="168" height="58" fill="#181818" rx="29"/>
   <path d="M20 29l9 9 16 -18" stroke="#ff6240" stroke-width="5" fill="none"/>
   <text x="60" y="38" font-family="monospace" font-size="25" font-weight="700" fill="#fff">200 OK</text>
  </g>
 </g>`;


 art.solutions=`
 <style>
 @keyframes scs-cursor{0%,12%{transform:translate(478px,412px)}39%,48%{transform:translate(235px,314px)}53%,78%{transform:translate(224px,318px)}100%{transform:translate(478px,412px)}}
 @keyframes scs-pop{0%,4%,90%,100%{opacity:0;transform:translateY(13px)}15%,82%{opacity:1;transform:translateY(0)}}
 @keyframes scs-run{0%,47%,97%,100%{transform:scaleX(0)}72%,90%{transform:scaleX(1)}}
 @keyframes scs-ready{0%,69%,94%,100%{opacity:0}74%,90%{opacity:1}}
 .scs-pointer{animation:scs-cursor 6.4s var(--ease) infinite;transform:translate(222px,313px)}
 .scs-bubble{animation:scs-pop 6.4s infinite}
 .scs-roll{animation:scs-run 6.4s ease-in-out infinite}
 .scs-check{animation:scs-ready 6.4s infinite}
 </style>
 ${ticks}
 <g transform="rotate(-6 225 305)" stroke="#9a9996" stroke-width="1.2" fill="none">
 ${lines(4,i=>'<rect x="'+(66+i*8)+'" y="'+(167-i*9)+'" width="365" height="246" rx="19"/>')}
 </g>
 <g transform="translate(66 173) rotate(-4 183 130)">
 <rect width="368" height="251" rx="19" fill="#fdfcf8" stroke="#171716" stroke-width="2"/>
 <path stroke="#171716" d="M0 40H368"/><path d="M19 21h30" stroke="#171716" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 12"/>
 <text x="184" y="27" font-family="monospace" font-size="14" text-anchor="middle">PILOT / PRIVATE VPC</text>
 <path d="M37 79H260M37 96H167" stroke="#cecdc9" stroke-width="8"/>
 <rect x="36" y="119" width="173" height="52" rx="27" fill="#181817"/>
 <text x="122" y="153" font-size="21" font-weight="580" text-anchor="middle" fill="#fff">Deploy pilot ↗</text>
 <g transform="translate(37 203)">
  <rect width="291" height="10" fill="#dededb"/>
  <path class="scs-roll" d="M0 5H291" stroke-width="10" stroke="var(--accent)"/>
 </g>
 <g class="scs-check" transform="translate(298 139)">
  <circle r="31" fill="var(--accent)" stroke="#191917" stroke-width="2"/>
  <path d="M-14 -1L-4 10L15 -10" stroke="#191917" stroke-width="5" fill="none"/>
 </g></g>
 <g transform="translate(20 42) rotate(-5 120 65)">
 <g class="scs-bubble">
 <path d="M28 0H177Q202 0 202 25V91Q202 116 177 116H89L54 143V116H28Q3 116 3 91V25Q3 0 28 0Z" fill="var(--accent)" stroke="#151515" stroke-width="2"/>
 <text x="91" y="48" fill="#161616" font-size="26" font-weight="660" text-anchor="middle">Can we<tspan x="91" y="79">host this?</tspan></text>
 </g></g>
 <g class="scs-pointer">
  <path d="M0 0L9 42L18 28L29 48L39 42L27 24L43 22Z" stroke="#fffcf3" stroke-width="2" fill="#181817"/>
  <rect x="32" y="38" width="77" height="36" rx="17" fill="#181817"/>
  <text x="70" y="63" text-anchor="middle" fill="#fff" font-size="20" font-weight="650">Nick</text>
 </g>`;
})();
