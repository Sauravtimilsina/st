(function(){
'use strict';
var S=window.SITE||{},D=document,root=D.documentElement;
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var fine=matchMedia('(pointer: fine)').matches;
function h(t,a,k){var e=D.createElement(t),n;if(a)for(n in a){if(n==='class')e.className=a[n];else e.setAttribute(n,a[n])}
  (k||[]).forEach(function(c){if(c!=null)e.appendChild(typeof c==='string'?D.createTextNode(c):c)});return e}
function $(id){return D.getElementById(id)}
function fill(id,kids){var r=$(id);kids.forEach(function(k){r.appendChild(k)})}
$('yr').textContent=new Date().getFullYear();

/* ---------- Theme ---------- */
try{var saved=localStorage.getItem('theme');if(saved)root.setAttribute('data-theme',saved)}catch(e){}
function toggleTheme(){var n=root.getAttribute('data-theme')==='light'?'dark':'light';root.setAttribute('data-theme',n);
  try{localStorage.setItem('theme',n)}catch(e){}colors()}
$('theme').addEventListener('click',toggleTheme);

/* ---------- Private contact actions (details never sit in the HTML) ---------- */
var toastT;
function toast(m){var t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove('on')},2400)}
/* Contact details live on the server (Cloudflare secrets), never in this code or repo. */
var OK={email:/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/,phone:/^\+?[0-9]{7,15}$/};
function getContact(kind){
  return fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',cache:'no-store',body:JSON.stringify({t:kind})})
   .then(function(r){if(!r.ok)throw 0;return r.json()})
   .then(function(j){if(!j||typeof j.v!=='string'||!OK[kind].test(j.v))throw 0;return j.v})}
function act(a){
  getContact(a==='call'?'phone':'email').then(function(v){
    if(a==='mail')location.href='mailto:'+v+'?subject='+encodeURIComponent('Hello from your website');
    else if(a==='call')location.href='tel:'+v;
    else if(navigator.clipboard)navigator.clipboard.writeText(v).then(function(){toast('Email address copied')},function(){toast('Copy failed. Use the email button instead.')});
    else toast('Copy is not supported here. Use the email button instead.');
  }).catch(function(){if(a==='mail')location.href='mailto:sauravtimilsina6@gmail.com?subject='+encodeURIComponent('Hello from your website');else toast('Call details are unavailable right now.')});
}
D.addEventListener('click',function(e){var b=e.target.closest('[data-act]');if(b){e.preventDefault();act(b.getAttribute('data-act'))}});

/* ---------- Hero ---------- */
var roles=S.roles||[],ri=0,ci=0,del=false,rEl=$('role');
function typeRole(){
  var w=roles[ri]||'';
  if(reduce){rEl.textContent=w;return}
  ci+=del?-1:1;rEl.textContent=w.slice(0,ci);
  var d=del?30:65;
  if(!del&&ci===w.length){del=true;d=1800}
  else if(del&&ci===0){del=false;ri=(ri+1)%roles.length;d=350}
  setTimeout(typeRole,d);
}
if(roles.length)typeRole();
if(S.cv){var cv=$('cv');cv.hidden=false;cv.setAttribute('href',S.cv)}

var lines=[['h','$ traceroute career.saurav'],['h','tracing route, max 30 hops']];
(S.education||[]).slice().reverse().forEach(function(e,i){lines.push(['ok',' '+(i+1)+'  '+e.org.split(',')[0]+'  '+e.title.split(',')[0]])});
(S.experience||[]).slice().reverse().forEach(function(x,i){lines.push(['ok',' '+(i+3)+'  '+x.org.split(',')[0]+'  '+x.role])});
lines.push(['am',' >  now: MSc Cyber Threat Intelligence'],['h','trace in progress...']);
var pre=$('trace');
function addLine(l){pre.appendChild(h('span',{class:l[0]},[l[1]+'\n']))}
function tcaret(){pre.appendChild(h('span',{class:'caret'}))}
if(reduce){lines.forEach(addLine);tcaret()}
else{var li=0;(function next(){if(li>=lines.length){tcaret();return}addLine(lines[li++]);setTimeout(next,li<3?420:600)})()}

