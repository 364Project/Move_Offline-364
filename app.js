// MOVE 364 - app.js FINAL v45 PISAH + TEMPLATE
// [1] BERANDA, [2] RIWAYAT, [3] FOTO TEMPLATE RAPI, [4] VIDEO TEMPLATE, [5] AKURASI
// Cara pakai: Paste ini aja ke app.js, JANGAN campur sama app.js AWAL lagi!

// ===== [5] AKURASI =====
const AKURASI = { NORMAL_MS: 500, BOOST_MS: 300, BOOST_DURASI_MS: 60000 };
let boostAktif = false;
let boostTimer = null;
function boostAkurasi() {
  boostAktif = true;
  if (boostTimer) clearTimeout(boostTimer);
  document.getElementById('statusGPS').innerText = '⚡ BOOST AKTIF 60 detik!';
  boostTimer = setTimeout(function() {
    boostAktif = false;
    document.getElementById('statusGPS').innerText = 'GPS: Kembali Normal (0.5s)';
  }, AKURASI.BOOST_DURASI_MS);
}
// ===== USERNAME UNIK + LOGIN - BARU V36 =====
let currentUser = localStorage.getItem('move364_user') || '';
let radiusDownload = 2000;
let radiusCircle = null;
let liveDataAktif = false;
let liveDataTimer = null;
let liveDataDetik = 0;
let liveDataList = [];

function cekUsername() {
  let u = document.getElementById('inUsername').value.trim().toLowerCase();
  if (!u) { document.getElementById('statusUsername').innerText = 'Isi Username dulu.'; document.getElementById('lastDataBox').style.display = 'none'; return; }
  let all = JSON.parse(localStorage.getItem('gerak364') || '[]');
  let punya = all.filter(function(x){ return (x.username||'').toLowerCase() === u; });
  if (punya.length) {
    document.getElementById('statusUsername').innerText = '⚠️ Username sudah dipakai! Data terakhir-nya muncul di bawah.';
    let last = punya[0];
    document.getElementById('lastDataBox').style.display = 'block';
    document.getElementById('lastDataBox').innerHTML = '<b>Terakhir: ' + last.jarak + ' KM • ' + last.mode.toUpperCase() + ' • ' + last.tgl + '</b><br>Klik untuk pakai Username ini: <button onclick="pakaiUsernameTerakhir()">Pakai ' + last.username + '</button>';
  } else {
    document.getElementById('statusUsername').innerText = '✅ Username baru, boleh dipakai!';
    document.getElementById('lastDataBox').style.display = 'none';
  }
}
function pakaiUsernameTerakhir() {
  let u = document.getElementById('inUsername').value.trim();
  currentUser = u;
  localStorage.setItem('move364_user', u);
  document.getElementById('loginUsername').value = u;
  tampilRiwayat();
  alert('Username ' + u + ' dipakai! Riwayat-nya langsung ke-load!');
}
function loginUser() {
  let u = document.getElementById('loginUsername').value.trim();
  let pin = document.getElementById('loginPIN').value.trim();
  if (!u || pin.length < 4) { alert('Isi Username + PIN 4 angka!'); return; }
  let users = JSON.parse(localStorage.getItem('move364_users') || '{}');
  if (!users[u]) {
    users[u] = pin;
    localStorage.setItem('move364_users', JSON.stringify(users));
    currentUser = u; localStorage.setItem('move364_user', u);
    document.getElementById('inUsername').value = u;
    document.getElementById('statusLogin').innerText = '✅ Daftar baru berhasil! Selamat datang, ' + u;
  } else {
    if (users[u] !== pin) { alert('PIN salah!'); return; }
    currentUser = u; localStorage.setItem('move364_user', u);
    document.getElementById('inUsername').value = u;
    document.getElementById('statusLogin').innerText = '✅ Login berhasil! Halo, ' + u;
  }
  tampilRiwayat();
}
function logoutUser() {
  currentUser = ''; localStorage.removeItem('move364_user');
  document.getElementById('statusLogin').innerText = 'Sudah keluar. Login lagi untuk liat riwayat.';
  document.getElementById('listRiwayat').innerHTML = 'Belum login.';
}
// ===== RADIUS + LIVE DATA =====
function setRadius(m, el) {
  radiusDownload = m;
  document.querySelectorAll('#pageBeranda .chip').forEach(function(c){ if(c.innerText.includes('m') || c.innerText.includes('KM')) c.classList.remove('on'); });
  if (el) el.classList.add('on');
  document.getElementById('statusRadius').innerText = 'Radius: ' + (m >= 1000 ? (m/1000) + ' KM' : m + 'm') + ' • Lingkaran hijau di peta = area yang akan di-download.';
  gambarRadius();
}
function gambarRadius() {
}
// ===== MODE KEMARIN - PICK AREA + SLIDER 10KM =====
let pickAktif = false;
let pickLokasi = null; // {lat, lng}
let pickMarker = null;
let pickCircle = null;

