/* HELMSDESK LAYOUT BAND: the breaking wave between map and writing, with the size arrow and the flip button.
   HDWave(root,{map,band,list,key}): root is the flex box holding the three. The choice is kept on the viewer's own device. */
(()=>{
const CSS=`.wvM{z-index:0;container-type:size}.wvR:not(.wvS)>.wvM{height:var(--wv)!important}.wvB{position:relative;z-index:5;background:transparent!important}
.wvR:not(.wvS)>.wvB{padding-top:12px;padding-bottom:4px}.wvR:not(.wvS)>.wvL{padding-top:16px!important}
.wvC{position:absolute;z-index:4;pointer-events:none;display:block}
.wvH{position:absolute;z-index:6;display:grid;place-items:center;border-radius:22px;background:#0B5D73!important;color:#fff!important;border:2px solid #fff!important;padding:0;cursor:pointer;touch-action:none;box-shadow:0 2px 8px rgba(3,40,54,.35);transform:translate(-50%,-50%)}.wvH svg{width:24px;height:24px;display:block}
.wvH.a{width:72px;height:36px;cursor:ns-resize}.wvS>.wvH.a{width:36px;height:72px;cursor:ew-resize}.wvS>.wvH.a svg{transform:rotate(90deg)}.wvH.b{width:40px;height:40px}.wvS>.wvH.b svg{transform:rotate(-90deg)}.wvH::after{content:"";position:absolute;inset:-6px}
.wvH:focus-visible{outline:3px solid #FFC83D;outline-offset:2px}
.wvR .wvM #gCap{bottom:62px!important}.wvR .wvM #gTop{right:12px!important}.wvM h1{font-size:clamp(28px,15cqw,88px)!important}.wvS #itT,.wvS #ti{padding-right:22px}
.wvS{flex-direction:row!important}.wvS>.wvM{width:var(--wv)!important;height:100%!important}.wvS>.wvB{width:70px;height:100%;flex-direction:column;align-items:stretch!important;padding:calc(env(safe-area-inset-top) + 10px) 6px calc(env(safe-area-inset-bottom) + 10px) 14px!important;overflow:hidden auto;scrollbar-width:none}
.wvS #itN{flex-direction:column;overflow:hidden auto;padding:0;min-height:0}.wvS>.wvB button{min-width:0!important;padding:4px 2px!important;flex:0 0 auto!important}.wvS #itS{margin:10px 0 0!important;flex-direction:column;gap:0!important;font-size:13px;height:52px!important;justify-content:center}
.wvS>.wvL{padding-left:32px!important;padding-right:10px!important;padding-top:calc(env(safe-area-inset-top) + 4px)!important;container-type:inline-size;height:100%}
.wvS .wvM #gCap{bottom:146px!important}.wvS #sh{right:34px!important}.wvR.wvS .wvM #gTop{right:34px!important;top:calc(env(safe-area-inset-top) + 64px)!important}
@container (max-width:230px){#gCap{white-space:normal!important;width:80%;left:44%!important;border-radius:14px!important;padding:7px 8px!important;font-size:13px!important;text-align:center}.gSeg{flex-direction:column}}
@media(min-width:900px){.wvS>.wvB{width:104px;padding-left:22px!important}.wvS>.wvL{padding-left:56px!important;padding-right:36px!important}.wvS>.wvL>*{max-width:760px!important}.wvS article{padding-top:34px!important}}
@container (max-width:430px){.wvS article{grid-template-columns:1fr!important}.wvS article>*{grid-column:1!important;min-width:0}.wvS .itP,.wvS .ph{max-width:124px;margin-inline:auto}.wvS article dl{overflow-wrap:break-word}.wvS #list,.wvS #itL{font-size:16px}.wvS article dl{margin:18px 0 0 6px!important}.wvS article .c,.wvS .more div{grid-template-columns:1fr!important}.wvS .itK,.wvS #box{padding:12px 14px!important;font-size:14px!important}}`;
const FS=`precision highp float;uniform vec2 R;uniform float t,S,A,B,P;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+3.1));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
float cell(vec2 p,float k){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=h2(i+g);o=.5+.42*sin(k+6.283*o);float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
float bub(vec2 p,float k){vec2 i=floor(p),f=fract(p);float a=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=h2(i+g);float r=.22+.36*h1(i+g+9.);o=.5+.36*sin(k+6.283*o);a=max(a,1.-smoothstep(r*.72,r,length(g+o-f)));}return a;}
void main(){vec2 q=vec2(gl_FragCoord.x,R.y*P-gl_FragCoord.y)/P;if(S>.5)q=q.yx;float a=q.x,c=q.y,C=S>.5?R.x:R.y;
 float su=.5+.5*sin(t*.55+3.*ns(vec2(a*.006,t*.12)));
 vec2 w=vec2(fb(vec2(a,c)*.018+t*.10),fb(vec2(c,a)*.018-t*.08))-.5;
 float n1=fb(vec2(a*.021+t*.05,t*.16)),n2=fb(vec2(a*.026-t*.04,9.+t*.11));
 float d1=c-(A-4.-n1*n1*46.*(.45+.55*su)),d2=(B+2.+n2*22.*(1.-.45*su))-c;
 d1+=w.x*22.;d2+=w.y*20.;
 vec2 p=vec2(a,c+t*3.)+w*26.;
 float l1=1.-smoothstep(.0,.34,cell(p*.062,t*.5)),l2=1.-smoothstep(.0,.30,cell(p*.135+5.,t*.7));
 float lace=max(l1,l2*.8),de=min(smoothstep(-20.,16.,d1),smoothstep(-22.,14.,d2));
 float bb=max(bub(p*.085,t*.45),bub(p*.17+3.,t*.6)*.9),mn=min(d1,d2);float al=smoothstep(.42,.70,de*1.05+(bb*.42+lace*.16)*smoothstep(0.,.22,de)-.14+.12*smoothstep(4.,14.,mn));al=max(al,.38*smoothstep(-26.,6.,mn)*(.55+.45*fb(p*.09)));al*=smoothstep(0.,10.,C-c)*smoothstep(0.,10.,c);
 float bil=fb(p*.05+vec2(0.,t*.2)),vein=(1.-lace)*.5+bil*.7;
 float mid=smoothstep(0.,14.,min(c-A,B-c));
 vec3 col=mix(vec3(.66,.88,.91),vec3(1.),clamp(.34+lace*.42+bil*.62+mid*.34,0.,1.));
 float sp=0.;for(int i=0;i<3;i++){float k=float(i),z=5.+k*3.;vec2 u=vec2(a+k*31.,c+t*(16.-k*4.));vec2 id=floor(u/z),f=fract(u/z)-.5;float r=h1(id+k*17.);float hgt=-d1/(34.*(.35+su*.75)*(0.5+n1));float on=step(.80+.2*clamp(hgt,0.,1.),r)*step(hgt,1.)*smoothstep(-2.,6.,-d1);vec2 o=(h2(id+4.)-.5)*.5;sp=max(sp,on*(1.-smoothstep(.13,.30,length(f-o)))*(.95-hgt*.4));}
 al=max(al,sp);col=mix(col,vec3(1.),sp);
 gl_FragColor=vec4(col*al,al);}`;
const wave=(cv,box)=>{const g=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false});if(!g)return null;const sh=(k,s)=>{const o=g.createShader(k);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(o));return o},p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,'attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(p);g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(p,0,'v');g.vertexAttribPointer(g.getAttribLocation(p,'v'),2,g.FLOAT,false,0,0);const U=n=>g.getUniformLocation(p,n),u={R:U('R'),t:U('t'),S:U('S'),A:U('A'),B:U('B'),P:U('P')};
 return t=>{const b=box(),D=Math.min(1.5,devicePixelRatio||1),W=Math.round(b.w*D),H=Math.round(b.h*D);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}g.viewport(0,0,W,H);g.uniform2f(u.R,b.w,b.h);g.uniform1f(u.t,t);g.uniform1f(u.S,b.s?1:0);g.uniform1f(u.A,b.a);g.uniform1f(u.B,b.b);g.uniform1f(u.P,D);g.drawArrays(g.TRIANGLES,0,3)}};
