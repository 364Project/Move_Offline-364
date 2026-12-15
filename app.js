var DEFAULT=[-6.921,107.607];
var map=L.map('map').setView(DEFAULT,13);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:17,attribution:'© OpenStreetMap'}).addTo(map);
var sport='SEPEDA',warna='#f59e0b',tracking=false,watchId=null,path=[],poly=null,markerMe=null,startTime=0,timerInt=null,totalJarak=0,lokasiSaya=null,lastPos=null,lastTime=0,speedMax=0,heading=0,lastHeading=0,turnUntil=0;
var pickMode=false,pickCenter=null,pickRadius=3000,pickCircle=null,pickMarker=null,sedangDownload=false,liveMode=false;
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
   var lat=pos.coords.latitude,lng=pos.coords.longitude;lokasiSaya=[lat,lng];var now=Date.now();var speedKmh=0;
   if(lastPos){var j=jarakKm(lastPos[0],lastPos[1],lat,lng);var dt=(now-lastTime)/1000;if(dt>0&&j>0.002)speedKmh=(j/(dt/3600));var dLat=lat-lastPos[0],dLng=lng-lastPos[1];if(Math.abs(dLat)>0.00001||Math.abs(dLng)>0.00001){var newHeading=Math.atan2(dLng,dLat)*180/Math.PI;cekBelok(newHeading);heading=newHeading;lastHeading=newHeading}if(j<0.005&&dt<5)speedKmh=0;else if(j>=0.005)totalJarak+=j}
   if(pos.coords.speed&&pos.coords.speed>0)speedKmh=pos.coords.speed*3.6;speedKmh=Math.min(speedKmh,60);if(speedKmh>speedMax)speedMax=speedKmh;updateSpeedometer(speedKmh);lastPos=[lat,lng];lastTime=now;
   if(!markerMe)markerMe=L.marker([lat,lng],{icon:bikinIcon()}).addTo(map);else{markerMe.setLatLng([lat,lng]);markerMe.setIcon(bikinIcon())}
   if(path.length>0){var last=path[path.length-1];if(jarakKm(last[0],last[1],lat,lng)<0.002)return}
   path.push([lat,lng]);poly.setLatLngs(path);updateStats();
  },function(e){alert('GPS gagal: '+e.message)},{enableHighAccuracy:true,maximumAge:1000,timeout:10000});
  timerInt=setInterval(function(){updateStats();if(Date.now()-lastTime>4000)updateSpeedometer(0)},1000);
 }else{
  tracking=false;navigator.geolocation.clearWatch(watchId);clearInterval(timerInt);document.getElementById('btnMulai').textContent='▶️ MULAI';document.getElementById('btnMulai').className='btn btnStart';updateSpeedometer(0);
  if(totalJarak>0.05){var detik=Math.floor((Date.now()-startTime)/1000);var data=JSON.parse(localStorage.getItem('gerakSport')||'[]');data.unshift({user:getUser(),tgl:new Date().toLocaleDateString('id-ID'),sport:sport,jarak:totalJarak.toFixed(2),durasi:fmtWaktu(detik),kalori:Math.round(totalJarak*(sport=='LARI'?65:sport=='SEPEDA'?35:45)),maxSpeed:speedMax.toFixed(0),pick:pickCenter,path:path});localStorage.setItem('gerakSport',JSON.stringify(data));tampilRiwayat();alert('Tersimpan! '+sport+' '+totalJarak.toFixed(2)+' KM, Max '+speedMax.toFixed(0)+' km/jam')}
 }
}
function tampilRiwayat(){var data=JSON.parse(localStorage.getItem('gerakSport')||'[]');var h='';if(!data.length)h='<tr><td colspan="5">Belum ada. Yuk mulai!</td></tr>';data.slice(0,10).forEach(function(r){var cls=r.sport=='LARI'?'lari':r.sport=='SEPEDA'?'sepeda':'jalan';h+='<tr><td><b>'+(r.user||'-')+'</b></td><td><span class="pill '+cls+'">'+r.sport+'</span></td><td>'+r.jarak+' KM</td><td>'+(r.maxSpeed||'-')+' km/j</td><td>'+r.durasi+'</td></tr>'});document.getElementById('riwayat').innerHTML=h}
function hapusRiwayat(){if(confirm('Hapus semua riwayat?')){localStorage.removeItem('gerakSport');tampilRiwayat()}}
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
var savedUser=localStorage.getItem('gerakUser')||'';document.getElementById('username').value=savedUser;document.getElementById('tampilUser').textContent=savedUser||'Isi Nama';
var savedPick=JSON.parse(localStorage.getItem('gerakPick')||'null');if(savedPick){pickRadius=savedPick.radius;document.getElementById('radius').value=pickRadius/1000;document.getElementById('txtRadius').textContent=(pickRadius/1000)+' KM';setPick(savedPick.lat,savedPick.lng);map.setView([savedPick.lat,savedPick.lng],14)}
// TEMPLATE FOTO 1080x1920
function downloadTemplate(){
  var c=document.getElementById('canvasTemplate');var x=c.getContext('2d');
  // Background hitam
  x.fillStyle='#111';x.fillRect(0,0,1080,1920);
  // Header oranye
  x.fillStyle='#f59e0b';x.fillRect(0,0,1080,220);
  x.fillStyle='#fff';x.font='bold 60px Arial';x.fillText('MOVE OFFLINE 364',40,100);
  x.font='30px Arial';x.fillText(getUser()||'Rider 364',40,165);
  // Tanggal
  var now=new Date();x.fillStyle='#fff';x.font='28px Arial';x.fillText(now.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+' • '+String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0'),40,280);
  // Speed gede
  x.fillStyle='#f59e0b';x.font='bold 220px Arial';x.fillText(document.getElementById('speedNowBig').textContent,80,560);
  x.fillStyle='#fff';x.font='40px Arial';x.fillText('km/jam',700,560);
  x.fillStyle='#9ca3af';x.font='30px Arial';x.fillText(getIcon()+' '+sport+' • LIVE',80,630);
  // Kotak data
  x.fillStyle='#1f2937';x.fillRect(40,700,1000,300);
  x.fillStyle='#fff';x.font='bold 55px Arial';x.fillText(totalJarak.toFixed(2)+' KM',80,790);x.fillText(speedMax.toFixed(0)+' km/j',580,790);
  x.fillStyle='#9ca3af';x.font='28px Arial';x.fillText('JARAK',80,835);x.fillText('MAX SPEED',580,835);
  x.fillStyle='#fff';x.font='bold 55px Arial';x.fillText(document.getElementById('pace').textContent+' /km',80,930);x.fillText(document.getElementById('durasi').textContent,580,930);
  x.fillStyle='#9ca3af';x.font='28px Arial';x.fillText('PACE',80,975);x.fillText('DURASI',580,975);
  // Rute - gambar garis dari path
  x.fillStyle='#1f2937';x.fillRect(40,1050,1000,600);
  x.strokeStyle='#f59e0b';x.lineWidth=8;x.beginPath();
  if(path.length>1){var minLat=Math.min.apply(null,path.map(function(p){return p[0]})),maxLat=Math.max.apply(null,path.map(function(p){return p[0]})),minLng=Math.min.apply(null,path.map(function(p){return p[1]})),maxLng=Math.max.apply(null,path.map(function(p){return p[1]}));path.forEach(function(p,i){var px=80+((p[1]-minLng)/((maxLng-minLng)||1))*920;var py=1600-((p[0]-minLat)/((maxLat-minLat)||1))*500;if(i==0)x.moveTo(px,py);else x.lineTo(px,py)});x.stroke();
  // Titik start & finish
  x.fillStyle='#16a34a';x.beginPath();x.arc(80,1600,18,0,Math.PI*2);x.fill();
  x.fillStyle='#dc2626';x.beginPath();x.arc(80+((path.length?path[path.length-1][1]-minLng:0)/((maxLng-minLng)||1))*920,1600-((path.length?path[path.length-1][0]-minLat:0)/((maxLat-minLat)||1))*500,18,0,Math.PI*2);x.fill();
  }else{x.fillStyle='#fff';x.font='30px Arial';x.fillText('Belum ada rute - Pencet MULAI dulu',120,1350)}
  x.fillStyle='#f59e0b';x.font='bold 28px Arial';x.fillText('MOVE OFFLINE 364 • Tanpa Internet Tetap Jalan',40,1820);
  var a=document.createElement('a');a.download='MOVE-OFFLINE-364-'+getUser()+'-'+Date.now()+'.png';a.href=c.toDataURL('image/png');a.click();
  alert('Template Foto ke-download! Cek galeri kamu.');
}
// GPX LIVE - Rute sampai detik ini
function downloadGPX(){
  if(!path.length){alert('Belum ada rute. Pencet MULAI dulu, jalan 100 meter.');return}
  var gpx='<?xml version="1.0" encoding="UTF-8"?><gpx version="1.1" creator="MOVE OFFLINE 364"><trk><name>'+sport+' - '+getUser()+'</name><trkseg>';
  path.forEach(function(p){gpx+='<trkpt lat="'+p[0]+'" lon="'+p[1]+'"><ele>0</ele><time>'+new Date().toISOString()+'</time></trkpt>'});
  gpx+='</trkseg></trk></gpx>';
  var blob=new Blob([gpx],{type:'application/gpx+xml'});var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='MOVE-364-'+sport+'-'+Date.now()+'.gpx';a.click();
  alert('GPX Live ke-download! ('+path.length+' titik, '+totalJarak.toFixed(2)+' KM) Bisa dibuka di Strava / Google Earth.');
   }
cariLokasiSaya(false);
