// Gündüz / gece. Açılış beyazdır, telefonun gece ayarına bakılmaz; yalnız düğme değiştirir ve seçim hatırlanır.
{
const K=document.documentElement;let g=false;try{g=localStorage.getItem('yd-gece')==='1'}catch{}
window.GECE=g;
window.geceYap=x=>{
 window.GECE=!!x;K.toggleAttribute('data-gece',GECE);
 document.querySelector('meta[name=theme-color]').content=GECE?'#15181b':'#ffffff';
 try{localStorage.setItem('yd-gece',GECE?'1':'0')}catch{}
};
geceYap(g);
}
