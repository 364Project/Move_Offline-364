// MOVE 364 - studio.js v53 - FOTO, TOGGLE, WATERMARK LOGO AJA, DATA DARI GPS TERAKHIR!
let templateFotoList = [
  {id:'statGede', nama:'Template 1: 1 Stat Gede'},
  {id:'garisRute', nama:'Template 2: Garis Rute'},
  {id:'petaStat', nama:'Template 3: Peta + Statistik'},
  {id:'fotoStat', nama:'Template 4: Foto + Stat Kecil'},
];
let idxTemplate = 0;
let fotoImgUrl = null;
let posSticker = {x:50, y:50};
let ukuranSticker = 82;
let sedangDrag=false, sedangResize=false, startX=0, startY=0, startPosX=0, startPosY=0, startUkuran=0;
// DATA - DARI GPS TERAKHIR, KALAU TIDAK ADA PAKAI DATA CONTOH BIAR BISA DICOBA!
let DATA = {jarak:'10.87', waktu:'51:22', pace:"4'44", elev:'192', rute:'Cibeuti - Bukit Panyangrayan'};

function loadDataTerakhir(){
  try{
    let d = JSON.parse(localStorage.getItem('last364')||'null');
    if(d && d.jarak){
      DATA.jarak = Number(d.jarak).toFixed(2);
      DATA.waktu = d.waktu || d.durasi || DATA.waktu;
      DATA.pace = d.pace || DATA.pace;
      DATA.elev = d.elev || d.elevasi || DATA.elev;
      DATA.rute = d.rute || d.namaRute || DATA.rute;
      document.getElementById('infoDataTerakhir').textContent = '✅ Pakai data terakhir dari GPS: '+DATA.jarak+' km • '+DATA.waktu;
    } else {
      document.getElementById('infoDataTerakhir').textContent = 'ℹ️ Belum ada GPS terakhir, pakai data contoh 10.87 km biar bisa dicoba. Lari dulu di Beranda biar pakai data asli!';
    }
  }catch(e){ document.getElementById('infoDataTerakhir').textContent = 'ℹ️ Pakai data contoh biar bisa dicoba.'; }
  document.getElementById('valJarak').textContent = DATA.jarak+' km';
  document.getElementById('valWaktu').textContent = DATA.waktu;
  document.getElementById('valPace').textContent = DATA.pace+' /km';
  document.getElementById('valElev').textContent = DATA.elev+' m';
  document.getElementById('valRute').textContent = DATA.rute;
}
function isOn(id){ let el=document.getElementById(id); return el ? el.checked : true; }
// WATERMARK - LOGO AJA, TANPA NAMA!
function watermarkHTML(){ if(!isOn('tglWatermark')) return ''; return `<div style="margin-top:10px;display:flex;justify-content:center"><img src="assets/icon.png" onerror="this.onerror=null;this.src='assets/logo.png'" style="width:28px;height:28px;object-fit:contain"></div>`; }

