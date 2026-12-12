const SEED=`A|SpaceBuds Lite 2|OTW-330S|10000|Écouteurs sans fil, boîtier à couvercle vert translucide et dragonne
A|OpenSnap N2|OPN-374N|14000|Écouteurs ouverts à clip, traduction vocale IA, écran LED, HavyBass
M|Watch Nova 2 Air|OSW-814S|20000|Écran AMOLED 1,95", Oraimo AI Chat, appels Bluetooth, 2 bracelets
M|Watch 6 Nano|OSW-807N|12500|Montre compacte à écran carré, bracelet supplémentaire
M|Watch 6R|OSW-823|13500|Boîtier rond argenté, bracelet sport perforé
M|Watch 5 Lite|OSW-804|11500|Écran rectangulaire HD, appels Bluetooth, IP68
B|PowerJet 130|OPB-727SQ|17000|27 600 mAh, 130 W, ordinateurs portables et smartphones, écran LED
B|PowerNova Q21|OPB-7200Q|16000|20 000 mAh, charge rapide 22,5 W PD3.0/QC3.0, écran LED
B|PowerNova B31|OPB-1302|14000|30 000 mAh, Type-C 15 W, lampe LED de secours
B|Traveler Link 27|OPB-P5271|13500|27 000 mAh, 3 câbles intégrés, 4 sorties, lampe LED
B|PowerNova L11|OPB-7103C|12500|10 000 mAh format poche, 22,5 W, câble dragonne Type-C, écran LED
B|MagPower 15|OPB-7102W|15000|10 000 mAh, sans fil magnétique 15 W et filaire 22,5 W, support pliable
B|PowerFlow L1|OPB-1103|8500|10 000 mAh, câble Type-C détachable, 15 W
C|HyperGaN C120F|OCW-E109F|17000|Chargeur secteur 120 W GaN, 4 ports
C|PowerDrive 601 Pro|OCC-601P|9000|Chargeur voiture, câble rétractable, USB-C et USB-A
C|PowerCube 201|OCW-E201|5000|Chargeur 20 W PD double port, câble Type-C inclus
C|PowerOmni 251|OCW-T01|6500|Adaptateur voyage universel 2500 W, double fusible
S|WorkGrip|OF-M200N|7000|Souris sans fil ergonomique
S|VigiCam|OSH-015A|19000|Caméra Wi-Fi 3 MP motorisée, vision nocturne, audio
H|SmartAirFryer|OAF-351A|30000|Friteuse sans huile intelligente avec fenêtre, noir et or
H|EasyJuice|OJE-201A|40000|Extracteur de jus avec 2 pichets
H|CordForce Flex|OSV-252A|30000|Aspirateur balai filaire 550 W 2 en 1, filtre HEPA`;
const CATS={A:'Audio',M:'Montres',B:'Batteries',C:'Chargeurs',S:'Bureau et sécurité',H:'Maison'};
const DEF={wa:'22382125673',om:'82 12 56 73',hw:'9-18',hs:'11-18',banner:''};
const CSP="default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'";
function secure(r){const h=new Headers(r.headers);
 h.set('Content-Security-Policy',CSP);h.set('X-Content-Type-Options','nosniff');h.set('X-Frame-Options','DENY');
 h.set('Referrer-Policy','strict-origin-when-cross-origin');h.set('Strict-Transport-Security','max-age=31536000');
 h.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');return new Response(r.body,{status:r.status,headers:h})}
const J=(d,s=200,h={})=>new Response(JSON.stringify(d),{status:s,headers:{'Content-Type':'application/json','Cache-Control':'no-store',...h}});
let ready;
async function init(db){
 await db.batch(['p(id INTEGER PRIMARY KEY AUTOINCREMENT,d TEXT)','img(id INTEGER PRIMARY KEY,b BLOB,t TEXT)','r(id INTEGER PRIMARY KEY AUTOINCREMENT,pid INTEGER,name TEXT,stars INTEGER,txt TEXT,ok INTEGER DEFAULT 0,at TEXT)','s(k TEXT PRIMARY KEY,v TEXT)','l(k TEXT PRIMARY KEY,n INTEGER,t INTEGER)'].map(t=>db.prepare('CREATE TABLE IF NOT EXISTS '+t)));
 if(await db.prepare("SELECT 1 FROM s WHERE k='seeded'").first())return;
 await db.batch([...SEED.split('\n').map((l,i)=>{const[c,n,ref,price,desc]=l.split('|');return db.prepare('INSERT OR IGNORE INTO p(id,d) VALUES(?,?)').bind(i+1,JSON.stringify({name:'Oraimo '+n,ref,cat:CATS[c],price:+price,old:0,desc,badge:''}))}),db.prepare("INSERT OR IGNORE INTO s VALUES('seeded','1')")]);
}
const all=async(db,q)=>(await db.prepare(q).all()).results;
const products=async db=>(await all(db,'SELECT * FROM p ORDER BY id')).map(r=>({...JSON.parse(r.d),id:r.id}));
const settings=async db=>({...DEF,...Object.fromEntries((await all(db,"SELECT * FROM s WHERE k!='seeded'")).map(r=>[r.k,r.v]))});
async function limit(db,k,max,sec){const now=Date.now()/1000|0;
 const r=await db.prepare('INSERT INTO l VALUES(?1,1,?2) ON CONFLICT(k) DO UPDATE SET n=CASE WHEN t<?3 THEN 1 ELSE n+1 END,t=CASE WHEN t<?3 THEN ?2 ELSE t END RETURNING n').bind(k,now,now-sec).first();return r.n<=max}
async function sign(env,m){const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(env.ADMIN_PASSWORD),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return [...new Uint8Array(await crypto.subtle.sign('HMAC',k,e.encode(m)))].map(x=>x.toString(16).padStart(2,'0')).join('')}
async function authed(req,env){const m=(req.headers.get('Cookie')||'').match(/(?:^|; )lm=(\d+)\.([a-f0-9]{64})/);return !!m&&+m[1]>Date.now()&&m[2]===await sign(env,m[1])}
const str=(v,n)=>String(v??'').trim().slice(0,n), int=v=>Math.min(1e7,Math.max(0,parseInt(v)||0));
async function api(req,env,url){
 const db=env.DB,path=url.pathname,m=req.method,ip=req.headers.get('CF-Connecting-IP')||'x';
 if(!db)return J({error:'Base de données non liée (binding DB)'},500);
 await (ready||=init(db).catch(e=>{ready=null;throw e}));
 let x;
 if((x=path.match(/^\/img\/(\d+)$/))){const r=await db.prepare('SELECT * FROM img WHERE id=?').bind(x[1]).first();
  return r?new Response(new Uint8Array(r.b),{headers:{'Content-Type':r.t,'Cache-Control':'public,max-age=31536000'}}):J({},404)}
 if(m!=='GET'&&req.headers.get('Origin')!==url.origin)return J({error:'Origine refusée'},403);
 if(+req.headers.get('Content-Length')>700000)return J({error:'Fichier trop lourd'},413);
 if(path==='/api/data'&&m==='GET')return J({products:(await products(db)).filter(p=>!p.hide),settings:await settings(db),reviews:await all(db,'SELECT pid,name,stars,txt FROM r WHERE ok=1 ORDER BY id DESC LIMIT 500')});
 if(path==='/api/review'&&m==='POST'){const b=await req.json();
  if(!await limit(db,'r'+ip,3,3600))return J({error:'Trop d’avis envoyés. Réessayez dans une heure.'},429);
  const n=str(b.name,40),s=int(b.stars);if(!n||s<1||s>5)return J({error:'Indiquez votre prénom et une note.'},400);
  await db.prepare('INSERT INTO r(pid,name,stars,txt,at) VALUES(?,?,?,?,?)').bind(int(b.pid),n,s,str(b.txt,500),new Date().toISOString()).run();return J({ok:1})}
 if((env.ADMIN_PASSWORD||'').length<12)return J({error:'Définissez ADMIN_PASSWORD (12 caractères minimum)'},500);
 if(path==='/api/login'&&m==='POST'){if(!await limit(db,'a'+ip,5,900))return J({error:'Trop d’essais. Attendez 15 minutes.'},429);
  const b=await req.json();if(await sign(env,'p'+b.password)!==await sign(env,'p'+env.ADMIN_PASSWORD))return J({error:'Mot de passe incorrect'},401);
  const exp=String(Date.now()+288e5);return J({ok:1},200,{'Set-Cookie':`lm=${exp}.${await sign(env,exp)}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800`})}
 if(!await authed(req,env))return J({error:'Connexion requise'},401);
 if(path==='/api/logout')return J({ok:1},200,{'Set-Cookie':'lm=; Path=/; Max-Age=0; Secure; HttpOnly'});
 if(path==='/api/admin')return J({products:await products(db),settings:await settings(db),reviews:await all(db,'SELECT * FROM r ORDER BY ok,id DESC LIMIT 300')});
 if(path==='/api/admin/product'&&m==='POST'){const b=await req.json(),id=int(b.id);
  const d={name:str(b.name,80),ref:str(b.ref,30),cat:str(b.cat,40),price:int(b.price),old:int(b.old),desc:str(b.desc,600),badge:str(b.badge,20),out:!!b.out,hide:!!b.hide,star:!!b.star,v:int(b.v)};
  if(!d.name||!d.price||!d.cat)return J({error:'Nom, catégorie et prix obligatoires'},400);
  if(id){await db.prepare('UPDATE p SET d=? WHERE id=?').bind(JSON.stringify(d),id).run();return J({id})}
  return J({id:(await db.prepare('INSERT INTO p(d) VALUES(?) RETURNING id').bind(JSON.stringify(d)).first()).id})}
 if((x=path.match(/^\/api\/admin\/product\/(\d+)$/))&&m==='DELETE'){await db.batch(['DELETE FROM p WHERE id=?','DELETE FROM img WHERE id=?','DELETE FROM r WHERE pid=?'].map(q=>db.prepare(q).bind(x[1])));return J({ok:1})}
 if((x=path.match(/^\/api\/admin\/img\/(\d+)$/))&&m==='PUT'){const t=req.headers.get('Content-Type'),b=await req.arrayBuffer();
  if(!['image/jpeg','image/png','image/webp'].includes(t)||b.byteLength>600000)return J({error:'Image refusée'},400);
  await db.batch([db.prepare('INSERT OR REPLACE INTO img VALUES(?,?,?)').bind(x[1],b,t),db.prepare("UPDATE p SET d=json_set(d,'$.v',?) WHERE id=?").bind(Date.now()%1e7,x[1])]);return J({ok:1})}
 if((x=path.match(/^\/api\/admin\/review\/(\d+)$/))){await db.prepare(m==='DELETE'?'DELETE FROM r WHERE id=?':'UPDATE r SET ok=1 WHERE id=?').bind(x[1]).run();return J({ok:1})}
 if(path==='/api/admin/settings'&&m==='POST'){const b=await req.json();b.wa=str(b.wa,20).replace(/\D/g,'');
  await db.batch(Object.keys(DEF).map(k=>db.prepare('INSERT OR REPLACE INTO s VALUES(?,?)').bind(k,str(b[k],200))));return J({ok:1})}
 return J({error:'Introuvable'},404);
}
export default{async fetch(req,env){const url=new URL(req.url);
 if(!/^\/(api|img)\//.test(url.pathname))return secure(await env.ASSETS.fetch(req));
 try{return secure(await api(req,env,url))}catch(e){console.error(e);return secure(J({error:'Erreur du serveur, réessayez.'},500))}}};