function togglePickArea() {
  pickAktif = !pickAktif;
  let btn = document.getElementById('btnPickArea');
  if (pickAktif) {
    btn.innerText = '✓ Tap Peta!';
    btn.style.background = '#00C853';
    document.getElementById('statusPick').innerHTML = '📍 <b>PICK AKTIF</b> - Tap peta di mana aja untuk pilih tempat start!';
    map.getContainer().style.cursor = 'crosshair';
  } else {
    btn.innerText = '◎ Pilih Area';
    btn.style.background = '';
    map.getContainer().style.cursor = '';
  }
}
function gantiRadiusSlider() {
  let v = parseInt(document.getElementById('sliderRadius').value);
  radiusDownload = v * 1000;
  document.getElementById('txtRadius').innerText = v + ' KM';
  document.getElementById('statusRadius').innerText = 'Radius: ' + v + ' KM';
  gambarPickArea();
}
function gambarPickArea() {
  let center = pickLokasi ? [pickLokasi.lat, pickLokasi.lng] : (lastPos ? [lastPos.lat, lastPos.lng] : map.getCenter());
  if (pickMarker) map.removeLayer(pickMarker);
  if (pickCircle) map.removeLayer(pickCircle);
  if (!pickLokasi && !lastPos) return;
  pickMarker = L.marker(center).addTo(map);
  pickMarker.bindPopup('<b>Area</b><br>Radius: ' + (radiusDownload/1000) + ' KM').openPopup();
  pickCircle = L.circle(center, {radius: radiusDownload, color: '#00E676', fillColor: '#00E676', fillOpacity: 0.15, weight: 2});
  pickCircle.addTo(map);
  document.getElementById('txtPickKoordinat').innerText = center[0].toFixed(3) + ', ' + center[1].toFixed(3) + ' • ' + (radiusDownload/1000) + ' KM';
}
function keLokasiSaya() {
  if (!navigator.geolocation) { alert('GPS tidak didukung'); return; }
  navigator.geolocation.getCurrentPosition(function(p){
    pickLokasi = {lat: p.coords.latitude, lng: p.coords.longitude};
    map.setView([pickLokasi.lat, pickLokasi.lng], 13);
    gambarPickArea();
    document.getElementById('statusPick').innerText = '📍 Lokasi Saya dipakai sebagai tempat start!';
  }, function(e){ alert('GPS gagal: ' + e.message); });
}
function hapusAreaPeta() {
  pickLokasi = null;
  if (pickMarker) map.removeLayer(pickMarker);
  if (pickCircle) map.removeLayer(pickCircle);
  pickMarker = null; pickCircle = null;
  pickAktif = false;
  document.getElementById('btnPickArea').innerText = '◎ Pilih Area';
  document.getElementById('txtPickKoordinat').innerText = 'Belum dipilih';
  document.getElementById('statusPeta').innerText = 'Peta Offline: Dihapus.';
  localStorage.removeItem('peta364_area');
  alert('Area dihapus!');
}
async function cariLokasi() {
  let q = document.getElementById('inCariLokasi').value.trim();
  if (!q) { alert('Ketik nama tempat dulu, ex: Alun-alun Tasik'); return; }
  document.getElementById('statusPick').innerText = '🔍 Mencari ' + q + '...';
  try {
    let res = await fetch('https://nominatim.openstreetmap.org/search?format=json&q=' + encodeURIComponent(q));
    let data = await res.json();
    if (!data.length) { alert('Tidak ketemu: ' + q); return; }
    pickLokasi = {lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon)};
    map.setView([pickLokasi.lat, pickLokasi.lng], 13);
    gambarPickArea();
    document.getElementById('statusPick').innerText = '✅ Ketemu: ' + data[0].display_name;
  } catch(e) { alert('Gagal cari lokasi, cek internet dulu! ' + e.message); }
}
async function simpanPetaOffline() {
  if (!pickLokasi && !lastPos) { alert('Pencet Lokasi Saya dulu / Tap peta untuk pilih area!'); return; }
  let c = pickLokasi || {lat: lastPos.lat, lng: lastPos.lng};
  document.getElementById('statusPeta').innerText = 'Mendownload peta... Jangan tutup aplikasi!';
  document.getElementById('statusPetaDetail').innerText = 'Area: ' + c.lat.toFixed(4) + ', ' + c.lng.toFixed(4) + ' • Radius: ' + (radiusDownload/1000) + ' KM • Sedang download...';
  try {
    let cache = await caches.open('peta-364-v40');
    let total = 0;
    // Download zoom 12-15 aja biar cepat, radius 10KM tetap ke-cover
    for (let zoom = 12; zoom <= 15; zoom++) {
      let n = Math.pow(2, zoom);
      let xt = Math.floor((c.lng + 180) / 360 * n);
      let yt = Math.floor((1 - Math.log(Math.tan(c.lat * Math.PI / 180) + 1 / Math.cos(c.lat * Math.PI / 180)) / Math.PI) / 2 * n);
      // Jumlah tile sesuai radius: 10KM butuh area lebih lebar
      let jangkauan = radiusDownload >= 5000 ? 4 : (radiusDownload >= 2000 ? 3 : 2);
      for (let dx = -jangkauan; dx <= jangkauan; dx++) {
        for (let dy = -jangkauan; dy <= jangkauan; dy++) {
          try { await cache.add('https://tile.openstreetmap.org/' + zoom + '/' + (xt + dx) + '/' + (yt + dy) + '.png'); total++; } catch(e) {}
        }
      }
      document.getElementById('statusPetaDetail').innerText = 'Download... Zoom ' + zoom + ' beres, total ' + total + ' potong';
    }
    localStorage.setItem('peta364', 'sudah');
    localStorage.setItem('peta364_area', JSON.stringify({lat: c.lat, lng: c.lng, radius: radiusDownload, nama: document.getElementById('inCariLokasi').value || 'Area Pilihan'}));
    document.getElementById('statusPeta').innerText = '✅ Peta Offline TERSIMPAN! ' + total + ' potong • Radius ' + (radiusDownload/1000) + ' KM';
    document.getElementById('statusPetaDetail').innerText = 'Besok bisa START di ' + c.lat.toFixed(4) + ', ' + c.lng.toFixed(4) + ' tanpa internet!';
    alert('Peta Offline Berhasil Disimpan! Besok bisa start di sini tanpa internet!');
  } catch(e) { document.getElementById('statusPeta').innerText = 'Gagal: ' + e.message; }
}
// Tap peta untuk pick area - pasang 1x aja
map.on('click', function(e){
  if (!pickAktif) return;
  pickLokasi = {lat: e.latlng.lat, lng: e.latlng.lng};
  map.setView([pickLokasi.lat, pickLokasi.lng], 13);
  gambarPickArea();
  document.getElementById('statusPick').innerHTML = '✅ Area dipilih: ' + pickLokasi.lat.toFixed(3) + ', ' + pickLokasi.lng.toFixed(3) + ' • Radius ' + (radiusDownload/1000) + ' KM';
  // Otomatis matiin pick biar bisa geser peta lagi
  pickAktif = false;
  document.getElementById('btnPickArea').innerText = '◎ Pilih Area';
  document.getElementById('btnPickArea').style.background = '';
  map.getContainer().style.cursor = '';
});
  let center = lastPos ? [lastPos.lat, lastPos.lng] : map.getCenter();
  if (radiusCircle) map.removeLayer(radiusCircle);
  radiusCircle = L.circle(center, {radius: radiusDownload, color: '#00E676', fillColor: '#00E676', fillOpacity: 0.15, weight: 2});
  radiusCircle.addTo(map);
}
function mulaiLiveData() {
  if (liveDataAktif) { alert('Live Data sudah jalan!'); return; }
  if (!navigator.geolocation) { alert('GPS tidak didukung'); return; }
  liveDataAktif = true; liveDataDetik = 0; liveDataList = [];
  document.getElementById('statusLiveData').innerText = '⚡ LIVE DATA JALAN! 60... Sisa 60 detik, baca tiap 0.3 detik!';
  let id = navigator.geolocation.watchPosition(function(pos){
    liveDataList.push({t: (liveDataDetik/10).toFixed(1), lat: pos.coords.latitude, lng: pos.coords.longitude, speed: (pos.coords.speed||0)*3.6, alt: pos.coords.altitude||0, waktu: new Date().toISOString()});
  }, function(){}, {enableHighAccuracy: true, maximumAge: 0, timeout: 5000});
  liveDataTimer = setInterval(function(){
    liveDataDetik++;
    let sisa = 60 - Math.floor(liveDataDetik/10);
    if (sisa <= 0) {
      clearInterval(liveDataTimer); navigator.geolocation.clearWatch(id);
      liveDataAktif = false;
      document.getElementById('statusLiveData').innerText = '✅ LIVE DATA SELESAI! Total ' + liveDataList.length + ' data (0.3s x 60s). Sudah tersimpan, siap sinkron video!';
      localStorage.setItem('liveData364', JSON.stringify(liveDataList));
      alert('LIVE DATA selesai! ' + liveDataList.length + ' data tersimpan, siap sinkron video!');
      return;
    }
    document.getElementById('statusLiveData').innerText = '⚡ LIVE DATA JALAN! Sisa ' + sisa + ' detik • Data: ' + liveDataList.length + ' • Baca tiap 0.3 detik';
  }, 300);
}
function simpanRiwayatManual() { showPage('pageRiwayat', document.querySelectorAll('.navBottom button')[1]); }
// ===== PETA =====
let map = L.map('map', {zoomControl: true});
map.setView([-6.945, 107.63], 15);
let tileLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom: 19, attribution: '© OpenStreetMap'});
tileLayer.addTo(map);
tileLayer.on('tileerror', function() { document.getElementById('debugPeta').innerText = 'Debug: Gagal load peta!'; });
tileLayer.on('load', function() { document.getElementById('debugPeta').innerText = 'Debug: Peta berhasil ✅'; });

