// The phone side for the browser: the window, fingers, sound, loading and saving.
{const $=i=>document.getElementById(i),stage=$("stage"),cv=$("c"),TEST=location.hash==="#test";
let en=null,dead=false,W=0,H=0,cssW=0,cssH=0,turned=false,K=.82;

// ---- if anything goes wrong it says so on screen, so a screenshot is enough to fix it
function oops(e){if(dead)return;dead=true;try{ac&&ac.suspend();}catch(x){}let chip="";try{const x=gl&&gl.getExtension("WEBGL_debug_renderer_info");chip=gl?gl.getParameter(x?x.UNMASKED_RENDERER_WEBGL:7937):"";}catch(x){}
  const s=$("say");s.style.display="flex";s.textContent="Something broke. Send a screenshot of this.\nDead County "+(typeof C_Menu!=="undefined"?C_Lab$VER:"")+" web  "+navigator.userAgent+"\n"+chip+"  "+W+"x"+H+"\n\n"+(e&&e.stack?(String(e.stack).includes(e.message)?"":e.message+"\n")+e.stack:e);console.error("OOPS "+(e&&e.stack||e));}
function tell(t){dead=true;$("say").style.display="flex";$("say").textContent=t;}
addEventListener("error",e=>{if(e.error)oops(e.error);});addEventListener("unhandledrejection",e=>oops(e.reason));

// ---- the files. Once they're here they're kept, so the next start is quick
const mine=new Set(MAN.own),where=n=>mine.has(n)?"d/":"../d/";const got=new Map(),BUILD=MAN.build;let total=0,have=0;for(const k in MAN.sz)if(k[0]!=="~"&&!k.endsWith(".mp3"))total+=MAN.sz[k];
let db=null;const dbReady=new Promise(r=>{try{const q=indexedDB.open("deadcounty-test",1);q.onupgradeneeded=()=>q.result.createObjectStore("f");q.onsuccess=()=>{db=q.result;r();};q.onerror=q.onblocked=()=>r();setTimeout(r,2500);}catch(e){r();}});
const kv=(mode,f)=>new Promise(r=>{if(!db)return r(null);try{const t=db.transaction("f",mode),q=f(t.objectStore("f"));q.onsuccess=()=>r(q.result);q.onerror=()=>r(null);t.onabort=()=>r(null);}catch(e){r(null);}});
// what the old page already saved on this phone doesn't have to be fetched twice
let od=null,od2=null;const odReady=new Promise(r=>{try{const q=indexedDB.open("deadcounty",1);q.onupgradeneeded=()=>q.result.createObjectStore("f");q.onsuccess=()=>{od=q.result;const p=indexedDB.open("deadcounty-new",1);p.onupgradeneeded=()=>p.result.createObjectStore("f");p.onsuccess=()=>{od2=p.result;r();};p.onerror=p.onblocked=()=>r();};q.onerror=q.onblocked=()=>r();setTimeout(r,2500);}catch(e){r();}});
const kept=async k=>{await odReady;return await keptIn(od,k)||await keptIn(od2,k);},keptIn=(od,k)=>{if(!od)return null;return new Promise(r=>{try{const q=od.transaction("f","readonly").objectStore("f").get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null);}catch(e){r(null);}});};
async function pull(n){const key=n+"@"+MAN.v[n];await dbReady;let old=await kv("readonly",s=>s.get(key));if(!old)old=await kept(key);if(old&&old.byteLength===MAN.sz[n]){have+=MAN.sz[n];return new Uint8Array(old);}
  for(let t=0;;t++){let here=0;try{const r=await fetch(where(n)+n+"?"+MAN.v[n]);if(!r.ok){const e=new Error(n+" "+r.status);e.no=r.status>=400&&r.status<500&&r.status!==408&&r.status!==429;throw e;}const u=new Uint8Array(MAN.sz[n]);
      if(r.body&&r.body.getReader){const rd=r.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;if(here+value.length>u.length)throw new Error(n+" too long");u.set(value,here);here+=value.length;have+=value.length;}}else{const b=new Uint8Array(await r.arrayBuffer());u.set(b);here=b.length;have+=here;}
      if(here!==u.length)throw new Error(n+" cut short");if(db)kv("readwrite",s=>s.put(u.buffer,key));return u;}
    catch(e){have-=here;if(e.no&&t>=2){tell("Some of the game is missing from this page right now.\n\nWait a few minutes, then open it again.");await new Promise(()=>{});}if(t>=6)throw new Error("Couldn't download the game. Check the internet connection and open it again. ("+e.message+")");await new Promise(r=>setTimeout(r,600*2**Math.min(t,4)));}}}
