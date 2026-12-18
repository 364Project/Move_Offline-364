// MOVE 364 - studio.js v59 - FULL BARU - 3 LAYER MISAH, PUTAR 360, DOWNLOAD = PREVIEW, TRANSPARAN!
let list = [
  {id:'dotted', nama:'Template 1: Rute + Titik-Titik'},
  {id:'vertikal', nama:'Template 2: Data Vertikal'},
  {id:'tumpuk', nama:'Template 3: Data Numpuk'},
  {id:'pill', nama:'Template 4: Pill Kapsul'},
  {id:'atas', nama:'Template 5: Data Atas'},
];
let idx = 0;
let DATA = {jarak:'10.87', waktu:'51:22', pace:"4'44", elev:'192', kecepatan:'12.7'};
let layers = {
  rute:{x:50,y:35,w:70,r:0,el:'layerRute'},
  data:{x:50,y:68,w:80,r:0,el:'layerData'},
  logo:{x:50,y:88,w:18,r:0,el:'layerLogo'},
};
let aktif = 'rute';
let RUTE_PATH = 'M40,300 C80,220 110,260 140,180 C170,100 210,150 230,80 C250,30 280,60 300,30 C320,10 350,50 330,90 C310,130 260,140 240,200 C220,260 180,300 150,340 C120,380 90,360 60,380';
function isOn(id){ let e=document.getElementById(id); return e ? e.checked : true; }
function loadData(){
  try{
    let d = JSON.parse(localStorage.getItem('last364')||'null');
    if(d && d.jarak){ DATA.jarak=Number(d.jarak).toFixed(2); DATA.waktu=d.waktu||DATA.waktu; DATA.pace=d.pace||DATA.pace; DATA.elev=d.elev||d.elevasi||DATA.elev; document.getElementById('infoDataTerakhir').textContent='Pakai data GPS terakhir: '+DATA.jarak+' km'; }
    else document.getElementById('infoDataTerakhir').textContent='Pakai data contoh 10.87 km.';
  }catch(e){}
  document.getElementById('valJarak').textContent=DATA.jarak+' km';
  document.getElementById('valWaktu').textContent=DATA.waktu;
  document.getElementById('valPace').textContent=DATA.pace+' /km';
  document.getElementById('valElev').textContent=DATA.elev+' m';
}
function updateLayer(nama){
  let L=layers[nama]; let el=document.getElementById(L.el);
  el.style.left=L.x+'%'; el.style.top=L.y+'%'; el.style.width=L.w+'%';
  el.style.transform='translate(-50%,-50%) rotate('+L.r+'deg)';
  el.style.outline = (nama===aktif) ? '2px dashed #00E676' : 'none';
  if(nama==='rute' && !isOn('tglRute')) el.style.display='none';
  else if(nama==='logo' && !isOn('tglWatermark')) el.style.display='none';
  else el.style.display='block';
  if(nama===aktif){
    document.getElementById('txtLayerAktif').textContent=nama.toUpperCase();
    document.getElementById('txtDerajat').textContent=Math.round(L.r)+'°';
    document.getElementById('txtUkuran').textContent=Math.round(L.w)+'%';
    document.getElementById('sliderUkuran').value=L.w;
    document.getElementById('sliderPutar').value=((L.r%360)+360)%360;
    document.getElementById('labelPutar').textContent=Math.round(L.r)+'°';
  }
}
function updateSemua(){ updateLayer('rute'); updateLayer('data'); updateLayer('logo'); }
function pilihLayer(nama){ aktif=nama; updateSemua(); }
function renderSemua(){
  let t=list[idx];
  document.getElementById('txtTemplateInfo').textContent=(idx+1)+' / '+list.length;
  document.getElementById('txtTemplateNama').textContent=t.nama;
  document.getElementById('dotTemplate').textContent=list.map(function(_,i){ return i===idx?'●':'○'; }).join(' ');
  document.getElementById('isiRute').innerHTML = '<svg viewBox="0 0 400 420" style="width:100%;height:auto;display:block"><path d="'+RUTE_PATH+'" fill="none" stroke="#00E676" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  let dataHTML='';
  if(t.id==='dotted'){
    if(isOn('tglJarak')) dataHTML+='<div style="display:flex;justify-content:space-between;padding:4px 0"><span>Jarak</span><span>........ '+DATA.jarak+' km</span></div>';
    if(isOn('tglElev')) dataHTML+='<div style="display:flex;justify-content:space-between;padding:4px 0"><span>Elev.</span><span>........ '+DATA.elev+' m</span></div>';
    if(isOn('tglWaktu')) dataHTML+='<div style="display:flex;justify-content:space-between;padding:4px 0"><span>Waktu</span><span>........ '+DATA.waktu+'</span></div>';
    if(isOn('tglPace')) dataHTML+='<div style="display:flex;justify-content:space-between;padding:4px 0"><span>Pace</span><span>........ '+DATA.pace+'</span></div>';
  } else if(t.id==='pill'){
    if(isOn('tglJarak')) dataHTML+='<span style="display:inline-block;border:1.5px solid #fff;border-radius:999px;padding:6px 10px;margin:3px;font-size:12px;font-weight:700">JARAK '+DATA.jarak+' KM</span>';
    if(isOn('tglElev')) dataHTML+='<span style="display:inline-block;border:1.5px solid #fff;border-radius:999px;padding:6px 10px;margin:3px;font-size:12px;font-weight:700">ELEV '+DATA.elev+' M</span>';
    if(isOn('tglWaktu')) dataHTML+='<span style="display:inline-block;border:1.5px solid #fff;border-radius:999px;padding:6px 10px;margin:3px;font-size:12px;font-weight:700">WAKTU '+DATA.waktu+'</span>';
    if(isOn('tglPace')) dataHTML+='<span style="display:inline-block;border:1.5px solid #fff;border-radius:999px;padding:6px 10px;margin:3px;font-size:12px;font-weight:700">PACE '+DATA.pace+'</span>';
  } else {
    if(isOn('tglJarak')) dataHTML+='<div style="font-size:28px;font-weight:900">'+DATA.jarak+' km</div><div style="font-size:12px;opacity:.8">Jarak</div>';
    if(isOn('tglWaktu')) dataHTML+='<div style="font-size:28px;font-weight:900;margin-top:6px">'+DATA.waktu+'</div><div style="font-size:12px;opacity:.8">Waktu</div>';
    if(isOn('tglPace')) dataHTML+='<div style="font-size:18px;font-weight:700;margin-top:6px">Pace '+DATA.pace+' /km</div>';
    if(isOn('tglElev')) dataHTML+='<div style="font-size:18px;font-weight:700">Elev. '+DATA.elev+' m</div>';
  }
  document.getElementById('isiData').innerHTML=dataHTML;
  updateSemua();
  document.getElementById('fotoStatus').textContent=t.nama+' aktif. 3 layer misah, putar 360°!';
}
function nextTemplate(){ idx=(idx+1)%list.length; renderSemua(); }
function prevTemplate(){ idx=(idx-1+list.length)%list.length; renderSemua(); }
function gantiUkuran(){ layers[aktif].w=parseInt(document.getElementById('sliderUkuran').value); updateSemua(); }
function gantiPutar(){ layers[aktif].r=parseInt(document.getElementById('sliderPutar').value); updateSemua(); }
function pakaiHasilTerakhir(){ loadData(); renderSemua(); }
function resetLayer(){
  layers.rute={x:50,y:35,w:70,r:0,el:'layerRute'};
  layers.data={x:50,y:68,w:80,r:0,el:'layerData'};
  layers.logo={x:50,y:88,w:18,r:0,el:'layerLogo'};
  aktif='rute'; renderSemua();
  document.getElementById('fotoStatus').textContent='Posisi direset, semua lurus lagi 0°!';
}
function initDrag(){
  let prev=document.getElementById('previewFoto');
  let mode=null, startX=0, startY=0, startL=null, startAngle=0, startR=0;
  function showGuide(s){ document.getElementById('guideV').style.display=s?'block':'none'; document.getElementById('guideH').style.display=s?'block':'none'; document.getElementById('guideDiag').style.display=s?'block':'none'; document.getElementById('guideDiag2').style.display=s?'block':'none'; document.getElementById('labelPutar').style.display=s?'block':'none'; }
  Object.keys(layers).forEach(function(nama){
    let el=document.getElementById(layers[nama].el);
    el.addEventListener('pointerdown', function(e){
      aktif=nama; updateSemua();
      if(e.target.classList.contains('handleR') || e.target.classList.contains('handleS')) return;
      mode='drag'; startX=e.clientX; startY=e.clientY; startL={x:layers[nama].x, y:layers[nama].y};
      try{el.setPointerCapture(e.pointerId);}catch(err){}
    });
    el.addEventListener('pointermove', function(e){
      if(mode==='drag' && aktif===nama){
        let rect=prev.getBoundingClientRect();
        layers[nama].x=Math.max(5,Math.min(95, startL.x+(e.clientX-startX)/rect.width*100));
        layers[nama].y=Math.max(5,Math.min(95, startL.y+(e.clientY-startY)/rect.height*100));
        updateSemua(); showGuide(Math.abs(layers[nama].x-50)<3 || Math.abs(layers[nama].y-50)<3);
      }
    });
    el.addEventListener('pointerup', function(){ mode=null; showGuide(false); });
    let hR=el.querySelector('.handleR'), hS=el.querySelector('.handleS');
    hR.addEventListener('pointerdown', function(e){ e.stopPropagation(); aktif=nama; mode='rotate'; let rect=prev.getBoundingClientRect(); let cx=rect.left+rect.width*layers[nama].x/100; let cy=rect.top+rect.height*layers[nama].y/100; startAngle=Math.atan2(e.clientY-cy, e.clientX-cx)*180/Math.PI; startR=layers[nama].r; try{hR.setPointerCapture(e.pointerId);}catch(err){} });
    hR.addEventListener('pointermove', function(e){ if(mode==='rotate' && aktif===nama){ let rect=prev.getBoundingClientRect(); let cx=rect.left+rect.width*layers[nama].x/100; let cy=rect.top+rect.height*layers[nama].y/100; let ang=Math.atan2(e.clientY-cy, e.clientX-cx)*180/Math.PI; layers[nama].r=((startR+(ang-startAngle))%360+360)%360; updateSemua(); showGuide(true); } });
    hR.addEventListener('pointerup', function(){ mode=null; showGuide(false); });
    hS.addEventListener('pointerdown', function(e){ e.stopPropagation(); aktif=nama; mode='resize'; startX=e.clientX; startL={w:layers[nama].w}; try{hS.setPointerCapture(e.pointerId);}catch(err){} });
    hS.addEventListener('pointermove', function(e){ if(mode==='resize' && aktif===nama){ layers[nama].w=Math.max(10,Math.min(110, startL.w+(e.clientX-startX)/3)); updateSemua(); } });
    hS.addEventListener('pointerup', function(){ mode=null; });
  });
}
function initUpload(){
  let inp=document.getElementById('fileFoto');
  inp.addEventListener('change', function(){
    let f=inp.files[0]; if(!f) return;
    let r=new FileReader();
    r.onload=function(){ let p=document.getElementById('previewFoto'); p.style.backgroundImage='url('+r.result+')'; p.style.backgroundSize='cover'; p.style.backgroundPosition='center'; document.getElementById('fotoStatus').textContent='Foto berhasil diunggah! Jadi background.'; };
    r.readAsDataURL(f);
  });
}
function downloadFoto(){
  let prev=document.getElementById('previewFoto');
  let adaFoto = prev.style.backgroundImage && prev.style.backgroundImage.indexOf('url(')!==-1;
  // SIMPAN DULU BACKGROUND ASLI-nya!
  let bgAsli = prev.style.background;
  let bgImgAsli = prev.style.backgroundImage;
  document.getElementById('guideV').style.display='none'; document.getElementById('guideH').style.display='none'; document.getElementById('guideDiag').style.display='none'; document.getElementById('guideDiag2').style.display='none'; document.getElementById('labelPutar').style.display='none';
  let handles=document.querySelectorAll('.handleR, .handleS'); handles.forEach(function(h){ h.style.display='none'; });
  Object.keys(layers).forEach(function(n){ document.getElementById(layers[n].el).style.outline='none'; });
  // INI KUNCINYA: Kalau tanpa foto, COPOT background #111-nya dulu, jadi transparan beneran!
  if(!adaFoto){
    prev.style.background='transparent';
    prev.style.backgroundImage='none';
    prev.style.backgroundColor='transparent';
  }
  html2canvas(prev, {useCORS:true, scale:2, backgroundColor: adaFoto ? '#111' : null}).then(function(canvas){
    let a=document.createElement('a'); a.download='MOVE364-TRANSPARAN-'+Date.now()+'.png'; a.href=canvas.toDataURL('image/png'); a.click();
    document.getElementById('fotoStatus').textContent = adaFoto ? 'Didownload pakai foto!' : 'Didownload TRANSPARAN! Tanpa background hitam!';
    // BALIKIN LAGI background preview-nya biar tetap keliatan di layar!
    prev.style.background=bgAsli;
    prev.style.backgroundImage=bgImgAsli;
    handles.forEach(function(h){ h.style.display='flex'; }); document.querySelectorAll('.handleS').forEach(function(h){ h.style.display='block'; });
    updateSemua();
  });
}
function setRasioFoto(r, btn){
  let p=document.getElementById('previewFoto');
  // PAKAI setProperty BIAR PASTI KEUBAH, TIDAK KETAHAN CACHE!
  p.style.setProperty('aspect-ratio', r);
  p.style.aspectRatio=r;
  let t=document.getElementById('txtRasioFoto');
  if(t) t.textContent=r;
  document.getElementById('fotoStatus').textContent='Rasio diganti ke '+r+'! Download ikut rasio ini!';
  // Kasih tanda tombol yang aktif!
  let all=document.querySelectorAll('[onclick^="setRasioFoto"]');
  all.forEach(function(b){ b.style.background=''; b.style.color=''; });
  if(btn){ btn.style.background='#00E676'; btn.style.color='#000'; }
}
window.onload=function(){ loadData(); renderSemua(); initDrag(); initUpload(); };