const {spawn}=require('node:child_process');
const {mkdirSync,readFileSync,writeFileSync,existsSync}=require('node:fs');
const {resolve}=require('node:path');
const crypto=require('node:crypto');
const root=resolve(__dirname,'..'),children=[];
const stop=()=>{for(const child of children)child.kill('SIGTERM');};process.on('SIGINT',stop);process.on('SIGTERM',stop);
async function ready(url){for(let i=0;i<120;i++){try{if((await fetch(url,{signal:AbortSignal.timeout(1000)})).ok)return;}catch{}await new Promise(r=>setTimeout(r,500));}throw Error('No inició '+url);}
(async()=>{try{
 const dbPath=resolve(root,'.local/mongodb');mkdirSync(dbPath,{recursive:true});
 const {MongoBinary}=require('../backend/node_modules/mongodb-memory-server-core/lib/util/MongoBinary');const binary=await MongoBinary.getPath({version:'8.2.6'});
 const db=spawn(binary,['--dbpath',dbPath,'--port','27019','--bind_ip','127.0.0.1','--logpath',resolve(root,'.local/mongodb.log'),'--logappend'],{stdio:'ignore'});children.push(db);
 await new Promise((ok,fail)=>{const timer=setTimeout(ok,2000);db.once('exit',code=>{clearTimeout(timer);fail(Error('MongoDB no inició; revisa puerto 27019 y .local/mongodb.log'));});});
 const secretPath=resolve(root,'.local/jwt-secret');
 if(!existsSync(secretPath))writeFileSync(secretPath,crypto.randomBytes(32).toString('hex'),{mode:0o600,flag:'wx'});
 const api=spawn(process.execPath,['server.js'],{cwd:resolve(root,'backend'),env:{...process.env,PORT:'5004',MONGODB_URI:'mongodb://127.0.0.1:27019/cochacity_demo_oct07',TEST_MEMORY_DB:'false',SEED_DEMO:'true',PUSH_ENABLED:process.env.PUSH_ENABLED==='true'?'true':'false',JWT_SECRET:readFileSync(secretPath,'utf8')},stdio:'inherit'});children.push(api);await ready('http://127.0.0.1:5004/');
 const web=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','0.0.0.0','--port','5178','--strictPort'],{cwd:resolve(root,'project'),env:{...process.env,VITE_API_URL:'http://127.0.0.1:5004/api'},stdio:'inherit'});children.push(web);await ready('http://127.0.0.1:5178');
 console.log('cochaYa! local listo: http://127.0.0.1:5178 · API 5004 · datos persistentes .local/mongodb');
 }catch(e){console.error(e.message);stop();process.exitCode=1;}})();
