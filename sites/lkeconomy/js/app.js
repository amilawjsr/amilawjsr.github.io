{
const {el,h,calm,pts,at,last,lineChart,colChart,stackChart,spark}=C,$=s=>document.querySelector(s),D=DATA,M=META,S=STORY;
const lk=k=>D[k].lka,LK='lka',c1='var(--c1)',c2='var(--c2)',c3='var(--c3)',bad='var(--bad)',ALL=[LK,...SOUTH,...EAST];
const ord=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const PLAY='<svg viewBox="0 0 24 24"><path d="M6 3l15 9-15 9z"/></svg>',STOP='<svg viewBox="0 0 24 24"><path d="M5 3h5v18H5zM14 3h5v18h-5z"/></svg>';

/* ---------- chapter rail ---------- */
$('#links').innerHTML=S.nav.map(([id,t])=>`<a href="#${id}">${t}</a>`).join('');
{const links=[...document.querySelectorAll('#links a')],box=$('#links');let cur;
 const mark=()=>{const y=innerHeight*.4;let on=null;links.forEach(a=>{if($(a.hash).getBoundingClientRect().top<=y)on=a});
  if(on===cur)return;cur=on;links.forEach(a=>a===on?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  if(on)box.scrollTo({left:on.offsetLeft-box.offsetLeft-box.clientWidth/2+on.offsetWidth/2,behavior:calm?'auto':'smooth'})};
 let q;addEventListener('scroll',()=>{q||=requestAnimationFrame(()=>{q=0;mark()})},{passive:true});mark()}

/* a year that plays itself: play button, slider, and a draw(year) that accepts fractions */
function player({btn,range,from,to,secs,draw,label}){
  let raf=0,y=to;const idle=()=>{cancelAnimationFrame(raf);raf=0;label(false)};
  const set=v=>{y=v;range.value=Math.round(v);draw(v)};
  const play=()=>{if(raf)return idle();if(y>=to-.01)y=from;let t0;label(true);const a=y,step=t=>{t0??=t;const v=Math.min(to,a+(t-t0)/1000*(to-from)/secs);set(v);if(v<to)raf=requestAnimationFrame(step);else idle()};raf=requestAnimationFrame(step)};
  btn.addEventListener('click',play);range.addEventListener('input',()=>{idle();set(+range.value)});set(to);label(false);return {play,idle,set,get on(){return !!raf}};
}
const lerp=(s,y)=>{const a=Math.floor(y),p=at(s,a),q=at(s,a+1);return p==null?q:q==null?p:p+(q-p)*(y-a)};

/* ---------- the journey ---------- */
{
const host=$('#scene'),inc=lk('income');let geo,now=2025;
function scene(){
  const W=host.clientWidth,H=host.clientHeight;host.replaceChildren();
  const svg=el('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':'A mountain whose outline is Sri Lankan income per person from 1940 to 2025, with a train on it'},host),defs=el('defs',{},svg);
  defs.innerHTML='<linearGradient id="hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f9a63"/><stop offset="1" stop-color="#0b5458"/></linearGradient><linearGradient id="sun"><stop offset="0" stop-color="#ffd36b"/><stop offset="1" stop-color="#ff9a3d"/></linearGradient>';
  const x=y=>(y-1940)/85*(W*.93)+W*.035,top=H*.2,yy=v=>H*.93-(v-1500)/13400*(H*.93-top);
  geo={x,y:p=>yy(lerp(inc,Math.max(1940,Math.min(2025,p)))),W,H};
  el('circle',{cx:W*.3,cy:H*(W<960?.4:.56),r:Math.min(74,H*.17),fill:'url(#sun)'},svg);
  const far=(amp,base,seed,fill)=>{let d=`M0 ${H}`;for(let i=0;i<=60;i++){const t=i/60;d+=`L${t*W} ${base-amp*(Math.sin(t*5+seed)+.55*Math.sin(t*11+seed*2)+.25*Math.sin(t*23+seed))}`}el('path',{d:d+`L${W} ${H}Z`,fill},svg)};
  far(H*.09,H*.6,1.2,'light-dark(#9fd2c4,#0c4147)');
  /* Sri Pada, the pilgrims' peak */
  const px=W*.6,pw=Math.max(110,Math.min(W*.2,190));el('path',{d:`M${px-pw} ${H*.7}Q${px-pw*.3} ${H*.55} ${px} ${H*.24}Q${px+pw*.35} ${H*.56} ${px+pw} ${H*.7}Z`,fill:'light-dark(#7cbcae,#10525a)'},svg);
  far(H*.06,H*.76,3.4,'light-dark(#5da68f,#0f5a55)');
  const line=pts(inc).map(p=>`${x(p[0]).toFixed(1)} ${yy(p[1]).toFixed(1)}`),shape=`M0 ${yy(2600)}L`+line.join('L')+`L${W} ${yy(14700)}V${H}H0Z`;
  el('path',{d:shape,fill:'url(#hill)'},svg);
  /* tea terraces follow the slope */
  const cp=el('clipPath',{id:'cp'},defs);el('path',{d:shape},cp);const g=el('g',{'clip-path':'url(#cp)',fill:'none',stroke:'#8fd08a','stroke-opacity':.45,'stroke-width':5,'stroke-dasharray':'9 5','stroke-linecap':'round'},svg);
  for(let k=1;k<9;k++)el('path',{d:'M'+pts(inc).filter((_,i)=>i%2==0).map(p=>`${x(p[0])} ${yy(p[1])+k*H*.075+6*Math.sin(p[0]*.5+k)}`).join('L')},g);
  el('path',{d:'M'+line.join('L'),fill:'none',stroke:'#3a2a1c','stroke-width':5,'stroke-linejoin':'round'},svg);
  el('path',{d:'M'+line.join('L'),fill:'none',stroke:'#ffe9bd','stroke-width':1.6,'stroke-dasharray':'2 4'},svg);
  /* milestones */
  [[1948,'Independence'],[1977,'Open economy'],[2009,'War ends'],[2022,'Crash']].forEach(([yr,t],i)=>{const X=x(yr),Y=geo.y(yr),up=i==3?56:i==2?46:i==1&&W<700?60:38,e=el('g',{},svg);el('path',{d:`M${X} ${Y-3}V${Y-up}`,stroke:'light-dark(#3a2a1c,#ffe9bd)','stroke-width':2},e);el('circle',{cx:X,cy:Y-up,r:4,fill:'#8a1c3c',stroke:'#fff','stroke-width':1.5},e);
    const tx=el('text',{x:X+(i==3?6:0),y:Y-up-9,'text-anchor':i==3?'end':i==0?'start':'middle',class:'end main',style:'fill:light-dark(#0d2b2c,#fff)'},e);if(i==0)tx.setAttribute('x',X-8);tx.textContent=t});
  /* palms */
  (W<700?[[.03,1.02,.9],[.95,1,1.1]]:[[.03,.98,1.2],[.93,.99,1.25]]).forEach(([a,b,s])=>{const p=el('g',{transform:`translate(${W*a} ${H*b}) scale(${s*Math.min(1,W/900+.45)})`,fill:'#06393c'},svg);p.innerHTML='<path d="M-4 20Q-2-30 10-70l5 2Q6-30 6 20Z"/>'+[-160,-125,-90,-55,-20,15].map(r=>`<path transform="translate(12 -70) rotate(${r})" d="M0 0Q24-15 50 4 24-3 0 0Z"/>`).join('')});
  geo.train=el('g',{},svg);
  const U=geo.u=Math.max(.62,Math.min(1.15,W/1000));
  geo.cars=[0,1,2,3].map(i=>{const c=el('g',{},geo.train);c.innerHTML=i?`<rect x="-15" y="-19" width="30" height="15" rx="2.5" fill="#1c62b7"/><rect x="-15" y="-9" width="30" height="2.5" fill="#fff"/><path d="M-11-16h5v5h-5zM-3-16h5v5h-5zM5-16h5v5H5z" fill="#ffe9bd"/><circle cx="-9" cy="-3" r="3" fill="#1b1b1b"/><circle cx="9" cy="-3" r="3" fill="#1b1b1b"/>`
    :`<g transform="translate(10 -24)" fill="#fff"><circle class="smoke" r="5"/><circle class="smoke" r="5"/><circle class="smoke" r="5"/></g><path d="M-15-21H8q8 2 9 11v6h-32z" fill="#c9302c"/><rect x="-15" y="-10" width="32" height="2.5" fill="#ffd36b"/><path d="M6-18q5 1 6 6H6zM-11-17H1v5h-12z" fill="#ffe9bd"/><circle cx="-9" cy="-3" r="3" fill="#1b1b1b"/><circle cx="9" cy="-3" r="3" fill="#1b1b1b"/>`;return c});
  /* measured track, so carriages keep their spacing on steep climbs */
  geo.track=[];let len=0,P;for(let p=1940;p<=2025;p+=.1){const q=[x(p),geo.y(p)];if(P)len+=Math.hypot(q[0]-P[0],q[1]-P[1]);geo.track.push([len,q[0],q[1]]);P=q}
  place(now);
}
function spot(d){const t=geo.track;let a=0,b=t.length-1;while(a<b){const m=a+b>>1;t[m][0]<d?a=m+1:b=m}return t[a]}
function place(v){now=v;if(!geo)return;const w=33*geo.u,t=geo.track,head=Math.max(w*3.6,t[Math.min(t.length-1,Math.round((v-1940)*10))][0]-w*.5);
  geo.cars.forEach((c,i)=>{const d=head-i*w,p=spot(d),q=spot(d+w*.42),r=spot(d-w*.42),a=Math.atan2(q[2]-r[2],q[1]-r[1])*180/Math.PI;c.setAttribute('transform',`translate(${p[1]} ${p[2]-1}) rotate(${a}) scale(${geo.u})`)})}
function dash(v){place(v);const y=Math.round(v);$('#jy').textContent=y;$('#ji').textContent=FMT.usd(at(inc,y));$('#jl').textContent=Math.round(at(lk('life'),y))+' years';
  const f=at(lk('fx'),y);$('#jf').textContent=f==null?'no data yet':'Rs '+FMT.n(f,f<100?2:0);
  const c=S.captions.filter(c=>c[0]<=y).at(-1)[1];if($('#jc').textContent!==c)$('#jc').textContent=c}
let w0=0;const ro=new ResizeObserver(()=>{if(host.clientWidth!==w0){w0=host.clientWidth;scene()}});ro.observe(host);
const b=$('#jplay'),p=player({btn:b,range:$('#jyear'),from:1940,to:2025,secs:30,draw:dash,label:on=>{b.innerHTML=on?STOP:PLAY;b.setAttribute('aria-label',on?'Pause the journey':'Play the journey')}});
if(!calm&&scrollY<200&&!location.hash)setTimeout(()=>{if(!p.on&&+$('#jyear').value===2025)p.play()},1400);
const away=new IntersectionObserver(e=>{if(!e[0].isIntersecting&&p.on)p.idle()});away.observe($('#journey'));
}

/* ---------- ranks ---------- */
const newest=(k,c)=>{const p=D[k][c]&&last(D[k][c]);return p&&p[0]>=2017?p:null};
const league=k=>ALL.map(c=>({c,p:newest(k,c)})).filter(r=>r.p).sort((a,b)=>(b.p[1]-a.p[1])*(M[k].good<0?-1:1));
const rank=k=>{const l=league(k);return [l.findIndex(r=>r.c===LK)+1,l.length]};

/* ---------- today ---------- */
$('#pulse').innerHTML=S.pulse.map(p=>`<div><b>${p[0]}</b><span>${p[1]}</span><p>${p[2]}</p></div>`).join('');
S.tiles.forEach(k=>{const [y,v]=last(lk(k)),m=M[k],t=h('article','tile',$('#tiles'));h('h4','',t,LABEL(m));h('b','',t,m.f(v));t.append(spark(lk(k)));
  h('p','',t,S.tileSay[k]);const r=rank(k);h('small','',t,y+(m.good?` · ${r[0]===1?'best':ord(r[0])+(r[0]<=r[1]/2?' best':'')} of ${r[1]} countries`:''))});

/* ---------- eras ---------- */
const G=[...pts(D.growth_old.lka).map(p=>[...p,true]),...pts(lk('growth'))],avg=(a,b,s)=>{const v=s.filter(p=>p[0]>=a&&p[0]<=b).map(p=>p[1]);return v.length===b-a+1||v.length>5?mean(v):null};
$('#erabox').innerHTML=S.eras.map(e=>{const g=avg(e.a,e.b,G),i=avg(e.a,e.b,pts(lk('inflation')));return `<article class="era"><time>${e.a}–${e.b}</time><h3>${e.t}</h3><p>${e.p}</p><em>${e.e}</em><dl><div><dt>Growth a year</dt><dd>${FMT.pct(g)}</dd></div>${i==null?'':`<div><dt>Inflation a year</dt><dd>${FMT.pct(i)}</dd></div>`}</dl></article>`}).join('');
{const b=$('#erabox'),go=d=>b.scrollBy({left:d*(b.firstElementChild.offsetWidth+16),behavior:calm?'auto':'smooth'});$('#eprev').onclick=()=>go(-1);$('#enext').onclick=()=>go(1);
 b.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();go(d)}});
 const ends=()=>{$('#eprev').disabled=b.scrollLeft<8;$('#enext').disabled=b.scrollLeft>b.scrollWidth-b.clientWidth-8};b.addEventListener('scroll',ends,{passive:true});ends()}

