/* A small SVG chart kit: line, columns, stacked area. No libraries.
   Every chart redraws to its own width, has a touch / mouse / keyboard readout,
   and a "See the numbers" table underneath. */
{
const NS='http://www.w3.org/2000/svg';
const el=(t,a={},p)=>{const e=document.createElementNS(NS,t);for(const k in a)if(a[k]!=null)e.setAttribute(k,a[k]);p&&p.append(e);return e};
const h=(t,c,p,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;p&&p.append(e);return e};
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* packed series -> [[year, value], ...] */
const pts=(s,a=0,b=9999)=>s?s.slice(1).map((v,i)=>[s[0]+i,v]).filter(p=>p[1]!=null&&p[0]>=a&&p[0]<=b):[];
const at=(s,y)=>s?s[y-s[0]+1]??null:null;
const last=s=>{const p=pts(s);return p[p.length-1]};

function ticks(lo,hi,n){const raw=(hi-lo)/n,m=10**Math.floor(Math.log10(raw)),k=[1,2,2.5,5,10].find(k=>k*m>=raw)*m,o=[];
  for(let v=Math.ceil(lo/k-1e-9)*k;v<=hi+1e-9;v+=k)o.push(+v.toFixed(6));return o}

const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('go');seen.unobserve(e.target)}}),{threshold:.25});
const sizer=new ResizeObserver(es=>es.forEach(e=>{const w=Math.round(e.contentRect.width);if(w&&e.target._w!==w){e.target._w=w;e.target._draw()}}));

function mount(host,draw,opt){
  host.classList.add('chart');host.replaceChildren();
  const box=h('div','plot',host);box._draw=()=>{box.querySelectorAll('svg').forEach(s=>s.remove());draw(box,box._w)};
  if(!calm&&!opt.still){box.classList.add('anim');seen.observe(box)}
  const tip=h('div','tip',box);tip.hidden=true;
  if(opt.table){
    const d=h('details','nums',host);h('summary','',d,'See the numbers');
    d.addEventListener('toggle',()=>{if(!d.open||d.children.length>1)return;const {head,rows}=opt.table();
      const w=h('div','scroll',d),t=h('table','',w),r=h('tr','',h('thead','',t));head.forEach(x=>h('th','',r,x));
      const b=h('tbody','',t);rows.forEach(x=>{const r=h('tr','',b);x.forEach(c=>h('td','',r,c))})});
  }
  sizer.observe(box);return {box,tip};
}
/* one readout for every chart: follows finger, mouse or arrow keys */
function readout(box,svg,tip,years,xOf,show,W){
  let i=years.length-1;
  const go=j=>{i=Math.max(0,Math.min(years.length-1,j));tip.hidden=false;show(years[i],i);
    const x=xOf(years[i]),w=tip.offsetWidth;tip.style.left=Math.max(0,Math.min(W-w,x-w/2))+'px'};
  const near=e=>{const x=e.clientX-svg.getBoundingClientRect().left;let b=0;years.forEach((y,j)=>{if(Math.abs(xOf(y)-x)<Math.abs(xOf(years[b])-x))b=j});go(b)};
  const off=()=>{tip.hidden=true;show(null)};
  svg.addEventListener('pointermove',near);svg.addEventListener('pointerdown',near);svg.addEventListener('pointerleave',off);
  svg.setAttribute('tabindex','0');svg.addEventListener('focus',()=>svg.matches(':focus-visible')&&go(i));svg.addEventListener('blur',off);
  svg.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();go(i+d)}});
}
function tipRows(tip,title,rows){tip.replaceChildren();h('b','',tip,title);rows.forEach(r=>{const d=h('div','',tip);if(r.color){const k=h('i','',d);k.style.background=r.color}h('strong','',d,r.v);if(r.n)h('span','',d,r.n)})}
function xAxis(svg,a,b,x,y,W){const n=W<460?4:8;const t=ticks(a,b,n).filter(v=>Number.isInteger(v));t.forEach(v=>{const e=el('text',{x:x(v),y,class:'ax','text-anchor':'middle'},svg);e.textContent=v})}

