/* Inference: Transformers.js (Apache-2.0); MiniLM model (Apache-2.0).
   Runs locally in this worker. Only model files are fetched from Hugging Face. */
import {pipeline,env} from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';
const MODEL='Xenova/paraphrase-multilingual-MiniLM-L12-v2';
const REVISION='2c4055b12046f11709e9df2c122e59ffbdc2f900';
env.allowLocalModels=false;
env.backends.onnx.wasm.numThreads=1;
let extractor;
let active=false;
async function model(id){
 if(!extractor)extractor=pipeline('feature-extraction',MODEL,{revision:REVISION,dtype:'q8',device:'wasm',progress_callback:progress=>self.postMessage({id,type:'progress',progress:typeof progress.progress==='number'?Math.round(progress.progress):undefined})}).catch(error=>{extractor=undefined;throw error;});
 return extractor;
}
self.onmessage=async({data})=>{
 const {id,kind}=data??{};
 if(active){self.postMessage({id,type:'error',message:'Aguarde a consulta atual.'});return;}
 active=true;
 try{
  const encoder=await model(id);
  if(kind==='index'){
   if(!Array.isArray(data.documents)||data.documents.length>500)throw new Error('Catálogo inválido.');
   const documents=[];
   for(let i=0;i<data.documents.length;i++){
    const item=data.documents[i];
    if(typeof item.id!=='string'||typeof item.text!=='string'||item.text.length>2000)throw new Error('Documento inválido.');
    const output=await encoder(item.text,{pooling:'mean',normalize:true,truncation:true,max_length:128});
    documents.push({id:item.id,vector:Array.from(output.data,value=>Math.round(value*1e6)/1e6)});
    self.postMessage({id,type:'indexed',completed:i+1,total:data.documents.length});
   }
   self.postMessage({id,type:'result',index:{model:MODEL,revision:REVISION,dimension:384,documents}});
  }else if(kind==='query'){
   if(typeof data.query!=='string'||!data.query.trim()||data.query.length>240)throw new Error('Escreva até 240 caracteres.');
   const response=await fetch('/ai/index.json');if(!response.ok)throw new Error('Índice indisponível.');
   const index=await response.json();
   if(index.model!==MODEL||index.revision!==REVISION||index.dimension!==384||!Array.isArray(index.documents)||index.documents.length>500)throw new Error('Índice incompatível.');
   const allowed=new Set(Array.isArray(data.allowedIds)?data.allowedIds.slice(0,500):[]);
   const vector=(await encoder(data.query,{pooling:'mean',normalize:true,truncation:true,max_length:128})).data;
   const ranked=index.documents.filter(item=>allowed.has(item.id)&&Array.isArray(item.vector)&&item.vector.length===384&&item.vector.every(Number.isFinite)).map(item=>({id:item.id,score:item.vector.reduce((sum,value,i)=>sum+value*vector[i],0)})).filter(item=>Number.isFinite(item.score)&&item.score>=0.28).sort((a,b)=>b.score-a.score).slice(0,12);
   self.postMessage({id,type:'result',ids:ranked.map(item=>item.id)});
  }else throw new Error('Operação inválida.');
 }catch{self.postMessage({id,type:'error',message:'Não foi possível preparar a IA. Confira sua conexão ou use a busca textual.'});}
 finally{active=false;}
};