async function tidy(){const ks=await kv("readonly",s=>s.getAllKeys());if(ks)for(const k of ks){const[n,v]=String(k).split("@");if(MAN.v[n]!==v)kv("readwrite",s=>s.delete(k));}}
function unrle(z,at,end){const v=new DataView(z.buffer,z.byteOffset,z.byteLength),n=v.getUint32(at,true)*16,o=new Uint8Array(n);let i=at+4,p=0;while(p<n){let l=v.getUint16(i,true)*16;i+=2;if(l){o.set(z.subarray(i,i+l),p);p+=l;i+=l;}let r=v.getUint16(i,true)*16;i+=2;if(r){const s=p-16;let k=16;o.copyWithin(p,s,s+16);while(k<r){const c=Math.min(k,r-k);o.copyWithin(p+k,p,p+c);k+=c;}p+=r;}}return o;}
const wait=[];let live=0;const LANES=4;
function lane(fs){for(const f of fs)wait.push(f);for(;live<LANES&&wait.length;)run();}
function run(){const f=wait.shift();if(!f)return;live++;f().then(()=>{live--;run();},oops);}
const page=i=>async()=>{const z=await pull("a"+i+".bin");const n=new DataView(z.buffer,z.byteOffset).getUint32(0,true);got.set("p"+i+".astc",unrle(z,4));got.set("n"+i+".astc",unrle(z,4+n));};
// a page the engine asks for while you play. If the internet drops, it just asks again later
const busy=new Set();
const plain=n=>async()=>{got.set(n,await pull(n));};
let gb=null,gl_=0;const bit=i=>async()=>{const z=await pull("g"+i+".bin");gb.set(z,i*4194304);if(++gl_===MAN.gn)got.set("ground.bin",gb);};

