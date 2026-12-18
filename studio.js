// MOVE 364 - studio.js v55 - RUTE = GAMBAR, DRAG + RESIZE + PUTAR, WATERMARK logo.png, DATA 2 BANJAR!
let list = [
  {id:'ruteDotted', nama:'Template 1: Rute Gede + Titik-Titik'},
  {id:'vertikal', nama:'Template 2: Stats Kanan Vertikal'},
  {id:'tumpuk', nama:'Template 3: Stats Numpuk Di Rute'},
  {id:'pill', nama:'Template 4: Pill Kapsul'},
  {id:'atasBawah', nama:'Template 5: Stats Atas + Rute Kecil'},
];
let idx = 0;
let fotoImgUrl = null;
let DATA = {jarak:'10.87', waktu:'51:22', pace:"4'44", elev:'192', kecepatan:'12.7'};
let pos = {x:50, y:50};
let ukuran = 82;
let putar = 0;
let mode = null, startX=0, startY=0, startPosX=0, startPosY=0, startUkuran=0, startPutar=0, startAngle=0;
let RUTE_WARNA = '#00E676';
let RUTE_PATH = 'M40,300 C80,220 110,260 140,180 C170,100 210,150 230,80 C250,30 280,60 300,30 C320,10 350,50 330,90 C310,130 260,140 240,200 C220,260 180,300 150,340 C120,380 90,360 60,380';
function isOn(id){ let e=document.getElementById(id); return e ? e.checked : true; }
function loadData(){
  try{
    let d = JSON.parse(localStorage.getItem('last364')||'null');
    if(d && d.jarak){
      DATA.jarak = Number(d.jarak).toFixed(2);
      DATA.waktu = d.waktu || DATA.waktu;
      DATA.pace = d.pace || DATA.pace;
      DATA.elev = d.elev || d.elevasi || DATA.elev;
      document.getElementById('infoDataTerakhir').textContent = 'Pakai data GPS terakhir: ' + DATA.jarak + ' km';
    } else {
      document.getElementById('infoDataTerakhir').textContent = 'Pakai data contoh 10.87 km biar bisa dicoba.';
    }
  }catch(e){}
  document.getElementById('valJarak').textContent = DATA.jarak + ' km';
  document.getElementById('valWaktu').textContent = DATA.waktu;
  document.getElementById('valPace').textContent = DATA.pace + ' /km';
  document.getElementById('valElev').textContent = DATA.elev + ' m';
}
// WATERMARK - PAKAI logo.png DI ASSET, TANPA NAMA!
function logoHTML(size){
  if(!isOn('tglWatermark')) return '';
  return '<div style="display:flex;justify-content:center;margin:8px 0"><img src="assets/logo.png" style="width:'+size+'px;height:'+size+'px;object-fit:contain"></div>';
}
// RUTE - GAMBAR GARIS, BUKAN NAMA RUTE! Kalau toggle Rute OFF, garis hilang!
function ruteSVG(w){
  if(!isOn('tglRute')) return '';
  return '<svg viewBox="0 0 400 420" style="width:'+w+';height:auto;display:block;margin:0 auto"><path d="'+RUTE_PATH+'" fill="none" stroke="'+RUTE_WARNA+'" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}
function updatePos(){
  let st = document.getElementById('stickerFoto');
  st.style.left = pos.x + '%'; st.style.top = pos.y + '%'; st.style.width = ukuran + '%';
  st.style.transform = 'translate(-50%,-50%) rotate(' + putar + 'deg)';
}
function renderSticker(){
  let t = list[idx];
  document.getElementById('txtTemplateInfo').textContent = (idx+1)+' / '+list.length;
  document.getElementById('txtTemplateNama').textContent = t.nama;
  document.getElementById('dotTemplate').textContent = list.map(function(_,i){ return i===idx?'●':'○'; }).join(' ');
  let isi = '';
  if(t.id==='ruteDotted'){
    let rows = '';
    if(isOn('tglJarak')) rows += '<div style="display:flex;justify-content:space-between;padding:5px 0"><span>Jarak</span><span>........ ' + DATA.jarak + ' km</span></div>';
    if(isOn('tglElev')) rows += '<div style="display:flex;justify-content:space-between;padding:5px 0"><span>Kenaikan Elev.</span><span>........ ' + DATA.elev + ' m</span></div>';
    if(isOn('tglWaktu')) rows += '<div style="display:flex;justify-content:space-between;padding:5px 0"><span>Waktu</span><span>........ ' + DATA.waktu + '</span></div>';
    if(isOn('tglPace')) rows += '<div style="display:flex;justify-content:space-between;padding:5px 0"><span>Kecepatan</span><span>........ ' + DATA.kecepatan + ' km/j</span></div>';
    isi = '<div style="padding:10px">' + ruteSVG('82%') + logoHTML(30) + '<div style="font-size:13px">' + rows + '</div></div>';
  }
  if(t.id==='vertikal'){
    isi = '<div style="padding:10px;display:flex;align-items:center">' + ruteSVG('70%') + '<div style="font-size:12px;font-weight:700;line-height:1.8">' + (isOn('tglJarak')?'Jarak '+DATA.jarak+' km<br>':'') + (isOn('tglPace')?'Kecepatan '+DATA.kecepatan+'<br>':'') + (isOn('tglElev')?'Elev. '+DATA.elev+' m<br>':'') + (isOn('tglWaktu')?'Waktu '+DATA.waktu:'') + '</div></div>' + logoHTML(26);
  }
  if(t.id==='tumpuk'){
    isi = '<div style="position:relative;text-align:center;padding:10px">' + logoHTML(26) + '<div style="position:relative">' + ruteSVG('88%') + '<div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;gap:8px">' + (isOn('tglJarak')?'<div><div style="font-size:12px;opacity:.8">Jarak</div><div style="font-size:30px;font-weight:900">'+DATA.jarak+' km</div></div>':'') + (isOn('tglElev')?'<div><div style="font-size:12px;opacity:.8">Elev.</div><div style="font-size:30px;font-weight:900">'+DATA.elev+' m</div></div>':'') + (isOn('tglWaktu')?'<div><div style="font-size:12px;opacity:.8">Waktu</div><div style="font-size:30px;font-weight:900">'+DATA.waktu+'</div></div>':'') + '</div></div></div>';
  }
  if(t.id==='pill'){
    let pills = '';
    if(isOn('tglJarak')) pills += '<span style="border:1.5px solid #fff;border-radius:999px;padding:7px 12px;font-size:12px;font-weight:700">JARAK '+DATA.jarak+' KM</span>';
    if(isOn('tglElev')) pills += '<span style="border:1.5px solid #fff;border-radius:999px;padding:7px 12px;font-size:12px;font-weight:700">ELEV. '+DATA.elev+' M</span>';
    if(isOn('tglWaktu')) pills += '<span style="border:1.5px solid #fff;border-radius:999px;padding:7px 12px;font-size:12px;font-weight:700">WAKTU '+DATA.waktu+'</span>';
    if(isOn('tglPace')) pills += '<span style="border:1.5px solid #fff;border-radius:999px;padding:7px 12px;font-size:12px;font-weight:700">PACE '+DATA.pace+'</span>';
    isi = '<div style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px">' + logoHTML(28) + pills + ruteSVG('55%') + '</div>';
  }
  if(t.id==='atasBawah'){
    isi = '<div style="text-align:center;padding:10px;display:flex;flex-direction:column;gap:10px;align-items:center">' + (isOn('tglJarak')?'<div><div style="font-size:13px">Jarak</div><div style="font-size:36px;font-weight:900">'+DATA.jarak+' km</div></div>':'') + (isOn('tglElev')?'<div><div style="font-size:13px">Elev.</div><div style="font-size:36px;font-weight:900">'+DATA.elev+' m</div></div>':'') + (isOn('tglWaktu')?'<div><div style="font-size:13px">Waktu</div><div style="font-size:36px;font-weight:900">'+DATA.waktu+'</div></div>':'') + ruteSVG('32%') + logoHTML(26) + '</div>';
  }
  document.getElementById('stickerIsi').innerHTML = isi;
  updatePos();
  document.getElementById('fotoStatus').textContent = t.nama + ' aktif. Rute = gambar garis hijau, watermark logo.png.';
}
function nextTemplate(){ idx=(idx+1)%list.length; renderSticker(); }
function prevTemplate(){ idx=(idx-1+list.length)%list.length; renderSticker(); }
function gantiUkuran(){ ukuran=parseInt(document.getElementById('sliderUkuran').value); updatePos(); }
function gantiPutar(){ putar=parseInt(document.getElementById('sliderPutar').value); updatePos(); }
function previewFoto(e){ let f=e.target.files[0]; if(!f) return; let r=new FileReader(); r.onload=function(){ fotoImgUrl=r.result; }; r.readAsDataURL(f); }
function pakaiHasilTerakhir(){ loadData(); renderSticker(); }
// DRAG + RESIZE + PUTAR LANGSUNG DI PREVIEW!
function initDrag(){
  let st=document.getElementById('stickerFoto'), prev=document.getElementById('previewFoto'), hResize=document.getElementById('handleResize'), hRotate=document.getElementById('handleRotate');
  function showGuide(s){ document.getElementById('guideV').style.display=s?'block':'none'; document.getElementById('guideH').style.display=s?'block':'none'; }
  st.addEventListener('pointerdown', function(e){
    if(e.target===hResize || e.target===hRotate) return;
    mode='drag'; startX=e.clientX; startY=e.clientY; startPosX=pos.x; startPosY=pos.y; try{st.setPointerCapture(e.pointerId);}catch(err){}
  });
  st.addEventListener('pointermove', function(e){
    if(mode==='drag'){
      let rect=prev.getBoundingClientRect();
      pos.x=Math.max(15,Math.min(85, startPosX+(e.clientX-startX)/rect.width*100));
      pos.y=Math.max(15,Math.min(85, startPosY+(e.clientY-startY)/rect.height*100));
      updatePos(); showGuide(Math.abs(pos.x-50)<3 || Math.abs(pos.y-50)<3);
    }
    if(mode==='resize'){ ukuran=Math.max(50,Math.min(100, startUkuran+(e.clientX-startX)/3)); document.getElementById('sliderUkuran').value=ukuran; updatePos(); }
    if(mode==='rotate'){
      let rect=prev.getBoundingClientRect(); let cx=rect.left+rect.width*pos.x/100; let cy=rect.top+rect.height*pos.y/100;
      let ang=Math.atan2(e.clientY-cy, e.clientX-cx)*180/Math.PI;
      putar=Math.max(-45,Math.min(45, startPutar + (ang - startAngle))); document.getElementById('sliderPutar').value=putar; updatePos();
    }
  });
  st.addEventListener('pointerup', function(){ mode=null; showGuide(false); });
  hResize.addEventListener('pointerdown', function(e){ e.stopPropagation(); mode='resize'; startX=e.clientX; startUkuran=ukuran; try{hResize.setPointerCapture(e.pointerId);}catch(err){} });
  hResize.addEventListener('pointermove', function(e){ if(mode==='resize'){ ukuran=Math.max(50,Math.min(100, startUkuran+(e.clientX-startX)/3)); document.getElementById('sliderUkuran').value=ukuran; updatePos(); } });
  hResize.addEventListener('pointerup', function(){ mode=null; });
  hRotate.addEventListener('pointerdown', function(e){ e.stopPropagation(); mode='rotate'; let rect=prev.getBoundingClientRect(); let cx=rect.left+rect.width*pos.x/100; let cy=rect.top+rect.height*pos.y/100; startAngle=Math.atan2(e.clientY-cy, e.clientX-cx)*180/Math.PI; startPutar=putar; try{hRotate.setPointerCapture(e.pointerId);}catch(err){} });
  hRotate.addEventListener('pointermove', function(e){ if(mode==='rotate'){ let rect=prev.getBoundingClientRect(); let cx=rect.left+rect.width*pos.x/100; let cy=rect.top+rect.height*pos.y/100; let ang=Math.atan2(e.clientY-cy, e.clientX-cx)*180/Math.PI; putar=Math.max(-45,Math.min(45, startPutar+(ang-startAngle))); document.getElementById('sliderPutar').value=putar; updatePos(); } });
  hRotate.addEventListener('pointerup', function(){ mode=null; });
}
function downloadFoto(){
  let c=document.createElement('canvas'); c.width=1080; c.height=1350; let x=c.getContext('2d');
  x.fillStyle='#000'; x.fillRect(0,0,1080,1350);
  x.fillStyle='#fff'; x.textAlign='center'; x.font='900 100px Arial'; x.fillText(DATA.jarak+' km',540,600);
  x.font='700 32px Arial'; x.fillStyle='#00E676'; x.fillText('RUTE GAMBAR HIJAU 364',540,680);
  let y=820; x.fillStyle='#fff'; x.font='700 30px Arial';
  if(isOn('tglJarak')){ x.fillText('Jarak ........ '+DATA.jarak+' km',540,y); y+=60; }
  if(isOn('tglElev')){ x.fillText('Elev. ........ '+DATA.elev+' m',540,y); y+=60; }
  if(isOn('tglWaktu')){ x.fillText('Waktu ........ '+DATA.waktu,540,y); y+=60; }
  let a=document.createElement('a'); a.download='MOVE364-'+Date.now()+'.png'; a.href=c.toDataURL('image/png'); a.click();
  document.getElementById('fotoStatus').textContent='Didownload! Watermark logo.png, rute gambar.';
}
window.onload=function(){ loadData(); renderSticker(); initDrag(); };