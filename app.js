var DEFAULT=[-6.921,107.607];
var map=L.map('map').setView(DEFAULT,13);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:17,attribution:'© OpenStreetMap'}).addTo(map);
var sport='SEPEDA',warna='#f59e0b',tracking=false,watchId=null,path=[],poly=null,markerMe=null,startTime=0,timerInt=null,totalJarak=0,lokasiSaya=null,lastPos=null,lastTime=0,speedMax=0,heading=0,lastHeading=0,turnUntil=0;
var pickMode=false,pickCenter=null,pickRadius=3000,pickCircle=null,pickMarker=null,sedangDownload=false,liveMode=false;
var replayInt=null,replayIndex=0,replayPath=[],replayKecepatan=1,replayMarker=null,replayPoly=null;
function getUser(){return document.getElementById('username').value.trim()||localStorage.getItem('gerakUser')||''}
function simpanUser(){var u=document.getElementById('username').value.trim();localStorage.setItem('gerakUser',u);document.getElementById('tampilUser').textContent=u||'Isi Nama'}
function getIcon(){return sport=='LARI'?'🏃':sport=='SEPEDA'?'🚲':'🚶'}
function setSport(s){sport=s;document.getElementById('bLari').className=s=='LARI'?'on lari':'';document.getElementById('bSepeda').className=s=='SEPEDA'?'on sepeda':'';document.getElementById('bJalan').className=s=='JALAN'?'on jalan':'';warna=s=='LARI'?'#dc2626':s=='SEPEDA'?'#f59e0b':'#16a34a';document.getElementById('labelSpeed').textContent=getIcon()+' '+sport+' • LIVE';if(poly)poly.setStyle({color:warna});if(markerMe)markerMe.setIcon(bikinIcon())}
function bikinIcon(){return L.divIcon({className:'',html:'<div class="iconGerak">'+getIcon()+'</div>',iconSize:[42,42],iconAnchor:[21,21]})}
function fmtWaktu(d){var m=Math.floor(d/60),s=d%60;return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')}
function jarakKm(a,b,c,d){var R=6371,rad=Math.PI/180,dl=(c-a)*rad,db=(d-b)*rad;var h=Math.sin(dl/2)**2+Math.cos(a*rad)*Math.cos(c*rad)*Math.sin(db/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
function updateSpeedometer(speed){var maxSpeed=sport=='SEPEDA'?50:20;var p=Math.min(speed/maxSpeed,1);document.getElementById('jarum').style.transform='rotate('+(-90+p*180)+'deg)';document.getElementById('speedNow').textContent=speed.toFixed(0);document.getElementById('speedNowBig').textContent=speed.toFixed(0);var detik=(Date.now()-startTime)/1000;var avg=detik>0?totalJarak/(detik/3600):0;document.getElementById('speedAvg').textContent=avg.toFixed(1)+' km/j';document.getElementById('speedMax').textContent=speedMax.toFixed(0)+' km/j';document.getElementById('speedMax2').textContent=speedMax.toFixed(0)+' km/j';document.getElementById('jarak2').textContent=totalJarak.toFixed(2).replace('.',',')+' km';document.getElementById('speedState').textContent=speed<2?'BERHENTI':speed<10?'PELAN':speed<25?'STABIL':'KENCENG'}
function updateStats(){document.getElementById('jarak').textContent=totalJarak.toFixed(2).replace('.',',');var detik=Math.floor((Date.now()-startTime)/1000);document.getElementById('durasi').textContent=fmtWaktu(detik);var pace=totalJarak>0?(detik/60)/totalJarak:0;var paceTxt=totalJarak>0?fmtWaktu(Math.round(pace*60)):'--:--';document.getElementById('pace').textContent=paceTxt;document.getElementById('pace2').textContent=paceTxt+' /km';var kalPerKm=sport=='LARI'?65:sport=='SEPEDA'?35:45;document.getElementById('kalori').textContent=Math.round(totalJarak*kalPerKm)}
function updateTanggal(){var now=new Date();var opt={weekday:'long',day:'numeric',month:'short',year:'numeric'};var tgl=now.toLocaleDateString('id-ID',opt);var jam=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');document.getElementById('tglJam').textContent=tgl+' • '+jam;document.getElementById('tgl2').textContent=now.toLocaleDateString('id-ID',{day:'numeric',month:'short'})}
setInterval(updateTanggal,10000);updateTanggal();
function cariLokasiSaya(zoomKe){if(!navigator.geolocation)return;navigator.geolocation.getCurrentPosition(function(pos){var lat=pos.coords.latitude,lng=pos.coords.longitude;lokasiSaya=[lat,lng];document.getElementById('statusGps').textContent='📍 Kamu Di Sini';if(!markerMe){markerMe=L.marker([lat,lng],{icon:bikinIcon()}).addTo(map).bindPopup('<b>📍 Kamu Di Sini</b>')}else markerMe.setLatLng([lat,lng]);if(zoomKe)map.setView([lat,lng],15)},function(){document.getElementById('statusGps').textContent='📍 Izinkan GPS'},{enableHighAccuracy:true,timeout:10000})}
function keLokasiSaya(){if(lokasiSaya){map.setView(lokasiSaya,16);if(markerMe)markerMe.openPopup()}else cariLokasiSaya(true)}
function togglePick(){pickMode=!pickMode;var b=document.getElementById('btnPick');var bf=document.getElementById('btnPickFloat');b.textContent=pickMode?'✅ Tap Peta Sekarang!':'🎯 Pilih Daerah di Peta';bf.textContent=pickMode?'✅ PICK AKTIF':'🎯 PICK DAERAH';b.className=pickMode?'btn btnPick on':'btn btnPick';bf.className=pickMode?'floatPick on':'floatPick'}
function setPick(lat,lng){pickCenter=[lat,lng];if(pickCircle)map.removeLayer(pickCircle);if(pickMarker)map.removeLayer(pickMarker);pickCircle=L.circle([lat,lng],{radius:pickRadius,color:'#f59e0b',fillColor:'#f59e0b',fillOpacity:0.15,weight:3,dashArray:'8 6'}).addTo(map);pickMarker=L.marker([lat,lng]).addTo(map).bindPopup('<b>🎯 Daerah Olahraga</b><br>Radius: '+(pickRadius/1000)+' KM').openPopup();document.getElementById('txtPick').textContent=lat.toFixed(3)+', '+lng.toFixed(3)+' • '+(pickRadius/1000)+' KM';localStorage.setItem('gerakPick',JSON.stringify({lat:lat,lng:lng,radius:pickRadius}))}
function gantiRadius(){pickRadius=parseInt(document.getElementById('radius').value)*1000;document.getElementById('txtRadius').textContent=document.getElementById('radius').value+' KM';if(pickCenter)setPick(pickCenter[0],pickCenter[1])}
function pakaiLokasiSayaSebagaiPick(){if(!lokasiSaya){alert('Pencet Ke Lokasi Saya dulu.');cariLokasiSaya(true);return}setPick(lokasiSaya[0],lokasiSaya[1]);map.setView(lokasiSaya,14)}
function hapusPick(){pickCenter=null;if(pickCircle)map.removeLayer(pickCircle);if(pickMarker)map.removeLayer(pickMarker);localStorage.removeItem('gerakPick');document.getElementById('txtPick').textContent='Belum dipilih'}
async function cariTempat(){var q=document.getElementById('cariTempat').value.trim();if(!q){alert('Ketik dulu tempatnya');return}if(!navigator.onLine){alert('Cari tempat butuh internet. Pas ada WiFi dulu ya.');return}try{var res=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&q='+encodeURIComponent(q));var data=await res.json();if(!data.length){alert('Tidak ketemu: '+q);return}var lat=parseFloat(data[0].lat),lng=parseFloat(data[0].lon);map.setView([lat,lng],14);setPick(lat,lng);alert('Ketemu: '+data[0].display_name)}catch(e){alert('Gagal cari, coba lagi pas ada internet.')}}
map.on('click',function(e){if(pickMode)setPick(e.latlng.lat,e.latlng.lng)});
function toggleLive(){liveMode=!liveMode;document.body.classList.toggle('live',liveMode);document.getElementById('btnLive').textContent=liveMode?'🎥 LIVE KONTEN: ON • Transparan':'🎥 LIVE KONTEN: OFF';document.getElementById('hudCenter').innerHTML=liveMode?'<span>● REC • LIVE KONTEN</span>':'<span>● REC</span>';if(liveMode)alert('Mode LIVE KONTEN ON. UI jadi transparan, peta kecil pas lurus, membesar pas belok. Tinggal screen record.')}
function cekBelok(newHeading){var diff=Math.abs(newHeading-lastHeading);if(diff>180)diff=360-diff;if(diff>30){turnUntil=Date.now()+3000;var arah=newHeading>lastHeading?'BELOK KANAN':'BELOK KIRI';document.getElementById('hudTurn').textContent=arah;document.getElementById('hudTurnDist').textContent='50 m';document.getElementById('hudMap').classList.add('besar');document.getElementById('hudMapSize').textContent='BESAR • BELOK';}else if(Date.now()>turnUntil){document.getElementById('hudMap').classList.remove('besar');document.getElementById('hudTurn').textContent='LURUS TERUS';document.getElementById('hudTurnDist').textContent='—';document.getElementById('hudMapSize').textContent='KECIL'}}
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
  if(totalJarak>0.05){var detik=Math.floor((Date.now()-startTime)/1000);var data=JSON.parse(localStorage.getItem('gerakSport')||'[]');data.unshift({user:getUser(),tgl:new Date().toLocaleDateString('id-ID'),sport:sport,jarak:totalJarak.toFixed(2),durasi:fmtWaktu(detik),kalori:Math.round(totalJarak*(sport=='LARI'?65:sport=='SEPEDA'?35:45)),maxSpeed:speedMax.toFixed(0),pick:pickCenter,path:path});localStorage.setItem('gerakSport',JSON.stringify(data));tampilRiwayat();alert('Tersimpan! '+sport+' '+totalJarak.toFixed(2)+' KM, Max '+speedMax.toFixed(0)+' km/jam')}
 }
}
function tampilRiwayat(){var data=JSON.parse(localStorage.getItem('gerakSport')||'[]');var h='';if(!data.length)h='<tr><td colspan="6">Belum ada. Yuk mulai!</td></tr>';data.slice(0,10).forEach(function(r,i){var cls=r.sport=='LARI'?'lari':r.sport=='SEPEDA'?'sepeda':'jalan';h+='<tr><td><b>'+(r.user||'-')+'</b></td><td><span class="pill '+cls+'">'+r.sport+'</span></td><td>'+r.jarak+' KM</td><td>'+(r.maxSpeed||'-')+' km/j</td><td>'+r.durasi+'</td><td><button class="btnPlayKecil" onclick="replayRoute('+i+')">▶️</button></td></tr>'});document.getElementById('riwayat').innerHTML=h}
function hapusRiwayat(){if(confirm('Hapus semua riwayat?')){localStorage.removeItem('gerakSport');tampilRiwayat()}}
function setKecepatanReplay(k){replayKecepatan=k;document.getElementById('txtKecepatan').textContent=k+'x';}
function stopReplay(){if(replayInt)clearInterval(replayInt);replayInt=null;if(replayMarker)map.removeLayer(replayMarker);replayMarker=null;if(replayPoly)map.removeLayer(replayPoly);replayPoly=null;document.getElementById('hudCenter').innerHTML='<span>● REC • LIVE KONTEN</span>';}
function replayRoute(idx){
  var data=JSON.parse(localStorage.getItem('gerakSport')||'[]');
  if(!data.length||!data[idx]||!data[idx].path||data[idx].path.length<2){alert('Belum ada rute yang bisa diputar. Lari dulu, baru putar ulang.');return}
  if(tracking){alert('Lagi tracking, berhenti dulu baru putar ulang.');return}
  stopReplay();
  var r=data[idx];replayPath=r.path;replayIndex=0;
  setSport(r.sport);
  if(!liveMode) toggleLive();
  map.setView(replayPath[0],15);
  if(replayPoly)map.removeLayer(replayPoly);replayPoly=L.polyline([],{color:warna,weight:5}).addTo(map);
  replayMarker=L.marker(replayPath[0],{icon:bikinIcon()}).addTo(map);
  document.getElementById('hudCenter').innerHTML='<span>▶️ REPLAY • '+r.sport+' • '+r.jarak+' KM</span>';
  var jarakReplay=0;
  replayInt=setInterval(function(){
    if(replayIndex>=replayPath.length){clearInterval(replayInt);replayInt=null;document.getElementById('hudCenter').innerHTML='<span>✅ REPLAY SELESAI</span>';setTimeout(function(){document.getElementById('hudCenter').innerHTML='<span>● REC • LIVE KONTEN</span>'},2000);return}
    var p=replayPath[replayIndex];
    if(replayIndex>0){jarakReplay+=jarakKm(replayPath[replayIndex-1][0],replayPath[replayIndex-1][1],p[0],p[1]);}
    replayMarker.setLatLng(p);replayMarker.setIcon(bikinIcon());
    replayPoly.setLatLngs(replayPath.slice(0,replayIndex+1));
    map.panTo(p,{animate:true});
    var fakeSpeed=r.sport=='SEPEDA'?22:r.sport=='LARI'?11:5;
    document.getElementById('speedNow').textContent=fakeSpeed;document.getElementById('speedNowBig').textContent=fakeSpeed;
    document.getElementById('jarak2').textContent=jarakReplay.toFixed(2).replace('.',',')+' km';
    document.getElementById('speedMax2').textContent=r.maxSpeed+' km/j';
    replayIndex+=replayKecepatan;
  },120);
  alert('Replay dimulai! '+r.sport+' '+r.jarak+' KM, '+replayPath.length+' titik. Titik oranye jalan sendiri. Tinggal screen record, langsung jadi video.');
}
function downloadTimelapse(){
  var data=JSON.parse(localStorage.getItem('gerakSport')||'[]');
  if(!data.length||!data[0].path||data[0].path.length<3){alert('Belum ada rute. Lari dulu minimal 100 meter, baru bisa bikin timelapse.');return}
  var r=data[0];var rute=r.path;
  var c=document.createElement('canvas');c.width=1080;c.height=1920;var x=c.getContext('2d');
  var stream=c.captureStream(30);
  var rec;
  try{rec=new MediaRecorder(stream,{mimeType:'video/webm'});}catch(e){alert('HP tidak support rekam timelapse, pakai Replay + Screen Record manual aja.');return}
  var chunks=[];
  rec.ondataavailable=function(e){if(e.data.size)chunks.push(e.data)};
  rec.onstop=function(){var blob=new Blob(chunks,{type:'video/webm'});var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='MOVE-364-TIMELAPSE-'+r.sport+'-'+Date.now()+'.webm';a.click();alert('Timelapse ke-download! Tinggal posting ke TikTok.');};
  rec.start();
  var minLat=Math.min.apply(null,rute.map(function(p){return p[0]})),maxLat=Math.max.apply(null,rute.map(function(p){return p[0]})),minLng=Math.min.apply(null,rute.map(function(p){return p[1]})),maxLng=Math.max.apply(null,rute.map(function(p){return p[1]}));
  var totalFrame=300;var frame=0;
  var anim=setInterval(function(){
    frame++;var progress=frame/totalFrame;var idx=Math.floor(progress*(rute.length-1));
    x.fillStyle='#111';x.fillRect(0,0,1080,1920);
    x.fillStyle='#f59e0b';x.fillRect(0,0,1080,180);
    x.fillStyle='#fff';x.font='bold 55px Arial';x.fillText('MOVE OFFLINE 364',40,90);
    x.font='28px Arial';x.fillText((r.user||'Rider 364')+' • '+r.tgl+' • '+r.sport,40,140);
    x.fillStyle='#1f2937';x.fillRect(40,220,1000,1000);
    x.strokeStyle='#f59e0b';x.lineWidth=10;x.beginPath();
    for(var i=0;i<=idx;i++){var p=rute[i];var px=80+((p[1]-minLng)/((maxLng-minLng)||1))*920;var py=1150-((p[0]-minLat)/((maxLat-minLat)||1))*900;if(i==0)x.moveTo(px,py);else x.lineTo(px,py);}x.stroke();
    if(idx<rute.length){var lp=rute[idx];var lx=80+((lp[1]-minLng)/((maxLng-minLng)||1))*920;var ly=1150-((lp[0]-minLat)/((maxLat-minLat)||1))*900;
    x.fillStyle='#f59e0b';x.beginPath();x.arc(lx,ly,38,0,Math.PI*2);x.fill();x.lineWidth=5;x.strokeStyle='#fff';x.stroke();
    x.fillStyle='#fff';x.font='34px Arial';x.textAlign='center';x.fillText(r.sport=='LARI'?'🏃':r.sport=='SEPEDA'?'🚲':'🚶',lx,ly+12);x.textAlign='left';}
    var jarakNow=(parseFloat(r.jarak)*progress).toFixed(2);
    x.fillStyle='#1f2937';x.fillRect(40,1280,1000,420);
    x.fillStyle='#fff';x.font='bold 90px Arial';x.fillText(jarakNow+' KM',80,1400);
    x.fillStyle='#fbbf24';x.font='32px Arial';x.fillText('JARAK • '+Math.round(progress*100)+'% • TIMELAPSE',80,1460);
    x.fillStyle='#fff';x.font='bold 55px Arial';x.fillText('MAX '+r.maxSpeed+' km/j',80,1570);x.fillText('DURASI '+r.durasi,550,1570);
    x.fillStyle='#9ca3af';x.font='28px Arial';x.fillText('MAX SPEED',80,1615);x.fillText('DURASI',550,1615);
    x.fillStyle='#f59e0b';x.font='bold 28px Arial';x.fillText('MOVE OFFLINE 364 • Tanpa Internet Tetap Jalan',40,1800);
    if(frame>=totalFrame){clearInterval(anim);rec.stop();}
  },33);
  alert('Lagi bikin Timelapse 10 detik, tunggu ya, jangan tutup web ini...');
}
function downloadRingkasan(){
  var data=JSON.parse(localStorage.getItem('gerakSport')||'[]');
  if(!data.length){alert('Belum ada riwayat.');return}
  var csv='Nama,Tanggal,Olahraga,Jarak KM,Durasi,Max Speed km/j,Kalori,Titik GPS\n';
  data.forEach(function(r){csv+=(r.user||'')+','+(r.tgl||'')+','+r.sport+','+r.jarak+','+r.durasi+','+(r.maxSpeed||'')+','+(r.kalori||'')+','+((r.path||[]).length)+' titik\n';});
  var blob=new Blob([csv],{type:'text/csv'});var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='MOVE-364-RINGKASAN-'+Date.now()+'.csv';a.click();
  alert('Ringkasan ke-download! ('+data.length+' olahraga) Bisa dibuka di Excel / Google Sheets.');
}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
async function downloadPeta(){
 if(sedangDownload){alert('Lagi download, tunggu ya...');return}
 if(!pickCenter){alert('Pilih dulu daerahnya!');return}
 if(!('caches' in window)){alert('Browser tidak support offline');return}
 sedangDownload=true;document.getElementById('btnDl').textContent='⏳ Lagi Download... Jangan Tutup';document.getElementById('txtDl').textContent='Mendownload... jangan tutup web ini...';
 try{var cache=await caches.open('gerak-peta-v1');var lat=pickCenter[0],lng=pickCenter[1];var zooms=[13,14];var span=pickRadius<=2000?1:pickRadius<=5000?2:3;var urls=[];for(var zi=0;zi<zooms.length;zi++){var z=zooms[zi];var n=Math.pow(2,z);var xt=Math.floor((lng+180)/360*n);var yt=Math.floor((1-Math.log(Math.tan(lat*Math.PI/180)+1/Math.cos(lat*Math.PI/180))/Math.PI)/2*n);for(var dx=-span;dx<=span;dx++){for(var dy=-span;dy<=span;dy++){urls.push('https://tile.openstreetmap.org/'+z+'/'+(xt+dx)+'/'+(yt+dy)+'.png')}}}var total=urls.length,sukses=0;for(var i=0;i<urls.length;i+=8){var batch=urls.slice(i,i+8);for(var b=0;b<batch.length;b++){try{var res=await fetch(batch[b]);if(res.ok){await cache.put(batch[b],res.clone());sukses++}}catch(e){}}var p=Math.round(sukses/total*100);document.getElementById('barDl').style.width=p+'%';document.getElementById('txtDl').textContent='Download: '+p+'% ('+sukses+'/'+total+' tile)';await sleep(30)}document.getElementById('txtDl').textContent='✅ Beres! Peta sudah tersimpan offline ('+sukses+' tile).';alert('Peta sudah tersimpan offline! ('+sukses+' tile)')}catch(e){document.getElementById('txtDl').textContent='Gagal download: '+e.message}
 sedangDownload=false;document.getElementById('btnDl').textContent='⬇️ Download Peta Offline';
}
function cekNet(){document.getElementById('statusNet').textContent=navigator.onLine?'● Online':'● Offline';document.getElementById('statusNet').style.color=navigator.onLine?'#4ade80':'#fbbf24'}
window.addEventListener('online',cekNet);window.addEventListener('offline',cekNet);cekNet();setSport('SEPEDA');tampilRiwayat();
function downloadTemplate(){
  var c=document.getElementById('canvasTemplate');var x=c.getContext('2d');
  x.fillStyle='#111';x.fillRect(0,0,1080,1920);
  x.fillStyle='#f59e0b';x.fillRect(0,0,1080,220);
  x.fillStyle='#fff';x.font='bold 60px Arial';x.fillText('MOVE OFFLINE 364',40,100);
  x.font='30px Arial';x.fillText(getUser()||'Rider 364',40,165);
  var now=new Date();x.fillStyle='#fff';x.font='28px Arial';x.fillText(now.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+' • '+String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0'),40,280);
  var speedTxt=document.getElementById('speedNowBig').textContent;
  x.fillStyle='#f59e0b';x.font='bold 220px Arial';x.textAlign='center';x.fillText(speedTxt,540,560);
  x.fillStyle='#fff';x.font='40px Arial';x.fillText('km / jam',540,630);x.textAlign='left';
  x.fillStyle='#9ca3af';x.font='30px Arial';x.fillText(getIcon()+' '+sport+' • LIVE',80,680);
  x.fillStyle='#1f2937';x.fillRect(40,720,1000,300);
  x.fillStyle='#fff';x.font='bold 55px Arial';x.fillText(totalJarak.toFixed(2)+' KM',80,810);x.fillText(speedMax.toFixed(0)+' km/j',580,810);
  x.fillStyle='#9ca3af';x.font='28px Arial';x.fillText('JARAK',80,855);x.fillText('MAX SPEED',580,855);
  x.fillStyle='#fff';x.font='bold 55px Arial';x.fillText(document.getElementById('pace').textContent+' /km',80,950);x.fillText(document.getElementById('durasi').textContent,580,950);
  x.fillStyle='#9ca3af';x.font='28px Arial';x.fillText('PACE',80,995);x.fillText('DURASI',580,995);
  x.fillStyle='#1f2937';x.fillRect(40,1070,1000,600);
  x.strokeStyle='#f59e0b';x.lineWidth=8;x.beginPath();
  if(path.length>1){var minLat=Math.min.apply(null,path.map(function(p){return p[0]})),maxLat=Math.max.apply(null,path.map(function(p){return p[0]})),minLng=Math.min.apply(null,path.map(function(p){return p[1]})),maxLng=Math.max.apply(null,path.map(function(p){return p[1]}));path.forEach(function(p,i){var px=80+((p[1]-minLng)/((maxLng-minLng)||1))*920;var py=1620-((p[0]-minLat)/((maxLat-minLat)||1))*500;if(i==0)x.moveTo(px,py);else x.lineTo(px,py)});x.stroke();
  x.fillStyle='#16a34a';x.beginPath();x.arc(80,1620,18,0,Math.PI*2);x.fill();
  if(path.length){x.fillStyle='#dc2626';x.beginPath();x.arc(80+((path[path.length-1][1]-minLng)/((maxLng-minLng)||1))*920,1620-((path[path.length-1][0]-minLat)/((maxLat-minLat)||1))*500,18,0,Math.PI*2);x.fill();}
  }else{x.fillStyle='#fff';x.font='30px Arial';x.fillText('Belum ada rute - Pencet MULAI dulu',120,1370)}
  x.fillStyle='#f59e0b';x.font='bold 28px Arial';x.fillText('MOVE OFFLINE 364 • Tanpa Internet Tetap Jalan',40,1820);
  var a=document.createElement('a');a.download='MOVE-OFFLINE-364-'+getUser()+'-'+Date.now()+'.png';a.href=c.toDataURL('image/png');a.click();
  alert('Template Foto ke-download! Cek galeri kamu.');
}
function downloadTemplateTransparan(){
  var c=document.getElementById('canvasTemplate');var x=c.getContext('2d');
  x.clearRect(0,0,1080,1920);
  function kotak(px,py,w,h,r){x.fillStyle='rgba(0,0,0,0.55)';x.beginPath();x.roundRect(px,py,w,h,r);x.fill();}
  kotak(720,40,320,320,30);
  x.save();x.beginPath();x.arc(880,200,120,0,Math.PI*2);x.clip();
  x.fillStyle='#1a2a3a';x.fillRect(760,80,240,240);
  x.strokeStyle='#3a4a5a';x.lineWidth=6;
  for(var i=0;i<5;i++){x.beginPath();x.moveTo(760,100+i*40);x.lineTo(1000,100+i*40);x.stroke();x.beginPath();x.moveTo(800+i*40,80);x.lineTo(800+i*40,320);x.stroke();}
  x.strokeStyle='#f59e0b';x.lineWidth=5;x.beginPath();
  if(path.length>1){var minLat=Math.min.apply(null,path.map(function(p){return p[0]})),maxLat=Math.max.apply(null,path.map(function(p){return p[0]})),minLng=Math.min.apply(null,path.map(function(p){return p[1]})),maxLng=Math.max.apply(null,path.map(function(p){return p[1]}));path.forEach(function(p,i){var px=780+((p[1]-minLng)/((maxLng-minLng)||1))*200;var py=280-((p[0]-minLat)/((maxLat-minLat)||1))*200;if(i==0)x.moveTo(px,py);else x.lineTo(px,py)});x.stroke();}
  x.restore();
  x.fillStyle='#f59e0b';x.beginPath();x.arc(880,200,45,0,Math.PI*2);x.fill();x.lineWidth=4;x.strokeStyle='#fff';x.stroke();
  x.fillStyle='#fff';x.font='40px Arial';x.textAlign='center';x.fillText(getIcon(),880,215);x.textAlign='left';
  x.fillStyle='#fff';x.beginPath();x.moveTo(880,140);x.lineTo(868,162);x.lineTo(892,162);x.closePath();x.fill();
  kotak(40,1580,430,220,28);
  x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.arc(130,1690,55,Math.PI,0);x.stroke();
  x.strokeStyle='#f59e0b';x.lineWidth=4;x.beginPath();x.arc(130,1690,55,Math.PI*1.2,Math.PI*1.8);x.stroke();
  var spd=parseFloat(document.getElementById('speedNowBig').textContent||0);
  var ang=Math.PI+Math.min(spd/50,1)*Math.PI;
  x.strokeStyle='#fff';x.beginPath();x.moveTo(130,1690);x.lineTo(130+Math.cos(ang)*45,1690+Math.sin(ang)*45);x.stroke();
  x.fillStyle='#fbbf24';x.font='22px Arial';x.fillText('SPEED',220,1660);
  x.fillStyle='#fff';x.font='bold 48px Arial';x.fillText(spd+' km/jam',220,1720);
  kotak(610,1580,430,220,28);
  x.fillStyle='#fff';x.font='26px Arial';x.fillText('DISTANCE',640,1660);x.fillText('PACE',640,1745);
  x.font='bold 34px Arial';x.fillText(totalJarak.toFixed(1)+' km',850,1660);x.fillText(document.getElementById('pace').textContent+' /km',850,1745);
  kotak(40,40,520,110,24);
  x.fillStyle='#f59e0b';x.font='bold 30px Arial';x.fillText('MOVE OFFLINE 364',65,85);
  x.fillStyle='#fff';x.font='22px Arial';x.fillText((getUser()||'Rider 364')+' • '+new Date().toLocaleDateString('id-ID',{day:'numeric',month:'short'})+' • '+String(new Date().getHours()).padStart(2,'0')+':'+String(new Date().getMinutes()).padStart(2,'0'),65,120);
  var a=document.createElement('a');a.download='MOVE-364-TRANSPARAN-'+Date.now()+'.png';a.href=c.toDataURL('image/png');a.click();
  alert('Template Transparan ke-download! Tinggal tempel ke foto kamu di CapCut / PicsArt. Background-nya sudah transparan.');
}
function downloadGPX(){
  if(!path.length){var d=JSON.parse(localStorage.getItem('gerakSport')||'[]');if(d.length&&d[0].path)path=d[0].path;else{alert('Belum ada rute. Pencet MULAI dulu, jalan 100 meter.');return}}
  var gpx='<?xml version="1.0" encoding="UTF-8"?><gpx version="1.1" creator="MOVE OFFLINE 364"><trk><name>'+sport+' - '+getUser()+'</name><trkseg>';
  path.forEach(function(p){gpx+='<trkpt lat="'+p[0]+'" lon="'+p[1]+'"><ele>0</ele><time>'+new Date().toISOString()+'</time></trkpt>'});
  gpx+='</trkseg></trk></gpx>';
  var blob=new Blob([gpx],{type:'application/gpx+xml'});var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='MOVE-364-'+sport+'-'+Date.now()+'.gpx';a.click();
  alert('GPX Live ke-download! ('+path.length+' titik, '+totalJarak.toFixed(2)+' KM) Bisa dibuka di Strava / Google Earth.');
}
var savedUser=localStorage.getItem('gerakUser')||'';document.getElementById('username').value=savedUser;document.getElementById('tampilUser').textContent=savedUser||'Isi Nama';
var savedPick=JSON.parse(localStorage.getItem('gerakPick')||'null');if(savedPick){pickRadius=savedPick.radius;document.getElementById('radius').value=pickRadius/1000;document.getElementById('txtRadius').textContent=(pickRadius/1000)+' KM';setPick(savedPick.lat,savedPick.lng);map.setView([savedPick.lat,savedPick.lng],14)}
cariLokasiSaya(false);
