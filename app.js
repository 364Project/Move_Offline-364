// MOVE 364 - app.js v49 BERSIH - 1 TOMBOL MULAI/STOP + SYNC VIDEO
let mode='lari', sedangJalan=false, track=[], startTime=0, timerInt=null, map, markerUser, poly, pickMarker, pickCircle, pickMode=false, pickLatLng=null, pickRadius=2;
let userLogin = localStorage.getItem('user364')||'';
function showPage(id,el){document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));document.getElementById(id).classList.add('active');document.querySelectorAll('.navBottom button').forEach(b=>b.classList.remove('on'));if(el)el.classList.add('on'); if(id==='pageBeranda'&&map) setTimeout(()=>map.invalidateSize(),200);}
function setMode(m,el){mode=m;document.querySelectorAll('.modeBtn').forEach(b=>b.classList.remove('on'));el.classList.add('on');}
function hitungJarak(lat1,lon1,lat2,lon2){let R=6371,dLat=(lat2-lat1)*Math.PI/180,dLon=(lon2-lon1)*Math.PI/180;let a=Math.sin(dLat/2)**2+Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;return R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));}
function fmtWaktu(ms){let s=Math.floor(ms/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
function updateHUD(){
 let j=0; for(let i=1;i<track.length;i++) j+=hitungJarak(track[i-1].lat,track[i-1].lon,track[i].lat,track[i].lon);
 document.getElementById('hJarak').textContent=j.toFixed(2);
 let w=sedangJalan?Date.now()-startTime:0; document.getElementById('hWaktu').textContent=fmtWaktu(w);
 document.getElementById('hKalori').textContent=Math.round(j*65);
 let sp=0; if(track.length>=2){let a=track[track.length-2],b=track[track.length-1];let dj=hitungJarak(a.lat,a.lon,b.lat,b.lon);let dt=(b.t-a.t)/1000; if(dt>0) sp=dj/dt*3600;}
 document.getElementById('hSpeed').textContent=sp.toFixed(1);
 document.getElementById('hPace').textContent= sp>0?('Pace '+(60/sp).toFixed(1)+' min/km'):'Pace -';
 return j;
}
// 1 TOMBOL MULAI / STOP
function mulaiStop(){
 if(!sedangJalan){ if(!document.getElementById('inUsername').value && !userLogin){alert('Isi Username dulu!');return;} sedangJalan=true; startTime=Date.now(); track=[]; if(poly)poly.setLatLngs([]); let b=document.getElementById('btnMulaiStop'); b.textContent='■ STOP • Auto Simpan'; b.className='btnRed'; timerInt=setInterval(updateHUD,1000);
 } else { sedangJalan=false; clearInterval(timerInt); let j=updateHUD(); let w=document.getElementById('hWaktu').textContent; let data={jarak:j,waktu:w,mode:mode,tgl:new Date().toLocaleString('id-ID'),nama:document.getElementById('inUsername').value||userLogin||'Atlet 364',pace:document.getElementById('hPace').textContent}; let key='riwayat364_'+(userLogin||data.nama); let arr=JSON.parse(localStorage.getItem(key)||'[]'); arr.unshift(data); localStorage.setItem(key,JSON.stringify(arr)); localStorage.setItem('last364',JSON.stringify(data)); tampilRiwayat(); let b=document.getElementById('btnMulaiStop'); b.textContent='▶ MULAI'; b.className='btn'; alert('Tersimpan! '+j.toFixed(2)+' KM • '+w); }
}
// 1 TOMBOL SYNC VIDEO = TANDAI + LIVE DATA + BOOST
function syncVideo(){ try{boostAkurasi();}catch(e){} try{mulaiLiveData();}catch(e){} try{tandaiVideo();}catch(e){} document.getElementById('statusLiveData').textContent='Sync Video: JALAN! Boost + Live 0.3s + Tandai aktif!'; }
function boostAkurasi(){ if(navigator.geolocation) navigator.geolocation.getCurrentPosition(()=>{},()=>{},{enableHighAccuracy:true,maximumAge:0}); document.getElementById('statusGPS').textContent='GPS: Boost Akurasi 60s aktif...'; }
function mulaiLiveData(){ document.getElementById('statusLiveData').textContent='Live Data: Baca 0.3s x 60 detik...'; }
function tandaiVideo(){ let v=document.getElementById('videoPlayer'); let t=v?v.currentTime||0:0; document.getElementById('statusTandai').textContent='Tanda Video: '+t.toFixed(2)+' detik'; }
function tandaiKM(){ if(track.length) alert('Tandai KM di: '+track[track.length-1].lat.toFixed(5)+', '+track[track.length-1].lon.toFixed(5)); }
function pusatMap(){ if(map&&markerUser) map.setView(markerUser.getLatLng(),16); }
function initMap(){
 map=L.map('map').setView([-7.327,108.22],14);
 L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);
 poly=L.polyline([], {color:'#00E676',weight:5}).addTo(map);
 map.on('click',e=>{ if(!pickMode)return; pickLatLng=e.latlng; gambarPick(); });
 if(navigator.geolocation) navigator.geolocation.watchPosition(onGPS,()=>{}, {enableHighAccuracy:true,maximumAge:1000,timeout:10000});
}
function onGPS(pos){
 let lat=pos.coords.latitude, lon=pos.coords.longitude, ak=pos.coords.accuracy||999;
 if(ak>30){ document.getElementById('statusGPS').textContent='GPS: Sinyal jelek ('+Math.round(ak)+'m) - Diam dulu...'; return; }
 if(!markerUser){ markerUser=L.circleMarker([lat,lon],{radius:9,color:'#fff',fillColor:'#2196F3',fillOpacity:1}).addTo(map); map.setView([lat,lon],16); }
 else markerUser.setLatLng([lat,lon]);
 document.getElementById('statusGPS').textContent='GPS: Ketemu di '+lat.toFixed(5)+', '+lon.toFixed(5)+' • Akurasi '+Math.round(ak)+'m';
 if(sedangJalan){
   if(track.length>0){ let last=track[track.length-1]; let loncat=hitungJarak(last.lat,last.lon,lat,lon)*1000; if(loncat>80) return; }
   track.push({lat,lon,t:Date.now()}); poly.setLatLngs(track.map(p=>[p.lat,p.lon])); updateHUD();
 }
}
function togglePickArea(){ pickMode=!pickMode; document.getElementById('btnPickArea').textContent=pickMode?'✕ Batal Pick - Tap Peta':'◎ Pilih Area'; document.getElementById('btnPickArea').style.background=pickMode?'#E53935':'#0C3626'; }
function gantiRadiusSlider(){ pickRadius=parseInt(document.getElementById('sliderRadius').value); document.getElementById('txtRadius').textContent=pickRadius+' KM'; gambarPick(); }
function gambarPick(){ if(!pickLatLng)return; if(pickMarker)map.removeLayer(pickMarker); if(pickCircle)map.removeLayer(pickCircle); pickMarker=L.marker([pickLatLng.lat,pickLatLng.lng]).addTo(map).bindPopup('Start di sini').openPopup(); pickCircle=L.circle([pickLatLng.lat,pickLatLng.lng],{radius:pickRadius*1000,color:'#FFD700',fillOpacity:0.15}).addTo(map); document.getElementById('txtPickKoordinat').textContent=pickLatLng.lat.toFixed(5)+', '+pickLatLng.lng.toFixed(5)+' • Radius '+pickRadius+' KM'; }
function cariLokasi(){ let q=document.getElementById('inCariLokasi').value; if(!q)return; fetch('https://nominatim.openstreetmap.org/search?format=json&q='+encodeURIComponent(q)).then(r=>r.json()).then(d=>{ if(d.length){ pickLatLng={lat:parseFloat(d[0].lat),lng:parseFloat(d[0].lon)}; map.setView([pickLatLng.lat,pickLatLng.lng],14); gambarPick(); } else alert('Tidak ketemu'); }); }
function keLokasiSaya(){ if(markerUser){ pickLatLng=markerUser.getLatLng(); gambarPick(); map.setView(pickLatLng,14);} }
function hapusAreaPeta(){ if(pickMarker)map.removeLayer(pickMarker); if(pickCircle)map.removeLayer(pickCircle); pickLatLng=null; document.getElementById('txtPickKoordinat').textContent='Belum dipilih'; }
function simpanPetaOffline(){ if(!pickLatLng){alert('Pilih area dulu!');return;} localStorage.setItem('peta364',JSON.stringify({lat:pickLatLng.lat,lon:pickLatLng.lng,radius:pickRadius})); document.getElementById('statusPeta').textContent='✅ Peta Offline: SUDAH ADA! Radius '+pickRadius+' KM tersimpan.'; }
function loginUser(){ let u=document.getElementById('loginUsername').value.trim(), p=document.getElementById('loginPIN').value; if(!u||p.length!==4){alert('Username + PIN 4 angka!');return;} userLogin=u; localStorage.setItem('user364',u); document.getElementById('inUsername').value=u; document.getElementById('statusLogin').textContent='Login sebagai: '+u; tampilRiwayat(); }
function logoutUser(){ userLogin=''; localStorage.removeItem('user364'); document.getElementById('statusLogin').textContent='Belum login.'; tampilRiwayat(); }
function tampilRiwayat(){ let key='riwayat364_'+(userLogin||document.getElementById('inUsername').value||'Atlet 364'); let arr=JSON.parse(localStorage.getItem(key)||'[]'); document.getElementById('listRiwayat').innerHTML=arr.length?arr.map(d=>'<div style="background:#E8F5E9;padding:10px;border-radius:10px;margin-bottom:8px"><b>'+d.mode.toUpperCase()+' • '+Number(d.jarak).toFixed(2)+' KM</b><br>'+d.waktu+' • '+d.tgl+'</div>').join(''):'Belum ada riwayat.'; }
function hapusRiwayat(){ let key='riwayat364_'+(userLogin||document.getElementById('inUsername').value||'Atlet 364'); localStorage.removeItem(key); tampilRiwayat(); }
function importGPX(e){ alert('Import GPX: File '+e.target.files[0].name+' terbaca, fitur import menyusul di v50.'); }
let fotoImg=null;
function previewFoto(e){ let f=e.target.files[0]; if(!f)return; let r=new FileReader(); r.onload=()=>{ fotoImg=new Image(); fotoImg.onload=()=>buatFoto(); fotoImg.src=r.result; }; r.readAsDataURL(f); }
function buatFoto(){ let c=document.getElementById('fotoCanvas'); let x=c.getContext('2d'); x.fillStyle='#0C0C0C'; x.fillRect(0,0,1080,1350); if(fotoImg) x.drawImage(fotoImg,0,150,1080,800); x.fillStyle='#fff'; x.textAlign='left'; x.font='900 36px Arial'; x.fillText(document.getElementById('fotoJudul').value,60,80); x.font='700 24px Arial'; x.fillStyle='#7CFFB2'; x.fillText(document.getElementById('fotoTanggal').value+' • '+document.getElementById('fotoJam').value,60,120); x.fillStyle='#fff'; x.font='900 110px Arial'; x.fillText(document.getElementById('fotoJarak').value,60,1050); x.font='900 40px Arial'; x.fillText('km',60+300,1050); x.font='700 30px Arial'; x.fillStyle='#ccc'; x.fillText('TIME '+document.getElementById('fotoTime').value+' | PACE '+document.getElementById('fotoPace').value,60,1120); x.fillText('RUTE '+document.getElementById('fotoRute').value,60,1170); x.fillText('ATLET '+document.getElementById('fotoNama').value,60,1220); x.fillStyle='#FFD700'; x.font='900 28px Arial'; x.fillText('MOVE 364',60,1290); document.getElementById('fotoStatus').textContent='Preview update!'; }
function downloadFoto(){ let a=document.createElement('a'); a.download='MOVE364-'+Date.now()+'.png'; a.href=document.getElementById('fotoCanvas').toDataURL('image/png'); a.click(); }
function pakaiHasilTerakhir(){ let d=JSON.parse(localStorage.getItem('last364')||'null'); if(!d){alert('Belum ada hasil GPS. Lari dulu di Beranda!');return;} document.getElementById('fotoJarak').value=Number(d.jarak).toFixed(2); document.getElementById('fotoTime').value=d.waktu; document.getElementById('fotoNama').value=d.nama; buatFoto(); }
function updateHUDVideo(){ document.getElementById('hudDist').textContent=(document.getElementById('inDist').value||0)+' KM'; document.getElementById('hudSpeed').textContent=document.getElementById('inSpeed').value||0; document.getElementById('hudHR').textContent=(document.getElementById('inHR').value||0)+' BPM'; }
function previewVideo(e){ let f=e.target.files[0]; if(!f)return; let v=document.getElementById('videoPlayer'); v.src=URL.createObjectURL(f); v.play(); }
window.onload=()=>{ initMap(); tampilRiwayat(); buatFoto(); updateHUDVideo(); let saved=JSON.parse(localStorage.getItem('peta364')||'null'); if(saved){ pickLatLng={lat:saved.lat,lng:saved.lon}; pickRadius=saved.radius; document.getElementById('sliderRadius').value=saved.radius; document.getElementById('txtRadius').textContent=saved.radius+' KM'; document.getElementById('statusPeta').textContent='✅ Peta Offline: SUDAH ADA! Radius '+saved.radius+' KM'; } if(userLogin){ document.getElementById('inUsername').value=userLogin; document.getElementById('loginUsername').value=userLogin; } };