window.HDWave=(root,o)=>{const {map,band,list}=o,tabs=o.tabs||band,K='hd_view'+(innerWidth>=900?'_pc':'');if(!document.getElementById('wvCss'))document.head.insertAdjacentHTML('beforeend',`<style id="wvCss">${CSS}</style>`);
 const wide=innerWidth>=900&&innerWidth>innerHeight;/* a computer opens side by side, a phone with the map on top */let st={v:46,h:wide?56:32,s:wide?1:0};try{st={...st,...JSON.parse(localStorage.getItem(K)||'{}')}}catch(_){}const keep=()=>{try{localStorage.setItem(K,JSON.stringify(st))}catch(_){}};
 root.classList.add('wvR');map.classList.add('wvM');band.classList.add('wvB');list.classList.add('wvL');
 const cv=document.createElement('canvas');cv.className='wvC';cv.setAttribute('aria-hidden','true');band.before(cv);
 band.insertAdjacentHTML('afterend',`<button class="wvH a" role="slider" aria-label="Map size" aria-valuemin="18" aria-valuemax="74"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M7.500 7.500L12 3l4.500 4.500M7.500 16.500L12 21l4.500-4.500"/></svg></button><button class="wvH b"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" aria-hidden="true"><rect x="3.500" y="3.500" width="17" height="17" rx="3"/><path d="M3.500 11h17"/><path d="M4 7.200h16" stroke-width="6.500" opacity=".45"/></svg></button>`);
 const a=root.querySelector('.wvH.a'),b=root.querySelector('.wvH.b'),O1=60,O2=46;let bx={w:1,h:1,a:0,b:1,s:0};
 const lay=()=>{const r=root.getBoundingClientRect(),q=band.getBoundingClientRect(),x=q.left-r.left,y=q.top-r.top,s=st.s,y0=Math.max(0,y-O1),x0=Math.max(0,x-O1);
  if(s){Object.assign(cv.style,{left:x0+'px',top:0,width:q.right-r.left+O2-x0+'px',height:r.height+'px'});bx={w:q.width+x-x0+O2,h:r.height,a:x-x0+4,b:x-x0+q.width,s};a.style.left=x-4+'px';a.style.top=r.height/2+'px';b.style.left=x-4+'px';b.style.top=r.height-112+'px'}
  else{Object.assign(cv.style,{left:0,top:y0+'px',width:r.width+'px',height:q.height+y-y0+O2+'px'});bx={w:r.width,h:q.height+y-y0+O2,a:y-y0+4,b:y-y0+q.height,s};a.style.left=r.width/2+'px';a.style.top=y-4+'px';b.style.left=r.width-34+'px';b.style.top=y-6+'px'}still&&paint&&paint(4)};
 const set=()=>{root.classList.toggle('wvS',!!st.s);const n=st.s?st.h:st.v;root.style.setProperty('--wv',st.s?n+'%':n+'vh');if(!st.s&&window.CSS&&window.CSS.supports('height','1dvh'))root.style.setProperty('--wv',n+'dvh');a.setAttribute('aria-valuenow',Math.round(n));a.setAttribute('aria-orientation',st.s?'horizontal':'vertical');b.setAttribute('aria-label',st.s?'Put the map on top':'Put the map on the left');b.title=b.getAttribute('aria-label');lay()};
 const lim=n=>st.s?Math.max(20,Math.min(66,100-(wide?420:230)/root.clientWidth*100,n)):Math.max(18,Math.min(74,n)),put=n=>{st[st.s?'h':'v']=lim(n);set()};
 const refit=()=>setTimeout(()=>{const S=window.HDGuest&&HDGuest._s;if(!S)return;S.map2&&S.map2.day(S.i);S.map3&&S.map3.day(S.i<0?-1:S.i)},60);
 const back=()=>{const c=tabs.querySelector('[aria-pressed=true]');c&&setTimeout(()=>c.click(),80)};
 let dn=null;a.onpointerdown=e=>{a.setPointerCapture(e.pointerId);dn={x:e.clientX,y:e.clientY,m:0}};a.onpointermove=e=>{if(!dn)return;if(Math.hypot(e.clientX-dn.x,e.clientY-dn.y)>6)dn.m=1;if(dn.m){const r=root.getBoundingClientRect();put(st.s?(e.clientX+4-r.left)/r.width*100:(e.clientY+4-r.top)/r.height*100)}};
 const up=e=>{if(!dn)return;const m=dn.m;dn=null;if(!m&&e.type==='pointerup')step();else{keep();refit()}};a.onpointerup=a.onpointercancel=up;
 const step=()=>{const z=st.s?(wide?[56,66,36]:[32,46,22]):[46,68,24],n=st.s?st.h:st.v;let i=0,d=1e9;z.forEach((v,k)=>{if(Math.abs(v-n)<d){d=Math.abs(v-n);i=k}});put(z[(i+1)%3]);keep();refit()};
 a.onkeydown=e=>{const k=e.key,n=st.s?st.h:st.v;if(/Arrow(Up|Left)/.test(k))put(n-4);else if(/Arrow(Down|Right)/.test(k))put(n+4);else if(k==='Enter'||k===' ')step();else return;e.preventDefault();e.stopPropagation();keep();refit()};
 b.onclick=()=>{st.s=st.s?0:1;set();keep();refit();back()};
 /* a numbered circle on the map also opens its day in the writing */
 map.addEventListener('click',e=>{const n=e.target.closest('.nP');if(!n||!e.isTrusted||n.classList.contains('big'))return;const i=[...map.querySelectorAll('.nP')].indexOf(n),t=tabs.querySelectorAll('button[data-i]')[i];if(!t)return;e.stopPropagation();t.click();for(const w of[180,420,800])setTimeout(()=>n.isConnected&&t.getAttribute('aria-pressed')==='true'&&!map.querySelector('.nP.big')&&n.click(),w)},true);
 new MutationObserver(()=>{if(!st.s)return;const c=tabs.querySelector('[aria-pressed=true]');if(c)tabs.scrollTo({top:c.offsetTop-tabs.offsetTop*(tabs!==band)-tabs.clientHeight/2+30,behavior:'smooth'})}).observe(tabs,{subtree:true,attributeFilter:['aria-pressed']});
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches;let paint=null;try{paint=wave(cv,()=>bx)}catch(e){console.warn('wave',e)}const plain=()=>{paint=null;cv.remove();band.style.setProperty('background','#fff','important')};if(!paint)plain();else cv.addEventListener('webglcontextlost',plain);
 new ResizeObserver(lay).observe(root);new ResizeObserver(lay).observe(band);set();
 let last=0;const loop=n=>{if(!paint||!cv.isConnected)return;if(n-last>32){last=n;paint(n/1000)}requestAnimationFrame(loop)};if(still)paint&&paint(4);else requestAnimationFrame(loop);
 return{set:s=>{Object.assign(st,s);set()},get st(){return st}}};
})();
