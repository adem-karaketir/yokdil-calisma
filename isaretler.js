// İşaret motoru: metindeki işaret kelimelerini bulur. [desen, tür, Türkçe not]
// Türler: zit, sebep, sonuc, amac, kosul, ekle, zaman, cift, dikkat
window.ISARET_TUR = {zit:'Zıtlık',sebep:'Sebep',sonuc:'Sonuç',amac:'Amaç',kosul:'Koşul',ekle:'Ekleme, örnek',zaman:'Zaman',cift:'İkili kalıp',dikkat:'Kesinlik, olumsuzluk'};
window.ISARETLER = [
 // uzun kalıplar önce
 ['in spite of|despite the fact that|despite','zit','-e rağmen (arkasına isim gelir)'],
 ['on the other hand|on the contrary|by contrast|in contrast(?: to)?|contrary to','zit','öte yandan, aksine'],
 ['even though|although|though','zit','-e rağmen (arkasına cümle gelir)'],
 ['whereas|while','zit','-iken, oysa'],
 ['nevertheless|nonetheless|however','zit','ancak, yine de. However + sıfat ise "ne kadar ... olsa da"'],
 ['unlike|instead of|rather than|instead','zit','-in aksine, yerine'],
 ['regardless of|no matter','zit','-e bakmaksızın, ne olursa olsun'],
 ['even if','kosul','-se bile'],
 ['but|yet','zit','ama. yet olumsuz cümlede "henüz"'],
 ['due to|because of|owing to|on account of','sebep','-den dolayı (arkasına isim gelir)'],
 ['thanks to','sebep','sayesinde'],
 ['because|now that','sebep','çünkü, -dığı için (arkasına cümle gelir)'],
 ['as a result of','sebep','sonucunda (arkasına isim gelir)'],
 ['as a result|consequently|therefore|thus|hence|accordingly','sonuc','bu yüzden, sonuç olarak'],
 ['so that|in order that','amac','-sin diye'],
 ['in order to|so as to|with the aim of','amac','-mek için'],
 ['provided that|providing that|as long as|on condition that','kosul','şartıyla, -diği sürece'],
 ['unless','kosul','-medikçe'],
 ['in case of|in case','kosul','ihtimaline karşı, durumunda'],
 ['otherwise','kosul','aksi hâlde'],
 ['if','kosul','eğer, -se'],
 ['whether','cift','-ip -mediği. or ile eşleşir'],
 ['in addition to|in addition|moreover|furthermore|besides|as well as|along with','ekle','ayrıca, yanı sıra'],
 ['for example|for instance|such as','ekle','örneğin, gibi'],
 ['similarly|likewise','ekle','benzer şekilde'],
 ['over the (?:past|last)|for the (?:past|last)|in recent years|recently|so far|until now','zaman','have/has done isteyebilir'],
 ['since (?:the |then|its |their )?(?:\\d{4}s?|early|late|mid)?','zaman','tarih varsa "-den beri" (have/has done), cümle varsa çoğunlukla "çünkü"'],
 ['by the time','zaman','-diğinde çoktan. had done ya da will have done'],
 ['by (?:the )?(?:year |end of |early |late |mid-?)?\\d{4}s?|by the end of','zaman','geçmiş tarih: had done, gelecek tarih: will have done'],
 ['in (?:the )?(?:early |late |mid-?)?\\d{4}s?|in the \\d+(?:st|nd|rd|th) century|\\d+ (?:years|days|months) ago|ago|last (?:year|century|decade)','zaman','geçmiş zaman işareti (yıl geçmişteyse)'],
 ['as soon as|until|before|after|when|once','zaman','zaman bağlacı. Hemen yanındaki fiil will almaz'],
 ['during|throughout|within','zaman','boyunca, sırasında (arkasına isim gelir)'],
 ['currently|nowadays|today|now','zaman','şimdiki ya da geniş zaman işareti'],
 ['not only|but also|both|either|neither|nor','cift','ikili bağlaç. Eşini ara'],
 ['than','cift','karşılaştırma: more, less, -er, rather'],
 ['only|always|never|all|every|completely|entirely','dikkat','kesin ifade. Metinde de aynı kesinlik var mı?'],
 ['not|no|cannot|hardly|rarely|few|little|without','dikkat','olumsuzluk'],
 ['may|might|could|probably|perhaps|likely','dikkat','olasılık. Kesin değil'],
];
{
 const parca=window.ISARETLER.map(([d])=>'('+d.replace(/\((?!\?)/g,'(?:')+')').join('|');
 const re=new RegExp('(?<![A-Za-z-])(?:'+parca+')(?![A-Za-z])','gi');
 // metni [{x, tur?, not?}] parçalarına ayırır
 window.isaretle=function(s){const o=[];let son=0;for(const m of s.matchAll(re)){if(!m[0].trim())continue;const i=m.slice(1).findIndex(v=>v!==undefined);const uz=m[0].trimEnd().length;if(m.index>son)o.push({x:s.slice(son,m.index)});o.push({x:s.slice(m.index,m.index+uz),tur:window.ISARETLER[i][1],not:window.ISARETLER[i][2]});son=m.index+uz}if(son<s.length)o.push({x:s.slice(son)});return o};
}
