var DEFAULT=[-6.921,107.607];
var map=L.map('map').setView(DEFAULT,13);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:17,attribution:'© OpenStreetMap'}).addTo(map);
var sport='SEPEDA',warna='#FF3D00',tracking=false,watchId=null,path=[],poly=null,markerMe=null,startTime=0,timerInt=null,totalJarak=0,lokasiSaya=null,lastPos=null,lastTime=0,speedMax=0,heading=0,lastHeading=0,turnUntil=0;
var pickMode=false,pickCenter=null,pickRadius=3000,pickCircle=null,pickMarker=null,sedangDownload=false,liveMode=false;
var replayInt=null,replayIndex=0,replayPath=[],replayKecepatan=1,replayMarker=null,replayPoly=null;
var studioIdx=0,studioTab='Foto',studioTemplate='sticker',studioBentuk='H';
var liveRec=null,liveChunks=[],liveStart=0,liveTimerInt=null,liveCanvas=null,liveCtx=null;
function getUser(){return document.getElementById('username').value.trim()||localStorage.getItem('gerakUser')||''}
function simpanUser(){var u=document.getElementById('username').value.trim();localStorage.setItem('gerakUser',u);document.getElementById('tampilUser').textContent=u||'Isi Nama'}
function getIcon(){return sport=='LARI'?'🏃':sport=='SEPEDA'?'🚲':'🚶'}
function setSport(s){sport=s;document.getElementById('bLari').className=s=='LARI'?'on lari':'';document.getElementById('bSepeda').className=s=='SEPEDA'?'on sepeda':'';document.getElementById('bJalan').className=s=='JALAN'?'on jalan':'';warna=s=='LARI'?'#FF3D00':s=='SEPEDA'?'#FF3D00':'#16a34a';document.getElementById('labelSpeed').textContent=getIcon()+' '+sport+' • LIVE';if(poly)poly.setStyle({color:warna});if(markerMe)markerMe.setIcon(bikinIcon())}
function bikinIcon(){return L.divIcon({className:'',html:'<div class="iconGerak">'+getIcon()+'</div>',iconSize:[48,48],iconAnchor:[24,24]})}
function fmtWaktu(d){var m=Math.floor(d/60),s=d%60;return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')}
function jarakKm(a,b,c,d){var R=6371,rad=Math.PI/180,dl=(c-a)*rad,db=(d-b)*rad;var h=Math.sin(dl/2)**2+Math.cos(a*rad)*Math.cos(c*rad)*Math.sin(db/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
function pindahHalaman(p){document.getElementById('pageBeranda').className='page'+(p=='Beranda'?' active':'');document.getElementById('pageRiwayat').className='page'+(p=='Riwayat'?' active':'');document.getElementById('pageStudio').className='page'+(p=='Studio'?' active':'');document.getElementById('navBeranda').className=p=='Beranda'?'on':'';document.getElementById('navRiwayat').className=p=='Riwayat'?'on':'';document.getElementById('navStudio').className=p=='Studio'?'on':'';if(p=='Riwayat')tampilRiwayat();if(p=='Studio')updateStudioInfo();window.scrollTo(0,0)}
function updateSpeedometer(speed){var maxSpeed=sport=='SEPEDA'?50:20;var p=Math.min(speed/maxSpeed,1);document.getElementById('jarum').style.transform='rotate('+(-90+p*180)+'deg)';document.getElementById('speedNow').textContent=speed.toFixed(0);document.getElementById('speedNowBig').textContent=speed.toFixed(0);var detik=(Date.now()-startTime)/1000;var avg=detik>0?totalJarak/(detik/3600):0;document.getElementById('speedAvg').textContent=avg.toFixed(1)+' km/j';document.getElementById('speedMax').textContent=speedMax.toFixed(0)+' km/j';document.getElementById('speedMax2').textContent=speedMax.toFixed(0)+' km/j';document.getElementById('jarak2').textContent=totalJarak.toFixed(2).replace('.',',')+' km';document.getElementById('speedState').textContent=speed<2?'BERHENTI':speed<10?'PELAN':speed<25?'STABIL':'KENCENG'}
function updateStats(){document.getElementById('jarak').textContent=totalJarak.toFixed(2).replace('.',',');var detik=Math.floor((Date.now()-startTime)/1000);document.getElementById('durasi').textContent=fmtWaktu(detik);var pace=totalJarak>0?(detik/60)/totalJarak:0;var paceTxt=totalJarak>0?fmtWaktu(Math.round(pace*60)):'--:--';document.getElementById('pace').textContent=paceTxt;document.getElementById('pace2').textContent=paceTxt+' /km';var kalPerKm=sport=='LARI'?65:sport=='SEPEDA'?35:45;document.getElementById('kalori').textContent=Math.round(totalJarak*kalPerKm)}
function updateTanggal(){var now=new Date();var opt={weekday:'long',day:'numeric',month:'short',year:'numeric'};var tgl=now.toLocaleDateString('id-ID',opt);var jam=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');var el=document.getElementById('tglJam');if(el)el.textContent=tgl+' • '+jam;var el2=document.getElementById('tgl2');if(el2)el2.textContent=now.toLocaleDateString('id-ID',{day:'numeric',month:'short'})}
setInterval(updateTanggal,10000);updateTanggal();
function cariLokasiSaya(zoomKe){if(!navigator.geolocation)return;navigator.geolocation.getCurrentPosition(function(pos){var lat=pos.coords.latitude,lng=pos.coords.longitude;lokasiSaya=[lat,lng];var el=document.getElementById('statusGps');if(el)el.textContent='📍 Kamu Di Sini';if(!markerMe){markerMe=L.marker([lat,lng],{icon:bikinIcon()}).addTo(map).bindPopup('<b>📍 Kamu Di Sini</b>')}else markerMe.setLatLng([lat,lng]);if(zoomKe)map.setView([lat,lng],15)},function(){var el=document.getElementById('statusGps');if(el)el.textContent='📍 Izinkan GPS'},{enableHighAccuracy:true,timeout:10000})}
function keLokasiSaya(){if(lokasiSaya){map.setView(lokasiSaya,16);if(markerMe)markerMe.openPopup()}else cariLokasiSaya(true)}
function togglePick(){pickMode=!pickMode;var b=document.getElementById('btnPick');var bf=document.getElementById('btnPickFloat');b.textContent=pickMode?'✅ Tap Peta!':'🎯 Pilih Area';bf.textContent=pickMode?'✅ PICK AKTIF':'🎯 Pilih Area';b.className=pickMode?'btn btnPick on':'btn btnPick';bf.className=pickMode?'floatPick on':'floatPick'}
function setPick(lat,lng){pickCenter=[lat,lng];if(pickCircle)map.removeLayer(pickCircle);if(pickMarker)map.removeLayer(pickMarker);pickCircle=L.circle([lat,lng],{radius:pickRadius,color:'#FF3D00',fillColor:'#FF3D00',fillOpacity:0.15,weight:3,dashArray:'8 6'}).addTo(map);pickMarker=L.marker([lat,lng]).addTo(map).bindPopup('<b>🎯 Area</b><br>Radius: '+(pickRadius/1000)+' KM').openPopup();document.getElementById('txtPick').textContent=lat.toFixed(3)+', '+lng.toFixed(3)+' • '+(pickRadius/1000)+' KM';localStorage.setItem('gerakPick',JSON.stringify({lat:lat,lng:lng,radius:pickRadius}))}
function gantiRadius(){pickRadius=parseInt(document.getElementById('radius').value)*1000;document.getElementById('txtRadius').textContent=document.getElementById('radius').value+' KM';if(pickCenter)setPick(pickCenter[0],pickCenter[1])}
function pakaiLokasiSayaSebagaiPick(){if(!lokasiSaya){alert('Pencet Ke Lokasi Saya dulu.');cariLokasiSaya(true);return}setPick(lokasiSaya[0],lokasiSaya[1]);map.setView(lokasiSaya,14)}
function hapusPick(){pickCenter=null;if(pickCircle)map.removeLayer(pickCircle);if(pickMarker)map.removeLayer(pickMarker);localStorage.removeItem('gerakPick');document.getElementById('txtPick').textContent='Belum dipilih'}
async function cariTempat(){var q=document.getElementById('cariTempat').value.trim();if(!q){alert('Ketik dulu tempatnya');return}if(!navigator.onLine){alert('Cari tempat butuh internet.');return}try{var res=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&q='+encodeURIComponent(q));var data=await res.json();if(!data.length){alert('Tidak ketemu: '+q);return}var lat=parseFloat(data[0].lat),lng=parseFloat(data[0].lon);map.setView([lat,lng],14);setPick(lat,lng)}catch(e){alert('Gagal cari, coba lagi pas ada internet.')}}
map.on('click',function(e){if(pickMode)setPick(e.latlng.lat,e.latlng.lng)});
function toggleLive(){
 if(!liveMode){
  liveMode=true;document.body.classList.add('live');document.getElementById('btnLive').textContent='● LIVE: ON • Pencet Lagi Untuk Stop';document.getElementById('btnLive').className='btn btnLive on';document.getElementById('hudCenter').innerHTML='<span>● REC • LIVE</span>';
  liveCanvas=document.createElement('canvas');liveCanvas.width=1080;liveCanvas.height=1920;liveCtx=liveCanvas.getContext('2d');liveChunks=[];liveStart=Date.now();
  try{var stream=liveCanvas.captureStream(60);liveRec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9',videoBitsPerSecond:8000000});}catch(e){try{liveRec=new MediaRecorder(liveCanvas.captureStream(30),{mimeType:'video/webm',videoBitsPerSecond:5000000});}catch(e2){alert('HP tidak support rekam Live, pakai Screen Record manual aja.');liveMode=false;document.body.classList.remove('live');return}}
  liveRec.ondataavailable=function(e){if(e.data.size)liveChunks.push(e.data)};
  liveRec.onstop=function(){var blob=new Blob(liveChunks,{type:'video/webm'});var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='MOVE-364-LIVE-'+Date.now()+'.webm';a.click();alert('Live ke-download! 1080p 60fps. Tinggal Chroma Key / tempel di CapCut.');};
  liveRec.start();
  liveTimerInt=setInterval(function(){
   var detik=Math.floor((Date.now()-liveStart)/1000);
   document.getElementById('liveTimer').textContent='● REC '+fmtWaktu(detik)+' • 1080p 60fps';
   if(detik>=50&&detik<60){document.getElementById('hudCenter').innerHTML='<span>⚠️ 10 DETIK LAGI MATI</span>';}
   if(detik>=60){toggleLive();}
   drawLiveFrame(detik);
  },1000/60);
  alert('LIVE ON. Speedometer bulet tengah bawah, merah-orange, tanpa kotak hitam. Maks 1 menit, mati sendiri di 60 detik.');
 }else{
  liveMode=false;document.body.classList.remove('live');document.getElementById('btnLive').textContent='● LIVE: OFF';document.getElementById('btnLive').className='btn btnLive';document.getElementById('hudCenter').innerHTML='<span>● REC • LIVE</span>';
  if(liveTimerInt)clearInterval(liveTimerInt);if(liveRec&&liveRec.state!='inactive')liveRec.stop();
 }
}
function teksPutih(x,teks,px,py,font,align){x.save();x.font=font;x.textAlign=align||'left';x.shadowColor='rgba(0,0,0,0.85)';x.shadowBlur=8;x.shadowOffsetX=2;x.shadowOffsetY=2;x.fillStyle='#fff';x.fillText(teks,px,py);x.restore();}
function drawLiveFrame(detik){
 if(!liveCtx)return;
 liveCtx.fillStyle='#00FF00';liveCtx.fillRect(0,0,1080,1920);
 var speedTxt=document.getElementById('speedNowBig').textContent;
 var paceTxt=document.getElementById('pace').textContent;
 // Rute kecil kiri bawah + N
 liveCtx.save();liveCtx.strokeStyle='#FF3D00';liveCtx.lineWidth=6;liveCtx.beginPath();if(path.length>1){var minLat=Math.min.apply(null,path.map(function(p){return p[0]})),maxLat=Math.max.apply(null,path.map(function(p){return p[0]})),minLng=Math.min.apply(null,path.map(function(p){return p[1]})),maxLng=Math.max.apply(null,path.map(function(p){return p[1]}));path.forEach(function(p,i){var px=70+((p[1]-minLng)/((maxLng-minLng)||1))*180;var py=1620-((p[0]-minLat)/((maxLat-minLat)||1))*140;if(i==0)liveCtx.moveTo(px,py);else liveCtx.lineTo(px,py)});liveCtx.stroke();}liveCtx.restore();
 teksPutih(liveCtx,'N',160,1480,'bold 28px Arial','center');
 // Kiri: Distance + Durasi - kecil, putih + bayangan, tanpa kotak
 teksPutih(liveCtx,'TOTAL DISTANCE',60,1580,'bold 20px Arial');teksPutih(liveCtx,totalJarak.toFixed(2)+' KM',60,1615,'bold 32px Arial');
 teksPutih(liveCtx,'DURASI',60,1670,'bold 20px Arial');teksPutih(liveCtx,document.getElementById('durasi').textContent,60,1705,'bold 32px Arial');
 // Kanan: Pace + MAX
 teksPutih(liveCtx,'PACE',820,1580,'bold 20px Arial');teksPutih(liveCtx,paceTxt+' /km',820,1615,'bold 32px Arial');
 teksPutih(liveCtx,'MAX',820,1670,'bold 20px Arial');teksPutih(liveCtx,speedMax.toFixed(0)+' KM/J',820,1705,'bold 32px Arial');
 // Speedometer bulet tengah bawah - merah-orange, tanpa kotak hitam
 var cx=540,cy=1720,r=130;
 liveCtx.save();liveCtx.beginPath();liveCtx.arc(cx,cy,r,Math.PI,Math.PI*2);liveCtx.strokeStyle='rgba(255,255,255,0.35)';liveCtx.lineWidth=14;liveCtx.stroke();
 var prog=Math.min(parseFloat(speedTxt)/50,1);liveCtx.beginPath();liveCtx.arc(cx,cy,r,Math.PI,Math.PI+Math.PI*prog);liveCtx.strokeStyle='#FF3D00';liveCtx.lineWidth=14;liveCtx.lineCap='round';liveCtx.stroke();liveCtx.restore();
 teksPutih(liveCtx,speedTxt,cx,1745,'bold 90px Arial','center');teksPutih(liveCtx,'KM/H',cx,1790,'bold 26px Arial','center');
 teksPutih(liveCtx,'MOVE OFFLINE 364',540,80,'bold 28px Arial','center');
}
function cekBelok(newHeading){var diff=Math.abs(newHeading-lastHeading);if(diff>180)diff=360-diff;if(diff>30){turnUntil=Date.now()+3000;var arah=newHeading>lastHeading?'BELOK KANAN':'BELOK KIRI';document.getElementById('hudTurn').textContent=arah;document.getElementById('hudTurnDist').textContent='50 m';document.getElementById('hudMap').classList.add('besar');document.getElementById('hudMapSize').textContent='BESAR';}else if(Date.now()>turnUntil){document.getElementById('hudMap').classList.remove('besar');document.getElementById('hudTurn').textContent='LURUS';document.getElementById('hudTurnDist').textContent='—';document.getElementById('hudMapSize').textContent='KECIL'}}
function toggleTrack(){
 if(!tracking){
  if(!getUser()){alert('Isi nama dulu!');document.getElementById('username').focus();return}
  if(!navigator.geolocation){alert('HP tidak support GPS');return}
  tracking=true;path=[];totalJarak=0;speedMax=0;startTime=Date.now();lastPos=null;lastTime=Date.now();document.getElementById('btnMulai').textContent='⏹️ BERHENTI';document.getElementById('btnMulai').className='btn btnStop';
  if(poly)map.removeLayer(poly);poly=L.polyline([],{color:warna,weight:5}).addTo(map);
  watchId=navigator.geolocation.watchPosition(function(pos){
   var lat=pos.coords.latitude,lng=pos.coords.longitude;lokasiSaya=[lat,lng];var now=Date.now();var speedKmh=0;var j=0;var dt=0;
   if(lastPos){j=jarakKm(lastPos[0],lastPos[1],lat,lng);dt=(now-lastTime)/1000;if(dt>0&&j>0.002)speedKmh=(j/(dt/3600));var dLat=lat-lastPos[0],dLng=lng-lastPos[1];if(Math.abs(dLat)>0.00001||Math.abs(dLng)>0.00001){var newHeading=Math.atan2(dLng,dLat)*180/Math.PI;cekBelok(newHeading);heading=newHeading;lastHeading=newHeading}
   var maxBatas=sport=='LARI'?20:sport=='JALAN'?10:50;
   if(j>0.015&&dt<2){speedKmh=0;j=0;} else if(j<0.005&&dt<5){speedKmh=0;} else if(j>=0.005){totalJarak+=j;}
   }
   if(pos.coords.speed&&pos.coords.speed>0)speedKmh=pos.coords.speed*3.6;
   var maxBatas2=sport=='LARI'?20:sport=='JALAN'?10:50;
   if(speedKmh>maxBatas2) speedKmh=0;
   speedKmh=Math.min(speedKmh,maxBatas2);if(speedKmh>speedMax)speedMax=speedKmh;updateSpeedometer(speedKmh);lastPos=[lat,lng];lastTime=now;
   if(!markerMe)markerMe=L.marker([lat,lng],{icon:bikinIcon()}).addTo(map);else{markerMe.setLatLng([lat,lng]);markerMe.setIcon(bikinIcon())}
   if(path.length>0){var last=path[path.length-1];if(jarakKm(last[0],last[1],lat,lng)<0.002)return}
   if(j>0) {path.push([lat,lng]);poly.setLatLngs(path);} else if(path.length==0){path.push([lat,lng]);poly.setLatLngs(path);}
   updateStats();
  },function(e){alert('GPS gagal: '+e.message)},{enableHighAccuracy:true,maximumAge:1000,timeout:10000});
  timerInt=setInterval(function(){updateStats();if(Date.now()-lastTime>4000)updateSpeedometer(0)},1000);
 }else{
  tracking=false;navigator.geolocation.clearWatch(watchId);clearInterval(timerInt);document.getElementById('btnMulai').textContent='▶️ MULAI';document.getElementById('btnMulai').className='btn btnStart';updateSpeedometer(0);
  if(totalJarak>0.05){var detik=Math.floor((Date.now()-startTime)/1000);var data=JSON.parse(localStorage.getItem('gerakSport')||'[]');data.unshift({user:getUser(),tgl:new Date().toLocaleDateString('id-ID'),sport:sport,jarak:totalJarak.toFixed(2),durasi:fmtWaktu(detik),kalori:Math.round(totalJarak*(sport=='LARI'?65:sport=='SEPEDA'?35:45)),maxSpeed:speedMax.toFixed(0),pick:pickCenter,path:path});localStorage.setItem('gerakSport',JSON.stringify(data));tampilRiwayat();alert('Tersimpan! '+sport+' '+totalJarak.toFixed(2)+' KM, Max '+speedMax.toFixed(0)+' km/jam');pindahHalaman('Riwayat');}
 }
}
function tampilRiwayat(){var data=JSON.parse(localStorage.getItem('gerakSport')||'[]');var h='';if(!data.length)h='<div class="kecil">Belum ada. Yuk mulai di Beranda!</div>';data.slice(0,10).forEach(function(r,i){var cls=r.sport=='LARI'?'lari':r.sport=='SEPEDA'?'sepeda':'jalan';h+='<div class="riwayatCard"><div><b>'+(r.user||'-')+' • <span class="pill '+cls+'">'+r.sport+'</span></b><br><small>'+r.tgl+' • '+r.jarak+' KM • '+r.durasi+' • Max '+r.maxSpeed+' km/j</small></div><div><button class="btnPlayKecil" onclick="bukaStudio('+i+')">Buat Konten →</button><br><button class="btnPlayKecil" style="margin-top:6px;background:#111" onclick="replayRoute('+i+')">▶️ Replay</button></div></div>'});document.getElementById('riwayatList').innerHTML=h;}
function hapusRiwayat(){if(confirm('Hapus semua riwayat?')){localStorage.removeItem('gerakSport');tampilRiwayat()}}
function setKecepatanReplay(k){replayKecepatan=k;document.getElementById('txtKecepatan').textContent=k+'x';}
function stopReplay(){if(replayInt)clearInterval(replayInt);replayInt=null;if(replayMarker)map.removeLayer(replayMarker);replayMarker=null;if(replayPoly)map.removeLayer(replayPoly);replayPoly=null;document.getElementById('hudCenter').innerHTML='<span>● REC • LIVE</span>';}
function replayRoute(idx){
  var data=JSON.parse(localStorage.getItem('gerakSport')||'[]');
  if(!data.length||!data[idx]||!data[idx].path||data[idx].path.length<2){alert('Belum ada rute. Lari dulu.');return}
  if(tracking){alert('Lagi tracking, berhenti dulu.');return}
  stopReplay();pindahHalaman('Beranda');
  var r=data[idx];replayPath=r.path;replayIndex=0;setSport(r.sport);if(!liveMode)toggleLive();setTimeout(function(){if(liveMode)toggleLive();},1000);
  map.setView(replayPath[0],15);
  if(replayPoly)map.removeLayer(replayPoly);replayPoly=L.polyline([],{color:warna,weight:5}).addTo(map);
  replayMarker=L.marker(replayPath[0],{icon:bikinIcon()}).addTo(map);
  var jarakReplay=0;
  replayInt=setInterval(function(){
    if(replayIndex>=replayPath.length){clearInterval(replayInt);replayInt=null;return}
    var p=replayPath[replayIndex];if(replayIndex>0){jarakReplay+=jarakKm(replayPath[replayIndex-1][0],replayPath[replayIndex-1][1],p[0],p[1]);}
    replayMarker.setLatLng(p);replayMarker.setIcon(bikinIcon());replayPoly.setLatLngs(replayPath.slice(0,replayIndex+1));map.panTo(p,{animate:true});
    var fakeSpeed=r.sport=='SEPEDA'?22:r.sport=='LARI'?11:5;document.getElementById('speedNow').textContent=fakeSpeed;document.getElementById('speedNowBig').textContent=fakeSpeed;document.getElementById('jarak2').textContent=jarakReplay.toFixed(2).replace('.',',')+' km';document.getElementById('speedMax2').textContent=r.maxSpeed+' km/j';replayIndex+=replayKecepatan;
  },120);
}
function setTabStudio(t){studioTab=t;document.getElementById('tabFoto').className=t=='Foto'?'on':'';document.getElementById('tabVideo').className=t=='Video'?'on':'';document.getElementById('tabData').className=t=='Data'?'on':'';document.getElementById('panelFoto').style.display=t=='Foto'?'block':'none';document.getElementById('panelVideo').style.display=t=='Video'?'block':'none';document.getElementById('panelData').style.display=t=='Data'?'block':'none';lihatPreview();}
function pilihTemplate(t){studioTemplate=t;document.getElementById('previewJudul').textContent='Preview • '+t;lihatPreview();if(t=='replay'||t=='timelapse'||t=='liveGreen')setTabStudio('Video');if(t=='sticker')setTabStudio('Foto');}
function pilihBentuk(b){studioBentuk=b;document.getElementById('btnBentukH').className=b=='H'?'btn btnFoto':'btn btnKecil';document.getElementById('btnBentukV').className=b=='V'?'btn btnFoto':'btn btnKecil';document.getElementById('btnBentukM').className=b=='M'?'btn btnFoto':'btn btnTransparan';lihatPreview();}
function bukaStudio(idx){studioIdx=idx;updateStudioInfo();pindahHalaman('Studio');}
function updateStudioInfo(){var data=JSON.parse(localStorage.getItem('gerakSport')||'[]');if(!data.length){document.getElementById('studioInfo').textContent='Belum ada data. Lari dulu di Beranda.';return}if(studioIdx>=data.length)studioIdx=0;var r=data[studioIdx];document.getElementById('studioInfo').textContent=r.sport+' • '+r.jarak+' KM • '+r.durasi+' • '+r.tgl+' • Max '+r.maxSpeed+' km/j';setSport(r.sport);path=r.path||[];totalJarak=parseFloat(r.jarak)||0;speedMax=parseFloat(r.maxSpeed)||0;lihatPreview();}
function getCek(id){var el=document.getElementById(id);return el?el.checked:false}
function lihatPreview(){
  var data=JSON.parse(localStorage.getItem('gerakSport')||'[]');var r=data.length?data[studioIdx]||data[0]:null;
  var c=document.getElementById('canvasPreview');var x=c.getContext('2d');x.clearRect(0,0,540,960);
  if(!r){x.fillStyle='#111';x.fillRect(0,0,540,960);x.fillStyle='#fff';x.font='20px Arial';x.fillText('Belum ada data',180,480);return}
  if(studioTab=='Data'){x.fillStyle='#fff';x.fillRect(0,0,540,960);x.fillStyle='#111';x.font='bold 24px Arial';x.fillText('DATA • '+r.sport,20,50);x.font='18px Arial';x.fillText('Jarak: '+r.jarak+' KM',20,90);x.fillText('Durasi: '+r.durasi,20,120);x.fillText('Max: '+r.maxSpeed+' km/j',20,150);x.fillText('Titik: '+(r.path||[]).length,20,180);x.fillText('GPX siap download',20,220);document.getElementById('previewKet').textContent='Preview Data • '+r.sport+' '+r.jarak+' KM';return}
  // Preview Sticker - transparan, di preview kasih background foto abu-abu biar keliatan, tapi hasil download transparan beneran
  x.fillStyle='#8a8f98';x.fillRect(0,0,540,960);
  function tp(teks,px,py,font,align){x.save();x.font=font;x.textAlign=align||'left';x.shadowColor='rgba(0,0,0,0.85)';x.shadowBlur=6;x.shadowOffsetX=1;x.shadowOffsetY=1;x.fillStyle='#fff';x.fillText(teks,px,py);x.restore();}
  var paceVal=r.durasi&&parseFloat(r.jarak)>0?fmtWaktu(Math.round(((parseInt(r.durasi.split(':')[0])*60+parseInt(r.durasi.split(':')[1]))/parseFloat(r.jarak))*60)):'--:--';
  tp('MOVE OFFLINE 364',270,60,'bold 18px Arial','center');
  if(getCek('cekRute')&&r.path&&r.path.length>1){
    var minLat=Math.min.apply(null,r.path.map(function(p){return p[0]})),maxLat=Math.max.apply(null,r.path.map(function(p){return p[0]})),minLng=Math.min.apply(null,r.path.map(function(p){return p[1]})),maxLng=Math.max.apply(null,r.path.map(function(p){return p[1]}));
    x.strokeStyle='#FF3D00';x.lineWidth=3;x.beginPath();r.path.forEach(function(p,i){var px=40+((p[1]-minLng)/((maxLng-minLng)||1))*460;var py=380-((p[0]-minLat)/((maxLat-minLat)||1))*200;if(i==0)x.moveTo(px,py);else x.lineTo(px,py)});x.stroke();
  }
  if(getCek('cekGrafik')){
    x.fillStyle='#FF3D00';for(var i=0;i<10;i++){var hgt=10+Math.random()*30;x.fillRect(40+i*46,430-hgt,30,hgt);}
  }
  if(studioBentuk=='H'){
    var items=[];if(getCek('cekJarak'))items.push(['JARAK',r.jarak+' KM']);if(getCek('cekPace'))items.push(['PACE',paceVal+' /km']);if(getCek('cekWaktu'))items.push(['WAKTU',r.durasi]);
    var startX=270-(items.length-1)*85;
    items.forEach(function(it,idx){tp(it[0],startX+idx*170,520,'bold 12px Arial','center');tp(it[1],startX+idx*170,550,'bold 20px Arial','center');});
    var kecil=[];if(getCek('cekMax'))kecil.push('MAX '+r.maxSpeed+' km/j');if(getCek('cekKal'))kecil.push(r.kalori+' CAL');if(getCek('cekTgl'))kecil.push(r.tgl);
    tp(kecil.join(' • '),270,590,'14px Arial','center');
  }else if(studioBentuk=='V'){
    var y=520;if(getCek('cekJarak')){tp('JARAK',40,y,'bold 12px Arial');tp(r.jarak+' KM',40,y+25,'bold 20px Arial');y+=55}if(getCek('cekPace')){tp('PACE',40,y,'bold 12px Arial');tp(paceVal+' /km',40,y+25,'bold 20px Arial');y+=55}if(getCek('cekWaktu')){tp('WAKTU',40,y,'bold 12px Arial');tp(r.durasi,40,y+25,'bold 20px Arial');y+=55}if(getCek('cekMax')){tp('MAX '+r.maxSpeed+' km/j',40,y,'14px Arial');y+=25}if(getCek('cekKal')){tp(r.kalori+' CAL',40,y,'14px Arial');y+=25}
  }else{
    if(getCek('cekJarak'))tp(r.jarak+' KM',270,520,'bold 22px Arial','center');if(getCek('cekPace'))tp(paceVal+' /km',270,555,'16px Arial','center');
  }
  document.getElementById('previewKet').textContent='Preview Sticker • '+studioBentuk+' • '+r.sport+' '+r.jarak+' KM • Transparan, putih + bayangan, tanpa footer';
}
function downloadDariStudio(){
  if(studioTab=='Foto'){downloadSticker();}
  else if(studioTemplate=='timelapse'){downloadTimelapse();}
  else if(studioTemplate=='liveGreen'){downloadLiveGreen();}
  else if(studioTemplate=='replay'){replayRoute(studioIdx);}
  else{downloadSticker();}
}
function downloadSticker(){
  var data=JSON.parse(localStorage.getItem('gerakSport')||'[]');var r=data.length?data[studioIdx]||data[0]:null;if(!r){alert('Belum ada data.');return}
  var c=document.getElementById('canvasTemplate');var x=c.getContext('2d');x.clearRect(0,0,1080,1920);
  function tp(teks,px,py,font,align){x.save();x.font=font;x.textAlign=align||'left';x.shadowColor='rgba(0,0,0,0.9)';x.shadowBlur=10;x.shadowOffsetX=3;x.shadowOffsetY=3;x.fillStyle='#fff';x.fillText(teks,px,py);x.restore();}
  var paceVal=r.durasi&&parseFloat(r.jarak)>0?fmtWaktu(Math.round(((parseInt(r.durasi.split(':')[0])*60+parseInt(r.durasi.split(':')[1]))/parseFloat(r.jarak))*60)):'--:--';
  tp('MOVE OFFLINE 364',540,100,'bold 34px Arial','center');
  if(getCek('cekRute')&&r.path&&r.path.length>1){
    var minLat=Math.min.apply(null,r.path.map(function(p){return p[0]})),maxLat=Math.max.apply(null,r.path.map(function(p){return p[0]})),minLng=Math.min.apply(null,r.path.map(function(p){return p[1]})),maxLng=Math.max.apply(null,r.path.map(function(p){return p[1]}));
    x.strokeStyle='#FF3D00';x.lineWidth=6;x.beginPath();r.path.forEach(function(p,i){var px=80+((p[1]-minLng)/((maxLng-minLng)||1))*920;var py=700-((p[0]-minLat)/((maxLat-minLat)||1))*400;if(i==0)x.moveTo(px,py);else x.lineTo(px,py)});x.stroke();
  }
  if(getCek('cekGrafik')){x.fillStyle='#FF3D00';for(var i=0;i<10;i++){var hgt=20+Math.random()*60;x.fillRect(80+i*92,820-hgt,60,hgt);}}
  if(studioBentuk=='H'){
    var items=[];if(getCek('cekJarak'))items.push(['JARAK',r.jarak+' KM']);if(getCek('cekPace'))items.push(['PACE',paceVal+' /km']);if(getCek('cekWaktu'))items.push(['WAKTU',r.durasi]);
    var startX=540-(items.length-1)*170;
    items.forEach(function(it,idx){tp(it[0],startX+idx*340,950,'bold 24px Arial','center');tp(it[1],startX+idx*340,1000,'bold 40px Arial','center');});
    var kecil=[];if(getCek('cekMax'))kecil.push('MAX '+r.maxSpeed+' km/j');if(getCek('cekKal'))kecil.push(r.kalori+' CAL');if(getCek('cekTgl'))kecil.push(r.tgl);
    tp(kecil.join(' • '),540,1060,'28px Arial','center');
  }else if(studioBentuk=='V'){
    var y=950;if(getCek('cekJarak')){tp('JARAK',80,y,'bold 24px Arial');tp(r.jarak+' KM',80,y+50,'bold 40px Arial');y+=110}if(getCek('cekPace')){tp('PACE',80,y,'bold 24px Arial');tp(paceVal+' /km',80,y+50,'bold 40px Arial');y+=110}if(getCek('cekWaktu')){tp('WAKTU',80,y,'bold 24px Arial');tp(r.durasi,80,y+50,'bold 40px Arial');y+=110}if(getCek('cekMax')){tp('MAX '+r.maxSpeed+' km/j',80,y,'28px Arial');y+=50}if(getCek('cekKal')){tp(r.kalori+' CAL',80,y,'28px Arial');}
  }else{
    if(getCek('cekJarak'))tp(r.jarak+' KM',540,950,'bold 44px Arial','center');if(getCek('cekPace'))tp(paceVal+' /km',540,1010,'32px Arial','center');
  }
  var a=document.createElement('a');a.download='MOVE-364-STICKER-'+Date.now()+'.png';a.href=c.toDataURL('image/png');a.click();alert('Sticker ke-download! PNG transparan, putih + bayangan, tanpa footer. Tempel di CapCut.');
}
function downloadTimelapse(){
  var data=JSON.parse(localStorage.getItem('gerakSport')||'[]');
  if(!data.length||!data[studioIdx]||!data[studioIdx].path||data[studioIdx].path.length<3){alert('Belum ada rute. Lari dulu.');return}
  var r=data[studioIdx];var rute=r.path;
  var c=document.createElement('canvas');c.width=1080;c.height=1920;var x=c.getContext('2d');
  var stream=c.captureStream(60);var rec;try{rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9',videoBitsPerSecond:8000000});}catch(e){rec=new MediaRecorder(stream,{mimeType:'video/webm'});}
  var chunks=[];rec.ondataavailable=function(e){if(e.data.size)chunks.push(e.data)};rec.onstop=function(){var blob=new Blob(chunks,{type:'video/webm'});var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='MOVE-364-TIMELAPSE-'+r.sport+'-'+Date.now()+'.webm';a.click();alert('Timelapse ke-download! 1080p 60fps, 10 detik.');};rec.start();
  var minLat=Math.min.apply(null,rute.map(function(p){return p[0]})),maxLat=Math.max.apply(null,rute.map(function(p){return p[0]})),minLng=Math.min.apply(null,rute.map(function(p){return p[1]})),maxLng=Math.max.apply(null,rute.map(function(p){return p[1]}));
  var totalFrame=600;var frame=0;
  var anim=setInterval(function(){frame++;var progress=frame/totalFrame;var idx=Math.floor(progress*(rute.length-1));
    x.fillStyle='#111';x.fillRect(0,0,1080,1920);
    function tp2(teks,px,py,font,align){x.save();x.font=font;x.textAlign=align||'left';x.shadowColor='rgba(0,0,0,0.85)';x.shadowBlur=8;x.shadowOffsetX=2;x.shadowOffsetY=2;x.fillStyle='#fff';x.fillText(teks,px,py);x.restore();}
    tp2('MOVE OFFLINE 364',540,90,'bold 36px Arial','center');
    x.fillStyle='#1f2937';x.fillRect(40,220,1000,1000);x.strokeStyle='#FF3D00';x.lineWidth=10;x.beginPath();for(var i=0;i<=idx;i++){var p=rute[i];var px=80+((p[1]-minLng)/((maxLng-minLng)||1))*920;var py=1150-((p[0]-minLat)/((maxLat-minLat)||1))*900;if(i==0)x.moveTo(px,py);else x.lineTo(px,py);}x.stroke();
    var jarakNow=(parseFloat(r.jarak)*progress).toFixed(2);tp2(jarakNow+' KM',80,1400,'bold 70px Arial');tp2('MAX '+r.maxSpeed+' km/j • '+r.durasi,80,1480,'32px Arial');
    if(frame>=totalFrame){clearInterval(anim);rec.stop();}
  },1000/60);alert('Lagi bikin Timelapse 10 detik, 1080p 60fps, tunggu ya...');
}
function downloadLiveGreen(){
  var data=JSON.parse(localStorage.getItem('gerakSport')||'[]');if(!data.length){alert('Belum ada data.');return}var r=data[studioIdx]||data[0];
  var c=document.createElement('canvas');c.width=1080;c.height=1920;var x=c.getContext('2d');var stream=c.captureStream(60);var rec;try{rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9',videoBitsPerSecond:8000000});}catch(e){rec=new MediaRecorder(stream,{mimeType:'video/webm'});}var chunks=[];rec.ondataavailable=function(e){if(e.data.size)chunks.push(e.data)};rec.onstop=function(){var blob=new Blob(chunks,{type:'video/webm'});var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='MOVE-364-LIVE-NEW-'+Date.now()+'.webm';a.click();alert('Live Speedometer Baru ke-download! Chroma Key hijau-nya di CapCut.');};rec.start();
  var totalFrame=600;var frame=0;var anim=setInterval(function(){frame++;var progress=frame/totalFrame;
    x.fillStyle='#00FF00';x.fillRect(0,0,1080,1920);
    function tp3(teks,px,py,font,align){x.save();x.font=font;x.textAlign=align||'left';x.shadowColor='rgba(0,0,0,0.9)';x.shadowBlur=8;x.shadowOffsetX=2;x.shadowOffsetY=2;x.fillStyle='#fff';x.fillText(teks,px,py);x.restore();}
    tp3('TOTAL DISTANCE',60,1580,'bold 20px Arial');tp3((parseFloat(r.jarak)*progress).toFixed(2)+' KM',60,1615,'bold 32px Arial');
    tp3('DURASI',60,1670,'bold 20px Arial');tp3(r.durasi,60,1705,'bold 32px Arial');
    tp3('PACE',820,1580,'bold 20px Arial');tp3(r.durasi,820,1615,'bold 32px Arial');
    tp3('MAX',820,1670,'bold 20px Arial');tp3(r.maxSpeed+' KM/J',820,1705,'bold 32px Arial');
    var cx=540,cy=1720,rr=130;x.save();x.beginPath();x.arc(cx,cy,rr,Math.PI,Math.PI*2);x.strokeStyle='rgba(255,255,255,0.35)';x.lineWidth=14;x.stroke();x.beginPath();x.arc(cx,cy,rr,Math.PI,Math.PI+Math.PI*progress);x.strokeStyle='#FF3D00';x.lineWidth=14;x.lineCap='round';x.stroke();x.restore();tp3(r.maxSpeed,cx,1745,'bold 90px Arial','center');tp3('KM/H',cx,1790,'bold 26px Arial','center');
    tp3('MOVE OFFLINE 364',540,80,'bold 28px Arial','center');
    if(frame>=totalFrame){clearInterval(anim);rec.stop();}
  },1000/60);alert('Lagi bikin Live Speedometer Baru 10 detik, tunggu ya...');
}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
async function downloadPeta(){
 if(sedangDownload){alert('Lagi download, tunggu ya...');return}
 if(!pickCenter){alert('Pilih dulu area-nya!');return}
 if(!('caches' in window)){alert('Browser tidak support offline');return}
 sedangDownload=true;document.getElementById('btnDl').textContent='⏳ Lagi Download... Jangan Tutup';document.getElementById('txtDl').textContent='Mendownload... jangan tutup web ini...';
 try{var cache=await caches.open('gerak-peta-v1');var lat=pickCenter[0],lng=pickCenter[1];var zooms=[13,14];var span=pickRadius<=2000?1:pickRadius<=5000?2:3;var urls=[];for(var zi=0;zi<zooms.length;zi++){var z=zooms[zi];var n=Math.pow(2,z);var xt=Math.floor((lng+180)/360*n);var yt=Math.floor((1-Math.log(Math.tan(lat*Math.PI/180)+1/Math.cos(lat*Math.PI/180))/Math.PI)/2*n);for(var dx=-span;dx<=span;dx++){for(var dy=-span;dy<=span;dy++){urls.push('https://tile.openstreetmap.org/'+z+'/'+(xt+dx)+'/'+(yt+dy)+'.png')}}}var total=urls.length,sukses=0;for(var i=0;i<urls.length;i+=8){var batch=urls.slice(i,i+8);for(var b=0;b<batch.length;b++){try{var res=await fetch(batch[b]);if(res.ok){await cache.put(batch[b],res.clone());sukses++}}catch(e){}}var p=Math.round(sukses/total*100);document.getElementById('barDl').style.width=p+'%';document.getElementById('txtDl').textContent='Download: '+p+'% ('+sukses+'/'+total+' tile)';await sleep(30)}document.getElementById('txtDl').textContent='✅ Beres! Peta tersimpan offline ('+sukses+' tile).';alert('Peta tersimpan offline! ('+sukses+' tile)')}catch(e){document.getElementById('txtDl').textContent='Gagal download: '+e.message}
 sedangDownload=false;document.getElementById('btnDl').textContent='⬇️ Simpan Peta';
}
function cekNet(){var el=document.getElementById('statusNet');if(el){el.textContent=navigator.onLine?'● Online':'● Offline';el.style.color=navigator.onLine?'#4ade80':'#fbbf24'}}
window.addEventListener('online',cekNet);window.addEventListener('offline',cekNet);cekNet();setSport('SEPEDA');tampilRiwayat();updateStudioInfo();
function downloadGPX(){
  var data=JSON.parse(localStorage.getItem('gerakSport')||'[]');var r=data.length?data[studioIdx]||data[0]:null;var usePath=r?r.path:path;if(!usePath.length){alert('Belum ada rute.');return}
  var gpx='<?xml version="1.0" encoding="UTF-8"?><gpx version="1.1" creator="MOVE OFFLINE 364"><trk><name>'+sport+' - '+getUser()+'</name><trkseg>';usePath.forEach(function(p){gpx+='<trkpt lat="'+p[0]+'" lon="'+p[1]+'"><ele>0</ele><time>'+new Date().toISOString()+'</time></trkpt>'});gpx+='</trkseg></trk></gpx>';
  var blob=new Blob([gpx],{type:'application/gpx+xml'});var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='MOVE-364-'+sport+'-'+Date.now()+'.gpx';a.click();alert('GPX ke-download! ('+usePath.length+' titik) Buat Strava.');
}
var savedUser=localStorage.getItem('gerakUser')||'';document.getElementById('username').value=savedUser;var tu=document.getElementById('tampilUser');if(tu)tu.textContent=savedUser||'Isi Nama';
var savedPick=JSON.parse(localStorage.getItem('gerakPick')||'null');if(savedPick){pickRadius=savedPick.radius;document.getElementById('radius').value=pickRadius/1000;document.getElementById('txtRadius').textContent=(pickRadius/1000)+' KM';setPick(savedPick.lat,savedPick.lng);map.setView([savedPick.lat,savedPick.lng],14)}
cariLokasiSaya(false);