let mode = 'lari';
let watchId = null;
let path = [];
let startTime = null;
let timerInt = null;
let totalJarak = 0;
let lastPos = null;
let startIcon = L.icon({iconUrl: 'assets/pin-start.png', iconSize: [38, 38], iconAnchor: [19, 36]});
let finishIcon = L.icon({iconUrl: 'assets/pin-finish.png', iconSize: [38, 38], iconAnchor: [19, 36]});
let kmIcon = L.icon({iconUrl: 'assets/pin-km.png', iconSize: [30, 30], iconAnchor: [15, 28]});
let poly = L.polyline([], {color: '#0C3626', weight: 5});
poly.addTo(map);
let startMarker = null;
let finishMarker = null;
let userMarker = null;

function updateTitikGPS(lat, lng) {
  if (!userMarker) {
    userMarker = L.circleMarker([lat, lng], {radius: 11, color: '#fff', weight: 3, fillColor: '#007AFF', fillOpacity: 1});
    userMarker.addTo(map);
    userMarker.bindPopup('KAMU DI SINI 📍');
  } else { userMarker.setLatLng([lat, lng]); }
}
function showPage(id, btn) {
  document.querySelectorAll('.page').forEach(function(p) { p.classList.remove('active'); });
  document.getElementById(id).classList.add('active');
  document.querySelectorAll('.navBottom button').forEach(function(b) { b.classList.remove('on'); });
  if (btn) btn.classList.add('on');
  setTimeout(function() { map.invalidateSize(); }, 300);
}
function setMode(m, btn) {
  mode = m;
  document.querySelectorAll('.modeBtn').forEach(function(b) { b.classList.remove('on'); });
  btn.classList.add('on');
  document.getElementById('fotoMode').value = m.toUpperCase();
  updateOverlayVideo();
}
function fmtWaktu(ms) {
  let s = Math.floor(ms / 1000);
  let m = Math.floor(s / 60);
  let hh = Math.floor(m / 60);
  return String(hh).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}
