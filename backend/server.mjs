import {createServer} from 'node:http';
import {fileURLToPath} from 'node:url';
const prompts = {
 nutrition: 'Extract visible nutrition facts, ingredients and serving details from the supplied label. Clearly state if a value is unclear, do not invent figures, and do not diagnose or prescribe a diet.',
 finance: 'Summarize recorded transactions or extract receipt data. Distinguish actual figures from suggestions; do not give investment or credit advice.',
 travel:'Suggest a practical itinerary based on the supplied preferences. Treat prices, opening hours and availability as estimates or unknown unless provided by the user.',
 meeting:'Summarize the transcript into decisions, action items and open questions. Do not invent owners or deadlines.',
 language:'Act as a language conversation partner. Provide a natural short response, gentle grammar feedback, and one next question. Do not claim to assess pronunciation from text alone.'
};
export async function execute(body,{fetcher=fetch,env=process.env}={}){
 if(!body||typeof body!=='object')throw Object.assign(Error('JSON object required'),{status:400});
 const text=typeof body.text==='string'?body.text.trim().slice(0,40000):'';
 const task=body.task;
 if(!prompts[task])throw Object.assign(Error('Unsupported feature'),{status:400});
 if(!env.AI_BASE_URL||!env.AI_API_KEY||!env.AI_MODEL)throw Object.assign(Error('Configure the model provider on the server'),{status:503});
 let transcript='';
 if(body.audio){
  if(typeof body.audio!=='string'||body.audio.length>16_000_000||!/^[A-Za-z0-9+/=]+$/.test(body.audio))throw Object.assign(Error('Invalid audio'),{status:400});
  if(!env.TRANSCRIPTION_MODEL)throw Object.assign(Error('Set TRANSCRIPTION_MODEL to enable recording transcription'),{status:503});
  const form=new FormData();form.append('model',env.TRANSCRIPTION_MODEL);form.append('file',new Blob([Buffer.from(body.audio,'base64')],{type:'audio/m4a'}),'recording.m4a');
  const r=await fetcher(env.AI_BASE_URL.replace(/\/$/,'')+'/audio/transcriptions',{method:'POST',headers:{Authorization:'Bearer '+env.AI_API_KEY},body:form,signal:AbortSignal.timeout(90000)});
  if(!r.ok)throw Object.assign(Error('Transcription provider failed'),{status:502});transcript=(await r.json()).text||'';
 }
 let content=[{type:'text',text:text+(transcript?'\nTranscript: '+transcript:'')}];
 if(body.image){
  if(typeof body.image!=='string'||!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(body.image)||body.image.length>10_000_000)throw Object.assign(Error('Invalid image'),{status:400});
  content.push({type:'image_url',image_url:{url:body.image}});
 }
 if(!text&&!transcript&&!body.image)throw Object.assign(Error('Input required'),{status:400});
 const r=await fetcher(env.AI_BASE_URL.replace(/\/$/,'')+'/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+env.AI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:env.AI_MODEL,messages:[{role:'system',content:prompts[task]},{role:'user',content}],temperature:0.3}),signal:AbortSignal.timeout(90000)});
 if(!r.ok)throw Object.assign(Error('Model provider failed'),{status:502});const reply=(await r.json()).choices?.[0]?.message?.content;
 if(typeof reply!=='string')throw Object.assign(Error('Invalid model response'),{status:502});
 return {reply,transcript};
}
export function start(port=Number(process.env.PORT||8787)){
 const server=createServer(async(req,res)=>{res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');res.setHeader('Access-Control-Allow-Origin',process.env.WEB_ORIGIN||'http://localhost:8081');res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization');res.setHeader('Access-Control-Allow-Methods','POST, GET, OPTIONS');if(req.method==='OPTIONS'){res.writeHead(204).end();return;}
 try{if(req.method==='GET'&&req.url==='/health'){res.end(JSON.stringify({ok:true}));return;}
 if(req.method!=='POST'||req.url!=='/assistant'){res.writeHead(404).end(JSON.stringify({error:'Not found'}));return;}
 if(process.env.APP_API_KEY&&req.headers.authorization!=='Bearer '+process.env.APP_API_KEY)throw Object.assign(Error('Unauthorized'),{status:401});
 let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>20_000_000)throw Object.assign(Error('Request too large'),{status:413});}
 let b;try{b=JSON.parse(raw);}catch{throw Object.assign(Error('Invalid JSON'),{status:400});}
 res.end(JSON.stringify(await execute(b)));
 }catch(e){res.writeHead(e.status||502).end(JSON.stringify({error:e.status?e.message:'Provider unavailable'}));}});
 return server.listen(port,process.env.HOST||'127.0.0.1');
}
if(process.argv[1]===fileURLToPath(import.meta.url))start();
