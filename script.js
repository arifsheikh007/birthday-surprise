'use strict';
const $ = id => document.getElementById(id);
const defaults = window.BIRTHDAY;
// A playful front-end surprise lock (not strong security).
const birthdayPasscode = '150102';
const lockScreen = $('lockScreen');
const unlockForm = $('unlockForm');
const passcodeInput = $('birthdayPasscode');
unlockForm.addEventListener('submit', event => {
  event.preventDefault();
  if (passcodeInput.value === birthdayPasscode) {
    lockScreen.classList.add('unlocking');
    $('lockMessage').textContent = 'The magic is all yours. ♡';
    setTimeout(() => { lockScreen.hidden = true; }, 520);
  } else {
    $('lockMessage').textContent = 'Not quite, sweetheart. Try that special date again. ♡';
    passcodeInput.value = '';
    passcodeInput.focus();
    lockScreen.classList.remove('shake');
    void lockScreen.offsetWidth;
    lockScreen.classList.add('shake');
  }
});
const validPhoto = value => {
  if (typeof value !== 'string') return '';
  const s = value.trim();
  if (/^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(s)) return s;
  try { const u = new URL(s, location.href); return ['https:', 'http:', 'file:'].includes(u.protocol) && s ? s : ''; } catch { return ''; }
};
function normalize(raw={}) {
  const obj = {};
  for (const [key,max] of Object.entries({name:65,intro:300,giftTitle:100,message:1500,sender:100})) {
    obj[key] = typeof raw[key] === 'string' ? raw[key].trim().slice(0,max) : defaults[key];
  }
  obj.name ||= defaults.name;
  const p = raw.photos?.[0] || defaults.photos[0];
  obj.photos = [{src:validPhoto(p.src),caption:typeof p.caption==='string'?p.caption.slice(0,120):defaults.photos[0].caption}];
  return obj;
}
const storageKey='birthday-magic-settings-v2';
let data=normalize(defaults);
try {
  const shared = new URLSearchParams(location.hash.slice(1)).get('card');
  if(shared) data=normalize(JSON.parse(shared));
  else { const saved=localStorage.getItem(storageKey); if(saved) data=normalize(JSON.parse(saved)); }
} catch {}
function placeholder(broken=false){
  const node=document.createElement('div');node.className='photo-media placeholder';
  const symbol=document.createElement('span');symbol.textContent='♡';node.append(symbol);
  const small=document.createElement('small');small.textContent=broken?'Photo unavailable':'Your photo goes here';node.append(small);return node;
}
function render(){
  $('recipient').textContent=data.name + '!';
  $('birthdayName').textContent=data.name + '!';
  $('envelopeName').textContent=data.name;
  $('intro').textContent=data.intro;$('giftTitle').textContent=data.giftTitle;
  $('message').textContent=data.message;$('sender').textContent='With love, '+data.sender;
  document.title='Happy birthday, '+data.name+'!';
  $('photos').replaceChildren();
  const p=data.photos[0];
  const card=document.createElement('article');card.className='photo';
  if(p.src){const img=document.createElement('img');img.className='photo-media';img.alt=p.caption || 'Birthday memory';img.addEventListener('error',()=>img.replaceWith(placeholder(true)),{once:true});img.src=p.src;card.append(img);}
  else card.append(placeholder());
  const cap=document.createElement('p');cap.textContent=p.caption;card.append(cap);$('photos').append(card);
}
render();
const canvas=$('confetti'),ctx=canvas.getContext('2d');let particles=[],raf=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function resize(){const d=Math.min(devicePixelRatio||1,2);canvas.width=innerWidth*d;canvas.height=innerHeight*d;ctx.setTransform(d,0,0,d,0,0);}
resize();addEventListener('resize',resize);
function burst(){if(reduced)return;const colors=['#f4aac7','#f5d191','#c4a5f2','#fff5e9','#ee85a5'];for(let i=0;i<110;i++){particles.push({x:innerWidth*(.25+Math.random()*.5),y:-15-Math.random()*innerHeight*.5,vx:(Math.random()-.5)*6,vy:2+Math.random()*4,s:4+Math.random()*7,r:Math.random()*6,dr:(Math.random()-.5)*.2,c:colors[i%colors.length]});}if(!raf)raf=requestAnimationFrame(draw);}
function draw(){ctx.clearRect(0,0,innerWidth,innerHeight);for(const p of particles){p.x+=p.vx;p.y+=p.vy;p.vy+=.035;p.r+=p.dr;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.fillStyle=p.c;ctx.fillRect(-p.s/2,-p.s/2,p.s,p.s*.65);ctx.restore();}particles=particles.filter(p=>p.y<innerHeight+30);raf=particles.length?requestAnimationFrame(draw):0;}
const scrollToId=id=>$(id).scrollIntoView({behavior:reduced?'auto':'smooth',block:'start'});
$('wishMade').addEventListener('click',()=>scrollToId('cake-section'));
$('blow').addEventListener('click',()=>{
  if(cut)return;
  if(!blown){candles(true);burst();$('wishStatus').textContent='The candles are out! Now make the first cut with your finger.';$('cakeGestureHelp').textContent='Now swipe from the top of the cake to the bottom. You can also use the Cut the cake button.';$('cutCake').hidden=false;}
  else {candles(false);$('wishStatus').textContent='The candles are glowing again. Blow them out when your wish is ready.';$('cutCake').hidden=true;}
});
let blown=false,cut=false,swipeStart=null;
function candles(off){blown=off;$('cake').classList.toggle('out',off);$('blow').innerHTML=off?'Light the candles again <span>♡</span>':'Blow out candles <span>✦</span>';}
function finishCut(){if(!blown||cut)return;cut=true;$('cake').classList.add('cut');$('cutCake').hidden=true;$('blow').disabled=true;$('blow').textContent='Candles blown out';$('wishStatus').textContent='You did it, baby! A sweet first slice, made by you. ♡';$('cakeGestureHelp').textContent='The cake is cut! Your birthday surprise is ready.';$('afterCake').hidden=false;burst();}
$('cutCake').addEventListener('click',finishCut);
const cake=$('cake');
cake.addEventListener('pointerdown',e=>{
  if(!blown||cut)return;
  const rect=cake.getBoundingClientRect();
  swipeStart={x:e.clientX-rect.left,y:e.clientY-rect.top,rect};
  cake.setPointerCapture?.(e.pointerId);
});
cake.addEventListener('pointerup',e=>{
  if(!swipeStart||!blown||cut)return;
  const endX=e.clientX-swipeStart.rect.left,endY=e.clientY-swipeStart.rect.top;
  const dx=Math.abs(endX-swipeStart.x),dy=endY-swipeStart.y;
  const startsNearTop=swipeStart.y<swipeStart.rect.height*.52;
  const endsNearBottom=endY>swipeStart.rect.height*.55;
  if(dy>75&&dx<105&&startsNearTop&&endsNearBottom)finishCut();
  else $('wishStatus').textContent='Try one smooth swipe from the top edge down to the bottom of the cake.';
  swipeStart=null;
});
cake.addEventListener('pointercancel',()=>{swipeStart=null;});
cake.addEventListener('contextmenu',e=>e.preventDefault());
$('afterCake').addEventListener('click',()=>{ $('birthday-reveal').hidden=false;burst();scrollToId('birthday-reveal');});
$('moreSurprise').addEventListener('click',()=>{ $('surprise').hidden=false;scrollToId('surprise');});
$('openEnvelope').addEventListener('click',()=>{ $('envelopeStage').hidden=true;$('giftStage').hidden=false;scrollToId('giftStage');burst();});
let giftStep=0,unwrapTimer;
const giftPanels=['proposalPanel','hugPanel','letterPanel'];
function showGiftStep(step){
  giftStep=step;
  giftPanels.forEach((id,i)=>$(id).hidden=i!==step);
  document.querySelectorAll('.reveal-progress span').forEach((dot,i)=>dot.classList.toggle('active',i===step));
  $('nextGift').hidden=step===2;
  $('nextGift').innerHTML=step===0?'One more surprise <span>♡</span>':'Read my love letter <span>♡</span>';
  $('prevGift').hidden=step===0;
}
function revealIntoView(){ $('giftMessage').scrollIntoView({behavior:reduced?'auto':'smooth',block:'start'}); }
function gift(open){
  clearTimeout(unwrapTimer);
  $('gift').classList.remove('unwrapping');
  $('gift').disabled=false;
  $('gift').hidden=open;
  $('gift').setAttribute('aria-expanded',String(open));
  $('giftMessage').hidden=!open;
  showGiftStep(0);
}
$('gift').addEventListener('click',()=>{
  $('gift').disabled=true;
  $('gift').classList.add('unwrapping');
  unwrapTimer=setTimeout(()=>{gift(true);burst();$('nextGift').focus({preventScroll:true});revealIntoView();},reduced?0:520);
});
$('nextGift').addEventListener('click',()=>{if(giftStep<2){showGiftStep(giftStep+1);burst();if(giftStep===2)$('closeGift').focus({preventScroll:true});revealIntoView();}});
$('prevGift').addEventListener('click',()=>{if(giftStep>0){showGiftStep(giftStep-1);$('nextGift').focus({preventScroll:true});revealIntoView();}});
$('closeGift').addEventListener('click',()=>{gift(false);$('gift').focus({preventScroll:true});});
const resetExperience=()=>{
  gift(false);candles(false);cut=false;swipeStart=null;
  $('cake').classList.remove('cut');$('blow').disabled=false;$('cutCake').hidden=true;$('afterCake').hidden=true;
  $('wishStatus').textContent='';$('cakeGestureHelp').textContent='After the candles go out, swipe down across the cake with your finger.';
  $('birthday-reveal').hidden=true;$('surprise').hidden=true;$('envelopeStage').hidden=false;$('giftStage').hidden=true;
  burst();window.scrollTo({top:0,behavior:reduced?'auto':'smooth'});
};
$('replay').addEventListener('click',resetExperience);
$('replayTop').addEventListener('click',resetExperience);
// Original gentle melody, created using Web Audio. Starts only on a user gesture.
let audio,playTimer,playing=false,master;const notes=[523.25,659.25,783.99,880,783.99,659.25,587.33,698.46,783.99,1046.5,880,783.99,659.25,587.33,523.25,0];
function phrase(){if(!playing||!audio)return;const start=audio.currentTime+.05;notes.forEach((n,i)=>{if(!n)return;const t=start+i*.39,osc=audio.createOscillator(),g=audio.createGain();osc.type='sine';osc.frequency.value=n;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.10,t+.025);g.gain.exponentialRampToValueAtTime(.001,t+.55);osc.connect(g);g.connect(master);osc.start(t);osc.stop(t+.6);});playTimer=setTimeout(phrase,notes.length*390);}
$('music').addEventListener('click',async()=>{if(playing){playing=false;clearTimeout(playTimer);master?.gain.setTargetAtTime(0,audio.currentTime,.03);}else{try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error();audio ||= new Audio();await audio.resume();master=audio.createGain();master.gain.value=.65;master.connect(audio.destination);playing=true;phrase();}catch{$('music').title='Music unavailable in this browser';return;}}$('music').setAttribute('aria-pressed',String(playing));$('music').querySelector('.tool-label').textContent=playing?'Music on':'Music off';});
const editor=$('editor'),form=$('editorForm');let draftPhoto={...data.photos[0]};
function fields(){
  draftPhoto={...data.photos[0]};$('photoFields').replaceChildren();
  const group=document.createElement('div');group.className='photo-fields';
  const make=(label,type,value,handler)=>{const l=document.createElement('label');l.textContent=label;const input=document.createElement('input');input.type=type;if(type==='file')input.accept='image/png,image/jpeg,image/webp,image/gif';else input.value=value;l.append(input);group.append(l);input.addEventListener('change',()=>handler(input));return input;};
  const url=make('Image URL or relative path','text',draftPhoto.src.startsWith('data:')?'':draftPhoto.src,input=>{draftPhoto.src=validPhoto(input.value);});
  make('Or upload your one photo','file','',input=>{const file=input.files?.[0];if(!file)return;if(!/^image\/(png|jpeg|webp|gif)$/.test(file.type)||file.size>3*1024*1024){$('editorStatus').textContent='Choose a supported image under 3 MB.';return;}const reader=new FileReader();reader.onload=()=>{draftPhoto.src=reader.result;url.value='';$('editorStatus').textContent='Photo selected. Save changes to preview.';};reader.readAsDataURL(file);});
  make('Photo caption','text',draftPhoto.caption,input=>{draftPhoto.caption=input.value;});
  const clear=document.createElement('button');clear.type='button';clear.className='subtle';clear.textContent='Remove photo';clear.onclick=()=>{draftPhoto.src='';url.value='';$('editorStatus').textContent='Photo removed from draft.';};group.append(clear);$('photoFields').append(group);
}
function getDraft(){return normalize({...Object.fromEntries(new FormData(form)),photos:[draftPhoto]});}
$('edit').onclick=()=>{for(const k of ['name','intro','giftTitle','message','sender'])form.elements[k].value=data[k];fields();$('editorStatus').textContent='';editor.showModal();};
$('closeEditor').onclick=()=>editor.close();
form.onsubmit=e=>{e.preventDefault();data=getDraft();try{localStorage.setItem(storageKey,JSON.stringify(data));}catch{$('editorStatus').textContent='Saved for this session only: local storage is full or disabled.';render();return;}if(location.hash.startsWith('#card='))history.replaceState(null,'',location.pathname+location.search);render();editor.close();};
$('copyLink').onclick=async()=>{if(!form.reportValidity())return;const d=getDraft();const omitted=d.photos.some(p=>p.src.startsWith('data:'));d.photos=d.photos.map(p=>({...p,src:p.src.startsWith('data:')?'':p.src}));const u=new URL(location.href);u.hash=new URLSearchParams({card:JSON.stringify(d)}).toString();try{await navigator.clipboard.writeText(u.href);$('editorStatus').textContent=omitted?'Link copied; local upload was omitted. Use a hosted photo URL for shared cards.':'Link copied! The recipient will see your personalized settings.';}catch{$('editorStatus').textContent='Copy unavailable here. Download settings instead, or copy this link:';const box=document.createElement('textarea');box.value=u.href;$('editorStatus').append(box);box.select();}};
$('downloadConfig').onclick=()=>{if(!form.reportValidity())return;const blob=new Blob(['window.BIRTHDAY = '+JSON.stringify(getDraft(),null,2)+';\n'],{type:'text/javascript'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='config.js';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);$('editorStatus').textContent='Settings downloaded. Replace config.js in the source folder to publish your card, including the uploaded photo.';};
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const target=document.querySelector(a.getAttribute('href'));if(target){e.preventDefault();target.scrollIntoView({behavior:reduced?'auto':'smooth'});}}));
