/* ==== Word Weave: find theme words on a 6x8 board ==== */
const PUZ=JSON.parse(`/*WEAVE*/`),EXTRA=new Set(`/*WEAVEWORDS*/`.split(' ')),W=6,CELLS=48;
S.w=S.w||{mode:'daily',daily:null,free:null,stats:{played:0,streak:0,max:0,last:0,hints:0,clean:0}};
const wNew=(no,i)=>({no,i,clue:PUZ[i].clue,log:[],bonus:[],credit:0,hint:null,last:'',done:false});
const wDaily=n=>((n-1)%PUZ.length+PUZ.length)%PUZ.length;
function wEnsure(){
  const t=today(),ok=g=>g&&PUZ[g.i]?.clue===g.clue&&g.log.every(x=>x==='?'||PUZ[g.i].words.some(w=>w[0]===x));
  if(!ok(S.w.daily)||S.w.daily.no!==t)S.w.daily=wNew(t,wDaily(t));
  if(!ok(S.w.free))S.w.free=wNew(0,wPick([]));
}
function wPick(not){const a=PUZ.map((_,i)=>i).filter(i=>i!==wDaily(today())&&!not.includes(i));return a[Math.floor(Math.random()*a.length)]}
const wG=()=>S.w[S.w.mode],wP=()=>PUZ[wG().i],wFound=()=>wG().log.filter(x=>x!=='?');
const wShort=w=>wP().words.find(x=>x[0]===w)?.[2]; // meaning that fits this theme
const near=(a,b)=>a!==b&&Math.abs(a%W-b%W)<2&&Math.abs((a/W|0)-(b/W|0))<2;
let sel=[],drag=false,moved=false,nowT;

