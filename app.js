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
  let nama = document.getElementById('inNama').value || 'Atlet 364';
  document.getElementById('hasilBox').innerHTML = '<b>' + nama + ' - ' + mode.toUpperCase() + '</b><br>Jarak: ' + totalJarak.toFixed(2) + ' KM • Waktu: ' + fmtWaktu(Date.now() - (startTime || Date.now()));
  pakaiHasilTerakhir();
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
  let c = map.getCenter();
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
function simpanRiwayat() {
  let list = JSON.parse(localStorage.getItem('gerak364') || '[]');
  list.unshift({tgl: new Date().toLocaleString('id-ID'), mode: mode, jarak: totalJarak.toFixed(2), nama: document.getElementById('inNama').value});
  localStorage.setItem('gerak364', JSON.stringify(list));
  tampilRiwayat(); alert('Tersimpan!');
  showPage('pageRiwayat', document.querySelectorAll('.navBottom button')[1]);
}
function tampilRiwayat() {
  let list = JSON.parse(localStorage.getItem('gerak364') || '[]');
  if (!list.length) { document.getElementById('listRiwayat').innerHTML = 'Belum ada riwayat.'; return; }
  let html = '';
  list.forEach(function(x) { html += '<div style="background:#f5f5f5;padding:10px;border-radius:10px;margin-bottom:8px"><b>' + x.mode.toUpperCase() + ' • ' + x.jarak + ' KM</b><br>' + x.nama + ' • ' + x.tgl + '</div>'; });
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

// ===== [3] FOTO - TEMPLATE RAPI TIDAK NUMPUK =====
let fotoImg = null;
let fotoPutar = 0;
let overlay = {logo: true, piala: true, teks: true, confetti: false};
function toggleOverlay(k, el) { overlay[k] = !overlay[k]; el.classList.toggle('on'); buatFoto(); }
function putarFoto(d) { fotoPutar = d; buatFoto(); alert('Putar foto jadi ' + d + '°'); }
function previewFoto(e) {
  let f = e.target.files[0]; if (!f) return;
  let r = new FileReader();
  r.onload = function(ev) { fotoImg = new Image(); fotoImg.onload = function() { buatFoto(); }; fotoImg.src = ev.target.result; };
  r.readAsDataURL(f);
}
function pakaiHasilTerakhir() {
  let list = JSON.parse(localStorage.getItem('gerak364') || '[]');
  document.getElementById('fotoNama').value = document.getElementById('inNama').value || 'Atlet 364';
  if (list.length) { document.getElementById('fotoJarak').value = list[0].jarak + ' KM'; document.getElementById('fotoMode').value = list[0].mode.toUpperCase(); }
  else { document.getElementById('fotoJarak').value = totalJarak.toFixed(2) + ' KM'; }
  document.getElementById('fotoWaktu').value = document.getElementById('hWaktu').innerText + ' • ' + document.getElementById('hPace').innerText;
  buatFoto();
}
function buatFoto() {
  let c = document.getElementById('fotoCanvas');
  if (!c) return;
  let ctx = c.getContext('2d');
  ctx.save();
  ctx.translate(540, 675); ctx.rotate(fotoPutar * Math.PI / 180); ctx.translate(-540, -675);
  ctx.fillStyle = '#0C3626'; ctx.fillRect(0, 0, 1080, 1350);
  if (fotoImg) {
    let scale = Math.max(1080 / fotoImg.width, 1080 / fotoImg.height);
    let w = fotoImg.width * scale; let h = fotoImg.height * scale;
    ctx.drawImage(fotoImg, (1080 - w) / 2, (1350 - h) / 2, w, h);
  }
  ctx.fillStyle = 'rgba(12,54,38,0.92)'; ctx.fillRect(0, 980, 1080, 370);
  ctx.fillStyle = '#FFD700'; ctx.fillRect(0, 980, 1080, 8);
  if (overlay.teks) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FFD700'; ctx.font = 'bold 42px Arial';
    ctx.fillText(document.getElementById('fotoNama').value || 'Atlet 364', 60, 1045);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 110px Arial';
    ctx.fillText(document.getElementById('fotoJarak').value || '0.00 KM', 60, 1170);
    ctx.fillStyle = '#D6FFE9'; ctx.font = '30px Arial';
    ctx.fillText((document.getElementById('fotoMode').value || 'LARI') + ' • ' + (document.getElementById('fotoWaktu').value || ''), 60, 1225);
    ctx.fillStyle = '#FFD700'; ctx.font = 'bold 28px Arial';
    ctx.fillText('MOVE OFFLINE 364 • v45 PISAH', 60, 1280);
  }
  if (overlay.logo) { let img = new Image(); img.onload = function() { ctx.drawImage(img, 870, 1020, 150, 150); }; img.src = 'assets/logo.png'; }
  if (overlay.piala) {
    let i1 = new Image(); i1.onload = function() { ctx.drawImage(i1, 870, 1190, 70, 70); }; i1.src = 'assets/piala.png';
    let i2 = new Image(); i2.onload = function() { ctx.drawImage(i2, 950, 1190, 70, 70); }; i2.src = 'assets/medali.png';
  }
  ctx.restore();
  document.getElementById('fotoStatus').innerText = 'Preview dibuat! Template RAPI ✅';
}
function downloadFoto() {
  buatFoto();
  setTimeout(function() {
    let a = document.createElement('a'); a.download = 'move-364-foto.png'; a.href = document.getElementById('fotoCanvas').toDataURL('image/png'); a.click(); alert('Foto berhasil didownload!');
  }, 400);
}

// ===== [4] VIDEO + TEMPLATE =====
let tandaVideo = [];
let templateVideo = 'simple';
function setTemplateVideo(t, el) {
  templateVideo = t;
  document.querySelectorAll('#pageVideo .chip').forEach(function(c){ c.classList.remove('on'); });
  if (el) el.classList.add('on');
  let ov = document.getElementById('videoOverlay');
  let badge = document.getElementById('videoBadge');
  if (!ov || !badge) return;
  if (t === 'simple') { ov.style.background = 'rgba(12,54,38,0.85)'; badge.innerText = '● LIVE • MOVE 364'; badge.style.background = '#FFD700'; }
  if (t === 'race') { ov.style.background = 'linear-gradient(90deg,#FF6B00,#FFD700)'; badge.innerText = '🏆 RACE MODE • 364'; badge.style.background = '#fff'; }
  if (t === 'full') { ov.style.background = 'rgba(0,0,0,0.85)'; badge.innerText = '🎥 FULL DATA • MOVE 364'; badge.style.background = '#00E5FF'; }
  updateOverlayVideo();
}
function updateOverlayVideo() {
  let ovNama = document.getElementById('ovNama');
  if (!ovNama) return;
  ovNama.innerText = document.getElementById('inNama') ? document.getElementById('inNama').value : 'Atlet 364';
  document.getElementById('ovJarak').innerText = totalJarak.toFixed(2) + ' KM';
  document.getElementById('ovInfo').innerText = mode.toUpperCase() + ' • ' + document.getElementById('hWaktu').innerText + ' • ' + document.getElementById('hPace').innerText;
}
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
