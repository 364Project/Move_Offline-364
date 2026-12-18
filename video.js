// MOVE 364 - video.js v5 - Speedometer BUSUR + JARUM, Preview TIDAK GEPENG, Data TIDAK DOUBLE!
let DATA = {jarak:10.87, waktu:'51:22', pace:"4'44", elev:192, mode:'lari', kecepatan:12.7};
let idxV = 0;
let listV = [{id:'timelapse', nama:'1. Timelapse - Dari Atas'}, {id:'flyover', nama:'2. Flyover 3D - Ngikutin Dari Belakang'}, {id:'live', nama:'3. Live - Overlay Atur Sendiri'}];
let rasio = '9/16';
let emoticonMode = {lari:'🏃', jalan:'🚶', sepeda:'🚴', hiking:'🥾'};
let playing = false, t = 0, raf = null, videoEl = null, recorder = null, chunks = [];
let modeLiveTipe = 'kamera';
let ovAktif = 'map';
let ovPos = {map:{x:68,y:4,w:28}, speed:{x:4,y:68,w:44}, data:{x:58,y:72,w:38}, logo:{x:42,y:93,w:16}};
let RUTE = [{x:0.12,y:0.82},{x:0.20,y:0.68},{x:0.28,y:0.72},{x:0.35,y:0.55},{x:0.42,y:0.60},{x:0.50,y:0.42},{x:0.58,y:0.48},{x:0.65,y:0.30},{x:0.73,y:0.35},{x:0.82,y:0.18},{x:0.90,y:0.25}];
try{
  let tRaw = JSON.parse(localStorage.getItem('track364')||'null');
  if(tRaw && tRaw.length>5){
    let lats = tRaw.map(function(p){ return p.lat; }); let lngs = tRaw.map(function(p){ return p.lng; });
    let minLat=Math.min.apply(null,lats), maxLat=Math.max.apply(null,lats), minLng=Math.min.apply(null,lngs), maxLng=Math.max.apply(null,lngs);
    RUTE = tRaw.map(function(p){ return {x:(p.lng-minLng)/((maxLng-minLng)||1), y:1-((p.lat-minLat)/((maxLat-minLat)||1))}; });
  }
}catch(e){}
function loadDataV(){
  try{
    let d=JSON.parse(localStorage.getItem('last364')||'null');
    if(d && d.jarak){ DATA.jarak=Number(d.jarak); DATA.waktu=d.waktu||DATA.waktu; DATA.pace=d.pace||DATA.pace; DATA.elev=d.elev||DATA.elev; DATA.mode=d.mode||d.olahraga||'lari'; DATA.kecepatan=d.kecepatan||DATA.kecepatan; }
  }catch(e){}
  document.getElementById('statusVideo').textContent='Mode otomatis: '+DATA.mode+' '+emoticonMode[DATA.mode]+' • Jarak '+DATA.jarak+' km • Durasi ikut data Beranda!';
}
function isOv(id){ let e=document.getElementById(id); return e ? e.checked : true; }
function setRasio(r){
  rasio=r;
  document.getElementById('previewVideo').style.aspectRatio=r;
  document.getElementById('selectRasio').value=r;
  // FIX GEPENG: Canvas harus ikut rasio preview, jangan dipaksa 1080x1350 terus!
  drawFrame();
}
function nextTemplateVideo(){ idxV=(idxV+1)%listV.length; updateVideoInfo(); }
function prevTemplateVideo(){ idxV=(idxV-1+listV.length)%listV.length; updateVideoInfo(); }
function updateVideoInfo(){
  document.getElementById('txtTemplateVideo').textContent=(idxV+1)+' / '+listV.length;
  document.getElementById('txtNamaVideo').textContent=listV[idxV].nama;
  document.getElementById('labelVideo').textContent=listV[idxV].nama.toUpperCase();
  document.getElementById('panelOverlayLive').style.display = (listV[idxV].id==='live') ? 'block' : 'none';
  updateOverlay();
  drawFrame();
}
function updateOverlay(){
  let show = listV[idxV].id==='live';
  // Map: flex karena bulat, Speed/Data/Logo: block
  document.getElementById('ovMap').style.display = (show && isOv('tglOvMap')) ? 'flex' : 'none';
  document.getElementById('ovSpeed').style.display = (show && isOv('tglOvSpeed')) ? 'block' : 'none';
  document.getElementById('ovData').style.display = (show && isOv('tglOvData')) ? 'block' : 'none';
  document.getElementById('ovLogo').style.display = (show && isOv('tglOvLogo')) ? 'block' : 'none';
  let m={map:'ovMap', speed:'ovSpeed', data:'ovData', logo:'ovLogo'};
  Object.keys(m).forEach(function(k){ let el=document.getElementById(m[k]); el.style.left=ovPos[k].x+'%'; el.style.top=ovPos[k].y+'%'; el.style.width=ovPos[k].w+'%'; el.style.outline = (k===ovAktif && show) ? '2px dashed #00E676' : 'none'; });
  if(show) document.getElementById('txtOvAktif').textContent=ovAktif.toUpperCase();
}
function modeLive(m){ modeLiveTipe=m; idxV=2; updateVideoInfo(); playVideo(); document.getElementById('statusVideo').textContent='Live mode: '+m+'! Overlay bisa di-drag + besar/kecil!'; }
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
  let cv=document.getElementById('canvasVideo'); if(!cv) return; let ctx=cv.getContext('2d');
  // FIX GEPENG: w/h canvas harus SAMA dengan rasio yang dipilih, jangan 1080x1350 terus!
  let w=1080, h=1350;
  if(rasio==='9/16') h=1920;
  if(rasio==='1/1') h=1080;
  if(rasio==='16/9') h=608;
  if(rasio==='4/5') h=1350;
  if(cv.width!==w || cv.height!==h){ cv.width=w; cv.height=h; }
  cv.style.aspectRatio=rasio;
  let prog = listV[idxV].id==='live' ? 1 : (t % 400)/400;
  let n = Math.max(2, Math.floor(RUTE.length * prog));
  let titik = RUTE[Math.min(n-1, RUTE.length-1)];
  let jarakNow = (DATA.jarak * prog).toFixed(2);
  if(listV[idxV].id==='live'){
    // LIVE: Canvas CUMA gambar background video / peta, TIDAK gambar data lagi! Data-nya di HTML Overlay, biar TIDAK DOUBLE!
    if(videoEl){
      if(modeLiveTipe==='kamera'){
        // Cover, biar tidak gepeng: potong tengah, bukan tarik!
        let vw=videoEl.videoWidth||w, vh=videoEl.videoHeight||h;
        let s=Math.max(w/vw, h/vh);
        let dw=vw*s, dh=vh*s;
        ctx.drawImage(videoEl, (w-dw)/2, (h-dh)/2, dw, dh);
      } else {
        gambarPetaDark(ctx, w, h, 0, 0, 1);
        try{
          let vw=videoEl.videoWidth||300, vh=videoEl.videoHeight||300;
          let bw=w*0.38, bh=h*0.22;
          let s=Math.max(bw/vw, bh/vh);
          let dw=vw*s, dh=vh*s;
          ctx.save(); ctx.beginPath(); ctx.rect(w*0.55, 60, bw, bh); ctx.clip();
          ctx.drawImage(videoEl, w*0.55+(bw-dw)/2, 60+(bh-dh)/2, dw, dh);
          ctx.restore();
        }catch(e){}
        ctx.strokeStyle='#00E676'; ctx.lineWidth=4; ctx.strokeRect(w*0.55, 60, w*0.38, h*0.22);
      }
    } else {
      gambarPetaDark(ctx, w, h, 0, 0, 1);
      ctx.fillStyle='rgba(0,0,0,0.3)'; ctx.fillRect(0,0,w,h);
      ctx.font='120px Arial'; ctx.textAlign='center'; ctx.fillText('🎥', w/2, h/2);
      ctx.font='700 36px Arial'; ctx.fillText('LIVE - UPLOAD VIDEO / LIVE KAMERA', w/2, h/2+80);
    }
    // SPEEDOMETER BUSUR + JARUM - Tren cycling! Update HTML Overlay aja!
    let speedNow = DATA.mode==='sepeda' ? Math.round(8+22*((t%100)/100)) : Math.round(8+8*((t%100)/100));
    if(!playing) speedNow = DATA.mode==='sepeda' ? 22 : 12;
    let persen = Math.min(100, speedNow/40*100);
    let warnaSpeed = persen<50 ? '#00E676' : persen<80 ? '#FFD700' : '#FF5252';
    let jarum = document.getElementById('jarumSpeed');
    let arc = document.getElementById('arcSpeed');
    if(jarum){ jarum.style.transform = 'rotate('+(-90 + persen*1.8)+'deg)'; }
    if(arc){ arc.style.stroke = warnaSpeed; arc.style.strokeDashoffset = 173 - (173*persen/100); }
    let elSpeed=document.getElementById('txtSpeedLive');
    if(elSpeed){ elSpeed.textContent = DATA.mode==='sepeda' ? speedNow : DATA.pace; }
       let elLabel=document.getElementById('labelSpeedLive');
    if(elLabel){ elLabel.textContent = DATA.mode==='sepeda' ? 'SPEED' : 'PACE'; }
    let elSatuan=document.getElementById('satuanSpeedLive');
    if(elSatuan){ elSatuan.textContent = DATA.mode==='sepeda' ? 'km/jam' : '/km'; }
    let elDist=document.getElementById('txtDistLive'); if(elDist) elDist.textContent = DATA.jarak+' km';
    let elPace=document.getElementById('txtPaceLive'); if(elPace) elPace.textContent = DATA.pace+' /km';
    return; // STOP! Jangan gambar data di canvas lagi buat Live!
  } else {
    // Timelapse / Flyover: Data-nya di canvas, karena HTML Overlay disembunyikan!
    let camX=0, camY=0, zoom=1;
    if(listV[idxV].id==='flyover'){ camX = titik.x - 0.5/1.8; camY = titik.y - 0.55/1.8; zoom=1.8; }
    gambarPetaDark(ctx, w, h, camX, camY, zoom);
    ctx.save();
    if(listV[idxV].id==='flyover'){ ctx.translate(-camX*w, -camY*h); ctx.scale(zoom, zoom); ctx.transform(1, 0, -0.15, 0.9, 0, 0); }
    ctx.strokeStyle='#00E676'; ctx.lineWidth=12; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.shadowColor='#00E676'; ctx.shadowBlur=18;
    ctx.beginPath();
    for(let i=0;i<n;i++){ let px=RUTE[i].x*w, py=RUTE[i].y*h; if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py); }
    ctx.stroke(); ctx.shadowBlur=0;
    let emo = emoticonMode[DATA.mode]||'🏃';
    ctx.font='72px Arial'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.shadowColor='rgba(0,0,0,0.9)'; ctx.shadowBlur=10;
    ctx.fillText(emo, titik.x*w, titik.y*h - 18);
    ctx.fillStyle='#FFD700'; ctx.beginPath(); ctx.arc(titik.x*w, titik.y*h+28, 10, 0, Math.PI*2); ctx.fill();
    ctx.restore();
    ctx.fillStyle='#fff'; ctx.textAlign='left'; ctx.shadowColor='rgba(0,0,0,0.9)'; ctx.shadowBlur=12;
    ctx.font='700 32px Arial'; ctx.fillText('Jarak', 60, h-290);
    ctx.font='900 92px Arial'; ctx.fillText(jarakNow+' km', 60, h-200);
    ctx.font='700 32px Arial'; ctx.fillText('Waktu '+DATA.waktu+'  •  Pace '+DATA.pace+'  •  Elev '+DATA.elev+' m', 60, h-150);
    ctx.shadowBlur=0;
    if(listV[idxV].id==='timelapse') ctx.fillText('TIMELAPSE DARI ATAS • MOVE 364', 60, 80);
    if(listV[idxV].id==='flyover') ctx.fillText('FLYOVER 3D • NGIKUTIN '+emo+' • MOVE 364', 60, 80);
    ctx.strokeStyle='rgba(255,255,255,0.5)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(60, h-120); ctx.lineTo(w-60, h-120); ctx.stroke();
    ctx.strokeStyle='#00E676'; ctx.lineWidth=4; ctx.beginPath();
    for(let i=0;i<=20;i++){ let px=60 + (w-120)*i/20; let py=h-120 - Math.sin(i*0.6)*22*prog; if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py); }
    ctx.stroke();
  }
}
function loop(){ if(!playing) return; t++; drawFrame(); raf=requestAnimationFrame(loop); }
function togglePlay(){
  if(playing){ playing=false; cancelAnimationFrame(raf); document.getElementById('btnPlayPause').textContent='▶️ Play'; document.getElementById('statusVideo').textContent='Pause.'; }
  else { playing=true; document.getElementById('btnPlayPause').textContent='⏸️ Pause'; document.getElementById('statusVideo').textContent='Play...'; loop(); }
}
function playVideo(){ if(!playing) togglePlay(); }
function pauseVideo(){ if(playing) togglePlay(); }
function downloadVideo(){
  let cv=document.getElementById('canvasVideo');
  let s=cv.captureStream(30); recorder=new MediaRecorder(s, {mimeType:'video/webm'});
  chunks=[]; recorder.ondataavailable=function(e){ if(e.data.size>0) chunks.push(e.data); };
  recorder.onstop=function(){ let blob=new Blob(chunks,{type:'video/webm'}); let a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='MOVE364-VIDEO-'+Date.now()+'.webm'; a.click(); document.getElementById('statusVideo').textContent='Didownload! Durasi ikut data Beranda!'; };
  recorder.start(); if(!playing) togglePlay();
  document.getElementById('statusVideo').textContent='⬇ Merekam untuk Download 15 detik...';
  setTimeout(function(){ recorder.stop(); if(playing) togglePlay(); }, 15000);
}
function mulaiLive(){
  navigator.mediaDevices.getUserMedia({video:true, audio:false}).then(function(s){
    videoEl=document.createElement('video'); videoEl.srcObject=s; videoEl.play();
    idxV=2; updateVideoInfo(); if(!playing) togglePlay();
    document.getElementById('statusVideo').textContent='Live kamera jalan! Overlay bisa di-drag + besar/kecil!';
  }).catch(function(){ document.getElementById('statusVideo').textContent='Kamera ditolak. Pakai Upload Video aja.'; });
}
document.getElementById('fileVideo').addEventListener('change', function(e){
  let f=e.target.files[0]; if(!f) return;
  videoEl=document.createElement('video'); videoEl.src=URL.createObjectURL(f); videoEl.loop=true; videoEl.muted=true; videoEl.play();
  idxV=2; updateVideoInfo(); if(!playing) togglePlay();
  document.getElementById('statusVideo').textContent='Video live kamu jadi background! Overlay bisa diatur!';
});
function initOvDrag(){
  let prev=document.getElementById('previewVideo');
  let mode=null, startX=0, startY=0, startOv=null;
  let mapEl={map:'ovMap', speed:'ovSpeed', data:'ovData', logo:'ovLogo'};
  Object.keys(mapEl).forEach(function(k){
    let el=document.getElementById(mapEl[k]);
    el.addEventListener('pointerdown', function(e){
      if(listV[idxV].id!=='live') return;
      ovAktif=k; updateOverlay();
      if(e.target.classList.contains('ovHandle')) return;
      mode='drag'; startX=e.clientX; startY=e.clientY; startOv={x:ovPos[k].x, y:ovPos[k].y};
      try{el.setPointerCapture(e.pointerId);}catch(err){}
    });
    el.addEventListener('pointermove', function(e){
      if(mode==='drag' && ovAktif===k){
        let rect=prev.getBoundingClientRect();
        ovPos[k].x=Math.max(2,Math.min(85, startOv.x+(e.clientX-startX)/rect.width*100));
        ovPos[k].y=Math.max(2,Math.min(85, startOv.y+(e.clientY-startY)/rect.height*100));
        updateOverlay();
      }
    });
    el.addEventListener('pointerup', function(){ mode=null; });
    let h=el.querySelector('.ovHandle');
    h.addEventListener('pointerdown', function(e){ e.stopPropagation(); ovAktif=k; updateOverlay(); mode='resize'; startX=e.clientX; startOv={w:ovPos[k].w}; try{h.setPointerCapture(e.pointerId);}catch(err){} });
    h.addEventListener('pointermove', function(e){ if(mode==='resize' && ovAktif===k){ ovPos[k].w=Math.max(12,Math.min(60, startOv.w+(e.clientX-startX)/3)); updateOverlay(); } });
    h.addEventListener('pointerup', function(){ mode=null; });
  });
}
window.onload=function(){ loadDataV(); setRasio('9/16'); updateVideoInfo(); initOvDrag(); drawFrame(); };