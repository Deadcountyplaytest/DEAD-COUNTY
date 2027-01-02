// What the engine leans on, in the browser: small stand-ins for the few Java things it uses, and the graphics bridge.
const hyp=(a,b)=>Math.sqrt(a*a+b*b),nano=()=>performance.now()*1e6,nul=n=>new Array(n).fill(null),acopy=(a,i,b,j,n)=>{if(a===b)b.copyWithin(j,i,i+n);else for(let k=0;k<n;k++)b[j+k]=a[i+k];};
const jf=v=>{v=Number.isInteger(v)?v:+v.toPrecision(7);return Number.isInteger(v)?v+".0":""+v;};
const J={bitCount(v){let n=0;for(v>>>=0;v;v&=v-1)n++;return n;},toHexString:v=>(v>>>0).toString(16),copyOf(a,n){if(Array.isArray(a)){const c=a.slice(0,n);while(c.length<n)c.push(null);return c;}const b=new a.constructor(n);b.set(a.subarray(0,Math.min(n,a.length)));return b;},valueOf:v=>""+v};
class J_RuntimeException extends Error{constructor(m){super(m);}}
class J_StringBuilder{constructor(){this.s="";}append(v){this.s+=v;return this;}toString(){return this.s;}setLength(n){this.s=this.s.substring(0,n);}charCodeAt(i){return this.s.charCodeAt(i);}get length(){return this.s.length;}}
class J_HashMap{constructor(){this.m=new Map();}get(k){const v=this.m.get(k);return v===undefined?null:v;}put(k,v){this.m.set(k,v);}}
class ByteBuffer{
  constructor(u){this.u=u;this.v=new DataView(u.buffer,u.byteOffset,u.byteLength);this.p=0;this.l=u.length;}
  static wrap(a){return new ByteBuffer(new Uint8Array(a.buffer,a.byteOffset,a.length));}array(){return new Int8Array(this.u.buffer,this.u.byteOffset,this.u.length);}putInt(i,v){this.v.setInt32(i,v,true);return this;}
  static allocateDirect(n){return new ByteBuffer(new Uint8Array(n));}
  order(){return this;}position(n){if(n===undefined)return this.p;this.p=n;return this;}limit(n){if(n===undefined)return this.l;this.l=n;return this;}
  remaining(){return this.l-this.p;}duplicate(){const b=new ByteBuffer(this.u);b.p=this.p;b.l=this.l;return b;}slice(){return new ByteBuffer(this.u.subarray(this.p,this.l));}
  get(i){if(typeof i==="object"){i.set(this.u.subarray(this.p,this.p+i.length));this.p+=i.length;return this;}return this.v.getInt8(i===undefined?this.p++:i);}getInt(i){if(i!==undefined)return this.v.getInt32(i,true);const r=this.v.getInt32(this.p,true);this.p+=4;return r;}
  getFloat(i){if(i!==undefined)return this.v.getFloat32(i,true);const r=this.v.getFloat32(this.p,true);this.p+=4;return r;}getShort(){const r=this.v.getInt16(this.p,true);this.p+=2;return r;}
  asFloatBuffer(){return new FloatBuffer(new Float32Array(this.u.buffer,this.u.byteOffset,this.u.length>>2));}
  bytes(){return this.u.subarray(this.p,this.l);}clear(){this.p=0;this.l=this.u.length;return this;}flip(){this.l=this.p;this.p=0;return this;}put(a,o,n){if(typeof a==="number"){this.u[a]=o;return this;}this.u.set(a.subarray(o,o+n),this.p);this.p+=n;return this;}
}
const ByteOrder={nativeOrder:()=>0};
class FloatBuffer{remaining(){return this.l-this.p;}constructor(a){this.a=a;this.p=0;this.l=a.length;}clear(){this.p=0;this.l=this.a.length;return this;}flip(){this.l=this.p;this.p=0;return this;}put(a,o,n){if(typeof a==="number"){if(o===undefined)this.a[this.p++]=a;else this.a[a]=o;return this;}if(o===undefined){o=0;n=a.length;}this.a.set(o===0&&n===a.length?a:a.subarray(o,o+n),this.p);this.p+=n;return this;}position(n){this.p=n;return this;}}
// the same dice as the app rolls: a 64-bit number kept in two halves
function rnd(g){if(g.seed>=0){const s=g.seed;g._l=s%4294967296|0;g._h=s/4294967296|0;g.seed=-1;}let h=g._h,l=g._l;
  h^=h<<13|l>>>19;l^=l<<13;l^=l>>>7|h<<25;h^=h>>>7;h^=h<<17|l>>>15;l^=l<<17;g._h=h;g._l=l;return(h>>>8)/16777216;}