/* ---------- Render sections from data.js ---------- */
var stats=[[(S.certs||[]).length,'Certifications'],[(S.projects||[]).length,'Projects built'],[(S.experience||[]).length,'Industry roles'],[(S.education||[]).length,'Degrees']];
fill('stats',stats.map(function(s){var b=h('b',{'data-n':s[0]},['0']);return h('div',{class:'stat'},[b,h('span',{},[s[1]])])}));

fill('newsList',(S.news||[]).map(function(n){return h('li',{},[h('span',{},[n.text]),h('time',{},[n.when])])}));
fill('svcList',(S.services||[]).map(function(v){return h('article',{class:'card'},[h('h3',{},[v.title]),h('p',{},[v.desc])])}));
fill('nowBox',(S.now||[]).map(function(f){return h('div',{},[h('dt',{},[f.k]),h('dd',{},[f.v])])}));
var ab=[];
(S.about||[]).forEach(function(p){ab.push(h('p',{},[p]))});
ab.push(h('dl',{class:'facts'},(S.facts||[]).map(function(f){return h('div',{},[h('dt',{},[f.k]),h('dd',{},[f.v])])})));
ab.push(h('ul',{class:'edu'},(S.education||[]).map(function(e){return h('li',{},[h('strong',{},[e.title]),h('span',{},[e.org]),h('br'),h('time',{},[e.when])])})));
fill('aboutBox',ab);

fill('expList',(S.experience||[]).map(function(x){
  return h('li',{},[h('time',{},[x.when]),h('h3',{},[x.role]),h('p',{class:'org'},[x.org]),h('ul',{},x.points.map(function(p){return h('li',{},[p])}))])}));

fill('projList',(S.projects||[]).map(function(p){
  var kids=[h('h3',{},[p.title]),h('p',{},[p.desc]),h('div',{class:'tags'},(p.tags||[]).map(function(t){return h('span',{},[t])}))];
  if(p.url)kids.push(h('p',{},[h('a',{href:p.url,rel:'noopener noreferrer',target:'_blank'},['View on GitHub'])]));
  return h('article',{class:'card'+(p.featured?' feature':'')},kids)}));

fill('skillList',(S.skills||[]).map(function(g){return h('div',{},[h('h3',{},[g.group]),h('div',{class:'chips'},g.items.map(function(i){return h('span',{},[i])}))])}));

var posts=S.posts||[];
fill('postList',posts.length?posts.map(function(p){
  return h('article',{class:'card'},[h('time',{},[p.date||'']),h('h3',{},[p.title]),h('p',{},[p.summary||'']),p.url?h('a',{href:p.url,rel:'noopener noreferrer'},['Read more']):null])})
 :[h('article',{class:'card empty'},[h('h3',{},['Write-ups are on the way']),h('p',{},['TryHackMe walkthroughs, network lab notes and threat intelligence reading notes will be posted here.'])])]);