function hitungJarak(a, b) {
  let R = 6371;
  let dLat = (b.lat - a.lat) * Math.PI / 180;
  let dLng = (b.lng - a.lng) * Math.PI / 180;
  let x = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.asin(Math.sqrt(x));
}
function updateHUD() {
  document.getElementById('hJarak').innerText = totalJarak.toFixed(2);
  let berat = document.getElementById('inBerat').value || 65;
  document.getElementById('hKalori').innerText = Math.round(totalJarak * berat * 1.036);
  if (startTime) document.getElementById('hWaktu').innerText = fmtWaktu(Date.now() - startTime);
}

// ===== [1] BERANDA =====
function mulai() {
  if (!navigator.geolocation) { alert('GPS tidak didukung'); return; }
  if (watchId) return;
  path = []; totalJarak = 0; lastPos = null; startTime = Date.now();
  poly.setLatLngs([]);
  document.getElementById('statusGPS').innerText = 'GPS: Merekam...';
  document.getElementById('btnMulai').innerText = '● MEREKAM...';
  let interval = boostAktif ? AKURASI.BOOST_MS : AKURASI.NORMAL_MS;
  timerInt = setInterval(updateHUD, interval);
  watchId = navigator.geolocation.watchPosition(function(pos) {
    let p = {lat: pos.coords.latitude, lng: pos.coords.longitude};
    if (!lastPos) {
      startMarker = L.marker([p.lat, p.lng], {icon: startIcon});
      startMarker.addTo(map); startMarker.bindPopup('START');
      map.setView([p.lat, p.lng], 16);
    } else {
      let d = hitungJarak(lastPos, p);
      if (d < 0.05) totalJarak += d;
    }
    lastPos = p; path.push(p);
    poly.setLatLngs(path.map(function(x) { return [x.lat, x.lng]; }));
    updateTitikGPS(p.lat, p.lng);
    let speed = (pos.coords.speed || 0) * 3.6;
    document.getElementById('hSpeed').innerText = speed.toFixed(1);
    document.getElementById('hPace').innerText = speed > 0 ? 'Pace ' + (60 / speed).toFixed(2) + ' min/km' : 'Pace -';
    updateHUD(); updateOverlayVideo();
  }, function(err) { document.getElementById('statusGPS').innerText = 'GPS Error: ' + err.message; }, {enableHighAccuracy: true, maximumAge: 1000, timeout: 10000});
}
function berhenti() {
  if (watchId) navigator.geolocation.clearWatch(watchId);
  watchId = null; clearInterval(timerInt);
  document.getElementById('statusGPS').innerText = 'GPS: Berhenti. Total ' + totalJarak.toFixed(2) + ' KM';
  document.getElementById('btnMulai').innerText = '▶ MULAI';
  if (lastPos) {
    if (finishMarker) map.removeLayer(finishMarker);
    finishMarker = L.marker([lastPos.lat, lastPos.lng], {icon: finishIcon});
    finishMarker.addTo(map); finishMarker.bindPopup('FINISH');
  }
    // AUTO SIMPAN - BARU! STOP langsung masuk Riwayat
  let usernameAuto = document.getElementById('inUsername').value.trim() || currentUser || 'user364';
  let listAuto = JSON.parse(localStorage.getItem('gerak364') || '[]');
  listAuto.unshift({tgl: new Date().toLocaleString('id-ID'), mode: mode, jarak: totalJarak.toFixed(2), username: usernameAuto, nama: usernameAuto});
  localStorage.setItem('gerak364', JSON.stringify(listAuto));
  currentUser = usernameAuto;
  localStorage.setItem('move364_user', usernameAuto);
  tampilRiwayat();
  alert('✅ STOP! Otomatis Tersimpan! ' + totalJarak.toFixed(2) + ' KM • ' + mode.toUpperCase() + ' • ' + usernameAuto);
}
function tandaiKM() {
  if (!lastPos) { alert('Belum ada posisi GPS'); return; }
  let m = L.marker([lastPos.lat, lastPos.lng], {icon: kmIcon});
  m.addTo(map); m.bindPopup(totalJarak.toFixed(2) + ' KM').openPopup();
}
function pusatMap() {
  if (lastPos) { map.setView([lastPos.lat, lastPos.lng], 16); map.invalidateSize(); updateTitikGPS(lastPos.lat, lastPos.lng); return; }
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(function(p) {
      lastPos = {lat: p.coords.latitude, lng: p.coords.longitude};
      map.setView([lastPos.lat, lastPos.lng], 16); map.invalidateSize(); updateTitikGPS(lastPos.lat, lastPos.lng);
      document.getElementById('statusGPS').innerText = 'GPS: Ketemu di ' + lastPos.lat.toFixed(5) + ', ' + lastPos.lng.toFixed(5);
    }, function(e) { alert('GPS gagal: ' + e.message); });
  }
}
async function downloadPeta() {
    let c = lastPos ? {lat: lastPos.lat, lng: lastPos.lng} : map.getCenter();
  gambarRadius();
  document.getElementById('statusPeta').innerText = 'Mendownload peta...';
  try {
    let cache = await caches.open('peta-364-v40');
    let total = 0;
    for (let zoom = 12; zoom <= 16; zoom++) {
      let n = Math.pow(2, zoom);
      let xt = Math.floor((c.lng + 180) / 360 * n);
      let yt = Math.floor((1 - Math.log(Math.tan(c.lat * Math.PI / 180) + 1 / Math.cos(c.lat * Math.PI / 180)) / Math.PI) / 2 * n);
      for (let dx = -2; dx <= 2; dx++) { for (let dy = -2; dy <= 2; dy++) {
        try { await cache.add('https://tile.openstreetmap.org/' + zoom + '/' + (xt + dx) + '/' + (yt + dy) + '.png'); total++; } catch (e) {}
      }}
      document.getElementById('statusPeta').innerText = 'Mendownload... Zoom ' + zoom + ' beres, total ' + total;
    }
    localStorage.setItem('peta364', 'sudah');
    document.getElementById('statusPeta').innerText = '✅ Peta Offline BERHASIL! ' + total + ' potong!';
    alert('Peta Offline Berhasil!');
  } catch (e) { document.getElementById('statusPeta').innerText = 'Gagal: ' + e.message; }
}
async function hapusPeta() { await caches.delete('peta-364-v40'); localStorage.removeItem('peta364'); document.getElementById('statusPeta').innerText = 'Peta Offline dihapus.'; alert('Peta Offline dihapus'); }
if (localStorage.getItem('peta364')) document.getElementById('statusPeta').innerText = '✅ Peta Offline: SUDAH ADA!';