/* ---------- growth ---------- */
colChart($('#c-growth'),{data:G,f:FMT.pct,pos:c3,neg:bad,name:'growth',label:'Yearly economic growth 1941 to 2025',marks:[{x:1944,t:'War boom fades'},{x:1969,t:'Rice boom',wide:1},{x:2001,t:'2001'},{x:2012,t:'Post-war boom',wide:1},{x:2022,t:'Crash'}]});
const facts=(id,a)=>$(id).innerHTML=a.map(f=>`<div><b>${f[0]}</b><p>${f[1]}</p></div>`).join('');
{const g=pts(lk('growth')),down=g.filter(p=>p[1]<0).map(p=>p[0]);
facts('#f-growth',[[FMT.pct(mean(g.map(p=>p[1]))),`average growth a year since 1962. Respectable, but China averaged ${FMT.pct(mean(pts(D.growth.chn,1962).map(p=>p[1])))}.`],[down.length+' years',`of shrinking since 1962: ${down.slice(0,-1).join(', ')} and ${down.at(-1)}. Most of them came after 2018.`],['5% + 5%',`growth in 2024 and 2025. That recovered the ground lost in 2022 and 2023, but not the years of growth that never happened.`]])}

/* ---------- the race ---------- */
{
const box=$('#race-rows'),ids=ALL.filter(c=>D.income[c]),R=30;box.style.height=ids.length*R+'px';
const rows=Object.fromEntries(ids.map(c=>{const r=h('div','rr'+(c===LK?' me':''),box);h('span','',r,COUNTRY[c]);const d=h('div','',r),i=h('i','',d),u=h('u','',d);return [c,{r,i,u}]}));
const draw=v=>{const a=ids.map(c=>[c,lerp(D.income[c],v)]).sort((p,q)=>q[1]-p[1]),mx=a[0][1];$('#ry').textContent=Math.round(v);
  a.forEach(([c,n],i)=>{const e=rows[c];e.r.style.transform=`translateY(${i*R}px)`;e.i.style.width=`calc((100% - 62px)*${n/mx})`;e.u.textContent=FMT.usd(Math.round(n))})};
const b=$('#rplay');player({btn:b,range:$('#ryear'),from:1950,to:2025,secs:18,draw,label:on=>b.textContent=on?'Pause':'Play the race'});
}

