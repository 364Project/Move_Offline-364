// MOVE 364 - app.js v51 ASSET - BERANDA + RIWAYAT AJA
let mode='lari', sedangJalan=false, track=[], startTime=0, timerInt=null, map, markerUser, poly, pickMarker, pickCircle, pickMode=false, pickLatLng=null, pickRadius=2;
let userLogin = localStorage.getItem('user364')||'';
function showPage(id,el){document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));document.getElementById(id).classList.add('active');document.querySelectorAll('.navBottom button').forEach(b=>b.classList.remove('on'));if(el)el.classList.add('on'); if(id==='pageBeranda'&&map) setTimeout(()=>map.invalidateSize(),200);}
function setMode(m,el){mode=m;document.querySelectorAll('.modeBtn').forEach(b=>b.classList.remove('on'));el.classList.add('on'); updateMarkerMode();}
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
function mulaiStop(){
 if(!sedangJalan){ if(!document.getElementById('inUsername').value && !userLogin){alert('Isi Username dulu!');return;} sedangJalan=true; startTime=Date.now(); track=[]; if(poly)poly.setLatLngs([]); let b=document.getElementById('btnMulaiStop'); b.textContent='■ STOP • Auto Simpan'; b.className='btnRed'; timerInt=setInterval(updateHUD,1000);
 } else { sedangJalan=false; clearInterval(timerInt); let j=updateHUD(); let w=document.getElementById('hWaktu').textContent; let data={jarak:j,waktu:w,mode:mode,tgl:new Date().toLocaleString('id-ID'),nama:document.getElementById('inUsername').value||userLogin||'Atlet 364',pace:document.getElementById('hPace').textContent}; let key='riwayat364_'+(userLogin||data.nama); let arr=JSON.parse(localStorage.getItem(key)||'[]'); arr.unshift(data); localStorage.setItem(key,JSON.stringify(arr)); localStorage.setItem('last364',JSON.stringify(data)); tampilRiwayat(); let b=document.getElementById('btnMulaiStop'); b.textContent='▶ MULAI'; b.className='btn'; alert('Tersimpan! '+j.toFixed(2)+' KM • '+w); }
}
function rekamVideo(){ localStorage.setItem('bukaKamera364','1'); location.href='studio.html'; }
function tandaiKM(){ if(track.length) alert('Tandai KM di: '+track[track.length-1].lat.toFixed(5)+', '+track[track.length-1].lon.toFixed(5)); }
function pusatMap(){ if(map&&markerUser) map.setView(markerUser.getLatLng(),16); }
function iconMode(){ let f = mode==='lari' ? 'assets/lari.png' : mode==='jalan' ? 'assets/jalan.png' : 'assets/sepeda.png'; return L.divIcon({className:'', html:`<img src="${f}" style="width:38px;height:38px;border-radius:50%;background:#fff;border:2px solid #0C3626;padding:2px">`, iconSize:[38,38], iconAnchor:[19,19]}); }
function updateMarkerMode(){ if(markerUser) markerUser.setIcon(iconMode()); }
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
 if(!markerUser){ markerUser=L.marker([lat,lon],{icon:iconMode()}).addTo(map); map.setView([lat,lon],16); }
 else markerUser.setLatLng([lat,lon]);
 document.getElementById('statusGPS').textContent='GPS: Ketemu di '+lat.toFixed(5)+', '+lon.toFixed(5)+' • Akurasi '+Math.round(ak)+'m';
 if(sedangJalan){
   if(track.length>0){ let last=track[track.length-1]; let loncat=hitungJarak(last.lat,last.lon,lat,lon)*1000; if(loncat>80) return; }
   track.push({lat,lon,t:Date.now()}); poly.setLatLngs(track.map(p=>[p.lat,p.lon])); updateHUD();
 }
}
function togglePickArea(){ pickMode=!pickMode; document.getElementById('btnPickArea').textContent=pickMode?'✕ Batal Pick - Tap Peta':'◎ Pilih Area'; document.getElementById('btnPickArea').style.background=pickMode?'#E53935':'#0C3626'; }
function gantiRadiusSlider(){ pickRadius=parseInt(document.getElementById('sliderRadius').value); document.getElementById('txtRadius').textContent=pickRadius+' KM'; gambarPick(); }
function gambarPick(){ if(!pickLatLng)return; if(pickMarker)map.removeLayer(pickMarker); if(pickCircle)map.removeLayer(pickCircle); pickMarker=L.marker([pickLatLng.lat,pickLatLng.lng],{icon:L.icon({iconUrl:'assets/pin-start.png',iconSize:[38,38],iconAnchor:[19,38]})}).addTo(map).bindPopup('Start di sini').openPopup(); pickCircle=L.circle([pickLatLng.lat,pickLatLng.lng],{radius:pickRadius*1000,color:'#FFD700',fillOpacity:0.15}).addTo(map); document.getElementById('txtPickKoordinat').textContent=pickLatLng.lat.toFixed(5)+', '+pickLatLng.lng.toFixed(5)+' • Radius '+pickRadius+' KM'; }
function cariLokasi(){ let q=document.getElementById('inCariLokasi').value; if(!q)return; fetch('https://nominatim.openstreetmap.org/search?format=json&q='+encodeURIComponent(q)).then(r=>r.json()).then(d=>{ if(d.length){ pickLatLng={lat:parseFloat(d[0].lat),lng:parseFloat(d[0].lon)}; map.setView([pickLatLng.lat,pickLatLng.lng],14); gambarPick(); } else alert('Tidak ketemu'); }); }
function keLokasiSaya(){ if(markerUser){ pickLatLng=markerUser.getLatLng(); gambarPick(); map.setView(pickLatLng,14);} }
function hapusAreaPeta(){ if(pickMarker)map.removeLayer(pickMarker); if(pickCircle)map.removeLayer(pickCircle); pickLatLng=null; document.getElementById('txtPickKoordinat').textContent='Belum dipilih'; }
function simpanPetaOffline(){ if(!pickLatLng){alert('Pilih area dulu!');return;} localStorage.setItem('peta364',JSON.stringify({lat:pickLatLng.lat,lon:pickLatLng.lng,radius:pickRadius})); document.getElementById('statusPeta').textContent='✅ Peta Offline: SUDAH ADA! Radius '+pickRadius+' KM tersimpan.'; }
function loginUser(){ let u=document.getElementById('loginUsername').value.trim(), p=document.getElementById('loginPIN').value; if(!u||p.length!==4){alert('Username + PIN 4 angka!');return;} userLogin=u; localStorage.setItem('user364',u); document.getElementById('inUsername').value=u; document.getElementById('statusLogin').textContent='Login sebagai: '+u; tampilRiwayat(); }
function logoutUser(){ userLogin=''; localStorage.removeItem('user364'); document.getElementById('statusLogin').textContent='Belum login.'; tampilRiwayat(); }
function tampilRiwayat(){ let key='riwayat364_'+(userLogin||document.getElementById('inUsername').value||'Atlet 364'); let arr=JSON.parse(localStorage.getItem(key)||'[]'); document.getElementById('listRiwayat').innerHTML=arr.length?arr.map(d=>'<div style="background:#E8F5E9;padding:10px;border-radius:10px;margin-bottom:8px"><b>'+d.mode.toUpperCase()+' • '+Number(d.jarak).toFixed(2)+' KM</b><br>'+d.waktu+' • '+d.tgl+'</div>').join(''):'Belum ada riwayat.'; }
function hapusRiwayat(){ let key='riwayat364_'+(userLogin||document.getElementById('inUsername').value||'Atlet 364'); localStorage.removeItem(key); tampilRiwayat(); }
function importGPX(e){ alert('Import GPX: File '+e.target.files[0].name+' terbaca, fitur import menyusul di v52.'); }
window.onload=()=>{ initMap(); tampilRiwayat(); let saved=JSON.parse(localStorage.getItem('peta364')||'null'); if(saved){ pickLatLng={lat:saved.lat,lng:saved.lon}; pickRadius=saved.radius; document.getElementById('sliderRadius').value=saved.radius; document.getElementById('txtRadius').textContent=saved.radius+' KM'; document.getElementById('statusPeta').textContent='✅ Peta Offline: SUDAH ADA! Radius '+saved.radius+' KM'; } if(userLogin){ document.getElementById('inUsername').value=userLogin; document.getElementById('loginUsername').value=userLogin; } };