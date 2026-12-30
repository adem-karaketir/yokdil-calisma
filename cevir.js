// Dil seçeneği. Türkçe varsayılan. İngilizcede ekrana basılan Türkçe yazılar en.js sözlüğüyle değişir.
// İngilizce soru metinleri, çeviri şıkları ve kelimelerin Türkçe anlamları olduğu gibi kalır.
{
let d=null;try{d=localStorage.getItem('yd-dil')}catch{}
window.DIL=d||window.DIL_ILK||'tr';
window.dilYap=x=>{window.DIL=x;document.documentElement.lang=x;try{localStorage.setItem('yd-dil',x)}catch{}};
document.documentElement.lang=DIL;
{
 for(const[,t,e]of SIKLAR)EN[t]=e;for(const k in KURALLAR)EN[KURALLAR[k][0]]=KURALLAR[k][1];
 const s=(n,x)=>`${n} ${x}${+n===1?'':'s'}`;
 // birleşik yazılar: [desen, karşılık]. Parçalar yeniden sözlükten geçer.
 const K=[
 [/^(\S+) sınavı (\d+)\. soru$/,m=>`Exam ${m[1]}, question ${m[2]}`],[/^(?:Elenen: ([A-E, ]+)\. )?Cevap: ([A-E])$/,m=>`${m[1]?`Ruled out: ${m[1]}. `:''}Answer: ${m[2]}`],
 [/^(\d+) taktik\. Her birinin altında .*?(, bir örnek soru)? ve kaç soruda.*$/,m=>`${m[1]} tactics. Under each one you see what to look for, what to do${m[2]?', an example question':''} and how often it held.`],
 [/^(?:(Zayıf kuralların): )?(\d+) kural tekrar bekliyor$/,m=>`${m[1]?'Your weak rules: ':''}${s(m[2],'rule')} to review`], [/^Doğrusu: (.*)$/,m=>`Answer: ${m[1]}`],[/^Ek deneme: (\S+)$/,m=>`Extra mock exam: ${m[1]}`],
 [/^Soruları Soru bölümünde de var, (\d+) tanesini çözdün(?:, (\d+) soru \(kalanı taramada okunamadı\))?$/,m=>`The questions are also in Questions, you have answered ${m[1]}${m[2]?`. ${m[2]} questions (the rest could not be read in the scan)`:''}`],
 [/^(\d+) doğru gerekir$/,m=>`${m[1]} correct answers needed`],[/^Hedefin (\d+) puan$/,m=>`Your target is ${m[1]} points`],[/^(\d+) puan böyle görünüyor$/,m=>`This is what a score of ${m[1]} looks like`],[/^(\d+) için doğru$/,m=>`Correct for ${m[1]}`],
 [/^Dolu daireler beklenen doğruların, koyu çerçeveler (\d+) için gerekenler\.$/,m=>`Filled circles are your expected correct answers, dark outlines are what ${m[1]} needs.`],[/^Kırmızı çizgi (\d+) puan için gereken orandır\.$/,m=>`The red line is the rate needed for a score of ${m[1]}.`],
 [/^Sınavın haritası: (\d+) doğru nereden gelir$/,m=>`Exam map: where ${m[1]} correct answers come from`],[/^80 soru, 180 dakika, yanlış doğruyu götürmüyor\. (\d+) puan için (\d+) doğru gerekiyor\.$/,m=>`80 questions, 180 minutes, no penalty for wrong answers. A score of ${m[1]} needs ${m[2]} correct answers.`],
 [/^(\d+) soru çöz$/,m=>`Answer ${s(m[1],'question')}`], [/^(\d+) soru$/,m=>s(m[1],'question')],[/^(.*), benzer soru$/,m=>`${T(m[1])}, similar question`],
 [/^80 soru, 180 dakika\. Her doğru.* (\d+) puan için (\d+) doğru gerekir\.$/,m=>`80 questions, 180 minutes. Each correct answer is worth 1.25 points and wrong answers cost nothing. A score of ${m[1]} needs ${m[2]} correct answers.`],
 [/^([\d.,]+) saat$/,m=>`${m[1]} h`],[/^Planın: (.*)$/,m=>`Your plan: ${T(m[1])}`],[/^(\d+) seçenek var\. Takvim, .*$/,m=>`There are ${m[1]} options. The calendar is built from the day you start until the exam.`],
 [/^Bugün başlarsan (\d+) gün, (\d+) ders, (\d+) deneme\.$/,m=>`If you start today: ${s(m[1],'day')}, ${s(m[2],'lesson')}, ${s(m[3],'mock exam')}.`],
 [/^Kalan güne (\d+) ders sığmıyor\..*$/,m=>`${s(m[1],'lesson')} will not fit in the days left. Those that bring the fewest questions stay out of the calendar; you can still open them from the lessons.`],
 [/^Sınava (\d+) gün$/,m=>`${s(m[1],'day')} to the exam`],[/^(\d+) gündür ara vermedin$/,m=>`${m[1]} days in a row`],
 [/^(\d+) görev bitti, sıradaki:$/,m=>`${s(m[1],'task')} done, next:`],[/^(.*), yaklaşık (\d+) dakika$/,m=>`${T(m[1])}, about ${m[2]} minutes`],
 [/^Yarın: (.*)\.$/,m=>`Tomorrow: ${m[1]}.`],[/^Biraz daha: (.*)$/,m=>`A little more: ${T(m[1])}`],
 [/^Tahmini puanın (\d+)$/,m=>`Your estimated score is ${m[1]}`],[/^(\S+) denemesi$/,m=>`Mock exam ${m[1]}`],[/^(\S+) denemesi sürüyor$/,m=>`Mock exam ${m[1]} is open`],[/^(\S+) denemesi: (\d+) puan$/,m=>`Mock exam ${m[1]}: ${m[2]} points`],
 [/^(\d+) dk$/,m=>`${m[1]} min`],[/^([\d.,]+) sa$/,m=>`${m[1]} h`],
 [/^(\d+) yeni kelime ve bugünkü tekrarlar$/,m=>`${m[1]} new words and today's reviews`],[/^En zayıf bölümün: (.*) soruları$/,m=>`Your weakest section: ${T(m[1])} questions`],[/^En zayıf bölümün: (.*)$/,m=>`Your weakest section: ${T(m[1])}`],
 [/^(\d+) soru, bugün (\d+) çözüldü$/,m=>`${m[1]} questions, ${m[2]} answered today`],[/^(\d+) soru tekrar bekliyor$/,m=>`${s(m[1],'question')} waiting for review`],
 [/^(.*): (bitti|bitmedi)$/,m=>`${T(m[1])}: ${m[2]==='bitti'?'done':'not done'}`],
 [/^(\d+)\/(\d+) ders bitti, sıradaki:$/,m=>`${m[1]}/${m[2]} lessons done, next:`],[/^Dersi aç, (\d+) dakika$/,m=>`Open the lesson, ${m[1]} minutes`],[/^Dersi aç: (.*)$/,m=>`Open the lesson: ${T(m[1])}`],[/^Sıradaki ders: (.*)$/,m=>`Next lesson: ${T(m[1])}`],[/^Bu kuralın dersi: (.*)$/,m=>`Lesson for this rule: ${T(m[1])}`],
 [/^(Doğru|Yanlış)\. (.*)$/s,m=>`${m[1]==='Doğru'?'Correct':'Wrong'}. ${T(m[2])}`],[/^Yanlış\. Doğru cevap ([A-E])$/,m=>`Wrong. The answer is ${m[1]}`],[/^Doğru cevap ([A-E])$/,m=>`The answer is ${m[1]}`],[/^Doğrusu ([A-E])$/,m=>`Answer: ${m[1]}`],
 [/^Bitti: (\d+)\/(\d+) doğru\.$/,m=>`Finished: ${m[1]}/${m[2]} correct.`],[/^Bitirdiğin derslerden karışık (\d+) soru\.$/,m=>`${m[1]} mixed questions from the lessons you finished.`],
 [/^(\d+)\/(\d+) \(%(\d+)\)$/,m=>`${m[1]}/${m[2]} (${m[3]}%)`],
 [/^Bu bir eleme taktiği: “tuttu”, doğru cevabın elenmediği soru demek\. Rastgele elesen yüzde (\d+) tutardı\.(?: Kalan şıklardan tahminle seçersen doğru bilme oranın yaklaşık yüzde (\d+)\.)?$/,m=>`This is an elimination tactic: “worked” means the correct answer was not ruled out. Ruling out at random would work ${m[1]}% of the time.${m[2]?` If you guess among the remaining options, you are right about ${m[2]}% of the time.`:''}`],
 [/^Bu taktiğin (\d+) gerçek sorusunu çöz$/,m=>`Answer the ${m[1]} real questions for this tactic`],
 [/^(\d+) kelime, 12 sınavın ilk altı sorusundan$/,m=>`${m[1]} words from the first six questions of 12 exams`],[/^(\d+) kelimeden (\d+) tanesini gördün$/,m=>`You have seen ${m[2]} of ${m[1]} words`],
 [/^Çıkmış sınavlardan (\d+) kelime, önem sırasıyla\. Yeni kelimede.*$/s,m=>`${m[1]} words from past exams, in order of importance. With a new word, you first guess the meaning. After that, the same word is asked in a different activity each time, and less often as you get to know it.`],
 [/^Fen metinlerinde çok geçen (\d+) kelime.*$/s,m=>`${m[1]} words that are frequent in science texts, in order of importance. The meanings are in Turkish.`],
 [/^(\d+) tekrar ve (\d+) yeni kelime$/,m=>`${s(m[1],'review')} and ${s(m[2],'new word')}`],[/^(\d+) tekrar$/,m=>s(m[1],'review')],[/^(\d+) yeni kelime$/,m=>s(m[1],'new word')],
 [/^(\d+) kelimenin (\d+) tanesi görüldü, (\d+) tanesi sağlam$/,m=>`${m[2]} of ${m[1]} words seen, ${m[3]} known well`],[/^(\d+) sağlam$/,m=>`${m[1]} known well`],[/^(\d+) öğreniliyor$/,m=>`${m[1]} being learned`],[/^(\d+) sırada$/,m=>`${m[1]} to come`],
 [/^(\d+) doğru, (\d+) yanlış$/,m=>`${m[1]} correct, ${m[2]} wrong`],[/^(\d+) soruda (\d+) doğru$/,m=>`${m[2]} correct out of ${m[1]}`],
 [/^Deneme olarak ayrılan.*Şu an (\d+) soru açık\.$/s,m=>`Questions from the exams kept as mock exams are added here once you finish that mock exam. ${m[1]} questions are open now.`],
 [/^Yanlış defteri, (\d+) soru$/,m=>`Mistakes list, ${s(m[1],'question')}`],[/^Sıradaki (\S+), (.*)$/,m=>`Next: ${m[1]}, ${T(m[2])}`],[/^İpucusuz ilk denemede yüzde (\d+) doğru$/,m=>`${m[1]}% correct on the first try without hints`],[/^(\d+)\/(\d+) çözüldü$/,m=>`${m[1]}/${m[2]} answered`],
 [/^([A-E]) şıkkını (ele|geri al)$/,m=>m[2]==='ele'?`Rule out option ${m[1]}`:`Bring back option ${m[1]}`],
 [/^(.*), (\S+) sınavı (\d+)\. soru$/,m=>`${T(m[1])}, exam ${m[2]}, question ${m[3]}`],[/^(.*), (\d+)\. soru$/,m=>`${T(m[1])}, question ${m[2]}`],[/^Soru (\d+), (doğru|yanlış|işaretli|boş)$/,m=>`Question ${m[1]}, ${{doğru:'correct',yanlış:'wrong',işaretli:'marked',boş:'blank'}[m[2]]}`],[/^Soru (\d+), (.*)$/,m=>`Question ${m[1]}, ${T(m[2])}`],
 [/^\((\d+) sınavda (\d+) sorunun (\d+) tanesinde doğru cevap kalan şıklardaydı\)$/,m=>`(the correct answer was among the remaining options in ${m[3]} of ${m[2]} questions in 12 exams)`],[/^\((\d+) sınavda (\d+) sorunun (\d+) tanesinde doğru çıktı\)$/,m=>`(right in ${m[3]} of ${m[2]} questions in 12 exams)`],
 [/^Buna bağlı eleme taktiğinde 12 sınavdaki (\d+) sorunun (\d+) tanesinde doğru cevap kalan şıklardaydı\.( Bu soruda yanıltıyor, açıklamaya bak\.)?$/,m=>`With the related elimination tactic, the correct answer was among the remaining options in ${m[2]} of ${m[1]} questions in 12 exams.${m[3]?' It misleads on this question, see the explanation.':''}`],
 [/^12 sınavda denendiği (\d+) sorunun (?:(\d+) tanesinde|hepsinde) tuttu\.( Bu soruda yanıltıyor, açıklamaya bak\.)?$/,m=>`It worked on ${m[2]?`${m[2]} of ${m[1]}`:`all ${m[1]}`} questions it was tested on in 12 exams.${m[3]?' It misleads on this question, see the explanation.':''}`],
 [/^: (.*)$/s,m=>`: ${T(m[1])}`],[/^(.*) çalış$/,m=>`Study ${T(m[1]).toLowerCase()}`],
 [/^(\d+) soru işaretli, (\d+) dakika kaldı\.$/,m=>`${m[1]} questions marked, ${m[2]} minutes left.`],[/^(\d+)\. deneme$/,m=>`Mock exam ${m[1]}`],[/^(Seviye denemesi|Son deneme|\d+\. deneme): (\S+)$/,m=>`${T(m[1])}: ${m[2]}`],[/^(.*), (\d+) soru \(kalanı taramada okunamadı\)$/,m=>`${m[1]}, ${m[2]} questions (the rest could not be read in the scan)`],[/^(\d+) puan$/,m=>`${m[1]} points`],
 [/^Bu deneme (.*) için saklanıyor\..*$/,m=>`This mock exam is kept for ${m[1]}. If you take it now, it may not show your real level on that day.`],[/^(\d+) soru boş\. .*$/s,m=>`${s(m[1],'question')} blank. Wrong answers cost nothing, so do not leave blanks. When you finish, the answers and the report open.`],
 [/^(\d+) sorudan (\d+) doğru, (\d+) dakika\.( Puan, okunabilen sorulara oranlandı\.)? Hedefe en uzak bölümlerin: (.*?)(?: ve (.*))?\.$/,m=>`${m[2]} correct out of ${m[1]}, ${m[3]} minutes.${m[4]?' The score is scaled to the questions that could be read.':''} Sections furthest from your target: ${T(m[5])}${m[6]?' and '+T(m[6]):''}.`],
 [/^(.*), çalıştın(, deneme günü)?(, sınav günü)?$/,m=>`${m[1]}, you studied${m[2]?', mock exam day':''}${m[3]?', exam day':''}`],[/^(.*), deneme günü$/,m=>`${m[1]}, mock exam day`],[/^(.*), sınav günü$/,m=>`${m[1]}, exam day`],[/^(.*) \(bugün\)$/,m=>`${m[1]} (today)`],
 [/^(.*) yarın kartlarında çıkacak\.$/,m=>`${m[1]} will appear in your cards tomorrow.`],
 [/^(Zıtlık|Sebep|Sonuç|Amaç|Koşul|Ekleme, örnek|Zaman|İkili kalıp|Kesinlik, olumsuzluk): (.*)$/s,m=>`${T(m[1])}: ${T(m[2])}`],
 [/^(.*) soruları$/,m=>`${T(m[1])} questions`],[/^(.*) \(bu soruda yanıltıyor\)$/,m=>`${T(m[1])} (misleads on this question)`]];
 const L=x=>x.split(', ').map(T).join(', ');
 function T(x){
  if(Object.hasOwn(EN,x))return EN[x];
  for(const[r,f]of K){const m=x.match(r);if(m)return f(m)}
  if(x.includes('; ')){const p=x.split('; '),c=p.map(T);if(c.some((v,i)=>v!==p[i]))return c.join('; ')}
  if(x.includes(', ')){const c=L(x);if(c!==x&&x.split(', ').every(p=>T(p)!==p))return c}
  return x;
 }
 window.CV=x=>DIL==='en'?T(x):x;
 const HAM='[data-ham],.en,.kel,mark,script,style',OZ=['aria-label','title','data-l'],son=new WeakMap();
 const yazi=n=>{if(son.get(n)===n.data||n.parentElement?.closest(HAM))return;const t=n.data.trim();if(!t||!/\p{L}|%/u.test(t))return;const y=(n.parentElement?.closest('#menu a')&&{Kelime:'Words',Deneme:'Exams'}[t])||T(t);if(y!==t){n.data=n.data.replace(t,()=>y)}son.set(n,n.data)};
 const oz=e=>{for(const a of OZ){const v=e.getAttribute(a);if(v){const y=T(v);if(y!==v)e.setAttribute(a,y)}}};
 window.CEVIR=k=>{if(DIL!=='en')return;if(k.nodeType===3)return yazi(k);if(k.nodeType!==1)return;const w=document.createTreeWalker(k,5);for(let n=k;n;n=w.nextNode())n.nodeType===3?yazi(n):oz(n)};
 new MutationObserver(l=>{if(DIL==='en')for(const m of l)m.type==='childList'?m.addedNodes.forEach(CEVIR):m.type==='attributes'?oz(m.target):yazi(m.target)}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:OZ});
 CEVIR(document.body);
}
}
