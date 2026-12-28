const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),motion={on:!reduce.matches};
const pause=$('#pause'),phase=$('#phase');
function sync(){
 document.body.classList.toggle('still',!motion.on);pause.textContent=motion.on?'Ⅱ':'▷';pause.setAttribute('aria-label',motion.on?'Pause motion':'Play motion');motion.draw?.()
}
pause.hidden=false;sync();pause.onclick=()=>{motion.on=!motion.on;sync()};
reduce.onchange=()=>{motion.on=!reduce.matches;sync()};
$('.theme').addEventListener('click',()=>motion.draw?.());
new IntersectionObserver(([e],observer)=>{
 if(e.isIntersecting){observer.disconnect();import('./field.js').then(m=>{m.render($('#field'),motion);phase.textContent='Neural field';phase.classList.add('ready')}).catch(()=>{$('.art').hidden=true})}
}).observe($('.art'));
const groups=all('.skill-card'),list=$('.skill-grid'),panel=$('#explore'),map=$('#map'),info=$('#inspector'),buttons=all('#modes button');
const titles=['Generative AI','Backend','AWS cloud','Vector search','DevOps','Evaluation','Data & NLP','Engineering'];
const descriptions=[
'LangGraph coordinates tool calls and shared state. Bedrock and Azure OpenAI provide model inference.',
'FastAPI serves asynchronous requests. Pydantic validates outputs and Redis caches repeated queries.',
'S3, Lambda and SQS automate document ingestion. ECS and EKS host containerized services.',
'Hybrid retrieval combines BM25 with vector search. Reranking selects passages for the language model.',
'GitHub Actions deploys Docker workloads. Terraform and AWS CDK describe cloud infrastructure.',
'RAGAS checks retrieval precision, recall and answer faithfulness. Pytest covers API behavior and error paths.',
'Pandas, PyMuPDF and Unstructured prepare tabular data and documents for indexing.',
'Code reviews, prompt versions and runbooks help teams investigate and roll back production changes.'];
const colors=['#b492ff','#87c7ff','#ffb672','#6ee4dc','#ff92c5','#9fb1ff','#89e3ab','#ebd390'];
const coords=[[30,18],[69,18],[83,41],[16,42],[81,71],[35,83],[17,66],[62,84]],pairs=[[0,1],[0,3],[0,5],[1,2],[1,5],[2,4],[2,6],[3,6],[3,5],[4,7],[5,7]];
let selected=0,mode=0;
function choose(i){
 selected=i;
 all('#map button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 info.replaceChildren();
 let h=document.createElement('h3'),p=document.createElement('p');h.textContent=groups[i].querySelector('h3').textContent;p.textContent=descriptions[i];
 info.append(h,p,groups[i].querySelector('.chips').cloneNode(true));
 info.style.setProperty('--node',colors[i]);highlight(i)
}
function highlight(i){
 all('#map line').forEach((l,k)=>l.classList.toggle('lit',pairs[k].includes(i)));
 all('#map button').forEach((b,k)=>b.classList.toggle('related',pairs.some(p=>p.includes(i)&&p.includes(k))))
}
function view(n){
 mode=n;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===n));list.hidden=n!==2;panel.hidden=n===2;if(n===2)return;
 map.classList.toggle('vectors',!!n);
 let svg='<svg aria-hidden="true" viewBox="0 0 600 420" preserveAspectRatio="none">';
 if(!n)for(let [a,b] of pairs)svg+='<line x1="'+coords[a][0]+'%" y1="'+coords[a][1]+'%" x2="'+coords[b][0]+'%" y2="'+coords[b][1]+'%"/>';
 else coords.forEach(([x,y],i)=>{for(let k=1;k<=105;k++){
 let r=Math.sqrt(k)*6,a=k*2.4+i;
 svg+='<circle cx="'+(x*6+Math.cos(a)*r*1.22)+'" cy="'+(y*4.2+Math.sin(a)*r*.79+Math.cos(a)*r*.33)+'" r="'+(1+k%4*.52)+'" opacity="'+(.32+k%5*.13)+'" fill="'+colors[i]+'"/>'}});
 map.innerHTML=svg+'</svg>'+(n?'<small>Conceptual clusters · No measured embeddings</small>':'');
 coords.forEach(([x,y],i)=>{
 let b=document.createElement('button');b.textContent=titles[i];b.style.cssText='left:'+x+'%;top:'+y+'%;--node:'+colors[i];b.onpointerenter=()=>highlight(i);b.onpointerleave=()=>highlight(selected);b.onfocus=()=>highlight(i);b.onblur=()=>highlight(selected);b.onclick=()=>choose(i);map.append(b)
 });choose(selected)
}
$('#modes').hidden=false;buttons.forEach((b,j)=>b.onclick=()=>view(j));view(0);
const hints=[
 ['Lambda parses files uploaded to S3.','Semantic chunks retain their source and section metadata.','OpenSearch or PGVector supplies candidates for reranking.','Claude answers with supporting passages and Bedrock Guardrails.'],
 ['LangGraph classifies the incoming request.','Retrieve related knowledge for this ticket.','Pass context and tool output through shared graph state.','Pydantic checks the response and retries invalid steps.'],
 ['Pandas and Lambda remove noise and duplicate records.','Index OpenAI or Bedrock embeddings for semantic search.','DynamoDB and PostgreSQL retain earlier questions.','Prompt chains turn incident histories into operational briefs.']
];
all('.project-card').forEach((card,i)=>{
 let help=document.createElement('p');help.className='hint';help.setAttribute('aria-live','polite');card.querySelector('.project-visual').append(help);
 let stages=[...card.querySelectorAll('.diagram-node')];
 stages.forEach((b,k)=>{b.onclick=b.onfocus=b.onpointerenter=()=>{help.textContent=hints[i][k];stages.forEach(x=>x.classList.toggle('chosen',x===b))};b.setAttribute('aria-label',b.innerText+' — '+hints[i][k])});stages[0].onclick();
 card.querySelector('.project-info').onclick=()=>{let d=card.querySelector('details');d.open=!d.open}
});
let timeline=$('.timeline');
function progress(){let rect=timeline.getBoundingClientRect();timeline.style.setProperty('--progress',Math.max(0,Math.min(1,(innerHeight*.7-rect.top)/rect.height)))}
addEventListener('scroll',progress,{passive:true});progress();
const reveal=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('seen',e.isIntersecting)));
all('.timeline-item,.project-card,.section-heading,.education-card').forEach(c=>reveal.observe(c));
if(matchMedia('(pointer:fine)').matches)all('.primary,.project-card').forEach(el=>{
 el.onpointermove=e=>{if(!motion.on)return;let r=el.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 if(el.matches('.primary'))el.style.transform='translate('+((x-r.width/2)*.06)+'px,'+((y-r.height/2)*.1)+'px)';
 else el.style.background='radial-gradient(420px at '+x+'px '+y+'px,var(--soft),var(--bg))'};
 el.onpointerleave=()=>{el.style.transform='';el.style.background=''}
})