// ---- sound
let ac=null,master=null,vol=.8;const NAMES="s0,s0b,s0c,s0d|s1|s2|s3,s3b,s3c|s4,s4b|s5,s5b|s6,s6b|s7,s7b|s8,s8b|s9|s10|s11|s12|s13|s14|s15|s16|s17,s17b|s18|s19|s20,s20b,s20c|s21,s21b,s21c|s22,s22b|s23|s24|s25|s26|s27,s27b|s28|s29|s30,s30b|s31|s32|s33|s34,s34b|s35|s36|s37,s37b|s38,s38b|s39,s39b|s40,s40b|s41,s41b|s42|s43|s44|s45,s45b|s46,s46b,s46c|s47,s47b|s48|s49|s50,s50b|s51|s52,s52b,s52c|s53,s53b,s53c|s54,s54b|s55|s56|s57|s58,s58b|s59,s59b|s60,s60b|s61,s61b|s62|s63,s63b|s64|s65|s66|s67|s68|s69|s70|s71|s72,s72b,s72c|s73|s74|s75,s75b,s75c|s76,s76b|s77,s77b|s78|s79,s79b,s79c|s80,s80b|s81|s82|s83|s84|s85|s86|s87|s88|s89|s90,s90b|s91,s91b|s92,s92b|s93|s94|s95|s96|s97|s98,s98b,s98c|s99,s99b,s99c|s100,s100b|s101,s101b|s102,s102b,s102c|s103,s103b,s103c|s104|s105|s106|s107,s107b|s108|s109|s110|s111,s111b|s112,s112b|s113|s114|s115,s115b|s116|s117,s117b|s118|s119|s120,s120b,s120c|s121,s121b|s122|s123|s124|s125|s126,s126b,s126c|s127|s128,s128b|s129|s130|s131|s132|s133|s134|s135|s136|s137|s138|s139|s140|s141|s142|s143|s144|s145|s146|s147|s148|s149|s150|s151|s152|s153|s154|s155|s156|s157|s158|s159|s160|s161|s162|s163|s164|s165|s166|s167|s168|s169|s170|s171|s172|s173|s174|s175|s176|s177|s178|s179|s180|s181|s182|s183|s184|s185|s186|s187|s188|s189|s190|s191|s192|s193|s194|s195|s196|s197|s198|s199|s200|s201|s202|s203|s204|s205|s206|s207|s208|s209|s210|s211|s212|s213|s214|s215|s216|s217|s218|s219|s220|s221|s222|s223|s224|s225|s226|s227|s228|s229|s230|s231|s232|s233|s234|s235|s236|s237|s238|s239|s240|s241|s242|s243|s244|s245|s246,s246b,s246c|s247,s247b|s248,s248b|s249".split("|").map(x=>x.split(","));
const later=[],snd=NAMES.map(()=>[]),air=[null,null,null,null],airV=[0,0,0,0];let musV=0;
try{if(navigator.audioSession)navigator.audioSession.type="playback";}catch(e){}
function wake(){try{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();const c=ac.createDynamicsCompressor();c.threshold.value=-4;c.ratio.value=12;c.attack.value=.001;c.release.value=.08;master=ac.createGain();master.connect(c);c.connect(ac.destination);sounds();}if(ac.state!=="running"&&!document.hidden)ac.resume().catch(()=>{});}catch(e){}}
const dec=b=>new Promise((r,j)=>{const p=ac.decodeAudioData(b,r,j);if(p&&p.catch)p.catch(()=>{});});
async function sounds(){const load=async n=>{try{return await dec(await(await fetch(where(n+".mp3")+n+".mp3?"+MAN.v[n+".mp3"])).arrayBuffer());}catch(e){return null;}};
  for(let i=0;i<NAMES.length;i++){const all=()=>Promise.all(NAMES[i].map(async(n,k)=>{const b=await load(n);if(b)snd[i][k]=b;}));if(i<129)all();else later[i]=all;}
  ["night","wind","rain","theme"].forEach(async(n,i)=>{const b=await load(n);if(!b)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;s.loopStart=.1;s.loopEnd=.1+MAN.sz["~"+n];g.gain.value=i===3?musV:0;s.connect(g);g.connect(master);s.start();air[i]=g;});
  for(let i=0;i<5;i++)load("l"+i).then(b=>{lb[i]=b;});}
// the truck: an engine, tires, a squeal. Each has one channel, open for as long as it can be heard
const lb=[],ls=[];
function loop(k,v,rate){if(!ac||ac.state!=="running"||!lb[k])return;v=Math.min(1,Math.max(0,v))*Math.min(1,vol*1.25)*.8;const t=ac.currentTime;let c=ls[k];if(v<.012){if(c){c.g.gain.setTargetAtTime(0,t,.02);c.s.stop(t+.12);ls[k]=null;}return;}rate=Math.max(.5,Math.min(2,rate));
  if(!c){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=lb[k];s.loop=true;s.loopStart=.1;s.loopEnd=.1+MAN.sz["~l"+k];g.gain.value=0;s.connect(g);g.connect(master);s.start(0,.1);c=ls[k]={s,g};}c.g.gain.setTargetAtTime(v,t,.04);c.s.playbackRate.setTargetAtTime(rate,t,.05);}