function renderSticker(){
  let t = templateFotoList[idxTemplate];
  document.getElementById('txtTemplateInfo').textContent = (idxTemplate+1)+' / '+templateFotoList.length;
  document.getElementById('txtTemplateNama').textContent = t.nama;
  document.getElementById('dotTemplate').textContent = templateFotoList.map((_,i)=> i===idxTemplate?'●':'○').join(' ');
  let isi='';
  let statRow = `<div style="display:flex;justify-content:center;gap:14px;font-size:12px;margin-top:10px;flex-wrap:wrap">${isOn('tglJarak')?`<span><b>${DATA.jarak} km</b></span>`:''}${isOn('tglWaktu')?`<span><b>${DATA.waktu}</b></span>`:''}${isOn('tglPace')?`<span><b>${DATA.pace}</b></span>`:''}${isOn('tglElev')?`<span><b>${DATA.elev} m</b></span>`:''}</div>`;
  let ruteRow = isOn('tglRute') ? `<div style="font-size:11px;opacity:.8;margin-top:6px;text-align:center">🗺️ ${DATA.rute}</div>` : '';
  if(t.id==='statGede'){
    isi = `<div style="text-align:center;padding:10px 0"><div style="font-size:52px;font-weight:900;line-height:1">${DATA.jarak}<span style="font-size:20px"> km</span></div><div style="font-size:11px;letter-spacing:2px;opacity:.7;margin-top:4px">JARAK</div>${statRow}${ruteRow}${watermarkHTML()}</div>`;
  }
  if(t.id==='garisRute'){
    isi = `<div style="text-align:center">${ruteRow}<svg viewBox="0 0 200 80" style="width:100%;height:70px;margin:8px 0"><path d="M10,60 C40,20 70,70 100,40 C130,10 160,60 190,30" fill="none" stroke="#00E676" stroke-width="3" stroke-linecap="round"/></svg>${statRow}${watermarkHTML()}</div>`;
  }
  if(t.id==='petaStat'){
    isi = `<div><div style="font-size:14px;font-weight:900">${isOn('tglRute')?DATA.rute:'MOVE 364'}</div><div style="background:#1a3d2a;height:80px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:11px;margin:8px 0">🗺️ PETA RUTE - Garis GPS Kamu</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:12px">${isOn('tglJarak')?`<div>Jarak<br><b style="font-size:16px">${DATA.jarak} km</b></div>`:''}${isOn('tglElev')?`<div>Elevasi<br><b style="font-size:16px">${DATA.elev} m</b></div>`:''}${isOn('tglWaktu')?`<div>Waktu<br><b style="font-size:16px">${DATA.waktu}</b></div>`:''}${isOn('tglPace')?`<div>Pace<br><b style="font-size:16px">${DATA.pace}</b></div>`:''}</div>${watermarkHTML()}</div>`;
  }
  if(t.id==='fotoStat'){
    isi = `<div style="background:rgba(0,0,0,0.65);border-radius:10px;padding:10px;display:flex;justify-content:space-between;align-items:center"><div><div style="font-size:11px;opacity:.8">${isOn('tglRute')?DATA.rute:''}</div><div style="font-size:20px;font-weight:900">${isOn('tglJarak')?DATA.jarak+' km':''} ${isOn('tglWaktu')?'• '+DATA.waktu:''}</div></div><div style="text-align:right;font-size:11px">${isOn('tglPace')?'Pace '+DATA.pace+'<br>':''}${isOn('tglWatermark')?'<img src="assets/icon.png" onerror="this.style.display=\'none\'" style="width:22px;height:22px;object-fit:contain">':''}</div></div>`;
  }
  document.getElementById('stickerIsi').innerHTML = isi;
  let st = document.getElementById('stickerFoto');
  st.style.left = posSticker.x+'%'; st.style.top = posSticker.y+'%'; st.style.width = ukuranSticker+'%';
  document.getElementById('fotoStatus').textContent = t.nama+' aktif. Toggle di bawah untuk tampil / sembunyi data.';
}
function nextTemplate(){ idxTemplate=(idxTemplate+1)%templateFotoList.length; renderSticker(); }
function prevTemplate(){ idxTemplate=(idxTemplate-1+templateFotoList.length)%templateFotoList.length; renderSticker(); }
function gantiUkuran(){ ukuranSticker=parseInt(document.getElementById('sliderUkuran').value); renderSticker(); }
function previewFoto(e){ let f=e.target.files[0]; if(!f)return; let r=new FileReader(); r.onload=()=>{ fotoImgUrl=r.result; let bg=document.getElementById('bgFoto'); bg.src=fotoImgUrl; bg.style.display='block'; }; r.readAsDataURL(f); }
function pakaiHasilTerakhir(){ loadDataTerakhir(); renderSticker(); }