/* ---------- Icons (built with SVG DOM calls, safe under Trusted Types) ---------- */
var NS='http://www.w3.org/2000/svg';
var IC={
 mail:[['rect',{x:2,y:4,width:20,height:16,rx:2}],['path',{d:'m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7'}]],
 phone:[['path',{d:'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z'}]],
 linkedin:[['rect',{x:3,y:3,width:18,height:18,rx:3}],['path',{d:'M8 11v5M8 8v.01M12 16v-5M12 13.5a2.5 2.5 0 0 1 5 0V16'}]],
 github:[['line',{x1:6,y1:3,x2:6,y2:15}],['circle',{cx:18,cy:6,r:3}],['circle',{cx:6,cy:18,r:3}],['path',{d:'M18 9a9 9 0 0 1-9 9'}]],
 credly:[['circle',{cx:12,cy:8,r:6}],['path',{d:'M15.48 12.89 17 22l-5-3-5 3 1.52-9.11'}]],
 arrow:[['path',{d:'M7 17 17 7M7 7h10v10'}]],
 monitor:[['rect',{x:2,y:3,width:20,height:14,rx:2}],['path',{d:'M8 21h8M12 17v4'}]],
 switch:[['rect',{x:16,y:16,width:6,height:6,rx:1}],['rect',{x:2,y:16,width:6,height:6,rx:1}],['rect',{x:9,y:2,width:6,height:6,rx:1}],['path',{d:'M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3M12 12V8'}]],
 shield:[['path',{d:'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z'}]],
 router:[['rect',{x:2,y:14,width:20,height:8,rx:2}],['path',{d:'M6 18h.01M10 18h.01M15 10v4M17.84 7.17a4 4 0 0 0-5.66 0M20.66 4.34a8 8 0 0 0-11.31 0'}]],
 globe:[['circle',{cx:12,cy:12,r:10}],['path',{d:'M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z'}]],
 up:[['path',{d:'m5 12 7-7 7 7M12 19V5'}]]
};
function icon(n){var s=D.createElementNS(NS,'svg'),k;
 [['viewBox','0 0 24 24'],['fill','none'],['stroke','currentColor'],['stroke-width','1.8'],['stroke-linecap','round'],['stroke-linejoin','round'],['aria-hidden','true']].forEach(function(a){s.setAttribute(a[0],a[1])});
 (IC[n]||[]).forEach(function(p){var e=D.createElementNS(NS,p[0]);for(k in p[1])e.setAttribute(k,p[1][k]);s.appendChild(e)});return s}

/* ---------- Social + connect (no contact details in the page) ---------- */
var L=S.links||{};
var soc=[['linkedin','LinkedIn','Professional profile and experience'],['github','GitHub','Code and project repositories'],['credly','Credly','Verified digital badges']];
var hs=$('heroSocial');
soc.forEach(function(s){if(L[s[0]])hs.appendChild(h('a',{class:'sbtn',href:L[s[0]],target:'_blank',rel:'noopener noreferrer','aria-label':s[1],title:s[1]},[icon(s[0])]))});
hs.appendChild(h('button',{class:'sbtn',type:'button','data-act':'mail','aria-label':'Email me',title:'Email me'},[icon('mail')]));
hs.appendChild(h('button',{class:'sbtn',type:'button','data-act':'call','aria-label':'Call me',title:'Call me'},[icon('phone')]));
function conn(tag,attrs,ic,title,sub){attrs['class']='card conn flat';return h(tag,attrs,[h('span',{class:'ci'},[icon(ic)]),h('span',{},[h('b',{},[title]),h('small',{},[sub])]),h('span',{class:'go'},[icon('arrow')])])}
var cc=[conn('button',{type:'button','data-act':'mail'},'mail','Email','Send me a message'),conn('button',{type:'button','data-act':'call'},'phone','Call','Speak with me directly')];
soc.forEach(function(s){if(L[s[0]])cc.push(conn('a',{href:L[s[0]],target:'_blank',rel:'noopener noreferrer'},s[0],s[1],s[2]))});
fill('connect',cc);

/* ---------- Roadmap ---------- */
fill('roadList',(S.roadmap||[]).map(function(r){return h('li',{},[h('time',{},[r.when]),h('h3',{},[r.title]),h('p',{class:'org'},[r.desc])])}));

