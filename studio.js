// MOVE 364 - studio.js v52 - FOTO AJA, GAYA STRAVA, UI CODING, BUKAN PNG!
let templateFotoList = [
  {id:'statGede', nama:'Template 1: 1 Stat Gede'},
  {id:'garisRute', nama:'Template 2: Garis Rute'},
  {id:'petaStat', nama:'Template 3: Peta + Statistik'},
  {id:'fotoStat', nama:'Template 4: Foto + Stat Kecil'},
];
let idxTemplate = 0;
let fotoImgUrl = null;
let posSticker = {x:50, y:50}; // persen
let ukuranSticker = 82; // persen lebar
let sedangDrag = false, sedangResize = false, startX=0, startY=0, startPosX=0, startPosY=0, startUkuran=0;

function getVal(id){ return document.getElementById(id).value || ''; }
function renderSticker(){
  let t = templateFotoList[idxTemplate];
  document.getElementById('txtTemplateInfo').textContent = (idxTemplate+1)+' / '+templateFotoList.length;
  document.getElementById('txtTemplateNama').textContent = t.nama;
  document.getElementById('dotTemplate').textContent = templateFotoList.map((_,i)=> i===idxTemplate?'●':'○').join(' ');
  let jarak=getVal('fotoJarak'), waktu=getVal('fotoTime'), pace=getVal('fotoPace'), elev=getVal('fotoElev'), rute=getVal('fotoRute'), nama=getVal('fotoNama'), statGede=getVal('fotoStatGede');
  let isi='';
  let statMap={jarak:`<div style="font-size:52px;font-weight:900;line-height:1">${jarak}<span style="font-size:20px"> km</span></div><div style="font-size:11px;letter-spacing:2px;opacity:.7;margin-top:4px">JARAK</div>`, waktu:`<div style="font-size:52px;font-weight:900;line-height:1">${waktu}</div><div style="font-size:11px;letter-spacing:2px;opacity:.7;margin-top:4px">WAKTU BERGERAK</div>`, elevasi:`<div style="font-size:52px;font-weight:900;line-height:1">${elev}<span style="font-size:20px"> m</span></div><div style="font-size:11px;letter-spacing:2px;opacity:.7;margin-top:4px">KENAIKAN ELEVASI</div>`, pace:`<div style="font-size:52px;font-weight:900;line-height:1">${pace}</div><div style="font-size:11px;letter-spacing:2px;opacity:.7;margin-top:4px">PACE / KM</div>`};
  if(t.id==='statGede'){
    isi = `<div style="text-align:center;padding:10px 0">${statMap[statGede]}<div style="margin-top:14px;font-size:12px;opacity:.8">${rute} • ${nama}</div><div style="margin-top:10px;display:flex;align-items:center;justify-content:center;gap:6px"><img src="assets/icon.png" onerror="this.style.display='none'" style="width:20px;height:20px;object-fit:contain"><b style="font-size:12px;letter-spacing:2px">MOVE 364</b></div></div>`;
  }
  if(t.id==='garisRute'){
    isi = `<div style="text-align:center"><div style="font-size:11px;letter-spacing:2px;opacity:.7">${rute.toUpperCase()}</div><svg viewBox="0 0 200 80" style="width:100%;height:70px;margin:8px 0"><path d="M10,60 C40,20 70,70 100,40 C130,10 160,60 190,30" fill="none" stroke="#00E676" stroke-width="3" stroke-linecap="round"/></svg><div style="display:flex;justify-content:space-between;font-size:12px"><span><b>${jarak} km</b></span><span><b>${elev} m</b></span><span><b>${waktu}</b></span></div><div style="margin-top:8px;font-size:11px;opacity:.7">MOVE 364 • ${nama}</div></div>`;
  }
  if(t.id==='petaStat'){
    isi = `<div><div style="font-size:14px;font-weight:900">${rute}</div><div style="font-size:11px;opacity:.7;margin-bottom:8px">${nama} • Cibeuti</div><div style="background:#1a3d2a;height:80px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:11px;opacity:.8">🗺️ PETA RUTE - Garis GPS Kamu</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px;font-size:12px"><div>Jarak<br><b style="font-size:16px">${jarak} km</b></div><div>Elevasi<br><b style="font-size:16px">${elev} m</b></div><div>Waktu<br><b style="font-size:16px">${waktu}</b></div><div>Pace<br><b style="font-size:16px">${pace}</b></div></div><div style="margin-top:8px;font-size:11px;opacity:.7;text-align:center">MOVE 364</div></div>`;
  }
  if(t.id==='fotoStat'){
    isi = `<div style="background:rgba(0,0,0,0.65);border-radius:10px;padding:10px;display:flex;justify-content:space-between;align-items:center"><div><div style="font-size:11px;opacity:.8">${rute}</div><div style="font-size:20px;font-weight:900">${jarak} km • ${waktu}</div></div><div style="text-align:right;font-size:11px">Pace ${pace}<br>MOVE 364</div></div>`;
  }
  document.getElementById('stickerIsi').innerHTML = isi;
  let st = document.getElementById('stickerFoto');
  st.style.left = posSticker.x+'%'; st.style.top = posSticker.y+'%'; st.style.width = ukuranSticker+'%';
  document.getElementById('fotoStatus').textContent = t.nama+' aktif. Drag untuk pindah, tarik titik kuning untuk besar/kecil.';
}
function nextTemplate(){ idxTemplate=(idxTemplate+1)%templateFotoList.length; renderSticker(); }
function prevTemplate(){ idxTemplate=(idxTemplate-1+templateFotoList.length)%templateFotoList.length; renderSticker(); }
function gantiUkuran(){ ukuranSticker=parseInt(document.getElementById('sliderUkuran').value); renderSticker(); }
function previewFoto(e){ let f=e.target.files[0]; if(!f)return; let r=new FileReader(); r.onload=()=>{ fotoImgUrl=r.result; let bg=document.getElementById('bgFoto'); bg.src=fotoImgUrl; bg.style.display='block'; }; r.readAsDataURL(f); }
function pakaiHasilTerakhir(){ let d=JSON.parse(localStorage.getItem('last364')||'null'); if(!d){alert('Belum ada hasil GPS. Lari dulu di Beranda!');return;} document.getElementById('fotoJarak').value=Number(d.jarak).toFixed(2); document.getElementById('fotoTime').value=d.waktu; document.getElementById('fotoNama').value=d.nama; renderSticker(); }

