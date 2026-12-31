// Onay kapısı: oyuna yalnızca onaylı ve bakiyesi olan üye girer; hangi oyunda olduğunu bildirir
const sayfa=location.pathname.split('/').pop();
const OYUN={'rulet.html':'Rulet','okey109.html':'101 Okey','oyun18.html':'Batak','tavla6.html':'Tavla','dama4.html':'Dama'}[sayfa]||sayfa;
const kapi=document.createElement('div');
kapi.style.cssText='position:fixed;inset:0;z-index:99999;background:#0b2238;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;text-align:center;font:bold 18px Arial';
kapi.innerHTML='<div></div><a href="index.html" style="color:#ffd86b">Oyun Salonu’na git</a>';
const yaz=t=>kapi.firstChild.textContent=t;yaz('Giriş kontrol ediliyor…');document.body.append(kapi);
try{
 const V='https://www.gstatic.com/firebasejs/10.12.2/firebase-';
 const [{initializeApp},A,F]=await Promise.all(['app','auth','firestore'].map(x=>import(V+x+'.js')));
 const app=initializeApp({apiKey:"AIzaSyCPGRGMOsLPk0468BFNuUX6HefsiBxmCZ8",authDomain:"esli-batak-c68d5.firebaseapp.com",projectId:"esli-batak-c68d5",appId:"1:1024818566390:web:e967cf07d7b1502886c8d7"},'salon');
 const db=F.getFirestore(app);
 A.onAuthStateChanged(A.getAuth(app),u=>{
  if(!u){yaz('Oynamak için Oyun Salonu’ndan giriş yapmalısın.');kapi.style.display='flex';return}
  const ref=F.doc(db,'users',u.uid),yonetici=u.email==='mbd63@mbd.local';let izin=false;
  const bildir=()=>{if(izin&&!document.hidden)F.updateDoc(ref,{oyun:OYUN,son:F.serverTimestamp()}).catch(()=>{})};
  let son={};const uygula=()=>{const d=son,once=izin;izin=yonetici||(d.onay===true&&(d.bakiye>0||window.salonMesgul));
   kapi.style.display=izin?'none':'flex';
   if(!izin)yaz(d.onay?'Bakiyen bitti. Salondan yeni başvuru yap.':'Yönetici onayı bekleniyor.');
   if(izin&&!once)bildir()};
  window.salonYenile=uygula;window.salonIsle=n=>F.updateDoc(ref,{bakiye:F.increment(n)});
  F.onSnapshot(ref,s=>{son=s.data()||{};uygula();dispatchEvent(new CustomEvent('bakiye',{detail:son.bakiye||0}))},()=>yaz('Bağlantı ya da izin hatası.'));
  setInterval(bildir,30000);document.addEventListener('visibilitychange',bildir)});
}catch(e){yaz('Bağlantı kurulamadı. Sayfayı yenile.')}