// ---- finding the way: a slice of it every picture, so nothing ever stutters
const C_Paths$DX=new Int32Array([1,1,0,-1,-1,-1,0,1]),C_Paths$DY=new Int32Array([0,1,1,1,0,-1,-1,-1]);
class C_Paths{
  constructor(w){this.w=w;const n=w.stream?C_Land$TF*C_Land$TF:w.fw*w.fh;this.dir=new Int8Array(n).fill(-1);this.spare=new Int8Array(n);this.q=new Int32Array(n*2);this.dist=new Int32Array(n);this.want=-1;this.done=-1;this.busy=false;this.rest=0;}
  $start(){}$end(){}$again(){this.redo=true;}
  $target(x,y){const w=this.w;this.want=w.$fq(C_World.$cl((x-w.x0)/C_World$FC|0,w.fw),C_World.$cl((y-w.y0)/C_World$FC|0,w.fh));}
  // the same on a map that's only partly in memory: the window is wrapped round, so places are counted from its corner
  around(ms){const w=this.w,W=C_Land$TF,q=this.q,dist=this.dist,o=this.spare,wall=w.wall,ins=w.ins,link=w.link,Q=q.length;
    if(!this.busy){if(this.want<0||this.want===this.done&&!this.redo||--this.rest>0)return;this.redo=false;this.busy=true;o.fill(-1);dist.fill(2147483647);this.a=0;this.b=1;const c=this.c=this.want;q[0]=c;dist[c]=0;o[c]=8;const L=w.land,F=C_Land$F;this.rx=L.ox*F%W;this.ry=L.oy*F%W;this.ex=Math.min(W,w.fw-L.ox*F);this.ey=Math.min(W,w.fh-L.oy*F);}
    let a=this.a,b=this.b;const c=this.c,rx=this.rx,ry=this.ry,ex=this.ex,ey=this.ey,end=performance.now()+ms;
    for(let n=0;a!==b;){if((++n&511)===0&&performance.now()>end){this.a=a;this.b=b;return;}
      const k=q[a++];if(a===Q)a=0;const kx=k%W,ky=k/W|0,d=dist[k];if(d>900)continue;let x=kx-rx,y=ky-ry;if(x<0)x+=W;if(y<0)y+=W;
      for(let i=0;i<8;i++){const X=x+C_Paths$DX[i],Y=y+C_Paths$DY[i];if(X<0||Y<0||X>=ex||Y>=ey)continue;let mx=kx+C_Paths$DX[i],my=ky+C_Paths$DY[i];if(mx<0)mx+=W;else if(mx>=W)mx-=W;if(my<0)my+=W;else if(my>=W)my-=W;const m=my*W+mx;if(wall[m])continue;
        if(k===c&&wall[c]){if(dist[m]>5){dist[m]=5;o[m]=i+4&7;q[b++]=m;if(b===Q)b=0;}continue;}
        const dg=i&1;if(ins[k]||ins[m]){if(!((ins[k]?link[k]>>i:link[m]>>(i+4&7))&1))continue;}else if(dg&&(wall[ky*W+mx]||wall[my*W+kx]))continue;const e=d+(dg?7:5);if(e<dist[m]){dist[m]=e;o[m]=i+4&7;q[b++]=m;if(b===Q)b=0;if(b===a)b=(b-1+Q)%Q;}}}
    this.spare=this.dir;this.dir=o;this.done=c;this.busy=false;this.rest=4;}
  step(ms){if(this.w.stream)return this.around(ms);const w=this.w,W=w.fw,H=w.fh,q=this.q,dist=this.dist,o=this.spare,wall=w.wall,MX=2147483647,Q=q.length;
    if(!this.busy){if(this.want<0||this.want===this.done&&!this.redo||--this.rest>0)return;this.redo=false;this.busy=true;o.fill(-1);dist.fill(MX);this.a=0;this.b=1;this.c=this.want;q[0]=this.c;dist[this.c]=0;o[this.c]=8;if(wall[this.c])for(let i=0;i<8;i++){const m=this.c+C_Paths$DY[i]*W+C_Paths$DX[i];if(m>=0&&m<W*H&&!wall[m]){dist[m]=5;o[m]=i+4&7;q[this.b++]=m;}}}
    let a=this.a,b=this.b;const end=performance.now()+ms;
    for(let cnt=0;a!==b;){if((++cnt&511)===0&&performance.now()>end){this.a=a;this.b=b;return;}
      const k=q[a++];if(a===Q)a=0;const x=k%W,y=k/W|0,d=dist[k];if(d>900)continue;
      for(let i=0;i<8;i++){const X=x+C_Paths$DX[i],Y=y+C_Paths$DY[i];if(X<0||Y<0||X>=W||Y>=H)continue;const m=Y*W+X;if(wall[m])continue;const dg=i&1;if(w.ins[k]||w.ins[m]){if(!((w.ins[k]?w.link[k]>>i:w.link[m]>>(i+4&7))&1))continue;}else if(dg&&(wall[y*W+X]||wall[Y*W+x]))continue;const e=d+(dg?7:5);if(e<dist[m]){dist[m]=e;o[m]=i+4&7;q[b++]=m;if(b===Q)b=0;if(b===a)b=(b-1+Q)%Q;}}}
    this.spare=this.dir;this.dir=o;this.done=this.c;this.busy=false;this.rest=4;}
}

