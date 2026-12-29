import {INVITATIONS as all,pic} from './registry.js';
const root=document.querySelector('#yours'), q=s=>root.querySelector(s);
const card=q('.blank'), form=q('form'), inputs=[...form.querySelectorAll('input')];
const captions=['Pull the cord.','Wipe the mist.','Turn the dial.','Roll the film.','Part the garden.','Push the doors.','Break the seal.'];
const art=d=> 'url("'+new URL(pic(d,true),import.meta.url).href+'")';
const options=[...all,null];
options.forEach((d,i)=>{
 const l=document.createElement('label'), radio=document.createElement('input'), s=document.createElement('span');
 radio.type='radio';radio.name='opening';radio.value=i;radio.defaultChecked=i===0;
 s.textContent=d?d.verb:'Surprise';
 radio.setAttribute('aria-label',d?d.name+' — '+d.verb:'Something new');
 if(d)l.style.backgroundImage=art(d);
 l.style.setProperty('--tilt',[-5,-2,2,-3,4,1,-2,4][i%8]+'deg');l.title=radio.getAttribute('aria-label');l.append(radio,s);q('.samples').append(l);
});
function select(){
 const plate=q('.paperArt6');
 if(plate.style.backgroundImage && !matchMedia('(prefers-reduced-motion:reduce)').matches && plate.animate){
  plate.getAnimations().forEach(a=>a.cancel());
  plate.animate([{opacity:.6,transform:'translateY(-3px)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.7,.25,1)'});
 }
 const i=+form.elements.opening.value,d=options[i];
 card.dataset.material=d?.id||'new';
 card.style.setProperty('--cover',d?art(d):'var(--grain)');
 fit();
 q('.mark').textContent=d?d.name:'Something new';
 q('.cue').textContent=captions[i]||'Imagine another way in.';
 card.style.setProperty('--print',['#17253a','#1d3f47','#123d30','#87341f','#52242b','#442e1e','#682e1c','#25221f'][i]);
 q('.choiceText').textContent=(d?d.name+'   ·   ':'')+q('.cue').textContent;
 q('.paperArt6').classList.toggle('blind',!d);
}
function fit(){
 const box=q('.ink');let size=Math.min(card.clientWidth*.15,78);
 box.style.fontSize=size+'px';
 while((box.scrollHeight>box.clientHeight+1||box.scrollWidth>box.clientWidth+1)&&size>10)box.style.fontSize=(size-=1)+'px';
}
function edit(){
 root.classList.remove('printed');
 q('.press').textContent='See your names';
 q('.first6').textContent='Ana';q('.second').textContent='Miguel';
 fit();
}
let chosen=false;
form.onchange=e=>{if(e.target.type==='radio'){chosen=true;select()}};
window.addEventListener('material',e=>{if(chosen)return;const i=all.findIndex(d=>d.id===e.detail);if(i>=0){form.elements.opening.value=i;select()}});
q('.copyWA').onclick=async()=>{const hint=q('.direct small');try{await navigator.clipboard.writeText('@gstudioph');hint.textContent='Copied. Search @gstudioph in WhatsApp.'}catch{hint.textContent='Search @gstudioph in WhatsApp.'}};

form.oninput=e=>{if(e.target.type==='radio')return;if(root.classList.contains('printed'))edit();inputs.forEach(e=>e.setCustomValidity(''))};
form.onsubmit=e=>{
 e.preventDefault();
 for(const n of inputs)if(!n.value.trim()){n.setCustomValidity('Enter a first name.');n.reportValidity();return}
 document.activeElement.blur();
 q('.first6').textContent=inputs[0].value.trim();q('.second').textContent=inputs[1].value.trim();
 root.classList.remove('printed');fit();void card.offsetWidth;root.classList.add('printed');
 card.querySelectorAll('.leaf6').forEach(n=>n.remove());
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
 const vertical=['habi','piedra','amalfi'].includes(card.dataset.material);
 for(let i=0;i<2;i++){
 const leaf=document.createElement('div');leaf.className='leaf6';leaf.ariaHidden='true';card.append(leaf);
 leaf.style.clipPath='inset('+(vertical?(i?'49.8% 0 0 0':'0 0 50% 0'):(i?'0 0 0 49.8%':'0 50% 0 0'))+')';
 leaf.animate([{transform:'none'},{transform:'translate'+(vertical?'Y':'X')+'('+(i?54:-54)+'%)'}],{duration:780,delay:i?150:85,fill:'both',easing:'cubic-bezier(.7,.01,.19,1)'}).finished.then(()=>leaf.remove(),()=>leaf.remove())
 }
 }
 q('.press').textContent='See it again';
 card.focus({preventScroll:true});card.scrollIntoView({block:'center',behavior:'instant'});
};
function reset(){form.reset();select();edit()}
q('.clear').onclick=()=>{reset();inputs[0].focus()};
window.addEventListener('pagehide',reset);
new ResizeObserver(fit).observe(card);document.fonts.ready.then(fit);reset();