let turn=0,shotN=0,playing=0;const shot=[null,null,null,null];
function sound(k,v,rate,pan){if(!ac||ac.state!=="running")return;const a=snd[k];if(!a)return;if(later[k]){const f=later[k];later[k]=null;f().then(()=>sound(k,v,rate,pan));return;}turn++;const b=a[turn%(NAMES[k].length)]||a[0];if(!b)return;const gun=k===0||k>=20&&k<=22||k>=99&&k<=103||k===108||k>110&&k<126;if(!gun&&playing>22)return;v=Math.min(1,Math.max(0,gun||k===26||k===27||k===40||k===45||k===46||k===47||k===51||k===56?v:v*.74))*Math.min(1,vol*1.25);if(v<.004)return;const t=ac.currentTime;
  if(gun)for(let i=1;i<=3;i++){const q=shot[shotN-i+8&3];if(q){if(i===3){q.g.gain.setTargetAtTime(0,t,.01);q.s.stop(t+.06);shot[shotN-i+8&3]=null;}else q.g.gain.setTargetAtTime(q.v*(i===1?.5:.2),t,.004);}}
  const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=rate||1;g.gain.value=v;s.connect(g);let o=g;if(ac.createStereoPanner){o=ac.createStereoPanner();o.pan.value=Math.max(-1,Math.min(1,pan));g.connect(o);}o.connect(master);playing++;s.onended=()=>{playing--;s.disconnect();g.disconnect();o.disconnect();};s.start();if(gun){shot[shotN&3]={s,g,v};shotN=shotN+1&3;}}

// ---- what the engine asks for
let ask=false;
const host={$want(i){if(busy.has(i)||got.has("p"+i+".astc"))return;busy.add(i);page(i)().catch(()=>{}).then(()=>busy.delete(i));},$art(i,k){const u=got.has("n"+i+".astc")&&got.get((k?"n":"p")+i+".astc");return u?new ByteBuffer(u):null;},$done(i){got.delete("p"+i+".astc");got.delete("n"+i+".astc");},$blit:()=>false,$photo(b,w,h){try{const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d"),d=x.createImageData(w,h);for(let y=0;y<h;y++)d.data.set(b.u.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);for(let i=3;i<d.data.length;i+=4)d.data[i]=255;x.putImageData(d,0,0);c.toBlob(f=>{const n="DeadCounty.jpg",F=typeof File==="function"?new File([f],n,{type:"image/jpeg"}):null;if(F&&navigator.canShare&&navigator.canShare({files:[F]})){navigator.share({files:[F]}).catch(()=>{});return;}const a=document.createElement("a");a.href=URL.createObjectURL(f);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000);},"image/jpeg",.92);return true;}catch(e){return false;}},$asset(n){const u=got.get(n);if(!u)throw new Error("missing "+n);if(n.endsWith(".astc"))got.delete(n);return new ByteBuffer(u);},$sound:sound,$loop:loop,$buzz(){},$hz(){},$shrink(){K*=.86;ask=true;},$heat:()=>"",$hot:()=>0,
  $air(night,rain){const w=[.32*night*(1-rain),.22+.12*rain,.6*rain];for(let i=0;i<3;i++){airV[i]+=(w[i]-airV[i])*.25;if(air[i])air[i].gain.setTargetAtTime(airV[i]*Math.min(1,vol*1.25),ac.currentTime,.05);}},
  $music(v){musV+=(v-musV)*.35;if(Math.abs(v-musV)<.01)musV=v;if(air[3])air[3].gain.setTargetAtTime(musV,ac.currentTime,.05);},
  $opts(s){vol=s;},$quit(){tell("Thanks for playing Dead County.\n\nYou can close this page now.");$("say").style.background="#07090c";},$load(k,d){try{const v=localStorage.getItem("dct."+k);return v===null||isNaN(+v)?d:+v;}catch(e){return d;}},$save(k,v){try{localStorage.setItem("dct."+k,v);}catch(e){}},
  // a saved game, kept in this browser as text
  $read(k){try{const s=localStorage.getItem("dct.f."+k);if(!s)return null;const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);return new Float32Array(u.buffer);}catch(e){return null;}},
  $write(k,d,n){try{if(n<1){localStorage.removeItem("dct.f."+k);return;}const u=new Uint8Array(d.slice(0,n).buffer);let s="";for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));localStorage.setItem("dct.f."+k,btoa(s));}catch(e){}}};