/* ---------- Sri Lanka against one rival ---------- */
document.querySelectorAll('[data-versus]').forEach((host,n)=>{
  const k=host.dataset.versus,m=M[k],bar=h('div','vs',host),chart=h('div','',host);
  const a=h('span','',bar);h('i','',a).style.background=c1;a.append('Sri Lanka and');
  const b=h('span','',bar);h('i','',b).style.background=c2;const s=h('select','',bar);s.id='vs-'+k;s.setAttribute('aria-label','Country to compare');ALL.slice(1).filter(c=>D[k][c]).forEach(c=>s.add(new Option(COUNTRY[c],c,false,c===host.dataset.peer)));
  const draw=still=>lineChart(chart,{still,f:m.f,log:!!host.dataset.log,min:host.dataset.log?700:k==='life'?10:null,max:host.dataset.log?140000:k==='govdebt'?180:null,label:m.name+', Sri Lanka and '+COUNTRY[s.value],
    series:[...ALL.filter(c=>c!==LK&&c!==s.value&&D[k][c]).map(c=>({name:COUNTRY[c],data:D[k][c],quiet:true})),{name:COUNTRY[s.value],data:D[k][s.value],color:c2},{name:'Sri Lanka',data:lk(k),color:c1,main:true}]});
  s.addEventListener('change',()=>draw(false));draw();h('p','fine',host,'The grey lines are the other countries.');
});