// DRAG + RESIZE + GARIS BANTU
function initDrag(){
  let st=document.getElementById('stickerFoto'), prev=document.getElementById('previewFoto'), handle=document.getElementById('handleResize');
  function showGuide(show){ document.getElementById('guideV').style.display=show?'block':'none'; document.getElementById('guideH').style.display=show?'block':'none'; }
  st.addEventListener('pointerdown', e=>{
    if(e.target===handle) return;
    sedangDrag=true; startX=e.clientX; startY=e.clientY; startPosX=posSticker.x; startPosY=posSticker.y; st.setPointerCapture(e.pointerId);
  });
  st.addEventListener('pointermove', e=>{
    if(sedangDrag){
      let rect=prev.getBoundingClientRect();
      let dx=(e.clientX-startX)/rect.width*100, dy=(e.clientY-startY)/rect.height*100;
      posSticker.x=Math.max(15,Math.min(85, startPosX+dx)); posSticker.y=Math.max(15,Math.min(85, startPosY+dy));
      renderSticker();
      // Garis bantu muncul kalau dekat tengah
      showGuide(Math.abs(posSticker.x-50)<3 || Math.abs(posSticker.y-50)<3);
    }
    if(sedangResize){
      let dx=e.clientX-startX;
      ukuranSticker=Math.max(50,Math.min(100, startUkuran+dx/3)); document.getElementById('sliderUkuran').value=ukuranSticker; renderSticker();
    }
  });
  st.addEventListener('pointerup', ()=>{ sedangDrag=false; sedangResize=false; showGuide(false); });
  handle.addEventListener('pointerdown', e=>{ e.stopPropagation(); sedangResize=true; startX=e.clientX; startUkuran=ukuranSticker; handle.setPointerCapture(e.pointerId); });
  handle.addEventListener('pointermove', e=>{ if(sedangResize){ let dx=e.clientX-startX; ukuranSticker=Math.max(50,Math.min(100, startUkuran+dx/3)); document.getElementById('sliderUkuran').value=ukuranSticker; renderSticker(); } });
  handle.addEventListener('pointerup', ()=>{ sedangResize=false; });
}

// DOWNLOAD - STIKER TRANSPARAN KALAU TIDAK ADA FOTO!
function downloadFoto(){
  let c=document.createElement('canvas'); c.width=1080; c.height=1350;
  let x=c.getContext('2d');
  let jarak=getVal('fotoJarak'), waktu=getVal('fotoTime'), pace=getVal('fotoPace'), elev=getVal('fotoElev'), rute=getVal('fotoRute'), nama=getVal('fotoNama');
  // Kalau ada foto, gambar foto dulu. Kalau tidak ada, transparan (tidak diisi background)!
  if(fotoImgUrl){
    let img=new Image(); img.onload=()=>{ x.drawImage(img,0,0,1080,1350); gambarSticker(x,jarak,waktu,pace,elev,rute,nama); selesaiDownload(c); }; img.src=fotoImgUrl;
  } else {
    gambarSticker(x,jarak,waktu,pace,elev,rute,nama); selesaiDownload(c);
  }
}
function gambarSticker(x,jarak,waktu,pace,elev,rute,nama){
  // Gambar stiker hitam di posisi drag (dikonversi ke canvas)
  let w=1080*ukuranSticker/100, h=300, px=(posSticker.x/100)*1080 - w/2, py=(posSticker.y/100)*1350 - h/2;
  x.fillStyle='#0C0C0C'; x.beginPath(); x.roundRect(px,py,w,h,20); x.fill();
  x.fillStyle='#fff'; x.textAlign='center'; x.font='900 90px Arial'; x.fillText(jarak+' km',1080*posSticker.x/100, py+140);
  x.font='700 28px Arial'; x.fillStyle='#7CFFB2'; x.fillText(rute+' • '+nama,1080*posSticker.x/100, py+200);
  x.fillStyle='#ccc'; x.font='700 24px Arial'; x.fillText('TIME '+waktu+' | PACE '+pace+' | ELEV '+elev+'m',1080*posSticker.x/100, py+250);
}
function selesaiDownload(c){ let a=document.createElement('a'); a.download = fotoImgUrl ? 'MOVE364-FOTO-'+Date.now()+'.png' : 'MOVE364-STIKER-'+Date.now()+'.png'; a.href=c.toDataURL('image/png'); a.click(); document.getElementById('fotoStatus').textContent='✅ Didownload! Kalau tidak ada foto, jadi stiker transparan!'; }

window.onload=()=>{ renderSticker(); initDrag(); };