// ---- graphics: the engine speaks in numbers, the browser hands out objects, so there's a drawer for each kind
let gl=null;const GL={GL_VERTEX_SHADER:35633,GL_FRAGMENT_SHADER:35632};
function glStart(c){gl=c;const tex=[null],fb=[null],vao=[null],buf=[null],sh=[null],pr=[null],un=[null];let ext="",cur=0;const put=(t,o)=>t.push(o)-1,gen=(t,f)=>(n,a,o)=>{for(let i=0;i<n;i++)a[o+i]=put(t,f());},del=(t,f)=>(n,a,o)=>{for(let i=0;i<n;i++){const k=a[o+i];if(t[k]){f(t[k]);t[k]=null;}}};
  if(gl.getExtension("EXT_color_buffer_float")||gl.getExtension("EXT_color_buffer_half_float"))ext="GL_EXT_color_buffer_half_float";
  const sub=new Array(4);
  Object.assign(GL,{glActiveTexture:u=>gl.activeTexture(u),glAttachShader:(p,s)=>gl.attachShader(pr[p],sh[s]),glBindBuffer:(t,b)=>gl.bindBuffer(t,buf[b]),glBindFramebuffer:(t,f)=>gl.bindFramebuffer(t,fb[f]),glBindTexture:(t,x)=>gl.bindTexture(t,tex[x]),glBindVertexArray:v=>gl.bindVertexArray(vao[v]),glBlendFunc:(a,b)=>gl.blendFunc(a,b),
    glBufferData:(t,n,f,u)=>{if(n===0)gl.bufferData(t,4,u);else gl.bufferData(t,f.a||f.bytes(),u,0,f.a?n>>2:n);},glCheckFramebufferStatus:t=>gl.checkFramebufferStatus(t),glClear:m=>gl.clear(m),glClearColor:(r,g,b,a)=>gl.clearColor(r,g,b,a),glCompileShader:s=>gl.compileShader(sh[s]),
    glCompressedTexSubImage2D:(t,l,x,y,w,h,f,n,b)=>gl.compressedTexSubImage2D(t,l,x,y,w,h,f,b.bytes()),glCompressedTexSubImage3D:(t,l,x,y,z,w,h,d,f,n,b)=>gl.compressedTexSubImage3D(t,l,x,y,z,w,h,d,f,b.bytes()),
    glCreateProgram:()=>put(pr,gl.createProgram()),glCreateShader:t=>put(sh,gl.createShader(t)),glDeleteFramebuffers:del(fb,o=>gl.deleteFramebuffer(o)),glDeleteTextures:del(tex,o=>gl.deleteTexture(o)),glGenBuffers:gen(buf,()=>gl.createBuffer()),glGenFramebuffers:gen(fb,()=>gl.createFramebuffer()),glGenTextures:gen(tex,()=>gl.createTexture()),glGenVertexArrays:gen(vao,()=>gl.createVertexArray()),
    glDisable:c=>gl.disable(c),glEnable:c=>gl.enable(c),glUniform4fv:(u,n,b)=>{if(u>0)gl.uniform4fv(un[u],b.a,b.p,n*4);},glClearBufferfv:(k,i,a,o)=>gl.clearBufferfv(k,i,a,o),glColorMask:(r,g,b,a)=>gl.colorMask(r,g,b,a),glDrawElements:(m,n,t,o)=>gl.drawElements(m,n,t,o),glDrawArrays:(m,f,n)=>gl.drawArrays(m,f,n),glReadPixels:(x,y,w,h,f,t,b)=>gl.readPixels(x,y,w,h,f,t,b.u),glDrawArraysInstanced:(m,f,n,k)=>{if(k>0)gl.drawArraysInstanced(m,f,n,k);},glDrawBuffers:(n,a,o)=>gl.drawBuffers(Array.from(a.subarray(o,o+n))),glEnableVertexAttribArray:i=>gl.enableVertexAttribArray(i),
    glFramebufferTexture2D:(t,a,x,i,l)=>gl.framebufferTexture2D(t,a,x,tex[i],l),glFramebufferTextureLayer:(t,a,x,l,z)=>gl.framebufferTextureLayer(t,a,tex[x],l,z),glGetError:()=>gl.getError(),glGetProgramInfoLog:p=>gl.getProgramInfoLog(pr[p]),glGetShaderInfoLog:s=>gl.getShaderInfoLog(sh[s]),glGetProgramiv:(p,k,a,o)=>{a[o]=gl.getProgramParameter(pr[p],k)?1:0;},glGetShaderiv:(s,k,a,o)=>{a[o]=gl.getShaderParameter(sh[s],k)?1:0;},
    glGetString:n=>n===0x1F03?ext:"WebGL2",glGetUniformLocation:(p,n)=>{const l=gl.getUniformLocation(pr[p],n);return l?put(un,l):-1;},glInvalidateFramebuffer:(t,n,a,o)=>{const k=n-1;(sub[k]||(sub[k]=new Array(n)));for(let i=0;i<n;i++)sub[k][i]=a[o+i];gl.invalidateFramebuffer(t,sub[k]);},glLinkProgram:p=>gl.linkProgram(pr[p]),glPixelStorei:(a,b)=>gl.pixelStorei(a,b),glShaderSource:(s,t)=>gl.shaderSource(sh[s],t),
    glTexImage2D:(t,l,i,w,h,b,f,y,d)=>gl.texImage2D(t,l,i,w,h,b,f,y,d?y===0x1406?d.a:d.bytes():null),glTexParameteri:(t,k,v)=>gl.texParameteri(t,k,v),glTexStorage2D:(t,l,f,w,h)=>gl.texStorage2D(t,l,f,w,h),glTexStorage3D:(t,l,f,w,h,d)=>gl.texStorage3D(t,l,f,w,h,d),glTexSubImage3D:(t,l,x,y,z,w,h,d,f,k,b)=>gl.texSubImage3D(t,l,x,y,z,w,h,d,f,k,b.bytes()),glTexSubImage2D:(t,l,x,y,w,h,f,k,b)=>gl.texSubImage2D(t,l,x,y,w,h,f,k,b.a||b.bytes()),
    glUniform1f:(u,a)=>{if(u>0)gl.uniform1f(un[u],a);},glUniform1i:(u,a)=>{if(u>0)gl.uniform1i(un[u],a);},glUniform2f:(u,a,b)=>{if(u>0)gl.uniform2f(un[u],a,b);},glUniform3f:(u,a,b,c)=>{if(u>0)gl.uniform3f(un[u],a,b,c);},glUniform4f:(u,a,b,c,d)=>{if(u>0)gl.uniform4f(un[u],a,b,c,d);},
    glUseProgram:p=>gl.useProgram(pr[p]),glVertexAttribDivisor:(i,d)=>gl.vertexAttribDivisor(i,d),glVertexAttribPointer:(i,n,t,z,s,o)=>gl.vertexAttribPointer(i,n,t,z,s,o),glViewport:(x,y,w,h)=>gl.viewport(x,y,w,h),glScissor:(a,b,c,d)=>gl.scissor(a,b,c,d),glBeginQuery(){},glEndQuery(){},glGenQueries(){},glGetQueryObjectuiv(){}});}

class J_Random{constructor(s){this.s=(BigInt(s)^25214903917n)&281474976710655n;}next(b){this.s=(this.s*25214903917n+11n)&281474976710655n;return Number(BigInt.asIntN(32,this.s>>BigInt(48-b)));}nextInt(n){if(n===undefined)return this.next(32);if((n&-n)===n)return Number((BigInt(n)*BigInt(this.next(31)))>>31n);let b,v;do{b=this.next(31);v=b%n;}while(b-v+(n-1)>2147483647);return v;}nextFloat(){return this.next(24)/16777216;}nextDouble(){return(this.next(26)*134217728+this.next(27))/9007199254740992;}}
