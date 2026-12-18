// MOVE 364 - studio.js v50 FRESH - TEMPLATE FOTO + VIDEO AJA, JANGAN CAMPUR BERANDA!
// MAU NAMBAH TEMPLATE BARU? TAMBAH DI templateFotoList / templateVideoList DI BAWAH INI AJA!
let templateFotoList = [
  {id:'minimal', nama:'Template 1: Minimal Hitam'},
  {id:'foto', nama:'Template 2: Nempel di Foto'},
  // TEMPLATE 3, 4, dst TAMBAH DI SINI, ex: {id:'neon', nama:'Template 3: Neon'},
];
let templateVideoList = [
  {id:'hud', nama:'Template: HUD Telemetry'},
  {id:'simple', nama:'Template: Simple Bawah'},
  // TEMPLATE VIDEO BARU TAMBAH DI SINI!
];
let templateFoto='minimal', templateVideo='hud', fotoImg=null, streamKamera=null, mediaRecorder=null, chunkVideo=[];

function renderTemplateButtons(){
  document.getElementById('listTemplateFoto').innerHTML = templateFotoList.map(t=>`<span class="chip ${t.id===templateFoto?'on':''}" onclick="setTemplateFoto('${t.id}',this)">${t.nama}</span>`).join('');
  document.getElementById('listTemplateVideo').innerHTML = templateVideoList.map(t=>`<span class="chip ${t.id===templateVideo?'on':''}" onclick="setTemplateVideo('${t.id}',this)">${t.nama}</span>`).join('');
}
function setTemplateFoto(id,el){ templateFoto=id; renderTemplateButtons(); buatFoto(); }
function setTemplateVideo(id,el){ templateVideo=id; renderTemplateButtons(); updateHUDVideo(); }

// FOTO
function previewFoto(e){ let f=e.target.files[0]; if(!f)return; let r=new FileReader(); r.onload=()=>{ fotoImg=new Image(); fotoImg.onload=()=>buatFoto(); fotoImg.src=r.result; }; r.readAsDataURL(f); }
function buatFoto(){
  let c=document.getElementById('fotoCanvas'); if(!c)return; let x=c.getContext('2d');
  let judul=document.getElementById('fotoJudul').value, tgl=document.getElementById('fotoTanggal').value, nama=document.getElementById('fotoNama').value, rute=document.getElementById('fotoRute').value, jarak=document.getElementById('fotoJarak').value, time=document.getElementById('fotoTime').value, pace=document.getElementById('fotoPace').value, jam=document.getElementById('fotoJam').value;
  x.fillStyle='#0C0C0C'; x.fillRect(0,0,1080,1350);
  if(templateFoto==='foto' && fotoImg){ x.drawImage(fotoImg,0,0,1080,1350); x.fillStyle='rgba(0,0,0,0.35)'; x.fillRect(0,0,1080,1350); }
  if(templateFoto==='minimal' && fotoImg){ x.drawImage(fotoImg,140,500,800,800); }
  x.fillStyle='#fff'; x.textAlign='left'; x.font='900 36px Arial'; x.fillText(judul,60,80);
  x.font='700 24px Arial'; x.fillStyle='#7CFFB2'; x.fillText(tgl+' • '+jam,60,120);
  x.fillStyle='#fff'; x.font='900 110px Arial'; x.fillText(jarak,60,300); x.font='900 40px Arial'; x.fillText('km',60+320,300);
  x.font='700 30px Arial'; x.fillStyle='#ccc'; x.fillText('TIME '+time+' | PACE '+pace,60,380);
  x.fillText('RUTE '+rute,60,430); x.fillText('ATLET '+nama,60,480);
  x.fillStyle='#FFD700'; x.font='900 28px Arial'; x.fillText('MOVE 364 • '+templateFoto.toUpperCase(),60,1290);
  document.getElementById('fotoStatus').textContent='Preview: '+templateFoto;
}
function downloadFoto(){ let a=document.createElement('a'); a.download='MOVE364-'+Date.now()+'.png'; a.href=document.getElementById('fotoCanvas').toDataURL('image/png'); a.click(); }
function pakaiHasilTerakhir(){ let d=JSON.parse(localStorage.getItem('last364')||'null'); if(!d){alert('Belum ada hasil GPS. Lari dulu di Beranda!');return;} document.getElementById('fotoJarak').value=Number(d.jarak).toFixed(2); document.getElementById('fotoTime').value=d.waktu; document.getElementById('fotoNama').value=d.nama; buatFoto(); }

// VIDEO - REKAM DI DALAM WEB, TIDAK PINDAH APLIKASI!
async function rekamVideoLive(){
  try{
    streamKamera = await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment', width:{ideal:1280}, height:{ideal:720}}, audio:false});
    let v=document.getElementById('videoPlayer'); v.srcObject=streamKamera; v.muted=true; v.play();
    document.getElementById('statusRekam').textContent='● REKAM: Kamera Live jalan! Resolusi ringan biar tidak ngelag.';
    // Simpan tanda sinkron
    localStorage.setItem('tandaVideo364', JSON.stringify([{waktu:0, tgl:new Date().toISOString()}]));
  }catch(e){ alert('Kamera tidak bisa dibuka: '+e.message+' - Coba izinkan kamera di Chrome.'); }
}
function stopRekamVideo(){
  if(streamKamera){ streamKamera.getTracks().forEach(t=>t.stop()); streamKamera=null; }
  document.getElementById('statusRekam').textContent='■ STOP REKAM: Kamera berhenti.';
}
function updateHUDVideo(){
  document.getElementById('hudDist').textContent=(document.getElementById('inDist').value||0)+' KM';
  document.getElementById('hudSpeed').textContent=document.getElementById('inSpeed').value||0;
  document.getElementById('hudHR').textContent=(document.getElementById('inHR').value||0)+' BPM';
}
function previewVideo(e){ let f=e.target.files[0]; if(!f)return; let v=document.getElementById('videoPlayer'); v.srcObject=null; v.src=URL.createObjectURL(f); v.play(); }
function tandaiVideo(){ let v=document.getElementById('videoPlayer'); let t=v?v.currentTime||0:0; document.getElementById('statusRekam').textContent='📌 Tanda Video: '+t.toFixed(2)+' detik'; }

window.onload=()=>{
  renderTemplateButtons(); buatFoto(); updateHUDVideo();
  // Kalau dari Beranda pencet REKAM VIDEO, langsung nyalain kamera!
  if(localStorage.getItem('bukaKamera364')==='1'){ localStorage.removeItem('bukaKamera364'); setTimeout(rekamVideoLive,500); }
};