/* ---------- Certifications with filter ---------- */
function issuer(n){return /^AWS/.test(n)?'AWS':/^Cisco/.test(n)?'Cisco':/^TryHackMe/.test(n)?'TryHackMe':'Islington College'}
var cf='All',certs=S.certs||[],cfBar=$('certFilter');
function drawCerts(){var ul=$('certList');ul.textContent='';
 certs.filter(function(c){return cf==='All'||issuer(c.name)===cf}).forEach(function(c){
  ul.appendChild(h('li',{},[h('span',{},[c.url?h('a',{href:c.url,rel:'noopener noreferrer',target:'_blank'},[c.name]):c.name]),h('time',{},[c.when])]))});
 Array.prototype.forEach.call(cfBar.children,function(b){b.setAttribute('aria-pressed',b.textContent===cf?'true':'false')})}
['All'].concat(certs.map(function(c){return issuer(c.name)}).filter(function(v,i,a){return a.indexOf(v)===i})).forEach(function(n){
 var b=h('button',{type:'button','aria-pressed':'false'},[n]);b.addEventListener('click',function(){cf=n;drawCerts()});cfBar.appendChild(b)});
drawCerts();

/* ---------- Back to top ---------- */
var up=$('up');up.appendChild(icon('up'));
up.addEventListener('click',function(){scrollTo({top:0,behavior:reduce?'auto':'smooth'})});
addEventListener('scroll',function(){up.classList.toggle('show',scrollY>700)},{passive:true});

fill('labGrid',(S.labs||[]).map(function(l){return h('a',{'class':'card lablink flat',href:l.href},[h('h3',{},[l.title]),h('p',{},[l.desc]),h('div',{'class':'tags'},l.tags.map(function(x){return h('span',{},[x])}))])}));
/* ---------- Reveal + counters ---------- */
function count(el){var t=+el.getAttribute('data-n');if(reduce||!t){el.textContent=t;return}var s=performance.now();
  (function f(n){var p=Math.min((n-s)/900,1);el.textContent=Math.round(t*p);if(p<1)requestAnimationFrame(f)})(s)}
var targets=D.querySelectorAll('.wrap > *:not(.stats), .timeline > li, .card, .stat');
if('IntersectionObserver' in window&&!reduce){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');var b=e.target.querySelector&&e.target.querySelector('b[data-n]');if(b)count(b);io.unobserve(e.target)}})},{threshold:.08});
  targets.forEach(function(e){e.classList.add('rv');io.observe(e)});
}else D.querySelectorAll('b[data-n]').forEach(count);

/* ---------- Card spotlight + tilt, scroll bar ---------- */
if(fine)D.addEventListener('pointermove',function(e){
  var c=e.target.closest&&e.target.closest('.card');if(!c)return;
  var r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  c.style.setProperty('--mx',x+'px');c.style.setProperty('--my',y+'px');
  if(!reduce&&!c.classList.contains('feature')&&!c.classList.contains('empty')&&!c.classList.contains('flat'))c.style.transform='rotateX('+((y/r.height-.5)*-4).toFixed(2)+'deg) rotateY('+((x/r.width-.5)*4).toFixed(2)+'deg)';
},{passive:true});
D.addEventListener('pointerout',function(e){var c=e.target.closest&&e.target.closest('.card');if(c)c.style.transform=''});
var bar=$('bar');
function prog(){var m=root.scrollHeight-innerHeight;bar.style.transform='scaleX('+(m>0?scrollY/m:0)+')'}
addEventListener('scroll',prog,{passive:true});prog();

/* ---------- Quick menu (Ctrl/Cmd + K) ---------- */
var items=[['Go to Latest','#news'],['Go to About','#about'],['Go to What I do','#services'],['Go to Experience','#experience'],['Go to Projects','#projects'],['Go to Skills','#skills'],['Go to Certifications','#certs'],['Go to Writing','#writing'],['Go to Labs','#labs'],['Open Network lab page','page:/network-lab.html'],['Open SOC lab page','page:/soc-lab.html'],['Go to Roadmap','#roadmap'],['Go to Contact','#contact'],['Open LinkedIn','link:linkedin'],['Open GitHub','link:github'],['Open Credly','link:credly'],
 ['Email me','mail'],['Call me','call'],['Copy email address','copy'],['Switch theme','theme']];
