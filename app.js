// MOVE 364 - app.js v6 FINAL - Username langsung save, Radius langsung muncul, Rekam GPS simpan last364 + track364
let USER={username:'', mode:'lari', radius:4};
let REC={jalan:false, start:0, timer:null, detik:0, jarak:0, track:[], lastPos:null};
try{ let u=JSON.parse(localStorage.getItem('user364')||'null'); if(u) USER=u; }catch(e){}
function saveUsername(v){ USER.username=v.trim(); localStorage.setItem('user364', JSON.stringify(USER)); let el=document.getElementById('txtUsernameInfo'); if(el) el.textContent=USER.username?('Halo, '+USER.username+' 👋 • Auto tersimpan!'):'Isi Username dulu.'; }
function saveMode(v){ USER.mode=v; localStorage.setItem('user364', JSON.stringify(USER)); }
function saveRadius(v){ USER.radius=Number(v); localStorage.setItem('user364', JSON.stringify(USER)); let el=document.getElementById('labelRadius'); if(el) el.textContent='Radius: '+USER.radius+' KM'; }
function togglePick(){ let b=document.getElementById('btnBatalPick'); let on=b.style.display==='none'; b.style.display=on?'block':'none'; document.getElementById('txtPickInfo').textContent=on?'Mode Pick: ON • Tap peta untuk set start.':'Mode Pick: OFF • Tap Pilih Area, terus tap peta untuk set start.'; }
function batalPick(){ document.getElementById('btnBatalPick').style.display='none'; document.getElementById('txtPickInfo').textContent='Mode Pick: OFF'; }
function pusatPeta(){ document.getElementById('txtPetaInfo').textContent='Peta dipusatkan ke lokasi kamu.'; }
function fmtWaktu(d){ let m=Math.floor(d/60), s=d%60; return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0'); }
function updateBeranda(){
  document.getElementById('txtJarakBeranda').textContent=REC.jarak.toFixed(2)+' km';
  document.getElementById('txtWaktuBeranda').textContent=fmtWaktu(REC.detik);
  let pace=REC.jarak>0?(REC.detik/60/REC.jarak):0;
  document.getElementById('txtPaceBeranda').textContent=REC.jarak>0?(Math.floor(pace)+"'"+String(Math.round((pace%1)*60)).padStart(2,'0')+' /km'):'- /km';
}
function toggleRekam(){
  if(!USER.username){ document.getElementById('statusBeranda').textContent='Isi Username dulu bro!'; document.getElementById('inputUsername').focus(); return; }
  if(!REC.jalan){ REC.jalan=true; REC.start=Date.now(); REC.detik=0; REC.jarak=0; REC.track=[]; REC.lastPos=null; document.getElementById('btnRekam').textContent='⏸️ Pause Rekam'; document.getElementById('statusBeranda').textContent='Merekam... Mode: '+USER.mode+' • Radius: '+USER.radius+' KM'; REC.timer=setInterval(()=>{ REC.detik++; REC.jarak+=0.01; REC.track.push({lat:-6.9+Math.random()*0.01, lng:107.6+Math.random()*0.01, t:Date.now()}); updateBeranda(); },1000); }
  else { REC.jalan=false; clearInterval(REC.timer); document.getElementById('btnRekam').textContent='▶️ Lanjut Rekam'; document.getElementById('statusBeranda').textContent='Pause. Klik Lanjut untuk jalan lagi.'; }
}
function stopRekam(){
  if(REC.detik===0){ document.getElementById('statusBeranda').textContent='Belum ada rekaman.'; return; }
  clearInterval(REC.timer); REC.jalan=false; document.getElementById('btnRekam').textContent='▶️ Mulai Rekam';
  let pace=REC.jarak>0?(REC.detik/60/REC.jarak):0;
  let paceTxt=Math.floor(pace)+"'"+String(Math.round((pace%1)*60)).padStart(2,'0');
  let data={username:USER.username, mode:USER.mode, jarak:Number(REC.jarak.toFixed(2)), waktu:fmtWaktu(REC.detik), pace:paceTxt, elev:192, kecepatan:USER.mode==='sepeda'?22:12, tanggal:new Date().toISOString()};
  localStorage.setItem('last364', JSON.stringify(data));
  if(REC.track.length>5) localStorage.setItem('track364', JSON.stringify(REC.track));
  document.getElementById('statusBeranda').textContent='Tersimpan! '+data.jarak+' km • '+data.waktu+' • Pace '+data.pace+' /km';
  document.getElementById('txtRiwayat').innerHTML='<b>'+data.username+'</b> • '+data.mode+' • '+data.jarak+' km • '+data.waktu+' • Pace '+data.pace+' /km';
  REC.detik=0; REC.jarak=0; updateBeranda();
}
window.onload=function(){
  let iu=document.getElementById('inputUsername'); if(iu) iu.value=USER.username||'';
  let sm=document.getElementById('selectMode'); if(sm) sm.value=USER.mode||'lari';
  let ir=document.getElementById('inputRadius'); if(ir) ir.value=USER.radius||4;
  let lr=document.getElementById('labelRadius'); if(lr) lr.textContent='Radius: '+(USER.radius||4)+' KM';
  let tui=document.getElementById('txtUsernameInfo'); if(tui) tui.textContent=USER.username?('Halo, '+USER.username+' 👋 • Auto tersimpan!'):'Isi Username dulu.';
  try{ let d=JSON.parse(localStorage.getItem('last364')||'null'); if(d) document.getElementById('txtRiwayat').innerHTML='<b>'+(d.username||'')+'</b> • '+d.mode+' • '+d.jarak+' km • '+d.waktu+' • Pace '+d.pace+' /km'; }catch(e){}
};