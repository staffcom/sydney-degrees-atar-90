{
const D=window.DATA,$=(s,e=document)=>e.querySelector(s),T=D.types,BY=Object.fromEntries(T.map(t=>[t.id,t]));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const usd=v=>v==null?'No data':'$'+Math.round(v).toLocaleString('en-AU'),pct=(v,d=0)=>v==null?'No data':(+v).toFixed(d)+'%';
const ord=n=>n+(['th','st','nd','rd'][(n%100>>3^1&&n%10)]||'th');
const SC=['Slow AI','Steady AI','Fast AI','Fast AI + robots'],COL=['Today','Slow AI','Steady AI','Fast AI','+ robots'];
const BAND=['Safe','Borderline','Needs strong subjects','Long shot','No ATAR rank','Closed for 2027'];
const ICON=['<circle cx="8" cy="8" r="7" fill="currentColor"/>','<circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 2a6 6 0 0 0 0 12z" fill="currentColor"/>','<circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 5v6M5 8h6" stroke="currentColor" stroke-width="2"/>','<circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="2"/>','<path d="M2 8h12" stroke="currentColor" stroke-width="2.5"/>','<circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 12 12 4" stroke="currentColor" stroke-width="2"/>'];
const chance=b=>`<span class="chance"><svg viewBox="0 0 16 16" aria-hidden="true">${ICON[b]}</svg><span>${BAND[b]}</span></span>`;
const EFF=['Low','Moderate','High','Very high'];
const sq=([a,b])=>`<span class="sq" aria-hidden="true">${[0,1,2,3].map(i=>`<i class="${i<=a?'on':i<=b?'hf':''}"></i>`).join('')}</span>`,eff=([a,b])=>a===b?EFF[a]:`${EFF[a]} to ${EFF[b].toLowerCase()}`;
document.querySelectorAll('[data-b]').forEach(e=>e.innerHTML=chance(+e.dataset.b));

/* tooltip */
const tip=$('#tip');
const showTip=(html,x,y)=>{tip.innerHTML=html;tip.hidden=false;const w=tip.offsetWidth,h=tip.offsetHeight,vw=document.documentElement.clientWidth;tip.style.left=Math.max(8,Math.min(x+16,scrollX+vw-w-8))+'px';tip.style.top=Math.max(scrollY+8,y-h-14)+'px'};
const hideTip=()=>{tip.hidden=true};
addEventListener('scroll',hideTip,{passive:true});

/* network chart */
const net=$('#net'),pick=$('#pick');
pick.innerHTML='<option value="">Choose a degree</option>'+T.filter(t=>t.rank[0]&&!D.net.includes(t.id)).sort((a,b)=>a.label.localeCompare(b.label)).map(t=>`<option value="${t.id}">${esc(t.label)}</option>`).join('');
function drawNet(){
  const W=net.clientWidth;if(!W)return;const sm=W<560;
  let ids=(sm?D.netSmall:D.net).slice();if(pick.value)ids.push(pick.value);
  $('#nn').textContent=ids.length;
  const n=ids.length,rh=sm?25:Math.max(24,Math.min(28,560/n)),top=sm?44:38,L=26,R=sm?192:224,H=top+n*rh,dx=(W-L-R)/4,x=i=>L+12+i*dx;
  const pos=[0,1,2,3,4].map(c=>{const o=ids.slice().sort((a,b)=>BY[a].rank[c]-BY[b].rank[c]);return Object.fromEntries(o.map((d,i)=>[d,top+i*rh+rh/2]))});
  net.setAttribute('viewBox',`0 0 ${W} ${H}`);net.style.height=H+'px';
  let h=COL.map((c,i)=>`<text class="h" x="${x(i)}" y="${sm?i%2?36:16:18}" text-anchor="${i?'middle':'start'}" ${i?'':`dx="-12"`}>${sm?['Today','Slow AI','Steady AI','Fast AI','+ robots'][i]:c}</text>`).join('');
  const kind=d=>d===pick.value?2:D.seven.includes(d)?1:0;
  for(const d of ids.sort((a,b)=>kind(a)-kind(b))){
    const t=BY[d],k=kind(d);let p=`M${x(0)} ${pos[0][d]}`;
    for(let i=0;i<4;i++)p+=`H${x(i)+dx*.26}L${x(i+1)-dx*.26} ${pos[i+1][d]}H${x(i+1)}`;
    h+=`<g class="ln ${['','s','p'][k]}" tabindex="0" role="link" data-id="${d}" aria-label="${esc(t.label)}: today ${ord(t.rank[0])}, slow AI ${ord(t.rank[1])}, steady AI ${ord(t.rank[2])}, fast AI ${ord(t.rank[3])}, robots too ${ord(t.rank[4])}">`+
      `<rect x="${x(4)+10}" y="${pos[4][d]-rh/2}" width="${W-x(4)-10}" height="${rh}" fill="transparent"/>`+(k?`<path class="halo" d="${p}"/>`:'')+`<path class="l" d="${p}"/><path class="hit" d="${p}"/>`+
      [0,1,2,3,4].map(i=>`<circle cx="${x(i)}" cy="${pos[i][d]}" r="${k?5.5:4}"/>`).join('')+
      `<text x="${x(0)-10}" y="${pos[0][d]+5}" text-anchor="end">${t.rank[0]}</text><text x="${x(4)+13}" y="${pos[4][d]+5}">${t.rank[4]}</text><text x="${x(4)+(sm?36:37)}" y="${pos[4][d]+5}">${esc(sm?t.short:t.mid)}</text></g>`;
  }
  net.innerHTML=h;
}
const netTip=(id,x,y)=>{const t=BY[id];showTip(`<b>${esc(t.label)}</b>${pct(t.ft3,0)} in full-time work after 3 years. Typical pay ${usd(t.pay)}.<table>${COL.map((c,i)=>`<tr><td>${i==4?'Fast AI + robots':c}</td><td>${ord(t.rank[i])}</td></tr>`).join('')}</table>`,x,y)};
net.addEventListener('pointermove',e=>{const g=e.target.closest('.ln');g?netTip(g.dataset.id,e.pageX,e.pageY):hideTip()});
net.addEventListener('pointerleave',hideTip);
net.addEventListener('focusin',e=>{const g=e.target.closest('.ln');if(g&&g.matches(':focus-visible')){const r=g.querySelector('rect').getBoundingClientRect();netTip(g.dataset.id,r.left+scrollX,r.top+scrollY)}});
net.addEventListener('focusout',hideTip);
net.addEventListener('click',e=>{const g=e.target.closest('.ln');if(g)go(g.dataset.id)});
net.addEventListener('keydown',e=>{const g=e.target.closest('.ln');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();go(g.dataset.id)}});
pick.addEventListener('change',drawNet);