/* o: {series:[{name,data,color,quiet,dash,area}], from,to, f, min,max, log, marks:[{x,t}], ref:{v,t}, label} */
function lineChart(host,o){
  const S=o.series.map(s=>({...s,p:pts(s.data,o.from,o.to)})).filter(s=>s.p.length);
  const yrs=S.flatMap(s=>s.p.map(p=>p[0])),a=Math.min(...yrs),b=Math.max(...yrs),vals=S.flatMap(s=>s.p.map(p=>p[1]));
  let lo=o.min??Math.min(0,...vals),hi=o.max??Math.max(...vals,o.ref?o.ref.v:-1e9);if(!o.log&&o.max==null)hi+=(hi-lo)*.08;
  const loud=S.filter(s=>!s.quiet),f=o.f,years=[...new Set(yrs)].sort((p,q)=>p-q);
  const m=mount(host,(box,W)=>{
    const H=o.height||Math.max(250,Math.min(400,W*.5)),L=o.log||hi>=10000?46:40,R=o.ends===false?12:Math.min(112,Math.max(...loud.map(s=>s.name.length))*7.2+14),T=o.marks?34:14,B=28;
    const svg=el('svg',{width:W,height:H,role:'img','aria-label':o.label},box);
    const x=v=>L+(v-a)/(b-a||1)*(W-L-R),lg=Math.log10,y=o.log?v=>T+(1-(lg(v)-lg(lo))/(lg(hi)-lg(lo)))*(H-T-B):v=>T+(1-(v-lo)/(hi-lo))*(H-T-B);
    const tk=o.log?[100,1000,10000,100000].flatMap(k=>W<460?[k]:[k,3*k]).filter(v=>v>=lo&&v<=hi):ticks(lo,hi,H<270?4:5);
    tk.forEach(v=>{el('line',{x1:L,x2:W-R,y1:y(v),y2:y(v),class:v===0?'zero':'grid'},svg);const t=el('text',{x:L-6,y:y(v)+4,class:'ax','text-anchor':'end'},svg);t.textContent=(o.tick||(v=>v>=10000?v/1000+'K':v.toLocaleString('en-US')))(v)});
    (o.marks||[]).filter(k=>k.x>=a&&k.x<=b&&(W>=560||!k.wide)).forEach(k=>{el('line',{x1:x(k.x),x2:x(k.x),y1:T-10,y2:H-B,class:'mark'},svg);const t=el('text',{x:x(k.x),y:T-16,class:'mk','text-anchor':x(k.x)>W-R-40?'end':x(k.x)<L+40?'start':'middle'},svg);t.textContent=k.t});
    let refT;if(o.ref){el('line',{x1:L,x2:W-R,y1:y(o.ref.v),y2:y(o.ref.v),class:'ref'},svg);refT=()=>{const t=el('text',{x:L+6,y:y(o.ref.v)-6,class:'mk'},svg);t.textContent=o.ref.t}}
    const id='k'+(C.uid=(C.uid||0)+1),cp=el('clipPath',{id},svg);el('rect',{x:0,y:T-4,width:W,height:H-B-T+7},cp);const g=el('g',{'clip-path':`url(#${id})`},svg);
    [...S].sort((p,q)=>(q.quiet?1:0)-(p.quiet?1:0)).forEach(s=>{
      const d=s.p.map((p,i)=>(i&&p[0]-s.p[i-1][0]<=(o.gap||12)?'L':'M')+x(p[0]).toFixed(1)+' '+y(p[1]).toFixed(1)).join('');
      if(s.area)el('path',{d:d+`L${x(s.p.at(-1)[0])} ${y(lo)}L${x(s.p[0][0])} ${y(lo)}Z`,class:'wash',style:'fill:'+s.color},g);
      el('path',{d,class:'ln'+(s.quiet?' quiet':''),pathLength:1,style:s.quiet?null:'stroke:'+s.color},g)});
    refT&&refT();
    const ends=loud.map(s=>({s,x:x(s.p.at(-1)[0]),y:y(s.p.at(-1)[1])})).sort((p,q)=>p.y-q.y);
    ends.forEach(e=>e.ly=e.y);for(let i=1;i<ends.length;i++)ends[i].ly=Math.max(ends[i].ly,ends[i-1].ly+17);
    const over=ends.length?ends.at(-1).ly-(H-B):0;if(over>0)for(let i=ends.length-1;i>=0;i--)ends[i].ly=Math.min(ends[i].ly,(i<ends.length-1?ends[i+1].ly-17:H-B));
    ends.forEach(e=>{el('circle',{cx:e.x,cy:e.y,r:4.5,class:'dot',style:'fill:'+e.s.color},svg);if(o.ends!==false){if(Math.abs(e.ly-e.y)>4)el('line',{x1:e.x+5,y1:e.y,x2:W-R+9,y2:e.ly,class:'grid'},svg);const t=el('text',{x:W-R+11,y:e.ly+4,class:'end'+(e.s.main?' main':'')},svg);t.textContent=e.s.name}});
    xAxis(svg,a,b,x,H-7,W);
    const cross=el('line',{y1:T,y2:H-B,class:'cross',visibility:'hidden'},svg),dots=loud.map(s=>el('circle',{r:4.5,class:'dot',visibility:'hidden',style:'fill:'+s.color},svg));
    readout(box,svg,m.tip,years,x,yr=>{cross.setAttribute('visibility',yr?'visible':'hidden');if(yr){cross.setAttribute('x1',x(yr));cross.setAttribute('x2',x(yr))}
      const rows=[];loud.forEach((s,i)=>{const p=yr&&s.p.find(p=>p[0]===yr);dots[i].setAttribute('visibility',p?'visible':'hidden');if(p){dots[i].setAttribute('cx',x(yr));dots[i].setAttribute('cy',y(p[1]));rows.push({v:f(p[1]),n:loud.length>1?s.name:'',color:s.color})}});
      if(yr)tipRows(m.tip,yr,rows.length?rows:[{v:'no data'}])},W);
  },{still:o.still,table:()=>({head:['Year',...S.map(s=>s.name)],rows:years.map(yr=>[yr,...S.map(s=>{const p=s.p.find(p=>p[0]===yr);return p?f(p[1]):'–'})]).reverse()})});
}

