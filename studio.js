// MOVE 364 - studio.js v6 FINAL - 3 layer, drag + putar, rasio reset posisi, ukuran max 70%, upload jadi background!
let DATA={jarak:10.87, waktu:'51:22', pace:"4'44", elev:192, mode:'lari'};
let idxS=0; let listS=[{nama:'1. Classic'},{nama:'2. Dark'},{nama:'3. Neon'},{nama:'4. Minimal'},{nama:'5. Sport'}];
let layerAktif='rute'; let rasioS='4/5'; let fotoBg=null;
let posDefault={rute:{x:5,y:10,w:90,rot:0}, data:{x:8,y:65,w:60,rot:0}, logo:{x:70,y:75,w:22,rot:0}};
let pos=JSON.parse(JSON.stringify(posDefault));
let emot={lari:'🏃', jalan:'🚶', sepeda:'🚴', hiking:'🥾'};
try{ let d=JSON.parse(localStorage.getItem('last364')||'null'); if(d&&d.jarak){ DATA.jarak=Number(d.jarak); DATA.waktu=d.waktu||DATA.waktu; DATA.pace=d.pace||DATA.pace; DATA.elev=d.elev||DATA.elev; DATA.mode=d.mode||'lari'; } }catch(e){}
function setLayerAktif(v){ layerAktif=v; updateLayer(); }
function setUkuranLayer(v){ pos[layerAktif].w=Number(v); updateLayer(); }
function setPutarLayer(v){ pos[layerAktif].rot=Number(v); updateLayer(); }
function setRasioStudio(v){ rasioS=v; document.getElementById('previewStudio').style.aspectRatio=v; document.getElementById('selectRasioStudio').value=v; resetPosisiLayer(); drawStudio(); }
function resetPosisiLayer(){ pos=JSON.parse(JSON.stringify(posDefault)); updateLayer(); drawStudio(); }
function nextTemplateStudio(){ idxS=(idxS+1)%listS.length; updateStudioInfo(); }
function prevTemplateStudio(){ idxS=(idxS-1+listS.length)%listS.length; updateStudioInfo(); }
function updateStudioInfo(){ document.getElementById('txtTemplateStudio').textContent=(idxS+1)+' / '+listS.length; document.getElementById('txtNamaStudio').textContent=listS[idxS].nama; resetPosisiLayer(); }
function updateLayer(){
  let m={rute:'layerRute', data:'layerData', logo:'layerLogo'};
  Object.keys(m).forEach(k=>{ let el=document.getElementById(m[k]); el.style.left=pos[k].x+'%'; el.style.top=pos[k].y+'%'; el.style.width=pos[k].w+'%'; el.style.transform='rotate('+pos[k].rot+'deg)'; el.style.outline=(k===layerAktif)?'2px dashed #00E676':'none'; });
  let tj=document.getElementById('txtJarakStudio'); if(tj) tj.textContent=DATA.jarak+' km';
}
function drawStudio(){
  let cv=document.getElementById('canvasStudio'); let ctx=cv.getContext('2d'); let w=1080, h=1350; if(rasioS==='9/16') h=1920; if(rasioS==='1/1') h=1080; if(rasioS==='16/9') h=608; if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; }
  if(fotoBg){ let s=Math.max(w/fotoBg.width, h/fotoBg.height); let dw=fotoBg.width*s, dh=fotoBg.height*s; ctx.drawImage(fotoBg,(w-dw)/2,(h-dh)/2,dw,dh); ctx.fillStyle='rgba(0,0,0,0.25)'; ctx.fillRect(0,0,w,h); }
  else { ctx.fillStyle='#121212'; ctx.fillRect(0,0,w,h); ctx.fillStyle='#fff'; ctx.font='700 36px Arial'; ctx.textAlign='center'; ctx.fillText('STUDIO FOTO • MOVE 364', w/2, h/2); }
}
function downloadStudio(){
  let cv=document.getElementById('canvasStudio'); let a=document.createElement('a'); a.href=cv.toDataURL('image/png'); a.download='MOVE364-STUDIO-'+Date.now()+'.png'; a.click(); document.getElementById('statusStudio').textContent='Didownload PNG!';
}
document.getElementById('fileFotoStudio').addEventListener('change',function(e){
  let f=e.target.files[0]; if(!f) return; let img=new Image(); img.onload=function(){ fotoBg=img; drawStudio(); document.getElementById('statusStudio').textContent='Foto jadi background!'; }; img.src=URL.createObjectURL(f);
});
function initDragStudio(){
  let prev=document.getElementById('previewStudio'); let mode=null, sx=0, sy=0, st=null;
  ['rute','data','logo'].forEach(k=>{
    let el=document.getElementById({rute:'layerRute', data:'layerData', logo:'layerLogo'}[k]);
    el.addEventListener('pointerdown',e=>{ layerAktif=k; document.getElementById('selectLayer').value=k; updateLayer(); mode='drag'; sx=e.clientX; sy=e.clientY; st={x:pos[k].x, y:pos[k].y}; try{el.setPointerCapture(e.pointerId);}catch(err){} });
    el.addEventListener('pointermove',e=>{ if(mode==='drag'&&layerAktif===k){ let r=prev.getBoundingClientRect(); let maxX=100-pos[k].w-2; pos[k].x=Math.max(2,Math.min(maxX, st.x+(e.clientX-sx)/r.width*100)); pos[k].y=Math.max(2,Math.min(90, st.y+(e.clientY-sy)/r.height*100)); updateLayer(); } });
    el.addEventListener('pointerup',()=>{ mode=null; });
  });
}
window.onload=function(){ updateStudioInfo(); updateLayer(); initDragStudio(); drawStudio(); };