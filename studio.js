// STUDIO v47 - FOTO + VIDEO AJA, PISAH DARI app.js BERANDA
let templateFoto='minimal', overlay={logo:true,piala:true,rute:true,confetti:false}, fotoImg=null, fotoRot=0;
let templateVideo='hud';
function setTemplateFoto(t,el){templateFoto=t;document.querySelectorAll('#pageFoto .chip').forEach(c=>c.classList.remove('on'));if(el)el.classList.add('on');buatFoto();}
function toggleOverlay(k,el){overlay[k]=!overlay[k];if(el){el.classList.toggle('on',overlay[k]);}buatFoto();}
function putarFoto(d){if(d===0)fotoRot=0;else fotoRot+=d;buatFoto();}
function previewFoto(e){let f=e.target.files[0];if(!f)return;let r=new FileReader();r.onload=()=>{fotoImg=new Image();fotoImg.onload=()=>buatFoto();fotoImg.src=r.result;};r.readAsDataURL(f);document.getElementById('fotoStatus').textContent='Foto dipilih, buat preview...';}
function buatFoto(){
 let c=document.getElementById('fotoCanvas');if(!c)return;let x=c.getContext('2d');
 let judul=document.getElementById('fotoJudul').value, tgl=document.getElementById('fotoTanggal').value, nama=document.getElementById('fotoNama').value, rute=document.getElementById('fotoRute').value, jarak=document.getElementById('fotoJarak').value, sat=document.getElementById('fotoSatuan').value, time=document.getElementById('fotoTime').value, pace=document.getElementById('fotoPace').value, jam=document.getElementById('fotoJam').value, suhu=document.getElementById('fotoSuhu').value;
 x.save();x.clearRect(0,0,1080,1350);
 if(templateFoto==='foto' && fotoImg){x.save();x.translate(540,675);x.rotate(fotoRot*Math.PI/180);x.drawImage(fotoImg,-540,-675,1080,1350);x.restore();x.fillStyle='rgba(0,0,0,0.35)';x.fillRect(0,0,1080,1350);}
 else {x.fillStyle='#0C0C0C';x.fillRect(0,0,1080,1350); if(fotoImg){x.save();x.translate(540,675);x.rotate(fotoRot*Math.PI/180);x.drawImage(fotoImg,-400,-400,800,800);x.restore();}}
 x.fillStyle='#fff';x.textAlign='left';x.font='900 36px Arial';x.fillText(judul,60,80);
 x.font='700 24px Arial';x.fillStyle='#7CFFB2';x.fillText(tgl+' • '+jam,60,120);
 x.fillStyle='#fff';x.font='900 110px Arial';x.fillText(jarak,60,300);x.font='900 40px Arial';x.fillText(sat,60+ x.measureText(jarak).width+15,300);
 x.font='700 30px Arial';x.fillStyle='#ccc';x.fillText('TIME  '+time+'   |   PACE  '+pace,60,380);
 x.fillText('RUTE  '+rute,60,430);x.fillText('ATLET  '+nama+'   |   SUHU  '+suhu,60,480);
 if(overlay.logo){x.fillStyle='#FFD700';x.font='900 28px Arial';x.fillText('MOVE 364',60,1280);}
 if(overlay.piala){x.font='60px Arial';x.fillText('🏆 🥇',850,1280);}
 document.getElementById('fotoStatus').textContent='Preview update: '+judul;
 x.restore();
}
function downloadFoto(){let c=document.getElementById('fotoCanvas');let a=document.createElement('a');a.download='MOVE364-'+Date.now()+'.png';a.href=c.toDataURL('image/png');a.click();}
function pakaiHasilTerakhir(){
 try{
  let keys=Object.keys(localStorage).filter(k=>k.includes('gerak')||k.includes('riwayat')||k.includes('last'));
  let data=null;
  for(let k of keys){try{let v=JSON.parse(localStorage.getItem(k)); if(v&&v.jarak) data=v; if(Array.isArray(v)&&v.length&&v[0].jarak) data=v[0];}catch(e){}}
  if(!data){alert('Belum ada hasil GPS. Lari dulu di Beranda, STOP, baru kesini.');return;}
  document.getElementById('fotoJarak').value=Number(data.jarak).toFixed(2);
  if(data.waktu) document.getElementById('fotoTime').value=data.waktu;
  if(data.pace) document.getElementById('fotoPace').value=data.pace;
  if(data.nama) document.getElementById('fotoNama').value=data.nama;
  buatFoto(); alert('Hasil terakhir dipakai: '+data.jarak+' KM');
 }catch(e){alert('Gagal baca hasil terakhir: '+e.message);}
}
// VIDEO
function setTemplateVideo(t,el){templateVideo=t;document.querySelectorAll('#video .chip').forEach(c=>c.classList.remove('on'));if(el)el.classList.add('on');updateHUDVideo();}
function updateHUDVideo(){
 let g=id=>document.getElementById(id); if(!g('hudElev'))return;
 g('hudElev').textContent=(g('inElev').value||0)+' M';
 g('hudGrad').textContent=(g('inGrad').value||0)+' %';
 g('hudDist').textContent=(g('inDist').value||0)+' KM';
 g('hudSpeed').textContent=g('inSpeed').value||0;
 g('hudCad').textContent=(g('inCad').value||0)+' RPM';
 g('hudHR').textContent=(g('inHR').value||0)+' BPM';
 g('hudRute').textContent=g('inRuteVideo').value||'';
 let d=g('inDerajat').value||''; let p=d.split('•'); g('hudDerajat').textContent=p[0]||''; g('hudJamVideo').textContent=p[1]||'';
}
function previewVideo(e){let f=e.target.files[0];if(!f)return;let v=document.getElementById('videoPlayer');v.src=URL.createObjectURL(f);v.play();}
function tandaiVideo(){let v=document.getElementById('videoPlayer');let t=v.currentTime||0;let off=parseFloat(document.getElementById('videoOffset').value||0);let total=(t+off).toFixed(2);document.getElementById('videoTanda').value=total+' detik';let list=JSON.parse(localStorage.getItem('tandaVideo364')||'[]');list.push({waktu:total, tgl:new Date().toISOString()});localStorage.setItem('tandaVideo364',JSON.stringify(list));tampilTandaVideo();}
function tampilTandaVideo(){let list=JSON.parse(localStorage.getItem('tandaVideo364')||'[]');document.getElementById('listTandaVideo').innerHTML=list.length?list.map((x,i)=> (i+1)+'. '+x.waktu+' detik - '+x.tgl).join('<br>'):'Belum ada tanda video.';}
function downloadTandaVideo(){let list=localStorage.getItem('tandaVideo364')||'[]';let b=new Blob([list],{type:'application/json'});let a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='tanda-video-364.json';a.click();}
function hapusTandaVideo(){localStorage.removeItem('tandaVideo364');tampilTandaVideo();}
window.onload=()=>{buatFoto();updateHUDVideo();tampilTandaVideo();};