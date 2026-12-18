;(()=>{
  'use strict';
  const site=document.querySelector('#site');
  const tint=document.querySelector('#tint');
  const themeKey='nr-portfolio-theme';
  function applyTheme(light){
    site.classList.toggle('light',light);
    tint.setAttribute('aria-pressed',String(light));
    document.querySelector('meta[name="theme-color"]').content=light?'#f3f2eb':'#080807';
  }
  function restoreTheme(){
    try{applyTheme(sessionStorage.getItem(themeKey)==='light')}catch{}
  }
  restoreTheme();
  window.addEventListener('pageshow',restoreTheme);
  tint.onclick=()=>{
    const light=!site.classList.contains('light');
    applyTheme(light);
    try{sessionStorage.setItem(themeKey,light?'light':'dark')}catch{}
  };

  const paths = {
    Home:'M2 11 12 2 22 11V22H2ZM9 22V15H15V22',
    Work:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
    About:'M17 7a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM3 22a9 7 0 0 1 18 0Z',
    Contact:'M2 4H22V20H2ZM2 5L12 13L22 5'
  };
  const primary=[['Home','top'],['Work','work'],['About','about'],['Contact','contact']];
  const secondary=[['Reel','play'],['Skills','skills'],['Experience','experience'],['Field notes','field-notes.html'],['Resume','Nick-Rios-Resume.pdf']];
  const external = target => /\.(html|pdf)$/.test(target);
  function currentSection(){
    const id=['top','reel','about','work','skills','experience','contact']
      .findLast(key=>document.getElementById(key)?.getBoundingClientRect().top<innerHeight*.45);
    if(id==='about'||id==='experience')return 2;
    if(id==='contact')return 3;
    if(id==='work'||id==='skills'||id==='reel')return 1;
    return 0;
  }
  function contents(label,i){
    return '<span class="nm-track" aria-hidden="true">0'+(i+1)+'</span>'+
      '<span class="nm-title">'+label+'</span>'+
      '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[label]+'"/></svg>';
  }

  let dispose;
  window.nrMenu=({menu,go,leave,room,home=""})=>{
    dispose?.();
    const section=menu.querySelector('section');
    const heading=menu.querySelector('#choiceHeading');
    const previousTitle=heading.textContent;
    const links=document.createElement('nav'),utilities=document.createElement('nav');
    links.className='nm-routes';links.setAttribute('aria-label','Portfolio');
    utilities.className='nm-links';utilities.setAttribute('aria-label','More');
    const active=currentSection();
    const nodes=[];
    const band=document.createElement('div');
    band.className='nm-band';band.setAttribute('aria-hidden','true');
    let highlighted=-1;
    function highlight(i){
      if(highlighted===i)return;
      highlighted=i;
      band.style.setProperty('--track',i);
      band.style.setProperty('--slant',[-1.6,1.45,-1.5,1.65][i]+'deg');
      nodes.forEach((el,j)=>el.classList.toggle('nm-hot',j===i));
      band.innerHTML=contents(primary[i][0],i);
    }
    function makeLink([label,target]){
      const link=document.createElement('a');
      link.href=external(target)?target:home+'#'+target;
      link.textContent=label;
      if(target.endsWith('.pdf')){
        link.download='';
        link.title='Download resume (PDF)';
      }
      link.onclick=e=>{
        if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
        menu.close();
        if(!external(target)&&!home){e.preventDefault();go(target)}
      };
      return link;
    }
    primary.forEach((route,i)=>{
      const a=makeLink(route);
      a.innerHTML=contents(route[0],i);
      a.onpointerenter=()=>highlight(i);
      a.onfocus=()=>highlight(i);
      a.onkeydown=e=>{
        const key=e.key;
        const next={ArrowDown:(i+1)%4,ArrowUp:(i+3)%4,Home:0,End:3}[key];
        if(typeof next==='number'){e.preventDefault();nodes[next].focus()}
      };
      nodes.push(a);links.append(a)
    });
    links.append(band);
    links.onpointerleave=()=>{
      const focused=nodes.indexOf(document.activeElement);
      highlight(focused<0?active:focused)
    };
    for(const route of secondary){
      const a=makeLink(route);
      if(external(route[1]))a.insertAdjacentHTML('beforeend','<span aria-hidden="true">'+(a.hasAttribute('download')?'↓':'↗')+'</span>');
      utilities.append(a)
    }
    if(room){
      const back=document.createElement('button');
      back.type='button';back.innerHTML='<span aria-hidden="true">←</span> Room';
      back.onclick=()=>{menu.close();leave()};
      utilities.append(back)
    }
    utilities.onfocusin=()=>highlight(active);
    menu.classList.add('nr-menu');
    menu.classList.toggle('nm-light',document.getElementById('site').classList.contains('light'));
    section.replaceChildren(links,utilities);
    heading.textContent='';
    const brand=window.nrMark?.(heading,undefined,false);
    if(!brand)heading.textContent='NR';
    highlight(active);
    // The room reuses the same modal and owns its original close trigger.
    function release(){
      menu.removeEventListener('close',release);
      brand?.destroy();
      menu.classList.remove('nr-menu','nm-light');
      if(links.parentNode===section){
        heading.textContent=previousTitle;
        section.replaceChildren();
      }
      dispose=undefined
    }
    dispose=release;
    menu.addEventListener('close',release);
    menu.showModal();
    menu.scrollTop=0;
  };
})();
