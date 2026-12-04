(function(){
'use strict';
var K=window.LK,h=K.h,$=K.$;
/* ---------- Simulated captures (reserved example addresses) ---------- */
function pk(no,t,src,dst,proto,info,o){o=o||{};return{no:no,t:t,src:src,dst:dst,proto:proto,info:info,len:o.len||60,ttl:o.ttl||64,sp:o.sp,dp:o.dp,fl:o.fl||[],seq:o.seq,text:o.text||'',lines:o.lines||[],dnsq:o.dnsq||''}}
var C1=[],C2=[],C3=[];
(function(){
 var c='192.168.1.20',r='192.168.1.1',w='198.51.100.30',n=0;
 function a(t,s,d,p,i,o){C1.push(pk(++n,t,s,d,p,i,o))}
 a(0,c,r,'DNS','Standard query 0x4a2b A shop.example',{sp:51200,dp:53,len:74,dnsq:'shop.example',lines:['Transaction ID: 0x4a2b','Question: shop.example, type A']});
 a(0.012,r,c,'DNS','Standard query response 0x4a2b A 198.51.100.30',{sp:53,dp:51200,len:90,dnsq:'shop.example',lines:['Answer: shop.example A 198.51.100.30','TTL: 300']});
 a(0.013,c,w,'TCP','51644 → 80 [SYN] Seq=0',{sp:51644,dp:80,fl:['syn'],seq:0});
 a(0.045,w,c,'TCP','80 → 51644 [SYN, ACK] Seq=0 Ack=1',{sp:80,dp:51644,fl:['syn','ack'],seq:0,ttl:57});
 a(0.046,c,w,'TCP','51644 → 80 [ACK] Seq=1 Ack=1',{sp:51644,dp:80,fl:['ack'],seq:1});
 a(0.048,c,w,'HTTP','POST /login HTTP/1.1  (application/x-www-form-urlencoded)',{sp:51644,dp:80,fl:['psh','ack'],len:290,seq:1,text:'user=demo&password=hunter2',lines:['POST /login HTTP/1.1','Host: shop.example','Content-Type: application/x-www-form-urlencoded','','user=demo&password=hunter2']});
 a(0.090,w,c,'HTTP','HTTP/1.1 302 Found  (Location: /account)',{sp:80,dp:51644,fl:['psh','ack'],len:210,ttl:57,lines:['HTTP/1.1 302 Found','Location: /account','Set-Cookie: session=a81f3c; Path=/']});
 a(0.091,c,w,'TCP','51644 → 80 [ACK] Seq=237 Ack=157',{sp:51644,dp:80,fl:['ack']});
 a(0.300,c,w,'TCP','51644 → 80 [FIN, ACK] Seq=237',{sp:51644,dp:80,fl:['fin','ack']});
 a(0.331,w,c,'TCP','80 → 51644 [FIN, ACK] Seq=157',{sp:80,dp:51644,fl:['fin','ack'],ttl:57});
})();
(function(){
 var at='192.0.2.77',t='203.0.113.10',n=0,ports=[21,22,23,25,53,80,110,443,3389,8080],open={22:1,80:1,443:1},tm=0;
 function a(s,d,p,i,o){tm+=0.0008;C2.push(pk(++n,+tm.toFixed(6),s,d,p,i,o))}
 ports.forEach(function(p){var sp=44000+p%100;
  a(at,t,'TCP',sp+' → '+p+' [SYN] Seq=0',{sp:sp,dp:p,fl:['syn'],seq:0,ttl:52,len:58});
  if(open[p]){a(t,at,'TCP',p+' → '+sp+' [SYN, ACK] Seq=0 Ack=1',{sp:p,dp:sp,fl:['syn','ack'],seq:0,len:58});a(at,t,'TCP',sp+' → '+p+' [RST] Seq=1',{sp:sp,dp:p,fl:['reset'],ttl:52,len:54})}
  else a(t,at,'TCP',p+' → '+sp+' [RST, ACK] Seq=1 Ack=1',{sp:p,dp:sp,fl:['reset','ack'],len:54})});
})();
(function(){
 var c='192.168.1.45',r='192.168.1.1',n=0,tm=0,L=['k3j9x0q2m7p1z8w4a6','u8v2n5b1c4d7e0f3g9','q1w2e3r4t5y6u7i8o9','z9x8c7v6b5n4m3l2k1','p0o9i8u7y6t5r4e3w2','m4n5b6v7c8x9z0a1s2','h7g6f5d4s3a2q1w0e9','l1k2j3h4g5f6d7s8a9','r5t6y7u8i9o0p1a2s3','d4f5g6h7j8k9l0q1w2','e3r4t5y6u7i8o9p0a1','s2d3f4g5h6j7k8l9z0'];
 function a(s,d,p,i,o){C3.push(pk(++n,+tm.toFixed(3),s,d,p,i,o))}
 a(c,r,'DNS','Standard query A www.example.org',{sp:53010,dp:53,len:76,dnsq:'www.example.org',lines:['Question: www.example.org, type A']});tm+=0.02;
 a(r,c,'DNS','Standard query response A 198.51.100.44',{sp:53,dp:53010,len:92,dnsq:'www.example.org',lines:['Answer: A 198.51.100.44']});
 L.forEach(function(x,i){tm+=5;var q=x+'.sync-corp.example',sp=54000+i;
  a(c,r,'DNS','Standard query TXT '+q,{sp:sp,dp:53,len:118,dnsq:q,lines:['Question: '+q+', type TXT','Label length: '+x.length+' characters, random-looking']});tm+=0.04;
  a(r,c,'DNS','Standard query response TXT '+q,{sp:53,dp:sp,len:124,dnsq:q,lines:['Answer: TXT "ok"','TTL: 0']})});
})();
var CAPS=[
{name:'Cleartext login',desc:'A workstation looks up a shop, opens a TCP connection and signs in over plain HTTP. Find out what an eavesdropper on the network could see.',pk:C1,chips:['http','dns','tcp.flags.syn == 1','frame contains "password"'],
 qs:[{q:'What is the very first thing the workstation did?',o:['Opened a TCP connection','Asked DNS for the server\'s address','Sent the login form','Closed the connection'],a:1,e:'It had only a name, shop.example. It needed the IP address first, so the first packet is a DNS query.'},
  {q:'Which packet exposes the user\'s credentials?',o:['The SYN','The DNS response','The HTTP POST to /login','The FIN'],a:2,e:'The POST body is plain text: user=demo&password=hunter2. Try the filter frame contains "password".'},
  {q:'What is the right fix?',o:['Hide the TCP flags','Use HTTPS (TLS) so the login is encrypted','Shorten the password','Use UDP instead of TCP'],a:1,e:'TLS encrypts the request, so anyone on the path sees only encrypted data. A stronger password does not help when it travels in clear.'}]},
{name:'Port scan',desc:'A host on the Internet sends one SYN to each of ten ports on the public address. Work out which ports are open and what kind of scan this is.',pk:C2,chips:['tcp.flags.syn == 1 && tcp.flags.ack == 0','tcp.flags.syn == 1 && tcp.flags.ack == 1','tcp.flags.reset == 1','ip.src == 192.0.2.77'],
 qs:[{q:'Which ports are open on 203.0.113.10?',o:['21, 23, 25','22, 80, 443','53, 110, 3389','All ten'],a:1,e:'An open port answers a SYN with SYN, ACK. Closed ports answer with RST, ACK. Filter on SYN plus ACK to see only the open ones.'},
  {q:'After the server\'s SYN-ACK, the scanner sends RST instead of ACK. What does that tell you?',o:['It is a SYN (half-open) scan that never completes the handshake','It is downloading a web page','It is a normal browser','The firewall blocked it'],a:0,e:'A full connect would send ACK to finish the handshake. Sending RST instead keeps the scan quick and avoids being logged by many applications. This is a SYN or half-open scan.'},
  {q:'What is a sensible first defensive step?',o:['Ignore it, scans are harmless','Block or rate-limit the source and review the open ports','Shut down the whole network','Change every password'],a:1,e:'Scans are reconnaissance. Confirm the open services are intended, patch and restrict them, and block or monitor the source.'}]},
{name:'DNS tunnelling',desc:'One workstation makes ordinary DNS lookups, then starts sending odd queries every five seconds. Decide whether this is normal.',pk:C3,chips:['dns','dns.qry.name contains "sync-corp"','ip.src == 192.168.1.45'],
 qs:[{q:'Which feature makes these queries suspicious?',o:['They use UDP','Long random-looking subdomains of one domain, sent at regular intervals','They go to the local resolver','They get replies'],a:1,e:'Data hidden in DNS shows up as long, high-entropy labels, many unique names under one domain, TXT lookups and a steady rhythm. Legitimate lookups are shorter and varied.'},
  {q:'Why do attackers use DNS for this?',o:['DNS is encrypted by default','DNS is usually allowed out through firewalls','DNS is faster than HTTP','Nobody can log it'],a:1,e:'Most networks must allow DNS, so it can carry data past a firewall that blocks other outbound traffic.'},
  {q:'What should an analyst check next?',o:['Nothing, it is only DNS','The domain\'s age and reputation, the host\'s processes, and other hosts querying it','Only the router\'s firmware','Whether the host has a screensaver'],a:1,e:'Look at the domain registration and reputation, find the process on the host that makes the queries, and search logs for other hosts contacting the same domain. Baseline checks matter: a few legitimate services use odd-looking DNS names too.'}]}];

/* ---------- Display filter (small Wireshark-style subset) ---------- */
function atom(s){s=s.trim();if(!s)return function(){return true};var m;
 if(/^(tcp|udp|dns|http|icmp|arp)$/i.test(s)){var p=s.toUpperCase();return function(k){return p==='TCP'?(k.proto==='TCP'||k.proto==='HTTP'):p==='UDP'?(k.proto==='DNS'||k.proto==='UDP'):k.proto===p}}
 if(m=/^ip\.(addr|src|dst)\s*==\s*([\d.]+)$/i.exec(s)){var f=m[1].toLowerCase(),v=m[2];return function(k){return f==='src'?k.src===v:f==='dst'?k.dst===v:(k.src===v||k.dst===v)}}
 if(m=/^(tcp|udp)\.(port|srcport|dstport)\s*==\s*(\d+)$/i.exec(s)){var pr=m[1].toLowerCase(),w=m[2].toLowerCase(),n=+m[3];return function(k){var isT=(k.proto==='TCP'||k.proto==='HTTP'),isU=(k.proto==='DNS'||k.proto==='UDP');if(pr==='tcp'&&!isT)return false;if(pr==='udp'&&!isU)return false;return w==='port'?(k.sp===n||k.dp===n):w==='srcport'?k.sp===n:k.dp===n}}
 if(m=/^tcp\.flags\.(syn|ack|reset|fin|push)\s*==\s*([01])$/i.exec(s)){var fl=m[1].toLowerCase()==='push'?'psh':m[1].toLowerCase(),want=m[2]==='1';return function(k){return (k.fl.indexOf(fl)>-1)===want&&(k.proto==='TCP'||k.proto==='HTTP')}}
 if(m=/^frame\s+contains\s+"([^"]*)"$/i.exec(s)){var t=m[1].toLowerCase();return function(k){return (k.info+' '+k.text+' '+k.lines.join(' ')).toLowerCase().indexOf(t)>-1}}
 if(m=/^dns\.qry\.name\s+contains\s+"([^"]*)"$/i.exec(s)){var q=m[1].toLowerCase();return function(k){return k.proto==='DNS'&&k.dnsq.toLowerCase().indexOf(q)>-1}}
 return null}