$('w-grid').insertAdjacentHTML('beforeend','<svg viewBox="0 0 6 8" aria-hidden="true"></svg>'+'<button></button>'.repeat(CELLS));
const cellEls=[...$('w-grid').querySelectorAll('button')];
const line=(p,c)=>`<polyline class="${c}" points="${p.map(i=>`${i%W+.5},${(i/W|0)+.5}`).join(' ')}"/>`;
function wPaintGrid(){
  const g=wG(),p=wP(),found=wFound(),cls=Array(CELLS).fill(''),tag=Array(CELLS).fill('');let svg='';
  p.words.forEach(([w,path],k)=>{
    if(found.includes(w)){const c=k?'t':'s';path.forEach(i=>{cls[i]=c;tag[i]=k?', found':', span word'});svg+=line(path,'l'+c)}
    else if(g.hint?.w===w){path.forEach((i,j)=>{cls[i]='h';tag[i]=g.hint.order?`, hint letter ${j+1}`:', hint'});if(g.hint.order)svg+=line(path,'lh')}
  });
  sel.forEach(i=>cls[i]+=' sel');if(sel.length>1)svg+=line(sel,'lsel');
  $('w-grid').firstElementChild.innerHTML=svg;
  cellEls.forEach((b,i)=>{b.textContent=p.grid[i];b.className=cls[i];b.setAttribute('aria-label',`${p.grid[i]}, row ${(i/W|0)+1}, column ${i%W+1}${tag[i]}${sel.includes(i)?', selected':''}`)});
  if(sel.length){clearTimeout(nowT);$('w-now').className='';$('w-now').textContent=sel.map(i=>p.grid[i]).join('')}
  else if(!$('w-now').classList.contains('msg'))$('w-now').textContent='';
}
function wSay(m){clearTimeout(nowT);$('w-now').className='msg';$('w-now').textContent=m;nowT=setTimeout(()=>{$('w-now').className='';$('w-now').textContent=''},2600)}
function wPaint(){
  const g=wG(),p=wP(),n=wFound().length,h=g.log.length-n;
  $('w-clue').textContent='Theme: '+p.clue;wPaintGrid();
  fillStrip($('w-strip'),g.last,'The Hungarian meaning of each word you find appears here',wShort(g.last));
  $('w-count').textContent=g.done?'All words':`${n} of ${p.words.length} words`;
  $('w-hint').hidden=g.done;$('w-hint').className=g.credit>2?'on':'';$('w-hint').querySelector('i').style.width=g.credit/3*100+'%';
  $('w-hint').querySelector('span').textContent=g.credit>2?'Use hint':`Hint ${g.credit}/3`;
  $('w-share').hidden=$('w-next').hidden=$('w-verdict').hidden=!g.done;
  $('w-verdict').textContent=h?`Solved with ${h} hint${h>1?'s':''}`:'Solved without hints';
  $('w-next').textContent=S.w.mode==='free'?'Next puzzle':'Practice';
}
function wSubmit(){
  const g=wG(),p=wP(),w=sel.map(i=>p.grid[i]).join(''),n=sel.length;sel=[];
  const hit=p.words.find(x=>x[0]===w);
  if(n<2){}
  else if(wFound().includes(w)||g.bonus.includes(w)){g.last=w;wSay('Already found')}
  else if(hit){
    g.log.push(w);g.last=w;if(g.hint?.w===w)g.hint=null;
    wSay(hit===p.words[0]?'That is the span word!':'Theme word!');
    if(wFound().length===p.words.length)wFinish(g,p);
  }
  else if(n<4)wSay('Too short');
  else if(EXTRA.has(w)||ALLOWED.has(w)){g.bonus.push(w);g.last=w;const full=g.credit>2;g.credit=Math.min(3,g.credit+1);wSay(g.done?'A word, but not in the theme':full?'Not in the theme. Your hint is ready':g.credit>2?'Hint ready':'Not in the theme, but it counts toward a hint')}
  else wSay('Not in word list');
  save();wPaint();
}
function wFinish(g,p){
  g.done=true;const ws=p.words.map(x=>x[0]).filter(w=>DICT.has(w));
  S.words=[...ws,...S.words.filter(w=>!ws.includes(w))];
  if(g!==S.w.daily)return;
  const t=S.w.stats,h=g.log.filter(x=>x==='?').length;
  t.played++;t.hints+=h;if(!h)t.clean++;t.streak=t.last===g.no-1?t.streak+1:1;t.last=g.no;t.max=Math.max(t.max,t.streak);
}
function wHint(){
  const g=wG();
  if(g.credit<3)return wSay(`Find ${3-g.credit} more word${g.credit<2?'s':''} outside the theme for a hint`);
  if(g.hint?.order)return wSay('Find the marked word first');
  if(g.hint)g.hint.order=true;                       // second hint on the same word shows letter order
  else{const f=wFound(),left=wP().words.filter((x,k)=>!f.includes(x[0]));const pool=left.length>1?left.filter(x=>x!==wP().words[0]):left;g.hint={w:pool[Math.floor(Math.random()*pool.length)][0],order:false}}
  g.credit=0;g.log.push('?');save();wPaint();
}
// Add a cell, step back, or cut the line at a cell that is already in it.
function wAdd(i){
  const at=sel.indexOf(i);
  if(at>=0)sel=sel.slice(0,at+1);else if(!sel.length||near(sel.at(-1),i))sel.push(i);else sel=[i];
}
function wTap(i){if(sel.length>1&&sel.at(-1)===i)return wSubmit();if(sel.length===1&&sel[0]===i)sel=[];else wAdd(i);wPaintGrid()}
function cellAt(e,r){ // r: how close to the centre counts, so diagonal moves don't catch neighbours
  const b=$('w-grid').getBoundingClientRect(),x=(e.clientX-b.left)/b.width*W,y=(e.clientY-b.top)/b.height*8,cx=Math.floor(x),cy=Math.floor(y);
  return cx<0||cy<0||cx>5||cy>7||Math.hypot(x-cx-.5,y-cy-.5)>r?-1:cy*W+cx;
}
let downCell=-1;
$('w-grid').addEventListener('pointerdown',e=>{
  if(e.button)return;const i=cellAt(e,.71);if(i<0)return;e.preventDefault();
  drag=true;moved=false;downCell=i;try{$('w-grid').setPointerCapture(e.pointerId)}catch{}
});
$('w-grid').addEventListener('pointermove',e=>{
  if(!drag)return;const i=cellAt(e,.42);if(i<0||(!moved&&i===downCell))return;
  if(!moved){moved=true;sel=[downCell]}
  if(i===sel.at(-1))return;
  if(i===sel.at(-2))sel.pop();else if(!sel.includes(i)&&near(sel.at(-1),i))sel.push(i);else return;
  wPaintGrid();
});
$('w-grid').addEventListener('pointerup',()=>{if(!drag)return;drag=false;moved?wSubmit():wTap(downCell)});
$('w-grid').addEventListener('pointercancel',()=>{drag=false;sel=[];wPaintGrid()});
cellEls.forEach((b,i)=>b.addEventListener('click',e=>{if(e.detail===0)wTap(i)})); // keyboard and screen readers
$('w-grid').addEventListener('keydown',e=>{
  const i=cellEls.indexOf(document.activeElement),d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-W,ArrowDown:W}[e.key];
  if(e.key==='Escape'){sel=[];wPaintGrid()}
  if(!d||i<0)return;e.preventDefault();if(Math.abs(d)===1&&(i/W|0)!==((i+d)/W|0))return;cellEls[i+d]?.focus();
});
function wWords(){
  const g=wG(),p=wP(),f=wFound(),box=$('w-list');box.replaceChildren();
  const list=(title,ws)=>{if(!ws.length)return;const u=el('ul','',{className:'words'});u.append(...ws.map(w=>{const s=wShort(w)||lookup(w)?.short,li=el('li',''),b=el('button','',{onclick:()=>openWord(w,wShort(w))});b.append(el('b',w),el('span',s||'no Hungarian entry',{lang:s?'hu':'en'}));li.append(b);return li}));box.append(el('h3',title),u)};
  const span=p.words[0][0];
  if(f.includes(span))list('Span word',[span]);list('Theme words',f.filter(w=>w!==span));list('Other words',g.bonus);
  if(!f.length&&!g.bonus.length)box.append(el('p','You have not found any words yet.'));
  $('d-found').showModal();
}
function wStats(){
  const t=S.w.stats,live=t.last>=today()-1?t.streak:0;
  return'<div class="nums">'+[[t.played,'Solved'],[t.clean,'Without hints'],[live,'Current streak'],[t.max,'Best streak']].map(([n,l])=>`<div><b class="num">${n}</b><span>${l}</span></div>`).join('')+`</div><p>${t.played?(t.hints/t.played).toFixed(1):0} hints per puzzle on average.</p><p class="note">Counts daily puzzles only.</p>`;
}
$('w-strip').onclick=()=>openWord(wG().last,wShort(wG().last));
$('w-hint').onclick=wHint;$('w-count').onclick=wWords;
$('w-share').onclick=async()=>{const g=wG(),span=wP().words[0][0],m=g.log.map(x=>x==='?'?'💡':x===span?'🟡':'🔵');let t='';for(let i=0;i<m.length;i+=4)t+='\n'+m.slice(i,i+4).join('');
  wSay(await copy(`Word Weave ${g.no?'No. '+g.no:'practice'}\n“${g.clue}”${t}`)?'Result copied':'Copying is blocked here')};
$('w-next').onclick=()=>{if(S.w.free.done)S.w.free=wNew(0,wPick([S.w.free.i]));setMode('free')};
