const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),F=n=>n.toLocaleString('fr-FR')+' F CFA';
const svg=d=>`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${d}"/></svg>`;
const ICONS={Audio:'M10 30v-6a14 14 0 0128 0v6M10 28h6v11h-6zM32 28h6v11h-6z',Montres:'M14 14h20v20H14zM18 14l2-9h8l2 9M18 34l2 9h8l2-9M24 19v6h5',Batteries:'M13 8h22v34H13zM20 4h8M26 15l-7 11h10l-7 11',Chargeurs:'M17 6v10M31 6v10M12 16h24v8a12 12 0 01-24 0zM24 36v8','Bureau et sécurité':'M14 20a10 10 0 0120 0v10a10 10 0 01-20 0zM24 11v12',Maison:'M7 23L24 8l17 15M12 20v21h24V20'};
let P=[],S={},R=[],cat='Tout',cart={};
try{cart=JSON.parse(localStorage.lm)||{}}catch{}
const pic=p=>p.v?`<img src="/img/${p.id}?v=${p.v}" alt="${esc(p.name)}" loading="lazy">`:svg(ICONS[p.cat]||ICONS.Chargeurs);
const rating=id=>{const r=R.filter(x=>x.pid===id);return r.length?`<span class="stars">★ ${(r.reduce((a,x)=>a+x.stars,0)/r.length).toFixed(1)} (${r.length})</span>`:''};
const price=p=>`<strong>${F(p.price)}</strong>${p.old>p.price?` <s>${F(p.old)}</s>`:''}`;
const wa=items=>{const ref='CMD-LM-'+Math.floor(1000+Math.random()*9000),total=items.reduce((a,[p,n])=>a+p.price*n,0);
 const t=`Bonjour Link Market, je souhaite commander (${ref}) :\n${items.map(([p,n])=>`• ${n} × ${p.name} (${p.ref}) : ${F(p.price*n)}`).join('\n')}\nTotal produits : ${F(total)}\nLivraison à convenir avec le livreur.`;
 window.open(`https://wa.me/${S.wa}?text=${encodeURIComponent(t)}`,'_blank','noopener')};
function toast(m){const t=$('#toast');t.textContent=m;t.className='on';setTimeout(()=>t.className='',2200)}
function lines(){return Object.entries(cart).map(([id,n])=>[P.find(p=>p.id==id),n]).filter(([p])=>p&&!p.out)}
function save(){try{localStorage.lm=JSON.stringify(cart)}catch{}const l=lines(),n=l.reduce((a,x)=>a+x[1],0);
 $('#count').textContent=n;$('#bar').hidden=!n;$('#bar').textContent=`Voir le panier : ${F(l.reduce((a,[p,q])=>a+p.price*q,0))}`}
function add(id,d=1){const n=Math.min(20,(cart[id]||0)+d);n>0?cart[id]=n:delete cart[id];save()}
function grid(){const q=$('#q').value.toLowerCase();
 const list=P.filter(p=>(cat==='Tout'||p.cat===cat)&&(p.name+p.desc+p.ref).toLowerCase().includes(q)).sort((a,b)=>!!b.star-!!a.star);
 $('#grid').innerHTML=list.map(p=>`<article class="card${p.out?' out':''}"><button class="view ic" data-v="${p.id}">${p.out?'<em>Rupture</em>':p.old>p.price?'<em class="promo">Promo</em>':p.badge?`<em>${esc(p.badge)}</em>`:''}<span class="pic">${pic(p)}</span><h3>${esc(p.name)}</h3></button>${rating(p.id)}<p>${price(p)}</p><div class="acts"><button class="btn ic" data-a="${p.id}" ${p.out?'disabled':''}>Ajouter</button><button class="btn go ic" data-o="${p.id}" ${p.out?'disabled':''}>Commander</button></div></article>`).join('')||'<p>Aucun produit trouvé. Essayez un autre mot.</p>'}