/* explorer */
const F={q:$('#q'),f:$('#f'),c:$('#c'),a:$('#a'),o:$('#o')},xt=$('#xt');let sp=1;let full=false;const opened=new Set(),all=new Set(),combo=new Set();
F.f.innerHTML='<option value="">All fields</option>'+[...new Set(T.map(t=>t.field))].map(f=>`<option>${esc(f)}</option>`).join('');
const X0=40e3,X1=180e3,px=v=>Math.max(0,Math.min(100,(v-X0)/(X1-X0)*100));
const CS={};D.courses.forEach(c=>(CS[c.t]??=[]).push(c));
const HAY=Object.fromEntries(T.map(t=>[t.id,[t.label,t.field,...t.j5.map(j=>j[0]),...CS[t.id].flatMap(c=>[c.n,D.unis[c.u]])].join(' ').toLowerCase()]));
const sum=t=>`<tr class="sum"><td class="w"><button class="open-b" aria-expanded="${opened.has(t.id)}" aria-controls="d-${t.id}"><svg width="10" height="14" viewBox="0 0 10 14" aria-hidden="true"><path d="M2 1.5 8 7l-6 5.5" fill="none" stroke="currentColor" stroke-width="3"/></svg>${esc(t.label)}</button><div class="s" style="padding-left:19px">${esc(t.field)}</div></td>
<td data-l="With a 90">${chance(t.avail)}<div class="s">${t.reach} of ${t.nopen} courses in reach</div></td>
<td data-l="Full-time work"><div class="v num">${pct(t.ft3,1)}</div><div class="s num">6 months: ${pct(t.ft6,1)}</div></td>
<td data-l="Typical pay"><div class="v num">${usd(t.pay)}</div>${t.lo?`<div class="rng" role="img" aria-label="Middle half earn ${usd(t.lo)} to ${usd(t.hi)}"><i style="left:${px(t.lo)}%;width:${px(t.hi)-px(t.lo)}%"></i><u style="left:${px(t.pay)}%"></u></div><div class="s num">${usd(t.lo)} to ${usd(t.hi)}</div>`:''}</td>
<td data-l="Most common job"><div class="v" style="font-size:16px">${t.main?esc(t.main[0]):'No data'}</div><div class="s">${t.main?(t.assumed?'assumed':t.main[1]+'% of those in work'):''}</div></td>
<td data-l="AI effect"><div class="v ef">${sq(t.eff)}<span>${eff(t.eff)}</span></div><div class="mt" role="img" aria-label="${t.hold[sp]}% of graduate hiring left"><i style="width:${t.hold[sp]}%"></i></div><div class="s num">${t.hold[sp]}% of hiring left</div></td>
<td data-l="Place"><div class="v num">${t.rank[sp+1]??'–'}</div></td></tr>`;
function detail(t){
  const li=(a,b)=>b==null||b===''?'':`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`;
  const j1=t.j1.slice(0,4).map(j=>`${j[0]} ${j[1]}%`).join(', ');
  const fee=t.fee[0]===t.fee[1]?usd(t.fee[0]):`${usd(t.fee[0])} to ${usd(t.fee[1])}`;
  return `<div class="dg"><div><h4>What graduates do after five years</h4>${t.j5.length&&!t.assumed?'<p class="s">Share of all graduates in paid work.</p>'+t.j5.slice(0,8).map(j=>`<div class="jb"><span>${esc(j[0])}</span><b class="num">${j[1]<1?'<1':j[1]}%</b><div class="mt"><i style="width:${Math.max(1,j[1])}%"></i></div></div>`).join('')+`<div class="jb"><span class="soft">Other jobs, or not published</span><b class="num soft">${t.oth}%</b></div>`:'<p>There are no jobs data for this degree. We assume that graduates become optometrists.</p>'}${j1?`<p class="s" style="margin-top:12px">After one year: ${esc(j1)}.</p>`:''}${t.flags.length?`<p class="s"><b>Take care:</b> ${esc(t.flags.join(' '))}</p>`:''}</div>
<div><h4>The numbers</h4><dl>${li('Full-time work, about 6 months after (2025)',pct(t.ft6,1))}${li('The same, one year earlier (2024)',pct(t.ft6p,1))}${li('Full-time work, about 3 years after (2026)',pct(t.ft3,1))}${li('Starting pay',usd(t.start))}${li('Pay after about 3 years',usd(t.pay3))}${li('Typical pay, 3 to 5 years after',usd(t.pay))}${t.lo?li('Middle half earn',`${usd(t.lo)} to ${usd(t.hi)}`):''}${t.grad?li('In graduate-level jobs after 5 years, where the job is known',pct(t.grad)):''}${li('Jobs in national shortage, 2026',pct(t.shortage))}${li('Main job on the shortage list',t.rating)}${li('Job growth to 2036, without AI',(t.g10>0?'+':'')+pct(t.g10))}${li('Student contribution for one year, 2027',fee)}${li('Students in this field who finish in 9 years',`${pct(t.comp[1],1)} (${t.comp[0].toLowerCase()})`)}</dl></div>
<div><h4>What to know</h4><p>${esc(t.note)}</p><p><b>Licence or registration:</b> ${esc(t.gate)}.${t.more?' '+['','You need more study after this degree for the main job.','Many graduates study more.'][t.more]:''}</p><p><b>What AI does:</b> ${esc(t.ai)}</p>
<table class="hl num"><thead><tr><th>Scenario</th><th>Hiring left</th><th>Place of 66</th></tr></thead><tbody><tr><td>Today</td><td>100%</td><td>${t.rank[0]??'–'}</td></tr>${SC.map((s,i)=>`<tr><td>${s}</td><td>${t.hold[i]}%</td><td>${t.rank[i+1]??'–'}</td></tr>`).join('')}</tbody></table></div></div>${courses(t)}`;
}
function courses(t){
  const L=CS[t.id],nc=L.filter(c=>c.d).length,only=nc&&nc<L.length&&!combo.has(t.id),V=only?L.filter(c=>!c.d):L,lim=all.has(t.id)?1e9:10;
  return `<div class="cs"><h4>${L.length===1?'The course':'The courses'}</h4><div class="tw"><table class="stk"><thead><tr><th style="width:36%">Degree</th><th>University and campus</th><th>Years</th><th>With a 90</th><th>Last year’s ATARs before bonus points</th><th>Pages</th></tr></thead><tbody>${V.slice(0,lim).map(c=>`<tr><td class="w"><b>${esc(c.n)}</b>${c.s?`<div class="s">Also needed: ${esc(c.s)}</div>`:''}${c.m?`<div class="s">Required: ${esc(c.m)}</div>`:''}</td><td data-l="University">${esc(D.unis[c.u])}<div class="s">${esc(c.c)}</div></td><td data-l="Years" class="num">${esc(c.y)}</td><td data-l="With a 90">${c.x?`<span class="closed">${chance(5)}</span>`:chance(c.b)}${c.z||c.h?`<div class="s">${esc(c.z||c.h)}.</div>`:''}</td><td data-l="Last year’s ATARs">${esc(D.raw[c.r])}</td><td data-l="Pages"><span>${[c.w&&`<a href="${esc(c.w)}" rel="noopener">University</a>`,c.k&&`<a href="${esc(D.uac+c.k)}" rel="noopener">UAC</a>`].filter(Boolean).join(', ')}</span></td></tr>`).join('')}</tbody></table></div>
<div class="csb">${V.length>lim?`<button data-all="${t.id}">Show all ${V.length} courses</button>`:''}${nc&&nc<L.length?`<label><input type="checkbox" id="co-${t.id}" data-combo="${t.id}" ${only?'':'checked'}>Include ${nc} combined degrees</label>`:''}</div></div>`;
}
const KEY={best:t=>t.rank[sp+1]??99,work:t=>-t.ft3,pay:t=>-t.pay,ai:t=>-t.hold[sp]*1e3+t.eff[0],az:t=>t.label};
function list(){
  const q=F.q.value.trim().toLowerCase().split(/\s+/).filter(Boolean),k=KEY[F.o.value];
  const V=T.filter(t=>q.every(w=>HAY[t.id].includes(w))&&(!F.f.value||t.field===F.f.value)&&(F.c.value===''||t.avail<=+F.c.value)&&(F.a.value===''||t.eff[1]<=+F.a.value)).sort((a,b)=>{const x=k(a),y=k(b);return x<y?-1:x>y?1:0});
  xt.querySelectorAll('tbody').forEach(b=>b.remove());
  const lim=full?1e9:innerWidth<=820?12:20,cut=V.length>lim+3;$('#more').hidden=!cut;$('#more').textContent=`Show all ${V.length} types`;
  xt.insertAdjacentHTML('beforeend',(cut?V.slice(0,lim):V).map(t=>`<tbody id="${t.id}" data-id="${t.id}" class="${opened.has(t.id)?'open':''}">${sum(t)}<tr class="det" id="d-${t.id}" ${opened.has(t.id)?'':'hidden'}><td colspan="7">${opened.has(t.id)?detail(t):''}</td></tr></tbody>`).join(''));
  $('#count').textContent=`${V.length} of ${T.length} types of degree`;$('#none').hidden=!!V.length;
}
function toggle(id,on){
  const b=document.getElementById(id);if(!b)return;const o=on??!opened.has(id);o?opened.add(id):opened.delete(id);
  b.classList.toggle('open',o);$('.open-b',b).setAttribute('aria-expanded',o);const d=$('.det',b);if(o)d.firstElementChild.innerHTML=detail(BY[id]);d.hidden=!o;
}
$('#more').addEventListener('click',()=>{full=true;const k=xt.querySelectorAll('tbody').length;list();xt.querySelectorAll('.open-b')[k]?.focus({preventScroll:true})});
function go(id){hideTip();if(!document.getElementById(id)){F.q.value=F.f.value=F.c.value=F.a.value='';full=true;list()}toggle(id,true);document.getElementById(id).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});history.replaceState(null,'','#'+id);$('.open-b',document.getElementById(id)).focus({preventScroll:true})}
xt.addEventListener('click',e=>{
  const b=e.target.closest('tbody');if(!b||!b.dataset.id)return;const id=b.dataset.id;
  if(e.target.closest('[data-all]')){all.add(id);$('.det td',b).innerHTML=detail(BY[id]);return}
  if(e.target.closest('a,input,label'))return;
  if(e.target.closest('.sum')){toggle(id);history.replaceState(null,'',opened.has(id)?'#'+id:location.pathname)}
});
xt.addEventListener('change',e=>{const i=e.target.dataset.combo;if(i){e.target.checked?combo.add(i):combo.delete(i);const b=document.getElementById(i);$('.det>td',b).innerHTML=detail(BY[i]);$('#co-'+i).focus()}});
Object.values(F).forEach(e=>e.addEventListener('input',list));
$('#seg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sp=+b.dataset.s;$('#seg').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#says').textContent=D.says[sp];
  if(F.o.value==='best'||F.o.value==='ai')list();else xt.querySelectorAll('tbody').forEach(x=>{x.querySelector('.sum').outerHTML=sum(BY[x.dataset.id])})});