// ---- the window. Held upright, or with the rotation lock on, the game turns itself instead
function fit(){const w=innerWidth,h=innerHeight;turned=h>w;cssW=turned?h:w;cssH=turned?w:h;stage.style.width=cssW+"px";stage.style.height=cssH+"px";stage.style.transform=turned?"translate("+w+"px,0) rotate(90deg)":"none";
  const d=Math.min(devicePixelRatio||1,3)*K,s=Math.min(1,2100/(cssW*d),1000/(cssH*d)),a=Math.max(320,Math.round(cssW*d*s)&~1),b=Math.max(160,Math.round(cssH*d*s)&~1);
  if(a!==W||b!==H){W=a;H=b;cv.width=W;cv.height=H;if(en)en.$size(W,H);}}
let late=0;addEventListener("resize",()=>{clearTimeout(late);late=setTimeout(()=>{if(!dead)try{fit();}catch(e){oops(e);}},120);});

// ---- fingers: wait here for the next picture
const tq=[],ids=new Array(10).fill(null);
function at(e){const x=e.clientX,y=e.clientY;return turned?[y*W/cssW,(cssH-x)*H/cssH]:[x*W/cssW,y*H/cssH];}
function slot(id,make){let i=ids.indexOf(id);if(i<0&&make){i=ids.indexOf(null);if(i>=0)ids[i]=id;}return i;}
function hand(kind){return e=>{if(e.target.id==="go"||dead)return;e.preventDefault();if(kind!==1)wake();for(const t of e.changedTouches){const i=slot(t.identifier,kind===0);if(i<0)continue;const p=at(t);tq.push(kind,i,p[0],p[1]);if(kind===2)ids[i]=null;}};}
const NP={passive:false};stage.addEventListener("touchstart",hand(0),NP);stage.addEventListener("touchmove",hand(1),NP);stage.addEventListener("touchend",hand(2),NP);stage.addEventListener("touchcancel",hand(2),NP);
let md=false;stage.addEventListener("mousedown",e=>{if(e.target.id==="go"||dead)return;wake();md=true;tq.push(0,0,...at(e));});addEventListener("mousemove",e=>{if(md)tq.push(1,0,...at(e));});addEventListener("mouseup",e=>{if(md){md=false;tq.push(2,0,...at(e));}});
for(const n of["gesturestart","gesturechange","dblclick","contextmenu"])document.addEventListener(n,e=>e.preventDefault(),NP);

// ---- each picture
let last=0;
function pump(dt){for(let i=0;i<tq.length;i+=4)en.$touch(tq[i],tq[i+1],tq[i+2],tq[i+3]);tq.length=0;if(ask){ask=false;fit();}en.$frame(dt);if(en.g&&en.g.paths)en.g.paths.step(1.5);}
function tick(t){if(dead)return;requestAnimationFrame(tick);const dt=last?(t-last)/1000:1/60;if(dt<.0125)return;last=t;try{pump(dt);}catch(e){oops(e);}}
document.addEventListener("visibilitychange",()=>{if(document.hidden){if(en&&!dead)try{en.$release();}catch(e){}tq.length=0;ids.fill(null);if(ac)ac.suspend().catch(()=>{});last=0;}else if(ac)ac.resume().catch(()=>{});});
let wl=null;async function awake(){try{if(navigator.wakeLock&&!document.hidden)wl=await navigator.wakeLock.request("screen");}catch(e){}}

