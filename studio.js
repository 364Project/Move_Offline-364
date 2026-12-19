// MOVE 364 - studio.js v59 - FORMAT SAMA, DATA SINKRON RIWAYAT
let DATA = {jarak:10.87, waktu:'51:22', pace:"4'44", elev:192, mode:'lari', nama:'Contoh'};
let RUTE = [];
let idxTpl = 0;
let listTpl = [{nama:'Template 1: Rute + Titik-Titik'},{nama:'Template 2: Rute + Data Besar'},{nama:'Template 3: Data Full'},{nama:'Template 4: Minimalis'},{nama:'Template 5: Logo Gede'}];
let layerAktif = 'rute';
let posLayer = {rute:{x:50,y:35,w:70,r:0}, data:{x:50,y:68,w:80,r:0}, logo:{x:50,y:88,w:18,r:0}};
let fotoBg = null;

// FIX: Baca data dari Riwayat, bukan data contoh!
function loadDataStudio(){
  try{
    let d = JSON.parse(localStorage.getItem('last364')||'null');
    if(!d || !d.jarak){
      let keys = Object.keys(localStorage).filter(k=>k.indexOf('riwayat364')===0);
      for(let k of keys){ let a=JSON.parse(localStorage.getItem(k)||'[]'); if(a.length && a[0].jarak){ d=a[0]; break; } }
    }
    if(d && d.jarak){
      DATA.jarak = Number(d.jarak);
      DATA.waktu = d.waktu || DATA.waktu;
      DATA.pace = d.pace || DATA.pace;
      DATA.elev = d.elev || DATA.elev;
      DATA.mode = d.mode || 'lari';
      DATA.nama = d.nama || DATA.nama;
      document.getElementById('infoDataTerakhir').textContent = 'Data dari Riwayat: ' + DATA.nama + ' • ' + DATA.jarak.toFixed(2) + ' km • ' + DATA.waktu;
    } else {
      document.getElementById('infoDataTerakhir').textContent = 'Pakai data contoh ' + DATA.jarak + ' km. Import GPX dulu di Riwayat biar sinkron!';
    }
    let t = JSON.parse(localStorage.getItem('track364')||'null');
    if(t && t.length > 5){
      let lats = t.map(p=>p.lat), lngs = t.map(p=>p.lng!==undefined?p.lng:p.lon);
      let mnLa=Math.min(...lats), mxLa=Math.max(...lats), mnLo=Math.min(...lngs), mxLo=Math.max(...lngs);
      RUTE = t.map(p=>({x:((p.lng!==undefined?p.lng:p.lon)-mnLo)/((mxLo-mnLo)||1), y:1-((p.lat-mnLa)/((mxLa-mnLa)||1))}));
    } else {
      RUTE = [{x:.15,y:.85},{x:.25,y:.65},{x:.35,y:.70},{x:.45,y:.50},{x:.55,y:.55},{x:.65,y:.35},{x:.75,y:.40},{x:.85,y:.20}];
    }
  }catch(e){}
  let vJ=document.getElementById('valJarak'); if(vJ) vJ.textContent = Number(DATA.jarak).toFixed(2)+' km';
  let vW=document.getElementById('valWaktu'); if(vW) vW.textContent = DATA.waktu;
  let vP=document.getElementById('valPace'); if(vP) vP.textContent = DATA.pace+' /km';
  let vE=document.getElementById('valElev'); if(vE) vE.textContent = DATA.elev+' m';
}
function isOn(id){ let e=document.getElementById(id); return e?e.checked:true; }
function svgRute(w,h){
  if(!RUTE.length) return '';
  let pts = RUTE.map(p=>((p.x*w).toFixed(1)+','+(p.y*h).toFixed(1))).join(' ');
  let dots = RUTE.filter((_,i)=>i%Math.max(1,Math.floor(RUTE.length/20))===0).map(p=>'<circle cx="'+(p.x*w)+'" cy="'+(p.y*h)+'" r="3" fill="#FFD700"/>').join('');
  let last = RUTE[RUTE.length-1];
  return '<svg width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><polyline points="'+pts+'" fill="none" stroke="#00E676" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'+dots+'<circle cx="'+(last.x*w)+'" cy="'+(last.y*h)+'" r="8" fill="#FF5252" stroke="#fff" stroke-width="2"/></svg>';
}
function renderSemua(){
  let isiR = document.getElementById('isiRute');
  if(isiR) isiR.innerHTML = isOn('tglRute') ? svgRute(320,220) : '';
  let isiD = document.getElementById('isiData');
  if(isiD){
    let baris = [];
    if(isOn('tglJarak')) baris.push('<div style="display:flex;justify-content:space-between"><span>Jarak</span><b>.......... '+Number(DATA.jarak).toFixed(2)+' km</b></div>');
    if(isOn('tglElev')) baris.push('<div style="display:flex;justify-content:space-between"><span>Elev.</span><b>.......... '+DATA.elev+' m</b></div>');
    if(isOn('tglWaktu')) baris.push('<div style="display:flex;justify-content:space-between"><span>Waktu</span><b>.......... '+DATA.waktu+'</b></div>');
    if(isOn('tglPace')) baris.push('<div style="display:flex;justify-content:space-between"><span>Pace</span><b>.......... '+DATA.pace+'</b></div>');
    isiD.innerHTML = baris.join('');
  }
  let isiL = document.getElementById('isiLogo');
  if(isiL) isiL.style.display = isOn('tglWatermark') ? 'block' : 'none';
  document.getElementById('txtTemplateInfo').textContent = (idxTpl+1)+' / 5';
  document.getElementById('txtTemplateNama').textContent = listTpl[idxTpl].nama;
  document.getElementById('dotTemplate').textContent = [0,1,2,3,4].map(i=>i===idxTpl?'●':'○').join(' ');
  // Template ngatur posisi layer, format tetap!
  if(idxTpl===0){ posLayer.rute={x:50,y:35,w:70,r:0}; posLayer.data={x:50,y:68,w:80,r:0}; posLayer.logo={x:50,y:88,w:18,r:0}; }
  if(idxTpl===1){ posLayer.rute={x:50,y:30,w:85,r:0}; posLayer.data={x:50,y:70,w:90,r:0}; posLayer.logo={x:50,y:90,w:14,r:0}; }
  if(idxTpl===2){ posLayer.rute={x:50,y:25,w:60,r:0}; posLayer.data={x:50,y:60,w:90,r:0}; posLayer.logo={x:50,y:88,w:18,r:0}; }
  if(idxTpl===3){ posLayer.rute={x:50,y:40,w:70,r:0}; posLayer.data={x:50,y:75,w:70,r:0}; posLayer.logo={x:50,y:92,w:12,r:0}; }
  if(idxTpl===4){ posLayer.rute={x:50,y:30,w:60,r:0}; posLayer.data={x:50,y:65,w:80,r:0}; posLayer.logo={x:50,y:85,w:30,r:0}; }
  applyPos();
}
function applyPos(){
  let map={rute:'layerRute', data:'layerData', logo:'layerLogo'};
  Object.keys(map).forEach(k=>{
    let el=document.getElementById(map[k]); if(!el) return;
    el.style.left=posLayer[k].x+'%'; el.style.top=posLayer[k].y+'%'; el.style.width=posLayer[k].w+'%';
    el.style.transform='translateX(-50%) rotate('+posLayer[k].r+'deg)';
    el.style.outline = (k===layerAktif)?'2px dashed #00E676':'none';
  });
  document.getElementById('txtLayerAktif').textContent=layerAktif.toUpperCase();
  document.getElementById('txtDerajat').textContent=posLayer[layerAktif].r+'°';
  document.getElementById('txtUkuran').textContent=posLayer[layerAktif].w+'%';
  document.getElementById('sliderUkuran').value=posLayer[layerAktif].w;
  document.getElementById('sliderPutar').value=posLayer[layerAktif].r;
  let lbl=document.getElementById('labelPutar'); if(lbl){ lbl.style.display='block'; lbl.textContent=posLayer[layerAktif].r+'°'; setTimeout(()=>{lbl.style.display='none';},800); }
}
function pilihLayer(n){ layerAktif=n; applyPos(); document.getElementById('btnRute').style.background = n==='rute'?'#00E676':'#333'; document.getElementById('btnData').style.background = n==='data'?'#00E676':'#333'; document.getElementById('btnLogo').style.background = n==='logo'?'#00E676':'#333'; }
function gantiUkuran(){ posLayer[layerAktif].w=parseInt(document.getElementById('sliderUkuran').value); applyPos(); }
function gantiPutar(){ posLayer[layerAktif].r=parseInt(document.getElementById('sliderPutar').value); applyPos(); }
function resetLayer(){ posLayer={rute:{x:50,y:35,w:70,r:0}, data:{x:50,y:68,w:80,r:0}, logo:{x:50,y:88,w:18,r:0}}; applyPos(); }
function prevTemplate(){ idxTpl=(idxTpl-1+5)%5; renderSemua(); }
function nextTemplate(){ idxTpl=(idxTpl+1)%5; renderSemua(); }
function pakaiHasilTerakhir(){ loadDataStudio(); renderSemua(); document.getElementById('fotoStatus').textContent='Data terakhir dari Riwayat dipakai! '+DATA.nama+' • '+DATA.jarak.toFixed(2)+' km'; }
function downloadFoto(){
  let prev=document.getElementById('previewFoto');
  document.querySelectorAll('.layer').forEach(l=>l.style.outline='none');
  document.getElementById('fotoStatus').textContent='Membuat PNG...';
  html2canvas(prev,{backgroundColor: fotoBg?null:'#111', useCORS:true, scale:2}).then(canvas=>{
    let a=document.createElement('a'); a.href=canvas.toDataURL('image/png'); a.download='MOVE364-FOTO-'+Date.now()+'.png'; a.click();
    document.getElementById('fotoStatus').textContent='Tersimpan! Cek Download!';
    applyPos();
  });
}
document.getElementById('fileFoto').addEventListener('change',function(e){
  let f=e.target.files[0]; if(!f) return;
  let url=URL.createObjectURL(f); fotoBg=url;
  document.getElementById('previewFoto').style.backgroundImage='url('+url+')';
  document.getElementById('fotoStatus').textContent='Foto jadi background!';
});
function initDrag(){
  let prev=document.getElementById('previewFoto');
  let map={rute:'layerRute', data:'layerData', logo:'layerLogo'};
  Object.keys(map).forEach(k=>{
    let el=document.getElementById(map[k]); if(!el) return;
    let dragging=null, sx=0, sy=0, ox=0, oy=0;
    el.addEventListener('pointerdown',function(e){
      pilihLayer(k);
      if(e.target.classList.contains('handleS')||e.target.classList.contains('handleR')) return;
      dragging='move'; sx=e.clientX; sy=e.clientY; ox=posLayer[k].x; oy=posLayer[k].y;
      try{el.setPointerCapture(e.pointerId);}catch(err){}
      document.getElementById('guideV').style.display='block'; document.getElementById('guideH').style.display='block';
    });
    el.addEventListener('pointermove',function(e){
      if(dragging!=='move') return;
      let rect=prev.getBoundingClientRect();
      posLayer[k].x=Math.max(10,Math.min(90,ox+(e.clientX-sx)/rect.width*100));
      posLayer[k].y=Math.max(5,Math.min(92,oy+(e.clientY-sy)/rect.height*100));
      applyPos();
    });
    el.addEventListener('pointerup',function(){ dragging=null; document.getElementById('guideV').style.display='none'; document.getElementById('guideH').style.display='none'; });
    let hs=el.querySelector('.handleS');
    if(hs){ hs.addEventListener('pointerdown',function(e){ e.stopPropagation(); pilihLayer(k); dragging='size'; sx=e.clientX; let w0=posLayer[k].w; let mv=(ev)=>{ posLayer[k].w=Math.max(10,Math.min(110,w0+(ev.clientX-sx)/2)); applyPos(); }; let up=()=>{ dragging=null; document.removeEventListener('pointermove',mv); document.removeEventListener('pointerup',up); }; document.addEventListener('pointermove',mv); document.addEventListener('pointerup',up); }); }
    let hr=el.querySelector('.handleR');
    if(hr){ hr.addEventListener('pointerdown',function(e){ e.stopPropagation(); pilihLayer(k); dragging='rot'; let cx=prev.getBoundingClientRect().left+prev.getBoundingClientRect().width*posLayer[k].x/100; let cy=prev.getBoundingClientRect().top+prev.getBoundingClientRect().height*posLayer[k].y/100; let mv=(ev)=>{ let ang=Math.atan2(ev.clientY-cy, ev.clientX-cx)*180/Math.PI+90; posLayer[k].r=Math.round(((ang%360)+360)%360); applyPos(); }; let up=()=>{ dragging=null; document.removeEventListener('pointermove',mv); document.removeEventListener('pointerup',up); }; document.addEventListener('pointermove',mv); document.addEventListener('pointerup',up); }); }
  });
}
window.onload=function(){ loadDataStudio(); renderSemua(); initDrag(); pilihLayer('rute'); };