// =====================================================
// MOVE 364 - app.js - OTAK APLIKASI DOANG
// DAFTAR ISI - Kalau mau revisi, cari MARK ini aja
// [1] BERANDA - MULAI, STOP, TANDAI VIDEO
// [2] RIWAYAT - Simpan, Hapus, Import GPX
// [3] STUDIO FOTO - Logo, Data, Putar Derajat
// [4] STUDIO VIDEO - Unggah Video, TANDAI VIDEO
// [5] SETTING AKURASI - DIKUNCI: Normal 0.5s, Boost 0.3s 60s
// CARA REVISI: Bilang aja "Ubah app.js [3] aja"
// =====================================================

// ===== [5] SETTING AKURASI - DIKUNCI, JANGAN DIUBAH =====
// [5] AKURASI - Normal 0.5 detik, Boost 0.3 detik selama 60 detik
const AKURASI = { NORMAL_MS: 500, BOOST_MS: 300, BOOST_DURASI_MS: 60000 };
let boostAktif = false, boostTimer = null;
function boostAkurasi(){boostAktif=true;if(boostTimer)clearTimeout(boostTimer);document.getElementById('statusGPS').innerText='⚡ BOOST AKURASI AKTIF 60 detik! (0.3s)';boostTimer=setTimeout(()=>{boostAktif=false;document.getElementById('statusGPS').innerText='GPS: Kembali ke Normal (0.5s)'},AKURASI.BOOST_DURASI_MS);}
// ===== [5] SETTING AKURASI - SELESAI =====