// ---- opening
async function open(){fit();
  const g=cv.getContext("webgl2",{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:TEST,powerPreference:"high-performance"});
  if(!g)return tell("This phone's browser is too old for Dead County.\n\nUpdate the phone (Settings, General, Software Update), then open this page again.");
  if(!g.getExtension("WEBGL_compressed_texture_astc"))return tell("Dead County needs a phone or tablet. This device can't read the game's pictures.\n\nOpen the same link on an iPhone or an Android phone.");
  cv.addEventListener("webglcontextlost",e=>{e.preventDefault();tell("The phone needed its memory back.\n\nClose your other apps and tabs, then open this page again.");});
  glStart(g);const first=["ui.bin","m0.bin","m1.bin","m2.bin","m3.bin","m4.bin"],need=first.reduce((s,n)=>s+MAN.sz[n],0);const fill=setInterval(()=>{$("fill").style.width=Math.min(100,have/need*100)+"%";},100);
  await Promise.all(first.map(async n=>{const z=await pull(n);got.set(n[0]==="m"?n.replace(".bin",".astc"):n,n[0]==="m"?unrle(z,0):z);}));clearInterval(fill);$("fill").style.width="100%";
  // the engine brings its pictures in one bite at a time, and only when that bite has arrived
  C_Lab$on=true;C_Lab$body=false;en=new C_Engine(host);const proto=C_Engine.prototype,eat=proto.$load;let sent=false;
  // everything else comes in one at a time once you're playing, and is kept for when it's needed
  const rest=async o=>{const h=new Set(o);await new Promise(r=>setTimeout(r,4000));const a=en.art,use=new Uint32Array(a.words);for(let i=0;i<a.bits.length;i++)use[i%a.words]|=a.bits[i];for(let i=0;i<MAN.pages;i++)if((use[i>>5]>>>(i&31)&1)&&!h.has(i)&&!busy.has(i)&&db)try{await pull("a"+i+".bin");}catch(e){return;}};
  const want=e=>e.step===0?["new.bin","gear.bin","gear2.bin","gear3.bin","gear4.bin","gear5.bin","gear6.bin","gear7.bin","gear9.bin","new_s.bin","new_h.bin","newc.bin","newl.bin","swatn.bin","him.bin","him_c.bin","him_n.bin","tan.bin","tan_c.bin","tan_n.bin","nine.bin","nine_c.bin","nine_n.bin","dead.bin","dead_parts.bin","dead_parts_c.bin","dead_parts_m.bin","dead_parts_n.bin","g17.bin","g17_c.bin","g17_n.bin","bat.bin","bat_c.bin","bat_n.bin","m870.bin","m870_c.bin","m870_n.bin","ak12.bin","ak12_c.bin","ak12_n.bin","litter.bin","litter_c.bin","truck.bin","truck_c.bin","truck_n.bin"].find(n=>!got.has(n)):e.step<3?null:e.step<3+e.art.order.length?"p"+e.art.order[e.step-3]+".astc":null;
  proto.ripe=function(){const n=want(this);return!n||got.has(n);};proto.$load=function(){if(this.ripe()){eat.call(this);if(this.step===3&&!sent){sent=true;let t=0;for(const n in MAN.sz)if(n[0]!=="~"&&n[0]!=="a"&&!n.endsWith(".mp3"))t+=MAN.sz[n];for(const i of this.art.order)t+=MAN.sz["a"+i+".bin"];total=t;lane(Array.from(this.art.order,page));}if(this.loaded){got.delete("ground.bin");tidy();rest(this.art.order);}}if(!this.loaded)this.part=Math.min(.99,have/total);};
  const list=["new.bin","gear.bin","gear2.bin","gear3.bin","gear4.bin","gear5.bin","gear6.bin","gear7.bin","gear9.bin","new_s.bin","new_h.bin","newc.bin","newl.bin","swatn.bin","him.bin","him_c.bin","him_n.bin","tan.bin","tan_c.bin","tan_n.bin","nine.bin","nine_c.bin","nine_n.bin","dead.bin","dead_parts.bin","dead_parts_c.bin","dead_parts_m.bin","dead_parts_n.bin","g17.bin","g17_c.bin","g17_n.bin","bat.bin","bat_c.bin","bat_n.bin","m870.bin","m870_c.bin","m870_n.bin","ak12.bin","ak12_c.bin","ak12_n.bin","litter.bin","litter_c.bin","truck.bin","truck_c.bin","truck_n.bin"].map(plain);lane(list);
  if(TEST){window.DC={get en(){return en;},pump,fit,get have(){return have/total;},get dead(){return dead;}};}
  $("bar").style.display="none";$("note").style.display="none";$("go").style.display="block";
  await new Promise(r=>$("go").addEventListener("click",r,{once:true}));wake();awake();document.addEventListener("visibilitychange",awake);
  $("first").style.display="none";fit();en.$refresh(60);en.$init();en.$size(W,H);if(!TEST)requestAnimationFrame(tick);else window.DC.ready=true;}
open().catch(oops);}
