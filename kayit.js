// Site kaydı: ilerleme kullanıcı adıyla açılan hesapta durur. Bağlantı yoksa değişiklikler bu cihazda bekler, sonra gönderilir.
{
const ADLAR=['cevap','kelime','ders','gun','deneme','ayar'],O=window.OTURUM,EK=':'+O.ad;
const oku=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const yaz=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
const birlestir=(a,b)=>{const o={...a};for(const k in b)o[k]=obj(b[k])&&obj(o[k])?birlestir(o[k],b[k]):b[k];return o};
const veri={},bekle=oku('yd-bekle'+EK)||{},yaziyor={};
const kopya=oku('yd-kopya'+EK)||{};
for(const a of ADLAR)veri[a]=birlestir(kopya[a]||{},bekle[a]||{});
let durum='okunuyor',dinle=()=>{},zam=null,sonOku=0;
const setDurum=d=>{if(durum!==d){durum=d;dinle('durum')}};
const kopyala=()=>yaz('yd-kopya'+EK,veri);
const al=(a,v)=>{veri[a]=birlestir(v||{},bekle[a]||{});kopyala()};
async function gonder(a,deneme=0){
 if(yaziyor[a]||!bekle[a])return;
 // gönderilen parça yanıt gelene kadar "bekle" içinde de kalır, sayfa kapanırsa kaybolmaz
 const p=JSON.stringify(bekle[a]);yaziyor[a]=true;setDurum('yaziyor');
 try{
  const y=await SUNUCU({is:'yaz',belge:a,yama:bekle[a]});
  if(JSON.stringify(bekle[a])===p)delete bekle[a];
  yaz('yd-bekle'+EK,bekle);al(a,y.veri);yaziyor[a]=false;
  if(bekle[a])gonder(a);else if(!Object.keys(bekle).length)setDurum('esit');
 }catch(e){
  yaziyor[a]=false;setDurum('bekliyor');
  if(e.kod===401)return GIRISE('oturum');
  if(deneme<5)setTimeout(()=>gonder(a,deneme+1),2000*2**deneme+Math.random()*1000);
 }
}
const hepsi=()=>Promise.all(Object.keys(bekle).map(a=>gonder(a)));
async function tazele(){
 sonOku=Date.now();
 try{const y=await SUNUCU({is:'oku'});for(const a of ADLAR)if(!yaziyor[a])al(a,y.veri[a]);
  if(!Object.keys(bekle).length)setDurum('esit');dinle('veri');hepsi()}
 catch(e){if(e.kod===401)return GIRISE('oturum');setDurum('bekliyor')}
}
window.KAYIT={
 veri,
 get durum(){return durum},
 get bekleyen(){return Object.keys(bekle).length},
 dinle(f){dinle=f},
 degis(a,yama){veri[a]=birlestir(veri[a],yama);bekle[a]=birlestir(bekle[a]||{},yama);yaz('yd-bekle'+EK,bekle);kopyala();clearTimeout(zam);zam=setTimeout(hepsi,900)},
 gonder:hepsi,
 async bagla(){
  if(O.veri){for(const a of ADLAR)al(a,O.veri[a]);delete O.veri;sonOku=Date.now();setDurum(Object.keys(bekle).length?'yaziyor':'esit');dinle('veri');hepsi()}
  else await tazele();
 }
};
addEventListener('online',tazele);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')hepsi();else if(Date.now()-sonOku>15000)tazele()});
}