/* ---------- prices ---------- */
colChart($('#c-infl'),{data:pts(lk('inflation')),f:FMT.pct,pos:c1,neg:c3,name:'inflation',label:'Yearly inflation 1960 to 2025',marks:[{x:1980,t:'Open economy, oil shock'},{x:2008,t:'2008',wide:1},{x:2022,t:'2022: 50%'}]});
const inf=lk('inflation'),worth=y=>{let v=100;for(let i=y+1;i<=2025;i++)v*=1+at(inf,i)/100;return v};
{const r=$('#nyear'),f=()=>{const y=+r.value,w=worth(y),k=Math.sqrt(100/w);$('#ny').textContent=y;const w2=w>=1000?Math.round(w/100)*100:Math.round(w);$('#note-say').textContent=`What Rs 100 bought in ${y} costs about Rs ${FMT.n(w2)} today.`;const n=$('#note');n.style.width=k*100+'%';n.style.height=k*100+'%';n.style.fontSize=k*44+'px';n.firstChild.hidden=k<.22};r.addEventListener('input',f);f()}
lineChart($('#c-fx'),{series:[{name:'Rupees',data:lk('fx'),color:c1,area:true}],f:v=>'Rs '+FMT.n(v,v<100?2:0),ends:false,label:'Rupees per US dollar 1960 to 2025',marks:[{x:1977,t:'1977 float'},{x:2022,t:'2022'}]});
facts('#f-prices',[[Math.round(at(lk('fx'),2025)/at(lk('fx'),1960))+' times','more rupees are needed to buy a dollar than in 1960: Rs 4.76 then, about Rs 301 in 2025.'],[pts(inf).filter(p=>p[1]>=10).length+' years','since 1960 had inflation of 10% or more. India had '+pts(D.inflation.ind).filter(p=>p[1]>=10).length+' and Malaysia '+pts(D.inflation.mys).filter(p=>p[1]>=10).length+'.'],['Rs '+FMT.n(Math.round(worth(2021))),'is what a Rs 100 basket from 2021 cost by 2025. Prices stopped racing, but they did not come back down.']]);

