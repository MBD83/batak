// Onay kapısı: oyuna yalnızca onaylı ve bakiyesi olan üye girer; hangi oyunda olduğunu bildirir
const sayfa=location.pathname.split('/').pop();
const OYUN={'rulet.html':'Rulet','blackjack.html':'Blackjack','poker.html':'Poker','slot.html':'Slot','okey111.html':'101 Okey','oyun18.html':'Batak','tavla6.html':'Tavla','dama4.html':'Dama'}[sayfa]||sayfa;
const kapi=document.createElement('div');
kapi.style.cssText='position:fixed;inset:0;z-index:99999;background:#0b2238;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;text-align:center;font:bold 18px Arial';
kapi.innerHTML='<div></div><a href="index.html" style="color:#ffd86b">Oyun Salonu’na git</a>';
const yaz=t=>kapi.firstChild.textContent=t;yaz('Giriş kontrol ediliyor…');document.body.append(kapi);
// Masa bahsi: açılışta düşer, kazanan iki katını alır, beraberlikte geri döner
let masa=0,secim=null;window.salonMiktar=100;
function not_(t){const d=document.createElement('div');d.textContent=t;d.style.cssText='position:fixed;left:50%;top:12%;transform:translateX(-50%);z-index:99998;background:#10314f;border:3px solid #e2ad4c;border-radius:12px;padding:10px 16px;color:#fff;font:bold 16px Arial;white-space:nowrap';document.body.append(d);setTimeout(()=>d.remove(),4000)}
if(sayfa!=='rulet.html'&&sayfa!=='blackjack.html'&&sayfa!=='poker.html'&&sayfa!=='slot.html'){secim=document.createElement('label');secim.style.cssText='position:fixed;right:6px;bottom:6px;z-index:9000;background:#10314f;border:2px solid #e2ad4c;border-radius:10px;padding:6px 8px;color:#ffe9a6;font:bold 13px Arial';
 secim.innerHTML='Masa bahsi <select style="font:bold 15px Arial">'+[10,50,100,500,1000,5000].map(v=>`<option${v===100?' selected':''}>${v}</option>`).join('')+'</select>';
 secim.onchange=e=>window.salonMiktar=+e.target.value;document.body.append(secim)}
// Bakiyesi yetmeyen oyuna giremez: ekran tamamen kapanır
function engel(t){const d=document.createElement('div');d.style.cssText=kapi.style.cssText+';display:flex;z-index:100000';d.innerHTML='<div></div><a href="index.html" style="color:#ffd86b">Oyun Salonu’na git</a><button style="font:bold 16px Arial;padding:10px 18px">Tekrar dene</button>';d.firstChild.textContent=t;d.querySelector('button').onclick=()=>location.reload();if(!document.querySelector('.engel')){d.className='engel';document.body.append(d)}}
window.masaAc=m=>{if(masa)return true;m=m||window.salonMiktar;
 if(window.salonBakiye===undefined){not_('Bakiye yükleniyor, tekrar dene.');return false}
 if(window.salonBakiye<m){engel(`Bakiyen bu masaya yetmiyor. Gereken: ${m}, sende: ${window.salonBakiye}.`);return false}
 masa=m;window.salonMesgul=true;window.salonIsle(-m).catch(()=>not_('Bahis kaydedilemedi.'));if(secim)secim.hidden=true;not_(`Masa bahsi ${m} yatırıldı.`);return true};
window.masaBitir=r=>{if(!masa)return;// Kasa %2 alır: ödemeler %98 üzerinden
 const p=Math.floor((r>0?2*masa:r===0?masa:0)*98/100),m=masa;masa=0;if(p)window.salonIsle(p).catch(()=>not_('Ödeme kaydedilemedi.'));
 window.salonMesgul=false;if(secim)secim.hidden=false;not_(r>0?`Kazandın: ${p} ödendi`:r<0?`Kaybettin: -${m}`:`Berabere: ${p} geri döndü`);window.salonYenile&&window.salonYenile()};
// Bakiye her oyunda sağ üstte görünür
const rozet=document.createElement('div');rozet.textContent='💰 …';rozet.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 2px);right:calc(env(safe-area-inset-right,0px) + 4px);z-index:9500;background:#10314f;border:2px solid #e2ad4c;border-radius:10px;padding:3px 9px;color:#ffe9a6;font:bold 13px Arial;pointer-events:none';
document.body.append(rozet);const st=document.createElement('style');st.textContent='#mbd{top:30px!important}';document.head.append(st);
try{
 const V='https://www.gstatic.com/firebasejs/10.12.2/firebase-';
 const [{initializeApp},A,F]=await Promise.all(['app','auth','firestore'].map(x=>import(V+x+'.js')));
 const app=initializeApp({apiKey:"AIzaSyCPGRGMOsLPk0468BFNuUX6HefsiBxmCZ8",authDomain:"esli-batak-c68d5.firebaseapp.com",projectId:"esli-batak-c68d5",appId:"1:1024818566390:web:e967cf07d7b1502886c8d7"},'salon');
 const db=F.getFirestore(app);
 A.onAuthStateChanged(A.getAuth(app),u=>{
  if(!u){yaz('Oynamak için Oyun Salonu’ndan giriş yapmalısın.');kapi.style.display='flex';return}
  const ref=F.doc(db,'users',u.uid),yonetici=u.email==='mbd63@mbd.local';let izin=false;
  const bildir=()=>{if(izin&&!document.hidden)F.updateDoc(ref,{oyun:OYUN,son:F.serverTimestamp()}).catch(()=>{})};
  let son={};const uygula=()=>{const d=son,once=izin;izin=yonetici||(d.onay===true&&(d.bakiye>=10||window.salonMesgul));
   kapi.style.display=izin?'none':'flex';
   if(!izin)yaz(d.onay?'Bakiyen bitti. Salondan yeni başvuru yap.':'Yönetici onayı bekleniyor.');
   if(izin&&!once)bildir()};
  window.salonYenile=uygula;// Üye ve kasa aynı anda değişir; hiçbir puan yoktan var olmaz
  const kasa=F.doc(db,'kasa','ana');F.onSnapshot(kasa,s=>window.salonKasa=s.data()?.bakiye,()=>{});
  window.salonIsle=n=>{const b=F.writeBatch(db);b.update(ref,{bakiye:F.increment(n)});b.update(kasa,{bakiye:F.increment(-n)});return b.commit()};
  F.onSnapshot(ref,s=>{son=s.data()||{};window.salonBakiye=son.bakiye||0;rozet.textContent='💰 '+window.salonBakiye.toLocaleString('tr');uygula();dispatchEvent(new CustomEvent('bakiye',{detail:son.bakiye||0}))},()=>yaz('Bağlantı ya da izin hatası.'));
  setInterval(bildir,30000);document.addEventListener('visibilitychange',bildir)});
}catch(e){yaz('Bağlantı kurulamadı. Sayfayı yenile.')}
