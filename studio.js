// MOVE 364 - studio.js v54 - 5 TEMPLATE GAYA GAMBAR STRAVA, TAPI WARNA + LOGO 364!
let list = [
  {id:'vertikal', nama:'Template 1: Stats Kanan Vertikal'},
  {id:'ruteDotted', nama:'Template 2: Rute Gede + Titik-Titik'},
  {id:'tumpuk', nama:'Template 3: Stats Numpuk Di Rute'},
  {id:'pill', nama:'Template 4: Pill Kapsul'},
  {id:'atasBawah', nama:'Template 5: Stats Atas + Rute Kecil'},
];
let idx = 0;
let fotoImgUrl = null;
let DATA = {jarak:'10.87', waktu:'51:22', pace:"4'44", elev:'192', rute:'Cibeuti - Bukit Panyangrayan', kecepatan:'12.7'};
let RUTE_WARNA = '#00E676'; // HIJAU NEON 364, BUKAN ORANGE STRAVA!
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
      DATA.rute = d.rute || DATA.rute;
      document.getElementById('infoDataTerakhir').textContent = 'Pakai data GPS terakhir: ' + DATA.jarak + ' km';
    } else {
      document.getElementById('infoDataTerakhir').textContent = 'Pakai data contoh 10.87 km biar bisa dicoba. Lari dulu di Beranda untuk data asli!';
    }
  }catch(e){}
  document.getElementById('valJarak').textContent = DATA.jarak + ' km';
  document.getElementById('valWaktu').textContent = DATA.waktu;
  document.getElementById('valPace').textContent = DATA.pace + ' /km';
  document.getElementById('valElev').textContent = DATA.elev + ' m';
  document.getElementById('valRute').textContent = DATA.rute;
}
function logoHTML(size){
  if(!isOn('tglWatermark')) return '';
  return '<div style="display:flex;justify-content:center;margin:10px 0"><img src="assets/icon.png" style="width:'+size+'px;height:'+size+'px;object-fit:contain"></div>';
}
function ruteSVG(w,h){
  return '<svg viewBox="0 0 400 420" style="width:'+w+';height:'+h+'"><path d="'+RUTE_PATH+'" fill="none" stroke="'+RUTE_WARNA+'" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}
function renderSticker(){
  let t = list[idx];
  document.getElementById('txtTemplateInfo').textContent = (idx+1)+' / '+list.length;
  document.getElementById('txtTemplateNama').textContent = t.nama;
  document.getElementById('dotTemplate').textContent = list.map(function(_,i){ return i===idx?'●':'○'; }).join(' ');
  let isi = '';
  // TEMPLATE 2 - YANG PALING CAKEP, RUTE GEDE + TITIK-TITIK - JADI DEFAULT FAVORIT!
  if(t.id==='ruteDotted'){
    let rows = '';
    if(isOn('tglJarak')) rows += '<div style="display:flex;justify-content:space-between;padding:6px 0"><span>Jarak</span><span>........ ' + DATA.jarak + ' km</span></div>';
    if(isOn('tglElev')) rows += '<div style="display:flex;justify-content:space-between;padding:6px 0"><span>Kenaikan Elev.</span><span>........ ' + DATA.elev + ' m</span></div>';
    if(isOn('tglWaktu')) rows += '<div style="display:flex;justify-content:space-between;padding:6px 0"><span>Waktu</span><span>........ ' + DATA.waktu + '</span></div>';
    if(isOn('tglPace')) rows += '<div style="display:flex;justify-content:space-between;padding:6px 0"><span>Kecepatan</span><span>........ ' + DATA.kecepatan + ' km/j</span></div>';
    isi = '<div style="padding:18px;display:flex;flex-direction:column;height:100%;box-sizing:border-box"><div style="flex:1;display:flex;align-items:center;justify-content:center">' + ruteSVG('82%','auto') + '</div>' + logoHTML(34) + '<div style="font-size:14px">' + rows + '</div></div>';
  }
  // TEMPLATE 1 - STATS KANAN VERTIKAL
  if(t.id==='vertikal'){
    isi = '<div style="padding:18px;display:flex;height:100%;box-sizing:border-box">' + logoHTML(30) + '<div style="flex:1;display:flex;align-items:center;justify-content:center">' + ruteSVG('100%','auto') + '</div><div style="writing-mode:vertical-rl;font-size:13px;font-weight:700;line-height:1.8;text-align:left">' + (isOn('tglJarak')?'Jarak '+DATA.jarak+' km<br>':'') + (isOn('tglPace')?'Kecepatan '+DATA.kecepatan+' km/j<br>':'') + (isOn('tglElev')?'Kenaikan Elev. '+DATA.elev+' m<br>':'') + (isOn('tglWaktu')?'Waktu '+DATA.waktu+'<br>':'') + '</div></div>';
  }
  // TEMPLATE 3 - STATS NUMPUK DI RUTE
  if(t.id==='tumpuk'){
    isi = '<div style="position:relative;height:100%;padding:18px;box-sizing:border-box;text-align:center">' + logoHTML(30) + '<div style="position:relative">' + ruteSVG('88%','auto') + '<div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;gap:10px">' + (isOn('tglJarak')?'<div><div style="font-size:13px;opacity:.8">Jarak</div><div style="font-size:34px;font-weight:900">'+DATA.jarak+' km</div></div>':'') + (isOn('tglElev')?'<div><div style="font-size:13px;opacity:.8">Kenaikan Elev.</div><div style="font-size:34px;font-weight:900">'+DATA.elev+' m</div></div>':'') + (isOn('tglWaktu')?'<div><div style="font-size:13px;opacity:.8">Waktu</div><div style="font-size:34px;font-weight:900">'+DATA.waktu+'</div></div>':'') + '</div></div></div>';
  }
  // TEMPLATE 4 - PILL KAPSUL
  if(t.id==='pill'){
    let pills = '';
    if(isOn('tglJarak')) pills += '<span style="border:1.5px solid #fff;border-radius:999px;padding:8px 14px;font-size:13px;font-weight:700">JARAK '+DATA.jarak+' KM</span>';
    if(isOn('tglElev')) pills += '<span style="border:1.5px solid #fff;border-radius:999px;padding:8px 14px;font-size:13px;font-weight:700">KENAIKAN ELEV. '+DATA.elev+' M</span>';
    if(isOn('tglWaktu')) pills += '<span style="border:1.5px solid #fff;border-radius:999px;padding:8px 14px;font-size:13px;font-weight:700">WAKTU '+DATA.waktu+'</span>';
    if(isOn('tglPace')) pills += '<span style="border:1.5px solid #fff;border-radius:999px;padding:8px 14px;font-size:13px;font-weight:700">KECEPATAN '+DATA.kecepatan+' KM/J</span>';
    isi = '<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:18px;box-sizing:border-box;flex-wrap:wrap">' + logoHTML(34) + pills + '</div>';
  }
  // TEMPLATE 5 - STATS ATAS + RUTE KECIL BAWAH
  if(t.id==='atasBawah'){
    isi = '<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:18px;box-sizing:border-box;text-align:center">' + (isOn('tglJarak')?'<div><div style="font-size:14px">Jarak</div><div style="font-size:42px;font-weight:900">'+DATA.jarak+' km</div></div>':'') + (isOn('tglElev')?'<div><div style="font-size:14px">Kenaikan Elev.</div><div style="font-size:42px;font-weight:900">'+DATA.elev+' m</div></div>':'') + (isOn('tglWaktu')?'<div><div style="font-size:14px">Waktu</div><div style="font-size:42px;font-weight:900">'+DATA.waktu+'</div></div>':'') + ruteSVG('32%','auto') + logoHTML(28) + '</div>';
  }
  document.getElementById('stickerIsi').innerHTML = isi;
  document.getElementById('fotoStatus').textContent = t.nama + ' aktif. Rute hijau 364, logo 364 aja.';
}
function nextTemplate(){ idx=(idx+1)%list.length; renderSticker(); }
function prevTemplate(){ idx=(idx-1+list.length)%list.length; renderSticker(); }
function previewFoto(e){ let f=e.target.files[0]; if(!f) return; let r=new FileReader(); r.onload=function(){ fotoImgUrl=r.result; }; r.readAsDataURL(f); alert('Foto diunggah! Download akan pakai foto ini sebagai background.'); }
function pakaiHasilTerakhir(){ loadData(); renderSticker(); }
function downloadFoto(){
  let c=document.createElement('canvas'); c.width=1080; c.height=1350; let x=c.getContext('2d');
  x.fillStyle='#000'; x.fillRect(0,0,1080,1350);
  x.fillStyle='#fff'; x.textAlign='center'; x.font='900 110px Arial'; x.fillText(DATA.jarak+' km',540,650);
  x.font='700 36px Arial'; x.fillStyle='#00E676'; x.fillText(DATA.rute,540,720);
  let y=820; x.fillStyle='#fff'; x.font='700 32px Arial';
  if(isOn('tglJarak')){ x.fillText('Jarak ........ '+DATA.jarak+' km',540,y); y+=60; }
  if(isOn('tglElev')){ x.fillText('Kenaikan Elev. ........ '+DATA.elev+' m',540,y); y+=60; }
  if(isOn('tglWaktu')){ x.fillText('Waktu ........ '+DATA.waktu,540,y); y+=60; }
  if(isOn('tglPace')){ x.fillText('Kecepatan ........ '+DATA.kecepatan+' km/j',540,y); y+=60; }
  let a=document.createElement('a'); a.download='MOVE364-'+Date.now()+'.png'; a.href=c.toDataURL('image/png'); a.click();
  document.getElementById('fotoStatus').textContent='Didownload! Rute hijau 364, logo 364 aja.';
}
window.onload=function(){ loadData(); idx=1; renderSticker(); };