var pal=$('pal'),pin=$('pin'),pl=$('plist'),sel=0,shown=[],lastFocus;
function draw(){pl.textContent='';shown.forEach(function(it,i){
  var li=h('li',{role:'option','aria-selected':i===sel?'true':'false'},[h('span',{},[it[0]]),h('small',{},[it[1].charAt(0)==='#'?'section':it[1].indexOf('link:')===0||it[1].indexOf('page:')===0?'link':'action'])]);
  li.addEventListener('click',function(){run(it)});pl.appendChild(li)})}
function filter(){var q=pin.value.toLowerCase();shown=items.filter(function(i){return i[0].toLowerCase().indexOf(q)>-1});sel=0;draw()}
function run(it){closePal();if(it[1].charAt(0)==='#'){location.hash=it[1]}else if(it[1]==='theme'){toggleTheme()}else if(it[1].indexOf('page:')===0){location.href=it[1].slice(5)}else if(it[1].indexOf('link:')===0){var u=(S.links||{})[it[1].slice(5)];if(u)window.open(u,'_blank','noopener')}else act(it[1])}
function openPal(){lastFocus=D.activeElement;pal.hidden=false;pin.value='';filter();pin.focus()}
function closePal(){pal.hidden=true;if(lastFocus&&lastFocus.focus)lastFocus.focus()}
$('kbtn').addEventListener('click',openPal);
pal.addEventListener('click',function(e){if(e.target===pal)closePal()});
pin.addEventListener('input',filter);
pin.addEventListener('keydown',function(e){
  if(e.key==='ArrowDown'){e.preventDefault();sel=Math.min(sel+1,shown.length-1);draw()}
  else if(e.key==='ArrowUp'){e.preventDefault();sel=Math.max(sel-1,0);draw()}
  else if(e.key==='Enter'&&shown[sel]){e.preventDefault();run(shown[sel])}
});
addEventListener('keydown',function(e){
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();pal.hidden?openPal():closePal()}
  else if(e.key==='Escape'&&!pal.hidden)closePal();
});

/* ---------- Network canvas ---------- */
var cv=$('net'),ctx,W,H,pts=[],mx=-999,my=-999,cIce,cAmb;
function colors(){var s=getComputedStyle(root);cIce=s.getPropertyValue('--ice').trim();cAmb=s.getPropertyValue('--amb').trim()}
function rgba(hex,a){var n=parseInt(hex.slice(1),16);return 'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+a+')'}
if(cv&&!reduce){
  ctx=cv.getContext('2d');colors();
  var dpr=Math.min(devicePixelRatio||1,2);
  var size=function(){W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    var n=Math.min(70,Math.floor(W*H/22000));pts=[];for(var k=0;k<n;k++)pts.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.25,vy:(Math.random()-.5)*.25})};
  addEventListener('resize',size);
  addEventListener('pointermove',function(e){mx=e.clientX;my=e.clientY},{passive:true});
  var draw2=function(){
    ctx.clearRect(0,0,W,H);
    for(var a=0;a<pts.length;a++){var p=pts[a];p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
      for(var b=a+1;b<pts.length;b++){var q=pts[b],dx=p.x-q.x,dy=p.y-q.y,d=dx*dx+dy*dy;
        if(d<16000){ctx.strokeStyle=rgba(cIce,.14*(1-d/16000));ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()}}
      var ex=p.x-mx,ey=p.y-my,md=ex*ex+ey*ey,hot=md<26000;
      if(hot){ctx.strokeStyle=rgba(cAmb,.5*(1-md/26000));ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(mx,my);ctx.stroke()}
      ctx.fillStyle=hot?cAmb:rgba(cIce,.55);ctx.beginPath();ctx.arc(p.x,p.y,hot?2.6:1.7,0,6.283);ctx.fill()}
    requestAnimationFrame(draw2)};
  size();draw2();
}
})();
