import http from 'node:http';
import { randomUUID, randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, dirname, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openDatabase } from './db.mjs';
import { seed } from './seed.mjs';
import { runJudge, judgeConfigured } from './judge.mjs';
const scryptAsync=promisify(scrypt);
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const DAY=86400000,COOKIE='codearena_session';
const hashToken=t=>createHash('sha256').update(t).digest('hex');
const err=(status,message)=>Object.assign(new Error(message),{status});
const publicUser=u=>({id:u.id,name:u.name,handle:u.handle,email:u.email,role:u.role});
const clean=(v,max=100)=>typeof v==='string'&&v.trim().length<=max?v.trim(): '';
const tokenValue=req=>req.headers.cookie?.split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);
const cookie=(token,maxAge)=>COOKIE+'='+token+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+maxAge+(process.env.SESSION_COOKIE_SECURE==='true'?'; Secure':'');
async function hashPassword(password){const salt=randomBytes(16).toString('hex');const hash=await scryptAsync(password,salt,64);return salt+':'+hash.toString('hex')}
async function verifyPassword(password,stored){try{const [salt,h]=stored.split(':');const expected=Buffer.from(h,'hex');const got=await scryptAsync(password,salt,64);return expected.length===got.length&&timingSafeEqual(expected,got)}catch{return false}}
function securityHeaders(){return {'X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"}}
function json(res,status,data,headers={}){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...securityHeaders(),...headers});res.end(JSON.stringify(data))}
async function body(req){if(!req.headers['content-type']?.includes('application/json'))throw err(415,'Use application/json');let size=0;const chunks=[];for await(const chunk of req){size+=chunk.length;if(size>65536)throw err(413,'Request too large');chunks.push(chunk)}try{const b=JSON.parse(Buffer.concat(chunks).toString());if(!b||typeof b!=='object'||Array.isArray(b))throw 0;return b}catch{throw err(400,'Invalid JSON body')}}
function safeOrigin(req){const origin=req.headers.origin;if(!origin)return;try{if(new URL(origin).host===req.headers.host&&['http:','https:'].includes(new URL(origin).protocol))return}catch{}throw err(403,'Cross-site requests are not allowed')}
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.ttf':'font/ttf','.txt':'text/plain; charset=utf-8','.ico':'image/x-icon','.webp':'image/webp'};
async function staticFile(req,res,pathname){if(!['GET','HEAD'].includes(req.method))throw err(405,'Method not allowed');let path;try{path=decodeURIComponent(pathname)}catch{throw err(400,'Invalid path')}if(path==='/')path='/index.html';const dir=resolve(root,'frontend'),file=resolve(dir,'.'+path);if(!file.startsWith(dir+sep)||!mime[extname(file)])throw err(404,'Not found');try{if(!(await stat(file)).isFile())throw 0;const bytes=await readFile(file);res.writeHead(200,{'Content-Type':mime[extname(file)],'Content-Length':bytes.length,'Cache-Control':path==='/index.html'?'no-cache':'public, max-age=3600',...securityHeaders()});res.end(req.method==='HEAD'?undefined:bytes)}catch{throw err(404,'Not found')}}
function limitStore(){const map=new Map();return (key,limit,window)=>{const now=Date.now();if(map.size>10000)for(const [k,v]of map)if(v.until<now)map.delete(k);let v=map.get(key);if(!v||v.until<=now){v={count:0,until:now+window};map.set(key,v)}if(++v.count>limit)throw err(429,'Too many requests; try again shortly.');}}
const toNum=v=>Number(v)||0;
// Old versions seeded placeholder questions with arbitrary answers. Keep their records
// for existing users, but do not offer them as playable challenges.
const isPlaceholder=id=>/^(py|c|cpp)-generated-\d+$/.test(id);
function utcDay(ms){return new Date(Number(ms)).toISOString().slice(0,10)}
function streak(days){let n=0,now=Date.now(),base=days.has(utcDay(now))?now:now-DAY;while(days.has(utcDay(base-n*DAY)))n++;return n}
function tier(xp){return xp>=10000?'Code Legend':xp>=5000?'Diamond':xp>=3000?'Platinum':xp>=1500?'Gold':xp>=500?'Silver':'Bronze'}
async function rank(db,lang='all',period='all'){
  if(!['all','python','c','cpp','javascript','java'].includes(lang)||!['all','week'].includes(period))throw err(400,'Invalid leaderboard filter');
  let conditions=[],args=[];
  if(lang!=='all'){conditions.push('s.language=?');args.push(lang)}
  if(period==='week'){conditions.push('s.solved_at>=?');args.push(Date.now()-7*DAY)}
  const extra=conditions.length?' AND '+conditions.join(' AND '):'';
  const rows=await db.all('SELECT u.id,u.handle,u.name,COUNT(s.question_id) AS solved,COALESCE(SUM(s.xp),0) AS xp,MAX(s.solved_at) AS achieved FROM users u LEFT JOIN solves s ON s.user_id=u.id'+extra+' GROUP BY u.id,u.handle,u.name HAVING COUNT(s.question_id)>0 ORDER BY COUNT(s.question_id) DESC,COALESCE(SUM(s.xp),0) DESC,COALESCE(MAX(s.solved_at),9223372036854775807) ASC,u.handle ASC LIMIT 200',args);
  return rows.map((p,i)=>({id:p.id,handle:p.handle,name:p.name,solved:toNum(p.solved),xp:toNum(p.xp),rank:i+1}));
}
async function safeQuestions(db){const rows=await db.all('SELECT id,language,title,difficulty,topic,description,input_format,output_format,starter,hint,quiz_question,quiz_options,xp FROM questions ORDER BY created_at,id');const cases=await db.all('SELECT question_id,input,expected FROM test_cases WHERE hidden=0 ORDER BY id');const examples=new Map();for(const {question_id,input,expected} of cases){if(!examples.has(question_id))examples.set(question_id,[]);examples.get(question_id).push({input,expected})}return rows.filter(q=>!isPlaceholder(q.id)).map(q=>({...q,quiz_options:JSON.parse(q.quiz_options),examples:examples.get(q.id)||[]}))}
async function getStats(db,user){
  const solves=await db.all('SELECT question_id,language,xp,solved_at FROM solves WHERE user_id=?',[user.id]);
  const quizzes=await db.all('SELECT a.question_id,a.xp,a.answered_at,q.language FROM quiz_attempts a JOIN questions q ON q.id=a.question_id WHERE a.user_id=?',[user.id]);
  const drafts=await db.all('SELECT question_id,source,updated_at FROM drafts WHERE user_id=?',[user.id]);
  const submissions=await db.all('SELECT id,question_id,language,status,passed,total,created_at FROM submissions WHERE user_id=? ORDER BY created_at DESC LIMIT 12',[user.id]);
  const activity=[...solves.map(s=>s.solved_at),...quizzes.map(s=>s.answered_at)];const today=utcDay(Date.now());
  const xp=solves.reduce((a,b)=>a+toNum(b.xp),0),practiceXP=quizzes.reduce((a,b)=>a+toNum(b.xp),0);
  const days=Array.from({length:14},(_,i)=>{const d=new Date(Date.now()-(13-i)*DAY);return {date:utcDay(+d),label:d.toLocaleDateString('en-US',{weekday:'short',timeZone:'UTC'}),count:activity.filter(x=>utcDay(x)===utcDay(+d)).length}});
  const todayQuizzes=quizzes.filter(q=>utcDay(q.answered_at)===today);
  return {xp,practiceXP,totalXP:xp+practiceXP,level:1+Math.floor((xp+practiceXP)/250),tier:tier(xp+practiceXP),solved:solves.length,streak:streak(new Set(activity.map(utcDay))),
    solvedIds:solves.map(s=>s.question_id),quizIds:quizzes.map(q=>q.question_id),drafts:Object.fromEntries(drafts.map(d=>[d.question_id,d.source])),
    languageSolves:Object.fromEntries(['python','c','cpp','javascript','java'].map(l=>[l,solves.filter(s=>s.language===l).length])),
    missions:{checks:Math.min(3,todayQuizzes.length),draft:Math.min(1,drafts.filter(d=>utcDay(d.updated_at)===today).length),languages:Math.min(2,new Set(todayQuizzes.map(q=>q.language)).size)},
    practiceLanguages:new Set(quizzes.map(q=>q.language)).size,activity:days,submissions};
}
async function roomInfo(db,room,user){let b=room;if(b.status==='active'&&Number(b.ends_at)<=Date.now()){await db.run("UPDATE battles SET status='expired' WHERE id=? AND status='active' AND winner_id IS NULL",[b.id]);b=await db.get('SELECT * FROM battles WHERE id=?',[b.id])}if(b.host_id!==user.id&&b.guest_id!==user.id)throw err(403,'Not a battle member');const players=await db.all('SELECT id,handle FROM users WHERE id=? OR id=?',[b.host_id,b.guest_id]);return {...b,players,serverTime:Date.now()}}
export async function createApp({db:provided,judge=runJudge,judgeReady=judgeConfigured()}={}){
 const db=provided||await openDatabase();await seed(db);const limit=limitStore(),inFlight=new Set();
 async function current(req){const token=tokenValue(req);if(!token||!/^\w{64}$/.test(token))return null;return await db.get('SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?',[hashToken(token),Date.now()])}
 async function session(res,u){const t=randomBytes(32).toString('hex');await db.run('DELETE FROM sessions WHERE expires_at<=?',[Date.now()]);await db.run('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)',[hashToken(t),u.id,Date.now()+7*DAY]);json(res,200,{user:publicUser(u)},{'Set-Cookie':cookie(t,7*86400)})}
 const server=http.createServer(async(req,res)=>{try{
  const url=new URL(req.url,'http://localhost'),path=url.pathname,method=req.method;
  if(!path.startsWith('/api/'))return await staticFile(req,res,path);
  if(!['GET','POST','PUT','DELETE'].includes(method))throw err(405,'Method not allowed');
  if(method!=='GET')safeOrigin(req);
  const ip=req.socket.remoteAddress||'local';limit('ip:'+ip,250,60000);
  if(path==='/api/health'&&method==='GET')return json(res,200,{ok:true,database:db.kind,judgeConfigured:judgeReady});
  if(path==='/api/auth/register'&&method==='POST'){
    limit('auth:'+ip,12,10*60000);const b=await body(req);
    const name=clean(b.name,40),handle=clean(b.handle,24).toLowerCase(),email=clean(b.email,254).toLowerCase(),password=b.password;
    if(!name||!/^[a-z0-9_]{3,24}$/.test(handle)||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||typeof password!=='string'||password.length<8||password.length>128)throw err(400,'Use a name, valid email, 3–24 character handle (letters, numbers, underscore), and 8–128 character password.');
    const ex=await db.get('SELECT id FROM users WHERE email=? OR handle=?',[email,handle]);if(ex)throw err(409,'Email or handle is already registered.');
    const role=process.env.ADMIN_EMAIL?.toLowerCase()===email&&process.env.ADMIN_SETUP_KEY&&b.adminKey===process.env.ADMIN_SETUP_KEY?'admin':'player';
    const u={id:randomUUID(),name,handle,email,role};const pw=await hashPassword(password);
    try{await db.run('INSERT INTO users(id,name,handle,email,password_hash,role,created_at) VALUES(?,?,?,?,?,?,?)',[u.id,name,handle,email,pw,role,Date.now()])}catch(e){if(/unique|duplicate/i.test(e.message))throw err(409,'Email or handle is already registered.');throw e}
    return await session(res,u);
  }
  if(path==='/api/auth/login'&&method==='POST'){
    limit('auth:'+ip,12,10*60000);const b=await body(req),email=clean(b.email,254).toLowerCase(),password=b.password;
    if(typeof password!=='string'||password.length>128)throw err(400,'Invalid credentials.');
    const u=await db.get('SELECT * FROM users WHERE email=?',[email]);
    const valid=await verifyPassword(password,u?.password_hash||'00000000000000000000000000000000:'+('0'.repeat(128)));
    if(!u||!valid)throw err(401,'Invalid email or password.');return await session(res,u);
  }
  if(path==='/api/auth/logout'&&method==='POST'){const t=tokenValue(req);if(t)await db.run('DELETE FROM sessions WHERE token_hash=?',[hashToken(t)]);return json(res,200,{ok:true},{'Set-Cookie':cookie('',0)})}
  const user=await current(req);
  if(path==='/api/auth/me'&&method==='GET')return json(res,200,{user:user?publicUser(user):null});
  if(!user)throw err(401,'Sign in to continue.');
  if(method!=='GET')limit('user:'+user.id,100,60000);
  if(path==='/api/bootstrap'&&method==='GET'){
    const [questions,languages,stats,global,python,c,cpp,javascript,java]=await Promise.all([safeQuestions(db),db.all('SELECT slug,label FROM languages ORDER BY slug'),getStats(db,user),rank(db),rank(db,'python'),rank(db,'c'),rank(db,'cpp'),rank(db,'javascript'),rank(db,'java')]);
    return json(res,200,{user:publicUser(user),questions,languages,stats,rankings:{all:global,python,c,cpp,javascript,java},judgeConfigured:judgeReady,database:db.kind});
  }
  if(path==='/api/leaderboard'&&method==='GET')return json(res,200,{players:await rank(db,url.searchParams.get('language')||'all',url.searchParams.get('period')||'all')});
  if(path==='/api/profile'&&method==='PUT'){const b=await body(req),name=clean(b.name,40),handle=clean(b.handle,24).toLowerCase();if(!name||!/^[a-z0-9_]{3,24}$/.test(handle))throw err(400,'Invalid name or handle.');const exists=await db.get('SELECT id FROM users WHERE handle=? AND id<>?',[handle,user.id]);if(exists)throw err(409,'Handle already taken.');try{await db.run('UPDATE users SET name=?,handle=? WHERE id=?',[name,handle,user.id])}catch(e){if(/unique|duplicate/i.test(e.message))throw err(409,'Handle already taken.');throw e}return json(res,200,{ok:true})}
  if(path==='/api/drafts'&&method==='PUT'){const b=await body(req),q=await db.get('SELECT id FROM questions WHERE id=?',[String(b.questionId||'')]);if(!q||isPlaceholder(q.id)||typeof b.source!=='string'||b.source.length>30000)throw err(400,'Invalid question or draft.');await db.run('INSERT INTO drafts(user_id,question_id,source,updated_at) VALUES(?,?,?,?) ON CONFLICT(user_id,question_id) DO UPDATE SET source=excluded.source,updated_at=excluded.updated_at',[user.id,q.id,b.source,Date.now()]);return json(res,200,{ok:true})}
  if(path==='/api/quiz'&&method==='POST'){
    const b=await body(req),q=await db.get('SELECT id,quiz_answer FROM questions WHERE id=?',[String(b.questionId||'')]);if(!q||isPlaceholder(q.id)||typeof b.answer!=='string')throw err(400,'Invalid practice check.');
    if(q.quiz_answer!==b.answer)return json(res,200,{correct:false,awarded:0});
    const result=await db.run('INSERT INTO quiz_attempts(user_id,question_id,xp,answered_at) VALUES(?,?,20,?) ON CONFLICT(user_id,question_id) DO NOTHING',[user.id,q.id,Date.now()]);
    return json(res,200,{correct:true,awarded:result.changes?20:0});
  }
  if(path==='/api/run'&&method==='POST'){
    if(!judgeReady)throw err(503,'Secure Judge0 is not configured. See .env.example and README.');
    limit('submit:'+user.id,8,60000);if(inFlight.has(user.id))throw err(409,'A submission is already running.');
    const b=await body(req),q=await db.get('SELECT id,language FROM questions WHERE id=?',[String(b.questionId||'')]);
    if(!q||isPlaceholder(q.id)||typeof b.source!=='string'||!b.source.trim()||b.source.length>30000)throw err(400,'Invalid problem or source (max 30,000 characters).');
    const tests=await db.all('SELECT input,expected FROM test_cases WHERE question_id=? AND hidden=0 ORDER BY id',[q.id]);
    if(!tests.length)throw err(409,'No public examples for this question.');
    inFlight.add(user.id);
    try{let result;try{result=await judge({source:b.source,language:q.language,tests,showOutput:true})}catch{throw err(503,'The execution service is unavailable. Try again later.')}return json(res,200,result)}finally{inFlight.delete(user.id)}
  }
  if(path==='/api/submissions'&&method==='POST'){
    if(!judgeReady)throw err(503,'Secure Judge0 is not configured. See .env.example and README.');
    limit('submit:'+user.id,8,60000);if(inFlight.has(user.id))throw err(409,'A submission is already running.');
    const b=await body(req),q=await db.get('SELECT id,language,xp FROM questions WHERE id=?',[String(b.questionId||'')]);if(!q||isPlaceholder(q.id)||typeof b.source!=='string'||!b.source.trim()||b.source.length>30000)throw err(400,'Invalid problem or source (max 30,000 characters).');
    let battle=null;
    if(b.battleId){battle=await db.get('SELECT * FROM battles WHERE id=?',[String(b.battleId)]);if(!battle||battle.question_id!==q.id||![battle.host_id,battle.guest_id].includes(user.id)||battle.status!=='active'||Number(battle.ends_at)<=Date.now())throw err(409,'Battle is not active for this question.')}
    const tests=await db.all('SELECT input,expected,hidden FROM test_cases WHERE question_id=? ORDER BY id',[q.id]);if(!tests.length)throw err(409,'No tests for this question.');
    const id=randomUUID();inFlight.add(user.id);
    try{
      await db.run('INSERT INTO submissions(id,user_id,question_id,language,battle_id,source,status,total,created_at) VALUES(?,?,?,?,?,?,?, ?,?)',[id,user.id,q.id,q.language,battle?.id||null,b.source,'Pending',tests.length,Date.now()]);
      let r;try{r=await judge({source:b.source,language:q.language,tests})}catch{r={status:'Judge Unavailable',passed:0,total:tests.length,elapsedMs:null,memoryKb:null,details:'The execution service could not complete the request. Try again later.'}}
      await db.run('UPDATE submissions SET status=?,passed=?,total=?,elapsed_ms=?,memory_kb=?,details=? WHERE id=?',[r.status,r.passed,r.total,r.elapsedMs??null,r.memoryKb??null,r.details||'',id]);
      let award=0;
      if(r.status==='Accepted'&&r.passed===tests.length&&r.total===tests.length){
        const result=await db.run('INSERT INTO solves(user_id,question_id,language,submission_id,xp,solved_at) VALUES(?,?,?,?,?,?) ON CONFLICT(user_id,question_id,language) DO NOTHING',[user.id,q.id,q.language,id,q.xp,Date.now()]);
        award=result.changes?q.xp:0;
        if(battle)await db.run("UPDATE battles SET status='finished',winner_id=? WHERE id=? AND status='active' AND winner_id IS NULL AND ends_at>=?",[user.id,battle.id,Date.now()]);
      }
      return json(res,200,{id,...r,awarded:award});
    }finally{inFlight.delete(user.id)}
  }
  if(path==='/api/battles'&&method==='POST'){
    const b=await body(req),q=await db.get('SELECT id FROM questions WHERE id=?',[String(b.questionId||'')]);if(!q||isPlaceholder(q.id))throw err(400,'Choose a valid challenge.');
    const id=randomUUID(),code=randomBytes(4).toString('hex').toUpperCase();
    await db.run("INSERT INTO battles(id,code,question_id,host_id,status,created_at) VALUES(?,?,?,?,'waiting',?)",[id,code,q.id,user.id,Date.now()]);
    return json(res,200,{room:await roomInfo(db,await db.get('SELECT * FROM battles WHERE id=?',[id]),user)});
  }
  if(path==='/api/battles/join'&&method==='POST'){
    const b=await body(req),code=clean(b.code,8).toUpperCase(),room=await db.get('SELECT * FROM battles WHERE code=?',[code]);if(!room)throw err(404,'Room not found.');
    if(room.host_id===user.id||room.guest_id===user.id)return json(res,200,{room:await roomInfo(db,room,user)});
    const now=Date.now(),result=await db.run("UPDATE battles SET guest_id=?,status='active',started_at=?,ends_at=? WHERE id=? AND status='waiting' AND guest_id IS NULL",[user.id,now,now+10*60000,room.id]);if(!result.changes)throw err(409,'Room is full or closed.');
    return json(res,200,{room:await roomInfo(db,await db.get('SELECT * FROM battles WHERE id=?',[room.id]),user)});
  }
  if(path==='/api/battles/current'&&method==='GET'){
    const room=await db.get("SELECT * FROM battles WHERE (host_id=? OR guest_id=?) AND status IN ('waiting','active') ORDER BY created_at DESC LIMIT 1",[user.id,user.id]);
    return json(res,200,{room:room?await roomInfo(db,room,user):null});
  }
  if(/^\/api\/battles\/[\w-]+$/.test(path)&&method==='GET'){
    const room=await db.get('SELECT * FROM battles WHERE id=?',[path.split('/').pop()]);if(!room)throw err(404,'Room not found.');return json(res,200,{room:await roomInfo(db,room,user)});
  }
  if(path==='/api/admin/questions'&&method==='POST'){
    if(user.role!=='admin')throw err(403,'Administrator required.');const b=await body(req),lang=clean(b.language,10),title=clean(b.title,100),difficulty=clean(b.difficulty,10),topic=clean(b.topic,80),description=clean(b.description,3000),input=clean(b.input_format,500),output=clean(b.output_format,500),starter=clean(b.starter,10000),hint=clean(b.hint,500),quiz=clean(b.quiz_question,500),options=b.quiz_options,answer=b.quiz_answer,tests=b.tests;
    if(!['python','c','cpp','javascript','java'].includes(lang)||!['Easy','Medium','Hard'].includes(difficulty)||![title,topic,description,input,output,hint,quiz].every(Boolean)||!Array.isArray(options)||options.length!==4||options.some(x=>typeof x!=='string'||!x.trim()||x.length>300)||new Set(options).size!==4||!options.includes(answer)||!Array.isArray(tests)||tests.length<2||tests.length>5||tests.some(t=>!t||typeof t.input!=='string'||typeof t.expected!=='string'||t.input.length>2000||t.expected.length>2000))throw err(400,'Provide required problem, quiz and 2–5 tests.');
    const id=randomUUID();await db.run('INSERT INTO questions(id,language,title,difficulty,topic,description,input_format,output_format,starter,hint,quiz_question,quiz_options,quiz_answer,xp,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',[id,lang,title,difficulty,topic,description,input,output,starter,hint,quiz,JSON.stringify(options),answer,{Easy:20,Medium:50,Hard:100}[difficulty],Date.now()]);
    for(let i=0;i<tests.length;i++)await db.run('INSERT INTO test_cases(id,question_id,input,expected,hidden) VALUES(?,?,?,?,?)',[id+'-'+i,id,tests[i].input,tests[i].expected,i?1:0]);
    return json(res,201,{id});
  }
  throw err(404,'Endpoint not found.');
 }catch(e){if(!res.headersSent)json(res,e.status||500,{error:e.status?e.message:'Unexpected server error.'});if(!e.status)console.error(e.message)}});
 server.requestTimeout=180000;
 return {server,db,close:async()=>{await new Promise(r=>server.close(r));if(!provided)await db.close()}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const {server,db,close}=await createApp();const host=process.env.HOST||'127.0.0.1',port=Number(process.env.PORT||3000);
 server.listen(port,host,()=>console.log('CodeArena: http://'+host+':'+port+' | database: '+db.kind+' | judge: '+(judgeConfigured()?'configured':'not configured')));
 for(const sig of ['SIGINT','SIGTERM'])process.once(sig,()=>close().then(()=>process.exit(0)));
}
