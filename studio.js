// MOVE 364 - studio.js v51 ASSET + REKAM FULLSCREEN - TEMPLATE FOTO + VIDEO AJA!
let templateFotoList = [
  {id:'minimal', nama:'Template 1: Minimal Hitam'},
  {id:'foto', nama:'Template 2: Nempel di Foto'},
];
let templateVideoList = [
  {id:'hud', nama:'Template: HUD Telemetry'},
  {id:'simple', nama:'Template: Simple Bawah'},
];
let templateFoto='minimal', templateVideo='hud', fotoImg=null, streamKamera=null, mediaRecorder=null, chunkVideo=[], timerRekamInt=null, detikRekam=0;
let logoImg=new Image(); logoImg.src='assets/logo.png';
let pialaImg=new Image(); pialaImg.src='assets/piala.png';
let medaliImg=new Image(); medaliImg.src='assets/medali.png';

function renderTemplateButtons(){
  document.getElementById('listTemplateFoto').innerHTML = templateFotoList.map(t=>`<span class="chip ${t.id===templateFoto?'on':''}" onclick="setTemplateFoto('${t.id}',this)">${t.nama}</span>`).join('');
  document.getElementById('listTemplateVideo').innerHTML = templateVideoList.map(t=>`<span class="chip ${t.id===templateVideo?'on':''}" onclick="setTemplateVideo('${t.id}',this)">${t.nama}</span>`).join('');
}
function setTemplateFoto(id,el){ templateFoto=id; renderTemplateButtons(); buatFoto(); }
function setTemplateVideo(id,el){ templateVideo=id; renderTemplateButtons(); updateHUDVideo(); }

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
  // LOGO + PIALA + MEDALI PAKAI ASSET KITA!
  try{ x.drawImage(logoImg,60,1220,70,70); }catch(e){}
  try{ x.drawImage(pialaImg,900,1220,70,70); x.drawImage(medaliImg,980,1220,70,70); }catch(e){}
  x.fillStyle='#FFD700'; x.font='900 28px Arial'; x.fillText('MOVE 364 • '+templateFoto.toUpperCase(),150,1265);
  document.getElementById('fotoStatus').textContent='Preview: '+templateFoto+' • Logo Asset!';
}
function downloadFoto(){ let a=document.createElement('a'); a.download='MOVE364-'+Date.now()+'.png'; a.href=document.getElementById('fotoCanvas').toDataURL('image/png'); a.click(); }
function pakaiHasilTerakhir(){ let d=JSON.parse(localStorage.getItem('last364')||'null'); if(!d){alert('Belum ada hasil GPS. Lari dulu di Beranda!');return;} document.getElementById('fotoJarak').value=Number(d.jarak).toFixed(2); document.getElementById('fotoTime').value=d.waktu; document.getElementById('fotoNama').value=d.nama; buatFoto(); }

// VIDEO - REKAM FULLSCREEN BENERAN!
async function rekamVideoLive(){
  try{
    streamKamera = await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment', width:{ideal:1280}, height:{ideal:720}}, audio:true});
    let v=document.getElementById('videoFull'); v.srcObject=streamKamera; v.play();
    document.getElementById('layarRekam').style.display='block';
    // Update HUD Fullscreen dari input
    updateHUDVideo();
    // Mulai ngerekam beneran!
    chunkVideo=[]; mediaRecorder=new MediaRecorder(streamKamera, {mimeType:'video/webm'});
    mediaRecorder.ondataavailable=e=>{ if(e.data.size>0) chunkVideo.push(e.data); };
    mediaRecorder.onstop=()=>{
      let blob=new Blob(chunkVideo,{type:'video/webm'});
      let url=URL.createObjectURL(blob);
      let v2=document.getElementById('videoPlayer'); v2.srcObject=null; v2.src=url; v2.controls=true;
      let a=document.createElement('a'); a.href=url; a.download='MOVE364-'+Date.now()+'.webm'; a.textContent='Download Video Rekaman';
      document.getElementById('statusRekam').innerHTML='✅ Video tersimpan! <a href="'+url+'" download="MOVE364-'+Date.now()+'.webm">⬇ Download Video</a>';
    };
    mediaRecorder.start();
    detikRekam=0; clearInterval(timerRekamInt);
    timerRekamInt=setInterval(()=>{ detikRekam++; let m=String(Math.floor(detikRekam/60)).padStart(2,'0'), s=String(detikRekam%60).padStart(2,'0'); document.getElementById('timerRekam').textContent=m+':'+s; },1000);
    document.getElementById('statusRekam').textContent='● REC: Ngerekam fullscreen jalan! Pencet STOP REKAM kalau selesai.';
  }catch(e){ alert('Kamera tidak bisa dibuka: '+e.message+' - Izinkan kamera di Chrome.'); }
}
function stopRekamVideo(){
  clearInterval(timerRekamInt);
  if(mediaRecorder && mediaRecorder.state!=='inactive') mediaRecorder.stop();
  if(streamKamera){ streamKamera.getTracks().forEach(t=>t.stop()); streamKamera=null; }
  document.getElementById('layarRekam').style.display='none';
  document.getElementById('statusRekam').textContent='■ STOP REKAM: Video disimpan, scroll ke bawah untuk download.';
}
function updateHUDVideo(){
  let d=document.getElementById('inDist').value||0, s=document.getElementById('inSpeed').value||0, hr=document.getElementById('inHR').value||0, rute=document.getElementById('inRuteVideo').value||'';
  document.getElementById('hudDist').textContent=d+' KM'; document.getElementById('hudSpeed').textContent=s; document.getElementById('hudHR').textContent=hr+' BPM';
  let f1=document.getElementById('hudDistFull'); if(f1){ f1.textContent=d+' KM'; document.getElementById('hudSpeedFull').textContent=s; document.getElementById('hudHRFull').textContent=hr+' BPM'; document.getElementById('hudRuteFull').textContent=rute; }
}
function previewVideo(e){ let f=e.target.files[0]; if(!f)return; let v=document.getElementById('videoPlayer'); v.srcObject=null; v.src=URL.createObjectURL(f); v.play(); }
function tandaiVideo(){ let v=document.getElementById('videoPlayer'); let t=v?v.currentTime||0:0; document.getElementById('statusRekam').textContent='📌 Tanda Video: '+t.toFixed(2)+' detik'; }
window.onload=()=>{
  renderTemplateButtons(); buatFoto(); updateHUDVideo();
  if(localStorage.getItem('bukaKamera364')==='1'){ localStorage.removeItem('bukaKamera364'); setTimeout(rekamVideoLive,500); }
};