// ===== [2] RIWAYAT =====
function tampilRiwayat() {
  let list = JSON.parse(localStorage.getItem('gerak364') || '[]');
  let u = currentUser || document.getElementById('inUsername').value.trim();
  if (u) list = list.filter(function(x){ return (x.username||x.nama||'').toLowerCase() === u.toLowerCase(); });
  if (!list.length) { document.getElementById('listRiwayat').innerHTML = 'Belum ada riwayat untuk ' + (u||'Username ini') + '.'; return; }
  let html = '';
  list.forEach(function(x) { html += '<div style="background:#f5f5f5;padding:10px;border-radius:10px;margin-bottom:8px"><b>' + x.mode.toUpperCase() + ' • ' + x.jarak + ' KM</b><br>' + (x.username||x.nama) + ' • ' + x.tgl + '</div>'; });
  document.getElementById('listRiwayat').innerHTML = html;
}
function hapusRiwayat() { if (confirm('Hapus semua riwayat?')) { localStorage.removeItem('gerak364'); tampilRiwayat(); } }
function downloadData() {
  let data = {app: 'MOVE 364 v45 FINAL', mode: mode, jarak: totalJarak, path: path, waktu: new Date().toISOString()};
  let b = new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'});
  let a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'gerak-364.json'; a.click();
}
function importGPX(e) {
  let f = e.target.files[0]; if (!f) return;
  let r = new FileReader();
  r.onload = function() {
    try {
      let pts = [];
      let matches = [...r.result.matchAll(/lat="([^"]+)" lon="([^"]+)"/g)];
      matches.forEach(function(m) { pts.push({lat: parseFloat(m[1]), lng: parseFloat(m[2])}); });
      if (!pts.length) throw new Error('Tidak ada titik');
      let d = 0; for (let i = 1; i < pts.length; i++) d += hitungJarak(pts[i-1], pts[i]);
      poly.setLatLngs(pts.map(function(p) { return [p.lat, p.lng]; })); map.fitBounds(poly.getBounds());
      alert('GPX berhasil! Jarak: ' + d.toFixed(2) + ' KM');
    } catch (err) { alert('Gagal import GPX: ' + err.message); }
  };
  r.readAsText(f);
}