/* o: {data:[[year,value,faint]], f, pos, neg, marks:[{x,t}], label, name} */
function colChart(host,o){
  const D=o.data,a=D[0][0],b=D.at(-1)[0],vs=D.map(d=>d[1]);let hi=Math.max(...vs,0),lo=Math.min(...vs,0);const pad=(hi-lo)*.12;hi+=pad;if(lo<0)lo-=pad;
  const m=mount(host,(box,W)=>{
    const H=o.height||Math.max(260,Math.min(400,W*.46)),L=38,R=8,T=16,B=28,svg=el('svg',{width:W,height:H,role:'img','aria-label':o.label},box);
    const step=(W-L-R)/D.length,x=v=>L+(v-a+.5)*step,y=v=>T+(1-(v-lo)/(hi-lo))*(H-T-B),bw=Math.max(2,Math.min(24,step-(step>5?2:1)));
    ticks(lo,hi,5).forEach(v=>{el('line',{x1:L,x2:W-R,y1:y(v),y2:y(v),class:v===0?'zero':'grid'},svg);const t=el('text',{x:L-6,y:y(v)+4,class:'ax','text-anchor':'end'},svg);t.textContent=v+'%'});
    const bars=D.map((d,i)=>{const y0=y(0),y1=y(d[1]),r=Math.min(4,bw/2,Math.abs(y1-y0)),s=d[1]>=0?1:-1,X=x(d[0])-bw/2;
      return el('path',{d:`M${X} ${y0}V${y1+s*r}Q${X} ${y1} ${X+r} ${y1}H${X+bw-r}Q${X+bw} ${y1} ${X+bw} ${y1+s*r}V${y0}Z`,class:'col'+(d[2]?' faint':''),style:`fill:${d[1]>=0?o.pos:o.neg};transform-origin:0 ${y0}px;--d:${i*9}ms`},svg)});
    (o.marks||[]).filter(k=>W>=560||!k.wide).forEach(k=>{const d=D.find(d=>d[0]===k.x),up=d[1]>=0,X=x(k.x),yy=y(d[1])+(up?-6:14);const t=el('text',{x:X,y:yy,class:'mk','text-anchor':X>W-70?'end':X<L+50?'start':'middle'},svg);t.textContent=k.t});
    xAxis(svg,a,b,x,H-7,W);
    readout(box,svg,m.tip,D.map(d=>d[0]),x,(yr,i)=>{bars.forEach((e,j)=>e.classList.toggle('hot',yr!=null&&i===j));if(yr!=null)tipRows(m.tip,yr,[{v:o.f(D[i][1]),n:D[i][2]?'historical estimate':o.name}])},W);
  },{table:()=>({head:['Year',o.name],rows:D.map(d=>[d[0],o.f(d[1])+(d[2]?' (estimate)':'')]).reverse()})});
}

