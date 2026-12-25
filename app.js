const SVC='c2e6ffb0-e966-1000-8000-bef9c223df6a';
const U=n=>'c2e6ff'+n+'-e966-1000-8000-bef9c223df6a';
const $=id=>document.getElementById(id);
let atTx,bgTx,bestSteps=0,lastReq='-';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

function log(s){$('log').textContent+="\n"+s;$('log').scrollTop=999999;}

async function sendAT(cmd){
  await atTx.writeValueWithoutResponse(new TextEncoder().encode(cmd+"\0"));
  await sleep(500);
}

async function sendBG(a,b){
  const p=new Uint8Array(20);
  p.set([0xff,0xff,0x42,0x47,0x01,0x00,a,b]);
  let sum=0; for(let i=0;i<18;i++) sum+=p[i];
  const chk=(~sum)&0xffff; p[18]=chk>>8; p[19]=chk&0xff;
  lastReq=a+' '+b;
  log('>> BG '+lastReq);
  await bgTx.writeValueWithoutResponse(p);
  await sleep(2500);
}

async function ambilData(){
  if(!bgTx) return;
  await sendBG(0x01,0x02);
  $('upd').textContent=new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});
}

async function scanData(){
  if(!bgTx) return;
  log('=== SCAN2 MULAI ===');
  for(const [a,b] of [[1,3],[1,4],[2,2],[2,3]]) await sendBG(a,b);
  log('=== SCAN2 SELESAI ===');
}

function onAT(t){
  if(t.startsWith('AT+GBS:')) $('bat').textContent=t.split(':')[1].split(',')[0]+'%';
  if(t.includes('DFP')||t.includes('TFP')){
    log('JAM NYARI HP!');
    if(navigator.vibrate) navigator.vibrate([300,150,300,150,600]);
  }
}

function onBG(v){
  if(v.length>50){
    const nz=[...v].map((b,i)=>b?i+':'+b.toString(16).padStart(2,'0'):null).filter(Boolean);
    log('<< ['+lastReq+'] len='+v.length+'\n'+nz.join(' '));
  }
  if(v[0]!==0x01 || v[1]!==0xa4 || v.length<=24) return;
  const u16=i=>v[i]|(v[i+1]<<8);
  const steps=v[6]|(v[7]<<8)|(v[8]<<16)|(v[9]<<24);
  if(steps<bestSteps) return;
  bestSteps=steps;
  $('steps').textContent=steps.toLocaleString('id-ID');
  $('ring').style.strokeDashoffset=578-(578*Math.min(steps/8000,1));
  $('dist').textContent=(u16(14)/1000).toFixed(2)+' km';
  $('spo2').textContent=u16(20)+'%';
}

$('btn').onclick=async()=>{
 try{
  const device=await navigator.bluetooth.requestDevice({
    filters:[{namePrefix:'Nix'}], optionalServices:[SVC]
  });
  const server=await device.gatt.connect();
  $('status').textContent='CONNECT: '+device.name;
  $('status').className='on';
  $('btn').textContent='SUDAH CONNECT';
  const s=await server.getPrimaryService(SVC);
  atTx=await s.getCharacteristic(U('b3'));
  bgTx=await s.getCharacteristic(U('b1'));
  const atRx=await s.getCharacteristic(U('b4'));
  const bgRx=await s.getCharacteristic(U('b2'));
  await atRx.startNotifications();
  atRx.addEventListener('characteristicvaluechanged',e=>{
    onAT(new TextDecoder().decode(e.target.value).replace(/\0/g,''));
  });
  await bgRx.startNotifications();
  bgRx.addEventListener('characteristicvaluechanged',e=>{
    onBG(new Uint8Array(e.target.value.buffer,e.target.value.byteOffset,e.target.value.byteLength));
  });
  await sendAT('AT+SPS:AND');
  await sendAT('AT+MTU:512');
  await sendAT('AT+GBS?');
  await ambilData();
  log('Siap. Klik REFRESH buat scan2.');
 }catch(e){log('ERROR: '+e.message);}
};

$('health').onclick=scanData;

$('sync').onclick=async()=>{
 if(!atTx) return;
 await sendAT('AT+SUT:'+Math.floor(Date.now()/1000));
 await sendAT('AT+STZ:'+(-new Date().getTimezoneOffset()));
 log('Jam disinkron');
};

$('logBtn').onclick=()=>{
 const l=$('log');
 l.style.display=l.style.display==='block'?'none':'block';
};

$('copyBtn').onclick=async()=>{
 const teks=$('log').textContent;
 try{
   await navigator.clipboard.writeText(teks);
   $('copyBtn').textContent='LOG TERSALIN, PASTE KE CHAT';
 }catch(e){
   const ta=document.createElement('textarea');
   ta.value=teks;
   document.body.appendChild(ta);
   ta.select();
   document.execCommand('copy');
   ta.remove();
   $('copyBtn').textContent='LOG TERSALIN, PASTE KE CHAT';
 }
 setTimeout(()=>$('copyBtn').textContent='SALIN LOG',3000);
};
