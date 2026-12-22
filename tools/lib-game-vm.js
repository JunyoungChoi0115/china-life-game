/* 브라우저 없이 게임 코드를 불러온다(검사용). require('./lib-game-vm.js')() → {ctx, errors} */
const fs=require('fs'),path=require('path'),vm=require('vm');
module.exports=()=>{
const GAME=path.join(__dirname,'..','public','game'),html=fs.readFileSync(path.join(GAME,'index.html'),'utf8');
const stub=()=>{const fn=function(){return P};const P=new Proxy(fn,{get:(t,k)=>k===Symbol.toPrimitive?()=>'':k===Symbol.iterator?function*(){}:k==='length'?0:P,set:()=>true,apply:()=>P,construct:()=>P,has:()=>true});return P};
const store=new Map(),errors=[];
const ctx={console:{...console,warn(){},error:(...a)=>errors.push(a.join(' '))},Math,JSON,Date,Set,Map,Object,Array,String,Number,RegExp,Promise,URL,URLSearchParams,Symbol,Error,isNaN,parseInt,parseFloat,setTimeout:()=>0,clearTimeout(){},requestAnimationFrame:()=>0,fetch:()=>new Promise(()=>{}),innerHeight:900,innerWidth:1300,scrollY:0,crypto:require("crypto").webcrypto,sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},alert(){},getComputedStyle:()=>stub(),
  document:stub(),navigator:{userAgent:'node'},matchMedia:()=>({matches:false,addEventListener(){}}),location:{search:'',hash:'',href:'http://localhost/',pathname:'/'},scrollTo(){},addEventListener(){},
  localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)}};
ctx.window=ctx;vm.createContext(ctx);
for(const[,f]of html.matchAll(/<script src="([^"]+)"><\/script>/g)){if(['js/main.js','js/settings.js','js/home.js'].includes(f))continue;vm.runInContext(fs.readFileSync(path.join(GAME,f),'utf8'),ctx,{filename:f})}
return{ctx,errors}};