/* ---------- hundred coins, hundred babies ---------- */
$('#coins').innerHTML=Array.from({length:100},(_,i)=>`<i style="--i:${i}"></i>`).join('');
{const r=$('#cyear'),c=[...$('#coins').children],f=()=>{const y=+r.value,v=Math.round(at(lk('interest'),y));$('#cy').textContent=y;c.forEach((e,i)=>e.classList.toggle('x',i<v));$('#coin-say').textContent=`Rs ${v} went to interest. Rs ${100-v} was left for salaries, schools, hospitals and roads.`;$('#coins').setAttribute('aria-label',`${v} of 100 coins go to interest`)};r.addEventListener('input',f);f()}
$('#babies').innerHTML=Array.from({length:100},()=>'<svg viewBox="0 0 24 26"><path class="body" d="M3 26Q2 12 12 12t9 14z"/><circle class="skin" cx="12" cy="8" r="7"/><path class="face" d="M9.4 7.5v.2M14.6 7.5v.2M9.5 10.4q2.5 2 5 0" stroke="#3a1d08" stroke-width="1.4" stroke-linecap="round" fill="none"/></svg>').join('');
{const r=$('#byear'),c=[...$('#babies').children],f=()=>{const y=+r.value,v=at(lk('child'),y)/10,n=Math.round(v);$('#by').textContent=y;c.forEach((e,i)=>e.classList.toggle('gone',i>=100-n));$('#baby-say').textContent=v<1?'Fewer than one dies before turning five.':`${n} died before turning five.`;$('#babies').setAttribute('aria-label',`${100-n} of 100 babies survive`)};r.addEventListener('input',f);f();
 if(!calm){const io=new IntersectionObserver(e=>{if(!e[0].isIntersecting)return;io.disconnect();let y=1940,stop=false;r.addEventListener('pointerdown',()=>stop=true,{once:true});r.addEventListener('keydown',()=>stop=true,{once:true});const t=setInterval(()=>{if(stop||y>=2025)return clearInterval(t);r.value=++y;f()},90)},{threshold:.6});io.observe($('#babies'))}}