function compile(expr){var ors=expr.split('||'),fs=[];for(var i=0;i<ors.length;i++){var ands=ors[i].split('&&'),as=[];for(var j=0;j<ands.length;j++){var a=atom(ands[j]);if(!a)return null;as.push(a)}fs.push(as)}
 return function(k){return fs.some(function(as){return as.every(function(a){return a(k)})})}}

/* ---------- UI ---------- */
var cap=0,sel=null,ans=[],filt=function(){return true};
var inp=$('pfilter');
function tabs(){var t=$('ptabs');t.textContent='';CAPS.forEach(function(c,i){var b=h('button',{type:'button','aria-pressed':i===cap?'true':'false'},[c.name]);b.addEventListener('click',function(){cap=i;inp.value='';load()});t.appendChild(b)})}
function table(){var t=$('ptable');t.textContent='';t.appendChild(h('thead',{},[h('tr',{},['No.','Time','Source','Destination','Protocol','Length','Info'].map(function(x){return h('th',{},[x])}))]));
 var tb=h('tbody'),n=0;CAPS[cap].pk.forEach(function(k){if(!filt(k))return;n++;
  var tr=h('tr',{role:'button',tabindex:'0','class':(sel===k?'cur ':'')+k.proto.toLowerCase()+(k.fl.indexOf('reset')>-1?' rst':'')+(k.fl.length===1&&k.fl[0]==='syn'?' syn':'')},[k.no,k.t.toFixed(6),k.src,k.dst,k.proto,k.len,k.info].map(function(x){return h('td',{},[String(x)])}));
  tr.addEventListener('click',function(){sel=k;table();detail()});tr.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();sel=k;table();detail()}});tb.appendChild(tr)});
 t.appendChild(tb);$('pcount').textContent='Showing '+n+' of '+CAPS[cap].pk.length+' packets';}
