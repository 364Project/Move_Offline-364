// MOVE 364 - video.js v16 - GYRO STABIL tanpa delay, miring dibenerin real-time, + LOGO + Kamera Belakang + 8Mbps
let DATA = {jarak:10.87, waktu:'51:22', pace:"4'44", elev:192, mode:'lari', kecepatan:12.7};
let idxV = 0;
let listV = [{id:'timelapse', nama:'1. Timelapse - Dari Atas'}, {id:'flyover', nama:'2. Flyover 3D - Ngikutin Dari Belakang'}, {id:'live', nama:'3. Live - Overlay Atur Sendiri'}];
let rasio = '9/16';
let emoticonMode = {lari:'🏃', jalan:'🚶', sepeda:'🚴', hiking:'🥾'};
let playing = false, t = 0, raf = null, videoEl = null, recorder = null, chunks = [];
let modeLiveTipe = 'kamera';
let ovAktif = 'map';
let ovPos = {};
ovPos.map = {x:68,y:4,w:28};
ovPos.speed = {x:4,y:68,w:44};
ovPos.data = {x:58,y:72,w:38};
ovPos.logo = {x:42,y:88,w:16};
let RUTE = [{x:0.12,y:0.82},{x:0.20,y:0.68},{x:0.28,y:0.72},{x:0.35,y:0.55},{x:0.42,y:0.60},{x:0.50,y:0.42},{x:0.58,y:0.48},{x:0.65,y:0.30},{x:0.73,y:0.35},{x:0.82,y:0.18},{x:0.90,y:0.25}];
let liveSpeed = 0;
let livePace = '--';
let isRekam = false;
let watchId = null;
let liveTrack = [];
let camDepan = true;
let streamLive = null;
let logoImg = new Image();
logoImg.src = 'assets/logo.png';
let stabOn = true;
let tiltTarget = 0;
let tiltSmooth = 0;
function initGyro(){
  if(typeof DeviceOrientationEvent!=='undefined' && typeof DeviceOrientationEvent.requestPermission==='function'){
    DeviceOrientationEvent.requestPermission().then(function(r){ if(r==='granted'){ window.addEventListener('deviceorientation', onGyro); } }).catch(function(){});
  } else {
    window.addEventListener('deviceorientation', onGyro);
  }
}
function onGyro(e){
  if(e.gamma===null || e.gamma===undefined) return;
  let g = e.gamma;
  if(g>30) g=30; if(g<-30) g=-30;
  tiltTarget = g * Math.PI/180;
}
function toggleStabil(){
  stabOn = !stabOn;
  let b=document.getElementById('btnStabil');
  let lbl=document.getElementById('labelStabil');
  if(b){ b.textContent = stabOn ? 'ON' : 'OFF'; b.style.background = stabOn ? '#00E676' : '#555'; b.style.borderColor = stabOn ? '#00E676' : '#FF5252'; b.style.color = stabOn ? '#000' : '#fff'; }
  if(lbl){ lbl.textContent = stabOn ? '📐 STABIL ON' : '📐 STABIL OFF'; lbl.style.background = stabOn ? '#00E676' : '#FF5252'; lbl.style.color = stabOn ? '#000' : '#fff'; }
  document.getElementById('statusVideo').textContent = stabOn ? '📐 Stabil Gyro ON! Miring dibenerin, tanpa delay!' : '📐 Stabil Gyro OFF! Gambar mentah!';
}
try{
  let tRaw = JSON.parse(localStorage.getItem('track364')||'null');
  if(tRaw && tRaw.length>5){
    let lats = tRaw.map(function(p){ return p.lat; });
    let lngs = tRaw.map(function(p){ return p.lng; });
    let minLat=Math.min.apply(null,lats), maxLat=Math.max.apply(null,lats), minLng=Math.min.apply(null,lngs), maxLng=Math.max.apply(null,lngs);
    RUTE = tRaw.map(function(p){ return {x:(p.lng-minLng)/((maxLng-minLng)||1), y:1-((p.lat-minLat)/((maxLat-minLat)||1))}; });
  }
}catch(e){}
function loadDataV(){
  try{
    let d=JSON.parse(localStorage.getItem('last364')||'null');
    if(d && d.jarak){ DATA.jarak=Number(d.jarak); DATA.waktu=d.waktu||DATA.waktu; DATA.pace=d.pace||DATA.pace; DATA.elev=d.elev||DATA.elev; DATA.mode=d.mode||d.olahraga||'lari'; DATA.kecepatan=d.kecepatan||DATA.kecepatan; }
  }catch(e){}
  document.getElementById('statusVideo').textContent='Timelapse ikut Beranda. Live ikut GPS real-time!';
}
function isOv(id){ let e=document.getElementById(id); return e ? e.checked : true; }
function setRasio(r){ rasio=r; document.getElementById('previewVideo').style.aspectRatio=r; document.getElementById('selectRasio').value=r; drawFrame(); }
function nextTemplateVideo(){ idxV=(idxV+1)%listV.length; updateVideoInfo(); }
function prevTemplateVideo(){ idxV=(idxV-1+listV.length)%listV.length; updateVideoInfo(); }
function updateVideoInfo(){
  document.getElementById('txtTemplateVideo').textContent=(idxV+1)+' / '+listV.length;
  document.getElementById('txtNamaVideo').textContent=listV[idxV].nama;
  document.getElementById('labelVideo').textContent=listV[idxV].nama.toUpperCase();
  document.getElementById('panelOverlayLive').style.display = (listV[idxV].id==='live') ? 'block' : 'none';
  updateOverlay(); drawFrame();
}
function updateOverlay(){
  let show = listV[idxV].id==='live';
  let hideHtml = isRekam;
  document.getElementById('ovMap').style.display = (show && isOv('tglOvMap') && !hideHtml) ? 'flex' : 'none';
  document.getElementById('ovSpeed').style.display = (show && isOv('tglOvSpeed') && !hideHtml) ? 'block' : 'none';
  document.getElementById('ovData').style.display = (show && isOv('tglOvData') && !hideHtml) ? 'block' : 'none';
  document.getElementById('ovLogo').style.display = (show && isOv('tglOvLogo') && !hideHtml) ? 'block' : 'none';
  let m={map:'ovMap', speed:'ovSpeed', data:'ovData', logo:'ovLogo'};
  Object.keys(m).forEach(function(k){ let el=document.getElementById(m[k]); el.style.left=ovPos[k].x+'%'; el.style.top=ovPos[k].y+'%'; el.style.width=ovPos[k].w+'%'; el.style.outline = (k===ovAktif && show && !isRekam) ? '2px dashed #00E676' : 'none'; });
  if(show) document.getElementById('txtOvAktif').textContent=ovAktif.toUpperCase();
}
function modeLive(m){ modeLiveTipe=m; idxV=2; updateVideoInfo(); playVideo(); document.getElementById('statusVideo').textContent='Live mode: '+m+'!'; }
function startGPS(){
  if(!navigator.geolocation || watchId!==null) return;
  watchId = navigator.geolocation.watchPosition(function(pos){
    let s = pos.coords.speed;
    if(s===null || s===undefined || isNaN(s)) s = 0;
    let raw = Math.max(0, s*3.6);
    liveSpeed = liveSpeed*0.6 + raw*0.4;
    if(liveSpeed<0.8){ livePace='--'; }
    else {
      let secPerKm = 3600/liveSpeed;
      let mnt = Math.floor(secPerKm/60);
      let dtk = Math.floor(secPerKm%60);
      if(mnt>59) livePace='--';
      else livePace = mnt+"'"+(dtk<10?'0':'')+dtk;
    }
    let last = liveTrack[liveTrack.length-1];
    if(!last || Math.abs(pos.coords.latitude-last.lat)>0.00002 || Math.abs(pos.coords.longitude-last.lng)>0.00002){
      liveTrack.push({lat:pos.coords.latitude, lng:pos.coords.longitude});
    }
    if(liveTrack.length>300) liveTrack.shift();
    drawMiniMap();
  }, function(){}, {enableHighAccuracy:true, maximumAge:500, timeout:10000});
}
function jamNow(){
  let d=new Date();
  let p=function(n){ return n<10?'0'+n:''+n; };
  return p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds());
}
function mapXY(p, center, size){
  let span = 0.0002;
  let x = size/2 + ((p.lng-center.lng)/span)*size;
  let y = size/2 - ((p.lat-center.lat)/span)*size;
  return {x:x, y:y};
}
function drawMiniMap(){
  let mc=document.getElementById('miniMap'); if(!mc) return;
  let c=mc.getContext('2d');
  c.fillStyle='#121212'; c.fillRect(0,0,220,220);
  if(liveTrack.length<1){
    c.fillStyle='#fff'; c.textAlign='center';
    c.font='700 18px Arial'; c.fillText('PETA', 110, 100);
    c.font='14px Arial'; c.fillText('Jalan dulu', 110, 125);
    c.fillText('biar rute muncul', 110, 145);
    c.fillStyle='#FFD700'; c.beginPath(); c.arc(110,110,8,0,Math.PI*2); c.fill();
    return;
  }
  let center = liveTrack[liveTrack.length-1];
  c.strokeStyle='#00E676'; c.lineWidth=4; c.lineCap='round'; c.lineJoin='round';
  c.beginPath();
  let started=false;
  liveTrack.forEach(function(p){
    let pt=mapXY(p, center, 220);
    if(pt.x<-50||pt.x>270||pt.y<-50||pt.y>270) return;
    if(!started){ c.moveTo(pt.x, pt.y); started=true; } else { c.lineTo(pt.x, pt.y); }
  });
  c.stroke();
  c.fillStyle='#FFD700'; c.beginPath(); c.arc(110,110,8,0,Math.PI*2); c.fill();
  c.fillStyle='#fff'; c.beginPath(); c.arc(110,110,3,0,Math.PI*2); c.fill();
}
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
function drawOverlayKeCanvas(ctx, w, h){
  if(!isRekam) return;
  ctx.save();
  if(isOv('tglOvMap')){
    let mx=w*ovPos.map.x/100, my=h*ovPos.map.y/100, mw=w*ovPos.map.w/100;
    ctx.save();
    ctx.beginPath(); ctx.arc(mx+mw/2, my+mw/2, mw/2, 0, Math.PI*2); ctx.clip();
    ctx.fillStyle='#121212'; ctx.fillRect(mx, my, mw, mw);
    if(liveTrack.length>1){
      let center = liveTrack[liveTrack.length-1];
      ctx.strokeStyle='#00E676'; ctx.lineWidth=4; ctx.lineCap='round'; ctx.lineJoin='round';
      ctx.beginPath();
      let started=false;
      liveTrack.forEach(function(p){
        let pt=mapXY(p, center, mw);
        let x=mx+pt.x, y=my+pt.y;
        if(x<mx-50||x>mx+mw+50||y<my-50||y>my+mw+50) return;
        if(!started){ ctx.moveTo(x,y); started=true; } else { ctx.lineTo(x,y); }
      });
      ctx.stroke();
    } else {
      ctx.fillStyle='#fff'; ctx.textAlign='center';
      ctx.font='700 16px Arial'; ctx.fillText('PETA', mx+mw/2, my+mw/2);
    }
    ctx.fillStyle='#FFD700'; ctx.beginPath(); ctx.arc(mx+mw/2, my+mw/2, 7, 0, Math.PI*2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle='rgba(255,255,255,0.4)'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(mx+mw/2, my+mw/2, mw/2, 0, Math.PI*2); ctx.stroke();
  }
  if(isOv('tglOvSpeed')){
    let x=w*ovPos.speed.x/100, y=h*ovPos.speed.y/100, bw=w*ovPos.speed.w/100, bh=h*0.15;
    ctx.fillStyle='rgba(0,0,0,0.72)';
    ctx.beginPath(); ctx.roundRect(x,y,bw,bh,28); ctx.fill();
    ctx.strokeStyle='#333'; ctx.lineWidth=10; ctx.lineCap='round';
    ctx.beginPath(); ctx.arc(x+bw/2, y+78, 70, Math.PI, 0); ctx.stroke();
    let persen=Math.min(100, liveSpeed/40*100);
    ctx.strokeStyle=persen<50?'#00E676':persen<80?'#FFD700':'#FF5252';
    ctx.beginPath(); ctx.arc(x+bw/2, y+78, 70, Math.PI, Math.PI+(persen/100)*Math.PI); ctx.stroke();
    ctx.fillStyle='#fff'; ctx.textAlign='center';
    ctx.font='700 16px Arial'; ctx.fillText('SPEED', x+bw/2, y+108);
    ctx.font='900 30px Arial'; ctx.fillText(liveSpeed.toFixed(1)+' km/jam', x+bw/2, y+142);
  }
  if(isOv('tglOvData')){
    let x=w*ovPos.data.x/100, y=h*ovPos.data.y/100, bw=w*ovPos.data.w/100, bh=h*0.065;
    ctx.fillStyle='rgba(0,0,0,0.72)';
    ctx.beginPath(); ctx.roundRect(x,y,bw,bh,22); ctx.fill();
    ctx.fillStyle='#fff'; ctx.textAlign='left';
    ctx.font='700 17px Arial';
    ctx.fillText('JAM '+jamNow(), x+16, y+32);
    ctx.fillText('PACE '+livePace+' /km', x+16, y+62);
  }
  if(isOv('tglOvLogo')){
    let x=w*ovPos.logo.x/100, y=h*ovPos.logo.y/100, bw=w*ovPos.logo.w/100;
    if(logoImg.complete && logoImg.naturalWidth>0){
      let lh=bw*logoImg.naturalHeight/logoImg.naturalWidth;
      ctx.drawImage(logoImg, x, y, bw, lh);
    } else {
      ctx.fillStyle='rgba(0,0,0,0.72)';
      ctx.beginPath(); ctx.roundRect(x,y,bw,50,12); ctx.fill();
      ctx.fillStyle='#00E676'; ctx.textAlign='center';
      ctx.font='900 22px Arial'; ctx.fillText('MOVE 364', x+bw/2, y+32);
    }
  }
  ctx.restore();
}
function drawFrame(){
  let cv=document.getElementById('canvasVideo'); if(!cv) return; let ctx=cv.getContext('2d');
  let w=720, h=900;
  if(rasio==='9/16') h=1280;
  if(rasio==='1/1') h=720;
  if(rasio==='16/9') h=405;
  if(rasio==='4/5') h=900;
  if(cv.width!==w || cv.height!==h){ cv.width=w; cv.height=h; }
  cv.style.aspectRatio=rasio;
  let prog = listV[idxV].id==='live' ? 1 : (t % 400)/400;
  let n = Math.max(2, Math.floor(RUTE.length * prog));
  let titik = RUTE[Math.min(n-1, RUTE.length-1)];
  let jarakNow = (DATA.jarak * prog).toFixed(2);
  if(listV[idxV].id==='live'){
    tiltSmooth = tiltSmooth + (tiltTarget - tiltSmooth)*0.35;
    if(videoEl){
      if(modeLiveTipe==='kamera'){
        let vw=videoEl.videoWidth||w, vh=videoEl.videoHeight||h;
        let s=Math.max(w/vw, h/vh);
        let dw=vw*s, dh=vh*s;
        if(stabOn){
          ctx.save();
          ctx.translate(w/2, h/2);
          ctx.rotate(-tiltSmooth);
          ctx.scale(1.15, 1.15);
          ctx.drawImage(videoEl, (w-dw)/2 - w/2, (h-dh)/2 - h/2, dw, dh);
          ctx.restore();
        } else {
          ctx.drawImage(videoEl, (w-dw)/2, (h-dh)/2, dw, dh);
        }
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
    let persen = Math.min(100, liveSpeed/40*100);
    let warnaSpeed = persen<50 ? '#00E676' : persen<80 ? '#FFD700' : '#FF5252';
    let jarum = document.getElementById('jarumSpeed');
    let arc = document.getElementById('arcSpeed');
    if(jarum){ jarum.style.transform = 'rotate('+(-90 + persen*1.8)+'deg)'; }
    if(arc){ arc.style.stroke = warnaSpeed; arc.style.strokeDashoffset = 173 - (173*persen/100); }
    let elSpeed=document.getElementById('txtSpeedLive');
    if(elSpeed){ elSpeed.textContent = liveSpeed.toFixed(1); }
    let elLabel=document.getElementById('labelSpeedLive');
    if(elLabel){ elLabel.textContent = 'SPEED'; }
    let elSatuan=document.getElementById('satuanSpeedLive');
    if(elSatuan){ elSatuan.textContent = 'km/jam'; }
    let elJam=document.getElementById('txtJamLive'); if(elJam) elJam.textContent = jamNow();
    let elPace=document.getElementById('txtPaceLive'); if(elPace) elPace.textContent = livePace+' /km';
    drawOverlayKeCanvas(ctx, w, h);
    return;
  } else {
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
function loop(){ if(!playing) return; t++; drawFrame(); setTimeout(function(){ raf=requestAnimationFrame(loop); }, 33); }
function togglePlay(){
  if(playing){ playing=false; cancelAnimationFrame(raf); document.getElementById('btnPlayPause').textContent='▶️ Play'; document.getElementById('statusVideo').textContent='Pause.'; }
  else { playing=true; document.getElementById('btnPlayPause').textContent='⏸️ Pause'; document.getElementById('statusVideo').textContent='Play...'; loop(); }
}
function playVideo(){ if(!playing) togglePlay(); }
function pauseVideo(){ if(playing) togglePlay(); }
function toggleRekamLive(){
  let btn=document.getElementById('btnRekamLive');
  if(!isRekam){
    isRekam=true; document.body.classList.add('recording');
    if(btn) btn.textContent='■';
    updateOverlay();
    let cv=document.getElementById('canvasVideo');
    let s=cv.captureStream(30); recorder=new MediaRecorder(s, {mimeType:'video/webm', videoBitsPerSecond:8000000});
    chunks=[]; recorder.ondataavailable=function(e){ if(e.data.size>0) chunks.push(e.data); };
    recorder.onstop=function(){ let blob=new Blob(chunks,{type:'video/webm'}); let a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='MOVE364-LIVE-'+Date.now()+'.webm'; a.click(); };
    recorder.start();
    document.getElementById('statusVideo').textContent='⏺ MEREKAM LIVE... Pencet tombol merah lagi untuk STOP & SIMPAN!';
  } else {
    isRekam=false; document.body.classList.remove('recording');
    if(btn) btn.textContent='●';
    updateOverlay();
    if(recorder) recorder.stop();
    document.getElementById('statusVideo').textContent='Tersimpan! Cek Download HP kamu!';
  }
}
function downloadVideo(){
  let cv=document.getElementById('canvasVideo');
  let s=cv.captureStream(30); recorder=new MediaRecorder(s, {mimeType:'video/webm', videoBitsPerSecond:8000000});
  chunks=[]; recorder.ondataavailable=function(e){ if(e.data.size>0) chunks.push(e.data); };
  recorder.onstop=function(){ let blob=new Blob(chunks,{type:'video/webm'}); let a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='MOVE364-VIDEO-'+Date.now()+'.webm'; a.click(); document.getElementById('statusVideo').textContent='Didownload! Durasi ikut data Beranda!'; };
  recorder.start(); if(!playing) togglePlay();
  document.getElementById('statusVideo').textContent='⬇ Merekam untuk Download 15 detik...';
  setTimeout(function(){ recorder.stop(); if(playing) togglePlay(); }, 15000);
}
function mulaiLive(){
  startGPS(); initGyro();
  let mode = camDepan ? 'user' : 'environment';
  navigator.mediaDevices.getUserMedia({video:{facingMode:mode, width:{ideal:1280}, height:{ideal:720}}, audio:false}).then(function(s){
    if(streamLive){ streamLive.getTracks().forEach(function(tr){ tr.stop(); }); }
    streamLive=s;
    videoEl=document.createElement('video'); videoEl.srcObject=s; videoEl.play();
    idxV=2; updateVideoInfo(); if(!playing) togglePlay();
    document.getElementById('statusVideo').textContent='Live kamera jalan! '+(camDepan?'Depan 🤳':'Belakang 🎥')+' • Stabil Gyro ON!';
  }).catch(function(){ document.getElementById('statusVideo').textContent='Kamera ditolak. Pakai Upload Video aja.'; });
}
function flipKamera(){
  camDepan = !camDepan;
  if(streamLive){ streamLive.getTracks().forEach(function(tr){ tr.stop(); }); }
  mulaiLive();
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
      if(listV[idxV].id!=='live' || isRekam) return;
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
window.onload=function(){
  loadDataV(); setRasio('9/16');
  let q=new URLSearchParams(location.search);
  if(q.get('live')==='1'){
    idxV=2; document.body.classList.add('mode-rekam');
    updateVideoInfo(); initOvDrag(); drawFrame();
    setTimeout(function(){ mulaiLive(); }, 300);
  } else {
    updateVideoInfo(); initOvDrag(); drawFrame();
  }
};