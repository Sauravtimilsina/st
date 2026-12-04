(function(){
'use strict';
var K=window.LK,h=K.h,$=K.$;
/* ---------- IPv4 maths (unsigned 32-bit) ---------- */
function parse(s){var m=/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec((s||'').trim());if(!m)return null;var n=0;for(var i=1;i<=4;i++){var o=+m[i];if(o>255)return null;n=n*256+o}return n>>>0}
function ip(n){return [(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255].join('.')}
function mask(p){return p===0?0:((0xFFFFFFFF<<(32-p))>>>0)}
function calc(addr,p){var m=mask(p),net=(addr&m)>>>0,bc=(net|(~m>>>0))>>>0,total=Math.pow(2,32-p),first,last,usable;
 if(p===32){first=last=net;usable=1}else if(p===31){first=net;last=bc;usable=2}else{first=net+1;last=bc-1;usable=total-2}
 return{p:p,mask:m,wild:(~m>>>0),net:net,bc:bc,first:first,last:last,usable:usable,total:total}}
function inR(a,base,p){return ((a&mask(p))>>>0)===((base&mask(p))>>>0)}
function kind(a){
 var R=[['0.0.0.0',8,'"This network" (RFC 1122), not routable'],['10.0.0.0',8,'Private (RFC 1918)'],['100.64.0.0',10,'Shared address space for carrier-grade NAT (RFC 6598)'],['127.0.0.0',8,'Loopback'],['169.254.0.0',16,'Link-local (APIPA)'],['172.16.0.0',12,'Private (RFC 1918)'],['192.0.2.0',24,'Documentation (RFC 5737)'],['192.168.0.0',16,'Private (RFC 1918)'],['198.51.100.0',24,'Documentation (RFC 5737)'],['203.0.113.0',24,'Documentation (RFC 5737)'],['224.0.0.0',4,'Multicast'],['240.0.0.0',4,'Reserved for future use']];
 for(var i=0;i<R.length;i++)if(inR(a,parse(R[i][0]),R[i][1]))return R[i][2];return 'Public (globally routable)'}
function bits(n){var s=(n>>>0).toString(2);while(s.length<32)s='0'+s;return s}
function pad(n,w){return String(n).padStart?String(n).padStart(w,'0'):n}
function fmt(n){return n.toLocaleString('en-US')}

/* ---------- UI shell ---------- */
var TABS=[['calc','Calculator'],['vlsm','VLSM planner'],['quiz','Practice']],cur='calc',panel=$('spanel');
function tabs(){var t=$('stabs');t.textContent='';TABS.forEach(function(x){var b=h('button',{type:'button','aria-pressed':cur===x[0]?'true':'false'},[x[1]]);b.addEventListener('click',function(){cur=x[0];show()});t.appendChild(b)})}
function show(){tabs();panel.textContent='';panel.appendChild(cur==='calc'?calcView():cur==='vlsm'?vlsmView():quizView())}

/* ---------- Calculator ---------- */
function calcView(){
 var d=h('div'),ipIn=h('input',{'class':'flt',type:'text',value:'192.168.10.77',spellcheck:'false','aria-label':'IPv4 address'}),pIn=h('input',{'class':'flt sm',type:'number',min:'0',max:'32',value:'26','aria-label':'Prefix length'}),
 row=h('div',{'class':'inrow'},[h('label',{},['IPv4 address',ipIn]),h('label',{},['Prefix length (/n)',pIn])]),out=h('div',{'aria-live':'polite'}),msg=h('p',{'class':'note'});
 d.appendChild(row);d.appendChild(msg);d.appendChild(out);
 function run(){out.textContent='';msg.textContent='';var a=parse(ipIn.value),p=parseInt(pIn.value,10);
  if(a===null){msg.textContent='Enter a valid IPv4 address such as 192.168.10.77.';return}
  if(isNaN(p)||p<0||p>32){msg.textContent='The prefix length must be between 0 and 32.';return}
  var c=calc(a,p),b=bits(a),bx=h('div',{'class':'bitrow',role:'img','aria-label':'Binary view: first '+p+' bits are the network part'});
  for(var o=0;o<4;o++){var g=h('span',{'class':'oct'});for(var i=0;i<8;i++){var k=o*8+i;g.appendChild(h('i',{'class':k<p?'nb':'hb'},[b.charAt(k)]))}bx.appendChild(g)}
  out.appendChild(h('div',{'class':'bitwrap'},[bx,h('p',{'class':'note'},['Blue bits are the network part ('+p+' bits). Amber bits are the host part ('+(32-p)+' bits).'])]));
  var rows=[['Network address',ip(c.net)+'/'+p],['Subnet mask',ip(c.mask)],['Wildcard mask',ip(c.wild)],['Broadcast address',p>=31?'none for /'+p:ip(c.bc)],['First usable host',ip(c.first)],['Last usable host',ip(c.last)],['Usable hosts',fmt(c.usable)],['Total addresses',fmt(c.total)],['Address type',kind(a)]];
  var g=h('div',{'class':'facts'});rows.forEach(function(r){g.appendChild(h('div',{},[h('dt',{},[r[0]]),h('dd',{'class':'mono'},[r[1]])]))});
  out.appendChild(h('dl',{'class':'facts'},rows.map(function(r){return h('div',{},[h('dt',{},[r[0]]),h('dd',{'class':'mono'},[r[1]])])})));
  if(p===31)out.appendChild(h('p',{'class':'note'},['A /31 is used on point-to-point links (RFC 3021): both addresses are usable and there is no broadcast address.']));
  if(p===32)out.appendChild(h('p',{'class':'note'},['A /32 is a single host address, often used for loopbacks and routes to one device.']));}
 ipIn.addEventListener('input',run);pIn.addEventListener('input',run);run();return d}

/* ---------- VLSM planner ---------- */
function vlsmView(){
 var d=h('div'),base=h('input',{'class':'flt',type:'text',value:'192.168.10.0/24',spellcheck:'false','aria-label':'Base network'}),
 req=h('input',{'class':'flt',type:'text',value:'60, 28, 10, 2',spellcheck:'false','aria-label':'Hosts needed per subnet'}),
 out=h('div',{'aria-live':'polite'}),msg=h('p',{'class':'note'});
 d.appendChild(h('p',{'class':'note'},['Enter a base network and the number of hosts each subnet needs. The planner gives the biggest subnets first, aligned on valid boundaries, which is how VLSM is done by hand.']));
 d.appendChild(h('div',{'class':'inrow'},[h('label',{},['Base network (CIDR)',base]),h('label',{},['Hosts needed, comma separated',req])]));d.appendChild(msg);d.appendChild(out);
 function run(){out.textContent='';msg.textContent='';var m=/^(.+)\/(\d{1,2})$/.exec(base.value.trim());if(!m||parse(m[1])===null||+m[2]>30){msg.textContent='Enter a base network like 192.168.10.0/24 (prefix 30 or smaller).';return}
  var bp=+m[2],start=(parse(m[1])&mask(bp))>>>0,limit=start+Math.pow(2,32-bp);
  var list=req.value.split(',').map(function(s){return parseInt(s.trim(),10)}).filter(function(n){return !isNaN(n)});
  if(!list.length||list.some(function(n){return n<1||n>4294967000})){msg.textContent='List the hosts needed, for example 60, 28, 10, 2.';return}
  if(list.length>40){msg.textContent='Please plan 40 subnets or fewer at a time.';return}
  var items=list.map(function(n,i){return{n:n,i:i}}).sort(function(a,b){return b.n-a.n||a.i-b.i}),cur2=start,res=[],fail=false;
  items.forEach(function(it){var p=30;while(p>0&&Math.pow(2,32-p)-2<it.n)p--;var size=Math.pow(2,32-p),at=Math.ceil((cur2-start)/size)*size+start;
   if(at+size>limit){fail=true;res.push({it:it,p:p,size:size,fit:false});return}
   var c=calc(at,p);res.push({it:it,p:p,size:size,c:c,fit:true});cur2=at+size});
  var tb=h('tbody');res.forEach(function(r,k){tb.appendChild(h('tr',{},r.fit?[h('td',{},['Subnet '+(k+1)]),h('td',{},[String(r.it.n)]),h('td',{},[ip(r.c.net)+'/'+r.p]),h('td',{},[ip(r.c.mask)]),h('td',{},[ip(r.c.first)+' to '+ip(r.c.last)]),h('td',{},[ip(r.c.bc)]),h('td',{},[fmt(r.c.usable)])]:[h('td',{},['Subnet '+(k+1)]),h('td',{},[String(r.it.n)]),h('td',{'colspan':'5','class':'bad'},['Does not fit in '+base.value.trim()])]))});
  out.appendChild(h('div',{'class':'capwrap'},[h('table',{'class':'cap'},[h('thead',{},[h('tr',{},['Order','Hosts needed','Subnet','Mask','Usable range','Broadcast','Usable'].map(function(x){return h('th',{},[x])}))]),tb])]));
  var used=(cur2-start),total=limit-start;
  out.appendChild(h('p',{'class':fail?'note bad':'note'},[fail?'The requirements are larger than the base network. Use a bigger block or fewer hosts.':'Address space used: '+fmt(used)+' of '+fmt(total)+' ('+Math.round(used*100/total)+'%). Free space starts at '+(cur2<limit?ip(cur2):'n/a')+'.']))}
 base.addEventListener('input',run);req.addEventListener('input',run);run();return d}

/* ---------- Practice ---------- */
var score=0,asked=0,q=null;
function rnd(n){return Math.floor(Math.random()*n)}
function newQ(){var p=20+rnd(11),a=((10<<24)|(rnd(256)<<16)|(rnd(256)<<8)|rnd(256))>>>0;
 if(rnd(2)){a=((192<<24)|(168<<16)|(rnd(256)<<8)|rnd(256))>>>0;p=22+rnd(9)}
 var c=calc(a,p),t=rnd(4);
 if(t===0)return{q:'What is the network address of '+ip(a)+'/'+p+'?',a:ip(c.net),e:'Keep the first '+p+' bits and set all host bits to 0. Mask '+ip(c.mask)+' gives '+ip(c.net)+'.'};
 if(t===1)return{q:'What is the broadcast address of '+ip(a)+'/'+p+'?',a:ip(c.bc),e:'Keep the network bits and set every host bit to 1. The result is '+ip(c.bc)+'.'};
 if(t===2)return{q:'How many usable hosts are in a /'+p+' subnet? (Enter a number)',a:String(c.usable),e:'2^(32-'+p+') = '+fmt(c.total)+' addresses, minus the network and broadcast addresses = '+fmt(c.usable)+'.'};
 var b=((a&mask(p))>>>0)+(rnd(2)?c.total+rnd(5):rnd(c.total));b=b>>>0;var yes=inR(b,a,p);
 return{q:'Is '+ip(b)+' in the same subnet as '+ip(a)+'/'+p+'? (yes or no)',a:yes?'yes':'no',e:'The subnet is '+ip(c.net)+' to '+ip(c.bc)+'. '+ip(b)+(yes?' falls inside it.':' falls outside it.')}}
function quizView(){var d=h('div'),stat=h('p',{'class':'note'}),qt=h('h3'),inp=h('input',{'class':'flt',type:'text',autocomplete:'off',spellcheck:'false','aria-label':'Your answer'}),fb=h('p',{'aria-live':'polite'}),ck=h('button',{type:'button','class':'btn small'},['Check answer']),nx=h('button',{type:'button','class':'btn ghost small'},['Next question']),answered=false;
 function st(){stat.textContent='Score: '+score+' / '+asked}
 function nq(){q=newQ();answered=false;qt.textContent=q.q;inp.value='';fb.textContent='';fb.className='';inp.disabled=false;inp.focus();st()}
 function chk(){if(answered)return;var v=inp.value.trim().toLowerCase();if(!v)return;answered=true;asked++;var ok=v===q.a.toLowerCase();if(ok)score++;fb.className=ok?'ok':'bad';fb.textContent=(ok?'Correct. ':'Not quite. The answer is '+q.a+'. ')+q.e;inp.disabled=true;st()}
 ck.addEventListener('click',chk);nx.addEventListener('click',nq);inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();answered?nq():chk()}});
 d.appendChild(stat);d.appendChild(qt);d.appendChild(inp);d.appendChild(h('div',{'class':'rowbtn'},[ck,nx]));d.appendChild(fb);nq();return d}
show();
})();