// ===== [3] FOTO - SEMUA BISA DI-INPUT - 2 TEMPLATE =====
let fotoImg = null;
let fotoPutar = 0;
let templateFoto = 'minimal';
let overlay = {logo: true, piala: true, teks: true, rute: true, confetti: false};
function setTemplateFoto(t, el) {
  templateFoto = t;
  document.querySelectorAll('#pageFoto .chip').forEach(function(c){ if(c.innerText.includes('Template')) c.classList.remove('on'); });
  if (el) el.classList.add('on');
  buatFoto();
}
function toggleOverlay(k, el) { overlay[k] = !overlay[k]; el.classList.toggle('on'); buatFoto(); }
function putarFoto(d) { fotoPutar = d; buatFoto(); }
function previewFoto(e) {
  let f = e.target.files[0]; if (!f) return;
  let r = new FileReader();
  r.onload = function(ev) { fotoImg = new Image(); fotoImg.onload = function() { buatFoto(); }; fotoImg.src = ev.target.result; };
  r.readAsDataURL(f);
}
function pakaiHasilTerakhir() {
  let nama = document.getElementById('inNama').value || 'Atlet 364';
  document.getElementById('fotoNama').value = nama;
  document.getElementById('fotoJarak').value = totalJarak.toFixed(2);
  document.getElementById('fotoTime').value = document.getElementById('hWaktu').innerText;
  document.getElementById('fotoPace').value = document.getElementById('hPace').innerText.replace('Pace ','');
  document.getElementById('inDist').value = totalJarak.toFixed(2);
  document.getElementById('inSpeed').value = document.getElementById('hSpeed').innerText;
  buatFoto(); updateHUDVideo();
  alert('Data GPS dimasukkan ke Foto + Video! Masih bisa diubah manual!');
}
function buatFoto() {
  let c = document.getElementById('fotoCanvas'); if (!c) return;
  let ctx = c.getContext('2d');
  let judul = document.getElementById('fotoJudul').value || 'RUN • MORNING RUN';
  let tanggal = document.getElementById('fotoTanggal').value || '12 APR 2025';
  let nama = document.getElementById('fotoNama').value || 'Atlet 364';
  let rute = document.getElementById('fotoRute').value || 'RIVERSIDE LOOP';
  let jarak = document.getElementById('fotoJarak').value || '10.24';
  let satuan = document.getElementById('fotoSatuan').value || 'km';
  let time = document.getElementById('fotoTime').value || '48:37';
  let pace = document.getElementById('fotoPace').value || "4'44";
  let jam = document.getElementById('fotoJam').value || '06:12 AM';
  let suhu = document.getElementById('fotoSuhu').value || '12.4°C';
  ctx.save();
  ctx.translate(540, 675); ctx.rotate(fotoPutar * Math.PI / 180); ctx.translate(-540, -675);
  if (templateFoto === 'foto' && fotoImg) {
    let scale = Math.max(1080 / fotoImg.width, 1350 / fotoImg.height);
    let w = fotoImg.width * scale; let h = fotoImg.height * scale;
    ctx.drawImage(fotoImg, (1080 - w) / 2, (1350 - h) / 2, w, h);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, 0, 1080, 1350);
    if (overlay.rute) {
      ctx.strokeStyle = '#FF6B00'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(750, 400); ctx.quadraticCurveTo(850, 550, 780, 700); ctx.quadraticCurveTo(700, 850, 850, 950); ctx.stroke();
      ctx.fillStyle = '#FF6B00'; ctx.beginPath(); ctx.arc(750, 400, 16, 0, 2*Math.PI); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(850, 950, 16, 0, 2*Math.PI); ctx.fill();
    }
  } else {
    ctx.fillStyle = '#0A0A0A'; ctx.fillRect(0, 0, 1080, 1350);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 32px Arial'; ctx.textAlign = 'left'; ctx.fillText(judul, 60, 80);
    ctx.textAlign = 'right'; ctx.fillText(tanggal, 1020, 80);
    ctx.fillStyle = '#FF6B00'; ctx.font = 'bold 180px Arial'; ctx.textAlign = 'left'; ctx.fillText(jarak, 60, 320);
    ctx.fillStyle = '#888'; ctx.font = '32px Arial'; ctx.fillText(satuan, 60 + ctx.measureText(jarak).width + 20, 320);
    ctx.fillStyle = '#aaa'; ctx.font = '28px Arial'; ctx.fillText('Distance', 60, 370);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 36px Arial'; ctx.fillText(rute + ' •', 60, 430);
    if (overlay.rute) {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(100, 520); ctx.quadraticCurveTo(300, 480, 450, 560); ctx.quadraticCurveTo(600, 640, 900, 540); ctx.stroke();
      ctx.fillStyle = '#FF6B00'; ctx.beginPath(); ctx.arc(100, 520, 10, 0, 2*Math.PI); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(900, 540, 10, 0, 2*Math.PI); ctx.fill();
    }
    ctx.fillStyle = '#333'; ctx.fillRect(60, 680, 960, 2);
    ctx.fillStyle = '#888'; ctx.font = '22px Arial'; ctx.textAlign = 'left';
    ctx.fillText('DISTANCE', 60, 730); ctx.fillText('TIME', 400, 730); ctx.fillText('PACE', 700, 730);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 42px Arial';
    ctx.fillText(jarak + ' ' + satuan, 60, 790); ctx.fillText(time, 400, 790); ctx.fillText(pace + ' /km', 700, 790);
    ctx.fillStyle = '#666'; ctx.font = '24px Arial'; ctx.fillText('• ' + jam + '  |  ' + suhu + '  |  TEMPLATE', 60, 880);
    ctx.restore();
    document.getElementById('fotoStatus').innerText = 'Preview Minimal dibuat! Semua bisa di-input ✅';
    return;
  }
  ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(0, 1020, 1080, 330);
  ctx.fillStyle = '#fff'; ctx.textAlign = 'left';
  ctx.font = 'bold 42px Arial'; ctx.fillText(jarak + ' ' + satuan, 60, 1100);
  ctx.font = '24px Arial'; ctx.fillStyle = '#ccc'; ctx.fillText('DISTANCE', 60, 1135);
  ctx.font = 'bold 42px Arial'; ctx.fillStyle = '#fff'; ctx.fillText(pace + ' /km', 400, 1100);
  ctx.font = '24px Arial'; ctx.fillStyle = '#ccc'; ctx.fillText('PACE', 400, 1135);
  ctx.font = 'bold 42px Arial'; ctx.fillStyle = '#fff'; ctx.fillText(time, 700, 1100);
  ctx.font = '24px Arial'; ctx.fillStyle = '#ccc'; ctx.fillText('TIME', 700, 1135);
  ctx.font = 'bold 28px Arial'; ctx.fillStyle = '#FFD700'; ctx.fillText(nama + ' • ' + rute, 60, 1210);
  ctx.font = '22px Arial'; ctx.fillStyle = '#aaa'; ctx.fillText(judul + ' • ' + tanggal + ' • ' + jam + ' • ' + suhu, 60, 1250);
  ctx.restore();
  document.getElementById('fotoStatus').innerText = 'Preview Foto dibuat! Semua bisa di-input ✅';
}
function downloadFoto() {
  buatFoto();
  setTimeout(function() { let a = document.createElement('a'); a.download = 'move-364-foto.png'; a.href = document.getElementById('fotoCanvas').toDataURL('image/png'); a.click(); alert('Foto berhasil didownload!'); }, 400);
}