/* ---------- debt ---------- */
lineChart($('#c-debt'),{series:[{name:'Debt',data:lk('debt'),color:c1,area:true}],f:FMT.pct,tick:v=>v+'%',ends:false,label:'Government debt share of GDP 1951 to 2025',marks:[{x:1977,t:'1977',wide:1},{x:1989,t:'1989'},{x:2022,t:'Default'}]});
lineChart($('#c-rev'),{series:[{name:'Revenue',data:lk('revenue'),color:c1,area:true}],f:FMT.pct,tick:v=>v+'%',ends:false,label:'Government revenue share of GDP 1990 to 2025',marks:[{x:2019,t:'Tax cuts'}]});
facts('#f-debt',[['10% to 116%','government debt, 1951 and 2022, as a share of a year’s national income. In 2025 it was 97%.'],['19% to 8%','revenue, 1990 and 2021. The country got richer while the state’s pay packet halved.'],['Rs '+Math.round(at(D.interest.ind,2024)),'of every Rs 100 is what India’s government spends on interest. Malaysia spends '+Math.round(at(D.interest.mys,2024))+', Vietnam '+Math.round(at(D.interest.vnm,2024))+'.']]);

/* ---------- dollars ---------- */
lineChart($('#c-trade'),{series:[{name:'Exports',data:lk('exports'),color:c1,main:true},{name:'Imports',data:lk('imports'),color:c2}],gap:3,f:FMT.pct,tick:v=>v+'%',label:'Exports and imports share of GDP'});
lineChart($('#c-months'),{series:[{name:'Months',data:lk('months'),color:c1,area:true}],f:M.months.f,ends:false,ref:{v:3,t:'Safety line: 3 months'},label:'Reserves in months of imports'});
lineChart($('#c-sell'),{series:[{name:'Factory goods',data:lk('manuf'),color:c1,main:true},{name:'Food and tea',data:lk('food'),color:c2}],f:FMT.pct,tick:v=>v+'%',label:'Factory goods and food as shares of goods exports'});
colChart2();
function colChart2(){lineChart($('#c-remit'),{series:[{name:'Remittances',data:lk('remit'),color:c1,area:true}],f:FMT.bn,tick:v=>'$'+v,ends:false,label:'Money sent home, billions of dollars',marks:[{x:2021,t:'Crisis dip'}]})}
facts('#f-dollars',[['1 month','of imports was all the reserves could cover at the end of 2022. By 2024 it was nearly 3.'],['Under 1%','of goods exports came from factories in 1962. Now it is 64%, mostly clothing. High-technology goods are still under 2% of that.'],['$8.3 billion','came home from workers abroad in 2025. Tourism brought in $3.2 billion from a record 2.36 million visitors.']]);

/* ---------- work ---------- */
stackChart($('#c-mix'),{from:1960,to:2025,label:'Farming, industry and services shares of GDP',series:[{name:'Farming',data:lk('agri'),color:c3,at:.22},{name:'Industry',data:lk('industry'),color:c2,at:.5},{name:'Services',data:lk('services'),color:c1,at:.55}]});
facts('#f-work',[['32% to 8%','farming’s share of the economy, 1960 and 2025. Shops, transport, banks and tourism filled the gap.'],['18.6%','of young people looking for work can’t find it, more than four times the rate for everyone.'],['45% to 31%','women in the workforce, 1990 and 2025. In every East Asian country here it is above 50%.']]);

/* ---------- people ---------- */
facts('#f-people',[['+31 years','added to a newborn’s life since 1940: from 46 to 77. India is at 72, Pakistan at 70.'],['5.3 to 1.9','children per woman, 1940 and 2025. Smaller families, and soon fewer workers.'],['93%','of adults can read and write. India is at 78%, Pakistan at 59%.']]);

