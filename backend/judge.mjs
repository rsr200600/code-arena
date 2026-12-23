// Never run player code on the app host. Only send it to an independently secured Judge0.
const ids={python:()=>Number(process.env.JUDGE0_PYTHON_ID||71),c:()=>Number(process.env.JUDGE0_C_ID||50),cpp:()=>Number(process.env.JUDGE0_CPP_ID||54)};
const normalize=s=>String(s??'').replace(/\r\n/g,'\n').trim().split('\n').map(x=>x.trim().replace(/\s+/g,' ')).join('\n');
const b64=s=>Buffer.from(s,'utf8').toString('base64');
const unb64=s=>Buffer.from(s||'','base64').toString('utf8');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export const judgeConfigured=()=>Boolean(process.env.JUDGE0_URL);
export async function runJudge({source,language,tests}){
  const base=(process.env.JUDGE0_URL||'').replace(/\/+$/,'');
  if(!base||!ids[language])throw new Error('Judge is not configured');
  const url=new URL(base);if(!['http:','https:'].includes(url.protocol))throw new Error('Invalid Judge0 URL');
  const headers={'Content-Type':'application/json'};
  if(process.env.JUDGE0_API_KEY)headers[process.env.JUDGE0_KEY_HEADER||'X-Auth-Token']=process.env.JUDGE0_API_KEY;
  const request=async(path,options={})=>{
    const res=await fetch(base+path,{...options,headers,signal:AbortSignal.timeout(12000),redirect:'error'});
    if(!res.ok)throw new Error('Judge rejected the request');
    return res.json();
  };
  let passed=0,elapsedMs=0,memoryKb=0;const total=tests.length;
  for(const test of tests){
    // Limits also MUST be enforced on Judge0 itself. Network must be disabled at runner level.
    const job=await request('/submissions?base64_encoded=true&wait=false',{method:'POST',
      body:JSON.stringify({source_code:b64(source),language_id:ids[language](),stdin:b64(test.input),
      cpu_time_limit:2,wall_time_limit:5,memory_limit:128000,max_processes_and_or_threads:8,
      max_file_size:1024,enable_network:false})});
    if(typeof job.token!=='string'||!job.token)throw new Error('Invalid judge response');
    const end=Date.now()+25000;let result;
    do{await sleep(450);result=await request('/submissions/'+encodeURIComponent(job.token)+'?base64_encoded=true&fields=status,stdout,time,memory');}while([1,2].includes(Number(result.status?.id))&&Date.now()<end);
    const status=Number(result.status?.id);
    if([1,2].includes(status))throw new Error('Judge polling timed out');
    if(!Number.isInteger(status)||status<3||status===13)throw new Error('Judge returned an infrastructure error');
    if(result.time)elapsedMs=Math.max(elapsedMs,Math.round(Number(result.time)*1000)||0);
    memoryKb=Math.max(memoryKb,Number(result.memory)||0);
    if(status!==3)return {status:status===5?'Time Limit Exceeded':status===6?'Compilation Error':status===4?'Wrong Answer':'Runtime Error',
      passed,total,elapsedMs,memoryKb,details:'A test did not complete successfully. Hidden input and output are not disclosed.'};
    if(normalize(unb64(result.stdout))!==normalize(test.expected))return {status:'Wrong Answer',passed,total,elapsedMs,memoryKb,details:'A test produced unexpected output.'};
    passed++;
  }
  return {status:'Accepted',passed,total,elapsedMs,memoryKb,details:'All test cases passed.'};
}
