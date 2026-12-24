// Entschlüsselt die Dateien der Vorschau im Browser. Schlüssel liegt nicht exportierbar im Gerät.
var W=new URL('./',self.location).pathname,key,liste,lager=new Map(),menge=0;
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
function schluessel(){return new Promise(function(ok,nein){var r=indexedDB.open('entwurf',1);r.onupgradeneeded=function(){r.result.createObjectStore('k')};r.onerror=nein;r.onsuccess=function(){var q=r.result.transaction('k').objectStore('k').get('k');q.onsuccess=function(){q.result?crypto.subtle.importKey('raw',q.result,'AES-GCM',false,['decrypt']).then(ok,nein):nein()};q.onerror=nein}})}
async function auf(n,frisch){var r=await fetch(W+n+'.bin',frisch?{cache:'no-cache'}:{});if(!r.ok)throw 0;var a=new Uint8Array(await r.arrayBuffer());return crypto.subtle.decrypt({name:'AES-GCM',iv:a.slice(0,12)},await schluessel(),a.subarray(12))}
function datei(n){if(lager.has(n)){var p=lager.get(n);lager.delete(n);lager.set(n,p);return p}
 var q=auf(n).then(function(b){menge+=b.byteLength;q.g=b.byteLength;while(menge>70e6&&lager.size>1){var k=lager.keys().next().value;if(k===n)break;menge-=lager.get(k).g||0;lager.delete(k)}return b},function(e){lager.delete(n);throw e});lager.set(n,q);return q}
self.addEventListener('fetch',function(e){var u=new URL(e.request.url);if(u.origin!==self.location.origin||u.pathname.indexOf(W+'s/')!==0)return;e.respondWith(antwort(e.request,u))});
async function antwort(r,u){try{
 var p=decodeURIComponent(u.pathname.slice((W+'s/').length));
 if(r.method==='POST'){var en=/\/en\//.test(r.referrer||'')||/^en\//.test(p);return Response.redirect(W+'s/'+(en?'en/thanks.html':'danke.html'),303)}
 if(r.mode==='navigate'||!liste)liste=JSON.parse(new TextDecoder().decode(await auf('v',true)));
 if(p===''||/\/$/.test(p))p+='index.html';
 var f=liste[p],st=200;if(!f&&liste[p+'/index.html'])return Response.redirect(u.pathname+'/',302);if(!f){f=liste['404.html'];st=404}
 var b=await datei(f[0]),H={'Content-Type':f[2],'Accept-Ranges':'bytes','Cache-Control':'no-store','x-entwurf':'1','Referrer-Policy':'same-origin'};
 var m=/bytes=(\d*)-(\d*)/.exec(r.headers.get('range')||'');if(m&&st===200){var n=b.byteLength,a=m[1]?+m[1]:Math.max(0,n-+m[2]),z=m[1]&&m[2]?Math.min(+m[2],n-1):n-1;H['Content-Range']='bytes '+a+'-'+z+'/'+n;H['Content-Length']=String(z-a+1);return new Response(b.slice(a,z+1),{status:206,headers:H})}
 H['Content-Length']=String(b.byteLength);return new Response(b.slice(0),{status:st,headers:H})
}catch(x){return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><p style="font:17px system-ui;padding:40px">Bitte den vollständigen Link noch einmal öffnen.</p>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}})}}
