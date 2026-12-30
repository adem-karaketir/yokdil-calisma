// YÖKDİL Fen çalışma uygulaması. Ekranlar hash ile açılır, ilerleme kayit.js üzerinden saklanır.
{
const $=s=>document.querySelector(s),E=$('#ekran');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const V=KAYIT.veri,degis=KAYIT.degis,TAM=!!OTURUM.tam;            // TAM: çıkmış sorular bu hesaba açık mı
if(!TAM)DENEMELER.length=0;
const DERS=Object.fromEntries(DERSLER.map(d=>[d.id,d])),BOL=Object.fromEntries(BOLUMLER.map(b=>[b.id,b]));
const BOL_DERS={kelime:'kelime-soru',gramer:'zaman-isaret',cloze:'cloze',cumle:'cumle-yapi',ceviri:'ceviri-ortak',paragraf:'paragraf',alakasiz:'alakasiz',okuma:'okuma-bul'};
let SORU=[],S={},KEL=[],TAK=[],SOZ={},OLCUM=null,EGI=null,NOT={},BEN=[],IPU={ip:{},aile:[],cift:[]},GOR={ik:{},se:{},k:{}},GUN={c:[],m:[]},KON={},ORN={},yuklendi=false,hata=false;
let ses=null,sor=null,cevapSoran=null;
const P={rontgen:true};                       // ekran içi geçici durum
// ---- tarih
const gunStr=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const ekle=(t,n)=>{const d=new Date(t+'T12:00');d.setDate(d.getDate()+n);return gunStr(d)};
const fark=(a,b)=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5);
const tr=(t,o={day:'numeric',month:'long',weekday:'long'})=>new Date(t+'T12:00').toLocaleDateString(DIL==='en'?'en-GB':'tr-TR',o);
const bugun=()=>gunStr();
const tsGun=ts=>gunStr(new Date(ts));
const karistir=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let bz;const bildir=x=>{const b=$('#bilgi');b.textContent=x;b.classList.add('ac');clearTimeout(bz);bz=setTimeout(()=>b.classList.remove('ac'),Math.max(2200,x.length*65))};
// ---- hesaplar
const denemeBitti=s=>Object.values(V.deneme).some(d=>d.s===s&&d.bitti);
const kilitli=s=>DENEMELER.some(d=>d[0]===s)&&!denemeBitti(s);
const benzerMi=q=>q.kaynak==='benzer';
const tur=()=>TAM?V.ayar.tur||'cikmis':'benzer';                // cikmis, benzer, karisik
const havuz=(b,t=tur())=>SORU.filter(q=>!q.eksik&&!kilitli(q.sinav)&&(!b||q.bolum===b)&&(t==='karisik'||(t==='benzer')===benzerMi(q)));
const zayif=()=>{const h=bolumDurum();return [...h].sort((a,b)=>(b.hedef-b.tahmin)-(a.hedef-a.tahmin))[0].id};
function bolumDurum(){return BOLUMLER.map(b=>{
 const n=b.son-b.bas+1,h=[];
 for(const id in V.cevap){const c=V.cevap[id];if(S[id]?.bolum===b.id&&(!TAM||!benzerMi(S[id]))&&c[8]!==1)h.push(c)}
 h.sort((x,y)=>y[7]-x[7]);const son=h.slice(0,40),ok=son.filter(c=>c[6]).length;
 return {...b,n,cozulen:h.length,oran:son.length?ok/son.length:null,tahmin:(ok+.28*6)/(son.length+6)*n};
})}
const olculen=()=>bolumDurum().reduce((a,b)=>a+b.cozulen,0);
const tahminPuan=()=>Math.round(bolumDurum().reduce((a,b)=>a+b.tahmin,0)*1.25);
const kelBekleyen=()=>{const t=bugun();return KEL.filter(k=>V.kelime[k.k]&&V.kelime[k.k][1]<=t)};
const kelBugunYeni=()=>{const t=bugun();return Object.values(V.kelime).filter(x=>x[3]===t).length};
const yanlisBekleyen=()=>{const t=bugun();return Object.keys(V.cevap).filter(i=>S[i]&&V.cevap[i][4]!=null&&V.cevap[i][5]<=t)};
const bugunSoru=b=>{const t=bugun();return Object.keys(V.cevap).filter(i=>S[i]?.bolum===b&&V.cevap[i][8]!==2&&tsGun(V.cevap[i][2])===t).length};
// seçilen plan ayar içinde: {plan, bas, ilk, bitenD, bitenN}. Takvim her açılışta bunlardan yeniden kurulur.
let planAnahtar='';
function planYenile(){
 const a=V.ayar,k=JSON.stringify([a.plan,a.bas,a.bitenD,a.bitenN,a.sira]);window.PLAN_SIRA=a.sira||null;if(k===planAnahtar)return;planAnahtar=k;
 const p=a.plan&&a.bas?planKur(a.plan,a.bas,a.bitenD||[],a.bitenN||[]):{gun:[],deneme:{}};
 window.PLAN=p.gun;for(const d of DENEMELER)d[1]=p.deneme[d[0]]||'';
}
planYenile();
const bitenler=()=>[Object.keys(V.ders),DENEMELER.map(d=>d[0]).filter(denemeBitti)];
const planAd=()=>PLANLAR.find(p=>p.id===V.ayar.plan)?.ad;
const siraDers=x=>[...PLAN.flatMap(p=>p.is).filter(g=>g.k==='ders').map(g=>g.x),...DERS_SIRA,'son-tekrar'].find(d=>d!==x&&!V.ders[d]);
const gunKel=()=>PLAN.find(p=>p.t===bugun())?.is.find(g=>g.k==='kelime')?.n??(PLANLAR.find(p=>p.id===V.ayar.plan)?.i.k||20);
const planGunu=t=>PLAN.find(p=>p.t===t);
function gorevDurum(g,t){
 if(V.gun[t]?.[g.k])return true;
 if(g.k==='ders')return !!V.ders[g.x];
 if(g.k==='deneme')return denemeBitti(g.x);
 if(t!==bugun()||!yuklendi)return false;
 if(g.k==='kelime')return !kelBekleyen().length&&(kelBugunYeni()>=g.n&&(g.n>0||Object.keys(V.kelime).length>0));
 if(g.k==='soru')return bugunSoru(g.x==='zayif'?zayif():g.x)>=g.n;
 if(g.k==='yanlis')return Object.keys(V.cevap).length>0&&!yanlisBekleyen().length;
 return false;
}
const aktifGun=()=>new Set([...Object.values(V.cevap).map(c=>tsGun(c[2])),...Object.values(V.kelime).map(c=>tsGun(c[2])),...Object.values(V.ders).map(tsGun)]);
const seri=()=>{const g=aktifGun();let n=0,t=bugun();if(!g.has(t))t=ekle(t,-1);while(g.has(t)){n++;t=ekle(t,-1)}return n};
// ---- sözlük
const kok=w=>{w=w.toLowerCase().replace(/[’']s$/,'');const a=[w];
 const e=(s,...r)=>{if(w.endsWith(s)&&w.length>s.length+2)for(const x of r)a.push(w.slice(0,-s.length)+x)};
 e('ies','y');e('es','','e');e('s','');e('ied','y');e('ed','','e');e('d','');e('ing','','e');e('er','','e');e('est','','e');e('ily','y');e('ly','','le');
 const m=w.match(/^(.*)([bdgklmnprt])\2(ed|ing|er|est)$/);if(m)a.push(m[1]+m[2]);return a};
const anlam=w=>{for(const k of kok(w))if(Object.hasOwn(SOZ,k))return [k,SOZ[k]];return null};
const kelimeSar=s=>esc(s).replace(/&[#a-z0-9]+;|[A-Za-z][A-Za-z’-]*[A-Za-z]/g,m=>m[0]==='&'?m:`<span class="kel">${m}</span>`);
const metin=(s,isaretli)=>isaretli?isaretle(s).map(p=>p.tur?`<mark data-tur="${p.tur}" data-not="${esc(ISARET_TUR[p.tur]+': '+p.not)}">${esc(p.x)}</mark>`:kelimeSar(p.x)).join(''):kelimeSar(s);
// ---- menü ve yönlendirme
const IK={bugun:'<path d="M5 4h14v16H5zM8.5 9h7M8.5 13h7M8.5 17h4"/>',dersler:'<path d="M4 5c3-1 6-.5 8 1 2-1.500 5-2 8-1v13c-3-1-6-.5-8 1-2-1.500-5-2-8-1zM12 6v13"/>',kelime:'<rect x="4" y="7" width="13" height="13" rx="2"/><path d="M8 4h10a2 2 0 0 1 2 2v10"/>',sorular:'<circle cx="6" cy="7" r="2"/><circle cx="6" cy="17" r="2"/><path d="M11 7h9M11 17h9"/>',deneme:'<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l3 2M9.500 2.500h5"/>',durum:'<path d="M5 20v-6M12 20V5M19 20v-9"/>'};
const MENU=[['bugun','Bugün'],['dersler','Taktik'],['kelime','Kelime'],['sorular','Soru'],...(TAM?[['deneme','Deneme']]:[]),['durum','Durum']];
const SV={ay:'<path d="M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500z"/>',gunes:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.400 1.400M17 17l1.400 1.400M5.600 18.400l1.400-1.400M17 7l1.400-1.400"/>',kapat:'<path d="M6 6l12 12M18 6L6 18"/>',goz:'<path d="M2.5 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>',gozk:'<path d="M4 4l16 16M9.500 5.800A9.500 9.500 0 0 1 12 5.500c6 0 9.500 6.500 9.500 6.500a17 17 0 0 1-3 3.700M6 7.700A17 17 0 0 0 2.500 12S6 18.500 12 18.500c1.500 0 2.800-.400 4-1"/>',ipucu:'<path d="M9 18h6M10 21h4M8.500 15C6.800 13.800 6 12 6 10a6 6 0 0 1 12 0c0 2-.800 3.800-2.500 5z"/>',kitap:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8h6"/>',boya:'<path d="M14 4l6 6-8 8H8l-2-2v-4zM4 21h16"/>',ok:'<path d="M9 5l7 7-7 7"/>',ses:'<path d="M4 10v4h4l5 4V6L8 10zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>',form:'<circle cx="6" cy="6" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="6" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="18" cy="12" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="12" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',yildiz:'<path d="M12 3.500l2.600 5.400 5.900.800-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900L3.500 9.700l5.900-.800z"/>'};
const ik=a=>`<svg class="iko" viewBox="0 0 24 24" aria-hidden="true">${SV[a]}</svg>`;
const ustBar=(is,ad,i,n,ek='')=>`<div class="odakust"><button class="yuv" data-is="${is}" aria-label="${ad}">${ik('kapat')}</button><div class="ilerle" role="progressbar" aria-label="İlerleme" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${i}"><b style="transform:scaleX(${n?i/n:0})"></b></div><span class="durum">${Math.min(i+1,n)}/${n}</span>${ek}</div>`;
const arac=(is,ikon,ad,ek='')=>`<button class="alet" data-is="${is}" ${ek}>${ik(ikon)}<span>${ad}</span></button>`;
const dolu=(l,b)=>`<div class="sonform" aria-label="${b}">${l.map(x=>`<u class="${x===1?'dogru':x===0?'yanlis':''}"></u>`).join('')}</div>`;
// alttan açılan panel
function tabaka(bas,ic){const d=$('#tabaka');d.innerHTML=`<header><h2>${bas}</h2><button class="yuv" data-is="kapat" aria-label="Kapat">${ik('kapat')}</button></header><div class="ic">${ic}</div>`;d.style.transform='';if(!d.open)d.showModal();d.querySelector('.ic').scrollTop=0}
const tabakaKapat=()=>{const d=$('#tabaka');if(d.open)d.close()};
// dokunulan sözcüğün yanında anlam
function sozAc(el,bas,x,k){
 const b=$('#soz');if(!b.showPopover){bildir(bas+': '+x);return}
 const kart=k&&KEL.some(a=>a.k===k);
 b.innerHTML=`<b lang="en" data-ham>${esc(bas)}</b><p${k?' data-ham':''}>${esc(x)}</p>${k?`<div><button data-is="ses" data-x="${esc(k)}">Dinle</button>${kart?(V.kelime[k]?'<span>Kartlarında var</span>':`<button data-is="kartekle" data-x="${esc(k)}">Kartlarıma ekle</button>`):''}</div>`:''}`;
 CEVIR(b);if(b.matches(':popover-open'))b.hidePopover();b.showPopover();
 const r=[...el.getClientRects()][0],g=b.offsetWidth,y=b.offsetHeight,ust=r.top-y-10,sol=Math.max(12,Math.min(innerWidth-g-12,r.left+r.width/2-g/2));
 const alt=ust<8;b.style.left=sol+'px';b.style.top=(alt?r.bottom+10:ust)+'px';b.style.transformOrigin=`${r.left+r.width/2-sol}px ${alt?'0':'100%'}`;
}
const temaDugme=()=>`<button class="dilb" data-is="tema">${ik(GECE?'gunes':'ay')}<span>${GECE?'Gündüz':'Gece'}</span></button>`;
const dilDugme=()=>`<button class="dilb" data-is="dil" data-ham lang="${DIL==='en'?'tr':'en'}">${DIL==='en'?'Türkçe':'English'}</button>`;
async function dilAc(x){dilYap(x);await aciklamaEn();ciz(false)}
async function aciklamaEn(){if(DIL!=='en'||P.aen||!SORU.length)return;const a=await al('aciklama-en.json').catch(()=>null);if(a){P.aen=1;for(const q of SORU)if(q.e||a[q.id])EN[q.aciklama]=q.e||a[q.id]}}
const git=h=>{if(location.hash==='#'+h)ciz();else location.hash=h};
function ciz(ust=true){
 hedefKur(V.ayar.hedef||70);
 const h=(location.hash.slice(1)||'bugun');
 const ana=h.startsWith('ders-')||h==="karne"||h==="dagilim"||h==="egilim"||h==='tekrar'||h==='gunluk'?'dersler':h==='coz'||h==='zayif'?'sorular':h==='kart'||h==='resimler'||h==='sorukelime'?'kelime':h.startsWith('sinav')||h.startsWith('rapor')?'deneme':h==='plan'?'durum':h==='planlar'?'bugun':h;
 document.body.dataset.odak=['coz','kart','sinav'].includes(h)&&yuklendi?h:'';if(ust)tabakaKapat();$('#soz').matches?.('[popover]')&&$('#soz').hidePopover?.();
 $('#menu').innerHTML='<b>YÖKDİL Fen</b>'+MENU.map(([i,a])=>`<a href="#${i}"${i===ana?' aria-current="page"':''} data-m="${i}"${ana==='deneme'&&i==='sorular'?' data-ust="1"':''}><span class="mik"><svg viewBox="0 0 24 24" aria-hidden="true">${IK[i]}</svg></span>${a}</a>`).join('');
 clearInterval(P.saat);
 $('#menu').insertAdjacentHTML('beforeend',`<div class="ustdg">${temaDugme()}${dilDugme()}</div>`);
 const f=h.startsWith('ders-')?()=>dersEkran(h.slice(5)):h.startsWith('rapor-')?()=>raporEkran(h.slice(6)):{bugun:bugunEkran,dersler:derslerEkran,karne:karneEkran,egilim:egilimEkran,dagilim:dagilimEkran,tekrar:tekrarEkran,zayif:zayifEkran,gunluk:gunlukEkran,resimler:resimEkran,sorukelime:soruKelEkran,kelime:kelimeEkran,kart:kartEkran,sorular:sorularEkran,coz:cozEkran,deneme:TAM?denemeEkran:sorularEkran,sinav:TAM?sinavEkran:sorularEkran,durum:durumEkran,plan:planEkran,planlar:planlarEkran}[h]||bugunEkran;
 const ak=document.activeElement,af=!ust&&E.contains(ak)&&ak.dataset.is?['is','h','i','k','x'].filter(k=>ak.dataset[k]!=null).map(k=>`[data-${k}="${CSS.escape(ak.dataset[k])}"]`).join(''):'',pk=!ust?E.querySelector('.parca')?.scrollTop:null;
 E.innerHTML=(['bugun','dersler','kelime','durum'].includes(h)?`<div class="ustdg">${temaDugme()}${dilDugme()}</div>`:'')+f();document.body.dataset.odak=E.querySelector('.dok')?h:'';
 const pr=E.querySelector('.parca');if(pr){if(pk!=null)pr.scrollTop=pk;else{const bo=pr.querySelector('.bosluk');if(bo)pr.scrollTop=Math.max(0,bo.offsetTop-pr.clientHeight/2)}}
 if(af)E.querySelector(af)?.focus({preventScroll:true});P.vur=null;
 E.querySelectorAll('table.uc').forEach(t=>{const b=[...t.rows[0].cells].map(c=>c.textContent);t.querySelectorAll('td').forEach(c=>{if(c.cellIndex)c.dataset.l=b[c.cellIndex]})});
 if(ust){scrollTo(0,0)}
 if(h==='sinav')saatKur();
}
const yok=()=>`<p class="bos">${hata?'Sorular yüklenemedi. Bağlantını kontrol edip sayfayı yeniden aç.':'Sorular yükleniyor.'}</p>`;
const optik=()=>`<div class="optik">${bolumDurum().map(b=>{const d=Math.round(b.tahmin);return `<div><span>${b.ad}<b>${d}<small> / ${b.hedef}</small></b></span><i aria-hidden="true">${Array.from({length:b.n},(_,i)=>`<u class="${i<d?'d':i<b.hedef?'h':''}"></u>`).join('')}</i></div>`}).join('')}</div>`;
// ---- bugün
const haftaSerit=t=>{const g=aktifGun(),p=(new Date(t+'T12:00').getDay()+6)%7;return `<ol class="hafta" aria-label="Bu hafta">${['Pt','Sa','Ça','Pe','Cu','Ct','Pz'].map((a,i)=>{const d=ekle(t,i-p);return `<li class="${g.has(d)?'d':''} ${d===t?'bu':''}"><u></u><span aria-label="${tr(d)}${g.has(d)?', çalıştın':''}">${a}</span></li>`}).join('')}</ol>`};
const gorevDugme=(g,t,yazi)=>`data-is="gorev" data-k="${g.k}" data-x="${g.x||''}" data-n="${g.n||0}" data-t="${t}" ${yazi||''}`;
function bugunEkran(){
 const t=bugun(),kalan=fark(t,SINAV_GUNU),p=planGunu(t),mev=olculen();
 const geri=PLAN.filter(x=>x.t<t).flatMap(x=>x.is.filter(g=>(g.k==='ders'||g.k==='deneme')&&!gorevDurum(g,x.t)));
 const tekil=[...new Map(geri.map(g=>[g.k+g.x,g])).values()],pt=tahminPuan(),sr=seri();
 let gv;
 if(kalan===0)gv='<section class="sira1"><h2>Bugün yeni bir şey çalışma</h2><p>Çeviriden başla, takıldığın soruyu geç, hiçbir soruyu boş bırakma. Başarılar.</p></section>';
 else if(kalan<0)gv='<section class="sira1"><h2>Sınav geçti</h2><p>Sorular ve kelimeler açık kalıyor. Bir sonraki sınav için kaldığın yerden sürdürebilirsin.</p></section>';
 else if(!PLAN.length)gv=baslaKart();
 else{
  const q=p||PLAN[0],d=q.is.map(g=>gorevDurum(g,q.t)),i=d.indexOf(false),n=d.filter((x,j)=>x&&q.is[j].k!=='yanlis').length,g=q.is[i],yarin=PLAN.find(x=>x.t>q.t);
  gv=(g?`<section class="sira1"><p class="kac">${n?`${n} görev bitti, sıradaki:`:'İlk görevin:'}</p><h2>${esc(GB(g)[0])}</h2><p>${esc(GB(g)[1])}, yaklaşık ${g.dk} dakika</p><button class="dg kalem" ${gorevDugme(g,q.t)}>Başla</button></section>`
   :`<section class="sira1"><h2>Bugünün görevleri bitti</h2><p>${yarin?`Yarın: ${yarin.is.filter(g=>g.k!=='yanlis').map(g=>esc(CV(GB(g)[0]))).join(', ')}.`:'Yarın sınav. Erken yat.'}</p><button class="dg kalem" data-is="coz" data-b="${zayif()}">Biraz daha: ${BOL[zayif()].ad}</button></section>`)
   +(zayifKural().length>1?`<p class="planalt"><a href="#zayif">Zayıf kuralların: ${zayifKural().length} kural tekrar bekliyor</a></p>`:'')+`<h2>Bugünün listesi</h2><ul class="gorev">${q.is.map(g=>gorevSatir(g,q.t)).join('')}</ul>`;
 }
 if(kalan>0&&V.ayar.hedef==null&&KAYIT.durum!=='okunuyor')gv=hedefKart()+(PLAN.length?gv:'');
 return `<header class="gunbas"><h1>${kalan>0?`Sınava ${kalan} gün`:kalan===0?'Bugün sınav var':'YÖKDİL Fen'}</h1>${sr>1?`<p>${sr} gündür ara vermedin</p>`:''}${haftaSerit(t)}</header>
 ${basvuruKart(t)}${gv}
 <section class="form"><h2>${mev<30?`${HEDEF} puan böyle görünüyor`:`Tahmini puanın ${pt}`}</h2><p>${mev<30?'80 soruluk optik formun. Dolu daireler başlangıç için varsayılan doğrular, koyu çerçeveler hedefin. Soru çözdükçe seninkine dönüşür.':`Dolu daireler beklenen doğruların, koyu çerçeveler ${HEDEF} için gerekenler.`}</p>${optik()}<button class="dg iki" data-is="hedefac">Hedefini değiştir</button></section>
 ${tekil.length&&kalan>0?`<h2>Geride kalanlar</h2><ul class="liste">${tekil.slice(0,6).map(g=>g.k==='ders'?`<li><a href="#ders-${g.x}"><h3>${esc(DERS[g.x].ad)}</h3><span class="durum">${DERS[g.x].dk} dk</span></a></li>`:`<li><a href="#deneme"><h3>${g.x} denemesi</h3><span class="durum">180 dk</span></a></li>`).join('')}</ul>`:''}
 ${PLAN.length&&kalan>0?`<p class="planalt"><span>Planın: ${planAd()}</span> <a href="#planlar">Planı değiştir</a></p>`:''}<p class="es">${esitYazi()}</p>`;
}
// ---- günün cümleleri ve metni
function gunlukBasla(n=5,mt=true){
 const t=bugun(),cy=V.ayar.cy||{},b=V.ayar.gc||0,q=Object.keys(cy).filter(i=>cy[i]&&cy[i]<=t&&GUN.c[i]).slice(0,2).map(Number);
 let ek=0;while(q.length<n){const i=(b+ek++)%GUN.c.length;if(!q.includes(i))q.push(i)}
 P.g={q:q.map(i=>({c:i})),i:0,ok:0,no:0,gc:b+ek,mt};if(mt)P.g.q.push({m:(V.ayar.gm||0)%GUN.m.length,s:0},{m:(V.ayar.gm||0)%GUN.m.length,s:1});
 gunlukHazir();git('gunluk');
}
const gunlukHazir=()=>{P.g.a={as:0,yan:{},hata:0,sec:null}};
function gunlukEkran(){
 if(!yuklendi)return yok();
 const G=P.g;if(!G)return `<div class="ust"><a class="duz" href="#dersler">Taktik</a><h1>Günün cümleleri ve metni</h1></div><p>Beş cümlede önce asıl fiili, sonra özneyi bulursun. Ardından kısa bir fen metni okuyup iki soru çözersin. Yaklaşık 10 dakika.</p><p>Uzun cümlede kimin ne yaptığını bulmak, çeviri ve okuma sorularının temelidir.</p><div class="sira"><button class="dg" data-is="gunluk" data-x="hep">Başla</button><button class="dg iki" data-is="gunluk" data-x="c">Yalnız cümleler</button></div>`;
 const x=G.q[G.i],a=G.a;
 if(!x)return `<div class="ust"><h1>${G.ok} doğru, ${G.no} yanlış</h1></div><p>${G.no?'Yanıldığın cümleler yarın yeniden gelecek.':'Hepsi doğru.'}</p><div class="sira"><a class="dg" href="#bugun">Bugünün görevlerine dön</a><button class="dg iki" data-is="gunluk" data-x="c">Beş cümle daha</button></div>`;
 const ust=ustBar('gunbit','Bitir',G.i,G.q.length),ileri='<button class="dg" data-is="gunileri">Sonraki</button>';
 if(x.c!=null){
  const c=GUN.c[x.c],b=a.as===2;
  return ust+`<h2 class="ktur">${b?'Cümlenin iskeleti':a.as?'Şimdi özneye dokun: bunu yapan ya da anlatılan ne?':'Cümlenin asıl fiiline dokun'}</h2><p class="cumle" lang="en" data-ham>${c.w.map(([w,k],i)=>{const f=a.as>0&&k===3,o=b&&(k===1||k===2);return `<button data-is="gsoz" data-i="${i}" ${b||f?'disabled':''} class="${f?'fiil':o?(k===2?'ozne cek':'ozne'):a.yan[i]?'yanlis':''}">${esc(w)}</button>`}).join(' ')}</p>
  ${b?`<p class="lej"><span class="ozne">Özne</span><span class="fiil">Fiil</span></p><p lang="tr" data-ham class="buyukce">${esc(c.tr)}</p>${c.n?`<p class="uyari" data-ham lang="tr">${esc(c.n)}</p>`:''}`:''}
  <div class="dok ${b?(a.hata?'no':'ok'):''}"><p>${b?(a.hata?'Yarın yeniden sorulacak':'Doğru'):a.msj||''}</p>${b?ileri:`<button class="dg iki" data-is="gsoz" data-i="-1">Göster</button>`}</div>`;
 }
 const m=GUN.m[x.m],q=m.q[x.s],b=a.sec!=null;
 return ust+`<h2 class="ktur">Günün metni</h2><div class="gmetin" lang="en" data-ham>${kelimeSar(m.t)}</div><h3 class="gsoru" lang="en" data-ham>${esc(q.s)}</h3><div class="dort tek">${q.o.map((o,i)=>`<button data-is="gsec" data-ham lang="en" data-i="${i}" ${b?'disabled':''} class="${b?(i===q.d?'dogru':i===a.sec?'yanlis':'sonuk'):''}">${esc(o)}</button>`).join('')}</div>${b?`<p class="uyari" lang="tr" data-ham>${esc(q.a)}</p>`:''}<div class="dok ${b?(a.sec===q.d?'ok':'no'):''}"><p>${b?(a.sec===q.d?'Doğru':'Yanlış'):'Bilmediğin kelimeye dokun'}</p>${b?ileri:''}</div>`;
}
function gsoz(i){
 const a=P.g.a,c=GUN.c[P.g.q[P.g.i].c],k=c.w[i]?.[1];a.msj='';
 if(i<0){a.hata++;a.as=2}
 else if(!a.as){if(k===3)a.as=1,a.yan={};else{a.yan[i]=1;a.hata++;a.msj=k?'Bu öznenin içinde. Fiili ara.':'Bu asıl fiil değil. Kim ne yapıyor?'}}
 else if(k===2||(k===1&&(c.w.findIndex(w=>w[1]===2)>i)))a.as=2;
 else{a.yan[i]=1;a.hata++;a.msj=k===1?'Yaklaştın. Bu kelime özneyi açıklıyor, asıl isim önünde.':'Bu özne değil. Fiile "kim, ne?" diye sor.'}
 if(a.hata>=3)a.as=2;
}
function gunileri(){
 const G=P.g,x=G.q[G.i],a=G.a,ok=x.c!=null?!a.hata:a.sec===GUN.m[x.m].q[x.s].d;ok?G.ok++:G.no++;
 if(x.c!=null&&(a.hata||V.ayar.cy?.[x.c]))degis('ayar',{cy:{[x.c]:a.hata?ekle(bugun(),1):0}});
 G.i++;gunlukHazir();
 if(!G.q[G.i]){degis('ayar',{gc:G.gc,...(G.mt?{gm:(V.ayar.gm||0)+1}:{})});if(G.mt)degis('gun',{[bugun()]:{gunluk:1}})}
 ciz();
}
// ---- 20 soruluk seviye testi: bölümlerin zayıflık sırası plana geçer
const SEV={kelime:3,gramer:4,cloze:3,cumle:2,ceviri:3,paragraf:1,alakasiz:1,okuma:3};
function seviyeBasla(){
 const ids=[];
 for(const b in SEV){const h=karistir(havuz(b,TAM?'cikmis':'benzer').filter(q=>!V.cevap[q.id])),l=['cloze','okuma'].includes(b)?(grupla(h).find(g=>g.length>=SEV[b])||h).slice(0,SEV[b]):h.slice(0,SEV[b]);ids.push(...l.map(q=>q.id))}
 cozBasla(ids,'Seviye testi',{sev:1});
}
function seviyeBitti(){
 const o=P.o,sira=[...bolumDurum()].sort((a,b)=>(b.hedef-b.tahmin)-(a.hedef-a.tahmin)).map(b=>b.id);
 degis('ayar',{sev:bugun(),sevs:[o.ok,o.n],sira});o.sevb=1;oturumYaz();planYenile();
}
function seviyeSonuc(o){
 const t=BOLUMLER.map(b=>{const l=o.ids.map((id,i)=>[S[id],o.r[i]]).filter(([q])=>q?.bolum===b.id);return {ad:b.ad,n:l.length,d:l.filter(x=>x[1]).length}}).filter(x=>x.n),sr=(V.ayar.sira||[]).slice(0,3).map(i=>CV(BOL[i].ad)).join(', ');
 return `<div class="ust"><h1>${`${o.n} soruda ${o.ok} doğru`}</h1></div>${dolu(o.r,`${o.n} soruda ${o.ok} doğru`)}<p>20 soru puanını kesin göstermez, nereden başlayacağını gösterir. Hedefe en uzak bölümlerin: <b data-ham>${esc(sr)}</b>. Takvimindeki ders dışı sorular önce bu bölümlerden gelecek.</p>
 <table><tbody>${t.map(x=>`<tr><td>${x.ad}</td><td>${x.d}/${x.n}</td></tr>`).join('')}</tbody></table><div class="sira" style="margin-top:20px">${V.ayar.bas?'<a class="dg" href="#bugun">Bugünün görevlerine dön</a>':'<a class="dg" href="#planlar">Planları gör</a>'}</div>`;
}
// ---- plan seçimi
const saat=x=>`${x.toLocaleString(DIL==='en'?'en-GB':'tr-TR',{maximumFractionDigits:2})} saat`;
function basvuruKart(t){
 if(V.ayar.basvuru||t>'2027-01-28')return '';
 const g=t>'2027-01-20';
 return `<aside class="basvuru"><div><b>${g?'Geç başvuru günü 28 Ocak':'Sınav başvurusu 12-20 Ocak'}</b><p>${g?'Normal başvuru bitti. Başvurmadıysan son şansın bu gün.':'Başvurmadan sınava giremezsin. Planından bağımsız, bu tarih değişmez.'}</p></div><div class="sira"><a class="dg iki" href="https://ais.osym.gov.tr" target="_blank" rel="noopener">ÖSYM sayfası</a><button class="dg iki" data-is="basvurdum">Başvurdum</button></div></aside>`;
}
// hedef puan: ilk açılışta sorulur, Bugün ve Durum ekranından değişir
const hedefSec=()=>`<div class="hsec"><button data-is="hd" data-x="-5" aria-label="Hedefi 5 puan azalt">−</button><p aria-live="polite"><b data-hd="p">${P.hd}</b><span data-hd="d">${dogruSay(P.hd)} doğru gerekir</span></p><button data-is="hd" data-x="5" aria-label="Hedefi 5 puan artır">+</button></div>`;
const hedefKart=()=>{P.hd??=HEDEF;return `<section class="sira1"><h2>Hedef puanın kaç?</h2><p>Bölüm hedeflerin buna göre hesaplanır. İstediğin zaman değiştirebilirsin.</p>${hedefSec()}<button class="dg kalem" data-is="hdkaydet">Hedefimi kaydet</button></section>`};
function baslaKart(){
 const a=V.ayar;
 if(!a.plan)return `<section class="sira1"><p class="kac">Takvim henüz başlamadı</p><h2>Çalışma planını seç</h2><p>${PLANLAR.length} seçenek var. Takvim, başladığın günden sınava kadar kalan güne göre kurulur.</p><div class="sira"><a class="dg kalem" href="#planlar">Planları gör</a>${V.ayar.sev?'':'<button class="dg cam" data-is="seviye">Önce seviye testi, 20 soru</button>'}</div></section>`;
 const o=planOzet(a.plan,bugun(),...bitenler());
 return `<section class="sira1"><p class="kac">Planın hazır, takvim henüz başlamadı</p><h2>${planAd()}</h2><p>${TAM?`Bugün başlarsan ${o.gun} gün, ${o.ders} ders, ${o.deneme} deneme.`:`Bugün başlarsan ${o.gun} gün, ${o.ders} ders.`}</p><div class="sira"><button class="dg kalem" data-is="planbasla">Bugün başla</button><a class="dg cam" href="#planlar">Planı değiştir</a>${V.ayar.sev?'':'<button class="dg cam" data-is="seviye">Önce seviye testi, 20 soru</button>'}</div></section>`;
}
function planlarEkran(){
 const a=V.ayar,sr=PLAN.length,sec=P.psec||a.plan||PLANLAR.find(p=>p.onerilen).id,b=bitenler(),t=bugun();
 if(fark(t,SINAV_GUNU)<1)return bugunEkran();
 return `<div class="ust"><a class="duz" href="#bugun">Bugün</a><h1>Çalışma planını seç</h1></div><p>${sr?'Planı değiştirirsen takvim bugünden yeniden kurulur. Biten derslerin, kelimelerin ve cevapların durur.':'Sayılar, bugün başlarsan ne sığacağını gösterir. Seçmek takvimi başlatmaz, başlangıç gününü sen belirlersin.'}</p>
 <div class="planlar" role="radiogroup" aria-label="Çalışma planları">${PLANLAR.map(p=>{const o=planOzet(p.id,t,...b);return `<button class="plan${sec===p.id?' sec':''}" role="radio" aria-checked="${sec===p.id}" data-is="plansec" data-x="${p.id}"><i aria-hidden="true"></i><div><h2>${p.ad}</h2>${p.onerilen||(sr&&a.plan===p.id)?`<em>${sr&&a.plan===p.id?'Şu anki planın':'Önerim'}</em>`:''}<p>${p.ne}</p><p class="soluk">${p.kim}</p><dl><div><dt>Hafta içi</dt><dd>${saat(o.ici)}</dd></div><div><dt>Hafta sonu</dt><dd>${saat(o.sonu)}</dd></div><div><dt>Yeni kelime</dt><dd>${o.kelime}</dd></div><div><dt>Soru</dt><dd>${o.soru}</dd></div>${TAM?`<div><dt>Deneme</dt><dd>${o.deneme}</dd></div>`:''}</dl>${o.cikan.length?`<p class="uyari">${`Kalan güne ${o.cikan.length} ders sığmıyor. En az soru getirenler takvimin dışında kalır, derslerden yine açılır.`}</p>`:''}</div></button>`}).join('')}</div>
 <p class="soluk">${TAM?'Saatler ortalamadır, deneme günleri ayrıca 3 saat ister.':'Saatler ortalamadır.'}</p>
 <div class="dok">${sr?`<button class="dg tam" data-is="planbasla" data-x="${sec}">${sec===a.plan?'Takvimi bugünden yeniden kur':'Bu plana geç'}</button>`:`<button class="dg iki" data-is="planbasla" data-x="${sec}">Bugün başla</button><button class="dg" data-is="plankaydet" data-x="${sec}">Seç, sonra başlarım</button>`}</div>`;
}
const GB=g=>({kelime:['Kelime çalış',g.n?`${g.n} yeni kelime ve bugünkü tekrarlar`:'Yalnız tekrarlar'],ders:[DERS[g.x]?.ad,'Taktik dersi ve mini test'],soru:[`${g.x==='zayif'?'En zayıf bölümün: '+BOL[zayif()].ad:BOL[g.x]?.ad} soruları`,`${g.n} soru, bugün ${bugunSoru(g.x==='zayif'?zayif():g.x)} çözüldü`],yanlis:['Yanlış defteri',yanlisBekleyen().length?`${yanlisBekleyen().length} soru tekrar bekliyor`:'Bugün bekleyen soru yok'],deneme:[`${g.x} denemesi`,'80 soru, süreli. Kesintisiz 3 saat ayır'],analiz:['Deneme analizi','Son denemenin yanlışlarına tek tek bak'],tekrar:['Taktik tekrarı','Bitirdiğin derslerden karışık 15 soru'],gunluk:['Günün cümleleri ve metni','5 cümlede özne ve fiil, kısa bir fen metni']}[g.k]);
function gorevSatir(g,t){const b=gorevDurum(g,t),[a,s]=GB(g);return `<li class="${b?'bitti':''}"><button data-is="tik" data-k="${g.k}" data-t="${t}" aria-pressed="${b}" aria-label="${esc(a)}: ${b?'bitti':'bitmedi'}"></button><button class="ac" ${gorevDugme(g,t)}><span><b>${esc(a)}</b><small>${esc(s)}</small></span><em>${g.dk} dk</em>${ik('ok')}</button></li>`}
const esitYazi=()=>({esit:'İlerlemen hesabına kaydedildi. Telefonda ve bilgisayarda aynı yerden devam edersin.',yaziyor:'Kaydediliyor.',okunuyor:'Kayıtlı ilerleme okunuyor.',bekliyor:'Bağlantı kurulamadı. Değişiklikler bu cihazda duruyor, bağlantı gelince hesabına yazılacak.',yerel:'İlerleme şimdilik yalnız bu cihazda. Bağlantı gelince hesabına yazılacak.'}[KAYIT.durum]);
// ---- dersler
function derslerEkran(){
 const n=DERSLER.filter(d=>V.ders[d.id]).length,gr=[...new Set(DERSLER.map(d=>d.bolum))],sid=siraDers(),sd=DERS[sid];
 return `<div class="ust"><h1>Taktik dersleri</h1></div><p>Her ders aynı düzende: cümlede ne görürsen ne yaparsın.</p>
 ${sd?`<section class="sira1"><p class="kac">${n}/${DERSLER.length} ders bitti, sıradaki:</p><h2>${esc(sd.ad)}</h2><p>${esc(sd.ozet)}</p><a class="dg kalem" href="#ders-${sd.id}">Dersi aç, ${sd.dk} dakika</a></section>`:''}
 <div class="yollar dort4"><a href="#karne"><b>Bütün taktikler</b><span>${ORN.GRA1?'Örnek sorusu ve tutma oranıyla':'Hangi taktik ne kadar güvenilir'}</span></a><a href="#dagilim"><b>Soru dağılımı</b><span>80 soru hangi bölümlerden</span></a><a href="#egilim"><b>Eğilimler</b><span>Yıllara göre ne sorulmuş</span></a><button data-is="tekrar"><b>Karışık tekrar</b><span>15 kısa soru</span></button></div><div class="yollar bir"><a href="#gunluk"><b>Günün cümleleri ve metni</b><span>5 cümlede özne ve fiil, kısa bir fen metni</span></a></div>
 ${gr.map(g=>`<h2>${esc(g)}</h2><ul class="liste">${DERSLER.filter(d=>d.bolum===g).map(d=>`<li class="ders${V.ders[d.id]?' bitti':''}"><a href="#ders-${d.id}"><u aria-hidden="true"></u><div><h3>${esc(d.ad)}</h3><p>${esc(d.ozet)}</p></div><span class="durum ${V.ders[d.id]?'ok':''}">${V.ders[d.id]?'Bitti':d.dk+' dk'}</span></a></li>`).join('')}</ul>`).join('')}`;
}
const blok=b=>b.t==='p'?`<p>${esc(b.x)}</p>`:b.t==='uyari'?`<p class="uyari">${esc(b.x)}</p>`:
 b.t==='adim'?`<h2>${esc(b.bas)}</h2><ol class="adim">${b.s.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:
 b.t==='tablo'?`<table class="${b.bas.length>2?'uc':''}"><thead><tr>${b.bas.map(x=>`<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${b.s.map(r=>`<tr>${r.map((x,i)=>`<td${i&&b.bas.length>2?` data-l="${esc(b.bas[i])}"`:''}>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`:
 b.t==='ornek'?`<h2>Çözümlü örnek</h2><div class="ornek"><p class="en">${esc(b.en)}</p>${b.siklar?`<ul>${b.siklar.map((x,i)=>`<li class="${i===b.d?'dogru':''}">${'ABCDE'[i]}) ${esc(x)}</li>`).join('')}</ul>`:''}<ol class="adim">${b.adim.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div>`:'';
function dersEkran(id){
 const d=DERS[id];if(!d)return derslerEkran();
 if(P.mini?.id!==id)P.mini={id,c:{},l:d.mini};
 const tk=TAK.filter(t=>t.ders===id);
 const sn=siraDers(id);
 return `<div class="okuma-cizgi" aria-hidden="true"></div><div class="ust"><a class="duz" href="#dersler">Bütün dersler</a><h1>${esc(d.ad)}</h1></div><p class="ozet">${esc(d.ozet)}</p>${d.blok.map(blok).join('')}
 ${tk.length?`<h2>Çıkmış sorularda ölçülen sonuç</h2>${tk.map(taktikKart).join('')}`:''}
 ${d.mini.length?`<h2>Mini test</h2>${miniTest()}`:''}
 <div class="sira" style="margin-top:20px">${V.ders[id]?(sn?`<a class="dg" href="#ders-${sn}">Sıradaki ders: ${esc(DERS[sn].ad)}</a>`:'<span class="durum ok">Bu ders bitti</span>'):`<button class="dg" data-is="dersbit" data-x="${id}">Dersi bitir</button>`}${gercekBol(d)?`<button class="dg iki" data-is="coz" data-b="${gercekBol(d)}">Gerçek sorularda dene</button>`:''}</div>`;
}
const gercekBol=d=>({'Kelime':'kelime','Dil bilgisi':'gramer','Bağlaç':'gramer','Çeviri':'ceviri','Boşluklu parça':'cloze','Cümle tamamlama':'cumle','Paragraf tamamlama':'paragraf','Anlamı bozan cümle':'alakasiz','Okuma':'okuma'}[d.bolum]);
const miniTest=()=>`<div id="mini">${P.mini.l.map((m,i)=>{const c=P.mini.c[i];return `<p style="margin-top:20px"><b>${esc(m.s)}</b></p><div class="dort">${m.o.map((o,j)=>`<button data-is="mini" data-i="${i}" data-j="${j}" ${c!=null?'disabled':''} class="${c!=null?(j===m.d?'dogru':j===c?'yanlis':''):''}">${esc(o)}</button>`).join('')}</div>${c!=null?`<p>${c===m.d?'Doğru. ':'Yanlış. '}${esc(m.n)}</p>`:''}`}).join('')}</div>`;
function tekrarEkran(){
 if(P.mini?.id!=='tekrar'){const b=DERSLER.filter(d=>V.ders[d.id]);P.mini={id:'tekrar',c:{},l:karistir((b.length>2?b:DERSLER.slice(0,6)).flatMap(d=>d.mini)).slice(0,15)}}
 const n=Object.keys(P.mini.c).length,d=Object.entries(P.mini.c).filter(([i,c])=>P.mini.l[i].d===c).length;
 return `<div class="ust"><a class="duz" href="#dersler">Bütün dersler</a><h1>Taktik tekrarı</h1></div><p>${n===P.mini.l.length?`Bitti: ${d}/${n} doğru.`:`Bitirdiğin derslerden karışık ${P.mini.l.length} soru.`}</p>${miniTest()}<div class="sira" style="margin-top:20px"><button class="dg" data-is="tekrar">Yeni karışık test</button></div>`;
}
const yuzde=(a,b)=>b?Math.round(a/b*100):0;
const ornekSoru=t=>{const o=ORN[t.id],q=o&&S[o.q];if(!q)return '';const uzun=q.bolum==='okuma';return `<details class="osoru"><summary>Örnek soruyu gör</summary><p class="soluk">${esc(q.sinav)} sınavı ${q.no}. soru</p>${uzun?'<p class="soluk">Okuma parçası uzun olduğu için burada yok.</p>':''}<p class="en" data-ham>${esc(o.k||q.kok)}</p><ul data-ham>${'ABCDE'.split('').map(h=>`<li class="${h===q.cevap?'dogru':o.el.includes(h)?'elendi':''}">${h}) ${esc(q.siklar[h])}</li>`).join('')}</ul><p><b>Taktik burada:</b> <span>${esc(o.n)}</span></p><p>${o.el?`Elenen: ${o.el.split('').join(', ')}. `:''}Cevap: ${q.cevap}</p></details>`};
const taktikKart=t=>`<div class="ornek"><h3>${esc(t.ad)}</h3><p style="margin-top:8px"><b>Görünce:</b> ${esc(t.isaret)}<br><b>Yap:</b> ${esc(t.yap)}</p>${ornekSoru(t)}<div class="cubuk tk" style="margin-bottom:8px"><span>Tuttu</span><div><b style="width:${yuzde(t.tutan,t.uygulanan)}%"></b><em style="left:${t.taban||20}%"></em></div><span>${t.tutan}/${t.uygulanan} (%${yuzde(t.tutan,t.uygulanan)})</span></div>${t.taban?`<p class="soluk">Bu bir eleme taktiği: “tuttu”, doğru cevabın elenmediği soru demek. Rastgele elesen yüzde ${t.taban} tutardı.${t.tahmin?` Kalan şıklardan tahminle seçersen doğru bilme oranın yaklaşık yüzde ${t.tahmin}.`:''}</p>`:''}${t.uygulanan<15?'<p class="soluk">Az soruda denendi, oran değişebilir.</p>':''}${t.not?`<p class="soluk">${esc(t.not)}</p>`:''}${acikId(t).length?`<button class="duz" data-is="taktikcoz" data-x="${esc(t.id)}">Bu taktiğin ${acikId(t).length} gerçek sorusunu çöz</button>`:''}</div>`;
const acikId=t=>(t.sorular||[]).filter(i=>S[i]&&!S[i].eksik&&!kilitli(S[i].sinav));
const YILLAR=['2021','2022','2023','2024','2025','2026'];
const yilTablo=(o,b)=>`<div class="kaydir"><table><tr><th>${b}</th>${YILLAR.map(y=>`<th>${y}</th>`).join('')}</tr>${Object.entries(o).map(([k,v])=>[k,v,YILLAR.reduce((a,y)=>a+(v[y]||0),0)]).sort((a,b)=>b[2]-a[2]).map(([k,v])=>`<tr><td>${esc(k[0].toLocaleUpperCase('tr')+k.slice(1))}</td>${YILLAR.map(y=>`<td>${v[y]||0}</td>`).join('')}</tr>`).join('')}</table></div>`;
// alt başlıklar: [konu, ad, soru numaraları, adet, sayım, dersler]. Sayılar araclar/konu/uret-konu.py çıktısı.
const DAG={
 gramer:['Sırası 12 sınavın hepsinde aynıydı. Yarısı bağlaç ve edat öbeği: önce onlara çalış.',[
  ['g-baglac','Bağlaç','12-16',5,'60 sorunun 30\'unda doğru cevap zıtlık (although, however, while), 14\'ünde neden ve sonuç (because, as), 7\'sinde koşul (if, unless).',['baglac-zit','baglac-sebep']],
  ['g-edat','Edat','9-11',3,'72 boşluğun 33\'ü dört edat: from 10, in 9, with 7, at 7. Ardından by 5, for 5.',['edat']],
  ['g-fiil','Zaman ve fiil biçimi','7-8',2,'24 sorunun 15\'inde iki çekimli fiil, 9\'unda to do, doing ya da done biçimi var.',['zaman-isaret','ing-to']],
  ['g-obek','Bağlaç gibi kullanılan öbek','17-18',2,'24 sorunun 8\'inde neden (due to, because of, thanks to), 5\'inde despite, 3\'ünde as well as doğru.',['baglac-yapi']],
  ['g-ikili','İkili bağlaç','19',1,'12 soruda so ... that, either ... or, not only ... but also üçer kez doğru.',['ikili']],
  ['g-ilgi','which, where, whose','20',1,'12 sorunun 6\'sında where, 2\'sinde which doğru.',['relative']]]],
 cloze:['İki parça, beşer boşluk. 12 sınavın hepsinde her türden iki soru çıktı.',[
  ['c-baglac','Bağlaç ve geçiş sözü','',2,'Dil bilgisindeki bağlaçların aynısı. Fark: önceki cümleyi de okuman gerekir.',['cloze']],
  ['c-edat','Edat','',2,'',['edat']],
  ['c-obek','Edat öbeği','',2,'such as, thanks to, according to gibi sözler.',['baglac-yapi']],
  ['c-fiil','Zaman ve fiil biçimi','',2,'',['zaman-isaret','ing-to']],
  ['c-kelime','Kelime','',2,'',['kelime-soru']]]],
 cumle:['132 sorunun sayımı. Adetler sınav başına ortalama.',[
  ['s-bagli','Boşluk sonda, doğru şık bağlaçla başlıyor','',5,'132 sorunun 57\'si. Şıkların başındaki but, because, however gibi sözleri karşılaştır.',['cumle-yapi']],
  ['s-duz','Boşluk sonda, doğru şık düz cümle','',4,'132 sorunun 44\'ü. Bağlaç çoğunlukla sorunun başında durur: although, when, if.',['cumle-anlam']],
  ['s-bas','Boşluk başta','',2,'132 sorunun 31\'i. 2026\'da arttı: iki sınavda 6 ve 5 soru.',['cumle-yapi']]]],
 ceviri:['144 İngilizce cümlenin en az 63\'ünde although, because, when gibi bir bağlaç, en az 29\'unda which, who, where var.',[
  ['t-en','İngilizceden Türkçeye','42-47',6,'',['ceviri-en-tr','ceviri-kalip']],
  ['t-tr','Türkçeden İngilizceye','48-53',6,'',['ceviri-tr-en']]]],
 okuma:['Beş parça, üçer soru. 180 sorunun sayımı, adetler sınav başına ortalama.',[
  ['o-ayrinti','Ayrıntı','',8,'180 sorunun 96\'sı. Cevap parçada yazılı, yerini bulmak yeter.',['okuma-bul']],
  ['o-ana','Ana fikir ve başlık','',2,'180 sorunun 23\'ü.',['okuma-ana']],
  ['o-dogru','Hangisi doğru?','',2,'180 sorunun 21\'i. Her şıkkı parçada ayrı ayrı ararsın.',['okuma-kelime']],
  ['o-cikarim','Çıkarım','',1,'180 sorunun 15\'i.',['okuma-ana']],
  ['o-amac','Yazarın amacı','',1,'180 sorunun 13\'ü.',['okuma-ana']],
  ['o-diger','Yanlış olan, yazarın tavrı, kelime anlamı','',1,'180 sorunun 12\'si.',['okuma-ana']]]]};
const konuId=k=>SORU.filter(q=>KON[q.id]===k&&!q.eksik&&!kilitli(q.sinav)).map(q=>q.id);
const dagAlt=([k,ad,no,n,not,ders])=>{const a=konuId(k).length;return `<li><div class="dsat"><b>${ad}</b><span>${no}</span><span>${n}</span><span></span></div>${not?`<p>${not}</p>`:''}<div class="dbag">${a?`<button class="duz" data-is="konucoz" data-x="${k}">${a} soru çöz</button>`:''}${ders.map(d=>`<a href="#ders-${d}">${esc(DERS[d].ad)}</a>`).join('')}</div></li>`};
function dagilimEkran(){
 const h=BOLUMLER.reduce((a,b)=>a+b.hedef,0),sat=(ad,b,n,x)=>`<b>${ad}</b><span>${b}</span><span>${n}</span><span>${x}</span>`;
 return `<div class="ust"><a class="duz" href="#dersler">Bütün dersler</a><h1>Soru dağılımı</h1></div><p>80 soru, 180 dakika. Her doğru 1,25 puan, yanlış puan götürmez. ${HEDEF} puan için ${h} doğru gerekir.</p><p>Okla işaretli bölüme dokununca alt başlıkları açılır.</p>
 <div class="dag"><div class="dsat dbas"><span>Bölüm</span><span>Sorular</span><span>Kaç soru</span><span>${HEDEF} için doğru</span></div>${BOLUMLER.map(b=>{const r=sat(b.ad,`${b.bas}-${b.son}`,b.son-b.bas+1,b.hedef),g=DAG[b.id];return g?`<details${b.id==='gramer'?' open':''}><summary class="dsat">${r}</summary><p>${g[0]}</p><ul>${g[1].map(dagAlt).join('')}</ul></details>`:`<div class="dsat">${r}</div>`}).join('')}<div class="dsat">${sat('Toplam','1-80',80,h)}</div></div>
 <p style="margin-top:20px">Son sütun bir öneri: en kolay kazanılan bölümlerden daha çok doğru bekler. Alt başlık sayıları 2021-2026 arasındaki 12 Fen sınavından. Yeni sınavda küçük farklar olabilir.</p><a class="dg iki" href="#ders-harita">Sınavın haritası dersini aç</a>`;
}
function egilimEkran(){
 if(!yuklendi)return yok();
 const H=['A','B','C','D','E'],BA={kelime:'Kelime',gramer:'Dil bilgisi',cloze:'Boşluklu parça',cumle_tamamlama:'Cümle tamamlama',ceviri_en_tr:'Çeviri, İngilizceden',ceviri_tr_en:'Çeviri, Türkçeden',paragraf_tamamlama:'Paragraf tamamlama',alakasiz:'Anlamı bozan cümle',okuma:'Okuma'};
 return `<div class="ust"><a class="duz" href="#dersler">Bütün dersler</a><h1>Sınav eğilimleri</h1></div>
 <p>2021-2026 arasındaki 12 Fen sınavının 960 sorusunun hepsi sayıldı. Her yıl iki sınavın toplamı.</p>
 <h2>Doğru cevap olan bağlaç türleri</h2><p>En çok zıtlık soruluyor, ardından neden ve sonuç geliyor. Bağlaç çalışmaya bu ikisinden başla.</p>${yilTablo(EGI.baglac,'Tür')}
 <h2>Cümle tamamlamada boşluğun yeri</h2><p>Boşluğun başta olduğu sorular 2026'da arttı. İki biçime de hazır ol.</p>${yilTablo(EGI.bosluk,'Yer')}
 <h2>Okuma soruları ne soruyor?</h2><p>Yarısından çoğu ayrıntı sorusu. Cevap parçada yazılı, yerini bulmak yeter.</p>${yilTablo(EGI.okuma,'Tür')}
 <h2>Boşluklu parçada ne soruluyor?</h2><p>Dağılım neredeyse sabit: her türden yılda dört soru.</p>${yilTablo(EGI.cloze,'Tür')}
 <h2>En sık geçen söz kalıpları</h2><p>Bunları tek kelime gibi ezberle. Yandaki sayı, 12 sınavda kaç kez geçtiği.</p><div class="kaydir"><table><tr><th>Kalıp</th><th>Türkçesi</th><th>Kez</th></tr>${EGI.kalip.map(([k,t,f])=>`<tr><td lang="en" data-ham><b>${esc(k)}</b></td><td data-ham lang="tr">${esc(t)}</td><td>${f}</td></tr>`).join('')}</table></div>
 <h2>Son üç yılda artan kelimeler</h2><p>Konular sınavdan sınava değişir. Bu liste, yeni sınavda da çıkacaklarını göstermez.</p><div class="kaydir"><table><tr><th>Kelime</th><th>2021-23</th><th>2024-26</th></tr>${EGI.artan.map(([k,t,a,b])=>`<tr><td data-ham><b lang="en">${esc(k)}</b><br>${esc(t)}</td><td>${a}</td><td>${b}</td></tr>`).join('')}</table></div>
 <h2>Doğru cevapların harfleri</h2><p>Yalnız hiçbir fikrin yoksa bak. Anlamı bozan cümlede A (I. cümle) ve dil bilgisinde E seyrek çıkıyor. Okumada harfin bir faydası yok.</p><div class="kaydir"><table><tr><th>Bölüm</th>${H.map(h=>`<th>${h}</th>`).join('')}</tr>${Object.entries(EGI.harf).map(([k,v])=>`<tr><td>${esc(BA[k]||k)}</td>${H.map(h=>`<td>${v[h]||0}</td>`).join('')}</tr>`).join('')}</table></div>`;
}
function karneEkran(){
 if(!yuklendi)return yok();
 const g=[...new Set(TAK.map(t=>t.bolum))];
 return `<div class="ust"><a class="duz" href="#dersler">Bütün dersler</a><h1>Bütün taktikler</h1></div>
 <p>${TAK.length} taktik. Her birinin altında ne görünce ne yapacağın${ORN.GRA1?', bir örnek soru':''} ve kaç soruda tuttuğu yazıyor.</p>
 <div class="tkbol">${g.map(b=>`<button class="dg iki" data-is="takbol" data-x="${b}">${esc(BOL[b]?.ad||b)}</button>`).join('')}</div>
 <p>Her taktik 2021-2026 arasındaki 12 Fen sınavında denendi. Kırmızı çizgi rastgele işaretlemenin ne kadar tuttuğunu gösterir. Çubuk çizgiye yakınsa o taktiğe tek başına güvenme.</p>
 ${OLCUM?.karne?`<p class="uyari">${esc(CV(OLCUM.karne).replace(/(hedef(?:in)?|target is) 70/,`$1 ${HEDEF}`))}</p>`:''}
 ${g.map(b=>`<h2 id="tk-${b}" tabindex="-1">${esc(BOL[b]?.ad||b)}</h2>${TAK.filter(t=>t.bolum===b).sort((x,y)=>(y.tutan/y.uygulanan-(y.taban||20)/100)-(x.tutan/x.uygulanan-(x.taban||20)/100)).map(taktikKart).join('')}`).join('')||'<p>Ölçümler henüz eklenmedi.</p>'}`;
}
// ---- kelime
function kelimeEkran(){
 if(!yuklendi)return yok();
 const b=kelBekleyen().length,o=Object.values(V.kelime),sag=o.filter(x=>x[0]>=4).length,yn=Math.min(Math.max(0,gunKel()-kelBugunYeni()),KEL.length-o.length),q=(P.ara||'').toLocaleLowerCase('tr');
 const l=q?KEL.filter(k=>k.k.toLowerCase().includes(q)||k.tr.toLocaleLowerCase('tr').includes(q)):KEL;
 return `<div class="ust"><h1>Kelime</h1></div><p>Çıkmış sınavlardan ${KEL.length} kelime, önem sırasıyla. Yeni kelimede önce anlamını tahmin edersin. Sonra aynı kelime her gelişinde başka bir etkinlikle sorulur, bildikçe seyrekleşir.</p>
 <section class="sira1"><p class="kac">Bugün</p><h2>${b?`${b} tekrar${yn?` ve ${yn} yeni kelime`:''}`:yn?`${yn} yeni kelime`:'Bugünün kelimeleri bitti'}</h2><div class="sira">${b||yn?`<button class="dg kalem" data-is="kart" data-n="${gunKel()}">Başla</button>${b&&yn?'<button class="dg cam" data-is="kart" data-n="0">Yalnız tekrarlar</button>':''}`:'<button class="dg kalem" data-is="kart" data-n="-10">10 kelime daha</button>'}</div></section>
 <a class="skl" href="#sorukelime"><b>Kelime sorusu kelimeleri</b><span>${soruKel().length} kelime, 12 sınavın ilk altı sorusundan</span></a>
 <h2>Etkinlikler</h2><p>Öğrendiğin kelimelerle kısa turlar. Yanıldığın kelime yarınki tekrara eklenir.</p>
 <div class="etkin">${ETKIN.filter(e=>e[0]!=='bosluk'||KEL.some(k=>k.o)).map(([m,ad,ne])=>`<button data-is="etkin" data-x="${m}"><b>${ad}</b><span>${ne}</span></button>`).join('')}<a href="#resimler"><b>Resimli kartlar</b><span>Resimler ve bağlaç şemaları</span></a></div>
 <div class="yigin" role="img" aria-label="${KEL.length} kelimenin ${o.length} tanesi görüldü, ${sag} tanesi sağlam"><b style="width:${sag/KEL.length*100}%"></b><i style="width:${(o.length-sag)/KEL.length*100}%"></i></div>
 <p class="aciklama"><span class="s1">${sag} sağlam</span><span class="s2">${o.length-sag} öğreniliyor</span><span class="s3">${KEL.length-o.length} sırada</span></p>
 <div class="baslik2"><h2>Kelime listesi</h2><button class="dg iki" data-is="gizle" aria-pressed="${!P.acik}">${P.acik?'Anlamları gizle':'Anlamları göster'}</button></div><p>Önce anlamı kendin söyle, sonra satıra dokunup bak.</p><label class="soluk" for="ara">İngilizce ya da Türkçe ara</label><input class="ara" id="ara" type="search" autocomplete="off" value="${esc(P.ara||'')}"><div id="kl">${kelListe(l)}</div>`;
}
const kelListe=(l,sk)=>`<table${sk?' class="skt"':''}><thead><tr><th>Kelime</th><th>Anlamı</th>${sk?'<th>Şıkta</th><th>Cevap</th>':'<th>Geçiş</th>'}</tr></thead><tbody>${l.slice(0,P.kn||60).map(k=>`<tr><td class="en">${esc(k.k)}</td><td data-ham lang="tr">${P.acik||P.ara?esc(k.tr):`<button class="gor" data-is="gor" data-x="${esc(k.k)}" aria-label="${esc(k.k)}: ${DIL==='en'?'show the meaning':'anlamını göster'}">${DIL==='en'?'Show':'Göster'}</button>`}</td>${sk?`<td>${k.s[0]}</td><td>${k.s[1]||''}</td>`:`<td>${k.f}</td>`}</tr>`).join('')}</tbody></table>${l.length>(P.kn||60)?'<button class="dg iki" data-is="dahak">Daha fazla göster</button>':l.length?'':'<p>Eşleşen kelime yok.</p>'}`;
// 1-6. soruların şıklarında çıkan kelimeler. s: [kaç soruda şıkta, kaç kez doğru cevap]
const soruKel=()=>KEL.filter(k=>k.s).sort((a,b)=>b.s[0]-a.s[0]||b.s[1]-a.s[1]||b.f-a.f);
function soruKelEkran(){
 if(!yuklendi)return yok();
 const L=soruKel(),l=P.skc?L.filter(k=>k.s[1]):L,g=L.filter(k=>V.kelime[k.k]).length,bk=L.filter(k=>V.kelime[k.k]?.[1]<=bugun()).length,yn=Math.min(10,L.length-g);
 return `<div class="ust"><a class="duz" href="#kelime">Kelime</a><h1>Kelime sorusu kelimeleri</h1></div><p>12 sınavda 1-6. soruların şıklarında çıkan bütün kelimeler. Çok azı tekrar ediyor, bu yüzden ezberlemek yerine tanıyacak kadar öğren.</p>
 <section class="sira1"><p class="kac">${L.length} kelimeden ${g} tanesini gördün</p><h2>${bk?`${bk} tekrar${yn?` ve ${yn} yeni kelime`:''}`:yn?`${yn} yeni kelime`:'Bugünlük bu liste bitti'}</h2><div class="sira">${bk||yn?'<button class="dg kalem" data-is="skart">Bu listeden çalış</button>':'<a class="dg kalem" href="#kelime">Kelime bölümüne dön</a>'}</div></section>
 <div class="baslik2"><h2>Liste</h2><button class="dg iki" data-is="gizle" aria-pressed="${!P.acik}">${P.acik?'Anlamları gizle':'Anlamları göster'}</button></div><p>Şıkta: kaç soruda seçenek oldu. Cevap: kaç kez doğru cevaptı.</p>
 <div class="secici iki2"><button data-is="sksec" data-x="" aria-pressed="${!P.skc}">Hepsi</button><button data-is="sksec" data-x="1" aria-pressed="${!!P.skc}">Yalnız cevap olanlar</button></div><div id="kl">${kelListe(l,1)}</div>`;
}
const ARA_GUN=[1,1,3,7,14,30];
// etkinlik türleri: tahmin (yeni kelime), esle, tr, ters, bosluk, dinle, yaz, cift
const ETKIN=[['resim','Resimden bul','Resme bak, İngilizcesini seç'],['bosluk','Cümlede bul','Eksik kelimeyi cümleye yerleştir'],['ters','Tersinden','Türkçesini gör, İngilizcesini bul'],['esle','Eşleştir','Beş kelimeyi anlamıyla eşle'],['dinle','Dinle ve bul','Yalnız sesi duy, anlamını seç'],['yaz','Yaz','İngilizcesini aklından yaz'],['cift','Kelime çiftleri','Birlikte gezen kelimeler ve edatlar']];
const kelBul=w=>KEL.find(a=>a.k===w);
const anlamlar=t=>t.replace(/\([^)]*\)/g,'').split(/[;,]/).map(x=>x.trim()).filter(Boolean);
const ortakAnlam=(a,b)=>{const x=anlamlar(b.tr);return anlamlar(a.tr).some(y=>x.includes(y))||a.k.startsWith(b.k)||b.k.startsWith(a.k)};
const bosBirak=k=>{const v=k.o?vurgula(k.o,k.k):'';return v.includes('<b>')?v.replace(/<b>.*?<\/b>/,'<b>____</b>'):''};
// bildikçe zorlaşır: tanıma, tersinden hatırlama, cümlede kullanma, duyma, yazma
const kutuMod=(k,n)=>n<=1?'tr':n===2?'ters':n===3?(bosBirak(k)?'bosluk':'ters'):n===4?'dinle':bosBirak(k)?'bosluk':'ters';
function kartBasla(n,L){
 const t=bugun(),r=karistir(L?kelBekleyen().filter(k=>k.s):kelBekleyen()).slice(0,80).map(k=>({k:k.k,m:kutuMod(k,V.kelime[k.k][0])})),y=(L||KEL).filter(k=>!V.kelime[k.k]).slice(0,n<0?-n:Math.max(0,n-kelBugunYeni())||n);
 const q=[...r];
 // yeni kelime üç kez karşısına çıkar: tahmin, eşleştirme, hatırlama
 for(let i=0;i<y.length;i+=5){const g=y.slice(i,i+5);q.push(...g.map(k=>({k:k.k,m:'tahmin'})));if(g.length>2)q.push({m:'esle',ks:g.map(k=>k.k)});q.push(...karistir(g).map((k,j)=>({k:k.k,m:GOR.k[k.k]&&(j%2||!bosBirak(k))?'resim':bosBirak(k)?'bosluk':'ters',yeni:1})))}
 if(!q.length){bildir('Bugünlük tekrar kalmadı.');return}
 kartAc(q,L?{liste:1}:{});
}
function kartAc(q,ek={}){P.kart={q,i:0,ok:0,no:0,yan:[],...ek};kartHazir();git('kart');kartSes()}
function etkinBasla(m){
 if(m==='cift')return kartAc(karistir(IPU.cift).slice(0,12).map(p=>({m,p})),{serbest:m});
 const uy=k=>m==='resim'?!!GOR.k[k.k]:m!=='bosluk'&&m!=='yaz'||(m==='bosluk'?!!bosBirak(k):/^[a-z]{3,10}$/.test(k.k));
 let h=karistir(KEL.filter(k=>V.kelime[k.k]&&uy(k))).sort((a,b)=>V.kelime[a.k][0]-V.kelime[b.k][0]).slice(0,25);
 if(h.length<10)h=[...h,...KEL.filter(k=>!V.kelime[k.k]&&uy(k)).slice(0,20-h.length)];
 h=karistir(h);
 kartAc(m==='esle'?[0,5,10,15].map(i=>({m,ks:h.slice(i,i+5).map(k=>k.k)})).filter(x=>x.ks.length===5).slice(0,4):h.slice(0,10).map(k=>({k:k.k,m})),{serbest:m});
}
// aynı yerde o da doğru olabileceği için birlikte sorulmayanlar
const CIFT_ES={conduct:['carry out'],'carry out':['conduct'],make:['take'],gain:['have'],gather:['have','gain'],achieve:['meet'],generate:['gain','take','have'],pose:['have','cause'],have:['cause','gain'],reduce:['take','pose','cause','have'],cause:['have'],solve:['pose','cause','have'],with:['to'],about:['with','for'],in:['of'],into:['to'],to:['with'],for:['to']};
const kartSes=()=>{const x=P.kart?.q[P.kart.i];if(x?.m==='dinle'&&x.c==null)seslendir(x.k)};
function kartHazir(){
 const K=P.kart,x=K.q[K.i];if(!x)return;x.c=null;
 if(x.m==='esle'){x.sol=karistir(x.ks);x.sag=karistir(x.ks);x.bul={};x.sec=null;x.hata=null;return}
 if(x.m==='yaz')return;
 if(x.m==='cift'){
  const [,d,,tur]=x.p,HEPSI=[...new Set(IPU.cift.filter(c=>c[3]===tur).map(c=>c[1]))].filter(a=>a!==d&&!(CIFT_ES[d]||[]).includes(a));
  x.o=karistir([d,...karistir(HEPSI).slice(0,3)]);x.d=x.o.indexOf(d);return}
 const k=kelBul(x.k),en=['ters','bosluk','resim'].includes(x.m),es=[];
 for(const a of karistir(KEL.filter(a=>a.t===k.t)))if(es.length<3&&!(x.m==='resim'&&resimOrtak(a.k,k.k))&&![k,...es].some(b=>ortakAnlam(a,b)))es.push(a);
 const l=karistir([k,...es]);x.d=l.indexOf(k);x.o=l.map(a=>en?a.k:a.tr);
}
function esleSec(yan,w){
 const x=P.kart.q[P.kart.i];if(x.bul[w])return;x.hata=null;
 if(!x.sec||x.sec[0]===yan){x.sec=[yan,w]}
 else{if(x.sec[1]===w){x.bul[w]=1;x.sec=null}else{x.hata=yan==='sol'?[w,x.sec[1]]:[x.sec[1],w];x.sec=null}}
 ciz(false);
}
// cevaptan sonra kelimenin tamamı: anlam, cümle, ipucu, aile, kendi notun
function kelAcik(k){
 const aile=IPU.aile.find(a=>a.includes(k.k)),nt=V.kelime[k.k]?.[4];
 return `${resim(k.k)}<span class="tr" lang="tr" data-ham>${esc(k.tr)}</span>${k.o?`<p class="en" lang="en">${vurgula(k.o,k.k)}</p>`:''}</div>
 <div class="kbil">${nt?`<p><b>Kendi ipucun</b><span data-ham>${esc(nt)}</span></p>`:''}${IPU.ip[k.k]?`<p><b>Akılda tut</b><span lang="tr" data-ham>${esc(IPU.ip[k.k])}</span></p>`:''}${aile?`<p><b>Ailesi</b><span data-ham>${aile.filter(w=>w!==k.k).map(w=>`${esc(w)} (${esc(anlamlar(kelBul(w).tr)[0]||'')})`).join(', ')}</span></p>`:''}<button class="dg iki" data-is="notyaz" data-x="${esc(k.k)}">${nt?'Kendi ipucunu değiştir':'Kendi ipucunu yaz'}</button>`;
}
const cizim=v=>v[0]==='@'?`<svg viewBox="0 0 96 64" class="se">${GOR.se[v.slice(1)]}</svg>`:v.split(' ').map(i=>i==='>'?'<i>›</i>':`<svg viewBox="0 0 32 32">${GOR.ik[i]}</svg>`).join('');
const resim=w=>Object.hasOwn(GOR.k,w)?`<span class="rsm" aria-hidden="true">${cizim(GOR.k[w])}</span>`:'';
const resimOrtak=(a,b)=>{const x=GOR.k[a]?.split(' '),y=GOR.k[b]?.split(' ');return !!x&&!!y&&x.some(i=>i!=='>'&&y.includes(i))};
const SEMA=[['neden','Neden, arkasından sonuç'],['sonuc','Sonuç'],['engelas','Engele rağmen'],['donus','Anlam ters yöne döner'],['ikiyan','İki yan karşılaştırılır'],['ekle','Aynı yönde bilgi eklenir'],['ornek','Bütünden bir örnek'],['kosul','Koşula bağlı'],['yerine','Biri gider, öteki gelir'],['esik','Amaca doğru'],['beri','Geçmiş bir andan bugüne'],['once','Daha önce'],['sinir','Bir ana kadar'],['artar','Artar, gelişir'],['azalir','Azalır'],['degisir','Başka şeye dönüşür'],['engel','Önüne geçer'],['farkli','Birbirinden farklı'],['ayni','Benzer ya da eşit'],['bagli','Birbirine bağlı'],['azvar','Az ya da eksik'],['cokvar','Çok sayıda'],['tam','Bütünü'],['birles','Birleşir'],['ayril','Ayrılır'],['yayil','Yayılır'],['topla','Bir yerde toplanır'],['belir','Ortaya çıkar'],['duz','Değişmeden sürer'],['dalgali','Değişken, düzensiz']];
function resimEkran(){
 if(!yuklendi)return yok();
 const l=KEL.filter(k=>GOR.k[k.k]&&GOR.k[k.k][0]!=='@'),n=P.rn||48;
 return `<div class="ust"><a class="duz" href="#kelime">Kelime</a><h1>Resimli kartlar</h1></div><p>Resme bak, kelimeyi sesli söyle, sonra karta dokunup Türkçesini gör.</p>
 <h2>Bağlaç ve ilişki şemaları</h2><p>Aynı şemadaki kelimeler aynı işi yapar. Şemayı öğrenirsen hepsini birlikte hatırlarsın.</p>
 <div class="semalar">${SEMA.map(([v,ad])=>`<section><span class="rsm" aria-hidden="true">${cizim('@'+v)}</span><h3>${ad}</h3><p class="en" lang="en" data-ham>${KEL.filter(k=>GOR.k[k.k]==='@'+v).map(k=>`<button data-is="kcevir" data-x="${esc(k.k)}">${esc(k.k)}</button>`).join('')}</p></section>`).join('')}</div>
 <h2>Kelimeler</h2><div class="rkart">${l.slice(0,n).map(k=>`<button data-is="kcevir" data-ham data-x="${esc(k.k)}">${resim(k.k)}<b lang="en">${esc(k.k)}</b></button>`).join('')}</div>${l.length>n?'<button class="dg iki" data-is="dahar">Daha fazla göster</button>':''}<p class="soluk">Renkli çizimler: Fluent Emoji, Microsoft, MIT lisansı. Şemalar bu uygulama için çizildi.</p>`;
}
const SORU_AD={resim:'Bu resim hangi kelime?',tahmin:'Yeni kelime. Sence ne demek?',tr:'Anlamı hangisi?',ters:'İngilizcesi hangisi?',bosluk:'Boşluğa hangisi gelir?',dinle:'Dinle, anlamını seç',yaz:'İngilizcesini yaz',cift:'Boşluğa hangisi gelir?'};
function kartEkran(){
 const K=P.kart;if(!K||!yuklendi)return kelimeEkran();
 const x=K.q[K.i],son=K.serbest?`<a class="dg" href="#kelime">Kelime bölümüne dön</a><button class="dg iki" data-is="etkin" data-x="${K.serbest}">Bir tur daha</button>`:K.liste?'<a class="dg" href="#sorukelime">Listeye dön</a><button class="dg iki" data-is="skart">Listeden devam et</button>':'<a class="dg" href="#bugun">Bugünün görevlerine dön</a><button class="dg iki" data-is="kart" data-n="-10">10 kelime daha</button>';
 if(!x)return `<div class="ust"><h1>${K.ok+K.no?`${K.ok} doğru, ${K.no} yanlış`:K.serbest?'Tur bitti':'Kelimeler bitti'}</h1></div>${K.yan.length?`<p>Bunlar yarın yeniden gelecek. Anlamını söylemeyi dene, sonra bak:</p><table><tbody>${[...new Set(K.yan)].map(w=>`<tr><td class="en">${esc(w)}</td><td data-ham lang="tr"><button class="gor" data-is="gor" data-x="${esc(w)}">${DIL==='en'?'Show':'Göster'}</button></td></tr>`).join('')}</tbody></table>`:K.serbest?'':'<p>Bildiğin kelimeler giderek seyrekleşerek geri gelecek.</p>'}<div class="sira" style="margin-top:20px">${son}</div>`;
 const ust=ustBar('kartbit','Bitir',K.i,K.q.length),ileri='<button class="dg" data-is="kartileri">Sonraki</button>';
 if(x.m==='esle'){
  const b=Object.keys(x.bul).length===x.ks.length,sut=(yan,l)=>`<div>${l.map(w=>`<button data-is="esle${yan}" data-ham data-x="${esc(w)}" lang="${yan==='sol'?'en':'tr'}" aria-pressed="${x.sec?.[0]===yan&&x.sec[1]===w}" ${x.bul[w]?'disabled':''} class="${x.bul[w]?'dogru':x.hata?.[yan==='sol'?0:1]===w?'yanlis':''}">${esc(yan==='sol'?w:kelBul(w).tr)}</button>`).join('')}</div>`;
  return ust+`<h2 class="ktur">Eşleştir</h2><p>Bir kelimeye, sonra anlamına dokun.</p><div class="esle">${sut('sol',x.sol)}${sut('sag',x.sag)}</div><div class="dok ${b?'ok':''}"><p>${b?'Hepsi eşleşti':x.hata?'Olmadı, yeniden dene':''}</p>${b?ileri:''}</div>`;
 }
 const bit=x.c!=null,ok=bit&&x.dogru,k=x.p?null:kelBul(x.k),sesb=k?`<button data-is="ses" data-x="${esc(k.k)}">${ik('ses')}Dinle</button>`:'';
 const kelm=k?`<strong lang="en" data-ham>${esc(k.k)}</strong>`:'',an=k?`<span class="tr" lang="tr" data-ham>${esc(k.tr)}</span>`:'';
 const yuz=x.m==='cift'?`<strong class="cum" lang="en" data-ham>${esc(bit?x.p[0].replace('----',x.p[1]):x.p[0].replace('----','____').replace(/ \(.*\)/,''))}</strong><span class="tr" lang="tr" data-ham>${esc(x.p[2])}</span>`:
  bit?kelm+sesb+kelAcik(k):
  x.m==='tahmin'?kelm+(k.o?`<p class="en" lang="en">${vurgula(k.o,k.k)}</p>`:'')+sesb:
  x.m==='resim'?resim(x.k):x.m==='tr'?kelm+sesb:x.m==='ters'?an:x.m==='bosluk'?`<p class="en buyuk" lang="en">${bosBirak(k)||'____'}</p>${an}`:
  x.m==='dinle'?`<button class="koca" data-is="ses" data-x="${esc(k.k)}">${ik('ses')}Yeniden dinle</button>`:
  `${an}<p class="harf" data-ham>${esc(k.k[0])}${' _'.repeat(k.k.length-1)}</p>`;
 const sik=x.m==='yaz'?(bit?(ok&&x.c===k.k?'':`<p class="yazdin">${ok?'Çok yakın. Yazdığın:':'Yazdığın:'} <b data-ham>${esc(x.c||'-')}</b></p>`):`<form id="yazf" class="yazf"><label for="yazi" class="soluk">${esc(CV('İngilizcesini yaz'))}</label><input class="ara" id="yazi" lang="en" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="done"><button class="dg">Kontrol et</button></form>`):
  `<div class="dort">${x.o.map((o,i)=>`<button data-is="kartsec" data-ham data-i="${i}" ${bit?'disabled':''} class="${bit?(i===x.d?'dogru':i===x.c?'yanlis':'sonuk'):''}">${esc(o)}</button>`).join('')}</div>`;
 return ust+`<h2 class="ktur">${SORU_AD[x.m]}</h2><div class="kart ${bit?'acik':''}">${yuz}</div>${sik}<div class="dok ${bit&&x.m!=='tahmin'?(ok?'ok':'no'):''}">${bit?`<p>${x.m==='tahmin'?(ok?'İyi tahmin':'Şimdi öğrendin, birazdan soracağım'):ok?'Doğru':K.serbest?(x.p?`Doğrusu: ${esc(x.p[1])}`:'Yarınki tekrara eklendi'):'Birkaç kart sonra yeniden soracağım'}</p>${ileri}`:x.m==='dinle'?'<button class="dg iki tam" data-is="dinleme">Şu an dinleyemem</button>':`<button class="dg iki tam" data-is="kartsec" data-i="-1">Bilmiyorum</button>`}</div>`;
}
const vurgula=(c,k)=>{const m=esc(c),w=esc(k).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),g=w.length>4?w.replace(/(e|y)$/,''):w;return m.replace(new RegExp(`\\b(${g}[a-z]*)`,'i'),'<b>$1</b>')};
// bir harf eksik, fazla ya da yer değiştirmişse yazım doğru sayılır
const yakin=(a,b)=>{if(a===b)return true;if(b.length<5||Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;const x=a.slice(i),y=b.slice(i);return x.slice(1)===y.slice(1)||x===y.slice(1)||x.slice(1)===y||(x.length>1&&x[1]===y[0]&&x[0]===y[1]&&x.slice(2)===y.slice(2))};
function kartSec(i){
 const K=P.kart,x=K.q[K.i];if(!x||x.c!=null)return;
 if(x.m==='yaz'){x.c=i===-1?'':String(i).trim().toLowerCase();x.dogru=!!x.c&&yakin(x.c,x.k)}else{x.c=i;x.dogru=i===x.d}
 const ok=x.dogru;if(x.m==='tahmin')return;              // tahminde yanılmak sayılmaz
 if(ok)K.ok++;else K.no++;if(x.p)return;
 const t=bugun(),e=V.kelime[x.k],yaz=(kutu,gun)=>degis('kelime',{[x.k]:[kutu,gun,Date.now(),e?.[3]||t,...(e?.[4]?[e[4]]:[])]});
 if(K.serbest){if(!ok&&e){K.yan.push(x.k);yaz(Math.max(0,Math.min(e[0],2)-1),ekle(t,1))}return}
 if(ok){const kutu=x.tekrar?1:Math.min(5,(e?.[0]||0)+1);yaz(kutu,ekle(t,ARA_GUN[kutu]))}
 else{K.yan.push(x.k);yaz(0,ekle(t,1));K.q.splice(Math.min(K.q.length,K.i+4),0,{k:x.k,m:'tr',tekrar:1})}
}
// ---- sorular
const oturumYaz=()=>{try{localStorage.setItem('yd-oturum',JSON.stringify(P.o))}catch{}};
const TURLER=[['cikmis','Çıkmış','Gerçek sınav soruları. Deneme olarak ayrılan sınavların soruları, o denemeyi bitirince buraya eklenir.'],['benzer','Benzer','Çıkmış sorularla aynı yapıda ve aynı çözüm mantığıyla yazılmış yeni sorular. ÖSYM sorusu değiller, cümleleri daha kısa.'],['karisik','Karışık','Bir çıkmış, bir benzer soru sırayla gelir.']];
// zayıf kurallar: kuralın son altı sorusundan en az ikisi yanlışsa listeye girer, toparlanınca çıkar
const kuralDurum=()=>{const m={};for(const id in V.cevap){const k=NOT[id]?.[0];if(k&&KURALLAR[k]&&S[id]&&!kilitli(S[id].sinav))(m[k]??=[]).push(V.cevap[id])}
 return Object.entries(m).map(([k,l])=>{const son=l.filter(c=>c[1]||!['k','d'].includes(c[9])).sort((a,b)=>b[2]-a[2]).slice(0,6).map(c=>c[1]?1:0);return {k,son:son.reverse(),y:son.filter(x=>!x).length,z:Math.max(...l.map(c=>c[2]))}})};
const zayifKural=()=>kuralDurum().filter(x=>x.y>1).sort((a,b)=>b.y/(b.son.length+2)-a.y/(a.son.length+2)||b.z-a.z);
// önce hiç çözülmemiş, sonra yanlış kalan, en son eskiden doğru çözülen sorular
const kuralSoru=(k,n)=>{const p=q=>{const c=V.cevap[q.id];return !c?0:c[1]?2:1};
 return karistir(SORU.filter(q=>NOT[q.id]?.[0]===k&&!q.eksik&&!kilitli(q.sinav))).sort((a,b)=>p(a)-p(b)||(p(a)===2?V.cevap[a.id][2]-V.cevap[b.id][2]:0)).slice(0,n).map(q=>q.id)};
function zayifEkran(){
 if(!yuklendi)return yok();
 const l=zayifKural(),ust='<div class="ust"><a class="duz" href="#sorular">Sorular</a><h1>Zayıf kuralların</h1></div>';
 if(!l.length)return ust+'<p>Şu an listede kural yok. Bir kuralla çözülen son altı sorudan en az ikisini yanlış yaparsan kural burada görünür.</p><div class="sira"><a class="dg" href="#sorular">Soru çöz</a></div>';
 return ust+`<p>Son altı sorusundan en az ikisini yanlış yaptığın kurallar, en zayıfı üstte. Toparlanan kural listeden çıkar. Kelime ya da dikkat yüzünden yanlış dediğin sorular sayılmaz.</p><div class="sira"><button class="dg" data-is="kural" data-x="">Hepsinden karışık çöz</button></div>
 ${l.slice(0,10).map(x=>{const k=KURALLAR[x.k],d=DERS[k[2]];return `<section class="zk"><h2>${esc(d?.ad||'Kural')}</h2><p>${esc(k[0])}</p>${dolu(x.son,`${x.son.length} soruda ${x.son.length-x.y} doğru`)}<div class="sira"><button class="dg iki" data-is="kural" data-x="${x.k}">${kuralSoru(x.k,5).length} soru çöz</button>${d?`<a href="#ders-${d.id}">Dersi aç</a>`:''}</div></section>`}).join('')}`;
}
function sorularEkran(){
 if(!yuklendi)return yok();
 const y=yanlisBekleyen().length,zy=zayif(),zk=zayifKural().length,sdn=DENEMELER.find(d=>d[1]&&!denemeBitti(d[0]));
 return `<div class="ust"><h1>Sorular</h1></div>
 ${TAM?`<div class="secici" role="group" aria-label="Hangi sorular gelsin?">${TURLER.map(([k,ad])=>`<button data-is="tur" data-x="${k}" aria-pressed="${tur()===k}"><b>${ad}</b><span>${havuz('',k).length} soru</span></button>`).join('')}</div>`:''}
 <p>${TAM?TURLER.find(t=>t[0]===tur())[2]:'Çıkmış sorularla aynı yapıda ve aynı çözüm mantığıyla yazılmış özgün sorular. ÖSYM sorusu değiller, cümleleri daha kısa.'}</p>
 <section class="sira1"><p class="kac">Hedefe en uzak bölümün</p><h2>${BOL[zy].ad}</h2><div class="sira"><button class="dg kalem" data-is="coz" data-b="${zy}">${Math.min(20,havuz(zy).length)} soru çöz</button>${y?`<button class="dg cam" data-is="yanlis">Yanlış defteri, ${y} soru</button>`:''}</div></section>
 <div class="yollar bir">${TAM?`<a href="#deneme"><b>Denemeler</b><span>${sdn?`Sıradaki ${sdn[0]}, ${tr(sdn[1],{day:'numeric',month:'long'})}`:'Süreli, 80 soru'}</span></a>`:''}${V.ayar.sev?'':'<button data-is="seviye"><b>Seviye testi</b><span>20 soru, ipucu yok. Nereden başlayacağını gösterir.</span></button>'}<a href="#zayif"><b>Zayıf kuralların</b><span>${zk?`${zk} kural tekrar bekliyor`:'Yanlış yaptıkça burada birikir'}</span></a>
 <button data-is="yalin" aria-pressed="${!!V.ayar.yalin}"><b>${V.ayar.yalin?'Sınav gibi çözme açık':'Sınav gibi çöz'}</b><span>${V.ayar.yalin?'İpucu, çeviri ve işaretler cevaba kadar kapalı. Kapatmak için dokun.':'İpucu, çeviri ve işaretleri cevaba kadar kapatır.'}</span></button></div>
 <h2>Bölüm seç</h2><ul class="liste">${bolumDurum().map(b=>{const h=havuz(b.id),c=h.filter(q=>V.cevap[q.id]).length;return `<li><button class="s" data-is="coz" data-b="${b.id}"><div><h3>${b.ad}</h3><p>${b.oran==null?'Henüz ipucusuz çözüm yok':`İpucusuz ilk denemede yüzde ${Math.round(b.oran*100)} doğru`}</p>${b.oran==null?'':`<div class="ince" aria-hidden="true"><b style="width:${b.oran*100}%"></b><em style="left:${b.hedef/b.n*100}%"></em></div>`}</div><span class="durum">${c}/${h.length} çözüldü</span></button></li>`}).join('')}</ul>
 ${TAM?`<h2>Cevapların kaynağı</h2><p>ÖSYM bu sınavların yalnız küçük bir bölümünün cevabını yayımlıyor. O sorularda “Resmî cevap” yazar. Ötekiler kitapçığın yayınevine ait anahtardan alındı.</p>${OLCUM?.cevap?`<p>${esc(OLCUM.cevap)}</p>`:''}`:''}`;
}
function cozBasla(ids,ad,ek={}){if(!ids.length){bildir('Bu seçimde açık soru yok.');return}P.o={ids,i:0,ad,ok:0,n:0,r:[],...ek};soruHazir();git('coz')}
function soruHazir(){P.s={sec:null,ele:{},bitti:false,ipucu:false,kel:false};oturumYaz()}
// bugün henüz çalışma sorusu çözülmediyse ilk beşi yardımsız açılır
const ilkBugun=()=>{const t=bugun();return !Object.values(V.cevap).some(c=>c[8]!==2&&tsGun(c[2])===t)};
// yeni sorular sınava kadar yetsin: bugünün payı bitince eski sorular, yanlışlar önce
const yeniPay=()=>{const t=bugun(),ac=SORU.filter(q=>!q.eksik&&!kilitli(q.sinav)&&!V.cevap[q.id]).length,bg=Object.values(V.cevap).filter(c=>c[3]===1&&c[8]!==2&&tsGun(c[2])===t).length;return Math.max(0,Math.max(5,Math.ceil((ac+bg)/Math.max(1,fark(t,SINAV_GUNU)-2)))-bg)};
const secim=(b,n)=>{
 // parçalı sorular birlikte gelsin
 const gr=l=>['cloze','okuma'].includes(b)?grupla(l):l.map(q=>[q]),yeni=t=>gr(karistir(havuz(b,t).filter(q=>!V.cevap[q.id])));
 const eski=gr(havuz(b).filter(q=>V.cevap[q.id]).sort((x,z)=>V.cevap[x.id][2]-V.cevap[z.id][2]));let l=[];
 const sm=Date.now(),hz=eski.filter(g=>g.every(q=>sm-V.cevap[q.id][2]>(V.cevap[q.id][1]?5:1)*864e5)).sort((x,z)=>Math.min(...x.map(q=>V.cevap[q.id][1]))-Math.min(...z.map(q=>V.cevap[q.id][1]))),kal=eski.filter(g=>!hz.includes(g));
 if(tur()==='karisik'){const c=yeni('cikmis'),y=yeni('benzer');while(c.length||y.length)l.push(...c.splice(0,1),...y.splice(0,1))}else l=yeni(tur());
 const py=yeniPay(),al=[];while(l.length&&al.flat().length<py)al.push(l.shift());
 return [...al,...hz,...l,...kal].flat().slice(0,n).map(q=>q.id)};
const grupla=l=>{const m=new Map();for(const q of l){const k=q.sinav+(q.parca||q.id);(m.get(k)||m.set(k,[]).get(k)).push(q)}return [...m.values()].map(g=>g.sort((a,b)=>a.no-b.no))};
// aynı kuralla çözülen bir soru: önce öteki türden, önce çözülmemiş
function benzeri(q){
 const k=NOT[q.id]?.[0];if(!k||!P.o)return null;const puan=x=>(V.cevap[x.id]?0:2)+(benzerMi(x)!==benzerMi(q)?1:0);
 return karistir(SORU.filter(x=>x.bolum===q.bolum&&NOT[x.id]?.[0]===k&&!x.eksik&&!kilitli(x.sinav)&&!P.o.ids.includes(x.id))).sort((a,b)=>puan(b)-puan(a))[0]||null;
}
const HARF='ABCDE';
// çeviride: bir kelime çifti kaç şıkta geçiyorsa o kadar koyu
const kelimeler=s=>s.toLocaleLowerCase('tr').match(/[\p{L}\p{N}’'-]+/gu)||[];
function ortakBoya(q,h){
 const cift=s=>{const k=kelimeler(s);return new Set(k.map((w,i)=>w+' '+(k[i+1]||'$')))},O=Object.entries(q.siklar).filter(([x])=>x!==h).map(([,s])=>cift(s));
 const s=q.siklar[h],p=[...s.matchAll(/[\p{L}\p{N}’'-]+/gu)],k=p.map(m=>m[0].toLocaleLowerCase('tr'));
 const sayi=k.map((w,i)=>Math.max(i?O.filter(o=>o.has(k[i-1]+' '+w)).length:0,O.filter(o=>o.has(w+' '+(k[i+1]||'$'))).length));
 let r='',son=0;p.forEach((m,i)=>{r+=esc(s.slice(son,m.index))+`<span class="or${sayi[i]}">${esc(m[0])}</span>`;son=m.index+m[0].length});return r+esc(s.slice(son));
}
function soruGovde(q,o){ // o: {isaret,sec,ele,bitti}
 const p=q.parca?`<div class="parca en" lang="en" tabindex="0" role="region" aria-label="Parça"><p>${q.bolum==='cloze'?metin(q.parca,o.isaret).replace(new RegExp(`\\(${q.no}\\)\\s*-{2,}`),m=>`<b class="bosluk">${m}</b>`).replace(/(?<!>)\(\d+\)\s*-{2,}/g,m=>`<span class="tekp">${m}</span>`):metin(q.parca,o.isaret)}</p></div>`:'';
 return `<div class="soru${q.parca?' ikili':''}${o.bitti?' bitti':''}">${p}<div><p class="en kok">${metin(q.kok,o.isaret)}</p><div class="siklar" role="radiogroup" aria-label="Şıklar">${HARF.split('').filter(h=>q.siklar[h]).map(h=>{
  const s=o.sec===h,d=o.bitti&&q.cevap===h,y=o.bitti&&s&&!d;
  return `<div class="sik ${s?'sec':''} ${P.vur===h&&s?'vur':''} ${d?'dogru':''} ${y?'yanlis':''} ${o.ele?.[h]&&!o.bitti?'ele':''}"><button data-is="sec" data-h="${h}" role="radio" aria-checked="${s}" ${o.bitti?'aria-disabled="true"':''}><i>${h}</i><span class="en">${o.ortak?ortakBoya(q,h):o.bitti?kelimeSar(q.siklar[h]):esc(q.siklar[h])}</span></button>${o.bitti?'<span></span>':`<button data-is="ele" data-h="${h}" aria-label="${h} şıkkını ${o.ele?.[h]?'geri al':'ele'}">${o.ele?.[h]?'Geri al':'Ele'}</button>`}</div>`}).join('')}</div>${o.alt||''}</div></div>`;
}
const kaynak=q=>benzerMi(q)?'Benzer soru: çıkmış soruların yapısıyla bu uygulama için yazıldı. ÖSYM sorusu değil.':q.kaynak==='resmi'?'Resmî cevap (ÖSYM).':`Yayınevinin cevap anahtarı, ÖSYM’nin değil.${q.guven==='orta'?' Bu soruda bağımsız çözüm başka bir şıkka gitti; açıklamaya eleştirel bak.':''}`;
const sorununTaktik=q=>TAK.filter(t=>(t.sorular||[]).includes(q.id));
function ipucu(q){
 const m=[q.parca&&q.parca.length<1600?q.parca:'',q.kok].join(' '),g=new Map();for(const p of isaretle(m))if(p.tur&&!g.has(p.x.toLowerCase()))g.set(p.x.toLowerCase(),p);
 const d=DERS[BOL_DERS[q.bolum]],a=d.blok.find(b=>b.t==='adim'),tk=sorununTaktik(q);
 return `<div class="ipucu">${tk.length?`<h3>Bu soruda denenecek taktik</h3>${tk.slice(0,3).map(t=>`<p style="margin-top:8px"><b>${esc(t.isaret)}</b>: ${esc(t.yap)} <span class="soluk">(${t.taban?`12 sınavda ${t.uygulanan} sorunun ${t.tutan} tanesinde doğru cevap kalan şıklardaydı`:`12 sınavda ${t.uygulanan} sorunun ${t.tutan} tanesinde doğru çıktı`})</span></p>`).join('')}`:''}
 <h3>${esc(a.bas)}</h3><ol class="adim" style="margin-top:10px">${a.s.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>${g.size?`<h3>Metindeki işaretler</h3><dl style="margin-top:8px">${[...g.values()].slice(0,10).map(p=>`<dt data-ham>${esc(p.x)}</dt><dd>${esc(ISARET_TUR[p.tur]+': '+p.not)}</dd>`).join('')}</dl>`:''}<a href="#ders-${d.id}">Dersi aç: ${esc(d.ad)}</a></div>`;
}
const BILINEN=new Set('the a an of in on at to for and or is are was were be been it its this that these those with by from as has have had not can will may they their he she his her we our you i do does did which who than but if so such more most also some any all one two there into about other each both no'.split(' '));
function kelimePanel(q){
 const g=new Map();for(const s of [...Object.values(q.siklar),q.kok])for(const w of s.match(/[A-Za-z][A-Za-z’'-]*[a-z]/g)||[]){if(BILINEN.has(w.toLowerCase()))continue;const a=anlam(w);if(a&&!g.has(a[0]))g.set(a[0],a[1])}
 return `<div class="ipucu"><dl style="columns:150px">${[...g].slice(0,60).map(([k,v])=>`<div style="break-inside:avoid"><dt data-ham>${esc(k)}</dt><dd data-ham lang="tr">${esc(v)}</dd></div>`).join('')||'<dd>Bu sorudaki kelimeler sözlükte yok.</dd>'}</dl></div>`;
}
const yardimsiz=()=>!!(V.ayar.yalin||P.o?.sev||P.o?.i<P.o?.sg);
function cozEkran(){
 if(!yuklendi)return yok();
 if(!P.o){try{P.o=JSON.parse(localStorage.getItem('yd-oturum'))}catch{}if(P.o){P.o.ids=P.o.ids.filter(i=>S[i]);P.s={sec:null,ele:{}}}}
 const o=P.o;if(!o)return sorularEkran();
 if(o.i>=o.ids.length&&o.sevb)return seviyeSonuc(o);
 if(o.i>=o.ids.length)return `<div class="ust"><h1>${o.n?`${o.n} soruda ${o.ok} doğru`:'Soru çözmeden bitirdin'}</h1></div>${o.r?.length?dolu(o.r,`${o.n} soruda ${o.ok} doğru`):''}<p>${o.n>o.ok?'Yanlışların yarın Yanlış defterine düşecek. Doğru çözene kadar aralıklarla geri gelir.':o.n?'Hepsi doğru. Sıradaki göreve geçebilirsin.':'İstediğin zaman yeniden başlayabilirsin.'}</p><div class="sira"><a class="dg" href="#bugun">Bugünün görevlerine dön</a><a class="dg iki" href="#sorular">Başka bölüm seç</a></div>`;
 const q=S[o.ids[o.i]],s=P.s,ok=s.sec===q.cevap,ys=yardimsiz()&&!s.bitti;
 return ustBar('cozbit','Bitir',o.i,o.ids.length,ys?'':`<button class="yuv" data-is="rontgen" aria-pressed="${P.rontgen}" aria-label="${P.rontgen?'İşaretleri gizle':'İşaretleri göster'}" title="${P.rontgen?'İşaretleri gizle':'İşaretleri göster'}">${ik(P.rontgen?'goz':'gozk')}</button>`)+`
 <p class="kunye">${benzerMi(q)?`${esc(o.ad)}, benzer soru`:`${esc(o.ad)}, ${esc(q.sinav)} sınavı ${q.no}. soru`}</p>${soruGovde(q,{isaret:P.rontgen&&!ys,sec:s.sec,ele:s.ele,bitti:s.bitti,ortak:q.bolum==='ceviri'&&s.ortak,alt:s.bitti?sonucKutu(q,s.sec)+(ok?'':nedenKutu(q))+(benzeri(q)?'<button class="dg iki" data-is="benzeri">Aynı mantıkla bir soru daha</button> ':'')+(cevapSoran?'<button class="dg iki" data-is="claude">Claude’a sor: neden bu cevap?</button>':'')+'<div id="claude"></div>':''})}
 <div class="dok ${s.bitti?(ok?'ok':'no'):''}">${s.bitti?`<p>${ok?'Doğru':`Doğrusu ${esc(q.cevap)}`}</p>`:ys?`<p>${o.sg&&!V.ayar.yalin?'İlk 5 soru yardımsız':'Yardımsız'}</p>`:arac('ipucu','ipucu','İpucu')}${ys?'':arac('kelpanel','kitap','Kelimeler')}${q.bolum==='ceviri'&&!s.bitti&&!ys?arac('ortak','boya','Boya',`aria-pressed="${!!s.ortak}" aria-label="Şıkların ortak parçalarını boya"`):''}${s.bitti?'<button class="dg" data-is="sonraki">Sonraki</button>':`<button class="dg" data-is="cevapla" ${s.sec?'':'disabled'}>${s.sec?'Cevapla':'Şık seç'}</button>`}</div>`;
}
// taktik notu: gördüğün işaret, seçilecek şey, kuralın ne kadar tuttuğu
const sikKimlik=x=>SIKLAR.find(([d])=>d.split('|').includes(x.toLowerCase()));
function boslukYani(q){
 const m=q.bolum==='cloze'?q.parca.match(new RegExp(`((?:\\S+\\s+){0,3})\\(${q.no}\\)\\s*-{2,}([,;.]?(?:\\s+\\S+){0,4})`)):['gramer','kelime'].includes(q.bolum)?q.kok.match(/((?:\S+\s+){0,3})-{3,}([,;.]?(?:\s+\S+){0,4})/):null;
 return m?`${m[1].replace(/^.*\(\d+\)\s*-+[,;.]?\s*/s,'')}____${m[2].replace(/\s*(\(\d+\)|-{3,}).*$/s,'').replace(/([.;])\s.*$/s,'$1')}`.trim():'';
}
function taktikNotu(q,sec){
 const n=NOT[q.id],k=n&&KURALLAR[n[0]];if(!k)return '';
 const yanlis=sec!==q.cevap,t=k[3]&&TAK.find(t=>t.id===k[3]),yan=boslukYani(q),d=DERS[k[2]],dil=/^[TBRE]/.test(n[0]);
 const dogru=q.siklar[q.cevap],s=yanlis&&sec&&dil?sikKimlik(q.siklar[sec]||''):null,oran=t?(t.taban?`Buna bağlı eleme taktiğinde 12 sınavdaki ${t.uygulanan} sorunun ${t.tutan} tanesinde doğru cevap kalan şıklardaydı.`:t.tutan===t.uygulanan?`12 sınavda denendiği ${t.uygulanan} sorunun hepsinde tuttu.`:`12 sınavda denendiği ${t.uygulanan} sorunun ${t.tutan} tanesinde tuttu.`):dil?'Dil bilgisi kuralı.':'';
 return `<section class="tnot"><h3>${yanlis?'Taktikle böyle çözülürdü':'Kullandığın taktik'}</h3><dl>${yan||n[1]?`<dt>Gördüğün</dt><dd lang="en" data-ham>${esc(yan||n[1])}${yan&&n[1]&&!yan.toLowerCase().includes(n[1].toLowerCase())?`<br>${esc(n[1])}`:''}</dd>`:''}<dt>Kural</dt><dd>${esc(k[0])}</dd>${dogru&&q.bolum!=='alakasiz'&&dogru.length<60?`<dt>Bu soruda</dt><dd lang="en" data-ham><b>${esc(q.cevap)}) ${esc(dogru)}</b></dd>`:''}${s?`<dt>Senin şıkkın</dt><dd><b lang="en" data-ham>${esc(q.siklar[sec])}</b>: ${esc(s[1])}</dd>`:''}</dl>${oran?`<p class="soluk">${oran}${(t&&t.yanilan||[]).includes(q.id)?' Bu soruda yanıltıyor, açıklamaya bak.':''}</p>`:''}${d?`<a href="#ders-${d.id}">Bu kuralın dersi: ${esc(d.ad)}</a>`:''}</section>`;
}
const sonucKutu=(q,sec)=>{const ok=sec===q.cevap,tk=sorununTaktik(q),tn=taktikNotu(q,sec);return `<div class="sonuc ${ok?'ok':'no'}"><h3>${ok?'Doğru':`Yanlış. Doğru cevap ${esc(q.cevap)}`}</h3>${ok?'':tn}<p style="margin-top:8px">${esc(q.aciklama||'Bu soru için açıklama yok.')}</p>${ok?tn:''}${tk.length?`<p><b>Denenen taktikler:</b> ${tk.slice(0,2).map(t=>esc(t.ad)+((t.yanilan||[]).includes(q.id)?' (bu soruda yanıltıyor)':'')).join('; ')}</p>`:''}<p class="soluk" style="margin:0">${esc(kaynak(q))}</p></div>`};
const NEDEN=[['k','Kelimeyi bilmiyordum'],['r','Kuralı bilmiyordum'],['a','Cümleyi anlamadım'],['d','Dikkatsizlik']];
const nedenKutu=q=>`<div class="neden" role="group" aria-label="Neden yanlış oldu?"><b>Neden yanlış oldu?</b><div>${NEDEN.map(([k,ad])=>`<button data-is="neden" data-x="${k}" aria-pressed="${V.cevap[q.id]?.[9]===k}">${ad}</button>`).join('')}</div></div>`;
const YAN_GUN=[1,3,7,16];
function cevapYaz(q,sec,mod){ // mod 0 normal, 1 ipucuyla, 2 deneme
 const e=V.cevap[q.id],ok=sec===q.cevap?1:0,t=bugun();let kutu=e?.[4]??null,gun=e?.[5]??null;
 if(!ok){kutu=0;gun=ekle(t,1)}else if(kutu!=null){kutu++;if(kutu>3){kutu=null;gun=null}else gun=ekle(t,YAN_GUN[kutu])}
 return [sec||'',ok,Date.now(),(e?.[3]||0)+1,kutu,gun,e?e[6]:ok,e?e[7]:Date.now(),e?e[8]:mod];
}
// ---- deneme
const aktif=()=>Object.entries(V.deneme).filter(([,d])=>!d.bitti&&!d.iptal).sort((a,b)=>b[1].b-a[1].b)[0];
function denemeEkran(){
 if(!yuklendi)return yok();
 const a=aktif(),t=bugun(),satir=([s,g,ad],ek)=>{const b=Object.entries(V.deneme).filter(([,d])=>d.s===s&&d.bitti).sort((x,y)=>y[1].bitti-x[1].bitti)[0],n=SORU.filter(q=>q.sinav===s&&!q.eksik).length;return `<li><button class="s" data-is="${b?'rapor':'denemesor'}" data-x="${b?esc(b[0]):s}"><div><h3>${esc(ek?`Ek deneme: ${s}`:`${ad}: ${s}`)}</h3><p>${ek?`Soruları Soru bölümünde de var, ${sinavSoru(s).filter(q=>V.cevap[q.id]).length} tanesini çözdün`:g?tr(g):PLAN.length?'Planında yok, istersen çöz':'Tarihi plan başlayınca belli olur'}${n<80?`, ${n} soru (kalanı taramada okunamadı)`:''}</p></div><span class="durum ${b?'ok':''}">${b?puan(b[1]).puan+' puan':g<=t?'Başla':'Planlandı'}</span></button>${P.dsor===s?`<div class="sonuc"><p>${g>t?`Bu deneme ${tr(g,{day:'numeric',month:'long'})} için saklanıyor. Şimdi çözersen o gün gerçek düzeyini ölçemeyebilirsin.`:'Kesintisiz 3 saatin var mı? Başlayınca süre işler.'}</p><div class="sira"><button class="dg" data-is="denemebas" data-x="${s}">${a?'Süren denemeyi kapat, bunu başlat':'Denemeyi başlat'}</button><button class="dg iki" data-is="denemesor" data-x="">Vazgeç</button></div></div>`:''}</li>`};
 return `<div class="ust"><h1>Denemeler</h1></div><p>Gerçek sınav gibi: 80 soru, 180 dakika, ipucu yok. Süre, sayfa açıkken işler. Yarıda bırakırsan aynı yerden devam edersin.</p>
 ${a?`<div class="sonuc"><h3>${esc(a[1].s)} denemesi sürüyor</h3><p style="margin-top:8px">${Object.values(a[1].a||{}).filter(Boolean).length} soru işaretli, ${Math.max(0,180-Math.floor((a[1].g||0)/60))} dakika kaldı.</p><button class="dg" data-is="sinavac" data-x="${esc(a[0])}">Devam et</button></div>`:''}
 <h2>Takvimdeki denemeler</h2><p>Bu yedi sınavın soruları, sen çözene kadar başka yerde çıkmaz.</p><ul class="liste">${DENEMELER.map(d=>satir(d)).join('')}</ul>
 <h2>Ek denemeler</h2><p>Bu beş sınav alıştırma için ayrıldı. İstersen süreli de çözebilirsin. Bazı sorularını önceden gördüysen puanın yüksek çıkabilir.</p><ul class="liste">${[...new Set(SORU.filter(q=>!benzerMi(q)).map(q=>q.sinav))].filter(x=>!DENEMELER.some(d=>d[0]===x)).sort().map(x=>satir([x,'',''],1)).join('')}</ul>`;
}
const sinavSoru=s=>SORU.filter(q=>q.sinav===s&&!q.eksik).sort((a,b)=>a.no-b.no);
function puan(d){const l=sinavSoru(d.s),bl=BOLUMLER.map(b=>{const x=l.filter(q=>q.bolum===b.id);return {...b,n:x.length,d:x.filter(q=>d.a?.[q.no]===q.cevap).length}}),dg=bl.reduce((a,b)=>a+b.d,0);return {bl,dogru:dg,n:l.length,puan:Math.round(dg/Math.max(1,l.length)*100)}}
function sinavEkran(){
 if(!yuklendi)return yok();
 const a=P.sid&&V.deneme[P.sid]&&!V.deneme[P.sid].bitti?[P.sid,V.deneme[P.sid]]:aktif();if(!a)return denemeEkran();
 P.sid=a[0];const d=a[1],l=sinavSoru(d.s);P.si=Math.min(P.si||0,l.length-1);const q=l[P.si];
 const isr=Object.values(d.a||{}).filter(Boolean).length;
 return `<div class="odakust"><button class="yuv" data-is="sinavcik" aria-label="Denemeyi duraklat ve çık">${ik('kapat')}</button><b id="saat" class="saat"></b><button class="yuv metinli" data-is="optikac">${ik('form')}${isr}/${l.length}</button></div>
 <p class="kunye">${BOL[q.bolum].ad}, ${q.no}. soru</p>${soruGovde(q,{sec:d.a?.[q.no],ele:P.sele?.[q.no]})}
 <div class="dok"><button class="dg iki" data-is="sgit" data-i="${P.si-1}" ${P.si?'':'disabled'}>Önceki</button>${arac('yildiz','yildiz','Sonra bak',`aria-pressed="${!!d.y?.[q.no]}"`)}${P.si<l.length-1?`<button class="dg" data-is="sgit" data-i="${P.si+1}">Sonraki</button>`:'<button class="dg" data-is="bitsor">Bitir</button>'}</div>`;
}
function optikPanel(){
 const d=V.deneme[P.sid],l=sinavSoru(d.s),bos=l.length-Object.values(d.a||{}).filter(Boolean).length;
 return `${P.bitsor?`<div class="sonuc no"><p>${bos?`${bos} soru boş. Yanlış puan götürmüyor, boş bırakma.`:'Bütün soruları işaretledin.'} Bitirince cevaplar ve rapor açılır.</p><div class="sira"><button class="dg" data-is="bitir">Denemeyi bitir</button><button class="dg iki" data-is="bitiptal">Vazgeç</button></div></div>`:''}
 ${['ceviri','gramer','cloze','cumle','okuma','kelime','paragraf','alakasiz'].map(b=>`<h3>${BOL[b].ad}</h3><div class="izgara">${l.map((x,i)=>x.bolum===b?`<button data-is="sgit" data-i="${i}" class="${d.a?.[x.no]?'dolu':''} ${d.y?.[x.no]?'yildiz':''} ${i===P.si?'simdi':''}" aria-label="Soru ${x.no}${d.a?.[x.no]?', işaretli':', boş'}">${x.no}</button>`:'').join('')}</div>`).join('')}
 ${P.bitsor?'':'<button class="dg iki tam" data-is="bitsor">Denemeyi bitir</button>'}`;
}
function saatKur(){
 const d=V.deneme[P.sid];if(!d)return;P.gs=d.g||0;let son=Date.now(),yz=0;
 const goster=()=>{const k=10800-P.gs,b=$('#saat');if(b)b.textContent=k<=0?'Süre doldu':`${Math.floor(k/3600)}:${String(Math.floor(k%3600/60)).padStart(2,'0')}:${String(Math.floor(k%60)).padStart(2,'0')}`};
 goster();P.saat=setInterval(()=>{const n=Date.now();if(!document.hidden)P.gs+=Math.min(5,(n-son)/1000);son=n;goster();if(++yz%30===0)degis('deneme',{[P.sid]:{g:Math.round(P.gs)}})},1000);
}
function raporEkran(id){
 if(!yuklendi)return yok();
 id=Object.keys(V.deneme).find(k=>rid(k)===id);const d=V.deneme[id];if(!d?.bitti)return denemeEkran();
 const r=puan(d),l=sinavSoru(d.s),q=l[P.ri??-1];
 const enk=[...r.bl].filter(b=>b.n).sort((a,b)=>(b.hedef*b.n/(b.son-b.bas+1)-b.d)-(a.hedef*a.n/(a.son-a.bas+1)-a.d)).slice(0,2);
 return `<div class="ust"><a class="duz" href="#deneme">Denemeler</a><h1>${esc(d.s)} denemesi: ${r.puan} puan</h1></div><p>${r.n} sorudan ${r.dogru} doğru, ${Math.round((d.g||0)/60)} dakika.${r.n<80?' Puan, okunabilen sorulara oranlandı.':''} Hedefe en uzak bölümlerin: ${enk.map(b=>b.ad).join(' ve ')}.</p>
 ${cubuklar(r.bl.map(b=>({ad:b.ad,o:b.n?b.d/b.n:0,h:b.hedef/(b.son-b.bas+1),y:`${b.d}/${b.n}`})))}
 <div class="sira">${enk.map(b=>`<button class="dg iki" data-is="coz" data-b="${b.id}">${b.ad} çalış</button>`).join('')}</div>
 <h2>Sorulara dön</h2><p>Bir numaraya dokun: soru, doğru cevap ve gerekçe açılır.</p><div class="izgara">${l.map((x,i)=>`<button data-is="ri" data-i="${i}" class="${d.a?.[x.no]===x.cevap?'dogru':'yanlis'} ${i===P.ri?'simdi':''}" aria-label="Soru ${x.no}, ${d.a?.[x.no]===x.cevap?'doğru':'yanlış'}">${x.no}</button>`).join('')}</div>
 ${q?`<div id="rsoru"><h3>Soru ${q.no}, ${BOL[q.bolum].ad}</h3><div style="height:12px"></div>${soruGovde(q,{sec:d.a?.[q.no],bitti:true,isaret:P.rontgen})}${sonucKutu(q,d.a?.[q.no])}${cevapSoran?'<button class="dg iki" data-is="claude">Claude’a sor: neden bu cevap?</button><div id="claude"></div>':''}</div>`:''}`;
}
const rid=k=>k.replace(/[^A-Za-z0-9]/g,'-');
const cubuklar=l=>`<div class="cubuk">${l.map(b=>`<span>${esc(b.ad)}</span><div><b style="width:${Math.min(100,b.o*100)}%"></b><em style="left:${b.h*100}%"></em></div><span>${esc(b.y)}</span>`).join('')}</div>`;
// ---- durum
function takvim(){
 const g=aktifGun(),t=bugun(),ilk=V.ayar.ilk&&V.ayar.ilk<PLAN[0].t?V.ayar.ilk:PLAN[0].t,p=(new Date(ilk+'T12:00').getDay()+6)%7,n=fark(ilk,SINAV_GUNU)+1;
 return `<div class="takvim"><div class="gad" aria-hidden="true">${['Pt','Sa','Ça','Pe','Cu','Ct','Pz'].map(a=>`<span>${a}</span>`).join('')}</div>${'<span></span>'.repeat(p)}${Array.from({length:n},(_,i)=>{const d=ekle(ilk,i),x=planGunu(d),dn=x?.is.some(a=>a.k==='deneme');return `<button data-is="gunac" data-x="${d}" class="${g.has(d)?'d':''} ${dn?'dn':''} ${d===t?'bu':''} ${d===SINAV_GUNU?'snv':''}" aria-label="${tr(d)}${g.has(d)?', çalıştın':''}${dn?', deneme günü':''}${d===SINAV_GUNU?', sınav günü':''}">${+d.slice(8)}</button>`}).join('')}</div>`;
}
function durumEkran(){
 if(!yuklendi)return yok();
 const b=bolumDurum(),d=Object.entries(V.deneme).filter(([,x])=>x.bitti).sort((x,y)=>x[1].bitti-y[1].bitti),n=Object.keys(V.cevap).length;
 return `<header class="bant"><h1>${olculen()<30?'Tahmin için çözülen soru':'Tahmini puan'}</h1><p class="buyuk">${olculen()<30?`${olculen()}/30`:tahminPuan()}</p><p>${olculen()<30?'Puan tahmini, ipucusuz 30 soru çözünce burada görünür.':'Her bölümdeki son 40 ipucusuz ilk cevabından hesaplanır. Kesin sonuç değildir.'}</p></header>
 <div class="uc-sayi"><div><b>${n}</b><span>çözülen soru</span></div><div><b>${Object.keys(V.kelime).length}</b><span>çalışılan kelime</span></div><div><b>${seri()}</b><span>gün üst üste</span></div></div>
 <div class="baslik2"><h2>${`Hedefin ${HEDEF} puan`}</h2><button class="dg iki" data-is="hedefac">Hedefini değiştir</button></div><p class="soluk">Kırmızı çizgi ${HEDEF} puan için gereken orandır.</p>${cubuklar(b.map(x=>({ad:x.ad,o:x.tahmin/x.n,h:x.hedef/x.n,y:`${Math.round(x.tahmin)} / ${x.hedef}`})))}
 ${TAM?'<h2>Denemeler</h2>':''}${!TAM?'':d.length?cubuklar(d.map(([,x])=>({ad:x.s,o:puan(x).puan/100,h:HEDEF/100,y:puan(x).puan+' puan'}))):'<p>İlk denemeni bitirince puanın burada görünür.</p>'}
 <h2>Takvim</h2>${PLAN.length?"<p>Dolu daire çalıştığın gün"+(TAM?", sarı daire deneme günü":"")+". Bir güne dokun, görevlerini gör.</p>"+takvim()+'<div class="sira"><a class="dg iki" href="#plan">Liste olarak aç</a><a class="dg iki" href="#planlar">Planı değiştir</a></div>':'<p>Takvim, planını seçip başlayınca burada görünür.</p><a class="dg iki" href="#planlar">Planları gör</a>'}<div class="hesap"><p>Kullanıcı adın: <b data-ham>${esc(OTURUM.ad)}</b></p><button class="dg iki" data-is="cikis">Çıkış yap</button></div><p class="es">${esitYazi()}</p>`;
}
function planEkran(){
 if(!PLAN.length)return planlarEkran();
 const t=bugun();let f='';
 return `<div class="ust"><a class="duz" href="#durum">Durum</a><h1>28 Şubat programı</h1></div>${PLAN.map(p=>{const y=p.faz!==f?`${f?'</ul>':''}<h2>${p.faz}</h2><ul class="liste">`:'';f=p.faz;const b=p.is.filter(g=>g.k==='ders'||g.k==='deneme'),ok=b.length&&b.every(g=>gorevDurum(g,p.t));return `${y}<li><a href="#${b[0]?.k==='ders'?'ders-'+b[0].x:b[0]?'deneme':'bugun'}"><div><h3>${tr(p.t)}${p.t===t?' (bugün)':''}</h3><p>${p.is.filter(g=>g.k!=='yanlis').map(g=>esc(CV(g.k==='soru'&&g.x==='zayif'?'En zayıf bölümden sorular':g.k==='kelime'?(g.n?g.n+' yeni kelime':'Kelime tekrarı'):GB(g)[0]))).join(', ')}</p></div><span class="durum ${ok?'ok':''}">${ok?'Bitti':(p.dk/60).toLocaleString(DIL==='en'?'en-GB':'tr-TR',{maximumFractionDigits:1})+' sa'}</span></a></li>`}).join('')}</ul>`;
}
// ---- olaylar
const IS={
 plansec:b=>{P.psec=b.dataset.x;ciz(false)},
 plankaydet:b=>{degis('ayar',{plan:b.dataset.x});P.psec='';bildir('Planın kaydedildi. Hazır olduğun gün Bugün başla düğmesine bas.');git('bugun')},
 planbasla:b=>{const t=bugun(),[d,n]=bitenler();degis('ayar',{plan:b.dataset.x||V.ayar.plan,bas:t,ilk:V.ayar.ilk||t,bitenD:d,bitenN:n});P.psec='';planYenile();bildir('Takvim bugünden başladı.');git('bugun')},
 basvurdum:()=>{degis('ayar',{basvuru:1});ciz(false)},
 hedefac:()=>{P.hd=HEDEF;tabaka('Hedef puanın',`<p>Bölüm hedeflerin buna göre hesaplanır.</p>${hedefSec()}<button class="dg tam" data-is="hdkaydet">Hedefimi kaydet</button>`)},
 hd:b=>{P.hd=Math.min(100,Math.max(30,P.hd+ +b.dataset.x));document.querySelectorAll('[data-hd=p]').forEach(e=>e.textContent=P.hd);document.querySelectorAll('[data-hd=d]').forEach(e=>e.textContent=CV(`${dogruSay(P.hd)} doğru gerekir`))},
 hdkaydet:()=>{degis('ayar',{hedef:P.hd});P.hd=null;tabakaKapat();ciz(false);bildir('Hedefin kaydedildi.')},
 tema:()=>{geceYap(!GECE);degis('ayar',{gece:GECE});ciz(false)},
 dil:()=>{const x=DIL==='en'?'tr':'en';degis('ayar',{dil:x});dilAc(x)},
 tik:b=>{const v=V.gun[b.dataset.t]?.[b.dataset.k];degis('gun',{[b.dataset.t]:{[b.dataset.k]:v?0:1}});ciz(false)},
 gorev:b=>{const {k,x,n,t}=b.dataset;P.gt=t;
  if(k==='kelime')kartBasla(+n);else if(k==='ders')git('ders-'+x);else if(k==='soru'){const bl=x==='zayif'?zayif():x;cozBasla(secim(bl,+n),BOL[bl].ad,ilkBugun()?{sg:5}:{})}
  else if(k==='yanlis')IS.yanlis();else if(k==='deneme'){P.dsor=x;git('deneme')}else if(k==='tekrar')IS.tekrar();else if(k==='gunluk')gunlukBasla();
  else if(k==='analiz'){const d=Object.entries(V.deneme).filter(([,d])=>d.bitti).sort((a,b)=>b[1].bitti-a[1].bitti)[0];if(d){degis('gun',{[t]:{analiz:1}});P.ri=null;git('rapor-'+rid(d[0]))}else bildir('Önce bir deneme bitirmen gerekiyor.')}},
 gunac:b=>{const d=b.dataset.x,p=planGunu(d);tabaka(tr(d),p?`<ul class="liste">${p.is.map(g=>`<li class="ders${gorevDurum(g,d)?' bitti':''}"><div class="satir"><u aria-hidden="true"></u><div><h3>${esc(g.k==='soru'&&g.x==='zayif'?'En zayıf bölümden sorular':GB(g)[0])}</h3></div><span class="durum">${g.dk} dk</span></div></li>`).join('')}</ul>`:d===SINAV_GUNU?'<p>Sınav günü. Yeni bir şey çalışma, erken çık.</p>':'<p>Bu gün şimdiki takviminde yok.</p>')},
 gunluk:b=>gunlukBasla(5,b.dataset.x!=='c'),gsoz:b=>{gsoz(+b.dataset.i);ciz(false)},gsec:b=>{P.g.a.sec=+b.dataset.i;ciz(false)},gunileri:()=>gunileri(),gunbit:()=>{P.g=null;git('bugun')},seviye:()=>seviyeBasla(),
 tekrar:()=>{P.mini=null;git('tekrar')},
 yanlis:()=>{const l=yanlisBekleyen();if(!l.length)return bildir('Bugün tekrar bekleyen yanlış yok.');cozBasla(l.slice(0,30),'Yanlış defteri')},
 mini:b=>{const M=P.mini;M.c[+b.dataset.i]=+b.dataset.j;const n=Object.keys(M.c).length;if(n===M.l.length){if(DERS[M.id]&&!V.ders[M.id]){degis('ders',{[M.id]:Date.now()});bildir('Ders bitti, kaydedildi.')}else if(M.id==='tekrar')degis('gun',{[P.gt||bugun()]:{tekrar:1}})}ciz(false)},
 dersbit:b=>{degis('ders',{[b.dataset.x]:Date.now()});ciz(false)},
 coz:b=>cozBasla(secim(b.dataset.b,20),BOL[b.dataset.b].ad),
 konucoz:b=>{const k=b.dataset.x,g=Object.values(DAG).flatMap(x=>x[1]).find(x=>x[0]===k),l=karistir(konuId(k));cozBasla([...l.filter(i=>!V.cevap[i]),...l.filter(i=>V.cevap[i])].slice(0,20),g[1])},
 takbol:b=>{const h=$('#tk-'+b.dataset.x);h.scrollIntoView();h.focus({preventScroll:true})},
 taktikcoz:b=>{const t=TAK.find(t=>t.id===b.dataset.x);cozBasla(karistir(acikId(t)).slice(0,20),t.ad)},
 kart:b=>kartBasla(+b.dataset.n),skart:()=>kartBasla(-10,soruKel()),sksec:b=>{P.skc=b.dataset.x;ciz(false)},kartsec:b=>{kartSec(+b.dataset.i);ciz(false)},kartileri:()=>{P.kart.i++;kartHazir();ciz(false);kartSes()},
 etkin:b=>etkinBasla(b.dataset.x),dahar:()=>{P.rn=(P.rn||48)+96;ciz(false)},kcevir:b=>{const k=kelBul(b.dataset.x),h=b.querySelector('b')||b,a=b.classList.toggle('acik');h.textContent=a?k.tr:k.k;h.lang=a?'tr':'en'},gizle:()=>{P.acik=!P.acik;ciz(false)},gor:b=>{const k=KEL.find(a=>a.k===b.dataset.x);b.replaceWith(k.tr)},
 dinleme:()=>{const x=P.kart.q[P.kart.i];x.m='tr';for(const y of P.kart.q)if(y.m==='dinle')y.m='tr';kartHazir();ciz(false)},
 eslesol:b=>esleSec('sol',b.dataset.x),eslesag:b=>esleSec('sag',b.dataset.x),
 notyaz:b=>tabaka('Kendi ipucun',`<div class="ipucu"><label for="notx">Bu kelime sana neyi hatırlatıyor? Komik ya da saçma olması daha iyi.</label><textarea class="ara" id="notx" rows="3" maxlength="200" data-ham>${esc(V.kelime[b.dataset.x]?.[4]||'')}</textarea><button class="dg" data-is="notkaydet" data-x="${esc(b.dataset.x)}">Kaydet</button></div>`),
 notkaydet:b=>{const w=b.dataset.x,e=V.kelime[w]||[0,ekle(bugun(),1),Date.now(),bugun()];degis('kelime',{[w]:[e[0],e[1],e[2],e[3],$('#notx').value.trim()]});tabakaKapat();ciz(false)},kartbit:()=>{const l=P.kart?.liste;P.kart=null;git(l?'sorukelime':'kelime')},
 ses:b=>seslendir(b.dataset.x),
 dahak:()=>{P.kn=(P.kn||60)+100;ciz(false)},
 sec:b=>{const h=b.dataset.h;if(location.hash==='#sinav'){const no=sinavSoru(V.deneme[P.sid].s)[P.si].no,o=V.deneme[P.sid].a?.[no];degis('deneme',{[P.sid]:{g:Math.round(P.gs||0),a:{[no]:o===h?'':h}}})}else if(location.hash==='#coz'){if(P.s.bitti)return;P.s.sec=h}else return;P.vur=h;ciz(false)},
 ele:b=>{const h=b.dataset.h;if(location.hash==='#sinav'){const no=sinavSoru(V.deneme[P.sid].s)[P.si].no;P.sele??={};(P.sele[no]??={})[h]=!P.sele[no][h]}else P.s.ele[h]=!P.s.ele[h];ciz(false)},
 cevapla:()=>{const q=S[P.o.ids[P.o.i]];P.s.bitti=true;P.o.n++;if(P.s.sec===q.cevap)P.o.ok++;(P.o.r??=[]).push(P.s.sec===q.cevap?1:0);degis('cevap',{[q.id]:cevapYaz(q,P.s.sec,P.s.ip?1:0)});oturumYaz();ciz(false);$('.sonuc')?.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})},
 tur:b=>{degis('ayar',{tur:b.dataset.x});ciz(false)},
 kural:b=>{const x=b.dataset.x;if(x)return cozBasla(kuralSoru(x,5),DERS[KURALLAR[x][2]]?.ad||'Kural');const l=zayifKural().slice(0,5).map(z=>kuralSoru(z.k,2));cozBasla([0,1].flatMap(i=>l.map(a=>a[i])).filter(Boolean),'Zayıf kuralların')},
 neden:b=>{const id=P.o.ids[P.o.i],c=[...V.cevap[id]];c[9]=c[9]===b.dataset.x?null:b.dataset.x;degis('cevap',{[id]:c});ciz(false)},
 yalin:()=>{degis('ayar',{yalin:V.ayar.yalin?0:1});ciz(false)},
 benzeri:()=>{const q=benzeri(S[P.o.ids[P.o.i]]);if(!q)return;P.o.ids.splice(P.o.i+1,0,q.id);P.o.i++;soruHazir();ciz()},
 sonraki:()=>{P.o.i++;if(P.o.sev&&P.o.i>=P.o.ids.length)seviyeBitti();soruHazir();ciz()},cozbit:()=>{P.o.i=P.o.ids.length;oturumYaz();ciz()},
 kapat:tabakaKapat,ipucu:()=>{P.s.ip=1;tabaka('İpucu',ipucu(S[P.o.ids[P.o.i]]))},ortak:()=>{P.s.ortak=!P.s.ortak;if(!P.s.bitti)P.s.ip=1;ciz(false)},kelpanel:()=>{if(!P.s.bitti)P.s.ip=1;tabaka('Bu sorunun kelimeleri',kelimePanel(S[P.o.ids[P.o.i]]))},
 kartekle:b=>{const k=b.dataset.x;degis('kelime',{[k]:[0,ekle(bugun(),1),Date.now(),'']});$('#soz').hidePopover?.();bildir(`${k} yarın kartlarında çıkacak.`)},rontgen:()=>{P.rontgen=!P.rontgen;ciz(false)},
 denemesor:b=>{P.dsor=b.dataset.x;ciz(false)},
 denemebas:b=>{const a=aktif(),id=b.dataset.x.replace('/','-')+'-'+Date.now();const y={[id]:{s:b.dataset.x,b:Date.now(),g:0,a:{},y:{}}};if(a)y[a[0]]={iptal:1};degis('deneme',y);P.sid=id;P.si=0;P.dsor='';P.bitsor=false;git('sinav')},
 sinavac:b=>{P.sid=b.dataset.x;git('sinav')},
 sgit:b=>{P.si=+b.dataset.i;ciz()},
 yildiz:()=>{const d=V.deneme[P.sid],no=sinavSoru(d.s)[P.si].no;degis('deneme',{[P.sid]:{g:Math.round(P.gs),y:{[no]:d.y?.[no]?0:1}}});ciz(false)},
 optikac:()=>{P.bitsor=false;tabaka('Optik form',optikPanel())},sinavcik:()=>{degis('deneme',{[P.sid]:{g:Math.round(P.gs)}});git('deneme')},
 bitsor:()=>{P.bitsor=true;tabaka('Optik form',optikPanel())},bitiptal:()=>{P.bitsor=false;tabakaKapat()},
 bitir:()=>{const id=P.sid,d=V.deneme[id];degis('deneme',{[id]:{g:Math.round(P.gs),bitti:Date.now()}});const y={};for(const q of sinavSoru(d.s))y[q.id]=cevapYaz(q,d.a?.[q.no],2);degis('cevap',y);P.bitsor=false;P.ri=null;git('rapor-'+rid(id))},
 rapor:b=>{P.ri=null;git('rapor-'+rid(b.dataset.x))},
 ri:b=>{P.ri=+b.dataset.i;ciz(false);$('#rsoru')?.scrollIntoView({block:'start'})},
 cikis:async b=>{b.disabled=true;if(!await CIKIS()){b.disabled=false;bildir('Son değişiklikler kaydedilemedi. İnternet gelince yeniden çıkış yap.')}},
 claude:async b=>{const q=location.hash==='#coz'?S[P.o.ids[P.o.i]]:sinavSoru(V.deneme[Object.keys(V.deneme).find(k=>rid(k)===location.hash.slice(7))].s)[P.ri];const k=$('#claude');b.disabled=true;k.className='sonuc';k.style.whiteSpace='pre-wrap';k.textContent='Claude düşünüyor.';
  try{await cevapSoran(`İngilizcesi başlangıç düzeyinde olan ve YÖKDİL Fen sınavına hazırlanan bir Türk öğrenciye bu soruyu Türkçe, sade ve kısa anlat. Markdown kullanma. Sırayla: 1) Sorunun Türkçesi. 2) Doğru cevabı bulduran işaret kelimesi ya da yapı. 3) Öteki dört şıkkın her biri neden olmaz, birer cümle. 4) Benzer soruda ne yapmalı, bir cümle. Verilen cevap resmî değilse ve sen yanlış olduğunu düşünüyorsan bunu açıkça söyle.${DIL==='en'?' Bütün yanıtı Türkçe yerine sade İngilizceyle yaz.':''}\n\n${q.parca?'PARÇA:\n'+q.parca+'\n\n':''}SORU:\n${q.kok}\n${Object.entries(q.siklar).map(([h,x])=>h+') '+x).join('\n')}\n\nKayıtlı cevap: ${q.cevap} (${kaynak(q)})`,{cache:{gcTime:864e5},onText:({text})=>{k.textContent=text}})}
  catch(e){k.textContent=e.text||({not_granted:'İzin verilmediği için Claude’a sorulamadı.',rate_limited:'Kullanım sınırına ulaşıldı. Biraz sonra yeniden dene.'}[e.code]||'Cevap alınamadı. Yeniden dene.');b.disabled=false}}
};
async function seslendir(x){
 if(ses){try{await ses.speak(x,{language:'en',rate:.9})}catch{}return}
 try{if(!window.speechSynthesis)throw 0;const u=new SpeechSynthesisUtterance(x);u.lang='en-US';u.rate=.9;speechSynthesis.cancel();speechSynthesis.speak(u)}catch{bildir('Bu cihazda seslendirme yok.')}
}
document.addEventListener('click',e=>{
 const w=e.target.closest('.kel,mark');
 if(w&&!e.target.closest('.sik:not(.dogru):not(.yanlis) button[aria-checked]:not([aria-disabled])')){
  if(w.dataset.not){sozAc(w,w.textContent,w.dataset.not);return}
  if(location.hash==='#coz'&&yardimsiz()&&P.s&&!P.s.bitti)return;
  if(location.hash!=='#sinav'){const a=anlam(w.textContent);if(location.hash==='#coz'&&P.s&&!P.s.bitti)P.s.ip=1;sozAc(w,w.textContent,a?a[1]:'Sözlükte yok',a?.[0])}return}
 const b=e.target.closest('[data-is]');if(b&&!b.disabled)IS[b.dataset.is](b);
});
// panel: arka plana dokununca ya da aşağı çekince kapanır
{const d=$('#tabaka');let y0=null,t0,dy=0;
 d.addEventListener('click',e=>{if(e.target===d)d.close()});
 d.addEventListener('pointerdown',e=>{if(!e.isPrimary||!e.target.closest('header')||e.target.closest('button')||innerWidth>=700)return;y0=e.clientY;t0=Date.now();dy=0;d.setPointerCapture(e.pointerId);d.style.transition='none'});
 d.addEventListener('pointermove',e=>{if(y0==null)return;dy=e.clientY-y0;d.style.transform=`translateY(${dy>0?dy:dy/8}px)`});
 const birak=()=>{if(y0==null)return;y0=null;d.style.transition='';d.style.transform='';if(dy>120||(dy>24&&dy/(Date.now()-t0)>.4))d.close()};
 d.addEventListener('pointerup',birak);d.addEventListener('pointercancel',birak)}
document.addEventListener('input',e=>{if(e.target.id==='ara'){P.ara=e.target.value;P.kn=60;const q=P.ara.toLocaleLowerCase('tr');$('#kl').innerHTML=kelListe(KEL.filter(k=>k.k.toLowerCase().includes(P.ara.toLowerCase())||k.tr.toLocaleLowerCase('tr').includes(q)))}});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='yazf'){kartSec($('#yazi').value);ciz(false)}});
document.addEventListener('keydown',e=>{if($('#tabaka').open||e.target.matches('input,select,textarea')||e.metaKey||e.ctrlKey||e.altKey)return;const h=location.hash,k=e.key.toUpperCase();
 if((h==='#coz'||h==='#sinav')&&/^[A-E]$/.test(k)){$(`[data-is=sec][data-h=${k}]`)?.click()}
 else if(h==='#coz'&&e.key==='Enter'&&e.target.tagName!=='BUTTON'){($('[data-is=sonraki]')||$('[data-is=cevapla]:not(:disabled)'))?.click()}
 else if(h==='#kart'&&/^[1-4]$/.test(k)){$(`[data-is=kartsec][data-i="${k-1}"]`)?.click()}
 else if(h==='#kart'&&e.key==='Enter'&&e.target.tagName!=='BUTTON'){$('.dok [data-is=kartileri]')?.click()}});
addEventListener('hashchange',()=>ciz());
addEventListener('scroll',()=>{const b=$('#soz');if(b.showPopover&&b.matches(':popover-open'))b.hidePopover()},{passive:true,capture:true});
const canli=()=>['','#bugun','#durum','#deneme','#dersler','#plan','#planlar','#kelime'].includes(location.hash)&&document.activeElement?.id!=='ara';
KAYIT.dinle(tur=>{if(tur==='durum'){document.querySelectorAll('.es').forEach(x=>x.textContent=esitYazi())}else{planYenile();if(V.ayar.gece!=null&&V.ayar.gece!==GECE){geceYap(V.ayar.gece);if(canli())ciz(false)}if(V.ayar.dil&&V.ayar.dil!==DIL)dilAc(V.ayar.dil);else if(canli())ciz(false)}});
const al=f=>VERI(f);
ciz();
KAYIT.bagla().catch(()=>{});
(async()=>{
 try{[SORU,KEL,TAK,SOZ,OLCUM,EGI,NOT,BEN,IPU,GOR,GUN,KON,ORN]=await Promise.all(['sorular','kelimeler','taktikler','sozluk','olcum','egilimler','notlar','benzer','ipucu','gorsel','gunluk','konu','ornekler'].map(f=>al(f+'.json')));SORU=[...SORU,...BEN];for(const q of BEN)NOT[q.id]=q.n;for(const o of Object.values(ORN))EN[o.n]=o.e;S=Object.fromEntries(SORU.map(q=>[q.id,q]));await aciklamaEn();yuklendi=true}catch(e){hata=true;console.error('yüklenemedi',e)}
 ciz(false);
})();
window.claude?.use?.('tts').then(t=>{ses=t}).catch(()=>{});
window.claude?.use?.('sample').then(s=>{cevapSoran=s}).catch(()=>{});
}
