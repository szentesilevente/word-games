// node build.js  ->  docs/ (installable PWA, served by GitHub Pages) and five-letters.html (single file)
const fs=require('fs'),crypto=require('crypto'),r=f=>fs.readFileSync(__dirname+'/src/'+f);
const face=(f,u)=>`@font-face{font-family:Gabarito;font-weight:700;src:url(data:font/woff2;base64,${r(f).toString('base64')}) format("woff2");unicode-range:${u}}`;
const esc=t=>t.replace(/\\|`|\$\{/g,'\\$&').replace(/<\//g,'<\\/');
// All words of one language. In German the answers are listed without article and with ss for ß.
const data=(l,d)=>{const t=f=>r(d+f).toString().trimEnd();
 const answers=t('answers.txt').split('\n').map(x=>l==='en'?x:x.replace(/^(?:(?:der|die|das) )?([^:]+)/,(_,w)=>w.replace(/ß/g,'ss').toLowerCase())).join('\n');
 return`${l}:{answers:\`${answers}\`,\nallowed:\`${t('allowed.txt').replace(/\s/g,'')}\`,\ndict:\`${esc(t('dictionary.tsv'))}\`,\nweave:\`${esc(JSON.stringify(JSON.parse(t('weave.json'))))}\`,\nextra:\`${t('weave-words.txt').replace(/\n/g,' ')}\`}`};
const page=r('template.html').toString()
 .replace('/*WEAVECSS*/',()=>r('weave.css').toString())
 .replace('/*WEAVEJS*/',()=>r('weave.js').toString())
 .replace('/*BACKUPJS*/',()=>r('backup.js').toString())
 .replace('/*FONT*/',()=>face('font-latin.woff2','U+0000-00FF,U+2000-206F')+'\n'+face('font-latin-ext.woff2','U+0100-02FF'))
 .replace('/*DATA*/',()=>data('en','')+',\n'+data('de','de/'));
// The installed app links to its own licence and source; the single file carries everything itself.
const html=page.replace('<!--LICENSE-->','<a href="LICENSE.txt">GNU General Public License</a>').replace('<!--SOURCE-->','<a href="source.zip">Download the full source code</a>.');
const single=page.replace(/<link rel="apple-touch-icon".*\n/,'').replace('<!--LICENSE-->','<a href="https://www.gnu.org/licenses/old-licenses/gpl-2.0.html">GNU General Public License</a>').replace('<!--SOURCE-->','This page contains its complete, readable source code and data.</p><details><summary>Read the licence</summary><pre>'+r('../LICENSE.txt').toString().replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</pre></details><p>');
const sw=r('sw.js').toString().replace('BUILD',crypto.createHash('sha1').update(html).digest('hex').slice(0,8));
fs.mkdirSync(__dirname+'/docs',{recursive:true});
fs.writeFileSync(__dirname+'/docs/index.html',html);fs.writeFileSync(__dirname+'/docs/sw.js',sw);
fs.copyFileSync(__dirname+'/src/manifest.webmanifest',__dirname+'/docs/manifest.webmanifest');
fs.writeFileSync(__dirname+'/five-letters.html',single);
fs.copyFileSync(__dirname+'/LICENSE.txt',__dirname+'/docs/LICENSE.txt');
fs.copyFileSync(__dirname+'/THIRD-PARTY.txt',__dirname+'/docs/THIRD-PARTY.txt');
console.log('built',html.length);