document.addEventListener('click',e=>{const a=e.target.closest('a[data-go]');if(a){e.preventDefault();go(a.dataset.go)}});

/* job map */
const map=$('#map');
function drawMap(){
  const W=map.clientWidth;if(!W)return;const sm=W<560,H=sm?430:540,L=36,R=14,Tp=48,B=50,x=v=>L+v/100*(W-L-R),y=v=>H-B-v/100*(H-B-Tp);
  map.setAttribute('viewBox',`0 0 ${W} ${H}`);map.style.height=H+'px';
  let h=[0,25,50,75,100].map(v=>`<line class="${v?'g':'b'}" x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}"/><text class="ax num" x="${L-8}" y="${y(v)+5}" text-anchor="end">${v}</text><text class="ax num" x="${x(v)}" y="${H-B+20}" text-anchor="${v===100?'end':v?'middle':'start'}">${v}</text>`).join('')+
  `<text class="ax" x="${L}" y="${H-6}" style="font-weight:700">How much of the work AI could do →</text><text class="ax" x="${L}" y="${14}" style="font-weight:700">↑ How well the job is protected</text>`;
  const P=D.map.filter(j=>!sm||j.m).map(j=>({...j,X:x(j.e),Y:y(j.s)})),boxes=P.map(p=>[p.X-8,p.Y-8,p.X+8,p.Y+8]),cw=7.2;
  for(const p of P){const w=p.n.length*cw,o=[[11,5,'start'],[-11,5,'end'],[0,-13,'middle'],[0,23,'middle'],[9,-9,'start'],[-9,-9,'end'],[9,19,'start'],[-9,19,'end']];let best,bs=1e9;
    for(const [i,[a,b,c]] of o.entries()){const X=p.X+a,Y=p.Y+b,l=c==='start'?X:c==='end'?X-w:X-w/2,bx=[l,Y-12,l+w,Y+4];let s=i*3+(l<L+2||l+w>W-2?900:0)+(Y>H-B-3&&Y<H-B+30||Y<Tp-26?900:0);for(const q of boxes)s+=Math.max(0,Math.min(bx[2],q[2])-Math.max(bx[0],q[0]))*Math.max(0,Math.min(bx[3],q[3])-Math.max(bx[1],q[1]));if(s<bs){bs=s;best=[X,Y,c,bx]}}
    boxes.push(best[3]);p.t=best}
  h+=P.map(p=>`<g class="${p.t2?'o':''}" data-j="${esc(p.n)}"><circle cx="${p.X}" cy="${p.Y}" r="16" fill="transparent"/><circle class="d" cx="${p.X}" cy="${p.Y}" r="6"/><text x="${p.t[0]}" y="${p.t[1]}" text-anchor="${p.t[2]}">${esc(p.n)}</text></g>`).join('');
  map.innerHTML=h;
}
map.addEventListener('pointermove',e=>{const g=e.target.closest('g');if(!g)return hideTip();const p=D.map.find(j=>j.n===g.dataset.j);showTip(`<b>${esc(p.n)}</b><table><tr><td>AI could do</td><td>${p.e} of 100</td></tr><tr><td>Protection</td><td>${p.s} of 100</td></tr>${p.h.map((v,i)=>`<tr><td>Hiring left, ${SC[i].toLowerCase().replace('ai','AI')}</td><td>${v}%</td></tr>`).join('')}</table>`,e.pageX,e.pageY)});
map.addEventListener('pointerleave',hideTip);

/* dates */
const now=new Date();let next=null;
document.querySelectorAll('[data-due]').forEach(r=>{const d=new Date(r.dataset.due);if(d<now)r.classList.add('past');else if(!next&&r.dataset.head)next=r});
if(next){$('#due-h').textContent=next.dataset.head;$('#due-t').textContent=next.dataset.text}else{$('#due').hidden=true}

list();
if(document.fonts?.ready)document.fonts.ready.then(()=>{drawNet();drawMap()});
const ro=new ResizeObserver(()=>{drawNet();drawMap()});ro.observe(net);ro.observe(map);
const h0=decodeURIComponent(location.hash.slice(1));if(BY[h0])go(h0);
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(BY[h])go(h)});
}
