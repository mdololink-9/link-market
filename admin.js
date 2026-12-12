const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let D,tab='products';
function toast(m){const t=$('#toast');t.textContent=m;t.className='on';setTimeout(()=>t.className='',3000)}
async function api(u,method='GET',body,type){const r=await fetch('/api/'+u,{method,body,headers:type?{'Content-Type':type}:{}}),j=await r.json();if(!r.ok){toast(j.error);throw j}return j}
async function load(){const r=await fetch('/api/admin');if(!r.ok)return;D=await r.json();$('#login').hidden=true;$('#app').hidden=false;show()}
const field=(n,l,v,t='text')=>`<label>${l}<input name="${n}" type="${t}" value="${esc(v)}"></label>`;
function show(){const v=$('#view');
 if(tab==='products')v.innerHTML='<button class="btn go" data-e="0">Ajouter un produit</button>'+D.products.map(p=>`<div class="line"><span>${esc(p.name)}<br><b>${p.price} F</b>${p.out?', en rupture':''}${p.hide?', masqué':''}</span><button class="btn" data-e="${p.id}">Modifier</button></div>`).join('');
 if(tab==='reviews')v.innerHTML=D.reviews.map(r=>`<div class="line"><span><b>${esc(r.name)}</b> ${r.stars}★ sur ${esc(D.products.find(p=>p.id===r.pid)?.name)}<br>${esc(r.txt)}</span><span>${r.ok?'':`<button class="btn go" data-ok="${r.id}">Publier</button>`}<button class="btn" data-del="${r.id}">Supprimer</button></span></div>`).join('')||'<p>Aucun avis pour le moment.</p>';
 if(tab==='settings'){const s=D.settings;v.innerHTML=`<form id="set">${field('wa','Numéro WhatsApp (avec 223)',s.wa)}${field('om','Numéro Orange Money',s.om)}${field('hw','Heures lundi à vendredi (ex. 9-18)',s.hw)}${field('hs','Heures samedi',s.hs)}${field('banner','Bandeau d’annonce ou promo (vide : masqué)',s.banner)}<button class="btn go">Enregistrer</button></form>`}}
function edit(id){const p=D.products.find(x=>x.id==id)||{},d=$('#ed');
 d.innerHTML=`<form id="pf" data-id="${p.id||0}" data-v="${p.v||0}"><h2>${p.id?'Modifier le produit':'Nouveau produit'}</h2>${field('name','Nom',p.name)}${field('cat','Catégorie',p.cat)}${field('ref','Référence',p.ref)}${field('price','Prix (F CFA)',p.price,'number')}${field('old','Ancien prix réel, pour une promo (0 : aucune)',p.old||0,'number')}${field('badge','Étiquette (facultatif)',p.badge)}<label>Description<textarea name="desc">${esc(p.desc)}</textarea></label><label>Photo<input type="file" name="photo" accept="image/*"></label>${[['star','Mettre en avant'],['out','En rupture'],['hide','Masquer']].map(([k,l])=>`<label><input type="checkbox" name="${k}" ${p[k]?'checked':''}> ${l}</label> `).join('')}<div class="acts"><button class="btn go">Enregistrer</button><button type="button" class="btn" data-close>Annuler</button>${p.id?`<button type="button" class="btn" data-rm="${p.id}">Supprimer</button>`:''}</div></form>`;d.showModal()}
async function shrink(file){const i=await createImageBitmap(file),k=Math.min(1,900/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;
 const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);return new Promise(r=>c.toBlob(r,'image/jpeg',.86))}
document.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,o=Object.fromEntries(new FormData(f));
 if(f.id==='login'){await api('login','POST',JSON.stringify(o));f.reset();return load()}
 if(f.id==='set')await api('admin/settings','POST',JSON.stringify(o));
 if(f.id==='pf'){const file=o.photo,img=file.size?await shrink(file).catch(()=>{toast('Photo illisible. Utilisez un JPG ou PNG.');throw 0}):null;delete o.photo;
  const {id}=await api('admin/product','POST',JSON.stringify({...o,id:f.dataset.id,v:f.dataset.v}));f.dataset.id=id;
  if(img)await api('admin/img/'+id,'PUT',img,'image/jpeg');$('#ed').close()}
 toast('Enregistré');load()});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const g=b.dataset;
 if(g.t){tab=g.t;show()}if(g.e)edit(g.e);if('close'in g)$('#ed').close();
 if(g.ok){await api('admin/review/'+g.ok,'POST');load()}
 if(g.del&&confirm('Supprimer cet avis ?')){await api('admin/review/'+g.del,'DELETE');load()}
 if(g.rm&&confirm('Supprimer ce produit ?')){await api('admin/product/'+g.rm,'DELETE');$('#ed').close();load()}
 if(b.id==='out'){await api('logout','POST');location.reload()}});
load();