function layer(title,rows){return h('div',{'class':'layer'},[h('b',{},[title])].concat(rows.map(function(r){return h('div',{'class':'kv'},[h('span',{},[r[0]]),h('code',{},[String(r[1])])])})))}
function detail(){var d=$('pdetail');d.textContent='';if(!sel){d.appendChild(h('p',{'class':'iinfo'},['Click a packet to see its layers.']));return}var k=sel,isU=k.proto==='DNS'||k.proto==='UDP',isT=k.proto==='TCP'||k.proto==='HTTP';
 d.appendChild(layer('Frame '+k.no,[['Arrival time','+'+k.t.toFixed(6)+' s'],['Length',k.len+' bytes']]));
 d.appendChild(layer('Internet Protocol v4',[['Source',k.src],['Destination',k.dst],['Time to live',k.ttl]]));
 if(isT)d.appendChild(layer('Transmission Control Protocol',[['Source port',k.sp],['Destination port',k.dp],['Flags',k.fl.length?k.fl.join(', ').toUpperCase():'none']].concat(k.seq!=null?[['Sequence number',k.seq]]:[])));
 if(isU)d.appendChild(layer('User Datagram Protocol',[['Source port',k.sp],['Destination port',k.dp]]));
 if(k.lines.length)d.appendChild(h('div',{'class':'layer'},[h('b',{},[k.proto==='DNS'?'Domain Name System':'Application data']),h('pre',{'class':'pay'},[k.lines.join('\n')])]));
 d.appendChild(h('p',{'class':'iinfo'},[k.info]))}
