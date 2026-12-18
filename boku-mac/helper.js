#!/usr/bin/env node
// Boku Mac helper: serves the app over HTTPS on your Wi-Fi and runs Mac actions. Needs Node 18+.
const https=require('https'),fs=require('fs'),path=require('path'),os=require('os'),{execFile,execFileSync}=require('child_process');
const D=__dirname,DATA=process.env.BOKU_DATA||D,PORT=7878,CF=path.join(DATA,'config.json'),KEY=path.join(DATA,'key.pem'),CRT=path.join(DATA,'cert.pem');
fs.mkdirSync(DATA,{recursive:true});
const DEF={lat:23.81,lon:90.41,night:[23,6],sfx:true,listen:true,pages:[{name:'Apps',keys:[
{label:'Spotify',type:'app',value:'Spotify'},{label:'Safari',type:'app',value:'Safari'},{label:'Terminal',type:'app',value:'Terminal'},
{label:'Mute',type:'osa',value:'set volume output muted not (output muted of (get volume settings))'},
{label:'Lock',type:'keys',value:'q|control down, command down'},{label:'Screenshot',type:'keys',value:'4|command down, shift down'}]}]};
const load=()=>{try{return{...DEF,...JSON.parse(fs.readFileSync(CF,'utf8'))}}catch{return DEF}};
if(!fs.existsSync(CF))fs.writeFileSync(CF,JSON.stringify(DEF,null,2));
if(!fs.existsSync(KEY)||!fs.existsSync(CRT))execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-keyout',KEY,'-out',CRT,'-days','825','-subj','/CN=boku'],{stdio:'ignore'});
const osa=s=>new Promise(r=>execFile('osascript',['-e',s],(e,o)=>r((o||'').trim())));
const sh=(c,a)=>new Promise(r=>execFile(c,a,()=>r()));
const M={playpause:'playpause',next:'next track',prev:'previous track'};
async function player(){for(const a of['Spotify','Music'])if(await osa(`application "${a}" is running`)==='true')return a}
async function np(){const vol=+await osa('output volume of (get volume settings)'),a=await player();
if(!a)return{title:'Nothing playing',artist:'',state:'stopped',vol};
const state=await osa(`tell application "${a}" to player state as string`),t=await osa(`tell application "${a}" to (name of current track) & "||" & (artist of current track)`),[title,artist]=t.split('||');
return{title:title||'Nothing playing',artist:artist||'',state,vol}}
async function run(p,i){const k=((load().pages[p]||{}).keys||[])[i];if(!k)return;
if(k.type==='app')return sh('open',['-a',k.value]);
if(k.type==='shell')return sh('sh',['-c',k.value]);
if(k.type==='osa')return osa(k.value);
if(k.type==='keys'){const[key,mods='']=k.value.split('|');return osa(`tell application "System Events" to keystroke "${key}"${mods?` using {${mods}}`:''}`)}}
const S={'/':'index.html','/index.html':'index.html','/manifest.json':'manifest.json','/icon.svg':'icon.svg','/settings':'settings.html'},T={'.html':'text/html','.json':'application/json','.svg':'image/svg+xml'};
https.createServer({key:fs.readFileSync(KEY),cert:fs.readFileSync(CRT)},async(q,s)=>{
const u=q.url.split('?')[0];if(!/^(::1|127\.|::ffff:127\.)/.test(q.socket.remoteAddress||''))global.bokuSeen=Date.now();let b='';for await(const c of q)b+=c;
const out=o=>{s.writeHead(200,{'Content-Type':'application/json'});s.end(JSON.stringify(o))};
try{const j=b?JSON.parse(b):{};
if(S[u]){s.writeHead(200,{'Content-Type':T[path.extname(S[u])]});return s.end(fs.readFileSync(path.join(D,S[u])))}
if(u==='/config'){if(q.method==='POST')fs.writeFileSync(CF,JSON.stringify(j,null,2));return out(load())}
if(u==='/np')return out(await np());
if(u==='/vol'){await osa(`set volume output volume ${Math.max(0,Math.min(100,+j.v|0))}`);return out({ok:1})}
if(u==='/media'){const a=await player();if(a&&M[j.k])await osa(`tell application "${a}" to ${M[j.k]}`);return out({ok:1})}
if(u==='/run'){await run(j.p,j.i);return out({ok:1})}
s.writeHead(404);s.end()}catch(e){s.writeHead(500);s.end()}
}).listen(PORT,'0.0.0.0',()=>{
const ip=Object.values(os.networkInterfaces()).flat().find(n=>n.family==='IPv4'&&!n.internal);
console.log(`\nBoku is running.\n  Phone:    https://${ip?ip.address:'YOUR-MAC-IP'}:${PORT}\n  Settings: https://localhost:${PORT}/settings\n`)}).on('error',e=>{global.bokuErr=e.code});
