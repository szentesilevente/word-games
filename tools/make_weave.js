// Builds src/weave.json from src/weave.txt: picks theme words that fill 48 letters, lays them out on a
// 6x8 board and lists every other word that can be traced. Usage: node make_weave.js path/to/index.json
// (index.json = the npm package an-array-of-english-words)
// German: node make_weave.js path/to/german-wordlist/words de
const fs=require('fs'),path=require('path'),LANG=process.argv[3]||'',SRC=path.join(__dirname,'..','src',LANG),W=6,H=8,N=48;
let seed=7;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const bare=w=>w.replace(/^(der|die|das) /,'').replace(/ß/g,'ss').toLowerCase(),raw=fs.readFileSync(process.argv[2],'utf8');
const words=[...new Set(LANG?raw.trim().split('\n').map(bare):JSON.parse(raw))].filter(w=>/^[a-zäöü]{4,12}$/.test(w)),known=new Set(words);
const NB=[...Array(N).keys()].map(c=>{const x=c%W,y=c/W|0,o=[];for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if((i||j)&&x+i>=0&&x+i<W&&y+j>=0&&y+j<H)o.push(c+i+j*W);return o});
// Trie of all words
const root={};for(const w of words){let n=root;for(const c of w)n=n[c]||(n[c]={});n.$=w}
function findable(g){const out=new Set(),used=Array(N).fill(false);const go=(c,n)=>{n=n[g[c]];if(!n)return;if(n.$)out.add(n.$);used[c]=true;for(const d of NB[c])if(!used[d])go(d,n);used[c]=false};for(let c=0;c<N;c++)go(c,root);return out}
function cellSets(g,w){const sets=new Set(),p=[];const go=(c,i)=>{if(g[c]!==w[i]||p.includes(c))return;p.push(c);if(i===w.length-1)sets.add([...p].sort((a,b)=>a-b).join());else for(const d of NB[c])go(d,i+1);p.pop()};for(let c=0;c<N;c++)go(c,0);return sets.size}
const crosses=(a,b,edges)=>{const dx=b%W-a%W,dy=(b/W|0)-(a/W|0);if(!dx||!dy)return false;const p=a+dx,q=a+dy*W;return edges.has(p*N+q)||edges.has(q*N+p)};
function walk(start,len,free,edges,ok){ // random non-crossing path, tight corners first
  const p=[start],add=[];let budget=300;
  const go=()=>{if(p.length===len)return ok(p);if(--budget<0)return false;const c=p.at(-1);
    const next=NB[c].filter(d=>free[d]&&!p.includes(d)&&!crosses(c,d,edges)).map(d=>[NB[d].filter(e=>free[e]&&!p.includes(e)).length+rnd()*2.5,d]).sort((a,b)=>a[0]-b[0]);
    for(const[,d]of next){p.push(d);edges.add(c*N+d);if(go())return true;p.pop();edges.delete(c*N+d)}return false};
  return go()?p:null}
function sums(lens){let s=new Set([0]);for(const l of lens)for(const v of[...s])s.add(v+l);return s}
function regionsFit(free,lens){const ok=sums(lens),seen=new Set();for(let c=0;c<N;c++)if(free[c]&&!seen.has(c)){const q=[c];seen.add(c);for(const x of q)for(const d of NB[x])if(free[d]&&!seen.has(d)){seen.add(d);q.push(d)}if(!ok.has(q.length))return false}return true}
function layout(span,list){
  let free,edges,placed,p;const lens=list.map(w=>w.length);
  // Try spangram paths until the areas left on each side can be filled exactly.
  for(let t=0;t<80;t++){free=Array(N).fill(true);edges=new Set();placed=[];
  const lr=span.length<H||rnd()<.5,starts=[...Array(N).keys()].filter(c=>lr?c%W===0:c<W);
  p=walk(shuffle(starts)[0],span.length,free,edges,q=>lr?q.some(c=>c%W===W-1):q.some(c=>c>=N-W));
  if(!p)continue;p.forEach(c=>free[c]=false);if(regionsFit(free,lens))break;p=null}
  if(!p)return null;placed.push([span,null,p]);
  let budget=250;
  const fill=left=>{if(!left.length)return true;if(--budget<0||!regionsFit(free,left.map(w=>w.length)))return false;
    let best=-1,bn=99;for(let c=0;c<N;c++)if(free[c]){const n=NB[c].filter(d=>free[d]).length+rnd()*.5;if(n<bn){bn=n;best=c}}
    for(const w of shuffle(left))for(let t=0;t<2;t++){const before=new Set(edges);const q=walk(best,w.length,free,edges,()=>true);if(!q)continue;
      q.forEach(c=>free[c]=false);placed.push([w,null,rnd()<.5?q:[...q].reverse()]);if(fill(left.filter(x=>x!==w)))return true;placed.pop();q.forEach(c=>free[c]=true);edges.clear();before.forEach(e=>edges.add(e))}
    return false};
  if(!fill(list))return null;const g=Array(N);for(const[w,,q]of placed)q.forEach((c,i)=>g[c]=w[i]);return{g,placed}}