/* stacked shares. o:{series:[{name,data,color}],from,to,label} */
function stackChart(host,o){
  const years=[];for(let y=o.from;y<=o.to;y++)if(o.series.every(s=>at(s.data,y)!=null))years.push(y);
  const m=mount(host,(box,W)=>{
    const H=Math.max(260,Math.min(380,W*.5)),L=40,R=12,T=10,B=28,svg=el('svg',{width:W,height:H,role:'img','aria-label':o.label},box),a=years[0],b=years.at(-1);
    const x=v=>L+(v-a)/(b-a)*(W-L-R),y=v=>T+(1-v/100)*(H-T-B),base={};years.forEach(v=>base[v]=0);
    [0,25,50,75,100].forEach(v=>{el('line',{x1:L,x2:W-R,y1:y(v),y2:y(v),class:v?'grid':'zero'},svg);const t=el('text',{x:L-6,y:y(v)+4,class:'ax','text-anchor':'end'},svg);t.textContent=v+'%'});
    const g=el('g',{class:'wipe'},svg);
    o.series.forEach(s=>{const up=years.map(v=>[v,base[v]+at(s.data,v)]),lo=years.map(v=>[v,base[v]]);
      el('path',{d:'M'+up.map(p=>x(p[0])+' '+y(p[1])).join('L')+'L'+lo.reverse().map(p=>x(p[0])+' '+y(p[1])).join('L')+'Z',class:'seg',style:'fill:'+s.color},g);
      const mid=Math.round(a+(b-a)*(s.at??.5)),t=el('text',{x:x(mid),y:y(base[mid]+at(s.data,mid)/2)+5,class:'in','text-anchor':'middle'},g);t.textContent=s.name;years.forEach(v=>base[v]+=at(s.data,v))});
    xAxis(svg,a,b,x,H-7,W);const cross=el('line',{y1:T,y2:H-B,class:'cross',visibility:'hidden'},svg);
    readout(box,svg,m.tip,years,x,yr=>{cross.setAttribute('visibility',yr?'visible':'hidden');if(yr){cross.setAttribute('x1',x(yr));cross.setAttribute('x2',x(yr));tipRows(m.tip,yr,[...o.series].reverse().map(s=>({v:FMT.pct(at(s.data,yr)),n:s.name,color:s.color})))}},W);
  },{table:()=>({head:['Year',...o.series.map(s=>s.name)],rows:years.map(v=>[v,...o.series.map(s=>FMT.pct(at(s.data,v)))]).reverse()})});
}
function spark(s,color){const p=pts(s),v=p.map(q=>q[1]),lo=Math.min(...v),hi=Math.max(...v),a=p[0][0],b=p.at(-1)[0],W=120,H=36;
  const X=q=>3+(q-a)/(b-a||1)*(W-8),Y=q=>4+(1-(q-lo)/(hi-lo||1))*(H-8),svg=el('svg',{viewBox:`0 0 ${W} ${H}`,class:'spark','aria-hidden':'true'});
  el('path',{d:'M'+p.map(q=>X(q[0]).toFixed(1)+' '+Y(q[1]).toFixed(1)).join('L')},svg);el('circle',{cx:X(b),cy:Y(p.at(-1)[1]),r:3.5},svg);return svg}
window.C={el,h,calm,pts,at,last,lineChart,colChart,stackChart,spark};
}
