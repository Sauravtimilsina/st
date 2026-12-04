(function(){
'use strict';
var LINKS={home:'/',labs:'/labs.html'};
var D=document,root=D.documentElement,NS='http://www.w3.org/2000/svg';
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function $(i){return D.getElementById(i)}
function h(t,a,k){var e=D.createElement(t),n;if(a)for(n in a){if(a[n]===false||a[n]==null)continue;e.setAttribute(n,a[n])}
  (k||[]).forEach(function(c){if(c!=null)e.appendChild(typeof c==='string'?D.createTextNode(c):c)});return e}
function svgEl(t,a){var e=D.createElementNS(NS,t),n;if(a)for(n in a)e.setAttribute(n,a[n]);return e}
var IC={
 monitor:[['rect',{x:2,y:3,width:20,height:14,rx:2}],['path',{d:'M8 21h8M12 17v4'}]],
 switch:[['rect',{x:16,y:16,width:6,height:6,rx:1}],['rect',{x:2,y:16,width:6,height:6,rx:1}],['rect',{x:9,y:2,width:6,height:6,rx:1}],['path',{d:'M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3M12 12V8'}]],
 shield:[['path',{d:'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z'}]],
 router:[['rect',{x:2,y:14,width:20,height:8,rx:2}],['path',{d:'M6 18h.01M10 18h.01M15 10v4M17.84 7.17a4 4 0 0 0-5.66 0M20.66 4.34a8 8 0 0 0-11.31 0'}]],
 globe:[['circle',{cx:12,cy:12,r:10}],['path',{d:'M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z'}]],
 server:[['rect',{x:2,y:2,width:20,height:8,rx:2}],['rect',{x:2,y:14,width:20,height:8,rx:2}],['path',{d:'M6 6h.01M6 18h.01'}]],
 alert:[['path',{d:'m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3M12 9v4M12 17h.01'}]]
};
function iconEls(n){return (IC[n]||[]).map(function(p){return svgEl(p[0],p[1])})}
function icon(n){var s=svgEl('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.8,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'});iconEls(n).forEach(function(e){s.appendChild(e)});return s}

/* theme */
try{var sv=localStorage.getItem('theme');if(sv)root.setAttribute('data-theme',sv)}catch(e){}
function toggleTheme(){var n=root.getAttribute('data-theme')==='light'?'dark':'light';root.setAttribute('data-theme',n);try{localStorage.setItem('theme',n)}catch(e){}colors()}

/* nav */
var page=D.body.getAttribute('data-page'),nav=$('nav');
nav.className='nav';
nav.appendChild(h('a',{'class':'logo',href:LINKS.home,'aria-label':'Saurav Timilsina, home'},['st',h('span',{},['@']),'kathmandu']));
var tb=h('button',{'class':'icon',type:'button','aria-label':'Switch light or dark theme'},['\u25D0']);tb.addEventListener('click',toggleTheme);
nav.appendChild(h('nav',{'aria-label':'Primary'},[
 h('a',{href:LINKS.home},['Home']),
 h('a',{href:LINKS.labs,'aria-current':page?'page':null},['All labs']),tb]));
var back=$('back');if(back)back.setAttribute('href',LINKS.labs);
var SITE=window.SITE||{},grid=$('labGrid');
if(grid)(SITE.labs||[]).forEach(function(l){grid.appendChild(h('a',{'class':'card lablink flat',href:l.href},[h('h3',{},[l.title]),h('p',{},[l.desc]),h('div',{'class':'tags'},l.tags.map(function(x){return h('span',{},[x])}))]))});
D.addEventListener('pointermove',function(e){var c=e.target.closest&&e.target.closest('.card');if(!c)return;var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')},{passive:true});
var yr=$('yr');if(yr)yr.textContent=new Date().getFullYear();

/* toast */
var toastEl=h('div',{id:'toast',role:'status','aria-live':'polite'});D.body.appendChild(toastEl);var tt;
function toast(m){toastEl.textContent=m;toastEl.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){toastEl.classList.remove('on')},2200)}

/* progress bar */
var bar=$('bar');function prog(){var m=root.scrollHeight-innerHeight;bar.style.transform='scaleX('+(m>0?scrollY/m:0)+')'}
addEventListener('scroll',prog,{passive:true});prog();

/* background network */
var cv=$('net'),cIce,cAmb;
function colors(){var s=getComputedStyle(root);cIce=s.getPropertyValue('--ice').trim();cAmb=s.getPropertyValue('--amb').trim()}
function rgba(hex,a){var n=parseInt(hex.slice(1),16);return 'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+a+')'}
colors();
if(cv&&!reduce&&cv.getContext&&cv.getContext('2d')){
 var ctx=cv.getContext('2d'),W,H,pts=[],dpr=Math.min(devicePixelRatio||1,2);
 var size=function(){W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
  var n=Math.min(55,Math.floor(W*H/26000));pts=[];for(var k=0;k<n;k++)pts.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.22,vy:(Math.random()-.5)*.22})};
 addEventListener('resize',size);size();
 (function draw(){ctx.clearRect(0,0,W,H);
  for(var a=0;a<pts.length;a++){var p=pts[a];p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
   for(var b=a+1;b<pts.length;b++){var q=pts[b],dx=p.x-q.x,dy=p.y-q.y,d=dx*dx+dy*dy;if(d<15000){ctx.strokeStyle=rgba(cIce,.12*(1-d/15000));ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()}}
   ctx.fillStyle=rgba(cIce,.5);ctx.beginPath();ctx.arc(p.x,p.y,1.6,0,6.283);ctx.fill()}
  requestAnimationFrame(draw)})();
}
window.LK={h:h,$:$,svgEl:svgEl,icon:icon,iconEls:iconEls,reduce:reduce,toast:toast};
})();
