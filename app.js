const $=id=>document.getElementById(id),KEY='yd2';
let D={w:0,d:{},t:'light'};
try{Object.assign(D,JSON.parse(localStorage.getItem(KEY)))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){alert('Kayıt yapılamadı!')}};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const nf=(n,f=0)=>n.toLocaleString('tr-TR',{maximumFractionDigits:f});
let today=new Date(),sel=iso(today),ay=new Date(today.getFullYear(),today.getMonth(),1),acik=false,tab=0,geriGun=0,kur=null;
try{kur=JSON.parse(localStorage.getItem(KEY+'kur'))}catch(e){}

const cls=v=>'c'+String(v).replace('.','');
const butonlar=k=>[[0,'Yok'],[1,'1'],[1.5,'1,5'],[2,'2']].map(([v,t])=>`<button data-v="${v}" class="${cls(v)} ${D.d[k]?.v===v?'on':''}">${t}</button>`).join('')+'<button data-v="sil" style="grid-column:1/-1;padding:9px">Kaydı sil</button>';
const uzun=k=>new Date(k+'T12:00').toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'long'});
function ozet(t){
  const pre=iso(t).slice(0,8),r={top:0,tl:0,geldi:0,yok:0,m15:0,m2:0,gun:new Date(t.getFullYear(),t.getMonth()+1,0).getDate(),pre};
  for(let i=1;i<=r.gun;i++){const e=D.d[pre+String(i).padStart(2,'0')];if(!e)continue;r.top+=e.v;r.tl+=e.v*(e.w||D.w);e.v?r.geldi++:r.yok++;if(e.v==1.5)r.m15++;if(e.v==2)r.m2++}
  return r;
}
// Bugünden ay sonuna, izin günü olmayan ve kaydı girilmemiş günler
function kalanGun(){
  let n=0;const son=new Date(today.getFullYear(),today.getMonth()+1,0).getDate();
  for(let i=today.getDate();i<=son;i++){const d=new Date(today.getFullYear(),today.getMonth(),i);if(!(D.iz??'0').includes(d.getDay())&&!D.d[iso(d)])n++}
  return n;
}
const hizli=()=>{const d=new Date(today);d.setDate(d.getDate()-geriGun);return iso(d)};
function draw(){
  document.documentElement.dataset.t=D.t;
  const dark=D.t=='dark';
  $('tema').children[0].textContent=dark?'☾':'☀';
  $('tema').children[1].innerHTML=dark?'Koyu<br>mod':'Açık<br>mod';
  const euro=x=>kur?'€'+nf(x/kur.r):'kur yok';
  const b=ozet(today),kalan=kalanGun(),k0=hizli();
  $('gun0').textContent=uzun(k0)+(D.d[k0]?' · kaydedildi ✓':' · henüz girilmedi');
  $('sec0').innerHTML=butonlar(k0);
  $('bugun').className=geriGun?'':'on';$('dun').className=geriGun?'on':'';
  $('kalan').textContent=kalan;
  const fark=(D.h||0)-b.top;
  $('hdf').innerHTML=D.h?`<div class="row"><span>Hedef</span><strong>${nf(b.top,1)} / ${nf(D.h,1)}</strong></div><div class="bar"><i style="width:${Math.min(100,b.top/D.h*100)}%"></i></div><p>${fark<=0?'Hedef tamam, helal olsun.':kalan?`${nf(fark,1)} yevmiye kaldı. Kalan her iş günü ortalama ${nf(fark/kalan,2)} yapman lazım.${fark/kalan>2?' Bu ay yetişmesi zor görünüyor.':''}`:`${nf(fark,1)} yevmiye eksik, iş günü kalmadı.`}</p>`:'<p>Hedef koymak için ⚙️ simgesine dokun.</p>';
  $('para').innerHTML=acik?`${nf(b.tl)} ₺<small>Bu ay · ${euro(b.tl)}${kur?` · 1 € = ${nf(kur.r,2)} ₺ (${kur.t})`:''}</small>`:'•••••<small>Bu ayın kazancı için dokun</small>';

  const s=ozet(ay),pre=s.pre;
  $('ay').textContent=ay.toLocaleDateString('tr-TR',{month:'long',year:'numeric'});
  let h=['Pt','Sa','Ça','Pe','Cu','Ct','Pz'].map(x=>`<b>${x}</b>`).join('')+'<span></span>'.repeat((ay.getDay()+6)%7),g='';
  for(let i=1;i<=s.gun;i++){
    const k=pre+String(i).padStart(2,'0'),e=D.d[k];
    h+=`<button data-k="${k}" class="${e?cls(e.v):''} ${k==sel?'sec':''}">${i}<small>${e?nf(e.v,1):''}</small></button>`;
    g+=`<div><i class="${e?cls(e.v):''}" style="height:${e?Math.max(e.v*50,6):0}%"></i></div>`;
  }
  $('takvim').innerHTML=h;$('g1').innerHTML=g;
  $('gun').textContent=uzun(sel);$('sec').innerHTML=butonlar(sel);
  const rows=[['Toplam yevmiye',nf(s.top,1)],['Geldiğin gün',s.geldi],['Gelmediğin gün',s.yok],['1,5 mesai',s.m15+' gün'],['2 mesai',s.m2+' gün'],['Kazanç',acik?nf(s.tl)+' ₺':'•••']];
  if(pre==b.pre){const kayit=s.geldi+s.yok,tah=s.tl+(kayit?s.top/kayit:0)*kalan*D.w;rows.push(['Tahmini ay sonu',acik?`${nf(tah)} ₺<br>${euro(tah)}`:'•••'])}
  $('ist').innerHTML=rows.map(([x,y])=>`<dt>${x}</dt><dd>${y}</dd>`).join('');
  const aylar=[5,4,3,2,1,0].map(i=>{const d=new Date(ay.getFullYear(),ay.getMonth()-i,1);return[d.toLocaleDateString('tr-TR',{month:'short'}),ozet(d).top]});
  const max=Math.max(1,...aylar.map(x=>x[1]));
  $('g2').innerHTML=aylar.map(([ad,v])=>`<div>${nf(v,1)}<i class="c1" style="height:${v/max*70}%"></i>${ad}</div>`).join('');
  [0,1,2].forEach(i=>{$('p'+i).hidden=tab!=i;$('t'+i).className=tab==i?'on':''});
  $('aybar').hidden=!tab;
}
$('tema').onclick=()=>{D.t=D.t=='dark'?'light':'dark';save();draw()};
$('disli').onclick=()=>{$('ayar').hidden=!$('ayar').hidden;$('ucret').value=D.w||'';$('hedef').value=D.h||'';$('izin').value=D.iz??'0'};
$('kaydet').onclick=()=>{
  const w=Math.max(0,+$('ucret').value||0),bas=iso(today).slice(0,8)+'01';
  for(const k in D.d){const e=D.d[k];if(k>=bas)e.w=w;else if(!e.w)e.w=D.w||w}
  D.w=w;D.h=Math.max(0,+$('hedef').value||0);D.iz=$('izin').value;save();$('ayar').hidden=true;draw();
};
$('para').onclick=()=>{acik=!acik;draw()};
$('geri').onclick=()=>{ay.setMonth(ay.getMonth()-1);sel=iso(ay);draw()};
$('ileri').onclick=()=>{ay.setMonth(ay.getMonth()+1);sel=iso(ay);draw()};
$('t0').onclick=()=>{tab=0;draw()};$('t1').onclick=()=>{tab=1;draw()};$('t2').onclick=()=>{tab=2;draw()};
$('bugun').onclick=()=>{geriGun=0;draw()};$('dun').onclick=()=>{geriGun=1;draw()};
$('takvim').onclick=e=>{const b=e.target.closest('[data-k]');if(b){sel=b.dataset.k;draw()}};
const yaz=(e,k)=>{const v=e.target.dataset.v;if(v==null)return;if(v=='sil')delete D.d[k];else D.d[k]={v:+v,w:D.d[k]?.w||D.w};save();draw()};
$('sec').onclick=e=>yaz(e,sel);$('sec0').onclick=e=>yaz(e,hizli());
$('yedek').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(D)],{type:'application/json'}));a.download=`yevmiye-yedek-${iso(new Date())}.json`;a.click()};
$('yukle').onclick=()=>$('dosya').click();
$('dosya').onchange=async e=>{try{
  const x=JSON.parse(await e.target.files[0].text()),d={};
  for(const k in x.d)if(/^\d{4}-\d\d-\d\d$/.test(k))d[k]={v:+x.d[k].v||0,w:+x.d[k].w||0};
  if(!x.d)throw 0;
  if(confirm('Mevcut kayıtların yerine yedek yüklensin mi?')){D={w:+x.w||0,h:+x.h||0,iz:['0','06','x'].includes(x.iz)?x.iz:'0',d,t:D.t};save();draw()}
}catch(err){alert('Bu dosya geçerli bir yedek değil.')}e.target.value=''};
// Uygulamaya her dönüşte kazanç gizlenir
document.addEventListener('visibilitychange',()=>{if(document.hidden){acik=false}else{today=new Date();draw()}});
draw();
fetch('https://api.frankfurter.dev/v1/latest?from=EUR&to=TRY').then(r=>r.json()).then(j=>{kur={r:j.rates.TRY,t:j.date.split('-').reverse().join('.')};try{localStorage.setItem(KEY+'kur',JSON.stringify(kur))}catch(e){}draw()}).catch(()=>{});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
