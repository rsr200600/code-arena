import test from 'node:test';
import assert from 'node:assert/strict';
import {runJudge} from '../judge.mjs';

test('judge exposes output only for explicitly requested examples',async t=>{
 const previousUrl=process.env.JUDGE0_URL, previousFetch=globalThis.fetch;
 process.env.JUDGE0_URL='http://judge.example.test';
 globalThis.fetch=async(url,options)=>({ok:true,json:async()=>options?.method==='POST'?{token:'job'}:{status:{id:3},stdout:Buffer.from('incorrect').toString('base64'),time:'0.01',memory:100}});
 t.after(()=>{globalThis.fetch=previousFetch;if(previousUrl===undefined)delete process.env.JUDGE0_URL;else process.env.JUDGE0_URL=previousUrl});
 const tests=[{input:'secret',expected:'answer'}];
 const ranked=await runJudge({source:'x',language:'python',tests});
 assert.equal(ranked.status,'Wrong Answer');assert.equal('examples' in ranked,false);assert.equal(JSON.stringify(ranked).includes('secret'),false);
 const preview=await runJudge({source:'x',language:'python',tests,showOutput:true});
 assert.equal(preview.examples[0].output,'incorrect');assert.equal(preview.examples[0].expected,'answer');
});
