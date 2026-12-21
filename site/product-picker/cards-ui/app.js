
'use strict';
import {labelStrengths,magneticPosition,pointPosition} from '../peek/model.js?v=peek-20261221';
import {IntroSequence} from '/product-picker/assets/intro-sequence-v1.js?v=onboarding-nudge-20261111';
import {PRODUCTS,PRODUCT_MATRIX} from '../peek/data.js?v=peek-20261221-3';
// The glass study ships smaller exports of the three large illustrations.
const compactArt=['cards-c','cards-d','cards-e'].includes(document.documentElement.dataset.variant);
function productImage(src){
 const file=src.split('/').pop();
 if(compactArt&&['savings.png','daily.png','digital-assets.png'].includes(file))return './'+file;
 return new URL('../peek/'+src,import.meta.url).href;
}
const $=selector=>document.querySelector(selector);
const state={row:1,col:1,cardIndex:0,tutorialDismissed:false};
const positions=['Слева сверху','По центру сверху','Справа сверху','Слева по центру','В центре','Справа по центру','Слева снизу','По центру снизу','Справа снизу'];
const field=$('#field'),control=$('#control'),mover=$('#mover');
let announcementTimer,returnFocus=null,sheetProduct=null,dragPointer=null;
let tutorialSequence;
let dragPosition=null,dragMagnet=null,grabOffset={x:0,y:0},arrivalAnimation=null,movementRevision=0;
function cancelArrival(){movementRevision++;arrivalAnimation?.cancel();arrivalAnimation=null;}
function positionMover(x,y){mover.style.left=x+'px';mover.style.top=y+'px';}
const axisLabels={top:$('.top-label'),bottom:$('.bottom-label'),left:$('.left-label'),right:$('.right-label')};
function emphasizeLabels(row=state.row,col=state.col){
 for(const [axis,strength]of Object.entries(labelStrengths(row,col))){
  axisLabels[axis].style.color=`rgba(${Math.round(7*strength)},${Math.round(26-19*strength)},${Math.round(52-45*strength)},${.6+.4*strength})`;
 }
}

