import { DatabaseSync } from 'node:sqlite';
import { readFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const schema=readFileSync(resolve(root,'database/schema.sql'),'utf8');
const toPg=sql=>{let i=0;return sql.replace(/\?/g,()=>'$'+(++i))};
export async function openDatabase({url=process.env.DATABASE_URL,sqlitePath=process.env.SQLITE_PATH||resolve(root,'database/codearena.sqlite')}={}){
  if(url){
    let pg;
    try { pg=await import('pg'); } catch { throw new Error('PostgreSQL requires npm install (pg). Otherwise leave DATABASE_URL empty.'); }
    const {Pool}=pg.default||pg;const pool=new Pool({connectionString:url,max:10,connectionTimeoutMillis:5000});
    await pool.query(schema);
    return {kind:'postgresql',all:async(sql,args=[])=> (await pool.query(toPg(sql),args)).rows,
      get:async(sql,args=[])=>(await pool.query(toPg(sql),args)).rows[0],
      run:async(sql,args=[])=>({changes:(await pool.query(toPg(sql),args)).rowCount}),
      close:()=>pool.end()};
  }
  const path=sqlitePath===':memory:'?sqlitePath:resolve(sqlitePath);
  if(path!==':memory:')mkdirSync(dirname(path),{recursive:true});
  const db=new DatabaseSync(path);
  db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;');
  if(path!==':memory:')db.exec('PRAGMA journal_mode=WAL;');
  db.exec(schema);
  return {kind:'sqlite',
    all:async(sql,args=[])=>db.prepare(sql).all(...args),
    get:async(sql,args=[])=>db.prepare(sql).get(...args),
    run:async(sql,args=[])=>db.prepare(sql).run(...args),
    close:async()=>db.close()};
}
