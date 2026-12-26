// Pide la contraseña, descifra viaje.enc en el propio celular y abre la app. La contraseña no se envía a ningún lado.
(()=>{
const $=i=>document.getElementById(i),sub=crypto.subtle,te=new TextEncoder();
const app=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,ios=/iPhone|iPad/.test(navigator.userAgent);
$('ins').textContent=app?'':ios?'Primero instalala: en Safari, tocá Compartir y “Agregar a inicio”. Después abrila desde el ícono y poné la contraseña ahí.':'Conviene instalarla primero: en el menú del navegador, “Instalar app” o “Agregar a la pantalla principal”.';
addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.__bip=e;$('inst').hidden=false});
$('inst').onclick=async()=>{const e=window.__bip;window.__bip=null;$('inst').hidden=true;await e.prompt()};
window.__sw0=navigator.serviceWorker?.controller||null;
navigator.serviceWorker?.register('sw.js').catch(()=>{});
const db=f=>new Promise((ok,no)=>{const o=indexedDB.open('viaje-puerta',1);o.onupgradeneeded=()=>o.result.createObjectStore('k');o.onerror=()=>no(o.error);o.onsuccess=()=>{const t=o.result.transaction('k','readwrite'),q=f(t.objectStore('k'));t.oncomplete=()=>{o.result.close();ok(q.result)};t.onerror=()=>no(t.error)}});
let buf;
const bajar=async()=>{if(buf)return buf;const r=await fetch('viaje.enc');if(!r.ok)throw Error('red');return buf=new Uint8Array(await r.arrayBuffer())};
const abrir=async k=>{const b=await bajar();return new Uint8Array(await sub.decrypt({name:'AES-GCM',iv:b.slice(20,32),additionalData:b.slice(0,4)},k,b.slice(32)))};
const derivar=async c=>{const b=await bajar(),m=await sub.importKey('raw',te.encode(c),'PBKDF2',false,['deriveKey']);return sub.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:b.slice(4,20),iterations:600000},m,{name:'AES-GCM',length:256},false,['decrypt'])};
function mostrar(z,k){const d=JSON.parse(new TextDecoder().decode(fflate.gunzipSync(z))),f=window.fetch.bind(window);
  window.fetch=(u,o)=>{if(u==='tema.mp3')return f(d.tema).then(async r=>{if(!r.ok)throw Error('red');const b=new Uint8Array(await r.arrayBuffer());return new Response(await sub.decrypt({name:'AES-GCM',iv:b.slice(0,12),additionalData:te.encode('TEMA')},k,b.slice(12)),{headers:{'content-type':'audio/mpeg'}})});
    const g=typeof u==='string'&&u.startsWith('geo/')&&d.geo[u.slice(4)];return g?Promise.resolve(new Response(g,{headers:{'content-type':'application/json'}})):f(u,o)};
  document.open();document.write(d.html);document.close()}
const pedir=m=>{$('msg').textContent=m||'';$('f').hidden=false};
$('f').onsubmit=async e=>{e.preventDefault();const c=$('c').value.trim().toLowerCase().replace(/[\s\u2010-\u2015-]+/g,'-');$('b').disabled=true;$('msg').textContent='Abriendo…';
  let k,z;try{await bajar()}catch{$('b').disabled=false;return pedir('No se pudo descargar. Revisá la conexión y probá otra vez.')}
  try{k=await derivar(c);z=await abrir(k)}catch{$('b').disabled=false;pedir('Esa contraseña no es. Fijate y probá otra vez.');$('c').select();return}
  try{await db(s=>s.put(k,'k'))}catch{}
  mostrar(z,k)};
(async()=>{if(!sub)return void($('msg').textContent='Abrí el link que empieza con https.');
  let k;try{k=await db(s=>s.get('k'))}catch{}
  if(!k)return pedir();
  try{await bajar()}catch{return pedir('No se pudo cargar. Conectate una vez y volvé a abrir la app.')}
  let z;try{z=await abrir(k)}catch{return pedir('Cambió la contraseña. Escribí la nueva.')}
  mostrar(z,k)})();
})();