const interfaceReady=Promise.all([document.fonts?.ready,...[...document.querySelectorAll('img')].map(image=>image.decode().catch(()=>{}))]);
const clamp=(n,max=2)=>Math.max(0,Math.min(max,n));
const matches=()=>PRODUCT_MATRIX[state.row][state.col];
const mobileInput=matchMedia('(hover: none) and (pointer: coarse)');
const standaloneDisplay=matchMedia('(display-mode: standalone)'),fullscreenDisplay=matchMedia('(display-mode: fullscreen)');
const installGate=$('#install-gate'),installStorageKey='picker-next-install-skipped-v1';
let installSkipped=false;
try{installSkipped=sessionStorage.getItem(installStorageKey)==='1';}catch{}
function isIOSDevice(){return /iPad|iPhone|iPod/i.test(navigator.userAgent)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1);}
function syncInstallGate(){
 const standalone=navigator.standalone===true||standaloneDisplay.matches||fullscreenDisplay.matches;
 const visible=isIOSDevice()&&!standalone&&!installSkipped;
 const opening=visible&&installGate.hidden;
 installGate.hidden=!visible;
 $('.device-stage').inert=visible;
 document.documentElement.classList.toggle('install-open',visible);
 if(tutorialSequence){if(visible)tutorialSequence.cancel();else tutorialSequence.request(productCard.pending);}
 if(opening)installGate.focus({preventScroll:true});
}
$('#skip-install').addEventListener('click',()=>{
 installSkipped=true;
 try{sessionStorage.setItem(installStorageKey,'1');}catch{}
 syncInstallGate();mover.focus({preventScroll:true});
});
for(const query of [standaloneDisplay,fullscreenDisplay])query.addEventListener('change',syncInstallGate);
addEventListener('pageshow',syncInstallGate);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncInstallGate();});
function resize(){
 const mobile=isIOSDevice()||mobileInput.matches||navigator.userAgentData?.mobile===true;
 const scale=mobile?1:Math.min(1,innerWidth/375,innerHeight/812);
 document.documentElement.classList.toggle('mobile',mobile);
 document.documentElement.style.setProperty('--scale',scale);
 document.documentElement.style.setProperty('--device-height','812px');
 syncInstallGate();
}
mobileInput.addEventListener('change',resize);
class ProductCard{
 constructor(element,products){
  this.element=element;this.views=new Map();this.request=0;this.requested=null;this.active=null;this.pending=Promise.resolve(false);this.button=element.querySelector('#selected-product');this.actionAnimation=null;
  const template=$('#product-card-template');
  for(const product of Object.values(products)){
   const view=template.content.firstElementChild.cloneNode(true),image=view.querySelector('[data-slot=icon]');
   view.dataset.product=product.id;view.inert=true;
   view.querySelector('[data-slot=title]').textContent=product.name;
   view.querySelector('[data-slot=description]').textContent=product.description;
   view.querySelector('[data-slot=terms]').textContent=product.terms;
   if(product.crop){const crop=product.crop;image.style.left=crop.left+'%';image.style.top=crop.top+'%';image.style.width=crop.size+'%';image.style.height=crop.size+'%';}
   else view.querySelector('[data-slot=image]').classList.add('show-whole-image');
   element.append(view);
   this.views.set(product.id,{view,image,hideTimer:null});
  }
  this.syncLayout=()=>this.measure();
  document.fonts.ready.then(this.syncLayout);
  this.layoutObserver=new ResizeObserver(this.syncLayout);this.layoutObserver.observe(element.parentElement);for(const entry of this.views.values())this.layoutObserver.observe(entry.view.querySelector('.product-copy'));
  this.button.addEventListener('click',()=>openSheet(this.button.dataset.product));
 }
 updateAction(product){
  const button=this.button;
  // The action target follows the product even when its visible label is unchanged.
  button.classList.toggle('investment-account',product.actionTone==='dark');
  button.dataset.product=product.id;
  button.setAttribute('aria-label',product.action+': '+product.name);
  if(button.textContent===product.action)return;
  const first=button.hidden;
  button.textContent=product.action;button.classList.toggle('invest',product.id==='cfa');button.hidden=false;
  this.actionAnimation?.cancel();
  if(!first&&!matchMedia('(prefers-reduced-motion: reduce)').matches)this.actionAnimation=button.animate([{opacity:.25},{opacity:1}],{duration:200,easing:'ease-out'});
 }
 show(id){
  if(this.requested===id)return this.pending;
  this.requested=id;
  this.stopDrag();
  const entries=matches().map(key=>this.views.get(key));
  for(const {image,view} of entries){
   if(!image.hasAttribute('src'))image.src=productImage(PRODUCTS[view.dataset.product].image);
  }
  const next=this.views.get(id),request=++this.request;
  // Both slides are already on screen during a swipe. Don't pause for decoding again.
  if(this.entries?.includes(next)&&next.image.naturalWidth){
   this.activate(entries,next);
   return this.pending=Promise.resolve(true);
  }
  return this.pending=next.image.decode().catch(()=>{}).then(()=>{
   if(request!==this.request||!next.image.naturalWidth)return false;
   this.activate(entries,next);
   return true;
  });
 }
 activate(entries,next){
  const previous=this.active,samePair=this.entries?.includes(next);
  this.active=next;
  this.entries=entries;
  const slots={image:'product-image',icon:'hero-icon',title:'hero-name',terms:'product-note'};
  for(const entry of this.views.values()){
   const {view}=entry,active=entry===next;
   view.inert=!active;
   view.setAttribute('aria-hidden',String(!active));
   clearTimeout(entry.hideTimer);
   view.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
   if(!entries.includes(entry)){
    if(!view.hidden){
     view.style.opacity='0';
     entry.hideTimer=setTimeout(()=>{view.hidden=true;},260);
    }
    continue;
   }
   if(active)for(const [slot,id]of Object.entries(slots))view.querySelector('[data-slot='+slot+']').id=id;
   view.hidden=false;
   view.classList.toggle('paired',entries.length===2);
   if(!samePair)view.classList.add('placing');
  }
  this.syncLayout();
  if(!samePair){
   // Only fade between grid cells. Position both slides before their first paint.
   if(previous)for(const {view}of entries)view.style.opacity='0';
   void this.element.offsetWidth;
   for(const {view}of entries)view.classList.remove('placing');
   this.position(entries.indexOf(next));
  }
  this.updateAction(PRODUCTS[next.view.dataset.product]);
 }
 measure(){
  if(!this.entries)return;
  const preview=this.element.parentElement;
  const width=preview.offsetWidth;
  const scale=preview.getBoundingClientRect().width/width;
  this.element.style.setProperty('--panel-height',preview.clientHeight+'px');
  let height=0;
  // Align rates across slides by moving the whole stack, keeping the 8px title gap.
  const titles=this.entries.map(({view})=>view.querySelector('h2').offsetHeight);
  const tallest=Math.max(...titles);
  for(const [index,entry] of this.entries.entries()){
   const copy=entry.view.querySelector('.product-copy');
   const inset=tallest-titles[index];
   entry.view.style.paddingTop=inset+'px';
   height=Math.max(height,inset+copy.offsetHeight);
   if(this.entries.length===1)continue;
   // Measure real line boxes, including wrapped headings and the loaded font.
   const range=document.createRange();
   entry.lines=Array.from(copy.children,line=>{
    range.selectNodeContents(line);
    const lineWidth=Math.max(...Array.from(range.getClientRects(),r=>r.width/scale));
    return {line,lineWidth};
   });
   // All panels move by exactly one card plus the gutter, regardless of text width.
   entry.distance=entry.view.offsetWidth+8;
   const contentWidth=copy.offsetWidth;
   for(const item of entry.lines)item.inset=(contentWidth-item.lineWidth)/2;
  }
  this.element.style.setProperty('--product-copy-height',height+'px');
  this.position(this.dragProgress??this.entries.indexOf(this.active));
 }
 position(progress){
  this.entries.forEach(({view,distance,lines},i)=>{
   const offset=i-progress;
   view.style.transform='translate3d('+(offset*(distance||0))+'px,0,0)';
   // Leave the same number of pixels visible for short and long text blocks.
   for(const {line,inset} of lines||[])line.style.transform='translateX('+(-offset*inset)+'px)';
   view.style.opacity='1';
   view.style.setProperty('--copy-opacity',String(1-.48*Math.abs(offset)));
  });
 }
 stopDrag(){
  this.dragProgress=null;
  this.element.classList.remove('swiping');
  if(this.entries)this.position(this.entries.indexOf(this.active));
 }
}
const measureControl=()=>{
 const device=$('.device'),frame=device.getBoundingClientRect(),field=control.getBoundingClientRect();
 const sx=frame.width/device.offsetWidth,sy=frame.height/device.offsetHeight;
 // Match the opening to the real field, including phone scaling and safe areas.
 for(const [name,value]of Object.entries({left:(field.left-frame.left)/sx,top:(field.top-frame.top)/sy,width:field.width/sx,height:field.height/sy}))device.style.setProperty('--control-'+name,value+'px');
 device.style.setProperty('--control-radius',getComputedStyle(control).borderTopLeftRadius);
};
const spotlightObserver=new ResizeObserver(measureControl);
for(const element of [$('#app'),control])spotlightObserver.observe(element);
measureControl();
const productCard=new ProductCard($('#product-card'),PRODUCTS);
tutorialSequence=new IntroSequence({element:$('#onboarding'),motionTarget:mover.querySelector('img'),shouldShow:()=>!state.tutorialDismissed&&installGate.hidden,interfaceReady});
function dismissTutorial(){state.tutorialDismissed=true;tutorialSequence.cancel();}
function render(){
 const ids=matches();state.cardIndex=clamp(state.cardIndex,ids.length-1);const p=PRODUCTS[ids[state.cardIndex]];
 const cardReady=productCard.show(p.id);
 emphasizeLabels();
 const pagination=$('#product-pagination');
 if(pagination.dataset.products!==ids.join('|')){pagination.dataset.products=ids.join('|');pagination.replaceChildren();if(ids.length>1)for(let i=0;i<ids.length;i++){const button=document.createElement('button');button.dataset.productPage=i;button.setAttribute('aria-label','Показать: '+PRODUCTS[ids[i]].name);const dot=document.createElement('span');dot.className='page-dot';dot.setAttribute('aria-hidden','true');button.append(dot);pagination.append(button);}}
 pagination.querySelectorAll('button').forEach((button,i)=>button.setAttribute('aria-current',String(i===state.cardIndex)));
 const {x,y}=pointPosition(state.row,state.col);positionMover(x,y);
 const position=positions[state.row*3+state.col];mover.setAttribute('aria-label',position+'. '+p.name+'. Двигайте стрелками');
 $('#grid-targets').querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.row)===state.row&&Number(button.dataset.col)===state.col)));
 tutorialSequence.request(cardReady);
 clearTimeout(announcementTimer);announcementTimer=setTimeout(()=>{$('#announcement').textContent=position+'. '+ids.map(id=>PRODUCTS[id].name).join(', ')+'. '+ids.length+' '+(ids.length===1?'продукт':'продукта')+'.';},180);
}
function choose(row,col){cancelArrival();row=clamp(row);col=clamp(col);dismissTutorial();if(row===state.row&&col===state.col){const point=pointPosition(row,col);positionMover(point.x,point.y);return;}state.row=row;state.col=col;state.cardIndex=0;render();}
for(let row=0;row<3;row++)for(let col=0;col<3;col++){
 const button=document.createElement('button');button.className='grid-point';button.dataset.row=row;button.dataset.col=col;button.style.left=(3+col*86)+'px';button.style.top=(3+row*86)+'px';button.setAttribute('aria-label',positions[row*3+col]);button.setAttribute('aria-pressed','false');button.tabIndex=-1;$('#grid-targets').append(button);
}
function moveFromPointer(e){
 const r=field.getBoundingClientRect(),sx=r.width/178,sy=r.height/178;
 const result=magneticPosition((e.clientX-r.left)/sx-grabOffset.x,(e.clientY-r.top)/sy-grabOffset.y,dragMagnet);
 dragPosition=result;dragMagnet=result.snapped?{row:result.row,col:result.col}:null;
 positionMover(result.x,result.y);
 if(result.snapped)choose(result.row,result.col);
 emphasizeLabels((result.y-3)/86,(result.x-3)/86);
}
function settle(row,col){
 cancelArrival();const revision=movementRevision;
 const from={x:parseFloat(mover.style.left),y:parseFloat(mover.style.top)},to=pointPosition(row,col);
 positionMover(to.x,to.y);
 if(Math.hypot(from.x-to.x,from.y-to.y)<.5||matchMedia('(prefers-reduced-motion: reduce)').matches){choose(row,col);emphasizeLabels();return;}
 const animation=arrivalAnimation=mover.animate([{left:from.x+'px',top:from.y+'px'},{left:to.x+'px',top:to.y+'px'}],{duration:140,easing:'cubic-bezier(.2,.8,.2,1)'});
 animation.finished.then(()=>{if(revision===movementRevision){choose(row,col);emphasizeLabels();}}).catch(()=>{});
}
// Only the artwork moves; a press near the ring edge keeps its grab offset.
document.addEventListener('pointerdown',()=>document.documentElement.classList.remove('keyboard-navigation'),{capture:true});
document.addEventListener('keydown',()=>document.documentElement.classList.add('keyboard-navigation'),{capture:true});
control.addEventListener('pointerdown',e=>{
 if(e.button!==0||dragPointer!==null)return;
 e.preventDefault();dismissTutorial();
 const f=field.getBoundingClientRect(),m=mover.getBoundingClientRect(),sx=f.width/178,sy=f.height/178;
 const current={x:(m.x+m.width/2-f.x)/sx,y:(m.y+m.height/2-f.y)/sy};
 const grabbingMover=!!e.target.closest('#mover');
 grabOffset=grabbingMover?{x:(e.clientX-f.x)/sx-current.x,y:(e.clientY-f.y)/sy-current.y}:{x:0,y:0};
 cancelArrival();positionMover(current.x,current.y);dragMagnet=null;
 dragPointer=e.pointerId;control.setPointerCapture(e.pointerId);field.classList.add('dragging');mover.focus({preventScroll:true});moveFromPointer(e);
});
control.addEventListener('pointermove',e=>{if(e.pointerId===dragPointer)moveFromPointer(e);});
function endDrag(e){
 if(e.pointerId!==dragPointer)return;
 const cancelled=e.type!=='pointerup';
 if(!cancelled)moveFromPointer(e);
 const target=cancelled?{row:state.row,col:state.col}:dragPosition;
 dragPointer=null;dragMagnet=null;dragPosition=null;field.classList.remove('dragging');
 if(control.hasPointerCapture(e.pointerId))control.releasePointerCapture(e.pointerId);
 settle(target.row,target.col);
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])control.addEventListener(event,endDrag);
$('#grid-targets').addEventListener('click',e=>{const b=e.target.closest('[data-row]');if(b)choose(Number(b.dataset.row),Number(b.dataset.col));});
mover.addEventListener('keydown',e=>{let row=state.row,col=state.col;if(e.key==='ArrowUp')row--;else if(e.key==='ArrowDown')row++;else if(e.key==='ArrowLeft')col--;else if(e.key==='ArrowRight')col++;else if(/^[1-9]$/.test(e.key)){const n=Number(e.key)-1;row=Math.floor(n/3);col=n%3;}else if(e.key==='Home'){row=0;col=0;}else if(e.key==='End'){row=2;col=2;}else return;e.preventDefault();choose(row,col);});
$('#product-pagination').addEventListener('click',e=>{const b=e.target.closest('[data-product-page]');if(b){dismissTutorial();state.cardIndex=Number(b.dataset.productPage);render();}});
const preview=$('#product-preview');
let swipe=null;
function canSwipe(){
 return matches().length===2&&productCard.active?.view.dataset.product===matches()[state.cardIndex];
}
preview.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary||swipe||e.target.closest('button')||!canSwipe())return;
 const rect=preview.getBoundingClientRect(),scale=rect.width/preview.offsetWidth;
 const localX=(e.clientX-rect.left)/scale;
 swipe={id:e.pointerId,x:e.clientX,y:e.clientY,scale,active:productCard.active,
  edge:Math.abs(localX-preview.offsetWidth/2)>productCard.active.view.offsetWidth/2&&
       (state.cardIndex===0?localX>preview.offsetWidth/2:localX<preview.offsetWidth/2)};
 preview.setPointerCapture(e.pointerId);
});
preview.addEventListener('pointermove',e=>{
 if(e.pointerId!==swipe?.id||swipe.active!==productCard.active||!canSwipe())return;
 const dx=(e.clientX-swipe.x)/swipe.scale,dy=(e.clientY-swipe.y)/swipe.scale;
 if(!swipe.dragging){
  if(Math.abs(dx)<5||Math.abs(dx)<=Math.abs(dy))return;
  swipe.dragging=true;
  dismissTutorial();
  productCard.element.classList.add('swiping');
 }
 const distance=productCard.entries[1-state.cardIndex].distance;
 productCard.dragProgress=clamp(state.cardIndex-dx/distance,1);
 productCard.position(productCard.dragProgress);
});
function finishSwipe(e){
 if(e.pointerId!==swipe?.id)return;
 const start=swipe;
 swipe=null;
 productCard.stopDrag();
 if(e.type!=='pointerup'||start.active!==productCard.active||!canSwipe())return;
 const dx=(e.clientX-start.x)/start.scale,dy=(e.clientY-start.y)/start.scale;
 let page=state.cardIndex;
 if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy))page=dx<0?1:0;
 else if(start.edge&&!start.dragging&&Math.hypot(dx,dy)<8)page=1-page;
 if(page!==state.cardIndex){
  dismissTutorial();
  state.cardIndex=page;
  render();
 }
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])preview.addEventListener(event,finishSwipe);
function closeSheet(){if($('#sheet-backdrop').hidden)return;$('#sheet-backdrop').hidden=true;$('#app').inert=false;sheetProduct=null;returnFocus?.focus({preventScroll:true});}
function openSheet(id){
 dismissTutorial();returnFocus=document.activeElement;sheetProduct=id||'help';const p=PRODUCTS[id];$('#sheet-title').textContent=p?p.name:'Как работает подбор';const body=$('#sheet-body');body.replaceChildren();
 const paragraph=(text,className)=>{const el=document.createElement('p');el.textContent=text;if(className)el.className=className;body.append(el);};
 if(p){paragraph(p.terms,'terms');paragraph(p.description);paragraph('Это демонстрационный прототип. Оформление продукта здесь не выполняется; проценты и условия показаны по макету.');}
 else{paragraph('Перемещайте ползунок между девятью точками или нажимайте на поле. Сверху появится один или два продукта.');paragraph('Если продуктов два, смахните карточку в сторону, нажмите на край соседнего продукта или на точку под карточкой. Ползунок также работает со стрелками клавиатуры.');const replay=document.createElement('button');replay.textContent='Показать подсказку снова';replay.addEventListener('click',()=>{closeSheet();state.tutorialDismissed=false;render();});body.append(replay);}
 $('#app').inert=true;$('#sheet-backdrop').hidden=false;$('#sheet').scrollTop=0;$('#close-sheet').focus({preventScroll:true});
}
$('#help').addEventListener('click',()=>openSheet());
$('#reset').addEventListener('click',()=>{cancelArrival();state.row=1;state.col=1;state.cardIndex=0;state.tutorialDismissed=false;render();});
$('#dismiss-onboarding').addEventListener('click',dismissTutorial);
for(const id of ['close-sheet','sheet-done'])$('#'+id).addEventListener('click',closeSheet);
$('#sheet-backdrop').addEventListener('click',e=>{if(e.target===e.currentTarget)closeSheet();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#sheet-backdrop').hidden)closeSheet();else dismissTutorial();}if(e.key==='Tab'&&!$('#sheet-backdrop').hidden){const buttons=[...$('#sheet').querySelectorAll('button')];const first=buttons[0],last=buttons[buttons.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
window.pickerSnapshot=()=>({risk:1-state.row/2,access:state.col/2,payout:null,cardIndex:state.cardIndex,scrollTop:0,openDetails:[],tutorialDismissed:state.tutorialDismissed,sheetProduct,sheetScroll:$('#sheet').scrollTop});
window.restorePicker=s=>{if(!s)return;cancelArrival();if(Number.isFinite(s.risk))state.row=clamp(Math.round((1-s.risk)*2));if(Number.isFinite(s.access))state.col=clamp(Math.round(s.access*2));if(Number.isInteger(s.cardIndex))state.cardIndex=s.cardIndex;if('tutorialDismissed'in s)state.tutorialDismissed=!!s.tutorialDismissed;render();if(s.sheetProduct&&(s.sheetProduct==='help'||PRODUCTS[s.sheetProduct])){openSheet(s.sheetProduct);$('#sheet').scrollTop=s.sheetScroll||0;}else closeSheet();};
addEventListener('resize',resize);resize();render();


if('serviceWorker' in navigator&&window.top===window){
 addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{}),{once:true});
}