// ===== LOGIKA PETA & GPS =====
let map = L.map('map',{zoomControl:true}).setView([-6.945,107.63],15);
let tileLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap',crossOrigin:true}).addTo(map);
tileLayer.on('tileerror',()=>{document.getElementById('debugPeta').innerText='Debug: Gagal load peta!'});
tileLayer.on('load',()=>{document.getElementById('debugPeta').innerText='Debug: Peta berhasil dimuat ✅'});
let mode='lari',watchId=null,path=[],startTime=null,timerInt=null,totalJarak=0,lastPos=null;
let startIcon=L.icon({iconUrl:'assets/pin-start.png',iconSize:[38,38],iconAnchor:[19,36]});
let finishIcon=L.icon({iconUrl:'assets/pin-finish.png',iconSize:[38,38],iconAnchor:[19,36]});
let kmIcon=L.icon({iconUrl:'assets/pin-km.png',iconSize:[30,30],iconAnchor:[15,28]});
let poly=L.polyline([], {color:'#0C3626',weight:5}).addTo(map);
let startMarker=null, finishMarker=null;
let userMarker=null;
function updateTitikGPS(lat,lng){if(!userMarker){userMarker=L.circleMarker([lat,lng],{radius:11,color:'#fff',weight:3,fillColor:'#007AFF',fillOpacity:1}).addTo(map).bindPopup('KAMU DI SINI 📍');}else{userMarker.setLatLng([lat,lng]);}}
function showPage(id,btn){document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));document.getElementById(id).classList.add('active');document.querySelectorAll('.navBottom button').forEach(b=>b.classList.remove('on'));if(btn)btn.classList.add('on');setTimeout(()=>{map.invalidateSize();map.setView(map.getCenter(),map.getZoom())},300)}
function setMode(m,btn){mode=m;document.querySelectorAll('.modeBtn').forEach(b=>b.classList.remove('on'));btn.classList.add('on');document.getElementById('fotoMode').value=m.toUpperCase()}
function fmtWaktu(ms){let s=Math.floor(ms/1000);let m=Math.floor(s/60);let hh=Math.floor(m/60);return String(hh).padStart(2,'0')+':'+String(m%60).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function hitungJarak(a,b){let R=6371;let dLat=(b.lat-a.lat)*Math.PI/180;let dLng=(b.lng-a.lng)*Math.PI/180;let x=Math.sin(dLat/2)**2+Math.cos(a.lat*Math.PI/180)*Math.cos(b.lat*Math.PI/180)*Math.sin(dLng/2)**2;return 2*R*Math.asin(Math.sqrt(x))}
function updateHUD(){document.getElementById('hJarak').innerText=totalJarak.toFixed(2);let kalori=Math.round(totalJarak*(document.getElementById('inBerat').value||65)*1.036);document.getElementById('hKalori').innerText=kalori;if(startTime)document.getElementById('hWaktu').innerText=fmtWaktu(Date.now()-startTime)}

// ===== [1] BERANDA - MULAI, STOP, PETA =====
function mulai(){if(!navigator.geolocation){alert('GPS tidak didukung');return}if(watchId)return;path=[];totalJarak=0;lastPos=null;startTime=Date.now();poly.setLatLngs([]);document.getElementById('statusGPS').innerText='GPS: Merekam...';document.getElementById('btnMulai').innerText='● MEREKAM...';timerInt=setInterval(updateHUD,boostAktif?AKURASI.BOOST_MS:AKURASI.NORMAL_MS);watchId=navigator.geolocation.watchPosition(pos=>{let p={lat:pos.coords.latitude,lng:pos.coords.longitude};if(!lastPos){startMarker=L.marker([p.lat,p.lng],{icon:startIcon}).addTo(map).bindPopup('START');map.setView([p.lat,p.lng],16)}else{let d=hitungJarak(lastPos,p);if(d<0.05)totalJarak+=d}lastPos=p;path.push(p);poly.setLatLngs(path.map(x=>[x.lat,x.lng]));updateTitikGPS(p.lat,p.lng);let speed=(pos.coords.speed||0)*3.6;document.getElementById('hSpeed').innerText=speed.toFixed(1);document.getElementById('hPace').innerText=speed>0?'Pace '+(60/speed).toFixed(2)+' min/km':'Pace -';updateHUD()},err=>{document.getElementById('statusGPS').innerText='GPS Error: '+err.message},{enableHighAccuracy:true,maximumAge:boostAktif?AKURASI.BOOST_MS:AKURASI.NORMAL_MS,timeout:10000})}
function berhenti(){if(watchId)navigator.geolocation.clearWatch(watchId);watchId=null;clearInterval(timerInt);document.getElementById('statusGPS').innerText='GPS: Berhenti. Total '+totalJarak.toFixed(2)+' KM';document.getElementById('btnMulai').innerText='▶ MULAI';if(lastPos){if(finishMarker)map.removeLayer(finishMarker);finishMarker=L.marker([lastPos.lat,lastPos.lng],{icon:finishIcon}).addTo(map).bindPopup('FINISH')}let nama=document.getElementById('inNama').value||'Atlet 364';document.getElementById('hasilBox').innerHTML='<b>'+nama+' - '+mode.toUpperCase()+'</b><br>Jarak: '+totalJarak.toFixed(2)+' KM • Waktu: '+fmtWaktu(Date.now()-(startTime||Date.now()))+'<br><img src="assets/piala.png" style="width:40px"> <img src="assets/medali.png" style="width:40px"> <img src="assets/confetti.png" style="width:40px">';pakaiHasilTerakhir();}
function tandaiKM(){if(!lastPos){alert('Belum ada posisi GPS');return}L.marker([lastPos.lat,lastPos.lng],{icon:kmIcon}).addTo(map).bindPopup(totalJarak.toFixed(2)+' KM').openPopup()}
function pusatMap(){if(lastPos){map.setView([lastPos.lat,lastPos.lng],16);map.invalidateSize();updateTitikGPS(lastPos.lat,lastPos.lng)}else if(navigator.geolocation){navigator.geolocation.getCurrentPosition(p=>{let lat=p.coords.latitude,lng=p.coords.longitude;lastPos={lat:lat,lng:lng};map.setView([lat,lng],16);map.invalidateSize();updateTitikGPS(lat,lng);document.getElementById('statusGPS').innerText='GPS: Ketemu di '+lat.toFixed(5)+', '+lng.toFixed(5)},e=>{alert('GPS gagal: '+e.message)})}else{map.locate({setView:true,maxZoom:16})}}
async function downloadPeta(){let c=map.getCenter();document.getElementById('statusPeta').innerText='Mendownload peta...';try{let cache=await caches.open('peta-364-v40');let total=0;for(let zoom=12;zoom<=16;zoom++){let n=Math.pow(2,zoom);let xt=Math.floor((c.lng+180)/360*n);let yt=Math.floor((1-Math.log(Math.tan(c.lat*Math.PI/180)+1/Math.cos(c.lat*Math.PI/180))/Math.PI)/2*n);for(let dx=-2;dx<=2;dx++){for(let dy=-2;dy<=2;dy++){let url='https://tile.openstreetmap.org/'+zoom+'/'+(xt+dx)+'/'+(yt+dy)+'.png';try{await cache.add(url);total++;}catch(e){}}}document.getElementById('statusPeta').innerText='Mendownload... Zoom '+zoom+' beres, total '+total+' potong...';}localStorage.setItem('peta364','sudah');document.getElementById('statusPeta').innerText='✅ Peta Offline BERHASIL! '+total+' potong peta!';alert('Peta Offline Berhasil!');}catch(e){document.getElementById('statusPeta').innerText='Gagal: '+e.message;}}
async function hapusPeta(){await caches.delete('peta-364-v40');localStorage.removeItem('peta364');document.getElementById('statusPeta').innerText='Peta Offline dihapus.';alert('Peta Offline dihapus');}
if(localStorage.getItem('peta364')){document.getElementById('statusPeta').innerText='✅ Peta Offline: SUDAH ADA, siap dipakai tanpa internet
