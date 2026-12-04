(function(){
'use strict';
var K=window.LK,h=K.h,$=K.$,svgEl=K.svgEl,reduce=K.reduce;

/* ---------- Addressing plan (documentation ranges only) ---------- */
var M={PC1:'02:1a:2b:3c:10:25',SRV:'02:1a:2b:3c:20:10',R10:'02:aa:bb:cc:10:01',R20:'02:aa:bb:cc:20:01',RW:'02:aa:bb:cc:00:02',FI:'02:ff:00:00:00:01',FO:'02:ff:00:00:00:02',GW:'02:99:00:00:00:01',BC:'ff:ff:ff:ff:ff:ff',I1:'02:99:00:00:00:11',I2:'02:99:00:00:00:12',X1:'02:c6:33:64:00:01',X2:'02:c6:33:64:00:02'};
var NAME={};NAME[M.PC1]='PC1';NAME[M.SRV]='file server';NAME[M.R10]='RTR, VLAN 10 gateway';NAME[M.R20]='RTR, VLAN 20 gateway';NAME[M.RW]='RTR, WAN port';NAME[M.FI]='FW inside';NAME[M.FO]='FW outside';NAME[M.GW]='ISP gateway';NAME[M.BC]='broadcast';
var IPN={'192.168.10.25':'PC1','192.168.10.1':'RTR gateway','192.168.20.10':'file server','203.0.113.10':'FW public address','198.51.100.53':'DNS resolver','198.51.100.20':'web server','255.255.255.255':'broadcast','0.0.0.0':'unassigned','192.0.2.66':'suspicious host','192.0.2.77':'unknown scanner','10.0.0.2':'FW inside','192.168.20.50':'SIEM (not drawn)'};
var PC='192.168.10.25',PUB='203.0.113.10';

/* ---------- Topology ---------- */
var N={
 PC1:{x:90,y:110,i:'monitor',l:'PC1',s:'VLAN 10 · 192.168.10.25'},
 SRV:{x:90,y:330,i:'server',l:'File server',s:'VLAN 20 · 192.168.20.10'},
 SW1:{x:270,y:220,i:'switch',l:'SW1',s:'layer 2 switch'},
 RTR:{x:450,y:220,i:'router',l:'RTR',s:'gateway · DHCP'},
 FW:{x:620,y:220,i:'shield',l:'FW',s:'firewall · NAT'},
 NET:{x:770,y:220,i:'globe',l:'ISP',s:'the Internet'},
 DNS:{x:910,y:90,i:'server',l:'DNS',s:'198.51.100.53'},
 WEB:{x:910,y:220,i:'server',l:'Web',s:'198.51.100.20'},
 ATK:{x:910,y:350,i:'alert',l:'Unknown',s:'192.0.2.77'}
};
var LK=[['PC1','SW1'],['SRV','SW1'],['SW1','RTR','trunk · 802.1Q'],['RTR','FW','WAN'],['FW','NET'],['NET','DNS'],['NET','WEB'],['NET','ATK']];
var svg=svgEl('svg',{viewBox:'0 0 1000 420',role:'img','aria-label':'Network diagram: two VLANs, a switch, a router, a firewall and the Internet'});
function zone(x,w,t){svg.appendChild(svgEl('rect',{x:x,y:34,width:w,height:376,rx:18,'class':'zone'}));var e=svgEl('text',{x:x+16,y:58,'class':'zone-l'});e.textContent=t;svg.appendChild(e)}
zone(14,520,'Private network 192.168.0.0/16');zone(700,288,'Public Internet');
LK.forEach(function(l){var a=N[l[0]],b=N[l[1]];svg.appendChild(svgEl('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,'class':'lk'}));
 if(l[2]){var t=svgEl('text',{x:(a.x+b.x)/2,y:(a.y+b.y)/2-12,'class':'lk-l','text-anchor':'middle'});t.textContent=l[2];svg.appendChild(t)}});
var G={};
Object.keys(N).forEach(function(id){var n=N[id],g=svgEl('g',{'class':'nd'});
 g.appendChild(svgEl('rect',{x:n.x-30,y:n.y-30,width:60,height:60,rx:14,'class':'nd-b'}));
 var ig=svgEl('g',{transform:'translate('+(n.x-14)+' '+(n.y-14)+') scale(1.17)','class':'nd-i'});K.iconEls(n.i).forEach(function(e){ig.appendChild(e)});g.appendChild(ig);
 var t1=svgEl('text',{x:n.x,y:n.y+50,'text-anchor':'middle','class':'nd-l'});t1.textContent=n.l;g.appendChild(t1);
 var t2=svgEl('text',{x:n.x,y:n.y+66,'text-anchor':'middle','class':'nd-s'});t2.textContent=n.s;g.appendChild(t2);
 svg.appendChild(g);G[id]=g});
var pk=svgEl('g',{'class':'pkt',opacity:'0'});pk.appendChild(svgEl('circle',{r:9,'class':'pk-c'}));
var pkl=svgEl('text',{x:15,y:-13,'class':'pk-l'});pk.appendChild(pkl);svg.appendChild(pk);
$('topo').appendChild(svg);

/* ---------- Scenario data ---------- */
function T(eth,ip,ttl,l4,info,vlan){return{eth:eth,ip:ip,ttl:ttl,l4:l4,info:info,vlan:vlan||null}}
function out(n,cp,k,proto,dst,node,sp,np,dp,tag,info,dnote,nat){
 var a=proto+' '+sp+' → '+dp+tag,b=proto+' '+np+' → '+dp+tag;
 return{n:n,proto:cp,k:k,path:['PC1','SW1','RTR','FW','NET',node],pkt:T([M.PC1,M.R10],[PC,dst],64,a,info),
 at:[null,{vlan:10,note:'SW1 forwards on the destination MAC, which is the gateway and not the final host. The trunk to RTR carries the frame tagged VLAN 10 (802.1Q).'},
 {eth:[M.RW,M.FI],ttl:63,vlan:null,note:'RTR routes toward its default gateway, the firewall. A new Ethernet header is built and TTL drops 64 to 63.'},
 {eth:[M.FO,M.GW],ip:[PUB,dst],ttl:62,l4:b,note:nat?'FW allows the flow and applies source NAT (PAT): '+PC+':'+sp+' becomes '+PUB+':'+np+'. A table entry is created.':'FW matches the existing NAT entry and rewrites the source to '+PUB+':'+np+'.',tbl:nat?['nat',[PC+':'+sp,PUB+':'+np,proto]]:null},
 {eth:[M.I1,M.I2],ttl:61,note:'The ISP forwards the packet across the Internet. Every router rewrites the Ethernet header and lowers the TTL.'},
 {note:dnote}]}}
function back(n,cp,k,proto,src,node,sp,np,dp,tag,info,snote){
 return{n:n,proto:cp,k:k,path:[node,'NET','FW','RTR','SW1','PC1'],pkt:T([M.X1,M.X2],[src,PUB],58,proto+' '+sp+' → '+np+tag,info),
 at:[{note:snote},
 {eth:[M.GW,M.FO],ttl:57,note:'The ISP delivers the packet to the firewall\'s public address.'},
 {eth:[M.FI,M.RW],ip:[src,PC],ttl:56,l4:proto+' '+sp+' → '+dp+tag,note:'FW looks up '+PUB+':'+np+' in the NAT table and translates the destination back to '+PC+':'+dp+'. Replies to flows started inside are allowed because the firewall is stateful.'},
 {eth:[M.R10,M.PC1],ttl:55,vlan:10,note:'RTR routes into VLAN 10 and addresses the frame to PC1\'s MAC. TTL 56 to 55.'},
 {vlan:null,note:'SW1 removes the VLAN tag and delivers the frame to PC1\'s access port.'},
 {note:'PC1 receives the reply.'}]}}
var P='UDP',DN='DNS';
var SC=[
{name:'ARP',desc:'Before PC1 can send anything to its gateway it must learn the gateway\'s MAC address. ARP asks the whole VLAN, and only the owner answers.',
 watch:['The request goes to the broadcast MAC ff:ff:ff:ff:ff:ff, so SW1 floods it.','SW1 learns which port each MAC lives on just by reading source addresses.','The reply is unicast, so only PC1 receives it.'],
 steps:[
 {n:'ARP request',proto:'ARP',k:'arp',path:['PC1','SW1','RTR'],pkt:T([M.PC1,M.BC],null,null,'ARP request: who has 192.168.10.1? Tell 192.168.10.25','Broadcast asking for the MAC address that owns 192.168.10.1'),
  at:[null,{vlan:10,tbl:['mac',[M.PC1,'Gi0/1','10']],note:'SW1 learns that PC1\'s MAC is on Gi0/1 (VLAN 10), then floods the broadcast out every other port in VLAN 10, including the trunk (tagged).'},{note:'RTR owns 192.168.10.1 and prepares a unicast reply.'}]},
 {n:'ARP reply',proto:'ARP',k:'arp',path:['RTR','SW1','PC1'],pkt:T([M.R10,M.PC1],null,null,'ARP reply: 192.168.10.1 is at '+M.R10,'Unicast answer straight to PC1',10),
  at:[null,{vlan:null,tbl:['mac',[M.R10,'Gi0/24','10']],note:'SW1 learns the router\'s MAC on the trunk port and forwards the reply only out Gi0/1, because it already knows where PC1 is.'},{tbl:['arp',['192.168.10.1',M.R10]],note:'PC1 caches the mapping so it can address frames to its gateway.'}]}]},
{name:'DHCP',desc:'PC1 has just joined the network with no address. DHCP hands it an IP, gateway and DNS server using four messages, known as DORA.',
 watch:['Source is 0.0.0.0 until the lease is accepted, because PC1 has no IP yet.','The DISCOVER and REQUEST are broadcasts (255.255.255.255). Servers may unicast or broadcast the OFFER and ACK.','Ports are always UDP 68 (client) and 67 (server).'],
 steps:[
 {n:'DHCP Discover',proto:'DHCP',k:'udp',path:['PC1','SW1','RTR'],pkt:T([M.PC1,M.BC],['0.0.0.0','255.255.255.255'],64,'UDP 68 → 67','DHCPDISCOVER: is there a DHCP server?'),
  at:[null,{vlan:10,tbl:['mac',[M.PC1,'Gi0/1','10']],note:'SW1 floods the broadcast through VLAN 10 and onto the trunk.'},{note:'RTR is the DHCP server for VLAN 10. It picks a free address from its pool.'}]},
 {n:'DHCP Offer',proto:'DHCP',k:'udp',path:['RTR','SW1','PC1'],pkt:T([M.R10,M.PC1],['192.168.10.1','192.168.10.25'],64,'UDP 67 → 68','DHCPOFFER: 192.168.10.25/24, gateway 192.168.10.1, DNS 198.51.100.53, lease 8 hours',10),
  at:[null,{vlan:null,note:'SW1 forwards the offer to PC1 by MAC address.'},{note:'PC1 can receive an IP unicast before it has configured that IP, because the frame is addressed to its MAC. With several servers it would pick one offer.'}]},
 {n:'DHCP Request',proto:'DHCP',k:'udp',path:['PC1','SW1','RTR'],pkt:T([M.PC1,M.BC],['0.0.0.0','255.255.255.255'],64,'UDP 68 → 67','DHCPREQUEST: I accept 192.168.10.25 from server 192.168.10.1'),
  at:[null,{vlan:10,note:'Still a broadcast, so any other DHCP server learns that its offer was declined and can free that address.'},{note:'RTR sees that PC1 chose its offer.'}]},
 {n:'DHCP Ack',proto:'DHCP',k:'udp',path:['RTR','SW1','PC1'],pkt:T([M.R10,M.PC1],['192.168.10.1','192.168.10.25'],64,'UDP 67 → 68','DHCPACK: lease confirmed for 8 hours',10),
  at:[{tbl:['dhcp',['192.168.10.25',M.PC1,'8 hours']],note:'RTR records the lease and confirms it.'},{vlan:null,note:'SW1 delivers the acknowledgement.'},{note:'PC1 now configures 192.168.10.25/24, gateway 192.168.10.1 and DNS 198.51.100.53. It will try to renew at 50% of the lease.'}]}]},
{name:'Inter-VLAN routing',desc:'PC1 (VLAN 10) pings the file server (VLAN 20). Different VLANs are different networks, so the packet must go through the router.',
 watch:['The destination MAC is the gateway, while the destination IP is the server.','The same frame is tagged with a different VLAN ID on each side of the router.','The TTL goes from 64 to 63: PC1 sees 63 on the reply because it crossed one router.'],
 steps:[
 {n:'ICMP echo request',proto:'ICMP',k:'icmp',path:['PC1','SW1','RTR','SW1','SRV'],pkt:T([M.PC1,M.R10],[PC,'192.168.20.10'],64,'ICMP type 8 (echo request)','Ping from VLAN 10 to VLAN 20'),
  at:[null,{vlan:10,note:'SW1 forwards by destination MAC (the router) and tags the frame VLAN 10 on the trunk.'},{eth:[M.R20,M.SRV],ttl:63,vlan:20,note:'RTR routes between VLANs: it removes the old Ethernet header, lowers the TTL and builds a new frame for VLAN 20.'},{vlan:null,tbl:['mac',[M.SRV,'Gi0/2','20']],note:'SW1 learns the server\'s MAC, removes the tag and delivers to the access port in VLAN 20.'},{note:'The server receives the echo request.'}]},
 {n:'ICMP echo reply',proto:'ICMP',k:'icmp',path:['SRV','SW1','RTR','SW1','PC1'],pkt:T([M.SRV,M.R20],['192.168.20.10',PC],64,'ICMP type 0 (echo reply)','The server answers',null),
  at:[null,{vlan:20,note:'The reply goes to the server\'s gateway (the router) tagged VLAN 20 on the trunk.'},{eth:[M.R10,M.PC1],ttl:63,vlan:10,note:'RTR routes back into VLAN 10.'},{vlan:null,note:'SW1 delivers to PC1 untagged.'},{note:'PC1 sees TTL 63: the packet crossed exactly one router.'}]}]},
{name:'DNS lookup',desc:'PC1 asks the resolver for the IP address of example.com. The request leaves through NAT, so the Internet only ever sees the firewall\'s public address.',
 watch:['The private source address 192.168.10.25 is replaced by 203.0.113.10 at the firewall.','Watch the NAT table fill in on the firewall.','The reply is translated back using that table entry.'],
 steps:[
 out('DNS query','DNS','udp','UDP','198.51.100.53','DNS',51514,40001,53,'','Standard query: A record for example.com','The recursive resolver now asks root, .com and authoritative servers on the Internet if it does not already know the answer.',true),
 back('DNS response','DNS','udp','UDP','198.51.100.53','DNS',53,40001,51514,'','Answer: example.com A 198.51.100.20','The resolver replies to the firewall\'s public address and port.')]},
{name:'HTTPS and TLS 1.3',desc:'PC1 opens a secure connection to the web server: a TCP three-way handshake, then a TLS 1.3 handshake, then an encrypted HTTP request.',
 watch:['The TCP handshake is SYN, SYN-ACK, ACK.','TLS 1.3 needs only one round trip: ClientHello with a key share, then ServerHello and the server\'s encrypted certificate and Finished.','The SNI in the ClientHello is still visible to the network; everything after ServerHello is encrypted.'],
 steps:[
 out('TCP SYN','TCP','tcp','TCP',  '198.51.100.20','WEB',51600,40002,443,' [SYN]','Client asks to open a connection','The web server receives the SYN.',true),
 back('TCP SYN-ACK','TCP','tcp','TCP','198.51.100.20','WEB',443,40002,51600,' [SYN, ACK]','Server agrees and sends its own sequence number','The server answers the SYN.'),
 out('TCP ACK','TCP','tcp','TCP','198.51.100.20','WEB',51600,40002,443,' [ACK]','Connection established','The server sees the handshake complete.',false),
 out('TLS ClientHello','TLSv1.3','tcp','TCP','198.51.100.20','WEB',51600,40002,443,' [PSH, ACK]','ClientHello: supported ciphers, key_share, SNI = example.com','The server picks a cipher suite and prepares its key share.',false),
 back('TLS ServerHello','TLSv1.3','tcp','TCP','198.51.100.20','WEB',443,40002,51600,' [PSH, ACK]','ServerHello + key_share (clear), then encrypted: EncryptedExtensions, Certificate, CertificateVerify, Finished','The server sends everything needed in one flight.'),
 out('TLS Finished + request','TLSv1.3','tcp','TCP','198.51.100.20','WEB',51600,40002,443,' [PSH, ACK]','Encrypted: client Finished and the first HTTP request','The server decrypts the request with the new keys.',false),
 back('HTTP response','TLSv1.3','tcp','TCP','198.51.100.20','WEB',443,40002,51600,' [PSH, ACK]','Encrypted application data (the HTTP response inside is hidden from the network)','The page travels back encrypted.')]},
{name:'Firewall blocks outbound',desc:'A host on the inside tries to reach a known-bad address on port 4444. The firewall\'s blocklist rule drops it before anything leaves the network.',
 watch:['The packet is dropped at the firewall and never reaches the Internet.','No NAT entry is created for a blocked flow.','The log entry is what a SOC analyst would see next. Try the SOC lab.'],
 steps:[
 {n:'TCP SYN to blocklisted IP',proto:'TCP',k:'tcp',path:['PC1','SW1','RTR','FW'],pkt:T([M.PC1,M.R10],[PC,'192.0.2.66'],64,'TCP 49822 → 4444 [SYN]','Outbound connection attempt to a suspicious host'),
  at:[null,{vlan:10,note:'SW1 forwards to the gateway.'},{eth:[M.RW,M.FI],ttl:63,vlan:null,note:'RTR routes the packet to the firewall.'},{blocked:true,tbl:['fw',['DENY','Rule 20: blocklist',PC+' → 192.0.2.66:4444 TCP']],note:'Rule 20 matches the destination and denies the packet. It is dropped and the event is logged.'}]},
 {n:'Deny event sent to SIEM',proto:'SYSLOG',k:'udp',path:['FW'],pkt:T([M.FI,M.RW],['10.0.0.2','192.168.20.50'],64,'UDP 40514 → 514 (syslog): deny tcp 192.168.10.25 → 192.0.2.66:4444','Firewall logs are forwarded to the SIEM (not drawn) for analysis'),
  at:[{note:'The deny event is exported to the SIEM, where a SOC analyst sees it as an alert.'}]}]},
{name:'Inbound probe dropped',desc:'An unknown host on the Internet sends a SYN to the firewall\'s public address on port 22. Nothing inside asked for it.',
 watch:['There is no NAT entry for this flow, so the firewall has nowhere to send it.','Default-deny inbound is the safe baseline for a perimeter firewall.','Many such attempts from one source look like a scan or brute force, which is what SOC alerts are built on.'],
 steps:[
 {n:'Unsolicited TCP SYN',proto:'TCP',k:'tcp',path:['ATK','NET','FW'],pkt:T([M.X1,M.X2],['192.0.2.77',PUB],52,'TCP 55012 → 22 [SYN]','Unsolicited connection attempt to SSH'),
  at:[{note:'An unknown host probes the public address.'},{eth:[M.GW,M.FO],ttl:51,note:'The ISP delivers it to the firewall\'s outside interface.'},{blocked:true,tbl:['fw',['DENY','Default inbound deny','192.0.2.77 → '+PUB+':22 TCP']],note:'No NAT mapping and no inbound allow rule: the packet is dropped and logged.'}]}]}
];

/* ---------- Tables ---------- */
var TB={arp:['PC1 ARP cache',['IP','MAC']],mac:['SW1 MAC table',['MAC','Port','VLAN']],dhcp:['RTR DHCP leases',['IP','Client MAC','Lease']],nat:['FW NAT table',['Inside','Outside','Proto']],fw:['FW log',['Action','Rule','Flow']]};
var tbodies={};
Object.keys(TB).forEach(function(id){var tb=h('tbody');tbodies[id]=tb;
 $('tbls').appendChild(h('div',{'class':'card flat tcard'},[h('h3',{},[TB[id][0]]),h('div',{'class':'capwrap'},[h('table',{'class':'cap'},[h('thead',{},[h('tr',{},TB[id][1].map(function(c){return h('th',{},[c])}))]),tb])])]))});
function addRow(id,row){var tr=h('tr',{'class':'new'},row.map(function(c){return h('td',{},[c])}));tbodies[id].appendChild(tr)}
function clearTables(){Object.keys(tbodies).forEach(function(i){tbodies[i].textContent=''})}

/* ---------- Inspector ---------- */
var prev={};
function nm(v,map){return map[v]?v+'  ('+map[v]+')':v}
function render(s){
 var ins=$('insp');ins.textContent='';
 function layer(title,items){var box=h('div',{'class':'layer'},[h('b',{},[title])]);items.forEach(function(it){var k=it[0],v=it[1];var d=h('div',{'class':'kv'+(prev[k]!==undefined&&prev[k]!==v?' chg':'')},[h('span',{},[k]),h('code',{},[v])]);prev[k]=v;box.appendChild(d)});ins.appendChild(box)}
 layer('Ethernet II',[['Source MAC',nm(s.eth[0],NAME)],['Destination MAC',nm(s.eth[1],NAME)]].concat(s.vlan?[['802.1Q VLAN',String(s.vlan)]]:[]));
 if(s.ip)layer('IPv4',[['Source IP',nm(s.ip[0],IPN)],['Destination IP',nm(s.ip[1],IPN)],['TTL',String(s.ttl)]]);
 layer(s.ip?'Transport':'Payload',[['Detail',s.l4]]);
 ins.appendChild(h('p',{'class':'iinfo'},[s.info]));
}

/* ---------- Capture table ---------- */
var cap=$('cap'),sc=null,rows=[];
function drawCap(){cap.textContent='';rows=[];
 cap.appendChild(h('thead',{},[h('tr',{},['No.','Source','Destination','Protocol','Info'].map(function(c){return h('th',{},[c])}))]));
 var tb=h('tbody');sc.steps.forEach(function(st,i){var p=st.pkt,src=p.ip?p.ip[0]:(NAME[p.eth[0]]||p.eth[0]),dst=p.ip?p.ip[1]:(NAME[p.eth[1]]||p.eth[1]);
  var tr=h('tr',{'class':'pend',tabindex:'0',role:'button','aria-label':'Replay step '+(i+1)+': '+st.n},[h('td',{},[String(i+1)]),h('td',{},[src]),h('td',{},[dst]),h('td',{},[st.proto]),h('td',{},[st.n])]);
  tr.addEventListener('click',function(){jump(i)});tr.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();jump(i)}});
  rows.push(tr);tb.appendChild(tr)});cap.appendChild(tb)}
function mark(i,c){rows.forEach(function(r,j){r.className=j<i?'done':j===i?c:'pend'})}

/* ---------- Playback engine ---------- */
var tok=0,paused=false,speed=1,playing=false,si=0;
function frames(ms,t,onf){ms=reduce?Math.min(ms,60):ms;
 return new Promise(function(res,rej){var el=0,last=null;
  function f(ts){if(t!==tok)return rej('cancel');if(last!==null&&!paused)el+=(ts-last)*speed;last=ts;var p=Math.min(el/ms,1);if(onf)onf(p);if(p>=1)res();else requestAnimationFrame(f)}
  requestAnimationFrame(f)})}
function setPos(x,y){pk.setAttribute('transform','translate('+x.toFixed(1)+' '+y.toFixed(1)+')')}
function hot(id){Object.keys(G).forEach(function(k){G[k].setAttribute('class',k===id?'nd hot':'nd')})}
function say(node,text){var n=$('narr');n.textContent='';n.appendChild(h('b',{},[N[node].l+': ']));n.appendChild(document.createTextNode(text))}
function patch(s,a){if(a.eth)s.eth=a.eth.slice();if(a.ip)s.ip=a.ip.slice();if(a.ttl!=null)s.ttl=a.ttl;if(a.l4)s.l4=a.l4;if('vlan' in a)s.vlan=a.vlan}
function arrive(st,j){var node=st.path[j],a=st.at[j]||{};hot(node);if(a.note)say(node,a.note);if(a.tbl)addRow(a.tbl[0],a.tbl[1])}
async function runStep(i,t){
 var st=sc.steps[i],b=st.pkt,s={eth:b.eth.slice(),ip:b.ip?b.ip.slice():null,ttl:b.ttl,l4:b.l4,info:b.info,vlan:b.vlan};
 mark(i,'cur');prev={};
 var n0=N[st.path[0]];setPos(n0.x,n0.y);pk.setAttribute('class','pkt '+st.k);pk.setAttribute('opacity','1');pkl.textContent=st.n;
 render(s);arrive(st,0);await frames(600,t);
 for(var j=0;j<st.path.length;j++){
  var a=st.at[j]||{};
  if(j>0)arrive(st,j);
  if(a.blocked){pk.setAttribute('class','pkt bad');pkl.textContent='DROPPED';await frames(1100,t);break}
  if(j===st.path.length-1)break;
  patch(s,a);render(s);await frames(500,t);
  var A=N[st.path[j]],B=N[st.path[j+1]];
  await frames(900,t,function(p){var e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;setPos(A.x+(B.x-A.x)*e,A.y+(B.y-A.y)*e)});
 }
 await frames(500,t);pk.setAttribute('opacity','0');si=i+1;mark(si,'pend');
}
function btns(){var done=si>=sc.steps.length;$('bPlay').textContent=done&&!playing?'Replay':'Play';$('bPlay').disabled=playing&&!paused;$('bPause').disabled=!playing;$('bPause').textContent=paused?'Resume':'Pause'}
async function go(i,auto){var t=++tok;paused=false;playing=true;btns();
 try{for(;i<sc.steps.length;i++){await runStep(i,t);if(!auto)break;await frames(700,t)}}
 catch(e){if(e!=='cancel')throw e}
 finally{if(t===tok){playing=false;btns()}}}
function resetAll(){tok++;si=0;playing=false;paused=false;clearTables();pk.setAttribute('opacity','0');hot(null);prev={};
 var ins=$('insp');ins.textContent='';ins.appendChild(h('p',{'class':'iinfo'},['Packet headers appear here when a packet is sent. Values that change at a hop flash.']));
 $('narr').textContent='Press Play to send the first packet.';mark(0,'pend');btns()}
function jump(i){clearTables();go(i,false)}
$('bPlay').addEventListener('click',function(){if(paused){paused=false;btns();return}if(si>=sc.steps.length)resetAll();go(si,true)});
$('bPause').addEventListener('click',function(){paused=!paused;btns()});
$('bStep').addEventListener('click',function(){if(si>=sc.steps.length)resetAll();go(si,false)});
$('bReset').addEventListener('click',resetAll);
$('speed').addEventListener('change',function(e){speed=+e.target.value||1});

/* ---------- Scenario tabs ---------- */
function load(idx){sc=SC[idx];
 Array.prototype.forEach.call($('tabs').children,function(b,i){b.setAttribute('aria-pressed',i===idx?'true':'false')});
 $('desc').textContent=sc.desc;var w=$('watch');w.textContent='';sc.watch.forEach(function(x){w.appendChild(h('li',{},[x]))});
 drawCap();resetAll()}
SC.forEach(function(s,i){var b=h('button',{type:'button','aria-pressed':'false'},[s.name]);b.addEventListener('click',function(){load(i)});$('tabs').appendChild(b)});
load(0);
})();