function view(p){const d=$('#prod');d.innerHTML=`<button class="x ic" data-x aria-label="Fermer">✕</button><div class="pic">${pic(p)}</div><h2>${esc(p.name)}</h2><p>${esc(p.desc)}</p><p>${price(p)}</p><div class="acts"><button class="btn ic" data-a="${p.id}" ${p.out?'disabled':''}>Ajouter</button><button class="btn go ic" data-o="${p.id}" ${p.out?'disabled':''}>Commander sur WhatsApp</button></div><h3>Avis clients</h3>${R.filter(r=>r.pid===p.id).map(r=>`<p class="rev"><span class="stars">${'★'.repeat(r.stars)}</span> <b>${esc(r.name)}</b><br>${esc(r.txt)}</p>`).join('')||'<p>Aucun avis pour le moment. Donnez le premier.</p>'}<form id="rf" data-p="${p.id}"><fieldset class="rate"><legend>Votre note</legend>${[5,4,3,2,1].map(i=>`<input type="radio" name="stars" id="s${i}" value="${i}" required><label for="s${i}" title="${i} sur 5">★</label>`).join('')}</fieldset><input name="name" placeholder="Votre prénom" maxlength="40" required><textarea name="txt" placeholder="Votre avis" maxlength="500"></textarea><button class="btn ic">Envoyer mon avis</button><p role="status"></p></form>`;d.showModal()}
function drawer(){const l=lines(),d=$('#cart'),extra=P.find(p=>!p.out&&p.ref==='OCW-E201'&&!cart[p.id]);
 d.innerHTML=`<button class="x ic" data-x aria-label="Fermer">✕</button><h2>Votre panier</h2>${l.map(([p,n])=>`<div class="line"><span>${esc(p.name)}<br><strong>${F(p.price*n)}</strong></span><span><button class="q" data-d="${p.id}" data-n="-1" aria-label="Retirer un">−</button> ${n} <button class="q" data-d="${p.id}" data-n="1" aria-label="Ajouter un">+</button></span></div>`).join('')||'<p>Votre panier est vide. Ajoutez un produit pour commander.</p>'}${l.length?`${extra?`<div class="line"><span>Ajoutez aussi ${esc(extra.name)}<br>${F(extra.price)}</span><button class="btn" data-d="${extra.id}" data-n="1">Ajouter</button></div>`:''}<h3>Total : ${F(l.reduce((a,[p,n])=>a+p.price*n,0))}</h3><p>Hors livraison, à convenir avec le livreur.</p><button class="btn go ic" data-send>Commander sur WhatsApp</button>`:''}`;if(!d.open)d.showModal()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const g=b.dataset,p=id=>P.find(x=>x.id==id);
 if('x'in g)b.closest('dialog').close();if(g.v)view(p(g.v));if(g.a){add(g.a);$('#prod').close();toast('Ajouté au panier')}
 if(g.o)wa([[p(g.o),1]]);if(g.d){add(g.d,+g.n);drawer()}if('send'in g)wa(lines());if(b.id==='cartBtn'||b.id==='bar')drawer();
 if(g.c){cat=g.c;cats();grid()}});
document.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,out=f.querySelector('[role=status]');
 try{const r=await fetch('/api/review',{method:'POST',body:JSON.stringify({...Object.fromEntries(new FormData(f)),pid:f.dataset.p})}),j=await r.json();
 out.textContent=r.ok?'Merci ! Votre avis sera publié après vérification.':j.error;if(r.ok)f.reset()}catch{out.textContent='Envoi impossible. Vérifiez votre connexion.'}});
const cats=()=>$('#cats').innerHTML=['Tout',...new Set(P.map(p=>p.cat))].map(c=>`<button data-c="${esc(c)}" class="ic${c===cat?' on':''}">${esc(c)}</button>`).join('');
function ring(){const l=[...P].sort((a,b)=>!!b.star-!!a.star||!!b.v-!!a.v).filter((p,i,a)=>p.star||p.v||a.findIndex(x=>x.cat===p.cat)===i).slice(0,6);
 $('#ring').innerHTML=l.map(p=>`<div class="face">${pic(p)}</div>`).join('');document.querySelectorAll('.face').forEach((f,i)=>f.style.transform=`rotateY(${i*360/l.length}deg) translateZ(var(--r))`)}
function hours(){const d=new Date(),day=d.getUTCDay(),h=d.getUTCHours(),[a,b]=(day===6?S.hs:S.hw).split('-').map(Number),o=day&&h>=a&&h<b;
 $('#open').textContent=o?'Ouvert':'Fermé';$('#open').className=o?'on':'';
 $('#hours').textContent=`Lundi au vendredi ${S.hw.replace('-',' h à ')} h, samedi ${S.hs.replace('-',' h à ')} h, fermé le dimanche.`}
$('#q').oninput=grid;
document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const c=e.target.closest('.card');if(!c)return;const r=c.getBoundingClientRect();
 c.style.transform=`perspective(800px) rotateX(${(.5-(e.clientY-r.top)/r.height)*8}deg) rotateY(${((e.clientX-r.left)/r.width-.5)*8}deg) translateY(-4px)`;c.onpointerleave=()=>c.style.transform=''});
fetch('/api/data').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{({products:P,settings:S,reviews:R}=j);$('#om').textContent=S.om;$('#banner').textContent=S.banner;$('#banner').hidden=!S.banner;cats();grid();ring();hours();save()})
.catch(()=>$('#grid').textContent='Le catalogue ne charge pas. Actualisez la page.');
