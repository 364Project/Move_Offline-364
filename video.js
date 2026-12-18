// MOVE 364 - video.js v2 - PISAH DARI HTML - TIMELAPSE DARI ATAS, FLYOVER NGIKUTIN DARI BELAKANG, TITIK = EMOTICON, PETA DARK MODE!
let DATA = {jarak:10.87, waktu:'51:22', pace:"4'44", elev:192};
let idxV = 0;
let listV = [{id:'timelapse', nama:'1. Timelapse - Dari Atas'}, {id:'flyover', nama:'2. Flyover 3D - Ngikutin Dari Belakang'}, {id:'live', nama:'3. Live Capture'}];
let rasio = '4/5';
let modeOlahraga = 'lari';
let emoticonMode = {lari:'🏃', jalan:'🚶', sepeda:'🚴', hiking:'🥾'};
let playing = false, t = 0, raf = null, videoEl = null, recorder = null, chunks = [];
let RUTE = [{x:0.12,y:0.82},{x:0.20,y:0.68},{x:0.28,y:0.72},{x:0.35,y:0.55},{x:0.42,y:0.60},{x:0.50,y:0.42},{x:0.58,y:0.48},{x:0.65,y:0.30},{x:0.73,y:0.35},{x:0.82,y:0.18},{x:0.90,y:0.25}];
function loadDataV(){
  try{ let d=JSON.parse(localStorage.getItem('last364')||'null'); if(d && d.jarak){ DATA.jarak=Number(d.jarak); DATA.waktu=d.waktu||DATA.waktu; DATA.pace=d.pace||DATA.pace; DATA.elev=d.elev||DATA.elev; } }catch(e){}
}
function setRasio(r, btn){ rasio=r; document.getElementById('previewVideo').style.aspectRatio=r; document.getElementById('txtRasio').textContent=r; }
function setModeOlahraga(m, btn){ modeOlahraga=m; document.getElementById('txtModeOlahraga').textContent=emoticonMode[m]+' '+m.toUpperCase(); document.getElementById('statusVideo').textContent='Mode diganti ke '+m+'! Titik-nya jadi '+emoticonMode[m]+'!'; }
function nextTemplateVideo(){ idxV=(idxV+1)%listV.length; updateVideoInfo(); }
function prevTemplateVideo(){ idxV=(idxV-1+listV.length)%listV.length; updateVideoInfo(); }
function updateVideoInfo(){ document.getElementById('txtTemplateVideo').textContent=(idxV+1)+' / '+listV.length; document.getElementById('txtNamaVideo').textContent=listV[idxV].nama; document.getElementById('labelVideo').textContent=listV[idxV].nama.toUpperCase(); }
function gambarPetaDark(ctx, w, h, camX, camY, zoom){
  ctx.fillStyle='#121212'; ctx.fillRect(0,0,w,h);
  ctx.save(); ctx.translate(-camX*w, -camY*h); ctx.scale(zoom, zoom);
  ctx.strokeStyle='#2A2A2A'; ctx.lineWidth=18;
  for(let i=0;i<8;i++){ ctx.beginPath(); ctx.moveTo(0, i*h/7); ctx.lineTo(w, i*h/7 + 40); ctx.stroke(); ctx.beginPath(); ctx.moveTo(i*w/7, 0); ctx.lineTo(i*w/7+30, h); ctx.stroke(); }
  ctx.strokeStyle='#1E3A2E'; ctx.lineWidth=60; ctx.beginPath(); ctx.moveTo(0, h*0.75); ctx.quadraticCurveTo(w*0.5, h*0.65, w, h*0.8); ctx.stroke();
  ctx.fillStyle='#1A2E22'; ctx.beginPath(); ctx.ellipse(w*0.75, h*0.65, w*0.22, h*0.15, 0, 0, Math.PI*2); ctx.fill();
  ctx.strokeStyle='#1A2E3A'; ctx.lineWidth=28; ctx.beginPath(); ctx.moveTo(0, h*0.35); ctx.quadraticCurveTo(w*0.4, h*0.45, w, h*0.30); ctx.stroke();
  ctx.restore();
}
function drawFrame(){
  let cv=document.getElementById('canvasVideo'); let ctx=cv.getContext('2d');
  let w=cv.width=1080, h=cv.height=1350;
  if(rasio==='9/16') h=1920; if(rasio==='1/1') h=1080; if(rasio==='16/9') h=608;
  let prog = listV[idxV].id==='live' ? 1 : (t % 400)/400;
  let n = Math.max(2, Math.floor(RUTE.length * prog));
  let titik = RUTE[Math.min(n-1, RUTE.length-1)];
  let jarakNow = (DATA.jarak * prog).toFixed(2);
  let camX=0, camY=0, zoom=1;
  if(listV[idxV].id==='flyover'){ camX = titik.x - 0.5/1.8; camY = titik.y - 0.55/1.8; zoom=1.8; }
  gambarPetaDark(ctx, w, h, camX, camY, zoom);
  if(videoEl && listV[idxV].id==='live'){ try{ ctx.drawImage(videoEl,0,0,w,h); }catch(e){} ctx.fillStyle='rgba(0,0,0,0.2)'; ctx.fillRect(0,0,w,h); }
  ctx.save();
  if(listV[idxV].id==='flyover'){ ctx.translate(-camX*w, -camY*h); ctx.scale(zoom, zoom); ctx.transform(1, 0, -0.15, 0.9, 0, 0); }
  ctx.strokeStyle='#00E676'; ctx.lineWidth=12; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.shadowColor='#00E676'; ctx.shadowBlur=18;
  ctx.beginPath();
  for(let i=0;i<n;i++){ let px=RUTE[i].x*w, py=RUTE[i].y*h; if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py); }
  ctx.stroke(); ctx.shadowBlur=0;
  let emo = emoticonMode[modeOlahraga] || '🏃';
  ctx.font='72px Arial'; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.shadowColor='rgba(0,0,0,0.9)'; ctx.shadowBlur=10;
  ctx.fillText(emo, titik.x*w, titik.y*h - 18);
  ctx.fillStyle='#FFD700'; ctx.beginPath(); ctx.arc(titik.x*w, titik.y*h+28, 10, 0, Math.PI*2); ctx.fill();
  ctx.restore();
  ctx.fillStyle='#fff'; ctx.textAlign='left'; ctx.shadowColor='rgba(0,0,0,0.9)'; ctx.shadowBlur=12;
  ctx.font='900 92px Arial'; ctx.fillText(jarakNow+' km', 60, h-220);
  ctx.font='700 36px Arial'; ctx.fillText('Jarak', 60, h-270);
  ctx.font='700 32px Arial'; ctx.fillText('Waktu '+DATA.waktu+'  •  Pace '+DATA.pace+'  •  Elev '+DATA.elev+' m', 60, h-160);
  ctx.shadowBlur=0;
  if(listV[idxV].id==='timelapse') ctx.fillText('TIMELAPSE DARI ATAS • MOVE 364', 60, 80);
  if(listV[idxV].id==='flyover') ctx.fillText('FLYOVER 3D • NGIKUTIN '+emo+' • MOVE 364', 60, 80);
  if(listV[idxV].id==='live') ctx.fillText('LIVE • MOVE 364', 60, 80);
  ctx.strokeStyle='rgba(255,255,255,0.5)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(60, h-120); ctx.lineTo(w-60, h-120); ctx.stroke();
  ctx.strokeStyle='#00E676'; ctx.lineWidth=4; ctx.beginPath();
  for(let i=0;i<=20;i++){ let px=60 + (w-120)*i/20; let py=h-120 - Math.sin(i*0.6)*22*prog; if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py); }
  ctx.stroke();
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
    videoEl=document.createElement('video'); videoEl.srcObject=s; videoEl.play();
    idxV=2; updateVideoInfo(); playVideo();
    document.getElementById('statusVideo').textContent='Live kamera jalan! Overlay nempel di atas video!';
  }).catch(function(){ document.getElementById('statusVideo').textContent='Kamera ditolak. Pakai Upload Video aja.'; });
}
document.getElementById('fileVideo').addEventListener('change', function(e){
  let f=e.target.files[0]; if(!f) return;
  videoEl=document.createElement('video'); videoEl.src=URL.createObjectURL(f); videoEl.loop=true; videoEl.muted=true; videoEl.play();
  idxV=2; updateVideoInfo(); playVideo();
  document.getElementById('statusVideo').textContent='Video live kamu jadi background!';
});
window.onload=function(){ loadDataV(); updateVideoInfo(); drawFrame(); };