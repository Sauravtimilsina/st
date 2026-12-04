(function(){
'use strict';
var K=window.LK,h=K.h,$=K.$,subtle=window.crypto&&window.crypto.subtle,enc=new TextEncoder(),dec=new TextDecoder();
function hex(buf){return Array.prototype.map.call(new Uint8Array(buf),function(b){return ('0'+b.toString(16)).slice(-2)}).join('')}
function b64(buf){var s='',u=new Uint8Array(buf);for(var i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s)}
function unb64(s){var r=atob(s),u=new Uint8Array(r.length);for(var i=0;i<r.length;i++)u[i]=r.charCodeAt(i);return u}
var TABS=[['hash','Hashing'],['hmac','HMAC'],['aes','AES-256-GCM']],cur='hash',panel=$('cpanel');
function tabs(){var t=$('ctabs');t.textContent='';TABS.forEach(function(x){var b=h('button',{type:'button','aria-pressed':cur===x[0]?'true':'false'},[x[1]]);b.addEventListener('click',function(){cur=x[0];show()});t.appendChild(b)})}
function show(){tabs();panel.textContent='';if(!subtle){panel.appendChild(h('p',{'class':'note bad'},['Your browser does not provide the Web Crypto API here. Open this page over HTTPS in a current browser.']));return}panel.appendChild(cur==='hash'?hashView():cur==='hmac'?hmacView():aesView())}
function area(label,val,rows){return h('label',{},[label,h('textarea',{'class':'flt',rows:rows||3,spellcheck:'false'},[val])])}
function digest(alg,txt){return subtle.digest(alg,enc.encode(txt))}

/* ---------- Hashing and avalanche ---------- */
function hashView(){
 var d=h('div'),a=area('Message','The quick brown fox jumps over the lazy dog',3),out=h('div',{'aria-live':'polite'});
 d.appendChild(h('p',{'class':'note'},['A hash turns any input into a fixed-size fingerprint. The same input always gives the same result, and you cannot work backwards from it. Change one character and see what happens.']));
 d.appendChild(a);d.appendChild(out);
 function run(){var txt=a.querySelector('textarea').value,flip=txt.length?txt.slice(0,-1)+String.fromCharCode(txt.charCodeAt(txt.length-1)^1):'';
  Promise.all([digest('SHA-256',txt),digest('SHA-256',flip),digest('SHA-384',txt),digest('SHA-512',txt),digest('SHA-1',txt)]).then(function(r){
   out.textContent='';var rows=[['SHA-256 (256 bits)',hex(r[0])],['SHA-384 (384 bits)',hex(r[2])],['SHA-512 (512 bits)',hex(r[3])],['SHA-1 (160 bits, legacy)',hex(r[4])]];
   out.appendChild(h('dl',{'class':'facts hashes'},rows.map(function(x){return h('div',{},[h('dt',{},[x[0]]),h('dd',{'class':'mono'},[x[1]])])})));
   out.appendChild(h('p',{'class':'note'},['SHA-1 is shown only for comparison. Practical collision attacks exist, so do not use it for security.']));
   var A=new Uint8Array(r[0]),B=new Uint8Array(r[1]),diff=0,grid=h('div',{'class':'avgrid',role:'img','aria-label':'Grid of 256 cells showing which bits changed'});
   for(var i=0;i<32;i++)for(var j=7;j>=0;j--){var x=((A[i]>>j)&1)!==((B[i]>>j)&1);if(x)diff++;grid.appendChild(h('i',{'class':x?'df':''}))}
   out.appendChild(h('h3',{},['Avalanche effect']));
   out.appendChild(h('p',{'class':'note'},['The last character was changed by a single bit. The grid shows the 256 bits of the SHA-256 hash; lit cells changed.']));
   out.appendChild(grid);
   out.appendChild(h('p',{},[diff+' of 256 bits changed ('+Math.round(diff*100/256)+'%). A good hash flips about half of its bits for any small change.']))});}
 a.querySelector('textarea').addEventListener('input',run);run();return d}

/* ---------- HMAC ---------- */
function hmacView(){
 var d=h('div'),k=h('label',{},['Shared secret key',h('input',{'class':'flt',type:'text',value:'correct horse battery staple',spellcheck:'false'})]),m=area('Message sent','Transfer 100 to account 4521',2),r=area('Message received (edit to simulate tampering)','Transfer 100 to account 4521',2),out=h('div',{'aria-live':'polite'});
 d.appendChild(h('p',{'class':'note'},['An HMAC proves a message came from someone who knows the key and was not altered. The sender attaches the tag; the receiver recomputes it. If the message changes, the tags no longer match.']));
 [k,m,r].forEach(function(x){d.appendChild(x)});d.appendChild(out);
 function tag(key,msg){return subtle.importKey('raw',enc.encode(key),{name:'HMAC',hash:'SHA-256'},false,['sign']).then(function(ck){return subtle.sign('HMAC',ck,enc.encode(msg))})}
 function run(){var key=k.querySelector('input').value,s=m.querySelector('textarea').value,v=r.querySelector('textarea').value;
  Promise.all([tag(key,s),tag(key,v)]).then(function(t){var ts=hex(t[0]),tv=hex(t[1]),ok=ts===tv;out.textContent='';
   out.appendChild(h('dl',{'class':'facts hashes'},[h('div',{},[h('dt',{},['Tag attached by sender (HMAC-SHA-256)']),h('dd',{'class':'mono'},[ts])]),h('div',{},[h('dt',{},['Tag recomputed by receiver']),h('dd',{'class':'mono'},[tv])])]));
   out.appendChild(h('p',{'class':ok?'ok':'bad'},[ok?'Tags match: the message is authentic and unchanged.':'Tags do not match: the message was changed or the key is wrong. Reject it.']))})}
 d.addEventListener('input',run);run();return d}

/* ---------- AES-256-GCM with PBKDF2 ---------- */
var ITER=600000;
function deriveKey(pw,salt){return subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveKey']).then(function(b){return subtle.deriveKey({name:'PBKDF2',salt:salt,iterations:ITER,hash:'SHA-256'},b,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])})}
function aesView(){
 var d=h('div'),pw=h('label',{},['Password',h('input',{'class':'flt',type:'text',value:'my-demo-password',spellcheck:'false',autocomplete:'off'})]),pt=area('Plain text','Meeting notes: the firewall change is approved for Tuesday.',3),
 ct=area('Encrypted package (base64: salt, IV, ciphertext and tag)','',4),msg=h('p',{'class':'note','aria-live':'polite'}),out=h('p',{'aria-live':'polite'});
 d.appendChild(h('p',{'class':'note'},['AES-256-GCM encrypts and also detects tampering. Your password is stretched into a 256-bit key with PBKDF2 ('+ITER.toLocaleString('en-US')+' iterations) and a random 16-byte salt. A fresh random 12-byte IV is used for every encryption.']));
 d.appendChild(pw);d.appendChild(pt);
 var be=h('button',{type:'button','class':'btn small'},['Encrypt']),bt=h('button',{type:'button','class':'btn ghost small'},['Tamper with 1 byte']),bd=h('button',{type:'button','class':'btn ghost small'},['Decrypt']);
 d.appendChild(h('div',{'class':'rowbtn'},[be,bt,bd]));d.appendChild(msg);d.appendChild(ct);d.appendChild(out);
 var P=function(){return pw.querySelector('input').value},T=function(){return ct.querySelector('textarea')};
 function busy(on){[be,bt,bd].forEach(function(b){b.disabled=on});msg.textContent=on?'Working...':''}
 be.addEventListener('click',function(){if(!P()){msg.textContent='Enter a password first.';return}busy(true);out.textContent='';
  var salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
  deriveKey(P(),salt).then(function(key){return subtle.encrypt({name:'AES-GCM',iv:iv,tagLength:128},key,enc.encode(pt.querySelector('textarea').value))}).then(function(c){
   var all=new Uint8Array(16+12+c.byteLength);all.set(salt,0);all.set(iv,16);all.set(new Uint8Array(c),28);T().value=b64(all);busy(false);
   out.className='note';out.textContent='Encrypted. Layout: 16 bytes salt, 12 bytes IV, then ciphertext followed by a 16-byte authentication tag. Run it again and the output changes, because the salt and IV are random.'}).catch(function(){busy(false);msg.textContent='Encryption failed.'})});
 bt.addEventListener('click',function(){try{var u=unb64(T().value.trim());if(u.length<45)throw 0;var i=28+Math.floor((u.length-28)/2);u[i]^=1;T().value=b64(u);out.className='note';out.textContent='Flipped one bit in the ciphertext. Now try Decrypt.'}catch(e){msg.textContent='Encrypt something first.'}});
 bd.addEventListener('click',function(){var u;try{u=unb64(T().value.trim())}catch(e){msg.textContent='That is not valid base64.';return}if(u.length<45){msg.textContent='Encrypt something first.';return}
  busy(true);out.textContent='';deriveKey(P(),u.slice(0,16)).then(function(key){return subtle.decrypt({name:'AES-GCM',iv:u.slice(16,28),tagLength:128},key,u.slice(28))}).then(function(p){busy(false);out.className='ok';out.textContent='Decrypted successfully: '+dec.decode(p)}).catch(function(){busy(false);out.className='bad';out.textContent='Decryption failed. Either the password is wrong or the data was changed. GCM refuses to return anything when the authentication tag does not match.'})});
 return d}
show();
})();
