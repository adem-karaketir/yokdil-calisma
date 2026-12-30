// Çalışma planları. Takvim, kullanıcının "Başla" dediği günden sınava kadar kurulur.
{
const B={kelime:'Kelime',gramer:'Dil bilgisi',cloze:'Boşluklu parça',cumle:'Cümle tamamlama',ceviri:'Çeviri',paragraf:'Paragraf tamamlama',alakasiz:'Anlamı bozan cümle',okuma:'Okuma'};
window.BOLUMLER=[
 {id:'kelime',ad:B.kelime,bas:1,son:6,hedef:4},{id:'gramer',ad:B.gramer,bas:7,son:20,hedef:10},{id:'cloze',ad:B.cloze,bas:21,son:30,hedef:7},{id:'cumle',ad:B.cumle,bas:31,son:41,hedef:7},
 {id:'ceviri',ad:B.ceviri,bas:42,son:53,hedef:11},{id:'paragraf',ad:B.paragraf,bas:54,son:59,hedef:4},{id:'alakasiz',ad:B.alakasiz,bas:60,son:65,hedef:4},{id:'okuma',ad:B.okuma,bas:66,son:80,hedef:9}];
// Hedef puan kişiye göre: bölüm hedefleri 70 puanlık (56 doğru) dağılımdan ölçeklenir. Altında rastgele payına (beşte bir), üstünde bölümün tamamına doğru.
const TABAN=BOLUMLER.map(b=>b.hedef);
window.HEDEF=70;window.dogruSay=p=>Math.ceil(p/1.25);
window.hedefKur=p=>{
 p=Math.min(100,Math.max(30,Math.round(+p)||70));window.HEDEF=p;
 const N=dogruSay(p),x=BOLUMLER.map((b,i)=>{const n=b.son-b.bas+1,h=TABAN[i];return N>=56?h+(N-56)/24*(n-h):n/5+(N-16)/40*(h-n/5)}),t=x.map(Math.floor);
 let k=N-t.reduce((a,b)=>a+b,0);for(const i of x.map((v,i)=>i).sort((a,b)=>(x[b]-t[b])-(x[a]-t[a]))){if(k<=0)break;t[i]++;k--}
 BOLUMLER.forEach((b,i)=>{b.hedef=t[i]});
 const d=window.DERSLER?.find(d=>d.id==='harita');
 if(d){d.ad=`Sınavın haritası: ${N} doğru nereden gelir`;d.ozet=`80 soru, 180 dakika, yanlış doğruyu götürmüyor. ${p} puan için ${N} doğru gerekiyor.`;
  const tb=d.blok.filter(b=>b.t==='tablo');BOLUMLER.forEach((b,i)=>{tb[0].s[i][3]=String(b.hedef)});tb[0].s[8][3]=String(N);tb[1].s.find(s=>s[0]==='Hedef')[1]=String(p)}
};
window.SINAV_GUNU='2027-02-28';
// [sınav, tarih (plan kurulunca dolar), ad]
window.DENEMELER=[['2021/1','','Seviye denemesi'],['2022/1','','2. deneme'],['2023/2','','3. deneme'],['2024/1','','4. deneme'],['2025/1','','5. deneme'],['2026/1','','6. deneme'],['2026/2','','Son deneme']];
window.DERS_SIRA='harita ceviri-ortak iskelet ekler zaman-isaret zaman-uyum edilgen baglac-yapi baglac-zit ceviri-en-tr kelime-soru baglac-sebep ikili kosul ceviri-kalip ceviri-tr-en sik-egilim relative ing-to edat miktar modal cloze cumle-yapi cumle-anlam paragraf alakasiz okuma-bul okuma-kelime okuma-ana sure'.split(' ');
// süre yetmezse önce bunlar çıkar: az soru getiren dersler
const GEC='miktar modal ekler sure edilgen sik-egilim kosul ikili edat cumle-anlam okuma-ana ing-to'.split(' ');
const DERS_SORU={harita:'ceviri',iskelet:'kelime',ekler:'kelime','kelime-soru':'kelime',kosul:'cloze',miktar:'cloze',cloze:'cloze',sure:'cumle',paragraf:'paragraf',alakasiz:'alakasiz'};
const soruBol=d=>DERS_SORU[d]||(d.startsWith('ceviri')?'ceviri':d.startsWith('cumle')?'cumle':d.startsWith('okuma')?'okuma':'gramer');
// k: yeni kelime, s: soru, d: ders sayısı. i hafta içi, h hafta sonu. ilk: ilk 14 gün
window.PLANLAR=[
 {id:'hafif',ad:'Hafif başla, sonra artır',ne:'İlk iki hafta günde 10 kelime ve 10 soru. Alışınca 20 kelime ve 20 soruya çıkar.',kim:'Uzun süredir çalışmadıysan ya da ara vermekten çekiniyorsan.',onerilen:1,i:{k:20,s:20,d:1},h:{k:20,s:40,d:1},ilk:{i:{k:10,s:10,d:1},h:{k:10,s:20,d:1}},den:6},
 {id:'dengeli',ad:'Dengeli',ne:'Baştan sona günde 20 kelime ve 20 soru, hafta sonu 40 soru.',kim:'Hafta içi iki, hafta sonu üç saate yakın ayırabiliyorsan.',i:{k:20,s:20,d:1},h:{k:20,s:40,d:1},den:7},
 {id:'yogun',ad:'Yoğun',ne:'Günde 30 kelime ve 40 soru. Dersler erken biter, denemelere daha çok gün kalır.',kim:'Hafta içi üç saat, hafta sonu biraz daha fazla ayırabiliyorsan.',i:{k:30,s:40,d:2},h:{k:30,s:60,d:2},den:7},
 {id:'haftasonu',ad:'Hafta sonu ağırlıklı',ne:'Hafta içi kelime ve 10 soru. Dersler ve asıl soru çözümü cumartesi pazar.',kim:'Hafta içi işin yoğunsa.',i:{k:15,s:10,d:0},h:{k:20,s:40,d:3},den:6}];
const g2=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const ek=(t,n)=>{const d=new Date(t+'T12:00');d.setDate(d.getDate()+n);return g2(d)};
const fark=(a,b)=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5);
const hs=t=>[0,6].includes(new Date(t+'T12:00').getDay());
// id: plan, bas: başlangıç günü, bitenD: önceden bitmiş dersler, bitenN: önceden bitmiş denemeler
window.planKur=(id,bas,bitenD=[],bitenN=[])=>{
 const p=PLANLAR.find(x=>x.id===id),N=fark(bas,SINAV_GUNU);if(!p||N<1)return {gun:[],deneme:{},cikan:[]};
 const T=Array.from({length:N},(_,i)=>ek(bas,i)),uz=t=>fark(t,SINAV_GUNU),dn={};
 // denemeler: ilki ilk hafta sonu, son ikisi sınava 8 ve 4 gün kala, ötekiler son cumartesiler
 const kal=DENEMELER.map(d=>d[0]).filter(s=>!bitenN.includes(s)),gunler=[];
 if(N>=5)gunler.push(ek(SINAV_GUNU,-4));if(N>=10)gunler.unshift(ek(SINAV_GUNU,-8));
 const ilk=N>=18&&kal.includes('2021/1')?T.find((t,i)=>hs(t)&&i<7&&i>0)||T[1]:null;
 const orta=T.filter(t=>new Date(t+'T12:00').getDay()===6&&uz(t)>=14&&(!ilk||fark(ilk,t)>=7)).slice(-Math.max(0,p.den-gunler.length-(ilk?1:0)));
 gunler.unshift(...orta);
 const son=kal.filter(s=>s!=='2021/1'||!ilk).slice(-gunler.length),gs=gunler.slice(-son.length);
 if(ilk)dn[ilk]='2021/1';if(son.length)gs.forEach((t,i)=>dn[t]=son[i]);
 // derslere kalan yer
 const yer=T.map(t=>{const m=(p.ilk&&fark(bas,t)<14?p.ilk:p)[hs(t)?'h':'i'],b=uz(t);return dn[t]||dn[ek(t,-1)]||b<=(N<14?2:8)?0:p.id==='haftasonu'&&!hs(t)?(new Date(t+'T12:00').getDay()===3?1:0):m.d});
 let ders=DERS_SIRA.filter(d=>!bitenD.includes(d)),top=yer.reduce((a,b)=>a+b,0);const cikan=[];
 if(p.id==='haftasonu')for(let i=0;top<ders.length&&i<T.length;i++)if(!yer[i]&&!hs(T[i])&&!dn[T[i]]&&!dn[ek(T[i],-1)]&&uz(T[i])>(N<14?2:8)){yer[i]=1;top++}
 // gün azsa günde iki derse kadar çık, yine sığmazsa az soru getirenleri çıkar
 for(let i=0;top<ders.length&&i<T.length;i++)if(yer[i]===1){yer[i]=2;top++}
 for(const d of [...GEC,...[...DERS_SIRA].reverse()]){if(ders.length<=top)break;if(ders.includes(d)){ders=ders.filter(x=>x!==d);cikan.push(d)}}
 // fazla yer varsa pazar günleri tekrara ayrılır
 let bos=top-ders.length;for(let i=6;i<T.length&&bos>0;i++)if(new Date(T[i]+'T12:00').getDay()===0&&yer[i]&&yer[i]<=bos){bos-=yer[i];yer[i]=0}
 const zs=window.PLAN_SIRA,dondur=zs?.length?[...zs.slice(0,3),...zs.slice(0,2),...zs.slice(3)]:['ceviri','gramer','okuma','cloze','cumle','paragraf','alakasiz','zayif'];let di=0,bolum=0,faz='Başlangıç';
 const gun=T.map((t,i)=>{
  const m=(p.ilk&&i<14?p.ilk:p)[hs(t)?'h':'i'],b=uz(t),is=[],kn=b<=13?0:m.k;
  is.push({k:'kelime',n:kn,dk:b===1?20:kn?Math.max(15,Math.round(kn*1.5)):20});
  if(dn[t])is.push({k:'deneme',x:dn[t],dk:180});
  else{
   if(b>1)is.push({k:'gunluk',dk:10});
   let sb='zayif';
   if(dn[ek(t,-1)])is.push({k:'analiz',dk:60});
   else if(b<=2&&!bitenD.includes('son-tekrar'))is.push({k:'ders',x:'son-tekrar',dk:40});
   else if(yer[i]&&di<ders.length)for(let j=0;j<yer[i]&&di<ders.length;j++){const d=ders[di++];sb=soruBol(d);is.push({k:'ders',x:d,dk:40});if(DERS_SIRA.indexOf(d)>=22)faz='Soru tipleri';else if(DERS_SIRA.indexOf(d)>=4&&faz==='Başlangıç')faz='Temel'}
   else if(m.d||b<=8||di>=ders.length){is.push({k:'tekrar',dk:30});if(di>=ders.length)faz='Denemeler'}
   if(sb==='zayif'&&b>14)sb=dondur[bolum++%dondur.length];
   if(b>1)is.push({k:'soru',x:sb,n:m.s,dk:Math.round(m.s*1.75/5)*5});
   if(b>1)is.push({k:'yanlis',dk:15});
  }
  return {t,faz,is,dk:is.reduce((a,b)=>a+b.dk,0)};
 });
 return {gun,deneme:Object.fromEntries(Object.entries(dn).map(([t,s])=>[s,t])),cikan};
};
// seçim kartındaki özet
window.planOzet=(id,bas,bd,bn)=>{const {gun,deneme,cikan}=planKur(id,bas,bd,bn),o=f=>{const l=gun.filter(g=>f(g.t)&&!g.is.some(x=>x.k==='deneme'));return l.length?Math.round(l.reduce((a,g)=>a+g.dk,0)/l.length/15)/4:0},s=k=>gun.flatMap(g=>g.is).filter(x=>x.k===k);
 return {gun:gun.length,ici:o(t=>!hs(t)),sonu:o(hs),ders:new Set(s('ders').map(x=>x.x)).size,deneme:Object.keys(deneme).length,kelime:s('kelime').reduce((a,x)=>a+x.n,0),soru:s('soru').reduce((a,x)=>a+x.n,0),cikan}};
window.PLAN=[];
}
