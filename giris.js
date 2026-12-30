// Giriş ekranı. Oturum bu cihazda saklanır; doğrulanınca uygulama yüklenir.
{
const E=document.querySelector('#ekran'),K='yd-hesap';
let kod=null;
{const m=location.hash.match(/^#kod=([0-9a-f]{24})$/);if(m){kod=m[1];try{sessionStorage.setItem('yd-kod',kod)}catch{}history.replaceState(null,'',location.pathname+location.search)}else try{kod=sessionStorage.getItem('yd-kod')}catch{}}
const oku=()=>{try{return JSON.parse(localStorage.getItem(K))}catch{return null}};
const sakla=v=>{try{v?localStorage.setItem(K,JSON.stringify(v)):localStorage.removeItem(K)}catch{}};
let O=oku();
window.SUNUCU=async g=>{
 const r=await fetch(window.SUNUCU_ADRES,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({belirtec:O?.belirtec,...g})});
 const y=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(y.hata||'sunucu'),{kod:r.status});return y;
};
// oturum düşerse ya da çıkış yapılırsa giriş ekranına dön
window.GIRISE=neden=>{sakla(null);try{localStorage.removeItem('yd-oturum');if(neden)sessionStorage.setItem('yd-neden',neden);else sessionStorage.removeItem('yd-kod')}catch{}location.replace(location.pathname+location.search)};
window.CIKIS=async()=>{
 await KAYIT.gonder();
 if(KAYIT.bekleyen)return false;
 await SUNUCU({is:'cikis'}).catch(()=>{});
 try{for(const k of ['yd-kopya:','yd-bekle:'])localStorage.removeItem(k+O.ad)}catch{}
 GIRISE();return true;
};
const ekle=s=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=s+'?v='+window.SURUM;e.onload=ok;e.onerror=no;document.body.append(e)});
// Çıkmış sorular şifreli pakette durur, anahtarı yalnız izinli hesaba gelir
const ACIK={};let paket=null;
const coz=async a=>{
 const b=new Uint8Array(await (await fetch('data/paket.bin?v='+window.SURUM)).arrayBuffer()),k=await crypto.subtle.importKey('raw',Uint8Array.from(atob(a),c=>c.charCodeAt(0)),'AES-GCM',false,['decrypt']);
 const d=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12));
 return new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
};
window.VERI=async f=>{
 if(O.tam&&O.paket){paket??=coz(O.paket);const p=await paket;if(Object.hasOwn(p,f))return p[f]}
 const r=await fetch('data/'+f+'?v='+window.SURUM);if(!r.ok)throw f;return r.json();
};
async function basla(){
 window.OTURUM=O;document.body.classList.remove('girisli');E.innerHTML='<p class="bos">Uygulama açılıyor.</p>';
 await ekle('kayit.js');await ekle('uygulama.js');
}
const MESAJ={ad:'Kullanıcı adı 2-24 karakter olmalı: harf, rakam, boşluk, nokta, tire.',ozel:'Bu ad özel bir hesaba ait. Başka bir ad yaz.','cok-deneme':'Çok fazla deneme oldu. Biraz sonra yeniden dene.',oturum:'Oturumun kapanmış. Kullanıcı adınla yeniden gir.'};
let ilkAd='';
// Optik formun ad bölümü: her sütun adın bir harfi, her satır alfabeden bir harf. Yazdıkça ilgili daire dolar.
const HARF='ABCÇDEFGĞHIİJKLMNOÖPQRSŞTUÜVWXYZ',SUTUN=24;
let onceki=[];
const kagit=()=>`<div class="kagit" aria-hidden="true" data-ham><div class="kutular">${'<b></b>'.repeat(SUTUN)}</div><div class="daireler">${`<span>${[...HARF].join('<br>')}</span>`.repeat(SUTUN)}<div class="izler"></div></div></div>`;
function isle(ad,ilk){
 const bos=!ad.trim(),l=[...(bos?'YÖKDİL FEN':ad).toLocaleUpperCase(DIL==='en'?'en':'tr')].slice(0,SUTUN),iz=E.querySelector('.izler'),ku=E.querySelectorAll('.kutular b');
 E.querySelector('.kagit').classList.toggle('ornek-ad',bos);
 for(let i=0;i<SUTUN;i++){
  const h=l[i]||'';if(h===(onceki[i]||''))continue;
  ku[i].textContent=h;iz.querySelector(`[data-s="${i}"]`)?.remove();
  const r=HARF.indexOf(h);if(!h||r<0)continue;
  const m=document.createElement('i');m.dataset.s=i;m.style.left=`calc(var(--h)*${i})`;m.style.top=`calc(var(--h)*${r})`;if(ilk)m.style.animationDelay=250+i*55+'ms';iz.append(m);
 }
 onceki=l;
}
function form(msj='',varAd=''){
 document.body.classList.add('girisli');
 document.querySelector('#menu').innerHTML='';
 E.innerHTML=`<div class="giris"><div class="gyazi"><button class="dilb" id="gdil" type="button" data-ham lang="${DIL==='en'?'tr':'en'}">${DIL==='en'?'Türkçe':'English'}</button>
 <header><h1>YÖKDİL Fen çalışma</h1><p>Taktik dersleri, kelime kartları ve sorular. İlerlemen kullanıcı adına kaydedilir, telefonda ve bilgisayarda kaldığın yerden sürer.</p></header>
 ${varAd?`<div class="gvar"><h2 tabindex="-1">Bu ad kullanılıyor</h2><p class="gad" data-ham></p><p>Daha önce bu adla sen girdiysen kaldığın yerden devam et. Değilse başka bir ad seç.</p><p class="ghata" role="alert"></p><button class="dg tam" id="gdevam">Benim, devam et</button><button class="dg iki tam" id="gbaska">Başka ad seç</button></div>`
 :`<form id="gform"><label for="gad">Kullanıcı adı</label><input id="gad" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="24" required aria-describedby="gnot">
 <p class="soluk" id="gnot">Şifre yok. Adını bilen biri kaydını açabilir, bu yüzden başkasının tahmin etmeyeceği bir ad seç.</p>
 <p class="ghata" role="alert">${msj}</p><button class="dg tam" id="gdg">Başla</button></form>`}</div>${kagit()}</div>`;onceki=[];
 if(varAd){E.querySelector('.gad').textContent=varAd;E.querySelector('.gvar h2').focus()}else E.querySelector('#gad').value=ilkAd;
 isle(varAd||ilkAd,!varAd&&!ilkAd);
}
async function gir(d,devam){
 const h=E.querySelector('.ghata');h.textContent='';d.disabled=true;
 try{O=null;const y=await SUNUCU({is:'giris',ad:ilkAd,kod,devam});try{sessionStorage.removeItem('yd-kod');localStorage.removeItem('yd-oturum')}catch{}
  O={belirtec:y.belirtec,ad:y.ad,tam:y.tam,paket:y.paket};sakla(O);O={...O,veri:y.veri};await basla()}
 catch(x){if(x.message==='var')return form('',ilkAd);d.disabled=false;h.textContent=MESAJ[x.message]||'Bağlantı kurulamadı. İnternetini kontrol edip yeniden dene.'}
}
E.addEventListener('click',e=>{
 if(window.OTURUM)return;
 if(e.target.closest('#gdil')){const g=E.querySelector('#gad');if(g)ilkAd=g.value;dilYap(DIL==='en'?'tr':'en');form('',g?'':ilkAd)}
 else if(e.target.closest('#gdevam'))gir(e.target.closest('#gdevam'),true);
 else if(e.target.closest('#gbaska')){form();E.querySelector('#gad').select()}
});
E.addEventListener('input',e=>{if(e.target.id==='gad')isle(e.target.value)});
E.addEventListener('submit',e=>{if(e.target.id!=='gform')return;e.preventDefault();ilkAd=E.querySelector('#gad').value.trim();gir(E.querySelector('#gdg'),false)});
(async()=>{
 if(O?.belirtec){
  if(!kod)return basla();
  try{const y=await SUNUCU({is:'oku',kod});sessionStorage.removeItem('yd-kod');O={...O,tam:y.tam,paket:y.paket};sakla(O);return basla()}catch(x){if(x.kod!==401)return basla();sakla(null);O=null}
 }
 let n='';try{n=sessionStorage.getItem('yd-neden')||'';sessionStorage.removeItem('yd-neden')}catch{}
 form(MESAJ[n]||'');
})();
}
