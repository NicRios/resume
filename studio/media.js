// Personal photos are accessible from the biography.
(()=>{
'use strict';
const $=s=>document.querySelector(s);
const wrap=(a,n)=>((a%n)+n)%n;
let photoIndex=0;
const photos=[
 ['freedivers','Two freedivers and a reef shark, off Oʻahu.'],
 ['diver-descend','On the way down.'],['manta','A manta over the reef.'],
 ['dogs-sunset','My dogs at sunset.'],['dogs-beach','An early start at the beach.'],
 ['meeting','At work with a customer team.'],['shore','The windward coast.'],
 ['stingray','A stingray on the sand.'],['dogs-yard','Back home.'],['reefshark','In the blue.'],['sunset','Last light.']
];
// Original photographs already on nick-rios.com.
const viewer=$('#photographs');
function openPhotos(i){
 photoIndex=wrap(i,photos.length);
 const [key,alt]=photos[photoIndex];
 const img=viewer.querySelector('img');img.src='photos/'+key+'.jpg';img.alt=alt;
 viewer.querySelector('figcaption').textContent=alt;
 viewer.querySelector('output').textContent=String(photoIndex+1).padStart(2,'0')+' / '+photos.length;
 if(!viewer.open)viewer.showModal()
}
$('#photoBack').onclick=()=>openPhotos(photoIndex-1);
$('#photoNext').onclick=()=>openPhotos(photoIndex+1);
$('#photoDone').onclick=()=>viewer.close();
viewer.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft')openPhotos(photoIndex+(e.key==='ArrowRight'?1:-1))});
viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
const bio=$('#bioNote');
$('#moreAbout').onclick=()=>{bio.showModal();bio.scrollTop=0};
bio.addEventListener('click',e=>{
 if(e.target!==bio)return;
 const r=bio.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)bio.close()
});
let down;
viewer.addEventListener('touchstart',e=>down=e.touches[0].clientX,{passive:true});
viewer.addEventListener('touchend',e=>{const d=down-e.changedTouches[0].clientX;if(Math.abs(d)>48)openPhotos(photoIndex+Math.sign(d))},{passive:true});
for(const button of bio.querySelectorAll('[data-photo]')){
 button.onclick=()=>openPhotos(Number(button.dataset.photo));
}
})();
