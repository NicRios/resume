// Each plate occupies a 500-unit square. The sticker lands over the upper right.
;(()=>{
 const art=window.nrSkillArt=window.nrSkillArt||{};
 const ink='#171816',paper='#faf9f5';
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');

 // The two elevations share a seam. Keep the vents and port lights in face coordinates.
 const server=(y,level)=>`
  <g transform="translate(38 ${y})"><g class="sci-${level}">
   <path fill="${ink}" d="M0 0L182 91H198L380 0V39L198 130H182L0 39Z"/>
   <g transform="skewY(26.565)">
    <path fill="${paper}" d="M0 0H182V34H0Z"/>
    <rect x="11" y="6" width="122" height="21" rx="3" fill="${ink}"/>
    <path stroke="#d7d9d6" stroke-width="1.7" d="${repeat(26,i=>'M'+(16+i*4.46)+' 10v13')}"/>
    <circle cx="164" cy="17" r="8" fill="${ink}"/>
    <circle class="sci-power" cx="164" cy="17" r="5.8" stroke="none" fill="var(--accent,#224eff)"/>
    <path d="M144 13v9" stroke-width="2.5"/>
   </g>
   <g transform="translate(198 91) skewY(-26.565)">
    <path fill="#b9b9b6" d="M0 0H182V34H0Z"/>
    ${repeat(5,i=>`<g transform="translate(${9+i*24} 8)"><rect width="19" height="17" rx="1.3" fill="${ink}"/><path stroke="#ddd" stroke-width="1.5" d="M5 4v4m3-4v4m3-4v4m3-4v4"/></g>`)}
    <path d="M136 10h34v13h-34Z" fill="${paper}"/>
    <path d="M141 15h24v3h-24Z" fill="${ink}"/>
   </g>
   <path d="M182 91h16v34h-16z" fill="#d1d0cb"/>
   <path d="M0 0L182 -91H198L380 0L198 91H182Z" fill="${level==='cap'?'var(--accent,#224eff)':paper}"/>
   <path d="M13 0L184 -85H196L367 0L196 85H184Z" fill="none" stroke-width=".8"/>
   ${level==='cap'?`<g transform="translate(190 0) scale(1 .5)">
    <path opacity=".5" fill="none" d="M-144 0H144M0 -145V145M-108 -46L108 46M-108 46L108 -46"/>
    <circle r="99" fill="none"/><circle r="89" fill="${ink}"/>
    <g fill="${paper}" stroke="none"><path class="sci-up" d="M-50 4V-24L0 -60L50 -24V4L0 -31Z"/><path class="sci-up" style="animation-delay:-.24s" d="M-50 57V29L0 -7L50 29V57L0 22Z"/></g>
   </g>`:'<path fill="#c3c3c1" stroke="none" d="M36 0L190 -76L344 0L190 76Z"/>'}
  </g></g>`;
 art.cloud=`
 <style>
  .sci-cap{animation:sci-fit 5.6s infinite cubic-bezier(.45,0,.22,1)}
  .sci-middle{animation:sci-lock 5.6s infinite cubic-bezier(.45,0,.22,1)}
  .sci-up{animation:sci-push 1.4s infinite}
  .sci-power{animation:sci-blink 1.4s infinite}
  .sci-wire{animation:sci-send 2.8s linear infinite}
  @keyframes sci-fit{0%,100%{transform:translateY(0)}25%{transform:translateY(-36px)}54%,75%{transform:translateY(60px)}}
  @keyframes sci-lock{0%,100%{transform:translateY(0)}25%{transform:translateY(-9px)}48%,78%{transform:translateY(30px)}}
  @keyframes sci-push{0%,100%{transform:translateY(0)}50%{transform:translateY(-11px);opacity:.35}}
  @keyframes sci-blink{0%,38%,100%{opacity:1}50%,70%{opacity:.25}}
  @keyframes sci-send{to{stroke-dashoffset:-200}}
 </style>
 <g fill="none" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round">
  <g opacity=".52" stroke-width="1">
   <path stroke-dasharray="5 5" d="M38 -20V530M418 -20V530M228 51V530M-30 104L525 381M-30 362L525 85"/>
   <path d="M-15 414L228 292L511 434M-27 438L228 311L514 454M-27 284L425 510M28 66h20m-10 -10v20M408 456h20m-10 -10v20"/>
  </g>
  <path class="sci-wire" stroke-width="6" stroke="var(--accent,#224eff)" stroke-dasharray="16 84" d="M-40 296L228 430L540 274M38 0V235"/>
  <path fill="#141413" opacity=".17" stroke="none" d="M16 393L214 294L412 393L214 492Z"/>
  ${server(336,'base')}${server(266,'middle')}${server(196,'cap')}
 </g>`;

 // Only the middle check has to retry. The output gate waits for all three lanes.
 const tick='<path d="M-15 -1L-5 10L16 -12" fill="none" stroke-width="7" stroke-linejoin="round"/>';
 const routes='M-40 298H76Q97 298 97 277V201Q97 179 119 179H281Q303 179 303 201V277Q303 298 325 298H550M-40 298H76Q97 298 97 319V395Q97 417 119 417H281Q303 417 303 395V319Q303 298 325 298M97 298H303';
 const check=(y,retry)=>`
  <g transform="translate(198 ${y})">
   <rect x="-53" y="-38" width="113" height="84" rx="41" fill="${ink}"/>
   <rect x="-57" y="-42" width="114" height="84" rx="42" fill="${paper}"/>
   <circle r="34" fill="var(--accent,#dbee42)"/>${tick}
   ${retry?`<g class="sci-miss">
    <circle r="35" fill="${ink}"/>
    <path d="M-12 -12L12 12M-12 12L12 -12" stroke="${paper}" stroke-width="7"/>
   </g>
   <g class="sci-retry" stroke="none" fill="${ink}">
    <circle r="32" fill="var(--accent,#dbee42)"/>
    <path d="M-18 -20A27 27 0 1 0 25 -10" fill="none" stroke="${ink}" stroke-width="4.5"/>
    <path d="M-20 -32L-8 -13L-31 -14Z"/>
   </g>`:''}
  </g>`;
 art.reliability=`
 <style>
  .sci-miss{animation:sci-fail 6s infinite;opacity:0}
  .sci-retry{animation:sci-rerun 6s infinite;opacity:0}
  .sci-done{animation:sci-release 6s infinite}
  .sci-trace{animation:sci-running 3s linear infinite}
  .sci-ring{animation:sci-meter 6s ease-in-out infinite}
  @keyframes sci-running{to{stroke-dashoffset:-240}}
  @keyframes sci-fail{0%,12%,43%,100%{opacity:0}16%,37%{opacity:1}}
  @keyframes sci-rerun{0%,39%{opacity:0;transform:rotate(0)}42%,56%{opacity:1}61%,100%{opacity:0;transform:rotate(360deg)}}
  @keyframes sci-release{0%,64%,100%{opacity:0;transform:scale(.65)}71%{opacity:1;transform:scale(1.09)}75%,94%{opacity:1;transform:scale(1)}}
  @keyframes sci-meter{0%,100%{stroke-dashoffset:356}30%,48%{stroke-dashoffset:160}69%,93%{stroke-dashoffset:0}}
 </style>
 <g transform="rotate(-11 220 300)" stroke="${ink}" stroke-width="2" fill="none">
  <path d="M-40 179H550M-40 417H545M198 -40V550M405 -30V580" opacity=".36" stroke-dasharray="3 6" stroke-width="1.25"/>
  <path d="${routes}" stroke-width="12"/>
  <path d="${routes}" stroke="${paper}" stroke-width="8"/>
  <path class="sci-trace" d="${routes}" stroke-dasharray="10 70" stroke-width="6"/>
  <circle cx="97" cy="298" r="11" fill="${ink}"/><circle cx="303" cy="298" r="11" fill="${ink}"/>
  <g transform="translate(22 298)">
   <circle r="44" fill="${paper}"/><path d="M-7 -17L17 0L-7 17Z" fill="${ink}"/>
  </g>
  ${check(179,false)}${check(298,true)}${check(417,false)}
  <g transform="translate(405 298)">
   <circle cy="7" r="72" fill="${ink}"/><circle r="72" fill="${paper}"/>
   <circle r="65" stroke-dasharray="1.6 8.61" stroke-width="6"/>
   <circle class="sci-ring" r="56.5" fill="${ink}" stroke="var(--accent,#dbee42)" stroke-width="7" stroke-dasharray="356" transform="rotate(-90)"/>
   <path stroke="${paper}" stroke-width="9" d="M-23 0h9M-5 0h9M13 0h9"/>
   <g class="sci-done"><circle r="49" fill="var(--accent,#dbee42)" stroke="none"/><g transform="scale(1.65)">${tick}</g></g>
  </g>
 </g>`;
})();