/* ---------- dominoes ---------- */
{const box=$('#dominoes'),b=$('#push'),n=S.dominoes.length;box.innerHTML=S.dominoes.map((d,i)=>`<i style="--i:${i}">${i+1}</i>`).join('');$('#dsteps').innerHTML=S.dominoes.map(d=>`<li><b>${d[0]}</b><p>${d[1]}</p></li>`).join('');
 /* parallel tiles touch when cos(angle) = thickness / spacing; the last lies flat */
 const lean=()=>{const t=box.children,g=t[1].offsetLeft-t[0].offsetLeft-t[0].offsetWidth,w=t[0].offsetWidth;[...t].forEach((e,i)=>e.style.setProperty('--a',i===n-1?'90deg':Math.acos(w/(g+w))*180/Math.PI+'deg'))};
 const ro=new ResizeObserver(lean);ro.observe(box);
 b.onclick=()=>{const f=box.classList.toggle('fell');b.textContent=f?'Stand them up again':'Push the first domino'}}

/* ---------- report card ---------- */
{
const keys=['life','child','literacy','unemp','income','growth','gini','invest','internet','college','poverty','govdebt','interest','revenue','manuf','months','exports','fdi','women','ca'].filter(k=>D[k].lka).map(k=>[k,...rank(k)]).sort((a,b)=>a[1]/a[2]-b[1]/b[2]),card=$('#card');
const show=k=>{const m=M[k],l=league(k),mx=Math.max(...l.map(r=>Math.abs(r.p[1])));$('#cmp-t').textContent=LABEL(m);$('#cmp-s').textContent=m.say+(m.good<0?' Lower is better.':'');
  $('#cmp').innerHTML=l.map(r=>`<div class="rk${r.c===LK?' me':''}"><span>${COUNTRY[r.c]}</span><div><i style="width:calc((100% - 118px)*${Math.abs(r.p[1])/mx})"></i><u>${m.f(r.p[1])}${r.p[0]<2025?` <small>${r.p[0]}</small>`:''}</u></div></div>`).join('');
  card.querySelectorAll('.rep').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k))};
card.innerHTML=keys.map(([k,r,n])=>`<button class="rep" data-k="${k}">${M[k].name}<s aria-hidden="true">${Array.from({length:n},(_,i)=>`<i${i===r-1?' class="me"':''}></i>`).join('')}</s><strong>${ord(r)} / ${n}</strong></button>`).join('');
card.addEventListener('click',e=>{const b=e.target.closest('.rep');if(!b)return;show(b.dataset.k);if(innerWidth<900)$('#cmp-t').scrollIntoView({behavior:calm?'auto':'smooth',block:'start'})});
show('exports');
}

/* ---------- explorer ---------- */
{
const sel=$('#xm'),groups={};Object.entries(M).forEach(([k,m])=>(groups[m.g]??=[]).push([k,m]));
Object.entries(groups).forEach(([g,a])=>{const o=h('optgroup','',sel);o.label=g;a.forEach(([k,m])=>o.append(new Option(m.name,k)))});sel.value='gdppc';
const slot={ind:c2,vnm:c3};const chips=$('#xc');
ALL.slice(1).forEach(c=>{const b=h('button','',chips,COUNTRY[c]);b.type='button';b.dataset.c=c});
const draw=()=>{const k=sel.value,m=M[k];$('#xsay').textContent=m.say+(m.unit?` Shown as ${LABEL(m).slice(m.name.length+2)}.`:'');
  chips.querySelectorAll('button').forEach(b=>{const s=slot[b.dataset.c];b.setAttribute('aria-pressed',!!s);b.style.setProperty('--k',s||'transparent');b.disabled=!D[k][b.dataset.c]});
  lineChart($('#c-x'),{f:m.f,label:m.name,gap:12,series:[...Object.keys(slot).filter(c=>D[k][c]).map(c=>({name:COUNTRY[c],data:D[k][c],color:slot[c]})),{name:'Sri Lanka',data:lk(k),color:c1,main:true}]})};
sel.addEventListener('change',draw);
chips.addEventListener('click',e=>{const c=e.target.dataset.c;if(!c)return;if(slot[c])delete slot[c];else{const used=Object.values(slot);if(used.length>1){const first=Object.keys(slot)[0];slot[c]=slot[first];delete slot[first]}else slot[c]=used.includes(c2)?c3:c2}draw()});
draw();
}
$('#watch').innerHTML=S.watch.map(w=>`<li><b>${w[0]}</b><div><h3>${w[1]}</h3><p>${w[2]}</p></div></li>`).join('');
}
