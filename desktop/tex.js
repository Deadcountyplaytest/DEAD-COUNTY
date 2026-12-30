// Turns the phone's pictures into something a PC graphics card can read. Runs off to the side as a worker, and on the page itself if workers aren't allowed.
const TEX={async start(bytes){const nop=()=>0,w={fd_close:nop,fd_seek:nop,fd_write:nop,proc_exit:nop,environ_get:nop,environ_sizes_get:nop,clock_time_get:nop};const {instance}=await WebAssembly.instantiate(bytes,{wasi_snapshot_preview1:w,env:{}}),e=instance.exports;if(e._initialize)e._initialize();
  // z: the ASTC file. b: its block size. how: "s3tc" or "rgba". div: 1 whole, 2 half, 4 a quarter
  return function(z,w,h,b,how,div){const p=e.mem(z.length),o=e.mem(w*h*4);if(!p||!o){if(p)e.drop(p);if(o)e.drop(o);throw new Error("picture converter ran out of memory at "+w+"x"+h);}
    new Uint8Array(e.memory.buffer,p,z.length).set(z);const r=e.astc(p,z.length,o,w,h,b);e.drop(p);if(r){e.drop(o);throw new Error("picture converter error "+r+" on a "+w+"x"+h+" picture, "+z.length+" bytes");}
    for(let d=div;d>1;d>>=1){e.half(o,w,h);w>>=1;h>>=1;}
    if(how==="rgba"){const u=new Uint8Array(e.memory.buffer,o,w*h*4).slice();e.drop(o);return u;}
    // the card wants whole blocks of four
    if(w&3||h&3){const W=w+3&~3,H=h+3&~3,q=e.mem(W*H*4),m=new Uint8Array(e.memory.buffer);for(let y=0;y<H;y++){const s=o+Math.min(y,h-1)*w*4;m.copyWithin(q+y*W*4,s,s+w*4);for(let x=w;x<W;x++)m.copyWithin(q+(y*W+x)*4,s+(w-1)*4,s+w*4);}e.drop(o);const t=e.mem(W*H);e.bc(q,t,W,H);const u=new Uint8Array(e.memory.buffer,t,W*H).slice();e.drop(q);e.drop(t);return u;}
    const t=e.mem(w*h);if(!t){e.drop(o);throw new Error("picture converter ran out of memory");}e.bc(o,t,w,h);const u=new Uint8Array(e.memory.buffer,t,w*h).slice();e.drop(o);e.drop(t);return u;};}};
if(typeof WorkerGlobalScope!=="undefined"&&self instanceof WorkerGlobalScope){let go=null;onmessage=async m=>{const d=m.data;try{if(d.wasm){go=await TEX.start(d.wasm);postMessage({ready:true});return;}const u=go(d.z,d.w,d.h,d.b,d.how,d.div);postMessage({id:d.id,u},[u.buffer]);}catch(e){postMessage({id:d.id,bad:String(e&&e.message||e)});}};}
