'use strict';
/* FOTOS: se guardan en IndexedDB (nunca en localStorage). Las apuestas no dependen de ellas. */
const Media=(()=>{let db;const urls={};
  const open=()=>db||(db=new Promise((res,rej)=>{const r=indexedDB.open('miBancaMedia',1);r.onupgradeneeded=()=>r.result.createObjectStore('photos');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
  const run=async(mode,fn)=>{const d=await open();return new Promise((res,rej)=>{const t=d.transaction('photos',mode),q=fn(t.objectStore('photos'));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error)})};
  return{
    put:(id,blob)=>{delete urls[id];return run('readwrite',s=>s.put(blob,id))},
    del:id=>{delete urls[id];return run('readwrite',s=>s.delete(id))},
    async url(id){if(urls[id]!==undefined)return urls[id];try{const b=await run('readonly',s=>s.get(id));return urls[id]=b?URL.createObjectURL(b):null}catch(e){return urls[id]=null}},
    async shrink(file,px=192){const bmp=await createImageBitmap(file),k=Math.min(1,px/Math.min(bmp.width,bmp.height)),c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);return new Promise(r=>c.toBlob(r,'image/jpeg',.85))}};
})();