function initDrag(){
  let st=document.getElementById('stickerFoto'), prev=document.getElementById('previewFoto'), handle=document.getElementById('handleResize');
  function showGuide(show){ document.getElementById('guideV').style.display=show?'block':'none'; document.getElementById('guideH').style.display=show?'block':'none'; }
  st.addEventListener('pointerdown', e=>{
    if(e.target===handle) return;
    sedangDrag=true; startX=e.clientX; startY=e.clientY; startPosX=posSticker.x; startPosY=posSticker.y; try{st.setPointerCapture(e.pointerId);}catch(err){}
  });
  st.addEventListener('pointermove', e=>{
    if(sedangDrag){
      let rect=prev.getBoundingClientRect();
      let dx=(e.clientX-startX)/rect.width*100, dy=(e.clientY-startY)/rect.height*100;
      posSticker.x=Math.max(15,Math.min(85, startPosX+dx)); posSticker.y=Math.max(15,Math.min(85, startPosY+dy));
      renderSticker();
      showGuide(Math.abs(posSticker.x-50)<3 || Math.abs(posSticker.y-50)<3);
    }
    if(sedangResize){
      let dx=e.clientX-startX;
      ukuranSticker=Math.max(50,Math.min(100, startUkuran+dx/3)); document.getElementById('sliderUkuran').value=ukuranSticker; renderSticker();
    }
  });
  st.addEventListener('pointerup', ()=>{ sedangDrag=false; sedangResize=false; showGuide(false); });
  handle.addEventListener('pointerdown', e=>{ e.stopPropagation(); sedangResize=true; startX=e.clientX; startUkuran=ukuranSticker; try{handle.setPointerCapture(e.pointerId);}catch(err){} });
  handle.addEventListener('pointermove', e=>{ if(sedangResize){ let dx=e.clientX-startX; ukuranSticker=Math.max(50,Math.min(100, startUkuran+dx/3)); document.getElementById('sliderUkuran').value=ukuranSticker; renderSticker(); } });
  handle.addEventListener('pointerup', ()=>{ sedangResize=false; });
}

function downloadFoto(){
  let c=document.createElement('canvas'); c.width=1080; c.height=1350;
  let x=c.getContext('2d');
  if(fotoImgUrl){
    let img=new Image(); img.onload=()=>{ x.drawImage(img,0,0,1080,1350); gambarSticker(x); selesaiDownload(c); }; img.src=fotoImgUrl;
  } else {
    gambarSticker(x); selesaiDownload(c);
  }
}
function gambarSticker(x){
  let w=1080*ukuranSticker/100, h=340, px=(posSticker.x/100)*1080 - w/2, py=(posSticker.y/100)*1350 - h/2;
  x.fillStyle='#0C0C0C'; x.beginPath(); if(x.roundRect) x.roundRect(px,py,w,h,20); else x.rect(px,py,w,h); x.fill();
  x.fillStyle='#fff'; x.textAlign='center'; x.font='900 90px Arial'; x.fillText(DATA.jarak+' km',1080*posSticker.x/100, py+140);
  if(isOn('tglRute')){ x.font='700 26px Arial'; x.fillStyle='#7CFFB2'; x.fillText(DATA.rute,1080*posSticker.x/100, py+200); }
  x.fillStyle='#ccc'; x.font='700 24px Arial';
  let parts=[]; if(isOn('tglWaktu')) parts.push('TIME '+DATA.waktu); if(isOn('tglPace')) parts.push('PACE '+DATA.pace); if(isOn('tglElev')) parts.push('ELEV '+DATA.elev+'m');
  x.fillText(parts.join(' | '),1080*posSticker.x/100, py+250);
}
function selesaiDownload(c){ let a=document.createElement('a'); a.download = fotoImgUrl ? 'MOVE364-FOTO-'+Date.now()+'.png' : 'MOVE364-STIKER-'+Date.now()+'.png'; a.href=c.toDataURL('image/png'); a.click(); document.getElementById('fotoStatus').textContent='✅ Didownload! Watermark logo aja, tanpa nama!'; }

window.onload=()=>{ loadDataTerakhir(); renderSticker(); initDrag(); };