function questions(){var c=CAPS[cap],box=$('pq');box.textContent='';box.appendChild(h('h3',{},['Questions']));
 c.qs.forEach(function(q,qi){var fs=h('fieldset',{'class':'qf'},[h('legend',{},[(qi+1)+'. '+q.q])]),fb=h('p',{'class':'note','aria-live':'polite'}),done=ans[qi]!=null;
  q.o.forEach(function(o,oi){var r=h('input',{type:'radio',name:'q'+qi,value:oi});if(done)r.disabled=true;if(ans[qi]===oi)r.checked=true;
   r.addEventListener('change',function(){ans[qi]=oi;questions()});fs.appendChild(h('label',{'class':'opt'},[r,h('span',{},[o])]))});
  if(done){var ok=ans[qi]===q.a;fb.className=ok?'ok':'bad';fb.textContent=(ok?'Correct. ':'Not quite. The answer is "'+q.o[q.a]+'". ')+q.e}
  fs.appendChild(fb);box.appendChild(fs)});
 var got=c.qs.filter(function(q,i){return ans[i]===q.a}).length,fin=c.qs.every(function(q,i){return ans[i]!=null});
 box.appendChild(h('p',{'class':'note'},[fin?'Score for this capture: '+got+' / '+c.qs.length:'Answer all questions to see your score.']))}
function chips(){var c=$('pchips');c.textContent='';CAPS[cap].chips.forEach(function(x){var b=h('button',{type:'button','class':'chipbtn'},[x]);b.addEventListener('click',function(){inp.value=x;apply()});c.appendChild(b)})}
function apply(){var v=inp.value.trim(),f=v?compile(v):function(){return true};if(!f){inp.classList.add('badf');$('pcount').textContent='Filter not understood. Try one of the examples below.';return}inp.classList.remove('badf');filt=f;table()}
function load(){sel=null;ans=[];filt=function(){return true};tabs();$('pdesc').textContent=CAPS[cap].desc;chips();table();detail();questions();inp.classList.remove('badf')}
inp.addEventListener('input',apply);load();
})();