function choose(span,pool){for(let t=0;t<4000;t++){let left=N-span.length;const out=[];for(const w of shuffle(pool)){if(w.length<=left){out.push(w);left-=w.length}if(!left)break}if(!left&&out.length>=5&&out.length<=8)return out}return null}
function make(line,index){
  seed=1000+index*7919;
  const[clue,s,list]=line.split('|'),mean=Object.fromEntries((s+';'+list).split(';').map(x=>x.split('=')).map(([w,m])=>[bare(w),m])),pool=list.split(';').map(x=>bare(x.split('=')[0])).filter(w=>w.length>3),span=bare(s.split('=')[0]);
  for(const w of pool)if(!known.has(w))console.log('unknown word',w);
  // Keep the layout where the fewest theme words can also be traced over other, equal letters.
  // The game accepts such a trace and marks the right cells.
  let done=null,best=99;
  for(let t=0;t<1500&&best;t++){const ws=choose(span,pool);if(!ws){console.log('NO FIT',clue);break}
    const l=layout(span,ws);if(!l)continue;const g=l.g.join('');
    const amb=l.placed.filter(([w])=>cellSets(l.g,w)!==1).length;
    if(amb<best){best=amb;const theme=l.placed.map(x=>x[0]);done={clue,grid:g,words:l.placed.map(([w,,p])=>[w,p,mean[w]]),theme,amb}}}
  if(done){const theme=done.theme;delete done.theme;done.bonus=[...findable(done.grid)].filter(w=>!theme.includes(w)).sort()}
  if(!done)console.log('FAILED',clue);return done}
const {Worker,isMainThread,parentPort,workerData}=require('worker_threads');
const lines=fs.readFileSync(path.join(SRC,'weave.txt'),'utf8').trim().split('\n');
if(!isMainThread){parentPort.on('message',i=>parentPort.postMessage([i,make(lines[i],i)]))}
else{const all=[];let next=0,open=0;
  for(let k=0;k<Math.min(8,require('os').cpus().length);k++){const w=new Worker(__filename,{argv:process.argv.slice(2)});open++;
    const give=()=>{if(next<lines.length)w.postMessage(next++);else{w.terminate();if(!--open)finish(all.filter(Boolean))}};
    w.on('message',([i,r])=>{all[i]=r;give()});give()}}
function finish(res){console.log('ambiguous words per puzzle',res.map(r=>r.amb).join(''));
const b=res.map(r=>r.bonus.length),five=new Set(fs.readFileSync(path.join(SRC,'allowed.txt'),'utf8').split('\n'));
// Any word traceable on some board goes into one shared list; five-letter words are in allowed.txt already.
const extra=[...new Set(res.flatMap(r=>r.bonus.concat(r.words.map(w=>w[0]).filter(w=>known.has(w)))))].filter(w=>!five.has(w)).sort();
fs.writeFileSync(path.join(SRC,'weave-words.txt'),extra.join('\n')+'\n');res.forEach(r=>{delete r.amb;delete r.bonus});
fs.writeFileSync(path.join(SRC,'weave.json'),'[\n'+res.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');
console.log('puzzles',res.length,'bonus min/avg/max',Math.min(...b),Math.round(b.reduce((a,c)=>a+c,0)/b.length),Math.max(...b),'extra words',extra.length);}
