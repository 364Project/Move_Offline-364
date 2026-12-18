// MOVE 364 - video.js v1 - Video samain kayak Foto, Template: 1 Timelapse, 2 Flyover 3D, 3 Live!
let DATA = {jarak:10.87, waktu:'51:22', pace:"4'44", elev:192};
let idxV = 0;
let listV = [{id:'timelapse', nama:'1. Timelapse'}, {id:'flyover', nama:'2. Flyover 3D'}, {id:'live', nama:'3. Live Capture'}];
let rasio = '4/5';
let playing = false, t = 0, raf = null, videoEl = null, streamLive = null, recorder = null, chunks = [];
let RUTE = [{x:0.1,y:0.8},{x:0.2,y:0.6},{x:0.3,y:0.7},{x:0.4,y:0.4},{x:0.5,y:0.5},{x:0.6,y:0.2},{x:0.7,y:0.3},{x:0.8,y:0.1},{x:0.9,y:0.25}];
function loadDataV(){
  try{ let d=JSON.parse(localStorage.getItem('last364')||'null'); if(d && d.jarak){ DATA.jarak=Number(d.jarak); DATA.waktu=d.waktu||DATA.waktu; DATA.pace=d.pace||DATA.pace; DATA.elev=d.elev||DATA.elev; } }catch(e){}
}
function setRasio(r, btn){
  rasio=r; document.getElementById('previewVideo').style.aspectRatio=r; document.getElementById('txtRasio').textContent=r;
  document.querySelectorAll('.card .row button').forEach(function(b){ b.style.background=''; });
}
function nextTemplateVideo(){ idxV=(idxV+1)%listV.length; updateVideoInfo(); }
function prevTemplateVideo(){ idxV=(idxV-1+listV.length)%listV.length; updateVideoInfo(); }
function updateVideoInfo(){
  document.getElementById('txtTemplateVideo').textContent=(idxV+1)+' / '+listV.length;
  document.getElementById('txtNamaVideo').textContent=listV[idxV].nama;
  document.getElementById('labelVideo').textContent=listV[idxV].nama.toUpperCase();
}
function drawFrame(){
  let cv=document.getElementById('canvasVideo'); let ctx=cv.getContext('2d');
  let w=cv.width=1080, h=cv.height=1350;
  if(rasio==='9/16') h=1920; if(rasio==='1/1') h=1080; if(rasio==='16/9'){ h=608; }
  ctx.fillStyle='#111'; ctx.fillRect(0,0,w,h);
  // Kalau ada video live, gambar video-nya jadi background!
  if(videoEl && listV[idxV].id==='live'){
    try{ ctx.drawImage(videoEl,0,0,w,h); }catch(e){}
    ctx.fillStyle='rgba(0,0,0,0.25)'; ctx.fillRect(0,0,w,h);
  }
  let prog = listV[idxV].id==='live' ? 1 : (t % 300)/300;
  let jarakNow = (DATA.jarak * prog).toFixed(2);
  // RUTE HIJAU - SAMAIN KAYAK FOTO!
  ctx.strokeStyle='#00E676'; ctx.lineWidth=10; ctx.lineCap='round'; ctx.lineJoin='round';
  ctx.beginPath();
  let n = Math.max(2, Math.floor(RUTE.length * prog));
  for(let i=0;i<n;i++){ let px=RUTE[i].x*w, py=RUTE[i].y*h; if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py); }
  ctx.stroke();
  // Titik kepala rute!
  if(n>0){ let last=RUTE[n-1]; ctx.fillStyle='#FFD700'; ctx.beginPath(); ctx.arc(last.x*w, last.y*h, 18, 0, Math.PI*2); ctx.fill(); ctx.fillStyle='#000'; ctx.beginPath(); ctx.arc(last.x*w, last.y*h, 8, 0, Math.PI*2); ctx.fill(); }
  // FLYOVER 3D - Kamera terbang, rute-nya goyang dikit kayak drone!
  if(listV[idxV].id==='flyover'){
    let shake = Math.sin(t*0.05)*8;
    ctx.save(); ctx.translate(shake, Math.cos(t*0.03)*8); ctx.scale(1+Math.sin(t*0.02)*0.05, 1+Math.sin(t*0.02)*0.05);
    ctx.strokeStyle='rgba(0,230,118,0.3)'; ctx.lineWidth=30; ctx.beginPath();
    for(let i=0;i<n;i++){ let px=RUTE[i].x*w, py=RUTE[i].y*h; if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py); }
    ctx.stroke(); ctx.restore();
  }
  // DATA - SAMAIN KAYAK FOTO, TRANSPARAN, TANPA KOTAK HITAM!
  ctx.fillStyle='#fff'; ctx.textAlign='left'; ctx.shadowColor='rgba(0,0,0,0.9)'; ctx.shadowBlur=12;
  ctx.font='900 90px Arial'; ctx.fillText(jarakNow+' km', 60, h-220);
  ctx.font='700 36px Arial'; ctx.fillText('Jarak', 60, h-270);
  ctx.font='700 32px Arial'; ctx.fillText('Waktu '+DATA.waktu+'  •  Pace '+DATA.pace+'  •  Elev '+DATA.elev+' m', 60, h-160);
  ctx.shadowBlur=0;
  if(listV[idxV].id==='timelapse') ctx.fillText('TIMELAPSE • MOVE 364', 60, 80);
  if(listV[idxV].id==='flyover') ctx.fillText('FLYOVER 3D • MOVE 364', 60, 80);
  if(listV[idxV].id==='live') ctx.fillText('LIVE • MOVE 364', 60, 80);
}
function loop(){ if(!playing) return; t++; drawFrame(); raf=requestAnimationFrame(loop); }
function playVideo(){ playing=true; document.getElementById('statusVideo').textContent='Play...'; loop(); }
function pauseVideo(){ playing=false; cancelAnimationFrame(raf); document.getElementById('statusVideo').textContent='Pause.'; }
function rekamVideo(){
  let cv=document.getElementById('canvasVideo');
  let s=cv.captureStream(30); recorder=new MediaRecorder(s, {mimeType:'video/webm'});
  chunks=[]; recorder.ondataavailable=function(e){ if(e.data.size>0) chunks.push(e.data); };
  recorder.onstop=function(){ let blob=new Blob(chunks,{type:'video/webm'}); let a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='MOVE364-VIDEO-'+Date.now()+'.webm'; a.click(); document.getElementById('statusVideo').textContent='Video direkam! Didownload WebM.'; };
  recorder.start(); playVideo(); document.getElementById('statusVideo').textContent='🔴 Merekam 10 detik...';
  setTimeout(function(){ recorder.stop(); pauseVideo(); }, 10000);
}
function downloadVideo(){ rekamVideo(); }
function mulaiLive(){
  navigator.mediaDevices.getUserMedia({video:true, audio:false}).then(function(s){
    streamLive=s; videoEl=document.createElement('video'); videoEl.srcObject=s; videoEl.play();
    idxV=2; updateVideoInfo(); playVideo();
    document.getElementById('statusVideo').textContent='Live kamera jalan! Overlay Rute + Data nempel di atas video!';
  }).catch(function(){ document.getElementById('statusVideo').textContent='Kamera ditolak / tidak ada izin. Pakai Upload Video aja.'; });
}
document.getElementById('fileVideo').addEventListener('change', function(e){
  let f=e.target.files[0]; if(!f) return;
  videoEl=document.createElement('video'); videoEl.src=URL.createObjectURL(f); videoEl.loop=true; videoEl.muted=true; videoEl.play();
  idxV=2; updateVideoInfo(); playVideo();
  document.getElementById('statusVideo').textContent='Video live kamu jadi background! Overlay nempel di atas-nya!';
});
window.onload=function(){ loadDataV(); updateVideoInfo(); drawFrame(); };