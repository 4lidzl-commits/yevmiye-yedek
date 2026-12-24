const $=id=>document.getElementById(id),KEY='yd2';
let D={w:0,d:{},t:'light'};
try{Object.assign(D,JSON.parse(localStorage.getItem(KEY)))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){alert('Kayıt yapılamadı!')}};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const nf=(n,f=0)=>n.toLocaleString('tr-TR',{maximumFractionDigits:f});
let today=new Date(),sel=iso(today),ay=new Date(today.getFullYear(),today.getMonth(),1),acik=false,tab=0,kur=null;
try{kur=JSON.parse(localStorage.getItem(KEY+'kur'))}catch(e){}

function draw(){
  document.documentElement.dataset.t=D.t;
  const dark=D.t=='dark';
  $('tema').children[0].textContent=dark?'☾':'☀';
  $('tema').children[1].innerHTML=dark?'Koyu<br>mod':'Açık<br>mod';
  const y=ay.getFullYear(),m=ay.getMonth(),n=new Date(y,m+1,0).getDate(),pre=iso(ay).slice(0,8);
  $('ay').textContent=ay.toLocaleDateString('tr-TR',{month:'long',year:'numeric'});
  let h=['Pt','Sa','Ça','Pe','Cu','Ct','Pz'].map(x=>`<b>${x}</b>`).join('')+'<span></span>'.repeat((ay.getDay()+6)%7);
  let top=0,tl=0,geldi=0,yok=0,mesai=0,gunler=[];
  for(let i=1;i<=n;i++){
    const k=pre+String(i).padStart(2,'0'),e=D.d[k];
    if(e){gunler.push(i);top+=e.v;tl+=e.v*(e.w||D.w);e.v?geldi++:yok++;if(e.v>1)mesai++}
    h+=`<button data-k="${k}" class="${e?(e.v?'v':'z'):''} ${k==sel?'sec':''}">${i}<small>${e?nf(e.v,1):''}</small></button>`;
  }
  $('takvim').innerHTML=h;
  $('gun').textContent=new Date(sel+'T12:00').toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'long'});
  $('sec').innerHTML=[[0,'Yok'],[1,'1'],[1.5,'1,5'],[2,'2']].map(([v,t])=>`<button data-v="${v}" class="${D.d[sel]?.v===v?'on':''}">${t}</button>`).join('')+'<button data-v="sil" style="grid-column:1/-1">Bu günü sil</button>';
  const euro=x=>kur?'€'+nf(x/kur.r):'kur yok';
  $('para').innerHTML=acik?`${nf(tl)} ₺<small>${euro(tl)}${kur?` · 1 € = ${nf(kur.r,2)} ₺ (${kur.t})`:''}</small>`:'•••••<small>Kazancı görmek için dokun</small>';
  // Tahmin: kayıtlı ilk ve son gün arası takvim günü ortalaması, ayın kalanına yayılır
  let tahmin=tl;
  const buAy=pre==iso(today).slice(0,8);
  if(buAy&&gunler.length){const son=gunler.at(-1),aralik=son-gunler[0]+1;tahmin=tl+tl/aralik*(n-son)}
  const rows=[['Toplam yevmiye',nf(top,1)],['Geldiğin gün',geldi],['Gelmediğin gün',yok],['Mesaili gün',mesai],['Kazanç',acik?nf(tl)+' ₺':'•••']];
  if(buAy)rows.push(['Tahmini ay sonu',acik?`${nf(tahmin)} ₺<br>${euro(tahmin)}`:'•••']);
  $('ist').innerHTML=rows.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');
  $('defter').hidden=tab!=0;$('rapor').hidden=tab!=1;
  $('t0').className=tab?'':'on';$('t1').className=tab?'on':'';
}
$('tema').onclick=()=>{D.t=D.t=='dark'?'light':'dark';save();draw()};
$('disli').onclick=()=>{$('ayar').hidden=!$('ayar').hidden;$('ucret').value=D.w||''};
$('kaydet').onclick=()=>{
  const w=Math.max(0,+$('ucret').value||0),bas=iso(today).slice(0,8)+'01';
  for(const k in D.d){const e=D.d[k];if(k>=bas)e.w=w;else if(!e.w)e.w=D.w||w}
  D.w=w;save();$('ayar').hidden=true;draw();
};
$('para').onclick=()=>{acik=!acik;draw()};
$('geri').onclick=()=>{ay.setMonth(ay.getMonth()-1);sel=iso(ay);draw()};
$('ileri').onclick=()=>{ay.setMonth(ay.getMonth()+1);sel=iso(ay);draw()};
$('t0').onclick=()=>{tab=0;draw()};$('t1').onclick=()=>{tab=1;draw()};
$('takvim').onclick=e=>{const b=e.target.closest('[data-k]');if(b){sel=b.dataset.k;draw()}};
$('sec').onclick=e=>{const v=e.target.dataset.v;if(v==null)return;if(v=='sil')delete D.d[sel];else D.d[sel]={v:+v,w:D.d[sel]?.w||D.w};save();draw()};
$('yedek').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(D)],{type:'application/json'}));a.download=`yevmiye-yedek-${iso(new Date())}.json`;a.click()};
$('yukle').onclick=()=>$('dosya').click();
$('dosya').onchange=async e=>{try{
  const x=JSON.parse(await e.target.files[0].text()),d={};
  for(const k in x.d)if(/^\d{4}-\d\d-\d\d$/.test(k))d[k]={v:+x.d[k].v||0,w:+x.d[k].w||0};
  if(!x.d)throw 0;
  if(confirm('Mevcut kayıtların yerine yedek yüklensin mi?')){D={w:+x.w||0,d,t:D.t};save();draw()}
}catch(err){alert('Bu dosya geçerli bir yedek değil.')}e.target.value=''};
// Uygulamaya her dönüşte kazanç gizlenir
document.addEventListener('visibilitychange',()=>{if(document.hidden){acik=false}else{today=new Date();draw()}});
draw();
fetch('https://api.frankfurter.dev/v1/latest?from=EUR&to=TRY').then(r=>r.json()).then(j=>{kur={r:j.rates.TRY,t:j.date.split('-').reverse().join('.')};try{localStorage.setItem(KEY+'kur',JSON.stringify(kur))}catch(e){}draw()}).catch(()=>{});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
