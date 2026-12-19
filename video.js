// MOVE 364 - video.js v23 - FLYOVER HALUS + RUTE OUTLINE PUTIH + MAP OSM DARKMODE
let DATA={jarak:10.04,waktu:'60:12',pace:"6'00",elev:43,mode:'lari',kecepatan:10,nama:'Rute Bentuk Anjing'};
let idxV=0;
let listV=[{id:'timelapse',nama:'1. Timelapse - Dari Atas'},{id:'flyover',nama:'2. Flyover 3D - Ngikutin Dari Belakang'},{id:'live',nama:'3. Live - Overlay Atur Sendiri'}];
let rasio='9/16';
let emoticonMode={lari:'🏃',jalan:'🚶',sepeda:'🚴',hiking:'🥾'};
// V24: Gambar asset buat gantiin emoji di canvas!
let modeImg={};
['lari','jalan','sepeda','hiking'].forEach(function(m){
  let im=new Image(); im.src='assets/'+m+'.png'; modeImg[m]=im;
});
let playing=false,t=0,raf=null,videoEl=null,recorder=null,chunks=[];
let modeLiveTipe='kamera';
let ovAktif='map';
let ovPos={map:{x:68,y:4,w:28},speed:{x:4,y:68,w:44},data:{x:58,y:72,w:38},logo:{x:42,y:88,w:16}};
let RUTE_LATLON=[];
let liveSpeed=0,livePace='--',isRekam=false,watchId=null,liveTrack=[],camDepan=true,streamLive=null;
let logoImg=new Image(); logoImg.src='assets/logo.png';
let stabOn=true,tiltTarget=0,tiltSmooth=0;
let tileCache={};
function initGyro(){ if(typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function'){ DeviceOrientationEvent.requestPermission().then(r=>{if(r==='granted') window.addEventListener('deviceorientation',onGyro);}).catch(()=>{}); } else window.addEventListener('deviceorientation',onGyro); }
function onGyro(e){ if(e.gamma===null||e.gamma===undefined) return; let g=e.gamma; if(g>30)g=30; if(g<-30)g=-30; tiltTarget=g*Math.PI/180; }
function toggleStabil(){ stabOn=!stabOn; let b=document.getElementById('btnStabil'); let lbl=document.getElementById('labelStabil'); if(b){b.textContent=stabOn?'ON':'OFF'; b.style.background=stabOn?'#00E676':'#555'; b.style.borderColor=stabOn?'#00E676':'#FF5252'; b.style.color=stabOn?'#000':'#fff';} if(lbl){lbl.textContent=stabOn?'📐 STABIL ON':'📐 STABIL OFF'; lbl.style.background=stabOn?'#00E676':'#FF5252';} }
function loadDataV(){
  try{
    let d=JSON.parse(localStorage.getItem('last364')||'null');
    if(!d||!d.jarak){ let keys=Object.keys(localStorage).filter(k=>k.indexOf('riwayat364')===0); for(let k of keys){ let a=JSON.parse(localStorage.getItem(k)||'[]'); if(a.length&&a[0].jarak){d=a[0];break;} } }
    if(d){ DATA.jarak=Number(d.jarak)||DATA.jarak; DATA.waktu=d.waktu||DATA.waktu; DATA.pace=d.pace||DATA.pace; DATA.elev=d.elev||43; DATA.mode=d.mode||'lari'; DATA.nama=d.nama||DATA.nama; }
    let tRaw=JSON.parse(localStorage.getItem('track364')||'null');
    if(tRaw&&tRaw.length>5){
      RUTE_LATLON=tRaw.map(p=>({lat:p.lat,lng:p.lng!==undefined?p.lng:p.lon}));
      let jj=0; for(let i=1;i<RUTE_LATLON.length;i++){ let a=RUTE_LATLON[i-1],b=RUTE_LATLON[i]; let R=6371,dLa=(b.lat-a.lat)*Math.PI/180,dLo=(b.lng-a.lng)*Math.PI/180; let h=Math.sin(dLa/2)**2+Math.cos(a.lat*Math.PI/180)*Math.cos(b.lat*Math.PI/180)*Math.sin(dLo/2)**2; jj+=2*R*Math.asin(Math.sqrt(h)); }
      if(jj>0.5) DATA.jarak=jj;
    }
  }catch(e){}
  let st=document.getElementById('statusVideo'); if(st) st.textContent='Data: '+(DATA.nama||'')+' • '+DATA.jarak.toFixed(2)+' km • Map Real Darkmode!';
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
  document.body.classList.toggle('show-live-ctrl', listV[idxV].id==='live');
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
    if(pos.coords && pos.coords.accuracy>25) return;
    let s=pos.coords.speed; if(s===null||s===undefined||isNaN(s)) s=0;
    let raw=Math.max(0,s*3.6); liveSpeed=liveSpeed*0.6+raw*0.4;
    if(liveSpeed<0.8) livePace='--'; else{ let sec=3600/liveSpeed,mn=Math.floor(sec/60),dt=Math.floor(sec%60); livePace=mn>59?'--':mn+"'"+(dt<10?'0':'')+dt; }
    let last=liveTrack[liveTrack.length-1];
    if(!last||Math.abs(pos.coords.latitude-last.lat)>0.00002||Math.abs(pos.coords.longitude-last.lng)>0.00002) liveTrack.push({lat:pos.coords.latitude,lng:pos.coords.longitude});
    if(liveTrack.length>300) liveTrack.shift(); drawMiniMap();
  },function(){},{enableHighAccuracy:true,maximumAge:500,timeout:10000});
}
function jamNow(){ let d=new Date(); let p=n=>n<10?'0'+n:''+n; return p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds()); }
function lonLatToWorld(lng,lat,z){ let n=Math.pow(2,z); let x=(lng+180)/360*n*256; let y=(1-Math.log(Math.tan(lat*Math.PI/180)+1/Math.cos(lat*Math.PI/180))/Math.PI)/2*n*256; return {x:x,y:y}; }
function getTile(x,y,z){
  let key=z+'/'+x+'/'+y; if(tileCache[key]) return tileCache[key];
  let img=new Image(); img.crossOrigin='anonymous';
  img.src='https://tile.openstreetmap.org/'+z+'/'+x+'/'+y+'.png';
  img.onload=function(){ drawFrame(); };
  tileCache[key]=img; return img;
}
function getBBox(){
  if(!RUTE_LATLON.length) return null;
  let lats=RUTE_LATLON.map(p=>p.lat), lngs=RUTE_LATLON.map(p=>p.lng);
  return {minLat:Math.min.apply(null,lats),maxLat:Math.max.apply(null,lats),minLng:Math.min.apply(null,lngs),maxLng:Math.max.apply(null,lngs)};
}
function drawRealDarkMap(ctx,w,h,camX,camY,zoom){
  let bb=getBBox();
  if(!bb){ ctx.fillStyle='#0E1A13'; ctx.fillRect(0,0,w,h); ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.font='700 18px Arial'; ctx.fillText('Import GPX dulu biar map real!',w/2,h/2); return; }
  let z=14;
  let cLat=(bb.minLat+bb.maxLat)/2, cLng=(bb.minLng+bb.maxLng)/2;
  let cWorld=lonLatToWorld(cLng,cLat,z);
  let spanWorldX=Math.abs(lonLatToWorld(bb.maxLng,cLat,z).x-lonLatToWorld(bb.minLng,cLat,z).x);
  let spanWorldY=Math.abs(lonLatToWorld(cLng,bb.maxLat,z).y-lonLatToWorld(cLng,bb.minLat,z).y);
  let scale=Math.min((w*0.92)/spanWorldX,(h*0.92)/spanWorldY);
  if(scale>2.5) scale=2.5; if(scale<0.2) scale=0.2;
  ctx.save(); ctx.translate(-camX*w,-camY*h); ctx.scale(zoom,zoom);
  let tileX0=Math.floor((cWorld.x-spanWorldX/2)/256)-1, tileX1=Math.floor((cWorld.x+spanWorldX/2)/256)+1;
  let tileY0=Math.floor((cWorld.y-spanWorldY/2)/256)-1, tileY1=Math.floor((cWorld.y+spanWorldY/2)/256)+1;
  let originX=w/2-cWorld.x*scale, originY=h/2-cWorld.y*scale;
  ctx.save();
  ctx.filter='invert(0.92) hue-rotate(180deg) brightness(0.85) contrast(0.9)';
  for(let tx=tileX0;tx<=tileX1;tx++){ for(let ty=tileY0;ty<=tileY1;ty++){
    let img=getTile(tx,ty,z);
    if(img.complete&&img.naturalWidth>0){ let dx=originX+tx*256*scale, dy=originY+ty*256*scale; ctx.drawImage(img,dx,dy,256*scale,256*scale); }
  }}
  ctx.restore();
  ctx.filter='none';
  ctx.fillStyle='rgba(0,0,0,0.12)'; ctx.fillRect(0,0,w,h);
  ctx.restore();
  window._mapScale=scale; window._mapOrigin={x:originX,y:originY}; window._mapZ=z;
}
function latLngToXY(lat,lng,w,h){
  let z=window._mapZ||14, scale=window._mapScale||1, o=window._mapOrigin||{x:0,y:0};
  let wd=lonLatToWorld(lng,lat,z);
  return {x:o.x+wd.x*scale,y:o.y+wd.y*scale};
}
function mapXY(p,center,size){ let span=0.0002; return {x:size/2+((p.lng-center.lng)/span)*size,y:size/2-((p.lat-center.lat)/span)*size}; }
function drawMiniMap(){
  let mc=document.getElementById('miniMap'); if(!mc) return; let c=mc.getContext('2d');
  c.fillStyle='#121212'; c.fillRect(0,0,220,220);
  if(liveTrack.length<1){ c.fillStyle='#fff'; c.textAlign='center'; c.font='700 18px Arial'; c.fillText('PETA',110,100); c.font='14px Arial'; c.fillText('Jalan dulu',110,125); return; }
  let center=liveTrack[liveTrack.length-1]; c.strokeStyle='#00E676'; c.lineWidth=4; c.lineCap='round'; c.beginPath(); let st=false;
  liveTrack.forEach(function(p){ let pt=mapXY(p,center,220); if(pt.x<-50||pt.x>270||pt.y<-50||pt.y>270) return; if(!st){c.moveTo(pt.x,pt.y);st=true;} else c.lineTo(pt.x,pt.y); }); c.stroke();
  c.fillStyle='#FFD700'; c.beginPath(); c.arc(110,110,8,0,Math.PI*2); c.fill();
}
function drawOverlayKeCanvas(ctx,w,h){
  if(!isRekam) return; ctx.save();
  if(isOv('tglOvMap')){
    let mx=w*ovPos.map.x/100, my=h*ovPos.map.y/100, mw=w*ovPos.map.w/100;
    ctx.save(); ctx.beginPath(); ctx.arc(mx+mw/2,my+mw/2,mw/2,0,Math.PI*2); ctx.clip(); ctx.fillStyle='#121212'; ctx.fillRect(mx,my,mw,mw);
    if(liveTrack.length>1){ let center=liveTrack[liveTrack.length-1]; ctx.strokeStyle='#00E676'; ctx.lineWidth=4; ctx.lineCap='round'; ctx.beginPath(); let st=false; liveTrack.forEach(function(p){ let pt=mapXY(p,center,mw); let x=mx+pt.x,y=my+pt.y; if(x<mx-50||x>mx+mw+50||y<my-50||y>my+mw+50) return; if(!st){ctx.moveTo(x,y);st=true;} else ctx.lineTo(x,y); }); ctx.stroke(); }
    ctx.fillStyle='#FFD700'; ctx.beginPath(); ctx.arc(mx+mw/2,my+mw/2,7,0,Math.PI*2); ctx.fill(); ctx.restore();
    ctx.strokeStyle='rgba(255,255,255,0.4)'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(mx+mw/2,my+mw/2,mw/2,0,Math.PI*2); ctx.stroke();
  }
  if(isOv('tglOvSpeed')){
    let x=w*ovPos.speed.x/100,y=h*ovPos.speed.y/100,bw=w*ovPos.speed.w/100,bh=h*0.13;
    ctx.fillStyle='rgba(0,0,0,0.72)'; ctx.beginPath(); ctx.roundRect(x,y,bw,bh,22); ctx.fill();
    ctx.strokeStyle='#333'; ctx.lineWidth=8; ctx.beginPath(); ctx.arc(x+bw/2,y+62,52,Math.PI,0); ctx.stroke();
    let persen=Math.min(100,liveSpeed/40*100); ctx.strokeStyle=persen<50?'#00E676':persen<80?'#FFD700':'#FF5252'; ctx.beginPath(); ctx.arc(x+bw/2,y+62,52,Math.PI,Math.PI+(persen/100)*Math.PI); ctx.stroke();
    ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.font='700 13px Arial'; ctx.fillText('SPEED',x+bw/2,y+88); ctx.font='900 24px Arial'; ctx.fillText(liveSpeed.toFixed(1)+' km/jam',x+bw/2,y+114);
  }
  if(isOv('tglOvData')){
    let x=w*ovPos.data.x/100,y=h*ovPos.data.y/100,bw=w*ovPos.data.w/100,bh=h*0.055;
    ctx.fillStyle='rgba(0,0,0,0.72)'; ctx.beginPath(); ctx.roundRect(x,y,bw,bh,16); ctx.fill();
    ctx.fillStyle='#fff'; ctx.textAlign='left'; ctx.font='700 14px Arial'; ctx.fillText('JAM '+jamNow(),x+12,y+24); ctx.fillText('PACE '+livePace+' /km',x+12,y+46);
  }
  if(isOv('tglOvLogo')){
    let x=w*ovPos.logo.x/100,y=h*ovPos.logo.y/100,bw=w*ovPos.logo.w/100;
    if(logoImg.complete&&logoImg.naturalWidth>0){ let lh=bw*logoImg.naturalHeight/logoImg.naturalWidth; ctx.drawImage(logoImg,x,y,bw,lh); }
  }
  ctx.restore();
}
function drawFrame(){
  let cv=document.getElementById('canvasVideo'); if(!cv) return; let ctx=cv.getContext('2d');
  let w=720,h=900; if(rasio==='9/16')h=1280; if(rasio==='1/1')h=720; if(rasio==='16/9')h=405; if(rasio==='4/5')h=900;
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;} cv.style.aspectRatio=rasio;
  let s=w/720; if(rasio==='16/9')s=0.85; if(rasio==='1/1')s=0.95;
  let prog=listV[idxV].id==='live'?1:(t%400)/400;
  let n=Math.max(2,Math.floor(RUTE_LATLON.length*prog));
  let jarakNow=(DATA.jarak*prog).toFixed(2);
  if(listV[idxV].id==='live'){
    tiltSmooth=tiltSmooth+(tiltTarget-tiltSmooth)*0.35;
    if(videoEl){
      if(modeLiveTipe==='kamera'){
        let vw=videoEl.videoWidth||w, vh=videoEl.videoHeight||h; let sc=Math.max(w/vw,h/vh); let dw=vw*sc, dh=vh*sc;
        if(stabOn){ ctx.save(); ctx.translate(w/2,h/2); ctx.rotate(-tiltSmooth); ctx.scale(1.15,1.15); ctx.drawImage(videoEl,(w-dw)/2-w/2,(h-dh)/2-h/2,dw,dh); ctx.restore(); } else ctx.drawImage(videoEl,(w-dw)/2,(h-dh)/2,dw,dh);
      } else {
        drawRealDarkMap(ctx,w,h,0,0,1);
        try{ let vw=videoEl.videoWidth||300, vh=videoEl.videoHeight||300; let bw=w*0.38, bh=h*0.22; let sc=Math.max(bw/vw,bh/vh); let dw=vw*sc, dh=vh*sc; ctx.save(); ctx.beginPath(); ctx.rect(w*0.55,60,bw,bh); ctx.clip(); ctx.drawImage(videoEl,w*0.55+(bw-dw)/2,60+(bh-dh)/2,dw,dh); ctx.restore(); }catch(e){}
        ctx.strokeStyle='#00E676'; ctx.lineWidth=4; ctx.strokeRect(w*0.55,60,w*0.38,h*0.22);
      }
    } else { drawRealDarkMap(ctx,w,h,0,0,1); ctx.fillStyle='rgba(0,0,0,0.3)'; ctx.fillRect(0,0,w,h); ctx.font='100px Arial'; ctx.textAlign='center'; ctx.fillText('🎥',w/2,h/2); }
    let persen=Math.min(100,liveSpeed/40*100); let warna=persen<50?'#00E676':persen<80?'#FFD700':'#FF5252';
    let jarum=document.getElementById('jarumSpeed'); let arc=document.getElementById('arcSpeed');
    if(jarum) jarum.style.transform='rotate('+(-90+persen*1.8)+'deg)';
    if(arc){ arc.style.stroke=warna; arc.style.strokeDashoffset=173-(173*persen/100); }
    let elS=document.getElementById('txtSpeedLive'); if(elS) elS.textContent=liveSpeed.toFixed(1);
    let elJ=document.getElementById('txtJamLive'); if(elJ) elJ.textContent=jamNow();
    let elP=document.getElementById('txtPaceLive'); if(elP) elP.textContent=livePace+' /km';
    drawOverlayKeCanvas(ctx,w,h); return;
  } else {
    let titik=RUTE_LATLON.length?RUTE_LATLON[Math.min(n-1,RUTE_LATLON.length-1)]:{lat:-7.8,lng:110.36};
    let camX=0, camY=0, zoom=1;
    // V23 FIX: Kamera Flyover dihalusin, tidak loncat!
    if(listV[idxV].id==='flyover'){
      let pt=latLngToXY(titik.lat,titik.lng,w,h);
      let targetX=(pt.x-w/2)/w, targetY=(pt.y-h*0.55)/h;
      window._camX=(window._camX===undefined?targetX:window._camX+(targetX-window._camX)*0.08);
      window._camY=(window._camY===undefined?targetY:window._camY+(targetY-window._camY)*0.08);
      camX=window._camX; camY=window._camY; zoom=1.3;
    } else { window._camX=0; window._camY=0; }
    drawRealDarkMap(ctx,w,h,camX,camY,zoom);
    ctx.save();
    if(listV[idxV].id==='flyover'){ ctx.translate(-camX*w,-camY*h); ctx.scale(zoom,zoom); }
    // V23 FIX: Rute outline putih dulu, baru ijo, biar keliatan!
    ctx.strokeStyle='rgba(255,255,255,0.9)'; ctx.lineWidth=10*s; ctx.lineCap='round'; ctx.lineJoin='round';
    ctx.beginPath();
    for(let i=0;i<n;i++){ let pt=latLngToXY(RUTE_LATLON[i].lat,RUTE_LATLON[i].lng,w,h); if(i===0) ctx.moveTo(pt.x,pt.y); else ctx.lineTo(pt.x,pt.y); }
    ctx.stroke();
    ctx.strokeStyle='#00E676'; ctx.lineWidth=6*s; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.shadowColor='#00E676'; ctx.shadowBlur=10;
    ctx.beginPath();
    for(let i=0;i<n;i++){ let pt=latLngToXY(RUTE_LATLON[i].lat,RUTE_LATLON[i].lng,w,h); if(i===0) ctx.moveTo(pt.x,pt.y); else ctx.lineTo(pt.x,pt.y); }
    ctx.stroke(); ctx.shadowBlur=0;
    let ptLast=latLngToXY(titik.lat,titik.lng,w,h);
        let emo=emoticonMode[DATA.mode]||'🏃';
    // V24: Kalau gambar asset udah ke-download, gambar asset! Kalau belum, pake emoji dulu!
    let imgMode=modeImg[DATA.mode];
    if(imgMode && imgMode.complete && imgMode.naturalWidth>0){
      let sz=44*s; ctx.drawImage(imgMode,ptLast.x-sz/2,ptLast.y-14-sz,sz,sz);
    } else {
      ctx.font=(38*s)+'px Arial'; ctx.textAlign='center'; ctx.shadowColor='rgba(0,0,0,0.9)'; ctx.shadowBlur=8; ctx.fillText(emo,ptLast.x,ptLast.y-14);
    }
    ctx.fillStyle='#FFD700'; ctx.beginPath(); ctx.arc(ptLast.x,ptLast.y+14,6*s,0,Math.PI*2); ctx.fill();
    ctx.restore();
    let cardW=w*0.86, cardX=w*0.07, cardY=h-170*s, cardH=130*s;
    ctx.fillStyle='rgba(0,0,0,0.68)'; ctx.beginPath(); ctx.roundRect(cardX,cardY,cardW,cardH,18*s); ctx.fill();
    ctx.fillStyle='#fff'; ctx.textAlign='left'; ctx.shadowBlur=8;
    ctx.font='700 '+(14*s)+'px Arial'; ctx.fillText('JARAK • '+(DATA.nama||'').toUpperCase(),cardX+16*s,cardY+26*s);
    ctx.font='900 '+(42*s)+'px Arial'; ctx.fillText(jarakNow+' km',cardX+16*s,cardY+68*s);
    ctx.font='700 '+(14*s)+'px Arial'; ctx.fillText('Waktu '+DATA.waktu+'  •  Pace '+DATA.pace+'  •  Elev '+DATA.elev+' m',cardX+16*s,cardY+98*s);
    ctx.shadowBlur=0; ctx.fillStyle='rgba(255,255,255,0.9)'; ctx.font='700 '+(13*s)+'px Arial';
    if(listV[idxV].id==='timelapse') ctx.fillText('TIMELAPSE • MAP REAL DARKMODE • MOVE 364',18,28);
    if(listV[idxV].id==='flyover') ctx.fillText('FLYOVER • NGIKUTIN '+emo+' DI JALAN BENERAN • MOVE 364',18,28);
  }
}
function loop(){ if(!playing) return; t++; drawFrame(); setTimeout(function(){ raf=requestAnimationFrame(loop); },33); }
function togglePlay(){ if(playing){playing=false; cancelAnimationFrame(raf); document.getElementById('btnPlayPause').textContent='▶️ Play';} else{playing=true; document.getElementById('btnPlayPause').textContent='⏸️ Pause'; loop();} }
function playVideo(){ if(!playing) togglePlay(); }
function toggleRekamLive(){
  let btn=document.getElementById('btnRekamLive');
  if(!isRekam){ isRekam=true; document.body.classList.add('recording'); if(btn) btn.textContent='■'; updateOverlay(); let cv=document.getElementById('canvasVideo'); let s=cv.captureStream(30); recorder=new MediaRecorder(s,{mimeType:'video/webm',videoBitsPerSecond:8000000}); chunks=[]; recorder.ondataavailable=function(e){if(e.data.size>0) chunks.push(e.data);}; recorder.onstop=function(){ let blob=new Blob(chunks,{type:'video/webm'}); let a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='MOVE364-LIVE-'+Date.now()+'.webm'; a.click(); }; recorder.start(); }
  else{ isRekam=false; document.body.classList.remove('recording'); if(btn) btn.textContent='●'; updateOverlay(); if(recorder) recorder.stop(); }
}
function downloadVideo(){
  let cv=document.getElementById('canvasVideo'); let s=cv.captureStream(30); recorder=new MediaRecorder(s,{mimeType:'video/webm',videoBitsPerSecond:8000000}); chunks=[]; recorder.ondataavailable=function(e){if(e.data.size>0) chunks.push(e.data);}; recorder.onstop=function(){ let blob=new Blob(chunks,{type:'video/webm'}); let a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='MOVE364-VIDEO-'+Date.now()+'.webm'; a.click(); }; recorder.start(); if(!playing) togglePlay(); setTimeout(function(){ recorder.stop(); if(playing) togglePlay(); },15000);
}
function mulaiLive(){
  startGPS(); initGyro();
  let mode=camDepan?'user':'environment';
  navigator.mediaDevices.getUserMedia({video:{facingMode:mode,width:{ideal:1280},height:{ideal:720}},audio:false}).then(function(s){
    if(streamLive) streamLive.getTracks().forEach(function(tr){ tr.stop(); });
    streamLive=s; videoEl=document.createElement('video'); videoEl.srcObject=s; videoEl.play();
    idxV=2; updateVideoInfo(); if(!playing) togglePlay();
  }).catch(function(){});
}
function flipKamera(){ camDepan=!camDepan; if(streamLive) streamLive.getTracks().forEach(function(tr){ tr.stop(); }); mulaiLive(); }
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
window.onload=function(){ loadDataV(); setRasio('9/16'); let q=new URLSearchParams(location.search); if(q.get('live')==='1'){ idxV=2; document.body.classList.add('mode-rekam'); updateVideoInfo(); initOvDrag(); drawFrame(); setTimeout(function(){ mulaiLive(); },300); } else{ updateVideoInfo(); initOvDrag(); drawFrame(); } };