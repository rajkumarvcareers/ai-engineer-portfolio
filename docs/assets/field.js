// Parametric, twisted toroidal surface sampled in strands.
export function render(canvas, motion){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
 let seed=73;const rand=()=>((seed=seed*16807%2147483647)/2147483647),tau=Math.PI*2;
 const mobile=innerWidth<760,low=mobile||navigator.hardwareConcurrency<5;
 const strands=mobile?120:low?75:152, samples=mobile?330:low?230:420;
 const points=[],edges=[],nodes=[];
 function sample(u,v,j=0){
  const r=.34+.087*Math.sin(u*3+.5)+.04*Math.cos(u*5),a=v+u*2+.55*Math.sin(3*u),rho=.626+r*Math.cos(a)+.055*Math.sin(3*u)+j;
  return [rho*Math.cos(u),rho*Math.sin(u),r*Math.sin(a)+.24*Math.sin(2*u+.4),.5+.5*Math.sin(u+.45*v),u];
 }
 for(let i=0;i<strands;i++){
  let v=tau*(i/strands)+.014*rand(),n=samples;
  for(let k=0;k<n;k++){
   const u=tau*(k+rand()*.45)/n;
   points.push(...sample(u,v,.008*(rand()-.5)),.7+rand()*.8,.26+.54*rand());
  }
 }
 for(let i=0;i<540;i++){
  let p=sample(rand()*tau,rand()*tau,.24*(rand()-.5));
  for(let q of nodes.slice(-90))if(Math.hypot(...p.slice(0,3).map((x,k)=>x-q[k]))<.245)edges.push(...q,1,.35,...p,1,.35);
  nodes.push(p);points.push(...p,1.4+rand()*3,1);
 }
 for(let i=0;i<2100;i++){
  const u=rand()*tau,r=.7+rand()*.99;
  points.push(r*Math.cos(u),r*Math.sin(u),rand()-.5,rand(),u,.5+rand()*1.8,rand()*.62);
 }
 function fallback(){
  let c=document.createElement('canvas');canvas.replaceWith(c);c.width=c.height=960;
  let ctx=c.getContext('2d');ctx.translate(480,480);ctx.rotate(-.43);
  for(let i=0;i<points.length;i+=7){ctx.globalAlpha=Math.min(1,points[i+6]*(mobile?1.24:1));ctx.fillStyle=points[i+3]>.5?'#ac86ff':'#669aff';ctx.fillRect(points[i]*375,(points[i+1]*.8+points[i+2]*.6)*375,points[i+5]*(mobile?1.93:1.35),points[i+5]*(mobile?1.93:1.35))}
  ctx.globalAlpha=.32;ctx.strokeStyle='#beb5ff';ctx.lineWidth=1;
  const xy=i=>[edges[i]*375,(edges[i+1]*.8+edges[i+2]*.6)*375];
  ctx.beginPath();for(let i=0;i<edges.length;i+=14){ctx.moveTo(...xy(i));ctx.lineTo(...xy(i+7))}ctx.stroke();
  const layer=c.cloneNode();layer.getContext('2d').drawImage(c,0,0);
  ctx.resetTransform();ctx.globalAlpha=1;
  let visible=true,frame,time=0,prev=0,x=0,y=0;
  c.onpointermove=e=>{const b=c.getBoundingClientRect();x=(e.clientX-b.left)/b.width-.5;y=(e.clientY-b.top)/b.height-.5};
  c.onpointerleave=()=>x=y=0;c.style.transition='transform .45s ease-out';
  function paint(now=0){
   cancelAnimationFrame(frame);if(!visible||document.hidden||!motion.on)return;
   frame=requestAnimationFrame(paint);if(now-prev<48)return;
   time+=Math.min(.08,(now-prev)/1000);prev=now;
   c.style.transform='perspective(900px) rotateX('+(-y*23)+'deg) rotateY('+(x*24)+'deg) rotate('+(Math.sin(time*.22)*9+scrollY*.025)+'deg)';
   ctx.clearRect(0,0,960,960);ctx.drawImage(layer,0,0);
   ctx.save();ctx.translate(480,480);ctx.rotate(-.43);ctx.fillStyle='#effaff';ctx.shadowColor='#927bff';ctx.shadowBlur=8;
   for(let i=0;i<edges.length;i+=14*9){const [a,b]=xy(i),[d,e]=xy(i+7),f=(time*.42+i*.137)%1;ctx.beginPath();ctx.arc(a+(d-a)*f,b+(e-b)*f,2.6*Math.sin(f*Math.PI),0,tau);ctx.fill()}
   ctx.restore()
  }
  motion.draw=()=>paint();document.addEventListener('visibilitychange',motion.draw);new IntersectionObserver(([e])=>{visible=e.isIntersecting;paint()}).observe(c);paint()
 }
 if(!gl){fallback();return}
 const program=gl.createProgram();
 function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(program,s)}
 try{
 shader(gl.VERTEX_SHADER,`
 attribute vec3 p; attribute vec4 info;
 uniform float t,scroll,dpr,light;uniform vec2 mouse;
 varying vec4 tint;
 mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 void main(){
 vec3 q=p;q.xy*=1.+.035*sin(5.*info.y+t*.65+q.z*6.);
 q.xy=rot(t*.074+scroll*.52)*q.xy;
 q.yz=rot(.66+.16*sin(t*.27)+mouse.y*.32)*q.yz;
 q.xz=rot(.24+mouse.x*.38)*q.xz;
 q.xy=rot(.43)*q.xy;
 vec2 pos=q.xy*(.744+.09*scroll)/(1.-.22*q.z);
 vec2 delta=mouse-pos;
 pos+=delta*exp(-8.*dot(delta,delta))*(.17+.12*sin(t*1.3)-.55*exp(-65.*dot(delta,delta)));
 gl_Position=vec4(pos,0.,1.);
 float pulse=pow(max(0.,cos(info.y*3.-t*1.6+q.z*3.)),18.);
 float nearZ=clamp(.58+.56*q.z,.17,1.);
 gl_PointSize=max(1.,info.z*dpr*(.68+.59*nearZ+.35*pulse));
 vec3 color=mix(vec3(.24,.48,1.),vec3(.71,.33,1.),clamp(.46-pos.x*.61+pos.y*.47,0.,1.));
 color=mix(color,vec3(.61,.96,1.),.51*info.x*info.x);
 color+=.38*pulse+max(info.z-1.6,0.)*.46;
 tint=vec4(mix(color,color*.62,light),info.w*nearZ*(.76+.57*pulse));
 }`);
 shader(gl.FRAGMENT_SHADER,`precision mediump float;varying vec4 tint;uniform float line;
 void main(){float a=line>.5?1.:1.-smoothstep(.26,.5,length(gl_PointCoord-.5));gl_FragColor=vec4(tint.rgb,tint.a*a);}`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('link')
 }catch(e){fallback();return}
 gl.useProgram(program);gl.enable(gl.BLEND);
 const data=new Float32Array([...edges,...points]);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
 for(let [name,count,offset] of [['p',3,0],['info',4,12]]){let l=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,count,gl.FLOAT,false,28,offset)}
 const loc=Object.fromEntries(['t','mouse','dpr','scroll','line','light'].map(k=>[k,gl.getUniformLocation(program,k)]));
 let x=0,y=0,tx=0,ty=0,t=0,last=0,id,show=true;
 canvas.onpointermove=e=>{let b=canvas.getBoundingClientRect();tx=2*(e.clientX-b.left)/b.width-1;ty=1-2*(e.clientY-b.top)/b.height};canvas.onpointerleave=()=>tx=ty=0;
 function draw(now=0){
 cancelAnimationFrame(id);if(!show||document.hidden)return;
 if(motion.on)id=requestAnimationFrame(draw);
 if(now&&now-last<(low?32:16))return;
 if(motion.on&&now)t+=Math.min(.05,(now-last)/1000);
 last=now;
 let light=+(document.documentElement.dataset.theme==='light');
 gl.blendFunc(gl.SRC_ALPHA,light?gl.ONE_MINUS_SRC_ALPHA:gl.ONE);
 gl.clearColor(light,light,light,0);gl.clear(gl.COLOR_BUFFER_BIT);
 x+=(tx-x)*.065;y+=(ty-y)*.065;
 gl.uniform2f(loc.mouse,x,y);gl.uniform1f(loc.t,t);gl.uniform1f(loc.light,light);gl.uniform1f(loc.scroll,motion.on?Math.min(scrollY/700,1):0);
 gl.uniform1f(loc.dpr,canvas.width/(mobile?415:560));
 gl.uniform1f(loc.line,1);gl.drawArrays(gl.LINES,0,edges.length/7);gl.uniform1f(loc.line,0);gl.drawArrays(gl.POINTS,edges.length/7,points.length/7)
 }
 new ResizeObserver(()=>{canvas.width=canvas.height=Math.min(mobile?1100:low?850:1550,canvas.clientWidth*(mobile?Math.min(3,Math.max(2,devicePixelRatio)):Math.min(2,devicePixelRatio)));gl.viewport(0,0,canvas.width,canvas.height);draw()}).observe(canvas);
 new IntersectionObserver(([e])=>{show=e.isIntersecting;draw()}).observe(canvas);
 document.addEventListener('visibilitychange',()=>draw());motion.draw=()=>draw();draw()
}