// ===== [4] VIDEO - HUD TELEMETRI - SEMUA BISA DI-INPUT =====
let tandaVideo = [];
let templateVideo = 'hud';
function setTemplateVideo(t, el) {
  templateVideo = t;
  document.querySelectorAll('#pageVideo .chip').forEach(function(c){ if(c.innerText.includes('Template')) c.classList.remove('on'); });
  if (el) el.classList.add('on');
  let hud = document.getElementById('videoHUD');
  if (hud) hud.style.display = t === 'hud' ? 'block' : 'none';
}
function updateHUDVideo() {
  let elev = document.getElementById('inElev') ? document.getElementById('inElev').value : '32';
  let grad = document.getElementById('inGrad') ? document.getElementById('inGrad').value : '0';
  let dist = document.getElementById('inDist') ? document.getElementById('inDist').value : '38.53';
  let speed = document.getElementById('inSpeed') ? document.getElementById('inSpeed').value : '35';
  let cad = document.getElementById('inCad') ? document.getElementById('inCad').value : '90';
  let hr = document.getElementById('inHR') ? document.getElementById('inHR').value : '150';
  let ruteV = document.getElementById('inRuteVideo') ? document.getElementById('inRuteVideo').value : 'RIVERSIDE LOOP';
  let der = document.getElementById('inDerajat') ? document.getElementById('inDerajat').value : '2° • 06:12 AM';
  if (document.getElementById('hudElev')) document.getElementById('hudElev').innerText = elev + ' M';
  if (document.getElementById('hudGrad')) document.getElementById('hudGrad').innerText = grad + ' %';
  if (document.getElementById('hudDist')) document.getElementById('hudDist').innerText = dist + ' KM';
  if (document.getElementById('hudCad')) document.getElementById('hudCad').innerText = cad + ' RPM';
  if (document.getElementById('hudCadFill')) document.getElementById('hudCadFill').style.width = Math.min(100, cad) + '%';
  if (document.getElementById('hudHR')) document.getElementById('hudHR').innerText = hr + ' BPM';
  if (document.getElementById('hudSpeed')) document.getElementById('hudSpeed').innerText = speed;
  if (document.getElementById('hudRute')) document.getElementById('hudRute').innerText = ruteV;
  if (document.getElementById('hudDerajat')) document.getElementById('hudDerajat').innerText = der;
}
function updateOverlayVideo() { updateHUDVideo(); }
function tandaiVideo() {
  let waktuLari = startTime ? Date.now() - startTime : 0;
  let v = document.getElementById('videoPlayer');
  let detikVideo = v ? v.currentTime : 0;
  let tanda = {waktuLari: fmtWaktu(waktuLari), detikVideo: detikVideo.toFixed(1), jarak: totalJarak.toFixed(2)};
  tandaVideo.push(tanda);
  document.getElementById('statusTandai').innerText = '✅ Tanda: ' + tanda.waktuLari + ' • Video ' + tanda.detikVideo + 's';
  document.getElementById('videoTanda').value = tanda.waktuLari + ' • Video ' + tanda.detikVideo + 's';
  let html = '';
  tandaVideo.forEach(function(t, i) { html += '<div style="background:#f5f5f5;padding:10px;border-radius:10px;margin-bottom:8px"><b>Tanda ' + (i+1) + ' • ' + t.waktuLari + '</b><br>Video: ' + t.detikVideo + 's • Jarak: ' + t.jarak + ' KM</div>'; });
  document.getElementById('listTandaVideo').innerHTML = html;
  alert('● TANDAI VIDEO Berhasil! ' + tanda.waktuLari);
}
function previewVideo(e) {
  let f = e.target.files[0]; if (!f) return;
  let v = document.getElementById('videoPlayer');
  v.src = URL.createObjectURL(f); v.play();
}
function downloadTandaVideo() {
  let b = new Blob([JSON.stringify({app: 'MOVE 364', tanda: tandaVideo}, null, 2)], {type: 'application/json'});
  let a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'tanda-video-364.json'; a.click();
}
function hapusTandaVideo() { tandaVideo = []; document.getElementById('listTandaVideo').innerText = 'Belum ada tanda video.'; document.getElementById('videoTanda').value = 'Belum ada tanda'; }
// ===== MULAI =====
tampilRiwayat();
pakaiHasilTerakhir();
setInterval(updateOverlayVideo, 1000);
setTimeout(function() { map.invalidateSize(); pusatMap(); }, 800);
if ('serviceWorker' in navigator) { navigator.serviceWorker.getRegistrations().then(function(r) { r.forEach(function(x) { x.unregister(); }); }); }
