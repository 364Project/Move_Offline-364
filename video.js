// MOVE 364 - video.js v18 - MAP ADA JALAN + DATA KECIL IKUT RASIO + LIVE BERSIH + DATA DARI RIWAYAT
let DATA = {jarak:10.04, waktu:'60:12', pace:"6'00", elev:192, mode:'lari', kecepatan:10.0, nama:'Rute Bentuk Anjing'};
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
let liveSpeed = 0, livePace = '--', isRekam = false, watchId = null, liveTrack = [], camDepan = true, streamLive = null;
let logoImg = new Image(); logoImg.src = 'assets/logo.png';
let stabOn = true, tiltTarget = 0, tiltSmooth = 0;
function initGyro(){
  if(typeof DeviceOrientationEvent!=='undefined' && typeof DeviceOrientationEvent.requestPermission==='function'){
    DeviceOrientationEvent.requestPermission().then(function(r){ if(r==='granted'){ window.addEventListener('deviceorientation', onGyro); } }).catch(function(){});
  } else { window.addEventListener('deviceorientation', onGyro); }
}
function onGyro(e){ if(e.gamma===null||e.gamma===undefined) return; let g=e.gamma; if(g>30)g=30; if(g<-30)g=-30; tiltTarget=g*Math.PI/180; }
function toggleStabil(){
  stabOn=!stabOn;
  let b=document.getElementById('btnStabil'); let lbl=document.getElementById('labelStabil');
  if(b){ b.textContent=stabOn?'ON':'OFF'; b.style.background=stabOn?'#00E676':'#555'; b.style.borderColor=stabOn?'#00E676':'#FF5252'; b.style.color=stabOn?'#000':'#fff'; }
  if(lbl){ lbl.textContent=stabOn?'📐 STABIL ON':'📐 STABIL OFF'; lbl.style.background=stabOn?'#00E676':'#FF5252'; lbl.style.color=stabOn?'#000':'#fff'; }
  document.getElementById('statusVideo').textContent=stabOn?'📐 Stabil Gyro ON!':'📐 Stabil Gyro OFF!';
}
// FIX V18: Baca data dari SEMUA kunci, biar Studio Foto + Video nyambung!
function loadDataV(){
  try{
    let d=null;
    let last=JSON.parse(localStorage.getItem('last364')||'null');
    if(last && last.jarak) d=last;
    if(!d){
      let keys=Object.keys(localStorage).filter(k=>k.indexOf('riwayat364')===0);
      for(let k of keys){ let arr=JSON.parse(localStorage.getItem(k)||'[]'); if(arr.length>0 && arr[0].jarak){ d=arr[0]; break; } }
    }
    if(d){
      DATA.jarak=Number(d.jarak)||DATA.jarak; DATA.waktu=d.waktu||DATA.waktu; DATA.pace=d.pace||DATA.pace; DATA.elev=d.elev||DATA.elev; DATA.mode=d.mode||d.olahraga||'lari'; DATA.kecepatan=Number(d.kecepatan)||DATA.kecepatan; DATA.nama=d.nama||DATA.nama;
    }
    let tRaw=JSON.parse(localStorage.getItem('track364')||'null');
    if(tRaw && tRaw.length>5){
      let lats=tRaw.map(p=>p.lat), lngs=tRaw.map(p=>p.lng!==undefined?p.lng:p.lon);
      let minLat=Math.min(...lats), maxLat=Math.max(...lats), minLng=Math.min(...lngs), maxLng=Math.max(...lngs);
      RUTE=tRaw.map(p=>({x:( (p.lng!==undefined?p.lng:p.lon)-minLng)/((maxLng-minLng)||1), y:1-((p.lat-minLat)/((maxLat-minLat)||1))}));
      // Hitung jarak asli dari track biar tidak 0.00
      let jj=0; for(let i=1;i<tRaw.length;i++){ let a=tRaw[i-1], b=tRaw[i]; let R=6371, dLa=(b.lat-a.lat)*Math.PI/180, dLo=((b.lng!==undefined?b.lng:b.lon)-(a.lng!==undefined?a.lng:a.lon))*Math.PI/180; let h=Math.sin(dLa/2)**2+Math.cos(a.lat*Math.PI/180)*Math.cos(b.lat*Math.PI/180)*Math.sin(dLo/2)**2; jj+=2*R*Math.asin(Math.sqrt(h)); }
      if(jj>0.5) DATA.jarak=jj;
    }
  }catch(e){}
  document.getElementById('statusVideo').textContent='Data: '+(DATA.nama||'')+' • '+DATA.jarak.toFixed(2)+' km • Timelapse ikut Riwayat!';
}
function isOv(id){ let e=document.getElementById(id); return e?e.checked:true; }
function setRasio(r){ rasio=r; document.getElementById('previewVideo').style.aspectRatio=r; document.getElementById('selectRasio').value=r; drawFrame(); }
function nextTemplateVideo(){ idxV=(idxV+1)%listV.length; updateVideoInfo(); }
function prevTemplateVideo(){ idxV=(idxV-1+listV.length)%listV.length; updateVideoInfo(); }
function updateVideoInfo(){
  document.getElementById('txtTemplateVideo').textContent=(idxV+1)+' / '+listV.length;
  document.getElementById('txtNamaVideo').textContent=listV[idxV].nama;
  document.getElementById('labelVideo').textContent=listV[idxV].nama.toUpperCase();
  document.getElementById('panelOverlayLive').style.display=(listV[idxV].id==='live')?'block':'none';
  // FIX V18: Flip + Gyro cuma muncul pas LIVE!
  let isLive=listV[idxV].id==='live';
  document.body.classList.toggle('show-live-ctrl', isLive);
  updateOverlay(); drawFrame();
}
function updateOverlay(){
  let show=listV[idxV].id==='live'; let hideHtml=isRekam;
  document.getElementById('ovMap').style.display=(show&&isOv('tglOvMap')&&!hideHtml)?'flex':'none';
  document.getElementById('ovSpeed').style.display=(show&&isOv('tglOvSpeed')&&!hideHtml)?'block':'none';
  document.getElementById('ovData').style.display=(show&&isOv('tglOvData')&&!hideHtml)?'block':'none';
  document.getElementById('ovLogo').style.display=(show&&isOv('tglOvLogo')&&!hideHtml)?'block':'none';
  let m={map:'ovMap',speed:'ovSpeed',data:'ovData',logo:'ovLogo'};
  Object.keys(m).forEach(function(k){ let el=document.getElementById(m[k]); el.style.left=ovPos[k].x+'%'; el.style.top=ovPos[k].y+'%'; el.style.width=ovPos[k].w+'%'; el.style.outline=(k===ovAktif&&show&&!isRekam)?'2px dashed #00E676':'none'; });
  if(show) document.getElementById('txtOvAktif').textContent=ovAktif.toUpperCase();
}
function modeLive(m){ modeLiveTipe=m; idxV=2; updateVideoInfo(); playVideo(); }
function startGPS(){
  if(!navigator.geolocation||watchId!==null) return;
  watchId=navigator.geolocation.watchPosition(function(pos){
    let s=pos.coords.speed; if(s===null||s===undefined||isNaN(s)) s=0;
    let raw=Math.max(0,s*3.6); liveSpeed=liveSpeed*0.6+raw*0.4;
    if(liveSpeed<0.8) livePace='--';
    else{ let sec=3600/liveSpeed, mn=Math.floor(sec/60), dt=Math.floor(sec%60); livePace=mn>59?'--':mn+"'"+(dt<10?'0':'')+dt; }
    let last=liveTrack[liveTrack.length-1];
    if(!last||Math.abs(pos.coords.latitude-last.lat)>0.00002||Math.abs(pos.coords.longitude-last.lng)>0.00002) liveTrack.push({lat:pos.coords.latitude,lng:pos.coords.longitude});
    if(liveTrack.length>300) liveTrack.shift(); drawMiniMap();
  },function(){},{enableHighAccuracy:true,maximumAge:500,timeout:10000});
}
function jamNow(){ let d=new Date(); let p=n=>n<10?'0'+n:''+n; return p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds()); }
function mapXY(p,center,size){ let span=0.0002; return {x:size/2+((p.lng-center.lng)/span)*size, y:size/2-((p.lat-center.lat)/span)*size}; }
function drawMiniMap(){
  let mc=document.getElementById('miniMap'); if(!mc) return; let c=mc.getContext('2d');
  c.fillStyle='#121212'; c.fillRect(0,0,220,220);
  if(liveTrack.length<1){ c.fillStyle='#fff'; c.textAlign='center'; c.font='700 18px Arial'; c.fillText('PETA',110,100); c.font='14px Arial'; c.fillText('Jalan dulu',110,125); c.fillText('biar rute muncul',110,145); c.fillStyle='#FFD700'; c.beginPath(); c.arc(110,110,8,0,Math.PI*2); c.fill(); return; }
  let center=liveTrack[liveTrack.length-1];
  c.strokeStyle='#00E676'; c.lineWidth=4; c.lineCap='round'; c.lineJoin='round'; c.beginPath(); let st=false;
  liveTrack.forEach(p=>{ let pt=mapXY(p,center,220); if(pt.x<-50||pt.x>270||pt.y<-50||pt.y>270) return; if(!st){c.moveTo(pt.x,pt.y);st=true;} else c.lineTo(pt.x,pt.y); }); c.stroke();
  c.fillStyle='#FFD700'; c.beginPath(); c.arc(110,110,8,0,Math.PI*2); c.fill(); c.fillStyle='#fff'; c.beginPath(); c.arc(110,110,3,0,Math.PI*2); c.fill();
}
// V19: MAP REAL dari OpenStreetMap, bukan karangan!
let tileCache = {};
function getTileImg(x,y,z){
  let key=z+'/'+x+'/'+y;
  if(tileCache[key]) return tileCache[key];
  let img=new Image();
  img.crossOrigin='anonymous';
  img.src='https://tile.openstreetmap.org/'+z+'/'+x+'/'+y+'.png';
  tileCache[key]=img;
  return img;
}
function latLonToTile(lat,lon,z){
  let n=Math.pow(2,z);
  let xt=Math.floor((lon+180)/360*n);
  let yt=Math.floor((1-Math.log(Math.tan(lat*Math.PI/180)+1/Math.cos(lat*Math.PI/180))/Math.PI)/2*n);
  return {x:xt,y:yt};
}
function gambarPetaDark(ctx,w,h,camX,camY,zoom){
  // Hitung batas rute anjing biar peta-nya pas di Jogja, bukan di mana-mana!
  let lats=[], lngs=[];
  try{ let tRaw=JSON.parse(localStorage.getItem('track364')||'null'); if(tRaw&&tRaw.length>5){ tRaw.forEach(p=>{ lats.push(p.lat); lngs.push(p.lng!==undefined?p.lng:p.lon); }); } }catch(e){}
  if(lats.length<5){
    // Fallback kalau belum ada track: map karangan lama
    ctx.fillStyle='#0E1A13'; ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#2A2A2A'; ctx.lineWidth=10;
    for(let i=0;i<=7;i++){ ctx.beginPath(); ctx.moveTo(0,i*h/7); ctx.lineTo(w,i*h/7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(i*w/7,0); ctx.lineTo(i*w/7,h); ctx.stroke(); }
    return;
  }
  let minLat=Math.min(...lats), maxLat=Math.max(...lats), minLng=Math.min(...lngs), maxLng=Math.max(...lngs);
  let centerLat=(minLat+maxLat)/2, centerLng=(minLng+maxLng)/2;
  let z=15;
  let cTile=latLonToTile(centerLat,centerLng,z);
  let tilesX=4, tilesY=4;
  ctx.save(); ctx.translate(-camX*w,-camY*h); ctx.scale(zoom,zoom);
  // Gambar tile real OSM
  let tileSize=256;
  let totalW=tilesX*tileSize, totalH=tilesY*tileSize;
  let sx=(w-totalW)/2, sy=(h-totalH)/2;
  let anyLoaded=false;
  for(let dx=-2;dx<2;dx++) for(let dy=-2;dy<2;dy++){
    let img=getTileImg(cTile.x+dx,cTile.y+dy,z);
    if(img.complete&&img.naturalWidth>0){ ctx.drawImage(img,sx+(dx+2)*tileSize,sy+(dy+2)*tileSize,tileSize,tileSize); anyLoaded=true; }
  }
  // Kalau tile belum ke-download (offline), gambar map karangan di belakangnya biar tidak hitam
  if(!anyLoaded){
    ctx.fillStyle='#0E1A13'; ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.font='700 18px Arial';
    ctx.fillText('Loading peta real...',w/2,h/2);
    ctx.fillText('Cek internet, tunggu 2 detik',w/2,h/2+24);
  }
  // Gelapin dikit biar rute ijo-nya keliatan jelas di atas peta real!
  ctx.fillStyle='rgba(0,0,0,0.25)'; ctx.fillRect(0,0,w,h);
  ctx.restore();
  // Biar tile-nya ke-refresh pas udah ke-download
  setTimeout(()=>{ if(!playing) drawFrame(); },500);
}
function drawOverlayKeCanvas(ctx,w,h){
  if(!isRekam) return;
  ctx.save();
  if(isOv('tglOvMap')){
    let mx=w*ovPos.map.x/100, my=h*ovPos.map.y/100, mw=w*ovPos.map.w/100;
    ctx.save(); ctx.beginPath(); ctx.arc(mx+mw/2,my+mw/2,mw/2,0,Math.PI*2); ctx.clip(); ctx.fillStyle='#121212'; ctx.fillRect(mx,my,mw,mw);
    if(liveTrack.length>1){
      let center=liveTrack[liveTrack.length-1]; ctx.strokeStyle='#00E676'; ctx.lineWidth=4; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.beginPath(); let st=false;
      liveTrack.forEach(p=>{ let pt=mapXY(p,center,mw); let x=mx+pt.x, y=my+pt.y; if(x<mx-50||x>mx+mw+50||y<my-50||y>my+mw+50) return; if(!st){ctx.moveTo(x,y);st=true;} else ctx.lineTo(x,y); }); ctx.stroke();
    } else { ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.font='700 16px Arial'; ctx.fillText('PETA',mx+mw/2,my+mw/2); }
    ctx.fillStyle='#FFD700'; ctx.beginPath(); ctx.arc(mx+mw/2,my+mw/2,7,0,Math.PI*2); ctx.fill(); ctx.restore();
    ctx.strokeStyle='rgba(255,255,255,0.4)'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(mx+mw/2,my+mw/2,mw/2,0,Math.PI*2); ctx.stroke();
  }
  if(isOv('tglOvSpeed')){
    let x=w*ovPos.speed.x/100, y=h*ovPos.speed.y/100, bw=w*ovPos.speed.w/100, bh=h*0.13;
    ctx.fillStyle='rgba(0,0,0,0.72)'; ctx.beginPath(); ctx.roundRect(x,y,bw,bh,22); ctx.fill();
    ctx.strokeStyle='#333'; ctx.lineWidth=8; ctx.lineCap='round'; ctx.beginPath(); ctx.arc(x+bw/2,y+62,52,Math.PI,0); ctx.stroke();
    let persen=Math.min(100,liveSpeed/40*100); ctx.strokeStyle=persen<50?'#00E676':persen<80?'#FFD700':'#FF5252'; ctx.beginPath(); ctx.arc(x+bw/2,y+62,52,Math.PI,Math.PI+(persen/100)*Math.PI); ctx.stroke();
    ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.font='700 13px Arial'; ctx.fillText('SPEED',x+bw/2,y+88); ctx.font='900 24px Arial'; ctx.fillText(liveSpeed.toFixed(1)+' km/jam',x+bw/2,y+114);
  }
  if(isOv('tglOvData')){
    let x=w*ovPos.data.x/100, y=h*ovPos.data.y/100, bw=w*ovPos.data.w/100, bh=h*0.055;
    ctx.fillStyle='rgba(0,0,0,0.72)'; ctx.beginPath(); ctx.roundRect(x,y,bw,bh,16); ctx.fill();
    ctx.fillStyle='#fff'; ctx.textAlign='left'; ctx.font='700 14px Arial'; ctx.fillText('JAM '+jamNow(),x+12,y+24); ctx.fillText('PACE '+livePace+' /km',x+12,y+46);
  }
  if(isOv('tglOvLogo')){
    let x=w*ovPos.logo.x/100, y=h*ovPos.logo.y/100, bw=w*ovPos.logo.w/100;
    if(logoImg.complete&&logoImg.naturalWidth>0){ let lh=bw*logoImg.naturalHeight/logoImg.naturalWidth; ctx.drawImage(logoImg,x,y,bw,lh); }
    else{ ctx.fillStyle='rgba(0,0,0,0.72)'; ctx.beginPath(); ctx.roundRect(x,y,bw,40,10); ctx.fill(); ctx.fillStyle='#00E676'; ctx.textAlign='center'; ctx.font='900 18px Arial'; ctx.fillText('MOVE 364',x+bw/2,y+26); }
  }
  ctx.restore();
}
function drawFrame(){
  let cv=document.getElementById('canvasVideo'); if(!cv) return; let ctx=cv.getContext('2d');
  let w=720, h=900;
  if(rasio==='9/16') h=1280; if(rasio==='1/1') h=720; if(rasio==='16/9') h=405; if(rasio==='4/5') h=900;
  if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; }
  cv.style.aspectRatio=rasio;
  // FIX V18: Skala font ikut rasio, biar tidak kebesaran di 9:16, tidak kekecilan di 16:9
  let s = w/720; if(rasio==='16/9') s=0.85; if(rasio==='1/1') s=0.95; if(rasio==='4/5') s=0.95;
  let prog=listV[idxV].id==='live'?1:(t%400)/400;
  let n=Math.max(2,Math.floor(RUTE.length*prog));
  let titik=RUTE[Math.min(n-1,RUTE.length-1)];
  let jarakNow=(DATA.jarak*prog).toFixed(2);
  if(listV[idxV].id==='live'){
    tiltSmooth=tiltSmooth+(tiltTarget-tiltSmooth)*0.35;
    if(videoEl){
      if(modeLiveTipe==='kamera'){
        let vw=videoEl.videoWidth||w, vh=videoEl.videoHeight||h; let sc=Math.max(w/vw,h/vh); let dw=vw*sc, dh=vh*sc;
        if(stabOn){ ctx.save(); ctx.translate(w/2,h/2); ctx.rotate(-tiltSmooth); ctx.scale(1.15,1.15); ctx.drawImage(videoEl,(w-dw)/2-w/2,(h-dh)/2-h/2,dw,dh); ctx.restore(); }
        else ctx.drawImage(videoEl,(w-dw)/2,(h-dh)/2,dw,dh);
      } else {
        gambarPetaDark(ctx,w,h,0,0,1);
        try{ let vw=videoEl.videoWidth||300, vh=videoEl.videoHeight||300; let bw=w*0.38, bh=h*0.22; let sc=Math.max(bw/vw,bh/vh); let dw=vw*sc, dh=vh*sc; ctx.save(); ctx.beginPath(); ctx.rect(w*0.55,60,bw,bh); ctx.clip(); ctx.drawImage(videoEl,w*0.55+(bw-dw)/2,60+(bh-dh)/2,dw,dh); ctx.restore(); }catch(e){}
        ctx.strokeStyle='#00E676'; ctx.lineWidth=4; ctx.strokeRect(w*0.55,60,w*0.38,h*0.22);
      }
    } else { gambarPetaDark(ctx,w,h,0,0,1); ctx.fillStyle='rgba(0,0,0,0.3)'; ctx.fillRect(0,0,w,h); ctx.font='120px Arial'; ctx.textAlign='center'; ctx.fillText('🎥',w/2,h/2); ctx.font='700 28px Arial'; ctx.fillText('LIVE - UPLOAD / KAMERA',w/2,h/2+70); }
    let persen=Math.min(100,liveSpeed/40*100); let warna=persen<50?'#00E676':persen<80?'#FFD700':'#FF5252';
    let jarum=document.getElementById('jarumSpeed'); let arc=document.getElementById('arcSpeed');
    if(jarum) jarum.style.transform='rotate('+(-90+persen*1.8)+'deg)';
    if(arc){ arc.style.stroke=warna; arc.style.strokeDashoffset=173-(173*persen/100); }
    let elS=document.getElementById('txtSpeedLive'); if(elS) elS.textContent=liveSpeed.toFixed(1);
    let elJ=document.getElementById('txtJamLive'); if(elJ) elJ.textContent=jamNow();
    let elP=document.getElementById('txtPaceLive'); if(elP) elP.textContent=livePace+' /km';
    drawOverlayKeCanvas(ctx,w,h); return;
  } else {
    let camX=0, camY=0, zoom=1;
    if(listV[idxV].id==='flyover'){ camX=titik.x-0.5/1.8; camY=titik.y-0.55/1.8; zoom=1.8; }
    gambarPetaDark(ctx,w,h,camX,camY,zoom);
    ctx.save();
    if(listV[idxV].id==='flyover'){ ctx.translate(-camX*w,-camY*h); ctx.scale(zoom,zoom); ctx.transform(1,0,-0.15,0.9,0,0); }
    ctx.strokeStyle='#00E676'; ctx.lineWidth=7*s; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.shadowColor='#00E676'; ctx.shadowBlur=12;
    ctx.beginPath(); for(let i=0;i<n;i++){ let px=RUTE[i].x*w, py=RUTE[i].y*h; if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py); } ctx.stroke(); ctx.shadowBlur=0;
    let emo=emoticonMode[DATA.mode]||'🏃'; ctx.font=(42*s)+'px Arial'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.shadowColor='rgba(0,0,0,0.9)'; ctx.shadowBlur=8; ctx.fillText(emo,titik.x*w,titik.y*h-12);
    ctx.fillStyle='#FFD700'; ctx.beginPath(); ctx.arc(titik.x*w,titik.y*h+16,6*s,0,Math.PI*2); ctx.fill(); ctx.restore();
    // FIX V18: Data kecil, rapi, di kartu hitam, tidak segede gaban
    let cardW=w*0.86, cardX=w*0.07, cardY=h-170*s, cardH=130*s;
    ctx.fillStyle='rgba(0,0,0,0.68)'; ctx.beginPath(); ctx.roundRect(cardX,cardY,cardW,cardH,18*s); ctx.fill();
    ctx.fillStyle='#fff'; ctx.textAlign='left'; ctx.shadowColor='rgba(0,0,0,0.9)'; ctx.shadowBlur=8;
    ctx.font='700 '+(14*s)+'px Arial'; ctx.fillText('JARAK • '+(DATA.nama||'').toUpperCase(), cardX+16*s, cardY+26*s);
    ctx.font='900 '+(42*s)+'px Arial'; ctx.fillText(jarakNow+' km', cardX+16*s, cardY+68*s);
    ctx.font='700 '+(14*s)+'px Arial'; ctx.fillText('Waktu '+DATA.waktu+'  •  Pace '+DATA.pace+'  •  Elev '+DATA.elev+' m', cardX+16*s, cardY+98*s);
    ctx.shadowBlur=0;
    ctx.fillStyle='rgba(255,255,255,0.9)'; ctx.font='700 '+(13*s)+'px Arial';
    if(listV[idxV].id==='timelapse') ctx.fillText('TIMELAPSE DARI ATAS • MOVE 364', 18, 28);
    if(listV[idxV].id==='flyover') ctx.fillText('FLYOVER 3D • NGIKUTIN '+emo+' • MOVE 364', 18, 28);
    ctx.strokeStyle='rgba(255,255,255,0.4)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(cardX+16*s,cardY+82*s); ctx.lineTo(cardX+cardW-16*s,cardY+82*s); ctx.stroke();
  }
}
function loop(){ if(!playing) return; t++; drawFrame(); setTimeout(function(){ raf=requestAnimationFrame(loop); },33); }
function togglePlay(){
  if(playing){ playing=false; cancelAnimationFrame(raf); document.getElementById('btnPlayPause').textContent='▶️ Play'; document.getElementById('statusVideo').textContent='Pause.'; }
  else{ playing=true; document.getElementById('btnPlayPause').textContent='⏸️ Pause'; document.getElementById('statusVideo').textContent='Play...'; loop(); }
}
function playVideo(){ if(!playing) togglePlay(); }
function pauseVideo(){ if(playing) togglePlay(); }
function toggleRekamLive(){
  let btn=document.getElementById('btnRekamLive');
  if(!isRekam){ isRekam=true; document.body.classList.add('recording'); if(btn) btn.textContent='■'; updateOverlay(); let cv=document.getElementById('canvasVideo'); let s=cv.captureStream(30); recorder=new MediaRecorder(s,{mimeType:'video/webm',videoBitsPerSecond:8000000}); chunks=[]; recorder.ondataavailable=e=>{if(e.data.size>0) chunks.push(e.data);}; recorder.onstop=()=>{ let blob=new Blob(chunks,{type:'video/webm'}); let a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='MOVE364-LIVE-'+Date.now()+'.webm'; a.click(); }; recorder.start(); document.getElementById('statusVideo').textContent='⏺ MEREKAM LIVE...'; }
  else{ isRekam=false; document.body.classList.remove('recording'); if(btn) btn.textContent='●'; updateOverlay(); if(recorder) recorder.stop(); document.getElementById('statusVideo').textContent='Tersimpan! Cek Download HP kamu!'; }
}
function downloadVideo(){
  let cv=document.getElementById('canvasVideo'); let s=cv.captureStream(30); recorder=new MediaRecorder(s,{mimeType:'video/webm',videoBitsPerSecond:8000000}); chunks=[]; recorder.ondataavailable=e=>{if(e.data.size>0) chunks.push(e.data);}; recorder.onstop=()=>{ let blob=new Blob(chunks,{type:'video/webm'}); let a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='MOVE364-VIDEO-'+Date.now()+'.webm'; a.click(); document.getElementById('statusVideo').textContent='Didownload!'; }; recorder.start(); if(!playing) togglePlay(); document.getElementById('statusVideo').textContent='⬇ Merekam untuk Download 15 detik...'; setTimeout(()=>{ recorder.stop(); if(playing) togglePlay(); },15000);
}
function mulaiLive(){
  startGPS(); initGyro();
  let mode=camDepan?'user':'environment';
  navigator.mediaDevices.getUserMedia({video:{facingMode:mode,width:{ideal:1280},height:{ideal:720}},audio:false}).then(function(s){
    if(streamLive) streamLive.getTracks().forEach(tr=>tr.stop());
    streamLive=s; videoEl=document.createElement('video'); videoEl.srcObject=s; videoEl.play();
    idxV=2; updateVideoInfo(); if(!playing) togglePlay();
    document.getElementById('statusVideo').textContent='Live kamera jalan! '+(camDepan?'Depan 🤳':'Belakang 🎥')+' • Stabil Gyro ON!';
  }).catch(()=>{ document.getElementById('statusVideo').textContent='Kamera ditolak. Pakai Upload Video aja.'; });
}
function flipKamera(){ camDepan=!camDepan; if(streamLive) streamLive.getTracks().forEach(tr=>tr.stop()); mulaiLive(); }
document.getElementById('fileVideo').addEventListener('change',function(e){ let f=e.target.files[0]; if(!f) return; videoEl=document.createElement('video'); videoEl.src=URL.createObjectURL(f); videoEl.loop=true; videoEl.muted=true; videoEl.play(); idxV=2; updateVideoInfo(); if(!playing) togglePlay(); });
function initOvDrag(){
  let prev=document.getElementById('previewVideo'); let modeD=null, startX=0, startY=0, startOv=null; let mapEl={map:'ovMap',speed:'ovSpeed',data:'ovData',logo:'ovLogo'};
  Object.keys(mapEl).forEach(function(k){
    let el=document.getElementById(mapEl[k]);
    el.addEventListener('pointerdown',function(e){ if(listV[idxV].id!=='live'||isRekam) return; ovAktif=k; updateOverlay(); if(e.target.classList.contains('ovHandle')) return; modeD='drag'; startX=e.clientX; startY=e.clientY; startOv={x:ovPos[k].x,y:ovPos[k].y}; try{el.setPointerCapture(e.pointerId);}catch(err){} });
    el.addEventListener('pointermove',function(e){ if(modeD==='drag'&&ovAktif===k){ let rect=prev.getBoundingClientRect(); ovPos[k].x=Math.max(2,Math.min(85,startOv.x+(e.clientX-startX)/rect.width*100)); ovPos[k].y=Math.max(2,Math.min(85,startOv.y+(e.clientY-startY)/rect.height*100)); updateOverlay(); } });
    el.addEventListener('pointerup',function(){ modeD=null; });
    let h=el.querySelector('.ovHandle');
    h.addEventListener('pointerdown',function(e){ e.stopPropagation(); ovAktif=k; updateOverlay(); modeD='resize'; startX=e.clientX; startOv={w:ovPos[k].w}; try{h.setPointerCapture(e.pointerId);}catch(err){} });
    h.addEventListener('pointermove',function(e){ if(modeD==='resize'&&ovAktif===k){ ovPos[k].w=Math.max(12,Math.min(60,startOv.w+(e.clientX-startX)/3)); updateOverlay(); } });
    h.addEventListener('pointerup',function(){ modeD=null; });
  });
}
window.onload=function(){
  loadDataV(); setRasio('9/16');
  let q=new URLSearchParams(location.search);
  if(q.get('live')==='1'){ idxV=2; document.body.classList.add('mode-rekam'); updateVideoInfo(); initOvDrag(); drawFrame(); setTimeout(()=>{ mulaiLive(); },300); }
  else{ updateVideoInfo(); initOvDrag(); drawFrame(); }
};