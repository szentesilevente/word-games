/* ---- Backup: move progress to another device with a text code, no server ---- */
const num=(v,max=1e6)=>Number.isFinite(+v)?Math.min(max,Math.max(0,Math.floor(+v))):0;
const wordsOnly=(a,re=/^[a-zäöü]{2,16}$/)=>Array.isArray(a)?a.filter(w=>typeof w==='string'&&re.test(w)):[];
function makeCode(){
  const bytes=new TextEncoder().encode(JSON.stringify({day:today(),s:S}));let b='';bytes.forEach(x=>b+=String.fromCharCode(x));
  b=btoa(b).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  return`WG1.${checksum(b)}.${b}`;
}
function checksum(t){let h=0;for(const c of t)h=Math.imul(h,31)+c.charCodeAt(0)|0;return(h>>>0).toString(36)}
// Reads a code and rebuilds the state field by field, so a damaged or edited code can't put anything odd into the page.
function readCode(text){
  const m=String(text).replace(/\s+/g,'').match(/WG1\.([a-z0-9]+)\.([\w-]+)/);
  if(!m||checksum(m[2])!==m[1])return null;
  try{
    const raw=atob(m[2].replace(/-/g,'+').replace(/_/g,'/')),d=JSON.parse(new TextDecoder().decode(Uint8Array.from(raw,c=>c.charCodeAt(0)))),s=d.s;
    const mode=x=>x==='free'?'free':'daily',lang=LANGS[s.lang]?s.lang:'en',other={};
    const read=(p,l)=>{ // progress in one language, checked against that language's words
      const D=pack(l),t=p.stats||{},w=p.w||{},wt=w.stats||{};
      const five=g=>g&&D.MEAN.has(g.answer)?{answer:g.answer,no:num(g.no),rows:wordsOnly(g.rows,/^[a-zäöü]{5}$/).slice(0,6),cur:/^[a-zäöü]{0,5}$/.test(g.cur)?g.cur:'',done:!!g.done,won:!!g.won,hard:!!g.hard}:null;
      const weave=g=>{
        const q=g&&D.PUZ[g.i];if(!q||q.clue!==g.clue)return null;const h=g.hint&&q.words.find(x=>x[0]===g.hint.w);
        return{no:num(g.no),i:num(g.i),clue:q.clue,log:(Array.isArray(g.log)?g.log:[]).filter(x=>x==='?'||q.words.some(y=>y[0]===x)),bonus:wordsOnly(g.bonus),credit:num(g.credit,3),hint:h?{w:h[0],order:!!g.hint.order}:null,last:wordsOnly([g.last])[0]||'',done:!!g.done}};
      return{mode:mode(p.mode),daily:five(p.daily),free:five(p.free),words:[...new Set(wordsOnly(p.words))].filter(x=>D.DICT.has(x)),
        stats:{played:num(t.played),won:num(t.won),streak:num(t.streak),max:num(t.max),lastWin:num(t.lastWin),dist:[0,1,2,3,4,5].map(i=>num(t.dist?.[i]))},
        w:{mode:mode(w.mode),daily:weave(w.daily),free:weave(w.free),stats:{played:num(wt.played),streak:num(wt.streak),max:num(wt.max),last:num(wt.last),hints:num(wt.hints),clean:num(wt.clean)}}}};
    for(const l in LANGS)if(l!==lang&&s.other?.[l])other[l]=read(s.other[l],l);
    return{day:num(d.day),state:{game:s.game==='weave'?'weave':'five',lang,hard:!!s.hard,contrast:!!s.contrast,...read(s,lang),other}};
  }catch{return null}
}
let pending=null;
const say=m=>{$('bk-msg').textContent=m};
function resetBackup(){pending=null;$('bk-code').value='';$('bk-ok').hidden=true;say('')}
$('bk-copy').onclick=async()=>{
  const c=makeCode();pending=null;$('bk-ok').hidden=true;
  if(await copy(c)){$('bk-code').value='';say('Code copied. Send it to your other device and paste it there.')}
  else{$('bk-code').value=c;$('bk-code').select();say('Copy the code from the box above.')}
};
$('bk-code').oninput=()=>{pending=null;$('bk-ok').hidden=true;say('')};
$('bk-check').onclick=()=>{
  $('bk-ok').hidden=true;pending=null;
  if(!$('bk-code').value.trim())return say('Paste a backup code first.');
  const r=readCode($('bk-code').value);
  if(!r)return say('This code is not complete or not valid. Copy the whole code and try again.');
  pending=r.state;const all=x=>[x,...Object.values(x.other)],n=x=>all(x).reduce((a,p)=>a+p.stats.played+p.w.stats.played,0),ws=x=>all(x).reduce((a,p)=>a+p.words.length,0),ago=today()-r.day;
  say(`This backup is from ${ago<=0?'today':ago===1?'yesterday':ago+' days ago'}: ${n(r.state)} daily games, ${ws(r.state)} words. This device has ${n(S)} daily games, ${ws(S)} words, and they will be replaced.`);
  $('bk-ok').hidden=false;
};
$('bk-ok').onclick=()=>{
  if(!pending||busy)return;S=pending;useLang(S.lang);drawKeys();sel=[];ensure();wEnsure();save();paint();resetBackup();
  $('s-hard').checked=S.hard;$('s-contrast').checked=S.contrast;say('Progress restored.');
};
