/* Bar Fight: Neon — görünüm katmanı ve oyun akışı (modern neon bar kopyası; kurallar ve bölümler özgünle aynı).
   Kurallar core.js'te, bölümler levels.js'te (global). Bu dosya yalnız onları kullanır. */
(function(){
'use strict';

const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const W=540,H=960,STEP=0.3;
// Izgara bölüme göre değişir: 6x8'de hücre 80 (GX=30, GY=230), 7x10'da 64 (aynı dikey alan, yatayda ortalı).
// K = CS/80: dünya çizimindeki sabit piksel ölçüleri bununla çarpılır (6x8'de K=1, görünüm aynı kalır).
let GX=30,GY=230,CS=80,K=1,CH=96;
function setGrid(gw,gh){
  CS=Math.min(80,Math.floor(640/gh),Math.floor((W-60)/gw));K=CS/80;CH=96*K;
  GX=Math.round((W-gw*CS)/2);GY=230+Math.round((640-gh*CS)/2);
}
const HAS_CORE=typeof parseLevel==='function'&&typeof simulate==='function'&&typeof stepSim==='function'&&typeof LEVELS!=='undefined';

// ---------------------------------------------------------------- metinler
const TXT={
 tr:{play:'OYNA',levels:'BÖLÜMLER',level:'Bölüm',moves:'HAMLE',chaos:'KAOS',go:'GİT!',undo:'Geri Al',reset:'Sıfırla',
  settings:'AYARLAR',sound:'Ses',language:'Dil',unlockAll:'Tüm bölümleri aç',close:'TAMAM',loading:'Yükleniyor',
  needExit:'Rotayı kapıya kadar çiz',win:'KAÇTIN!',next:'Sonraki',retry:'Tekrar',levelsBtn:'Bölümler',
  failangry:'DAYAK YEDİN!',failangrySub:'Kızdırdığın biri yolunun üstündeydi.',
  failjam:'SIKIŞTIN!',failjamSub:'Müşteriyi itecek boş yer yoktu.',
  failguard:'YAKALANDIN!',failguardSub:'Koruma seni gördü.',
  failgoal:'KAPI KİLİTLİ!',failgoalSub:'Kapıdan çıkmadan önce hedefi tamamla.',
  failTip:'Rotayı değiştirip tekrar dene',
  rwGoal_fight:'Kapı kilitli: önce {n} kavga çıkar',rwGoal_anger:'Kapı kilitli: önce {n} müşteriyi kızdır',rwGoal_topple:'Kapı kilitli: önce {n} eşya devir',rwGoal_smash:'Kapı kilitli: önce {n} eşya kır',
  rwjam:'Sıkıştı: müşterinin gidecek yeri yok',rwangry:'Kızgın müşteri yolu kesiyor',rwguard:'Koruma seni görür',
  gfight:'Kavga',ganger:'Kızdır',gtopple:'Devir',gsmash:'Kır',
  sanger:'Kızan',sfight:'Kavga',stopple:'Devrilen',ssmash:'Kırılan',
  pAnger:'KIZDI!',pFight:'KAVGA!',pJoin:'MEYDAN KAVGASI!',pTopple:'DEVRİLDİ!',pSmash:'KIRILDI!',pTrip:'TÖKEZLEDİN',pLocked:'KİLİTLİ!',
  combo:'KAOS',newBest:'YENİ REKOR!',tapNext:'devam',score:'Kaos Puanı',keys:'H: ipuçları  ·  Enter: GİT  ·  R: sıfırla',
  allOpen:'Tüm bölümler açık',
  tut_draw1:'Parmağını kahramandan kapıya kadar sürükle',
  tut_draw2:'Yolundaki eşyalar savrulur. Oklar nereye düşeceğini gösterir',
  tut_draw3:"Hazırsan GİT'e bas!",
  tut_anger:'Müşteriye çarparsan savrulur ve KIZAR: +100',
  tut_fight:'Bir müşteriyi diğerinin üstüne at: KAVGA! +300',
  tut_hazard:'Dikkat! Kızdırdığın biri yoluna düşerse dayak yersin. Kırmızı ✕ görürsen rotanı değiştir',
  tut_goal:'Kapı kilitli! Önce hedefi tamamla',
  tut_smash:'Eşyayı duvara sıkıştır: KIRILIR! +75',
  tut_guard:"Korumanın kırmızı hattına girme! Araya eşya ya da müşteri iterek görüşünü kapat",
  tut_solve:'Çözüm: elin çizdiği yolu izle',tut_solveW:'Çözüm: önce ıslıkla parlayan müşteriyi çağır, sonra elin yolunu izle',
  whistle:'Islık',whistlePick:'Çağırmak için parlayan müşteriye dokun',rwwhistle:'Islık bu müşteriyi çağıramaz',
  failwhistle:'ISLIK OLMADI!',failwhistleSub:'Bu müşteri çağrılamaz.',
  pChain:'ZİNCİR',pBoom:'BUM!',pHic:'HIK!',usta:'USTA',sboom:'Patlama',schain:'Zincir',
  introNew:'YENİ!',introTap:'devam ▸',
  intro_drunk_t:'SARHOŞ',intro_drunk:'İtilince bir hücre daha kayar',
  intro_keg_t:'GAZ TÜPÜ',intro_keg:'Patlar, etrafını savurur',
  intro_whistle_t:'ISLIK',intro_whistle:'Bir müşteriyi kendine çağır (bölümde bir kez, rotadan önce)'},
 en:{play:'PLAY',levels:'LEVELS',level:'Level',moves:'MOVES',chaos:'CHAOS',go:'GO!',undo:'Undo',reset:'Reset',
  settings:'SETTINGS',sound:'Sound',language:'Language',unlockAll:'Unlock all levels',close:'OK',loading:'Loading',
  needExit:'Draw your route to the door',win:'ESCAPED!',next:'Next',retry:'Retry',levelsBtn:'Levels',
  failangry:'KNOCKED OUT!',failangrySub:'An angry customer was in your way.',
  failjam:'STUCK!',failjamSub:'There was no room to shove him.',
  failguard:'BUSTED!',failguardSub:'The bouncer spotted you.',
  failgoal:'DOOR LOCKED!',failgoalSub:'Complete the goal before you leave.',
  failTip:'Try a different route',
  // _n: n>1 için çoğul biçim (yalnız EN; failReason seçer)
  rwGoal_fight:'Door locked: start a fight first',rwGoal_fight_n:'Door locked: start {n} fights first',
  rwGoal_anger:'Door locked: anger a customer first',rwGoal_anger_n:'Door locked: anger {n} customers first',
  rwGoal_topple:'Door locked: knock something over first',rwGoal_topple_n:'Door locked: knock over {n} things first',
  rwGoal_smash:'Door locked: smash something first',rwGoal_smash_n:'Door locked: smash {n} things first',
  rwjam:'Stuck: no room to shove him',rwangry:'An angry customer blocks your way',rwguard:'The bouncer will see you',
  gfight:'Fight',ganger:'Anger',gtopple:'Topple',gsmash:'Smash',
  sanger:'Angered',sfight:'Fights',stopple:'Toppled',ssmash:'Smashed',
  pAnger:'ANGRY!',pFight:'FIGHT!',pJoin:'BRAWL!',pTopple:'TOPPLED!',pSmash:'SMASHED!',pTrip:'TRIPPED!',pLocked:'LOCKED!',
  combo:'CHAOS',newBest:'NEW BEST!',tapNext:'next',score:'Chaos Score',keys:'H: hints  ·  Enter: GO  ·  R: reset',
  allOpen:'All levels unlocked',
  tut_draw1:'Drag from your hero to the door',
  tut_draw2:'Anything in your way gets shoved. Arrows show where it lands',
  tut_draw3:'Ready? Tap GO!',
  tut_anger:'Bump a customer and he gets ANGRY! +100',
  tut_fight:'Shove one customer into another: FIGHT! +300',
  tut_hazard:'Careful! An angry customer in your path knocks you out. See a red ✕? Change your route',
  tut_goal:'The door is locked! Complete the goal first',
  tut_smash:'Shove furniture into a wall: SMASHED! +75',
  tut_guard:"Avoid the bouncer's red line! Shove something in to block it",
  tut_solve:'Solution: follow the hand',tut_solveW:'Solution: whistle the glowing customer, then follow the hand',
  whistle:'Whistle',whistlePick:'Tap a glowing customer to call him',rwwhistle:"The whistle can't reach this customer",
  failwhistle:'NO WHISTLE!',failwhistleSub:"That customer can't be called.",
  pChain:'CHAIN',pBoom:'BOOM!',pHic:'HIC!',usta:'MASTER',sboom:'Blasts',schain:'Chains',
  introNew:'NEW!',introTap:'continue ▸',
  intro_drunk_t:'DRUNK',intro_drunk:'Staggers one extra cell when shoved',
  intro_keg_t:'GAS TANK',intro_keg:'Explodes and blasts everything next to it',
  intro_whistle_t:'WHISTLE',intro_whistle:'Call one customer over (once per level, before you draw)'}
};

// ---------------------------------------------------------------- kayıt
const SAVE_KEY='barfight.neon.v1'; // özgün oyunun 'barfight.v1' kaydından ayrı
let save={stars:{},best:{},seen:{},unlockAll:false,muted:false,lang:null};
try{const s=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(s&&typeof s==='object')save=Object.assign(save,s);}catch(e){}
function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save));}catch(e){}}
// dil: ?lang=en|tr her şeyi ezer (kaydedilmez); yoksa kayıtlı seçim; o da yoksa tarayıcı dili (tr ile başlıyorsa TR, değilse EN)
const urlLang=(()=>{try{const q=(new URLSearchParams(location.search).get('lang')||'').toLowerCase();return q==='en'||q==='tr'?q:null;}catch(e){return null;}})();
const navLang=()=>{try{const l=String((navigator.languages&&navigator.languages[0])||navigator.language||'');return l.toLowerCase().indexOf('tr')===0?'tr':'en';}catch(e){return 'en';}};
let lang=urlLang||(save.lang==='en'||save.lang==='tr'?save.lang:navLang());
const T=k=>(TXT[lang][k]!=null?TXT[lang][k]:k);
document.documentElement.lang=lang;

// ---------------------------------------------------------------- görseller
const ASSETS=['bg.jpg','logo.webp','door.webp','hand.webp','cloud.webp','chair.webp','table.webp','barrel.webp','crate.webp',
  'hero.webp','hero_ko.webp','cust1.webp','cust2.webp','cust3.webp','cust4.webp',
  'cust1_angry.webp','cust2_angry.webp','cust3_angry.webp','cust4_angry.webp','guard.webp','guard_alert.webp','lock.webp',
  'dust1.webp','dust2.webp','dust3.webp','dust4.webp','limb1.webp','limb2.webp','limb3.webp','limb4.webp',
  'fx_hat.webp','fx_star.webp','fx_burst.webp','fx_mug.webp','cust5.webp','cust5_angry.webp','keg.webp','boom.webp','whistle.webp'];
const IMG={};let assetsDone=0;
function loadAssets(){
  ASSETS.forEach(f=>{
    const im=new Image(),key=f.replace(/\.\w+$/,'');
    let done=false;const fin=ok=>{if(done)return;done=true;if(ok&&im.naturalWidth>0){IMG[key]=im;roomKey='';}assetsDone++;};
    im.onload=()=>fin(true);im.onerror=()=>fin(false);
    setTimeout(()=>fin(false),8000);
    im.src='assets/'+f;
  });
}
let noSpr=false;
const SPR=k=>noSpr?null:(IMG[k]||null);
// Sprite yön varsayımı: görsel sağa bakıyorsa 1, sola bakıyorsa -1.
const FACING={hero:1,guard:1,cust:1};
// neon görseller özgünlerden daha uzun; boylar özgüne yakın kalsın diye genişlikler daraltıldı
const PROP_W={chair:58,table:68,barrel:56,crate:62,keg:54};
const custVar=e=>e.drunk?5:(e.id%4)+1; // sarhoş: cust5

// ---------------------------------------------------------------- ekran
let scale=1,dpr=1;
function resize(){
  scale=Math.min(innerWidth/W,innerHeight/H);
  dpr=Math.min(window.devicePixelRatio||1,3);
  cv.style.width=Math.round(W*scale)+'px';cv.style.height=Math.round(H*scale)+'px';
  cv.width=Math.max(1,Math.round(W*scale*dpr));cv.height=Math.max(1,Math.round(H*scale*dpr));
  ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);
  roomKey='';overlayLayer=null;
}
addEventListener('resize',resize);
const FONT=(px,w)=>(w||800)+' '+px+'px "Outfit",system-ui,-apple-system,"Segoe UI",sans-serif';
const cxOf=x=>GX+x*CS+CS/2,cyOf=y=>GY+y*CS+CS/2,feetOf=y=>GY+y*CS+CS/2+28*K;

// ---------------------------------------------------------------- ses
let AC=null,sfxAt=0; // sfxAt: yalnız kayıt aracının çevrimdışı ses üretiminde sıfırdan farklı
function audioOn(){
  if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){AC=null;}}
  if(AC&&AC.state==='suspended')AC.resume().catch(()=>{});
}
function tone(f,d,type,v,slide,delay){
  if(!AC||save.muted)return;
  try{const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+sfxAt+(delay||0);
  o.type=type||'square';o.frequency.setValueAtTime(f,n);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),n+d);
  g.gain.setValueAtTime(0.0001,n);g.gain.linearRampToValueAtTime(v||.06,n+.005);g.gain.exponentialRampToValueAtTime(.0001,n+d);
  o.connect(g);g.connect(AC.destination);o.start(n);o.stop(n+d+.02);}catch(e){}
}
function noise(d,v,fq,type,delay){
  if(!AC||save.muted)return;
  try{const n=AC.currentTime+sfxAt+(delay||0),len=Math.max(1,Math.floor(AC.sampleRate*d)),b=AC.createBuffer(1,len,AC.sampleRate),a=b.getChannelData(0);
  for(let i=0;i<len;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/len,1.5);
  const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
  s.buffer=b;f.type=type||'lowpass';f.frequency.value=fq||900;g.gain.value=v||.25;
  s.connect(f);f.connect(g);g.connect(AC.destination);s.start(n);}catch(e){}
}
const SFX={
  click:()=>tone(660,.05,'triangle',.06),
  tick:()=>tone(520+Math.random()*60,.045,'triangle',.05),
  undo:()=>tone(330,.05,'triangle',.045),
  nope:()=>{tone(180,.12,'square',.04,-40);},
  step:()=>noise(.045,.09,420),
  whoosh:()=>noise(.18,.12,1800,'bandpass'),
  thud:()=>{noise(.16,.4,650);tone(110,.16,'sine',.24,-60);},
  smash:()=>{noise(.32,.45,2800);tone(190,.2,'sawtooth',.08,-130);noise(.15,.25,5000,'highpass',.05);},
  anger:()=>{tone(290,.14,'sawtooth',.07,170);},
  fight:()=>{noise(.5,.42,1200);tone(160,.1,'square',.08);tone(220,.1,'square',.08,0,.09);tone(140,.14,'square',.08,0,.19);},
  pat:(lo,v)=>{v=v||1;noise(.06,.16*v,lo?520:1300);tone(lo?82:135,.08,'sine',.12*v,-45);}, // kavga bulutundan çıkan uzuv vuruşu
  trip:()=>tone(260,.2,'square',.06,-150),
  coin:()=>{const f=1300+Math.random()*200;tone(f,.05,'square',.03);tone(f*1.5,.09,'square',.03,0,.045);},
  go:()=>{tone(392,.09,'square',.06);tone(523,.14,'square',.06,0,.09);},
  win:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,.18,'square',.06,0,i*.11));},
  star:i=>{tone(700+i*180,.16,'triangle',.09,200);noise(.12,.18,4000,'highpass');},
  fail:()=>{noise(.25,.45,900);[330,262,196,131].forEach((f,i)=>tone(f,.2,'sawtooth',.06,0,.12+i*.13));},
  whistle:()=>{tone(1500,.25,'sine',.09,400);tone(1500,.3,'sine',.09,400,.26);},
  combo:n=>{[0,4,7,12].slice(0,Math.min(4,n+1)).forEach((s,i)=>tone(523*Math.pow(2,s/12),.1,'square',.05,0,i*.06));},
  locked:()=>{tone(140,.08,'square',.08);tone(120,.12,'square',.08,0,.1);noise(.1,.3,1500);},
  boom:()=>{noise(.95,.75,360);noise(.4,.45,1500);tone(72,.65,'sine',.38,-42);tone(150,.28,'sawtooth',.09,-110);noise(.55,.22,4200,'highpass',.05);},
  call:()=>{tone(1350,.13,'sine',.085,750);tone(2050,.3,'sine',.085,-900,.16);}, // kısa ıslık (müşteri çağırma)
  hic:()=>{tone(430,.07,'triangle',.07,260);tone(300,.09,'sine',.05,-80,.07);},
  stumble:()=>noise(.06,.12,500)
};
// kayıt aracı için SFX günlüğü: sfxLog doluyken her çağrı {ad, argümanlar, sfxLog.now} olarak yazılır; normal oyunda kapalı
let sfxLog=null;const SFX_RAW=Object.assign({},SFX);
for(const k in SFX_RAW)SFX[k]=function(){if(sfxLog)sfxLog.push({n:k,a:[].slice.call(arguments),at:sfxLog.now||0});return SFX_RAW[k].apply(null,arguments);};

// ---------------------------------------------------------------- yardımcılar
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,k)=>a+(b-a)*k;
const easeOut=k=>1-Math.pow(1-k,3);
const easeOutBack=k=>{const c=1.70158;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2);};
const same=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1];
function hexRgb(h){h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return [n>>16&255,n>>8&255,n&255];}
function shade(h,k){const c=hexRgb(h);return 'rgb('+c.map(v=>Math.round(k>0?v+(255-v)*k:v*(1+k))).join(',')+')';}
function rr(x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function starPath(x,y,r,inner){ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*(inner||.47):r;ctx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}ctx.closePath();}
function star(x,y,r,fill,stroke,lw){starPath(x,y,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||2;ctx.lineJoin='round';ctx.stroke();}}
function goldStar(x,y,r,on){
  if(!on){star(x,y,r,'rgba(255,255,255,.07)','rgba(200,190,255,.38)',Math.max(1.5,r*.1));return;}
  const g=ctx.createLinearGradient(0,y-r,0,y+r);g.addColorStop(0,'#fff3a0');g.addColorStop(.5,'#ffd23f');g.addColorStop(1,'#f39a12');
  ctx.save();ctx.shadowColor='rgba(255,210,63,.6)';ctx.shadowBlur=r*.7;star(x,y,r,g,'#c27400',Math.max(1.5,r*.11));ctx.restore();
  starPath(x-r*.12,y-r*.2,r*.42);ctx.fillStyle='rgba(255,255,255,.45)';ctx.fill();
}
function txt(s,x,y,px,fill,o){
  o=o||{};ctx.font=FONT(px,o.w);ctx.textAlign=o.align||'center';ctx.textBaseline='middle';
  if(o.shadow){ctx.fillStyle=o.shadow;ctx.fillText(s,x,y+px*.09+1);}
  if(o.stroke){ctx.lineJoin='round';ctx.lineWidth=o.sw||Math.max(3,px*.22);ctx.strokeStyle=o.stroke;ctx.strokeText(s,x,y);}
  ctx.fillStyle=fill;ctx.fillText(s,x,y);
}
function wrap(s,maxW,px,w){
  ctx.font=FONT(px,w);const words=String(s).split(' '),lines=[];let cur='';
  for(const wd of words){const tst=cur?cur+' '+wd:wd;if(ctx.measureText(tst).width>maxW&&cur){lines.push(cur);cur=wd;}else cur=tst;}
  if(cur)lines.push(cur);return lines;
}
function fitPx(s,maxW,px,w){ctx.font=FONT(px,w);let p=px;while(p>10&&ctx.measureText(s).width>maxW){p-=1;ctx.font=FONT(p,w);}return p;}

// ---------------------------------------------------------------- neon arayüz yardımcıları
// koyu lacivert/mor yarı saydam "cam" paneller, ince neon kenar, hafif dış parlama
const NEON={mag:'#ff3ea5',cyan:'#2ee6ff',yel:'#ffd23f',red:'#ff3e5e',green:'#2fe39a',violet:'#8b6bff',ink:'#0c0a24',txt:'#f4f1ff',sub:'#b9b3e0'};
function rgba(h,a){const c=hexRgb(h);return 'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')';}
function glassPanel(x,y,w,h,r,o){
  o=o||{};const col=o.border||NEON.cyan;
  ctx.save();
  if(o.glow!==false){ctx.shadowColor=rgba(col,o.ga||.55);ctx.shadowBlur=o.blur||22;}
  rr(x,y,w,h,r);const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,o.top||'rgba(34,26,80,.9)');g.addColorStop(1,o.bot||'rgba(12,10,34,.94)');ctx.fillStyle=g;ctx.fill();
  ctx.shadowBlur=0;ctx.shadowColor='rgba(0,0,0,0)';
  const hh=Math.min(h*.4,56);rr(x+2,y+2,w-4,hh,Math.max(2,r-2));const hl=ctx.createLinearGradient(0,y,0,y+hh);hl.addColorStop(0,'rgba(255,255,255,.08)');hl.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=hl;ctx.fill();
  rr(x,y,w,h,r);ctx.lineWidth=o.lw||2;
  if(o.grad){const sg=ctx.createLinearGradient(x,y,x+w,y+h);sg.addColorStop(0,NEON.mag);sg.addColorStop(1,NEON.cyan);ctx.strokeStyle=sg;}else ctx.strokeStyle=col;
  ctx.stroke();
  ctx.restore();
}
function neonLine(x0,y0,x1,y1,col,lw){
  ctx.save();ctx.lineCap='round';ctx.shadowColor=col;ctx.shadowBlur=10;ctx.strokeStyle=col;ctx.lineWidth=lw||2;
  ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();ctx.restore();
}

// ---------------------------------------------------------------- düğmeler
let buttons=[];const pressT={};let hoverId=null;
function btn(id,x,y,w,h,o,fn){
  o=o||{};const on=o.on!==false;
  buttons.push({id,x,y,w,h,fn,on});
  const pk=pressT[id]!=null?Math.max(0,1-(rt-pressT[id])/.18):0;
  const sc=(1-.09*Math.sin(pk*Math.PI))*(o.pulse||1);
  const col=o.color||NEON.mag,ghost=!!o.ghost;
  ctx.save();ctx.translate(x+w/2,y+h/2);ctx.scale(sc,sc);ctx.translate(-w/2,-h/2);
  if(!on)ctx.globalAlpha*=.42;
  const r=o.round?Math.min(w,h)/2:(o.r||16);
  // gövde + dış parlama (glow verilmişse nabız gibi atar)
  ctx.save();
  if(on){ctx.shadowColor=o.glow||rgba(col,ghost?.45:.55);ctx.shadowBlur=o.glow?22+8*Math.sin(rt*5):(ghost?10:14);}
  rr(0,0,w,h,r);const g=ctx.createLinearGradient(0,0,0,h);
  if(ghost){g.addColorStop(0,'rgba(38,30,88,.94)');g.addColorStop(1,'rgba(16,12,44,.96)');}
  else{g.addColorStop(0,shade(col,.04));g.addColorStop(1,shade(col,-.34));}
  ctx.fillStyle=g;ctx.fill();ctx.restore();
  rr(3,3,w-6,Math.max(6,h*.42),Math.max(3,r-3));ctx.fillStyle='rgba(255,255,255,'+(ghost?.06:.1)+')';ctx.fill();
  rr(1,1,w-2,h-2,Math.max(2,r-1));ctx.lineWidth=2;ctx.strokeStyle=ghost?col:shade(col,.5);ctx.stroke();
  const ic=ghost?shade(col,.6):'#fff',tsh='rgba(8,6,24,.45)';
  const wide=o.icon&&o.label&&w>=200;
  if(wide){const px=o.px||28;ctx.font=FONT(px);const lw=ctx.measureText(o.label).width,isz=h*.5,tot=isz+12+lw,x0=w/2-tot/2;
    icon(o.icon,x0+isz/2,h/2+1,isz,ic);txt(o.label,x0+isz+12+lw/2,h/2+1,px,'#fff',{shadow:tsh});}
  else if(o.img&&SPR(o.img)){const im=SPR(o.img),isz=o.isz||Math.min(w,h)*.6,iy=o.label?h*.4:h/2;ctx.drawImage(im,w/2-isz/2,iy-isz/2,isz,isz*im.height/im.width);}
  else if(o.icon){const isz=o.isz||Math.min(w,h)*.46;icon(o.icon,w/2,o.label?h*.4:h/2+1,isz,ic);}
  if(o.label&&!wide){const px=o.px||26;const ly=(o.icon||o.img)?h*.78:h/2+1;if(o.img&&!o.icon)o=Object.assign({},o,{icon:'img'});txt(o.label,w/2,ly,o.icon?Math.min(px,15):fitPx(o.label,w-20,px),ghost&&o.icon?'#e8e4ff':'#fff',{shadow:tsh});}
  ctx.restore();
}
function icon(name,x,y,s,col){
  ctx.save();ctx.translate(x,y);ctx.lineCap='round';ctx.lineJoin='round';
  const sw=s*.17,HOLE='rgba(14,11,40,.95)';
  // düz neon simgeler: kalın koyu kontur yok, rengin kendisiyle hafif parlama
  ctx.shadowColor=rgba(col.length===7&&col[0]==='#'?col:'#ffffff',.5);ctx.shadowBlur=6;
  const stroke2=(fn)=>{ctx.strokeStyle=col;ctx.lineWidth=sw;fn();ctx.stroke();};
  const fill2=(fn)=>{fn();ctx.fillStyle=col;ctx.fill();};
  if(name==='back'){stroke2(()=>{ctx.beginPath();ctx.moveTo(s*.18,-s*.4);ctx.lineTo(-s*.22,0);ctx.lineTo(s*.18,s*.4);});}
  else if(name==='next'){fill2(()=>{ctx.beginPath();ctx.moveTo(-s*.3,-s*.42);ctx.lineTo(s*.42,0);ctx.lineTo(-s*.3,s*.42);ctx.closePath();});}
  else if(name==='undo'){stroke2(()=>{ctx.beginPath();ctx.arc(s*.05,s*.08,s*.34,Math.PI*1.05,Math.PI*2.35);});
    fill2(()=>{ctx.beginPath();ctx.moveTo(-s*.5,-s*.12);ctx.lineTo(-s*.1,-s*.18);ctx.lineTo(-s*.36,s*.2);ctx.closePath();});}
  else if(name==='reset'||name==='retry'){stroke2(()=>{ctx.beginPath();ctx.arc(0,0,s*.36,-Math.PI*.35,Math.PI*1.45);});
    fill2(()=>{const a=-Math.PI*.35,px=Math.cos(a)*s*.36,py=Math.sin(a)*s*.36;ctx.beginPath();ctx.moveTo(px+s*.2,py-s*.12);ctx.lineTo(px+s*.02,py+s*.24);ctx.lineTo(px-s*.2,py-s*.06);ctx.closePath();});}
  else if(name==='gear'){fill2(()=>{ctx.beginPath();for(let i=0;i<16;i++){const a=i/16*Math.PI*2,q=i%2?s*.42:s*.31;ctx.lineTo(Math.cos(a-.12)*q,Math.sin(a-.12)*q);ctx.lineTo(Math.cos(a+.12)*q,Math.sin(a+.12)*q);}ctx.closePath();});
    ctx.shadowBlur=0;ctx.beginPath();ctx.arc(0,0,s*.13,0,7);ctx.fillStyle=HOLE;ctx.fill();}
  else if(name==='grid'){for(let i=0;i<4;i++){const gx=(i%2?1:-1)*s*.2,gy=(i<2?-1:1)*s*.2;fill2(()=>{rr(gx-s*.15,gy-s*.15,s*.3,s*.3,s*.06);});}}
  else if(name==='lock'){stroke2(()=>{ctx.beginPath();ctx.arc(0,-s*.12,s*.22,Math.PI,0);ctx.lineTo(s*.22,0);ctx.moveTo(-s*.22,0);ctx.lineTo(-s*.22,-s*.12);});
    fill2(()=>{rr(-s*.34,-s*.04,s*.68,s*.5,s*.08);});ctx.shadowBlur=0;ctx.fillStyle=HOLE;ctx.beginPath();ctx.arc(0,s*.18,s*.07,0,7);ctx.fill();}
  else if(name==='unlock'){stroke2(()=>{ctx.beginPath();ctx.arc(s*.2,-s*.18,s*.2,Math.PI,0);});
    fill2(()=>{rr(-s*.34,-s*.04,s*.68,s*.5,s*.08);});}
  else if(name==='help'){txt('?',0,s*.04,s*1.0,col,{});}
  else if(name==='check'){stroke2(()=>{ctx.beginPath();ctx.moveTo(-s*.32,0);ctx.lineTo(-s*.08,s*.26);ctx.lineTo(s*.36,-s*.28);});}
  else if(name==='fist'){fill2(()=>{rr(-s*.34,-s*.26,s*.62,s*.52,s*.16);});ctx.shadowBlur=0;ctx.strokeStyle=HOLE;ctx.lineWidth=2;for(let i=1;i<4;i++){ctx.beginPath();ctx.moveTo(-s*.34+i*s*.155,-s*.26);ctx.lineTo(-s*.34+i*s*.155,0);ctx.stroke();}}
  else if(name==='anger'){angerMark(0,0,s*.5,1);}
  else if(name==='chair'){stroke2(()=>{ctx.beginPath();ctx.moveTo(-s*.22,-s*.4);ctx.lineTo(-s*.22,s*.4);ctx.moveTo(-s*.22,0);ctx.lineTo(s*.26,0);ctx.lineTo(s*.26,s*.4);});}
  else if(name==='smash'){stroke2(()=>{ctx.beginPath();ctx.moveTo(-s*.3,-s*.3);ctx.lineTo(-s*.05,-s*.02);ctx.lineTo(-s*.2,s*.08);ctx.lineTo(s*.3,s*.34);ctx.moveTo(s*.32,-s*.3);ctx.lineTo(s*.08,-s*.06);});}
  else if(name==='sound'||name==='mute'){fill2(()=>{ctx.beginPath();ctx.moveTo(-s*.4,-s*.14);ctx.lineTo(-s*.18,-s*.14);ctx.lineTo(s*.08,-s*.38);ctx.lineTo(s*.08,s*.38);ctx.lineTo(-s*.18,s*.14);ctx.lineTo(-s*.4,s*.14);ctx.closePath();});
    if(name==='sound')stroke2(()=>{ctx.beginPath();ctx.arc(s*.1,0,s*.3,-.8,.8);});else stroke2(()=>{ctx.beginPath();ctx.moveTo(s*.2,-s*.18);ctx.lineTo(s*.46,s*.18);ctx.moveTo(s*.46,-s*.18);ctx.lineTo(s*.2,s*.18);});}
  ctx.restore();
}
function lockIcon(x,y,s,col){ // pirinç kilit sprite'ı, yoksa vektör
  const img=SPR('lock');
  if(img){const h=s*1.15,w=h*img.width/img.height;ctx.drawImage(img,x-w/2,y-h/2,w,h);}
  else icon('lock',x,y,s,col||'#ffd23f');
}
function angerMark(x,y,r,a){
  ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a;ctx.lineCap='round';
  for(let i=0;i<4;i++){ctx.save();ctx.rotate(i*Math.PI/2+Math.PI/4);
    ctx.beginPath();ctx.moveTo(r*.25,-r*.55);ctx.quadraticCurveTo(r*.25,-r*.25,r*.55,-r*.25);
    ctx.strokeStyle='#fff';ctx.lineWidth=r*.42;ctx.stroke();ctx.strokeStyle='#e8231a';ctx.lineWidth=r*.24;ctx.stroke();ctx.restore();}
  ctx.restore();
}

// ---------------------------------------------------------------- durum
let screen='loading',modal=null,trans=null,rt=0,t=0,loadStart=0,fontReady=false;
let fLblT=0,li=0,L=null,st=null,route=[],preview=null,phase='draw',run=null,vis={},failKind=null,phaseT=0,failInfo=null;
let parts=[],popups=[],coins=[],later=[],uiParts=[];
let shake=0,flash=0,flashCol='255,60,40',hitstop=0,slowT=0,toast=null;
let hudTarget=0,hudShown=0,hudBump=0,movesBump=0,lastMoves=-1,combo=0,lastEvStep=-9,comboFx=null;
let winStars=0,newBest=false,panelT=0,hintsHidden=false,tut=null,lastPrevFail=null,doorOpenT=-1,lockShakeT=-9,lungeT=-9,lungeDir=[0,-1],tripT=-9;
let roomKey='',roomLayer=null,overlayLayer=null;
let brawls={}; // kavga bulutları: anahtar -> {t0,n,growT,seed,until}
let blasts=[]; // patlama sprite'ları: {x,y,t0,s}
// ıslık: whistleId = rota öncesi çağrılan müşteri (yoksa null); whistleMode = seçim hâli; wOpts = geçerli müşteri id'leri
let whistleId=null,whistleMode=false,wOpts=[],whistleBtn=null,intro=null;

function unlocked(i){return save.unlockAll||i===0||(save.stars[i-1]|0)>0||(save.stars[i]|0)>0;}
function nextLevelIdx(){for(let i=0;i<LEVELS.length;i++)if(!(save.stars[i]>0))return unlocked(i)?i:-1;return -1;}
const isUsta=l=>!!(l&&l.tier==='usta');
const hasHelp=()=>!!(L&&(L.tut||isUsta(L)));
// bölümün ıslık çözümü: L.bestWhistle, yoksa (bir kez) çözücüden
function bestWhistleOf(l){
  if(!l.whistle)return null;
  if(l.bestWhistle!==undefined)return l.bestWhistle;
  if(l._bw===undefined){try{const r=solve(l);l._bw=r.whistle==null?null:r.whistle;if(!l.best&&r.route)l.best=r.route;}catch(e){l._bw=null;}}
  return l._bw;
}

function loadLevel(i,opts){
  li=((i%LEVELS.length)+LEVELS.length)%LEVELS.length;L=LEVELS[li];st=parseLevel(L);setGrid(st.w,st.h);
  wOpts=L.whistle?whistleOptions(L):[];whistleMode=false;whistleId=null;
  const kw=opts&&opts.keepWhistle!=null?opts.keepWhistle:null;
  if(kw!=null&&L.whistle&&applyWhistle(st,kw))whistleId=kw;
  route=(opts&&opts.keepRoute)?opts.keepRoute.map(c=>c.slice()):[st.start.slice()];
  preview=simulate(L,route,{whistle:whistleId});lastPrevFail=preview.fail;phase='draw';run=null;
  resetVis();
  parts=[];popups=[];coins=[];later=[];uiParts=[];blasts=[];shake=0;flash=0;hitstop=0;slowT=0;failKind=null;toast=null;failInfo=null;
  hudTarget=hudShown=0;combo=0;lastEvStep=-9;comboFx=null;doorOpenT=-1;lockShakeT=-9;lungeT=-9;tripT=-9;lastMoves=-1;
  roomKey='';
  tut=null;intro=null;
  if(L.tut&&!save.seen[li])openTut();
  if(isUsta(L)&&!save.seen[li]){const it=introItems(li);if(it.length)intro={items:it,t0:rt};}
}
// yeni mekaniği ilk kez gösteren usta bölümünde tanıtım kartı
function introItems(i){
  const first=f=>LEVELS.findIndex(f)===i;
  const it=[];
  if(first(l=>l.map.some(r=>r.indexOf('D')>=0)))it.push('drunk');
  if(first(l=>l.map.some(r=>r.indexOf('X')>=0)))it.push('keg');
  if(first(l=>!!l.whistle))it.push('whistle');
  return it;
}
function closeIntro(){if(!intro)return;intro=null;save.seen[li]=1;persist();}
function resetVis(){brawls={};vis={};st.ents.forEach(e=>{vis[e.id]={q:[],reactAt:0,land:-9,hidden:false,tsign:(e.id%2?1:-1),smash:null,goneAt:null};});}
// hareket kuyruğu: her parça {kind:'fly'|'stagger'|'walk',fx,fy,tx,ty,t0,dur,...}; sırayla oynar
function addSeg(v,s){if(!v)return;v.q.push(s);v.q.sort((a,b)=>a.t0-b.t0);}
function segAt(v){
  if(!v||!v.q||!v.q.length)return null;
  while(v.q.length&&t>=v.q[0].t0+v.q[0].dur)v.q.shift();
  return v.q[0]||null;
}
const tip=()=>route[route.length-1];
const atExit=()=>same(tip(),st.exit);
function refresh(){
  preview=simulate(L,route,{whistle:whistleId});
  if(preview.fail&&preview.fail!==lastPrevFail){SFX.nope();}
  if(preview.fail!==lastPrevFail)fLblT=rt;
  lastPrevFail=preview.fail;
  if(tut&&tut.kind==='draw'){
    if(atExit()&&tut.step===0){tut.step=1;tut.stepT=rt;}
    else if(!atExit()&&tut.step>0){tut.step=0;tut.stepT=rt;}
  }
}

// ---------------------------------------------------------------- ıslık
function whistleWalk(id,from,to,dur){
  const v=vis[id];if(!v)return;v.q=[];
  addSeg(v,{kind:'walk',fx:cxOf(from[0]),fy:feetOf(from[1]),tx:cxOf(to[0]),ty:feetOf(to[1]),t0:t,dur:dur||.5});
}
function noteFx(x,y,n){
  for(let i=0;i<n;i++)popups.push({x:x+(i-(n-1)/2)*22*K+(Math.random()-.5)*8,y:y-(i%2)*10*K,text:i%2?'♫':'♪',color:'#bff4ff',t0:t+i*.09,size:Math.round(30*K+6),life:.9,rot:(Math.random()-.5)*.5,delay:0});
}
// ıslığı uygula (seçim hâlinden ya da kancadan). Rota varsa sıfırlanır.
function doWhistle(id){
  if(!L.whistle||screen!=='game'||phase!=='draw'||whistleId!=null)return false;
  const ev=applyWhistle(st,id);if(!ev)return false;
  whistleId=id;whistleMode=false;pressT.whistle=rt;
  if(route.length>1)route=[st.start.slice()];
  whistleWalk(id,ev.from,ev.to);
  SFX.call();
  noteFx(cxOf(st.start[0]),feetOf(st.start[1])-CH*1.05,2);
  later.push({at:t+.12,fn:()=>{noteFx(cxOf(ev.from[0]),feetOf(ev.from[1])-CH*1.05,3);}});
  later.push({at:t+.5,fn:()=>{dust(cxOf(ev.to[0]),feetOf(ev.to[1]),4,24*K);}});
  refresh();
  return true;
}
function undoWhistle(){
  if(whistleId==null)return false;
  const id=whistleId,e=st.ents.find(x=>x.id===id),from=e?[e.x,e.y]:null;
  whistleId=null;whistleMode=false;
  st=parseLevel(L);resetVis();
  const e0=st.ents.find(x=>x.id===id);
  if(from&&e0)whistleWalk(id,from,[e0.x,e0.y],.35);
  refresh();
  return true;
}
function toggleWhistleMode(){
  if(!L.whistle||phase!=='draw'||whistleId!=null||!wOpts.length)return;
  whistleMode=!whistleMode;wmT=rt;
}
let wmT=0;
// ıslık seçim hâli: geçerli müşteriler aydınlık, gidecekleri hücre soluk okla
function drawWhistleMode(){
  if(phase!=='draw'||!whistleMode)return;
  const ops=[];
  for(const id of wOpts){const e=st.ents.find(x=>x.id===id),to=e&&whistleTarget(st,id);if(to)ops.push({e,to});}
  const a=clamp((rt-wmT)/.2,0,1),R=CS*.66;
  ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);
  for(const o of ops){const x=cxOf(o.e.x),y=cyOf(o.e.y)-10*K;ctx.moveTo(x+R,y);ctx.arc(x,y,R,0,Math.PI*2,true);}
  ctx.fillStyle='rgba(6,3,22,'+(.58*a)+')';ctx.fill('evenodd');ctx.restore();
  ctx.save();ctx.globalAlpha=a;
  for(const o of ops){
    const x=cxOf(o.e.x),y=cyOf(o.e.y)-10*K,tx=cxOf(o.to[0]),ty=cyOf(o.to[1]);
    // hedef hücre
    rr(GX+o.to[0]*CS+8*K,GY+o.to[1]*CS+8*K,CS-16*K,CS-16*K,12*K);ctx.fillStyle='rgba(150,230,255,.16)';ctx.fill();
    ctx.strokeStyle='rgba(170,235,255,.55)';ctx.lineWidth=2*K;ctx.setLineDash([5*K,5*K]);ctx.stroke();ctx.setLineDash([]);
    // soluk ok
    const dx=Math.sign(tx-x),dy=Math.sign(ty-(y+10*K)),ax=x+dx*CS*.3,ay=y+10*K+dy*CS*.3,bx=tx-dx*CS*.12,by=ty-dy*CS*.12;
    ctx.save();ctx.globalAlpha*=.75;ctx.lineCap='round';ctx.strokeStyle='rgba(200,245,255,.9)';ctx.lineWidth=6*K;
    ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke();
    ctx.translate(bx,by);ctx.rotate(Math.atan2(by-ay,bx-ax));ctx.scale(K,K);ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-6,-10);ctx.lineTo(-6,10);ctx.closePath();ctx.fillStyle='rgba(200,245,255,.95)';ctx.fill();ctx.restore();
    // halka
    const pr=R*(.92+.06*Math.sin(rt*6+o.e.id));
    ctx.beginPath();ctx.arc(x,y,pr,0,7);ctx.strokeStyle='rgba(255,226,90,.95)';ctx.lineWidth=4*K;ctx.setLineDash([10*K,7*K]);ctx.lineDashOffset=-rt*30;ctx.stroke();ctx.setLineDash([]);
  }
  // kovboyun üstünde ıslık
  const im=SPR('whistle'),hx=cxOf(st.start[0]),hy=feetOf(st.start[1])-CH*1.12+Math.sin(rt*5)*3*K;
  if(im){const s=CS*.5;ctx.drawImage(im,hx-s/2,hy-s/2,s,s);}
  ctx.restore();
}

// ---------------------------------------------------------------- tutorial
function openTut(){
  if(!L.tut&&!isUsta(L))return;
  const bw=bestWhistleOf(L);
  let evs=[];try{if(L.best){const sm=simulate(L,L.best,{whistle:bw});evs=[].concat(...sm.steps.map(s=>s.ev));}}catch(e){}
  tut={kind:L.tut||'solve',step:0,stepT:rt,t0:rt,touched:false,handT0:rt,evs,bw};
}
function tutText(){
  if(!tut)return '';
  if(tut.kind==='solve')return T(L.whistle?'tut_solveW':'tut_solve');
  if(tut.kind==='draw')return T('tut_draw'+(tut.step+1));
  return T('tut_'+tut.kind);
}
function tutSpot(){
  if(!tut)return null;
  const k=tut.kind;
  if(k==='solve')return null;
  const evs=tut.evs||[];
  const cell=c=>({x:cxOf(c[0]),y:cyOf(c[1])-10*K,r:58*K});
  if(k==='draw'){
    if(tut.step===0)return cell(st.start);
    if(tut.step===1){const e=(preview.steps.length?[].concat(...preview.steps.map(s=>s.ev)):[]).find(e=>e.k==='push');if(e)return {x:(cxOf(e.from[0])+cxOf(e.to[0]))/2,y:(cyOf(e.from[1])+cyOf(e.to[1]))/2-10,r:90};return null;}
    return {x:390,y:914,r:110};
  }
  if(k==='goal')return {x:cxOf(st.exit[0]),y:GY-50,r:70};
  if(k==='guard'){const g=st.ents.find(e=>e.type==='guard');if(g)return cell([g.x,g.y]);}
  if(k==='smash'){const e=evs.find(e=>e.k==='smash');if(e)return cell(e.at);}
  if(k==='fight'){const e=evs.find(e=>e.k==='push'&&e.kind==='fight');if(e)return {x:(cxOf(e.from[0])+cxOf(e.to[0]))/2,y:(cyOf(e.from[1])+cyOf(e.to[1]))/2-10,r:100};}
  if(k==='anger'){const e=evs.find(e=>e.k==='push'&&e.kind==='anger');if(e)return cell(e.from);}
  const c=st.ents.find(e=>e.type==='cust');
  return c?cell([c.x,c.y]):cell(st.start);
}
function tutTouched(){if(tut&&!tut.touched){tut.touched=true;}}
function closeTut(){if(tut){save.seen[li]=1;persist();}tut=null;}

// ---------------------------------------------------------------- efektler
function spawn(p){parts.push(Object.assign({t0:t,life:.6,x:0,y:0,vx:0,vy:0,g:700,rot:0,vr:0,size:6,color:'#fff',kind:'dot'},p));}
function burst(x,y,n,o){
  o=o||{};
  for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=(o.spd||200)*(.35+Math.random()*.8);
    const kind=o.kinds?o.kinds[i%o.kinds.length]:'dot';
    spawn({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.8-(o.up||120),life:(o.life||.6)*(.7+Math.random()*.6),
      color:(o.colors||['#fff'])[i%(o.colors||['#fff']).length],size:(o.size||6)*(.6+Math.random()*.8),kind,rot:Math.random()*6,vr:(Math.random()-.5)*16,g:kind==='dust'?-30:(o.g||700)});}
}
function dust(x,y,n,spread){for(let i=0;i<n;i++)spawn({x:x+(Math.random()-.5)*(spread||20),y:y-2,vx:(Math.random()-.5)*60,vy:-10-Math.random()*25,life:.45+Math.random()*.3,size:7+Math.random()*7,kind:'dust',g:-20,color:'rgba(215,215,255,'});}
function pop(x,y,text,color,size,o){popups.push(Object.assign({x,y,text,color:color||'#fff',t0:t,size:size||26,life:1.15,rot:(Math.random()-.5)*.16},o||{}));}
function addShake(n){shake=Math.max(shake,n);}
function doHitstop(ms){hitstop=Math.max(hitstop,ms/1000);}
function sendCoins(x,y,pts){
  if(pts<=0){hudTarget+=pts;hudBump=rt;return;}
  const n=clamp(Math.round(pts/50)+1,2,9),share=pts/n;let acc=0;
  for(let i=0;i<n;i++){
    const val=i===n-1?pts-acc:Math.round(share);acc+=val;
    coins.push({x0:x+(Math.random()-.5)*30,y0:y+(Math.random()-.5)*20,t0:rt+i*.055,dur:.55+Math.random()*.2,val,
      cx:x+(Math.random()-.5)*160,cy:y-90-Math.random()*80,spin:Math.random()*6});
  }
}
const HUD_COIN={x:350,y:27};

// ---------------------------------------------------------------- oyun akışı
function go(){
  if(screen!=='game'||phase!=='draw'||modal)return;
  if(!atExit()){toast={text:T('needExit'),t0:rt};SFX.nope();return;}
  if(tut){save.seen[li]=1;persist();tut=null;}
  closeIntro();whistleMode=false;
  st=parseLevel(L);if(whistleId!=null)applyWhistle(st,whistleId);resetVis();
  parts=[];popups=[];coins=[];blasts=[];hudTarget=hudShown=0;combo=0;lastEvStep=-9;
  phase='run';run={i:1,p:0,arrived:false};SFX.go();pressT.go=rt;
}
function playerPx(){
  if(!run)return {x:cxOf(st.start[0]),y:feetOf(st.start[1])};
  const a=route[run.i-1],b=route[run.i]||a,p=clamp(run.p,0,1);
  return {x:lerp(cxOf(a[0]),cxOf(b[0]),p),y:lerp(feetOf(a[1]),feetOf(b[1]),p)};
}
// bir müşteri/eşya grubunun hücreye inişi: kind'e göre ses, sarsıntı, parçacık, yazı ve puan
function landFx(kind,tx,ty,pts,cell){
  dust(tx,ty,7,50*K);
  if(kind==='fight'){
    SFX.fight();doHitstop(90);slowT=.42;addShake(18);flash=.5;flashCol='255,240,200';
    brawlStart(cell);
    burst(tx,ty-40*K,16,{colors:['#ffd23f','#fff','#ff3ea5'],kinds:['star','star','dot'],spd:300,size:7,up:160});
    burst(tx,ty-CS*.42,12,{colors:['rgba(215,215,255,'],kinds:['dust'],spd:CS*3.6,size:CS*.16,up:20,life:.55});
    pop(tx,ty-104*K,pts>PTS.fight-1?T('pFight'):T('pJoin'),'#ff4f8b',38);
  }else if(kind==='anger'){
    SFX.thud();SFX.anger();doHitstop(70);addShake(9);
    burst(tx,ty-30*K,10,{colors:['#fff','#ffb347','#ffd23f'],kinds:['star','dot'],spd:200});
    pop(tx,ty-100*K,T('pAnger'),'#ffa53a',30);
  }else if(kind==='move'){ // yalnız yer değiştirdi (zaten kızgın)
    SFX.thud();doHitstop(40);addShake(6);
  }else{
    SFX.thud();doHitstop(60);addShake(7);
    burst(tx,ty-12*K,10,{colors:['#ff6fd0','#2ee6ff','rgba(215,215,255,'],kinds:['chip','chip','dust'],spd:180,size:6});
    pop(tx,ty-92*K,T('pTopple'),'#ffa8e6',25);
  }
  if(pts){pop(tx,ty-(kind==='fight'?150:138)*K,(pts>0?'+':'')+pts,'#ffe066',30,{delay:.08});sendCoins(tx,ty-40*K,pts);}
}
const STAG=.6,FLY_B=.46,CHAIN_DT=.12;
// sarhoş sendelemesi: ilk inişten sonra yalpalayarak bir hücre daha
function staggerFx(e,t0){
  const fx=cxOf(e.from[0]),fy=feetOf(e.from[1]),tx=cxOf(e.to[0]),ty=feetOf(e.to[1]);
  const sg=e.ids[0]%2?1:-1;
  e.ids.forEach(id=>{addSeg(vis[id],{kind:'stagger',fx,fy,tx,ty,t0,dur:STAG,sg});vis[id].reactAt=Math.min(vis[id].reactAt,t0);});
  e.hit.forEach(id=>{vis[id].reactAt=t0+STAG;});
  later.push({at:t0,fn:()=>{SFX.hic();pop(fx,fy-CH*1.1,T('pHic'),'#d9f7a0',22,{life:.8});}});
  for(const q of [.3,.62])later.push({at:t0+STAG*q,fn:()=>{const x=lerp(fx,tx,q),y=lerp(fy,ty,q);SFX.stumble();dust(x,y,3,22*K);}});
  later.push({at:t0+STAG,fn:()=>{
    e.ids.forEach(id=>{vis[id].land=t;});e.hit.forEach(id=>{vis[id].land=t;});
    landFx(e.kind,tx,ty,e.pts,e.to);
  }});
}
// barut fıçısı patlaması (bt anında)
function boomFx(e,bt,n){
  const kv=vis[e.id];if(kv)kv.goneAt=bt;
  const x=cxOf(e.at[0]),y=feetOf(e.at[1]);
  e.smash.forEach(id=>{if(vis[id])vis[id].goneAt=bt;});
  for(const g of e.thrown){
    const fx=cxOf(g.from[0]),fy=feetOf(g.from[1]),tx=cxOf(g.to[0]),ty=feetOf(g.to[1]),inPlace=same(g.from,g.to);
    const dirx=Math.sign(g.to[0]-g.from[0])||Math.sign(g.from[0]-e.at[0])||1;
    g.ids.forEach((id,k)=>{addSeg(vis[id],{kind:'fly',fx,fy,tx,ty,t0:bt+k*.03,dur:FLY_B,h:(inPlace?50:92)*K+k*10*K,spin:dirx*(inPlace?.5:1.2+(k%2)*.4)});vis[id].reactAt=bt+FLY_B+k*.03;vis[id].tsign=dirx;});
    g.hit.forEach(id=>{if(vis[id])vis[id].reactAt=bt+FLY_B;});
    later.push({at:bt+FLY_B,fn:()=>{
      g.ids.forEach(id=>{vis[id].land=t;});g.hit.forEach(id=>{if(vis[id])vis[id].land=t;});
      landFx(g.kind,tx,ty,g.pts,g.to);
    }});
  }
  later.push({at:bt,fn:()=>{
    blasts.push({x,y:y-CS*.42,t0:t,s:1+(n>1?.12:0)});
    SFX.boom();doHitstop(95);addShake(28);flash=Math.max(flash,.6);flashCol='255,248,230';
    burst(x,y-CS*.4,26,{colors:['#ff3e5e','#d8dbe8','#8b6bff','#2ee6ff'],kinds:['chip','chip','chip','dot'],spd:420,size:8*K+2,up:240});
    burst(x,y-CS*.4,14,{colors:['#fff3a0','#ffb02e','#ff6a1a'],kinds:['dot'],spd:360,size:5,up:120,life:.45});
    burst(x,y-CS*.2,10,{colors:['rgba(170,160,220,'],kinds:['dust'],spd:CS*2.6,size:CS*.2,up:30,life:.8});
    for(const id of e.smash){const s=st.ents.find(z=>z.id===id);if(!s)continue;
      const sx=cxOf(s.x),sy=feetOf(s.y)-CS*.3;
      burst(sx,sy,14,{colors:['#ff6fd0','#2ee6ff','#8b6bff','rgba(215,215,255,'],kinds:['chip','chip','chip','dust'],spd:300,size:7*K+1,up:200});}
    const own=PTS.boom+e.smash.length*PTS.smash;
    if(n>1)pop(x,y-135*K,T('pChain')+' x'+n,'#ff6a2a',38,{life:1.3});
    else pop(x,y-135*K,T('pBoom'),'#ffb02e',42);
    pop(x,y-180*K,'+'+own,'#ffe066',27,{delay:.1});sendCoins(x,y-40*K,own);
  }});
}
function playEvents(evs,stepIdx){
  let scored=false;
  // olay sırası: push -> boom'lar -> stagger -> boom'lar; zamanlar ardışık
  let cur=t,chainN=0;const boomT={},landOn={};
  for(const e of evs){
    if(e.k==='push'){
      const fx=cxOf(e.from[0]),fy=feetOf(e.from[1]),tx=cxOf(e.to[0]),ty=feetOf(e.to[1]);
      const dirx=Math.sign(e.to[0]-e.from[0])||(Math.random()<.5?1:-1);
      e.ids.forEach((id,k)=>{const v=vis[id];addSeg(v,{kind:'fly',fx,fy,tx,ty,t0:t+k*.03,dur:.38,h:(54+k*10)*K,spin:dirx*(1+(k%2)*.5)});v.reactAt=t+.38+k*.03;v.tsign=dirx;});
      e.hit.forEach(id=>{vis[id].reactAt=t+.38;});
      SFX.whoosh();lungeT=t;lungeDir=[e.to[0]-e.from[0],e.to[1]-e.from[1]];
      dust(fx,fy,4,30*K);
      if(e.pts>0)scored=true;
      later.push({at:t+.38,fn:()=>{
        e.ids.forEach(id=>{vis[id].land=t;});e.hit.forEach(id=>{vis[id].land=t;});
        // yalnız barut fıçısı itildiyse "devrildi" yok (fıçı devrilmez, patlar)
        const kegOnly=!e.pts&&e.ids.every(id=>{const z=st.ents.find(q=>q.id===id);return z&&z.type==='keg';});
        landFx(kegOnly?'move':e.kind,tx,ty,e.pts,e.to);
      }});
      cur=t+.38;
    }else if(e.k==='stagger'){
      staggerFx(e,cur);cur+=STAG;if(e.pts>0)scored=true;
    }else if(e.k==='boom'){
      let bt=e.by==null&&cur>t?cur+.06:cur; // itilen fıçı: inişten hemen sonra
      if(e.by!=null&&boomT[e.by]!=null)bt=landOn[e.id]!=null?landOn[e.id]:boomT[e.by]+CHAIN_DT;
      chainN=e.by==null?1:chainN+1;
      boomT[e.id]=bt;
      for(const g of e.thrown)for(const h of g.hit)if(landOn[h]==null)landOn[h]=bt+FLY_B; // fırlayan müşteri fıçıya inerse
      boomFx(e,bt,chainN);scored=true;
    }else if(e.k==='smash'){
      cur=Math.max(cur,t+.2);
      const fx=cxOf(e.at[0]),fy=feetOf(e.at[1]);
      e.ids.forEach(id=>{const v=vis[id];v.smash={t0:t,dir:e.dir};v.reactAt=t+.2;});
      lungeT=t;lungeDir=e.dir;scored=true;
      later.push({at:t+.2,fn:()=>{
        e.ids.forEach(id=>{vis[id].hidden=true;});
        const bx=fx+e.dir[0]*CS*.4,by=fy-20*K+e.dir[1]*CS*.3;
        SFX.smash();doHitstop(80);addShake(12);
        burst(bx,by,22,{colors:['#ff6fd0','#2ee6ff','#8b6bff','rgba(215,215,255,'],kinds:['chip','chip','chip','dust'],spd:330,size:8,up:200});
        burst(bx,by,6,{colors:['#fff','#ffd23f'],kinds:['star'],spd:220});
        pop(bx,by-64*K,T('pSmash'),'#9ef0ff',30);pop(bx,by-102*K,'+'+e.pts,'#ffe066',30,{delay:.08});
        sendCoins(bx,by,e.pts);
      }});
    }else if(e.k==='trip'){
      const p=playerPx();
      SFX.trip();addShake(5);tripT=t;
      pop(p.x,p.y-104*K,T('pTrip'),'#ffd0d0',24);pop(p.x,p.y-140*K,''+e.pts,'#ff7b6b',28,{delay:.06});
      sendCoins(p.x,p.y,e.pts);dust(p.x,p.y,6,40*K);
    }else if(e.k==='jam'){
      e.ids.forEach(id=>{vis[id].reactAt=t;vis[id].land=t;});
    }
  }
  if(scored){
    combo=(lastEvStep===stepIdx-1)?combo+1:1;lastEvStep=stepIdx;
    if(combo>=2){const n=combo;later.push({at:t+.42,fn:()=>{comboFx={n,t0:rt};SFX.combo(n);}});}
  }
}
function arrive(i){
  const r=stepSim(st,route[i-1],route[i],route[i+1]||null);
  playEvents(r.ev,i);
  if(r.fail){
    phase='failAnim';failKind=r.fail;phaseT=t;
    const p=playerPx(),a=route[i-1];
    failInfo={x:p.x,y:p.y,bx:cxOf(a[0]),by:feetOf(a[1]),guard:r.guard};
    if(r.fail==='guard'){
      SFX.whistle();flash=.8;flashCol='255,40,30';addShake(8);
      const g=st.ents.find(e=>e.id===r.guard);
      if(g)pop(cxOf(g.x),feetOf(g.y)-120*K,'!','#ff3b30',60);
    }else if(r.fail==='goal'){
      SFX.locked();lockShakeT=rt;addShake(10);flash=.5;flashCol='255,60,40';
      pop(cxOf(st.exit[0]),GY-60,T('pLocked'),'#ff5a4d',32);
    }else{
      SFX.fail();doHitstop(110);addShake(18);flash=1;flashCol='255,60,40';
      burst(p.x,p.y-40*K,24,{colors:['#fff','#ffd23f','#ff5a4d'],kinds:['star','dot'],spd:320});
      pop(p.x,p.y-120*K,'POW!','#ffd23f',48);
    }
    return;
  }
  if(i===route.length-1)run.won=true;
}
function finishWin(){
  phase='winAnim';phaseT=t;doorOpenT=t;
  winStars=1+(st.score>=L.stars[0]?1:0)+(st.score>=L.stars[1]?1:0);
  const prevStars=save.stars[li]|0,prevBest=save.best[li];
  newBest=prevBest!=null&&st.score>prevBest;
  if(winStars>prevStars)save.stars[li]=winStars;
  if(prevBest==null||st.score>prevBest)save.best[li]=st.score;
  save.seen[li]=1;persist();
  SFX.go();
}
function updateRun(dt){
  run.p+=dt/STEP;
  if(!run.arrived&&run.p>=.45){run.arrived=true;arrive(run.i);if(phase!=='run')return;}
  if(run.p>=1){
    const p=playerPx();dust(p.x,p.y,2,16*K);SFX.step();
    if(run.won){run.p=1;finishWin();return;}
    if(run.i>=route.length-1){run.p=1;finishWin();return;}
    run.i++;run.p-=1;run.arrived=false;
  }
}
function update(dt){
  // gerçek zaman
  rt+=dt;
  shake*=Math.pow(.002,dt);if(shake<.3)shake=0;
  flash=Math.max(0,flash-dt*2.2);
  let gdt=dt;
  if(hitstop>0){hitstop-=dt;gdt=0;}
  else if(slowT>0){slowT-=dt;gdt=dt*.35;}
  t+=gdt;
  if(gdt>0&&screen==='game')brawlSfx(t-gdt);
  for(let k=later.length-1;k>=0;k--)if(later[k].at<=t){const f=later[k].fn;later.splice(k,1);f();}
  if(screen==='game'&&st){
    if(phase==='run'&&gdt>0)updateRun(gdt);
    else if(phase==='failAnim'&&t-phaseT>1.35){phase='fail';panelT=rt;SFX.fail();}
    else if(phase==='winAnim'&&t-phaseT>.9){phase='win';panelT=rt;SFX.win();confetti(90);}
    // paralar
    for(let k=coins.length-1;k>=0;k--){const c=coins[k];if(rt-c.t0>=c.dur){hudTarget+=c.val;hudBump=rt;SFX.coin();coins.splice(k,1);}}
    if(phase==='win'||phase==='fail'){if(!coins.length)hudTarget=st.score;}
    const d=hudTarget-hudShown;if(Math.abs(d)<1)hudShown=hudTarget;else hudShown+=Math.sign(d)*Math.max(1,Math.abs(d)*Math.min(1,dt*9));
    const mv=L.moves-(route.length-1);if(mv!==lastMoves){if(lastMoves>=0)movesBump=rt;lastMoves=mv;}
  }
  parts=parts.filter(p=>t-p.t0<p.life);
  popups=popups.filter(p=>t-p.t0<p.life+(p.delay||0));
  if(blasts.length)blasts=blasts.filter(b=>t-b.t0<.75);
  uiParts=uiParts.filter(p=>rt-p.t0<p.life);
  if(trans){const p=(rt-trans.t0)/trans.dur;if(p>=.5&&!trans.fired){trans.fired=true;trans.mid();}if(p>=1)trans=null;}
  if(screen==='loading'){
    const ready=assetsDone>=ASSETS.length&&(fontReady||rt-loadStart>2.5);
    if(ready&&rt-loadStart>.7&&!trans)goScreen('title');
  }
}
function confetti(n){
  const cols=['#ff3ea5','#2ee6ff','#ffd23f','#8b6bff','#5dffad','#fff'];
  for(let i=0;i<n;i++)uiParts.push({kind:'conf',x:Math.random()*W,y:-20-Math.random()*300,vx:(Math.random()-.5)*80,vy:120+Math.random()*160,
    rot:Math.random()*6,vr:(Math.random()-.5)*10,w:7+Math.random()*6,h:4+Math.random()*4,color:cols[i%cols.length],t0:rt,life:3.2+Math.random(),ph:Math.random()*6});
}
function goScreen(name,fn){
  if(trans)return;
  trans={t0:rt,dur:.5,fired:false,mid:()=>{screen=name;modal=null;if(fn)fn();}};
}

// ---------------------------------------------------------------- girdi
function cellAt(px,py){const x=Math.floor((px-GX)/CS),y=Math.floor((py-GY)/CS);return inGrid(st,x,y)?[x,y]:null;}
function tryExtend(c){
  const tp=tip();
  if(same(tp,st.exit))return false;
  if(Math.abs(c[0]-tp[0])+Math.abs(c[1]-tp[1])!==1)return false;
  if(!walkable(st,c[0],c[1]))return false;
  if(route.some(r=>same(r,c)))return false;
  if(route.length-1>=L.moves){movesBump=rt;return false;}
  route.push(c);SFX.tick();refresh();return true;
}
function dragTo(c){
  for(let g=0;g<12;g++){
    const tp=tip();
    if(same(c,tp))return;
    if(route.length>1&&same(c,route[route.length-2])){route.pop();SFX.undo();refresh();return;}
    const dx=c[0]-tp[0],dy=c[1]-tp[1];
    const s=Math.abs(dx)>=Math.abs(dy)?[tp[0]+Math.sign(dx),tp[1]]:[tp[0],tp[1]+Math.sign(dy)];
    if(route.length>1&&same(s,route[route.length-2])){route.pop();SFX.undo();refresh();continue;}
    if(!tryExtend(s)){
      if(dx!==0&&dy!==0){const s2=Math.abs(dx)>=Math.abs(dy)?[tp[0],tp[1]+Math.sign(dy)]:[tp[0]+Math.sign(dx),tp[1]];if(tryExtend(s2))continue;}
      return;
    }
  }
}
function undo(){
  if(phase!=='draw')return;
  whistleMode=false;
  if(route.length<2){if(undoWhistle()){SFX.undo();pressT.undo=rt;}return;} // rota boşsa ıslığı geri al
  route.pop();SFX.undo();refresh();pressT.undo=rt;
}
function resetRoute(){
  if(screen!=='game')return;
  if(phase==='draw'){whistleMode=false;route=[st.start.slice()];if(!undoWhistle())refresh();SFX.undo();pressT.reset=rt;}
  else if(phase!=='run')loadLevel(li);
}
const canUndo=()=>route.length>1||whistleId!=null;
// ıslık seçim hâlinde dokunulan hücredeki geçerli müşteri
function whistlePickAt(c){
  for(const id of wOpts){const e=st.ents.find(x=>x.id===id);if(e&&e.x===c[0]&&e.y===c[1])return id;}
  return null;
}
let dragging=false;
function pt(e){const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H];}
cv.addEventListener('pointerdown',e=>{
  e.preventDefault();audioOn();
  if(trans||!HAS_CORE)return;
  const [px,py]=pt(e);
  if(screen==='game'&&intro&&!modal){if(rt-intro.t0>.35){closeIntro();SFX.click();}return;}
  for(let k=buttons.length-1;k>=0;k--){const b=buttons[k];
    if(px>=b.x&&px<=b.x+b.w&&py>=b.y&&py<=b.y+b.h){if(b.on){pressT[b.id]=rt;if(!b.silent)SFX.click();b.fn(px,py);}return;}}
  if(modal)return;
  if(screen==='game'&&phase==='draw'&&whistleMode){
    const c=cellAt(px,py),id=c?whistlePickAt(c):null;
    if(id!=null)doWhistle(id);else{whistleMode=false;SFX.undo();}
    return;
  }
  if(screen==='game'&&phase==='draw'){
    const c=cellAt(px,py);if(!c)return;
    tutTouched();
    const idx=route.findIndex(r=>same(r,c));
    if(idx>=0&&idx<route.length-1){route.length=idx+1;SFX.undo();refresh();}
    else if(idx<0)dragTo(c);
    dragging=true;try{cv.setPointerCapture(e.pointerId);}catch(_){}
  }
});
cv.addEventListener('pointermove',e=>{
  if(!dragging||screen!=='game'||phase!=='draw')return;
  const [px,py]=pt(e);const c=cellAt(px,py);if(c)dragTo(c);
});
const endDrag=()=>{dragging=false;};
cv.addEventListener('pointerup',endDrag);cv.addEventListener('pointercancel',endDrag);
addEventListener('keydown',e=>{
  if(!HAS_CORE)return;
  const k=e.key;
  if(k==='h'||k==='H'){hintsHidden=!hintsHidden;return;}
  if(modal){if(k==='Escape'||k==='Enter'){modal=null;}return;}
  if(screen==='title'&&(k==='Enter'||k===' ')){audioOn();goScreen('levels');return;}
  if(screen!=='game')return;
  if(intro){if(k==='Enter'||k===' '||k==='Escape'){e.preventDefault();closeIntro();}return;}
  if(whistleMode&&k==='Escape'){whistleMode=false;return;}
  if((k==='w'||k==='W')&&phase==='draw'){audioOn();toggleWhistleMode();return;}
  if(k==='Enter'||k===' '){audioOn();e.preventDefault();
    if(phase==='draw')go();else if(phase==='win')nextLevel();else if(phase==='fail')retry();}
  else if(k==='r'||k==='R'){audioOn();if(phase==='draw')resetRoute();else if(phase!=='run')loadLevel(li);}
  else if(k==='Backspace'||((k==='z'||k==='Z')&&(e.ctrlKey||e.metaKey))){undo();}
  else if(k==='Escape'){goScreen('levels');}
});
function nextLevel(){
  if(li+1>=LEVELS.length){goScreen('levels');return;}
  goScreen('game',()=>loadLevel(li+1));
}
function retry(){const keep=route.slice(),kw=whistleId;goScreen('game',()=>loadLevel(li,{keepRoute:keep,keepWhistle:kw}));}

// ---------------------------------------------------------------- prosedürel yedek çizimler
const CUST_COL=['#1f5fa8','#1f7a4a','#6d3fa3','#a03a78'];
function stick(o){
  const c=o.color||'#222',tt=o.tt||0,pose=o.pose||'stand';
  ctx.save();ctx.scale(1.3,1.3);
  ctx.lineCap='round';ctx.lineJoin='round';
  const hip=-24,neck=-46,hy=-57;
  const Ln=p=>{ctx.beginPath();ctx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ctx.stroke();};
  const sw=Math.sin(tt*17)*10;
  const body=()=>{
    if(pose==='walk'){Ln([0,hip,sw,0]);Ln([0,hip,-sw,0]);}
    else{Ln([0,hip,-7,0]);Ln([0,hip,7,0]);}
    Ln([0,hip,0,neck]);
    if(pose==='angry'||pose==='up'){const k=pose==='angry'?Math.sin(tt*22)*3:0;Ln([0,neck+5,-12,neck-2,-9,neck-17+k]);Ln([0,neck+5,12,neck-2,9,neck-17-k]);}
    else if(pose==='walk'){Ln([0,neck+5,-sw*.8,hip+2]);Ln([0,neck+5,sw*.8,hip+2]);}
    else{Ln([0,neck+5,-9,hip+3]);Ln([0,neck+5,9,hip+3]);}
  };
  ctx.strokeStyle='rgba(255,248,230,.8)';ctx.lineWidth=8.5;body();
  ctx.strokeStyle=c;ctx.lineWidth=4.6;body();
  ctx.beginPath();ctx.arc(0,hy,10.5,0,7);ctx.fillStyle=pose==='angry'?'#ff6a5a':'#fff3df';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=c;ctx.stroke();
  ctx.fillStyle='#1b1b1b';ctx.strokeStyle='#1b1b1b';
  if(pose==='angry'){ctx.lineWidth=2;Ln([-7,hy-6,-2,hy-3]);Ln([7,hy-6,2,hy-3]);ctx.beginPath();ctx.arc(-4,hy,1.4,0,7);ctx.arc(4,hy,1.4,0,7);ctx.fill();ctx.beginPath();ctx.arc(0,hy+7,4,Math.PI*1.15,Math.PI*1.85);ctx.stroke();}
  else if(pose==='ko'){ctx.lineWidth=2;Ln([-6,hy-4,-2,hy]);Ln([-2,hy-4,-6,hy]);Ln([2,hy-4,6,hy]);Ln([6,hy-4,2,hy]);}
  else{ctx.beginPath();ctx.arc(-3.6,hy-1,1.5,0,7);ctx.arc(3.6,hy-1,1.5,0,7);ctx.fill();ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(0,hy+2,4,Math.PI*.2,Math.PI*.8);ctx.stroke();}
  if(o.hat==='cowboy'){
    ctx.fillStyle='#8b5a2b';ctx.strokeStyle='#3b230c';ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(0,hy-8,18,5,0,0,7);ctx.fill();ctx.stroke();rr(-9,hy-22,18,14,5);ctx.fill();ctx.stroke();
    ctx.fillStyle='#d6402b';ctx.fillRect(-9,hy-12,18,3);ctx.beginPath();ctx.moveTo(-7,neck+1);ctx.lineTo(7,neck+1);ctx.lineTo(0,neck+10);ctx.closePath();ctx.fill();
  }else if(o.hat==='guard'){
    ctx.fillStyle='#17306e';ctx.strokeStyle='#0b1838';ctx.lineWidth=2;rr(-11,hy-17,22,10,4);ctx.fill();ctx.stroke();ctx.fillRect(-13,hy-9,26,3);
    star(0,hy-12,3.5,'#ffd23f');star(-1,neck+12,4.5,'#ffd23f');
  }
  ctx.restore();
}
function propFallback(type){ // orijin: ayak (alt-orta)
  ctx.save();if(K!==1)ctx.scale(K,K);ctx.translate(0,-26);ctx.lineJoin='round';ctx.lineWidth=2.5;ctx.strokeStyle='#3b230c';
  if(type==='chair'){
    ctx.fillStyle='#8b5a2b';ctx.fillRect(-13,-28,5,30);ctx.strokeRect(-13,-28,5,30);ctx.fillRect(8,-28,5,30);ctx.strokeRect(8,-28,5,30);
    ctx.fillRect(-13,-24,26,7);ctx.strokeRect(-13,-24,26,7);ctx.fillStyle='#b9383a';rr(-15,-2,30,9,3);ctx.fill();ctx.stroke();
    ctx.fillStyle='#8b5a2b';ctx.fillRect(-13,7,4,19);ctx.strokeRect(-13,7,4,19);ctx.fillRect(9,7,4,19);ctx.strokeRect(9,7,4,19);
  }else if(type==='table'){
    ctx.fillStyle='#6e4320';ctx.fillRect(-4,-6,8,28);ctx.strokeRect(-4,-6,8,28);ctx.beginPath();ctx.ellipse(0,24,15,4.5,0,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='#a8692f';ctx.beginPath();ctx.ellipse(0,-9,32,11,0,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='#ffd23f';ctx.fillRect(-14,-21,8,10);ctx.strokeRect(-14,-21,8,10);ctx.fillStyle='#fff';ctx.fillRect(-14,-23,8,3);
    ctx.fillStyle='#2e7d4f';ctx.fillRect(6,-27,6,16);ctx.strokeRect(6,-27,6,16);ctx.fillRect(7.5,-32,3,6);
  }else if(type==='barrel'||type==='keg'){
    ctx.fillStyle=type==='keg'?'#7a4a26':'#9c6b3c';rr(-19,-22,38,48,10);ctx.fill();ctx.stroke();
    ctx.fillStyle=type==='keg'?'#c0392b':'#4a4a4a';ctx.fillRect(-19,-12,38,4);ctx.fillRect(-19,12,38,4);
    if(type==='keg'){ctx.strokeStyle='#d6a35a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,-22);ctx.quadraticCurveTo(4,-32,9,-36);ctx.stroke();ctx.fillStyle='#1b1b1b';ctx.beginPath();ctx.arc(0,2,8,0,7);ctx.fill();}
    ctx.strokeStyle='rgba(60,35,12,.5)';ctx.lineWidth=1.5;for(const k of [-9,0,9]){ctx.beginPath();ctx.moveTo(k,-20);ctx.lineTo(k,24);ctx.stroke();}
  }else{ // crate / duvar
    ctx.fillStyle='#a36d3a';rr(-30,-34,60,60,5);ctx.fill();ctx.stroke();
    ctx.fillStyle='#c58a4c';rr(-30,-34,60,14,4);ctx.fill();ctx.stroke();
    ctx.strokeStyle='#5b3518';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-24,-16);ctx.lineTo(24,20);ctx.moveTo(24,-16);ctx.lineTo(-24,20);ctx.stroke();
    ctx.strokeStyle='#3b230c';ctx.lineWidth=2.5;rr(-30,-20,60,46,4);ctx.stroke();
  }
  ctx.restore();
}
function propSize(type){
  const img=SPR(type==='wall'?'crate':type);const w=(PROP_W[type==='wall'?'crate':type]||72)*K;
  if(img)return {w,h:w*img.height/img.width,img};
  return {w:64*K,h:(type==='table'?62:type==='wall'?66:56)*K,img:null};
}
// ---------------------------------------------------------------- gölge
// Koyu zeminde okunurluk: önce yumuşak açık bir zemin parlaması (ışık havuzu), üstüne küçük koyu temas gölgesi.
let shadowCv=null,poolCv=null;
function shadow(x,y,w,a){
  if(!shadowCv){shadowCv=document.createElement('canvas');shadowCv.width=shadowCv.height=64;const g=shadowCv.getContext('2d');
    const gr=g.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(2,0,12,.7)');gr.addColorStop(.6,'rgba(2,0,12,.35)');gr.addColorStop(1,'rgba(2,0,12,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
    poolCv=document.createElement('canvas');poolCv.width=poolCv.height=64;const q=poolCv.getContext('2d');
    const pr=q.createRadialGradient(32,32,1,32,32,32);pr.addColorStop(0,'rgba(190,200,255,.42)');pr.addColorStop(.5,'rgba(150,140,255,.18)');pr.addColorStop(1,'rgba(120,100,255,0)');q.fillStyle=pr;q.fillRect(0,0,64,64);}
  ctx.save();ctx.globalAlpha*=(a==null?1:a);
  const pw=w*1.55;ctx.globalCompositeOperation='lighter';ctx.drawImage(poolCv,x-pw,y-pw*.36,pw*2,pw*.72);
  ctx.globalCompositeOperation='source-over';ctx.drawImage(shadowCv,x-w*.85,y-w*.27,w*1.7,w*.54);ctx.restore();
}
// ince kenar ışığı: sprite siluetinin açık renkli kopyası 4 yöne ~1.5px kaydırılıp arkaya çizilir
const rimCache=new Map();
function rimOf(img){
  let c=rimCache.get(img);if(c)return c;
  c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d');
  g.drawImage(img,0,0);g.globalCompositeOperation='source-in';g.fillStyle='rgb(205,215,255)';g.fillRect(0,0,c.width,c.height);
  rimCache.set(img,c);return c;
}
function rimDraw(img,x,y,w,h,px,a){
  const r=rimOf(img);
  ctx.save();ctx.globalAlpha*=(a||.5);
  for(const [ox,oy] of [[-1,0],[1,0],[0,-1],[0,1]])ctx.drawImage(r,x+ox*px,y+oy*px,w,h);
  ctx.restore();
}

// ---------------------------------------------------------------- karakter / eşya çizimi
function drawChar(kind,variant,x,y,o){
  o=o||{};
  let key=kind==='cust'?'cust'+variant:kind;
  if(o.angry&&kind!=='hero')key+=kind==='guard'?'_alert':'_angry';
  if(o.ko)key='hero_ko';
  let img=SPR(key);
  if(!img&&(o.angry||o.ko))img=o.ko?null:SPR(kind==='cust'?'cust'+variant:kind);
  const ch=o.ui?96:CH; // ui: ızgara dışı (başlık, panel, bant) sabit boy
  ctx.save();ctx.translate(x,y);
  if(o.alpha!=null)ctx.globalAlpha*=o.alpha;
  if(o.rot){ctx.translate(0,-ch*.45);ctx.rotate(o.rot);ctx.translate(0,ch*.45);}
  const face=(FACING[kind]||1)*(o.flip?-1:1);
  ctx.scale(face*(o.sx||1),o.sy||1);
  if(img){
    const rp=o.rim===false?0:1.6/Math.max(.5,Math.abs(o.sx||1));
    if(o.ko){const m=Math.max(img.width,img.height),k=104*ch/96/m;if(rp)rimDraw(img,-img.width*k/2,-img.height*k,img.width*k,img.height*k,rp,kind==='guard'?.7:.45);ctx.drawImage(img,-img.width*k/2,-img.height*k,img.width*k,img.height*k);}
    else{const h=ch,w=h*img.width/img.height;if(rp)rimDraw(img,-w/2,-h,w,h,rp,kind==='guard'?.75:.45);ctx.drawImage(img,-w/2,-h,w,h);}
  }else{
    if(ch!==96)ctx.scale(ch/96,ch/96);
    if(o.ko){ctx.rotate(Math.PI/2*(o.flip?-1:1));ctx.translate(-14,8);}
    stick({color:kind==='hero'?'#1b1b1b':kind==='guard'?'#17306e':CUST_COL[(variant-1)%4],hat:kind==='hero'?'cowboy':kind==='guard'?'guard':null,
      tt:o.tt||0,pose:o.ko?'ko':o.pose||(o.angry?'angry':'stand')});
  }
  ctx.restore();
}
function drawProp(type,x,y,o){
  o=o||{};const s=propSize(type);
  ctx.save();ctx.translate(x,y);
  if(o.alpha!=null)ctx.globalAlpha*=o.alpha;
  const lift=o.lift||0;
  if(o.toppled){
    const sg=o.toppled;ctx.translate(0,-s.w/2*.82);ctx.rotate(sg*Math.PI/2);
    ctx.scale(o.sx||1,o.sy||1);
    if(s.img){rimDraw(s.img,-s.w/2,-s.h/2,s.w,s.h,1.4,.4);ctx.drawImage(s.img,-s.w/2,-s.h/2,s.w,s.h);}else{ctx.translate(0,s.h/2);propFallback(type);}
  }else{
    ctx.translate(0,-s.h/2-lift);if(o.rot)ctx.rotate(o.rot);ctx.translate(0,s.h/2);
    ctx.scale(o.sx||1,o.sy||1);
    if(o.clipAbove!=null){ctx.beginPath();ctx.rect(-80,o.clipAbove,160,200);ctx.clip();}
    if(s.img){if(o.rim!==false)rimDraw(s.img,-s.w/2,-s.h,s.w,s.h,1.4,.4);ctx.drawImage(s.img,-s.w/2,-s.h,s.w,s.h);}else propFallback(type);
  }
  ctx.restore();
}
function squash(v,tt){
  if(!v||v.land<0)return [1,1];const k=tt-v.land;if(k<0||k>.6)return [1,1];
  const s=.32*Math.exp(-k*7)*Math.cos(k*22);return [1+s*.7,1-s];
}
// ---- kavga bulutu: katmanlı toz, giren çıkan uzuvlar, fırlayan şapka/bardak.
// Tüm rastgelelik (anahtar tohumu, slot, döngü) üzerinden hash'lenir; yalnız oyun zamanı t'ye bağlı, kare hızından bağımsız.
const hr=(a,b,c,d)=>{const s=Math.sin(a*12.9898+b*78.233+c*37.719+d*91.17)*43758.5453;return s-Math.floor(s);};
function brawlGet(key,n,t0){
  let b=brawls[key];
  if(!b){let s=0;for(let i=0;i<key.length;i++)s=(s*31+key.charCodeAt(i))%9973;b=brawls[key]={t0:t0!=null?t0:t-1,n,growT:-9,seed:s*.137+1};}
  if(n>b.n){b.n=n;b.growT=t;}
  return b;
}
function brawlStart(cell){ // kavga ya da katılım ânında (müşteri hücreye düştüğünde) çağrılır
  const n=st.ents.filter(e=>e.type==='cust'&&e.fight&&!e.gone&&e.x===cell[0]&&e.y===cell[1]).length;
  const key=cell[0]+','+cell[1];
  if(!brawls[key])brawlGet(key,Math.max(2,n),t);else brawlGet(key,n);
}
const brawlSize=b=>1+.2*(Math.min(b.n,5)-2);           // her yeni kavgacı bir kademe büyütür
const brawlOpen=b=>{const k=(t-b.t0)/.2;return k>=1?1:easeOutBack(clamp(.08+.92*k,0,1));}; // sıfırdan hızla şişme
const BR_OUT=.15,BR_IN=.15;
const brRate=b=>1+.32*(Math.min(b.n,5)-2);
const brSlots=b=>Math.min(5,b.n+1);
const brPer=(b,j)=>Math.max(.46,(.5+.09*j)/brRate(b));
function brLimb(b,j,c){
  const P=brPer(b,j),hold=.08+.08*hr(b.seed,j,c,1),S=brSlots(b),sec=(j+c)%S,span=4.4/S;
  return {start:b.t0+.1+j*.17+c*P+hr(b.seed,j,c,2)*Math.max(0,P-(BR_OUT+hold+BR_IN)),hold,
    ang:-Math.PI/2+(sec-(S-1)/2)*span+(hr(b.seed,j,c,3)-.5)*span*.8,
    kind:1+Math.floor(hr(b.seed,j,c,4)*4),fx:hr(b.seed,j,c,5)<.55?'fx_burst':'fx_star',word:Math.floor(hr(b.seed,j,c,6)*4)};
}
function brLimbAt(b,j,tt){
  const c=Math.floor((tt-b.t0-.1-j*.17)/brPer(b,j));if(c<0)return null;
  const L=brLimb(b,j,c);L.p=tt-L.start;if(L.p<0||L.p>BR_OUT+L.hold+BR_IN)return null;
  L.e=L.p<BR_OUT?easeOut(L.p/BR_OUT):L.p<BR_OUT+L.hold?1:1-Math.pow((L.p-BR_OUT-L.hold)/BR_IN,2);
  return L;
}
function brawlSfx(prevT){ // uzuv dışarı vurduğu ânda kısa "pat/küt"
  const quiet=phase==='win'||phase==='fail'?.4:1;
  for(const key in brawls){
    const b=brawls[key];if(b.until!=null&&t>b.until)continue;
    for(let j=0;j<brSlots(b);j++){
      const c=Math.floor((t-b.t0-.1-j*.17)/brPer(b,j));
      for(let cc=c-1;cc<=c;cc++){if(cc<0)continue;const m=brLimb(b,j,cc).start+BR_OUT*.85;if(m>prevT&&m<=t)SFX.pat((j+cc)%2===0,quiet);}
    }
  }
}
// uzuv görsellerinde kök (gövdeye bağlı uç) ve vuruş ucu, görsel boyutuna oranla
const LIMB_GEO={1:[.2,.95,.76,.14],2:[.14,.93,.76,.12],3:[.05,.9,.88,.16],4:[.05,.9,.86,.12]};
function brPuff(k,w,alpha){ // tek toz katmanı; görsel yoksa eski bulut, o da yoksa daireler
  const img=SPR('dust'+k)||SPR('cloud');
  if(img){const h=w*img.height/img.width;if(alpha!=null)ctx.globalAlpha*=alpha;ctx.drawImage(img,-w/2,-h/2,w,h);return;}
  if(alpha!=null)ctx.globalAlpha*=alpha;
  for(let i=0;i<5;i++){const a=i/5*6.283+k,r=w*.22;ctx.beginPath();ctx.arc(Math.cos(a)*w*.2,Math.sin(a)*w*.13,r,0,7);ctx.fillStyle=i%2?'#f4e6cc':'#e6d4b2';ctx.fill();ctx.strokeStyle='rgba(60,40,20,.6)';ctx.lineWidth=2;ctx.stroke();}
  ctx.beginPath();ctx.arc(0,0,w*.26,0,7);ctx.fillStyle='#f4e6cc';ctx.fill();
}
function brSprite(key,x,y,size,rot,alpha){
  const img=SPR(key);ctx.save();ctx.translate(x,y);if(rot)ctx.rotate(rot);if(alpha!=null)ctx.globalAlpha*=alpha;
  if(img){const m=Math.max(img.width,img.height),w=size*img.width/m,h=size*img.height/m;ctx.drawImage(img,-w/2,-h/2,w,h);}
  else if(key==='fx_star')goldStar(0,0,size*.4,true);
  else if(key==='fx_burst')star(0,0,size*.48,'#fff','#e0352b',3);
  else if(key==='fx_mug'){ctx.fillStyle='#b07a3a';ctx.fillRect(-size*.25,-size*.3,size*.4,size*.55);ctx.fillStyle='#fff6e0';ctx.fillRect(-size*.28,-size*.38,size*.46,size*.14);}
  else if(key==='fx_hat'){ctx.fillStyle='#6b3f1f';ctx.beginPath();ctx.ellipse(0,size*.1,size*.45,size*.12,0,0,7);ctx.fill();ctx.fillRect(-size*.22,-size*.25,size*.44,size*.35);}
  ctx.restore();
}
function brDrawLimb(L,R,sz){
  const img=SPR('limb'+L.kind),g=LIMB_GEO[L.kind],e=L.e;
  const r=R*(.05+.42*e),len=CS*sz*(1.05*(.35+.65*e));
  ctx.save();ctx.translate(Math.cos(L.ang)*r,Math.sin(L.ang)*r);ctx.globalAlpha*=clamp(e*3,0,1);
  let a=L.ang;if(Math.cos(a)<0){ctx.scale(-1,1);a=Math.PI-a;}
  if(img){
    const w=img.width,h=img.height,a0=Math.atan2((g[3]-g[1])*h,(g[2]-g[0])*w),ls=Math.hypot((g[3]-g[1])*h,(g[2]-g[0])*w),k=len/ls;
    ctx.rotate(a-a0);ctx.scale(k,k);ctx.drawImage(img,-g[0]*w,-g[1]*h,w,h);
  }else{
    ctx.rotate(a);ctx.strokeStyle=L.kind>2?'#5a4a3a':'#f0c49a';ctx.lineWidth=CS*sz*.16;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(len*.8,0);ctx.stroke();icon('fist',len*.85,0,CS*sz*.3,'#ffd9b0');
  }
  ctx.restore();
}
function fightCloud(x,y,ids,b){
  const sz=brawlSize(b)*(1+.22*Math.max(0,Math.sin(Math.PI*Math.min(1,(t-b.growT)/.3)))),op=brawlOpen(b);
  if(op<=0)return;
  const R=CS*.62*sz,cyc=-CS*.46*sz,tt=t-b.t0,sd=b.seed;
  ctx.save();ctx.translate(x,y+cyc);ctx.scale(op,op);
  // 1) kızgın yüzler bulutun üst kenarından bir an görünür (bulutun arkasında, gövde kırpılı)
  if(ids.length&&tt>.4){
    const P=1.5,c=Math.floor((tt-.4)/P),u=(tt-.4-c*P)/.5;
    if(u<1&&hr(sd,9,c,1)<.7){const id=ids[c%ids.length],v=(id%4)+1,k=Math.sin(Math.PI*u),fxp=(hr(sd,9,c,2)-.5)*R*1.1;
      ctx.save();ctx.beginPath();ctx.rect(-R*2,-R*3,R*4,R*3);ctx.clip();
      drawChar('cust',v,fxp,-R*(.62+.5*k)+CH*.8,{angry:true,flip:hr(sd,9,c,3)<.5,sx:.8,sy:.8,rot:(hr(sd,9,c,4)-.5)*.5,tt:t});
      ctx.restore();}
  }
  // 2) kenardan kopup sönen küçük toz pufları
  for(let j=0;j<6;j++){
    const P=.55,q=tt+j*.093,c=Math.floor(q/P),p=(q-c*P)/P;
    const a=-Math.PI/2+(hr(sd,7,c,j)-.5)*4.4,d=R*(.7+.65*easeOut(p)),s=R*(.28+.22*p);
    ctx.save();ctx.translate(Math.cos(a)*d,Math.sin(a)*d*.8-R*.25*p);ctx.rotate(p*2*(j%2?1:-1));brPuff(1+(j+c)%4,s*2,(1-p)*.95);ctx.restore();
  }
  // 3) arka toz katmanları: her biri kendi fazında döner, nefes alır, kayar
  const LAY=[[-.42,.02,1.0,.5],[.44,-.02,.98,-.6],[-.08,-.36,.92,.4],[.12,.24,1.04,-.45]];
  if(b.n>=3)LAY.push([.02,-.08,1.12,.3]);
  if(b.n>=4)LAY.push([-.3,-.3,.95,-.35]);
  LAY.forEach((l,i)=>{const ph=i*1.9+sd;
    ctx.save();ctx.translate(R*(l[0]+.07*Math.sin(t*6.3+ph)),R*(l[1]+.06*Math.cos(t*5.1+ph)));
    ctx.rotate(t*l[3]+.25*Math.sin(t*3.7+ph));const br=1+.08*Math.sin(t*9+ph);ctx.scale(br,2-br);
    brPuff(1+i%4,R*2*l[2]);ctx.restore();});
  // 4) uzuvlar: kökleri bulutun içinde (üstlerine ön katman çizilir)
  const live=[];
  for(let j=0;j<brSlots(b);j++){const L=brLimbAt(b,j,t);if(L){L.j=j;live.push(L);brDrawLimb(L,R,sz);}}
  // 5) ön toz katmanı
  ctx.save();ctx.translate(R*.05*Math.sin(t*7+sd),R*(.1+.05*Math.cos(t*8.3)));ctx.rotate(-t*.7+.2*Math.sin(t*4));
  const fb=1+.1*Math.sin(t*11+sd);ctx.scale(fb,2-fb);brPuff(1+Math.floor(sd)%4,R*1.45);ctx.restore();
  // 6) vuruş parlamaları ve yansıma sözcüğü
  for(const L of live){
    const q=(L.p-BR_OUT*.85)/.16;if(q<0||q>1)continue;
    const d=R*(.05+.42*L.e)+CS*sz*1.05*(.35+.65*L.e),tx=Math.cos(L.ang)*d,ty=Math.sin(L.ang)*d;
    brSprite(L.fx,tx,ty,CS*sz*.62*easeOutBack(Math.min(1,q*2.5))*(1-q*.3),L.ang+L.word,1-q*q);
    if(L.j===0){ctx.save();ctx.translate(tx*.6,ty*.6-R*.55);ctx.rotate(-.15+.3*hr(sd,L.j,L.word,7));const s=easeOutBack(Math.min(1,q*3));ctx.scale(s,s);
      txt(['POW!','BAM!','BONK!','KAPOW!'][L.word],0,0,Math.round(CS*.26*sz),'#ffe24a',{stroke:'#c4127a',sw:Math.max(4,CS*.07)});ctx.restore();}
  }
  // 7) yay çizerek fırlayıp düşen şapka ve bira bardağı
  const PT=1.05/Math.sqrt(brRate(b)),cT=Math.floor((tt-.25)/PT);
  for(let c=cT-1;c<=cT;c++){
    if(c<0||hr(sd,8,c,1)>.8)continue;
    const st0=.25+c*PT+hr(sd,8,c,2)*.25,f=tt-st0,D=1;if(f<0||f>D)continue;
    const side=hr(sd,8,c,3)<.5?-1:1,vx=CS*(.7+.8*hr(sd,8,c,4)),vy=CS*(3.4+.9*hr(sd,8,c,5)),gg=CS*8;
    const ox=side*(R*.2+vx*f),oy=-R*.3-vy*f+.5*gg*f*f;
    brSprite(hr(sd,8,c,6)<.5?'fx_hat':'fx_mug',ox,oy,CS*.55*sz*Math.min(1,f/.08),side*f*(5+4*hr(sd,8,c,7)),f>D-.2?(D-f)/.2:1);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- oda
function buildRoom(){
  const key=li+'|'+cv.width+'|'+(SPR('bg')?1:0);
  if(roomKey===key&&roomLayer)return;
  roomKey=key;
  if(!roomLayer)roomLayer=document.createElement('canvas');
  roomLayer.width=cv.width;roomLayer.height=cv.height;
  const g=roomLayer.getContext('2d');g.setTransform(cv.width/W,0,0,cv.height/H,0,0);
  const sv=ctx;
  // geçici olarak ctx yerine g kullan
  drawRoomTo(g);
  void sv;
}
function drawRoomTo(g){
  const bg=SPR('bg');
  if(bg){g.drawImage(bg,0,0,W,H);}
  else{
    g.fillStyle='#17121c';g.fillRect(0,0,W,H);
    const wg=g.createLinearGradient(0,0,0,GY);wg.addColorStop(0,'#4a1820');wg.addColorStop(1,'#7a2633');g.fillStyle=wg;g.fillRect(0,0,W,GY);
    g.fillStyle='rgba(0,0,0,.14)';for(let x=0;x<W;x+=36)g.fillRect(x,0,2,GY);
    g.fillStyle='#3b230c';g.fillRect(0,GY-26,W,26);g.fillStyle='#b8752f';g.fillRect(0,GY-30,W,8);
    // raf
    g.fillStyle='#4a2b1a';g.fillRect(150,110,240,70);g.fillStyle='#2e190d';g.fillRect(156,140,228,4);g.fillRect(156,172,228,4);
    const bc=['#3fa35b','#d6a12b','#c0392b','#3b7dd8','#8e44ad','#e6e0d0'];
    for(let r=0;r<2;r++)for(let i=0;i<14;i++){g.fillStyle=bc[(i*5+r*3)%6];const bx=160+i*16,by=r?150:118;g.fillRect(bx,by+6,9,16);g.fillRect(bx+3,by,3,7);}
    const fy=GY-8,fh=H-fy;
    g.fillStyle='#b97a3c';g.fillRect(0,fy,W,fh);
    for(let x=0,i=0;x<W;x+=40,i++){g.fillStyle=i%2?'rgba(120,70,20,.12)':'rgba(255,220,160,.07)';g.fillRect(x,fy,40,fh);
      g.fillStyle='rgba(90,50,15,.35)';g.fillRect(x,fy,1.5,fh);for(let y=fy+((i*53)%120);y<H;y+=150)g.fillRect(x,y,40,1.5);}
  }
  // ızgara: yuvarlatılmış hücreler
  const s=st;
  for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){
    const px=GX+x*CS,py=GY+y*CS;
    const r=12*K,ix=px+4*K,iy=py+4*K,iw=CS-8*K,ih=CS-8*K;
    g.beginPath();g.moveTo(ix+r,iy);g.arcTo(ix+iw,iy,ix+iw,iy+ih,r);g.arcTo(ix+iw,iy+ih,ix,iy+ih,r);g.arcTo(ix,iy+ih,ix,iy,r);g.arcTo(ix,iy,ix+iw,iy,r);g.closePath();
    g.fillStyle=(x+y)%2?'rgba(190,200,255,.05)':'rgba(6,4,24,.16)';g.fill();
    g.strokeStyle='rgba(205,215,255,.2)';g.lineWidth=1.2;g.stroke();
  }
  // giriş paspası
  const sx=cxOf(s.start[0]),sy=cyOf(s.start[1]);
  g.fillStyle='rgba(255,62,165,.16)';g.beginPath();g.ellipse(sx,sy+22*K,32*K,13*K,0,0,7);g.fill();
  g.save();g.shadowColor='rgba(255,62,165,.9)';g.shadowBlur=10;g.strokeStyle='rgba(255,120,200,.85)';g.lineWidth=2;g.beginPath();g.ellipse(sx,sy+22*K,30*K,12*K,0,0,7);g.stroke();g.restore();
}
function buildOverlay(){
  if(overlayLayer)return;
  overlayLayer=document.createElement('canvas');overlayLayer.width=cv.width;overlayLayer.height=cv.height;
  const g=overlayLayer.getContext('2d');g.setTransform(cv.width/W,0,0,cv.height/H,0,0);
  let gr=g.createRadialGradient(W/2,H*.42,80,W/2,H*.5,H*.72);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.7,'rgba(6,3,24,.2)');gr.addColorStop(1,'rgba(4,2,18,.62)');
  g.fillStyle=gr;g.fillRect(0,0,W,H);
  gr=g.createRadialGradient(W/2,GY+120,10,W/2,GY+200,520);gr.addColorStop(0,'rgba(150,130,255,.08)');gr.addColorStop(1,'rgba(150,130,255,0)');
  g.fillStyle=gr;g.fillRect(0,0,W,H);
}
function drawDoor(){
  const ex=cxOf(st.exit[0]),by=GY+st.exit[1]*CS;
  const img=SPR('door');
  const open=doorOpenT>=0?clamp((t-doorOpenT)/.35,0,1):0;
  const swing=open>0?Math.cos(Math.min(1,open)*Math.PI*.5+Math.sin(t*14)*.08*(1-open)):1;
  const shk=rt-lockShakeT<.5?Math.sin((rt-lockShakeT)*60)*5*(1-(rt-lockShakeT)/.5):0;
  ctx.save();ctx.translate(ex+shk,by);
  // ışık
  const pulse=.5+.5*Math.sin(rt*3);
  const gr=ctx.createRadialGradient(0,-50,5,0,-50,80);gr.addColorStop(0,'rgba(90,255,180,'+(.22+.1*pulse)+')');gr.addColorStop(1,'rgba(90,255,180,0)');
  ctx.fillStyle=gr;ctx.fillRect(-80,-130,160,140);
  // door.webp: üst kenarda yeşil ışıklı levha (genişlik ~%55, yükseklik ~%11); ÇIKIŞ yazısı ona oturur
  const dh=Math.min(132,GY-92);
  if(img){const h=dh,w=h*img.width/img.height;
    const sq=open>0?1+.06*Math.sin(open*Math.PI):1;
    ctx.save();ctx.scale(sq,2-sq);rimDraw(img,-w/2,-h,w,h,1.4,.35);ctx.drawImage(img,-w/2,-h,w,h);
    if(open>0){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35*Math.sin(open*Math.PI);ctx.drawImage(img,-w/2,-h,w,h);}
    // tabela yazısı
    const sy=-h+h*.058,sw=w*.5,lb=lang==='tr'?'ÇIKIŞ':'EXIT',fp=fitPx(lb,sw-6,Math.round(h*.085),800);
    ctx.save();ctx.shadowColor='rgba(120,255,170,.95)';ctx.shadowBlur=6+2*pulse;txt(lb,0,sy+.5,fp,'#f2fff6',{w:800});ctx.restore();
    ctx.restore();}
  else{
    ctx.fillStyle='#14102e';rr(-38,-104,76,104,8);ctx.fill();
    ctx.fillStyle='rgba(160,255,210,.3)';rr(-32,-98,64,98,6);ctx.fill();
    ctx.save();ctx.scale(swing,1);
    ctx.fillStyle='#2b2560';ctx.strokeStyle='#2ee6ff';ctx.lineWidth=2;
    for(const sgn of [-1,1]){ctx.beginPath();ctx.rect(sgn>0?2:-31,-96,29,94);ctx.fill();ctx.stroke();}
    ctx.restore();
    ctx.save();ctx.translate(0,-118+Math.sin(rt*2)*1.5);
    rr(-34,-12,68,24,7);ctx.fillStyle='#0f5a33';ctx.fill();ctx.strokeStyle='#5dffad';ctx.lineWidth=2;ctx.stroke();
    txt(lang==='tr'?'ÇIKIŞ':'EXIT',0,1,15,'#e8fff0');ctx.restore();
  }
  // kilit
  if(L.goal&&!(phase==='winAnim'||phase==='win')){
    const met=phase==='draw'?(preview&&preview.goalMet):goalMet(st);
    const bob=met?0:Math.sin(rt*4)*2;
    ctx.save();ctx.translate(0,-50+bob);
    if(!met&&SPR('lock')){ctx.rotate(Math.sin(rt*3)*.08);lockIcon(0,0,44);}
    else{ctx.beginPath();ctx.arc(0,0,22,0,7);ctx.fillStyle=met?'rgba(20,140,90,.92)':'rgba(170,20,60,.92)';ctx.shadowColor=met?'rgba(47,227,154,.9)':'rgba(255,62,94,.9)';ctx.shadowBlur=14;ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=2;ctx.stroke();
      icon(met?'unlock':'lock',0,1,26,met?'#e8ffe8':'#ffe2a0');}
    ctx.restore();
  }
  ctx.restore();
}
function drawExitCell(){
  const ecx=cxOf(st.exit[0]),ecy=cyOf(st.exit[1]),pulse=.5+.5*Math.sin(rt*4);
  const locked=L.goal&&!(phase==='draw'?(preview&&preview.goalMet):goalMet(st));
  const col=locked?'255,90,120':'47,227,154';
  rr(ecx-CS/2+5*K,ecy-CS/2+5*K,CS-10*K,CS-10*K,12*K);ctx.fillStyle='rgba('+col+','+(.18+.12*pulse)+')';ctx.fill();
  ctx.strokeStyle='rgba('+col+',.95)';ctx.lineWidth=3;ctx.setLineDash([9,7]);ctx.lineDashOffset=-rt*24;ctx.stroke();ctx.setLineDash([]);
  // yukarı ok
  ctx.save();ctx.translate(ecx,ecy-(4+pulse*5)*K);ctx.globalAlpha=.85;if(K!==1)ctx.scale(K,K);
  ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(14,0);ctx.lineTo(5,0);ctx.lineTo(5,14);ctx.lineTo(-5,14);ctx.lineTo(-5,0);ctx.lineTo(-14,0);ctx.closePath();
  ctx.shadowColor='rgba('+col+',.9)';ctx.shadowBlur=10;ctx.fillStyle='rgba('+col+',1)';ctx.fill();ctx.restore();
}

// ---------------------------------------------------------------- rota ve önizleme
function drawRouteCells(){
  if(phase!=='draw')return;
  for(let i=1;i<route.length;i++){const c=route[i];rr(GX+c[0]*CS+6*K,GY+c[1]*CS+6*K,CS-12*K,CS-12*K,12*K);ctx.fillStyle='rgba(46,230,255,.12)';ctx.fill();}
}
function drawRoute(){
  const from=phase==='draw'?0:Math.max(0,(run?run.i:1)-1);
  if(route.length-from<2)return;
  if(phase==='failAnim'||phase==='fail'||phase==='win'||phase==='winAnim')return;
  const P=route.slice(from).map(c=>[cxOf(c[0]),cyOf(c[1])+8*K]);
  if(phase!=='draw'&&run){P[0]=[lerp(P[0][0],P[1][0],clamp(run.p,0,1)),lerp(P[0][1],P[1][1],clamp(run.p,0,1))];}
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  const path=()=>{ctx.beginPath();ctx.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)ctx.lineTo(P[i][0],P[i][1]);};
  ctx.globalAlpha=phase==='draw'?1:.55;
  path();ctx.strokeStyle='rgba(6,4,24,.55)';ctx.lineWidth=20*K;ctx.stroke();
  ctx.save();ctx.shadowColor='rgba(46,230,255,.95)';ctx.shadowBlur=16;path();ctx.strokeStyle='#2ee6ff';ctx.lineWidth=10*K;ctx.stroke();ctx.restore();
  path();ctx.strokeStyle='rgba(225,252,255,.95)';ctx.lineWidth=3.5*K;ctx.setLineDash([1,15*K]);ctx.lineDashOffset=-rt*44;ctx.stroke();ctx.setLineDash([]);
  // düğüm noktaları
  for(let i=1;i<P.length-1;i++){ctx.beginPath();ctx.arc(P[i][0],P[i][1],4*K,0,7);ctx.fillStyle='rgba(10,40,70,.55)';ctx.fill();}
  const a=P[P.length-2],b=P[P.length-1],an=Math.atan2(b[1]-a[1],b[0]-a[0]);
  ctx.translate(b[0],b[1]);ctx.rotate(an);const pk=(phase==='draw'?1+.08*Math.sin(rt*8):1)*K;ctx.scale(pk,pk);
  ctx.beginPath();ctx.moveTo(22,0);ctx.lineTo(-4,-17);ctx.lineTo(-4,17);ctx.closePath();
  ctx.shadowColor='rgba(46,230,255,.95)';ctx.shadowBlur=14;ctx.fillStyle='#2ee6ff';ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='rgba(235,253,255,.95)';ctx.lineWidth=2;ctx.stroke();
  ctx.restore();
}
function arcArrow(x0,y0,x1,y1,color,hgt){
  const mx=(x0+x1)/2,my=(y0+y1)/2-(hgt||34)*K;
  ctx.save();ctx.lineCap='round';
  ctx.strokeStyle='rgba(6,4,24,.6)';ctx.lineWidth=8*K;ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(mx,my,x1,y1);ctx.stroke();
  ctx.shadowColor=color;ctx.shadowBlur=9;ctx.strokeStyle=color;ctx.lineWidth=4*K;ctx.setLineDash([8*K,7*K]);ctx.lineDashOffset=-rt*34*K;
  ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(mx,my,x1,y1);ctx.stroke();ctx.setLineDash([]);
  const an=Math.atan2(y1-my,x1-mx);
  ctx.translate(x1,y1);ctx.rotate(an);if(K!==1)ctx.scale(K,K);ctx.beginPath();ctx.moveTo(5,0);ctx.lineTo(-12,-9);ctx.lineTo(-12,9);ctx.closePath();
  ctx.fillStyle=color;ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=1.5;ctx.stroke();ctx.restore();
}
function badge(x,y,kind){
  const pk=1+.1*Math.sin(rt*6+x);
  ctx.save();ctx.translate(x,y);ctx.scale(pk*K,pk*K);
  const col=kind==='fight'?'#ff2f6d':kind==='anger'?'#ff8a1f':kind==='smash'?'#7a5cff':kind==='trip'?'#b0204a':kind==='boom'?'#ff6a1a':'#2fa37a';
  ctx.save();ctx.shadowColor=rgba(col,.9);ctx.shadowBlur=12;ctx.beginPath();ctx.arc(0,-2,17,0,7);ctx.fillStyle=col;ctx.fill();ctx.restore();
  ctx.beginPath();ctx.arc(0,-2,17,0,7);ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=2;ctx.stroke();
  if(kind==='fight')txt('VS',0,-1,15,'#fff',{});
  else if(kind==='anger')angerMark(0,-2,11,1);
  else if(kind==='smash')icon('smash',0,-2,22,'#fff');
  else if(kind==='trip')txt('-50',0,-1,12,'#fff',{});
  else if(kind==='boom'){const im=SPR('boom');if(im)ctx.drawImage(im,-15,-17,30,30*im.height/im.width);else star(0,-2,11,'#ffe066','#fff',1.5);}
  ctx.restore();
}
function previewEvents(){return preview?[].concat(...preview.steps.map(s=>s.ev)):[];}
function previewGhosts(list){
  if(phase!=='draw'||!preview)return;
  const last={};
  const blown={};
  for(const e of previewEvents()){
    if(e.k==='push'||e.k==='stagger')e.ids.forEach(id=>{last[id]={to:e.to,kind:e.kind};});
    else if(e.k==='boom'){blown[e.id]=1;e.smash.forEach(id=>{blown[id]=1;});for(const g of e.thrown)g.ids.forEach(id=>{last[id]={to:g.to,kind:g.kind==='move'?'anger':g.kind};});}
  }
  for(const id in last){
    const e=st.ents.find(x=>x.id===+id);if(!e)continue;const l=last[id];
    if(blown[id])continue; // patlayan fıçı / patlamayla kırılan eşya: hayalet yok
    const x=cxOf(l.to[0]),y=feetOf(l.to[1]);
    const a=.38+.08*Math.sin(rt*5);
    if(e.type==='cust')list.push({y:y-1,fn:()=>drawChar('cust',custVar(e),x,y,{alpha:a,angry:l.kind!=='topple',flip:true,tt:t})});
    else list.push({y:y-1,fn:()=>drawProp(e.type,x,y,{alpha:a,toppled:x>=cxOf(e.x)?1:-1})});
  }
}
// patlama etki alanı (dünya altında): fıçı hücresi + 4 komşu, turuncu soluk
function drawPreviewAreas(){
  if(phase!=='draw'||!preview)return;
  const s=preview.st,pulse=.5+.5*Math.sin(rt*5);
  for(const e of previewEvents()){
    if(e.k!=='boom')continue;
    const cells=[[e.at[0],e.at[1],1]];
    for(const d of DIRS){const nx=e.at[0]+d[0],ny=e.at[1]+d[1];if(inGrid(s,nx,ny)&&!isWall(s,nx,ny))cells.push([nx,ny,0]);}
    for(const c of cells){
      rr(GX+c[0]*CS+5*K,GY+c[1]*CS+5*K,CS-10*K,CS-10*K,12*K);
      ctx.fillStyle='rgba(255,120,20,'+(c[2]?.34+.1*pulse:.2+.08*pulse)+')';ctx.fill();
      ctx.strokeStyle='rgba(255,160,60,'+(c[2]?.95:.75)+')';ctx.lineWidth=2.5*K;ctx.setLineDash([6*K,5*K]);ctx.lineDashOffset=-rt*20;ctx.stroke();ctx.setLineDash([]);
    }
  }
}
// sendeleme oku: yalpalayan kesikli çizgi
function wobbleArrow(x0,y0,x1,y1,color){
  const dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len,A=7*K;
  const pt=q=>{const w=Math.sin(q*Math.PI*3+rt*6)*A*Math.sin(q*Math.PI);return [x0+dx*q+nx*w,y0+dy*q+ny*w];};
  const path=()=>{ctx.beginPath();for(let i=0;i<=20;i++){const p=pt(i/20*.9);i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);}};
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  path();ctx.strokeStyle='rgba(6,4,24,.6)';ctx.lineWidth=8*K;ctx.stroke();
  ctx.shadowColor=color;ctx.shadowBlur=9;path();ctx.strokeStyle=color;ctx.lineWidth=4*K;ctx.setLineDash([6*K,6*K]);ctx.lineDashOffset=-rt*34*K;ctx.stroke();ctx.setLineDash([]);
  const p=pt(.9),an=Math.atan2(y1-p[1],x1-p[0]);
  ctx.translate(x1,y1);ctx.rotate(an);ctx.scale(K,K);ctx.beginPath();ctx.moveTo(5,0);ctx.lineTo(-12,-9);ctx.lineTo(-12,9);ctx.closePath();
  ctx.fillStyle=color;ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=1.5;ctx.stroke();ctx.restore();
}
function drawPreviewMarks(){
  if(phase!=='draw'||!preview)return;
  const kcol=k=>k==='fight'?'#ff2f6d':k==='anger'?'#ffa53a':'#ff6fd0';
  for(const e of previewEvents()){
    if(e.k==='push'){
      const col=kcol(e.kind);
      const x0=cxOf(e.from[0]),y0=cyOf(e.from[1]),x1=cxOf(e.to[0]),y1=cyOf(e.to[1]);
      arcArrow(x0,y0-6*K,x1,y1-6*K,col);
      if(e.kind==='fight'||e.kind==='anger')badge(x1+26*K,y1-30*K,e.kind);
    }else if(e.k==='stagger'){
      const x0=cxOf(e.from[0]),y0=cyOf(e.from[1]),x1=cxOf(e.to[0]),y1=cyOf(e.to[1]);
      wobbleArrow(x0,y0-6*K,x1,y1-6*K,e.kind==='move'?'#d9f7a0':kcol(e.kind));
      if(e.kind==='fight'||e.kind==='anger')badge(x1+26*K,y1-30*K,e.kind);
    }else if(e.k==='boom'){
      const bx=cxOf(e.at[0]),by=cyOf(e.at[1]);
      for(const g of e.thrown){
        const x0=cxOf(g.from[0]),y0=cyOf(g.from[1]),x1=cxOf(g.to[0]),y1=cyOf(g.to[1]);
        if(!same(g.from,g.to))arcArrow(x0,y0-6*K,x1,y1-6*K,kcol(g.kind),46);
        if(g.kind==='fight'||g.kind==='anger')badge(x1+26*K,y1-30*K,g.kind);
      }
      for(const id of e.smash){const s=preview.st.ents.find(z=>z.id===id);if(s)badge(cxOf(s.x)+26*K,cyOf(s.y)-30*K,'smash');}
      badge(bx,by-44*K,'boom');
    }else if(e.k==='smash')badge(cxOf(e.at[0])+26*K,cyOf(e.at[1])-30*K,'smash');
    else if(e.k==='trip')badge(cxOf(e.at[0])+26*K,cyOf(e.at[1])-30*K,'trip');
  }
  if(preview.fail&&preview.failAt>=0&&route[preview.failAt]){
    const c=route[preview.failAt],x=cxOf(c[0]),y=cyOf(c[1]),k=Math.sin(rt*9),a=.35+.2*k,s=(1+.12*k)*K;
    rr(x-CS/2+5*K,y-CS/2+5*K,CS-10*K,CS-10*K,12*K);ctx.fillStyle='rgba(255,30,80,'+a+')';ctx.fill();
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(-17,-17);ctx.lineTo(17,17);ctx.moveTo(17,-17);ctx.lineTo(-17,17);
    ctx.shadowColor='rgba(255,40,80,.95)';ctx.shadowBlur=14;ctx.strokeStyle='#fff';ctx.lineWidth=12;ctx.stroke();ctx.shadowBlur=0;ctx.strokeStyle='#ff2d55';ctx.lineWidth=6;ctx.stroke();ctx.restore();
    failLabel(x,y);
  }
}
function failReason(){
  const k=preview&&preview.fail;if(!k)return '';
  if(k==='goal'){const gk=L.goal?Object.keys(L.goal)[0]:'fight',n=L.goal?L.goal[gk]:1,pl=n!==1&&TXT[lang]['rwGoal_'+gk+'_n']!=null;
    return T('rwGoal_'+gk+(pl?'_n':'')).replace('{n}',n);}
  return T('rw'+k);
}
function failLabel(x,y){
  const s=failReason();if(!s)return;
  const px=fitPx(s,W-2*GX-36,19,800),h=34;ctx.font=FONT(px,800);
  const w=Math.ceil(ctx.measureText(s).width)+30,gx1=GX+st.w*CS;
  const cx=clamp(x,GX+w/2,gx1-w/2),row0=y<GY+CS;
  const py=row0?y+CS/2+h/2+2:y-CS/2-h/2+2;
  const a=clamp((rt-fLblT)/.18,0,1);
  ctx.save();ctx.globalAlpha=a;
  // kuyruk
  const ty=row0?py-h/2:py+h/2,dir=row0?-1:1,tx=clamp(x,cx-w/2+16,cx+w/2-16);
  ctx.beginPath();ctx.moveTo(tx-8,ty);ctx.lineTo(tx,ty+dir*9);ctx.lineTo(tx+8,ty);ctx.closePath();ctx.fillStyle='#ff3e5e';ctx.fill();
  glassPanel(cx-w/2,py-h/2,w,h,h/2,{border:NEON.red,blur:16,ga:.7,top:'rgba(46,16,52,.95)',bot:'rgba(20,8,30,.96)'});
  txt(s,cx,py+1,px,'#fff',{w:800});
  ctx.restore();
}
function drawVision(){
  const s=phase==='draw'&&preview?preview.st:st;
  for(const g of s.ents){
    if(g.type!=='guard')continue;
    const cells=guardVision(s,g);if(!cells.length)continue;
    const d=DIRS[g.dir],a=.22+.08*Math.sin(rt*5);
    cells.forEach((c,i)=>{rr(GX+c[0]*CS+5*K,GY+c[1]*CS+5*K,CS-10*K,CS-10*K,12*K);ctx.fillStyle='rgba(255,30,70,'+(a*(1-i*.1))+')';ctx.fill();ctx.strokeStyle='rgba(255,60,100,'+(.35*(1-i*.12))+')';ctx.lineWidth=1.2;ctx.stroke();});
    const x0=cxOf(g.x)+d[0]*24*K,y0=cyOf(g.y)-12*K+d[1]*24*K,last=cells[cells.length-1];
    const x1=cxOf(last[0])+d[0]*34*K,y1=cyOf(last[1])-12*K+d[1]*34*K;
    ctx.save();ctx.lineCap='round';
    const gr=ctx.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,'rgba(255,40,90,.9)');gr.addColorStop(1,'rgba(255,40,90,.05)');
    ctx.shadowColor='rgba(255,40,90,.9)';ctx.shadowBlur=14;ctx.strokeStyle=gr;ctx.lineWidth=8*K;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();
    ctx.shadowBlur=0;ctx.strokeStyle='rgba(255,225,235,.9)';ctx.lineWidth=2.5*K;ctx.setLineDash([10*K,8*K]);ctx.lineDashOffset=-rt*40;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();ctx.setLineDash([]);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- dünya
function entPos(e,k,n,pair){
  const v=vis[e.id],sg=segAt(v);let x=cxOf(e.x),y=feetOf(e.y),rot=0,flying=false,lift=0,prog=0,dirx=0;
  if(!pair&&n>1&&!sg){x+=(k-(n-1)/2)*24*K;y+=((k%2)*5-2)*K;}
  if(sg){
    const p=(t-sg.t0)/sg.dur;dirx=Math.sign(sg.tx-sg.fx);
    if(p<0){x=sg.fx;y=sg.fy;}
    else if(sg.kind==='stagger'){ // üç yalpalama: ileri-geri sendeleyerek, yana zikzak
      const f=easeOut(p)*.85+p*.15,len=Math.hypot(sg.tx-sg.fx,sg.ty-sg.fy)||1,nx=-(sg.ty-sg.fy)/len,ny=(sg.tx-sg.fx)/len;
      const w=Math.sin(p*Math.PI*3)*CS*.2*(1-p*.6)*sg.sg;
      x=lerp(sg.fx,sg.tx,f)+nx*w;y=lerp(sg.fy,sg.ty,f)+ny*w*.5;
      lift=Math.abs(Math.sin(p*Math.PI*3))*9*K;rot=Math.sin(p*Math.PI*3+.6)*.38*(1-p*.5)*sg.sg;
    }else if(sg.kind==='walk'){
      x=lerp(sg.fx,sg.tx,p);y=lerp(sg.fy,sg.ty,p);lift=Math.abs(Math.sin(p*Math.PI*2))*7*K;rot=Math.sin(p*Math.PI*4)*.07;
    }else{x=lerp(sg.fx,sg.tx,p);y=lerp(sg.fy,sg.ty,p);lift=Math.sin(Math.PI*p)*sg.h;rot=p*Math.PI*2*sg.spin;flying=true;prog=p;}
  }
  return {x,y,rot,flying,lift,prog,seg:sg,dirx};
}
function playerState(){
  const o={x:0,y:0,flip:false,rot:0,sx:1,sy:1,alpha:1,ko:false,hidden:false,lift:0,angry:false};
  const breathe=Math.sin(rt*3.2);
  if(phase==='draw'||!run){
    o.x=cxOf(st.start[0]);o.y=feetOf(st.start[1]);
    if(route.length>1)o.flip=route[1][0]<st.start[0];
    o.sy=1+.03*breathe;o.sx=1-.02*breathe;return o;
  }
  const a=route[run.i-1],b=route[run.i]||a;
  const dx=b[0]-a[0];
  if(phase==='run'){
    const p=clamp(run.p,0,1);
    o.x=lerp(cxOf(a[0]),cxOf(b[0]),p);o.y=lerp(feetOf(a[1]),feetOf(b[1]),p);
    o.lift=Math.abs(Math.sin(Math.PI*p))*11*K;
    o.flip=dx<0||(dx===0&&lastFlip);if(dx!==0)lastFlip=dx<0;
    const contact=1-Math.min(1,Math.abs(Math.sin(Math.PI*p))*3);
    o.sy=1-.08*contact+.04*Math.sin(Math.PI*p);o.sx=1+.07*contact;
    o.rot=(dx!==0?dx*.12:0)+Math.sin(Math.PI*2*p)*.04;
    const lk=(t-lungeT)/.18;if(lk>=0&&lk<1){const s=Math.sin(lk*Math.PI);o.x+=lungeDir[0]*12*K*s;o.y+=lungeDir[1]*8*K*s;o.sx*=1+.12*s;o.sy*=1-.08*s;o.rot+=(lungeDir[0]||0)*.2*s;}
    const tk=(t-tripT)/.4;if(tk>=0&&tk<1){o.rot+=Math.sin(tk*Math.PI*3)*.35*(1-tk);}
    return o;
  }
  if(phase==='winAnim'||phase==='win'){
    const p=clamp((t-phaseT)/.6,0,1);
    o.x=cxOf(b[0]);o.y=feetOf(b[1])-p*60*K;o.alpha=1-p;o.sx=o.sy=1-p*.3;o.lift=Math.abs(Math.sin(p*Math.PI*3))*8*K;
    if(phase==='win')o.hidden=true;return o;
  }
  // başarısızlık
  const f=failInfo||{x:cxOf(b[0]),y:feetOf(b[1]),bx:cxOf(a[0]),by:feetOf(a[1])};
  const k=t-phaseT;o.flip=dx<0;
  if(failKind==='guard'){
    o.x=f.x;o.y=f.y;o.x+=Math.sin(k*50)*(k<.5?3:0);o.sy=1+.06*Math.min(1,k*4);o.lift=k<.25?Math.sin(k/.25*Math.PI)*16*K:0;return o;
  }
  if(failKind==='goal'){
    const p=clamp(k/.5,0,1);o.x=lerp(f.x,f.bx,p*.6);o.y=lerp(f.y,f.by,p*.6);o.lift=Math.sin(p*Math.PI)*24*K;o.rot=-Math.sin(p*Math.PI)*.4;
    if(p>=1){o.sy=.94+.06*Math.sin(rt*3);}return o;
  }
  // dayak / sıkışma: önce kavga bulutu, sonra geri savrulup KO
  if(k<.45){o.hidden=true;o.x=f.x;o.y=f.y;return o;}
  const p=clamp((k-.45)/.5,0,1);
  o.x=lerp(f.x,f.bx,p);o.y=lerp(f.y,f.by,p);o.lift=Math.sin(Math.PI*p)*60*K;
  if(p<1){o.rot=p*Math.PI*3*(dx>0?-1:1);}else{o.ko=true;const sk=squash({land:phaseT+.95},t);o.sx=sk[0];o.sy=sk[1];}
  return o;
}
let lastFlip=false;
function drawWorld(){
  const list=[];
  // duvarlar (#) sandık olarak
  for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++)if(isWall(st,x,y)){
    const px=cxOf(x),py=feetOf(y);list.push({y:py,shadow:()=>shadow(px,py,34*K,.9),fn:()=>drawProp('wall',px,py,{})});
  }
  const cells={};
  for(const e of st.ents){
    const v=vis[e.id];if(v&&v.hidden)continue;
    if(e.gone&&!(v&&(v.smash||(v.goneAt!=null&&t<v.goneAt))))continue;
    const k=e.x+','+e.y;(cells[k]=cells[k]||[]).push(e);
  }
  for(const key in cells){
    const arr=cells[key],n=arr.length;
    const chair=arr.find(e=>e.type==='chair'&&!e.toppled);
    const seatedCust=arr.find(e=>e.type==='cust'&&e.seated);
    const pair=n===2&&chair&&seatedCust;
    const anyFly=arr.some(e=>segAt(vis[e.id]));
    const fighters=arr.filter(e=>e.type==='cust'&&e.fight);
    const cloud=fighters.length>=2&&!anyFly&&fighters.every(e=>t>=vis[e.id].reactAt);
    arr.forEach((e,i)=>{
      const p=entPos(e,i,n,pair),v=vis[e.id],react=t>=v.reactAt;
      const sq=squash(v,t);
      const dk=p.flying?2000:0;
      if(e.type==='cust'){
        if(cloud)return;
        if(pair&&e===seatedCust&&!p.flying)return; // sandalye ile birlikte çiziliyor
        const angry=(e.angry||e.fight)&&react&&!p.flying;
        const br=Math.sin(rt*2.6+e.id*1.7);
        let sx=sq[0]*(1-.015*br),sy=sq[1]*(1+.025*br),jx=0,rot=p.rot;
        if(angry){jx=Math.sin(rt*42+e.id)*1.8*K;sy*=1+.03*Math.sin(rt*16+e.id);}
        else if(e.drunk&&!p.seg){const w=rt*2.3+e.id;rot+=Math.sin(w)*.1;jx=Math.sin(w+.7)*3*K;} // sarhoş: sakinken hafif sallanma
        const flip=p.seg&&p.seg.kind==='walk'&&p.dirx?p.dirx<0:e.id%2===0;
        list.push({y:p.y+dk,shadow:p.flying?()=>shadow(p.x,p.y,18*K,.6):()=>shadow(p.x,p.y,22*K),fn:()=>{
          drawChar('cust',custVar(e),p.x+jx,p.y-p.lift,{angry,flip,rot,sx,sy,tt:rt+e.id,pose:p.flying?'up':null});
          if(angry){const a=.65+.35*Math.sin(rt*9+e.id);const s=1+.15*Math.max(0,Math.sin(rt*6+e.id));angerMark(p.x+18*K,p.y-CH-2*K,12*K*s,a);}
        }});
      }else if(e.type==='guard'){
        const alert=(phase==='failAnim'||phase==='fail')&&failKind==='guard'&&failInfo&&failInfo.guard===e.id;
        const br=Math.sin(rt*2.4+e.id);
        list.push({y:p.y,shadow:()=>shadow(p.x,p.y,22*K),fn:()=>{
          drawChar('guard',1,p.x+(alert?Math.sin(rt*40)*2*K:0),p.y,{angry:alert,flip:e.dir===3,sx:1-.015*br,sy:1+.025*br,tt:rt});
          if(!alert){const d=DIRS[e.dir];ctx.save();ctx.translate(p.x+d[0]*34*K,p.y-30*K+d[1]*26*K);ctx.rotate(Math.atan2(d[1],d[0]));if(K!==1)ctx.scale(K,K);
            ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(-5,-8);ctx.lineTo(-5,8);ctx.closePath();ctx.shadowColor='rgba(255,40,90,.9)';ctx.shadowBlur=8;ctx.fillStyle='#ff2d55';ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke();ctx.restore();}
          else if(!SPR('guard_alert')){txt('!',p.x+22*K,p.y-CH-10*K+Math.sin(rt*12)*3,40*K,'#ff3b30',{stroke:'#fff',sw:6});}
        }});
      }else{
        const top=e.toppled&&(react||p.flying);
        let sm=null;
        if(v.smash){const k=(t-v.smash.t0)/.2;sm=clamp(k,0,1);}
        list.push({y:p.y-(top?6*K:0)+dk,shadow:p.flying?()=>shadow(p.x,p.y,20*K,.5):()=>shadow(p.x,p.y,(top?32:28)*K),fn:()=>{
          if(sm!=null){const d=v.smash.dir;drawProp(e.type,p.x+d[0]*CS*.3*sm+Math.sin(rt*60)*3*K,p.y+d[1]*CS*.2*sm,{sx:1+sm*.3,sy:1-sm*.5});return;}
          if(p.flying){const s=propSize(e.type);const flyRot=p.rot+(e.toppled?v.tsign*Math.PI/2*p.prog:0);
            ctx.save();ctx.translate(p.x,p.y-p.lift-s.h/2);ctx.rotate(flyRot);ctx.translate(0,s.h/2);drawProp(e.type,0,0,{});ctx.restore();
            if(e.type==='keg')kegSpark(p.x,p.y-p.lift,s,1.6);return;}
          if(e.type==='keg'){ // fitil titreşimi: patlamaya yakınken sallanır
            const left=v.goneAt!=null?v.goneAt-t:9,jit=left<.4?Math.sin(rt*70)*2.5*K*(1-left/.4):0,sw=left<.4?1+.12*(1-left/.4):1;
            drawProp('keg',p.x+jit,p.y,{sx:sq[0]*sw,sy:sq[1]*sw});kegSpark(p.x+jit,p.y,propSize('keg'),left<.4?2.2:1);return;}
          drawProp(e.type,p.x,p.y,{toppled:top?v.tsign:0,sx:sq[0],sy:sq[1]});
          if(pair&&e===chair)drawSeated(seatedCust,p.x,p.y);
        }});
      }
    });
    if(cloud){const c=fighters[0];const x=cxOf(c.x),y=feetOf(c.y),b=brawlGet(c.x+','+c.y,fighters.length);
      list.push({y:y+1,shadow:()=>shadow(x,y,CS*.5*brawlSize(b)*brawlOpen(b)),fn:()=>fightCloud(x,y,fighters.map(f=>f.id),b)});}
  }
  previewGhosts(list);
  // oyuncu
  const pl=playerState();
  if(!pl.hidden){
    list.push({y:pl.y+(phase==='winAnim'?-200:2),shadow:()=>shadow(pl.x,pl.y,22*K*(1-pl.lift/(120*K)),pl.alpha),fn:()=>{
      drawChar('hero',1,pl.x,pl.y-pl.lift,{flip:pl.flip,rot:pl.rot,sx:pl.sx,sy:pl.sy,alpha:pl.alpha,ko:pl.ko,tt:rt,pose:phase==='run'?'walk':(failKind==='guard'&&phase!=='draw'?'up':null)});
      if(pl.ko&&!SPR('hero_ko')){for(let i=0;i<3;i++){const a=rt*4+i*2.1;goldStar(pl.x+Math.cos(a)*26*K,pl.y-58*K+Math.sin(a)*8*K,6*K,true);}}
    }});
  }
  // kavga bulutu (dayak anında oyuncunun üstünde)
  if((failKind==='angry'||failKind==='jam')&&(phase==='failAnim')&&t-phaseT<.5&&failInfo){
    const fx=failInfo.x,fy=failInfo.y;
    const b=brawlGet('fail',2,phaseT);b.until=phaseT+.5;
    list.push({y:fy+3,fn:()=>{fightCloud(fx,fy,[1,2],b);}});
  }
  list.sort((a,b)=>a.y-b.y);
  for(const d of list)if(d.shadow)d.shadow();
  for(const d of list)d.fn();
}
// fitil kıvılcımı (keg.webp'te fitil ucu sağ üstte)
function kegSpark(x,y,s,amp){
  const fx=x+s.w*.14,fy=y-s.h*.86,fl=.75+.25*Math.sin(rt*31)+.15*Math.sin(rt*13.7);
  ctx.save();ctx.globalCompositeOperation='lighter';
  const r=CS*.17*fl*(amp||1),g=ctx.createRadialGradient(fx,fy,0,fx,fy,r);
  g.addColorStop(0,'rgba(255,250,200,.95)');g.addColorStop(.35,'rgba(255,190,60,.6)');g.addColorStop(1,'rgba(255,120,20,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(fx,fy,r,0,7);ctx.fill();
  for(let i=0;i<3;i++){const a=rt*9+i*2.1,d=r*(.5+.4*Math.sin(rt*17+i));ctx.fillStyle='rgba(255,230,120,'+(.6+.4*Math.sin(rt*23+i))+')';ctx.beginPath();ctx.arc(fx+Math.cos(a)*d,fy+Math.sin(a)*d*.8-d*.3,1.6*K+.4,0,7);ctx.fill();}
  ctx.restore();
}
function drawSeated(e,x,y){
  // sandalyenin üstünde oturan müşteri: alt kısmı sandalyeyle örtülü
  const s=propSize('chair');const seatY=y-s.h*.6; // tabure minderi yüksekte
  const br=Math.sin(rt*2.6+e.id*1.7);
  const cy=seatY+CH*.4;
  ctx.save();ctx.beginPath();ctx.rect(x-80,y-300,160,300-(y-seatY)+6);ctx.clip();
  drawChar('cust',custVar(e),x,cy,{flip:e.id%2===0,sx:1-.015*br,sy:1+.025*br,tt:rt+e.id,pose:'sit'});
  ctx.restore();
  drawProp('chair',x,y,{clipAbove:-(y-seatY)-2});
}
function drawBlasts(){
  const img=SPR('boom');
  for(const b of blasts){
    const k=(t-b.t0)/.6;if(k<0||k>1)continue;
    const R=CS*1.25*b.s;
    // şok halkası
    ctx.save();ctx.globalAlpha=(1-k)*.8;ctx.shadowColor='rgba(46,230,255,.9)';ctx.shadowBlur=14;ctx.strokeStyle='rgba(225,250,255,1)';ctx.lineWidth=Math.max(1,10*K*(1-k));
    ctx.beginPath();ctx.ellipse(b.x,b.y+CS*.3,R*(.4+1.6*easeOut(k)),R*(.4+1.6*easeOut(k))*.55,0,0,7);ctx.stroke();ctx.restore();
    // parlama
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.max(0,1-k*1.6);
    const g=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,R*1.5);g.addColorStop(0,'rgba(255,240,180,.9)');g.addColorStop(.4,'rgba(255,150,40,.5)');g.addColorStop(1,'rgba(255,90,0,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(b.x,b.y,R*1.5,0,7);ctx.fill();ctx.restore();
    // patlama sprite'ı: hızla büyür, biraz şişer, söner
    const sc=k<.13?easeOutBack(k/.13)*1.05:1.05+.2*(k-.13),a=k<.5?1:1-(k-.5)/.5;
    ctx.save();ctx.translate(b.x,b.y);ctx.rotate((b.x%7)*.1+k*.25);ctx.scale(sc,sc);ctx.globalAlpha*=a;
    if(img){const w=R*2,h=w*img.height/img.width;ctx.drawImage(img,-w/2,-h/2,w,h);}
    else{star(0,0,R*.9,'#ffb02e','#a8241a',4);star(0,0,R*.5,'#fff3a0');}
    ctx.restore();
  }
}
function drawFx(){
  drawBlasts();
  for(const p of parts){
    const a=t-p.t0,k=1-a/p.life;
    const x=p.x+p.vx*a,y=p.y+p.vy*a+.5*p.g*a*a;
    ctx.save();ctx.globalAlpha=clamp(k*1.4,0,1);
    if(p.kind==='star'){ctx.translate(x,y);ctx.rotate(p.rot+p.vr*a);goldStar(0,0,p.size+2,true);}
    else if(p.kind==='chip'){ctx.translate(x,y);ctx.rotate(p.rot+p.vr*a);ctx.fillStyle=p.color;ctx.fillRect(-p.size,-p.size*.3,p.size*2,p.size*.6);}
    else if(p.kind==='dust'){ctx.globalAlpha=clamp(k,0,1)*.7;ctx.fillStyle=(p.color.indexOf('rgba(')===0?p.color+'.6)':'rgba(215,215,255,.6)');ctx.beginPath();ctx.arc(x,y,p.size*(1.6-k*.7),0,7);ctx.fill();}
    else{ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(x,y,p.size*k+1,0,7);ctx.fill();}
    ctx.restore();
  }
  for(const p of popups){
    const a=(t-p.t0-(p.delay||0));if(a<0)continue;const q=a/p.life;
    const sc=q<.14?easeOutBack(q/.14)*1.15:1.15-Math.min(.15,(q-.14)*.6);
    ctx.save();ctx.globalAlpha=q>.7?1-(q-.7)/.3:1;
    ctx.translate(clamp(p.x,80,W-80),p.y-easeOut(Math.min(1,q*1.4))*40);ctx.scale(sc,sc);ctx.rotate(p.rot);
    ctx.shadowColor=p.color;ctx.shadowBlur=14;txt(p.text,0,0,p.size,p.color,{stroke:'#140d33',sw:Math.max(5,p.size*.24)});ctx.shadowBlur=0;txt(p.text,0,0,p.size,p.color,{});ctx.restore();
  }
}
function drawCoins(){
  for(const c of coins){
    const k=(rt-c.t0)/c.dur;if(k<0){drawCoin(c.x0,c.y0,1,c.spin);continue;}
    const q=k*k*(3-2*k),u=1-q;
    const x=u*u*c.x0+2*u*q*c.cx+q*q*HUD_COIN.x,y=u*u*c.y0+2*u*q*c.cy+q*q*HUD_COIN.y;
    drawCoin(x,y,1-.35*q,c.spin+rt*12);
  }
}
function drawCoin(x,y,s,spin){
  const w=Math.abs(Math.cos(spin))*.7+.3;
  ctx.save();ctx.translate(x,y);ctx.scale(s*w,s);
  ctx.beginPath();ctx.arc(0,0,11,0,7);ctx.fillStyle='#b8860b';ctx.fill();
  ctx.beginPath();ctx.arc(0,-1,10,0,7);const g=ctx.createLinearGradient(0,-10,0,10);g.addColorStop(0,'#fff19a');g.addColorStop(1,'#f0a818');ctx.fillStyle=g;ctx.fill();
  ctx.strokeStyle='#8a5a00';ctx.lineWidth=2;ctx.stroke();
  txt('$',0,0,13,'#9a6400',{w:800});ctx.restore();
}

// ---------------------------------------------------------------- HUD
function drawHud(){
  // cam üst bant, altında macenta -> camgöbeği neon çizgi
  ctx.save();
  const g=ctx.createLinearGradient(0,0,0,86);g.addColorStop(0,'rgba(22,16,56,.95)');g.addColorStop(1,'rgba(10,8,30,.92)');ctx.fillStyle=g;ctx.fillRect(0,0,W,86);
  const lg=ctx.createLinearGradient(0,0,W,0);lg.addColorStop(0,NEON.mag);lg.addColorStop(1,NEON.cyan);
  ctx.shadowColor='rgba(255,62,165,.85)';ctx.shadowBlur=10;ctx.fillStyle=lg;ctx.fillRect(0,85,W,2);
  ctx.restore();
  const busy=phase==='run';
  btn('back',10,16,52,52,{ghost:true,color:NEON.cyan,icon:'back',on:!busy},()=>goScreen('levels'));
  // bölüm adı + hedef
  txt(T('level')+' '+(li+1),72,32,24,NEON.txt,{align:'left'});
  if(L.goal){
    const gk=Object.keys(L.goal)[0],need=L.goal[gk];
    const s=phase==='draw'?(preview?preview.st:st):st;
    const have=Math.min(need,(s.stats&&s.stats[gk])|0),met=have>=need;
    const x=70,y=50,w=128,h=26;
    const gp=phase==='draw'&&preview&&preview.fail==='goal'&&!met,pk=gp?.5+.5*Math.sin(rt*8):0;
    ctx.save();if(gp){ctx.translate(x+w/2,y+h/2);const sc=1+.07*pk;ctx.scale(sc,sc);ctx.translate(-(x+w/2),-(y+h/2));}
    const bc=met?NEON.green:gp?NEON.red:NEON.cyan;
    ctx.save();ctx.shadowColor=rgba(bc,gp?.5+.4*pk:.45);ctx.shadowBlur=gp?14:8;
    rr(x,y,w,h,13);ctx.fillStyle=met?'rgba(16,110,76,.92)':gp?'rgba('+Math.round(90+100*pk)+',16,52,.95)':'rgba(24,18,60,.92)';ctx.fill();ctx.restore();
    rr(x,y,w,h,13);ctx.strokeStyle=bc;ctx.lineWidth=gp?1.5+1.5*pk:1.5;ctx.stroke();
    ctx.save();ctx.translate(x+15,y+13);
    if(met)icon('check',0,0,20,'#ffffff');else if(gk==='fight')icon('fist',0,0,18,'#ffc2e2');else if(gk==='anger')angerMark(0,0,8,1);else icon('chair',0,0,18,'#bff6ff');
    ctx.restore();
    txt(T('g'+gk)+' '+have+'/'+need,x+30,y+14,16,'#fff',{align:'left'});
    ctx.restore();
  }else{
    const bs=save.stars[li]|0;for(let i=0;i<3;i++)goldStar(84+i*22,62,8,i<bs);
  }
  // kalan hamle
  const left=L.moves-(route.length-1);
  const mb=Math.max(0,1-(rt-movesBump)/.25),ms=1+.18*Math.sin(mb*Math.PI);
  ctx.save();ctx.translate(262,42);ctx.scale(ms,ms);
  const rc=left<=2?NEON.red:NEON.cyan;
  ctx.save();ctx.shadowColor=rgba(rc,.7);ctx.shadowBlur=14;
  ctx.beginPath();ctx.arc(0,0,33,0,7);const mg=ctx.createRadialGradient(0,-8,4,0,0,34);mg.addColorStop(0,'rgba(46,36,110,.98)');mg.addColorStop(1,'rgba(14,10,40,.98)');ctx.fillStyle=mg;ctx.fill();ctx.restore();
  ctx.beginPath();ctx.arc(0,0,32,0,7);ctx.strokeStyle=rc;ctx.lineWidth=2.5;ctx.stroke();
  txt(''+left,0,-4,30,left<=2?'#ff6f88':'#fff',{});
  txt(T('moves'),0,17,10,left<=2?'#ff9db0':'#8fefff',{w:800});
  ctx.restore();
  // kaos
  const sc=Math.round(phase==='draw'?(preview&&!preview.fail?preview.score:(preview?preview.score:0)):hudShown);
  const hb=Math.max(0,1-(rt-hudBump)/.2),hs=1+.2*Math.sin(hb*Math.PI);
  drawCoin(HUD_COIN.x,HUD_COIN.y,1.1*hs,rt*2);
  ctx.save();ctx.translate(368,28);ctx.scale(hs,hs);ctx.shadowColor='rgba(255,210,63,.7)';ctx.shadowBlur=10;txt(''+sc,0,0,26,NEON.yel,{align:'left'});ctx.restore();
  { // etiket puanla çakışırsa sağa kayar (en çok 472), yine sığmazsa küçülür
    ctx.font=FONT(26);const sx1=368+ctx.measureText(''+sc).width+10,lb=T('chaos');ctx.font=FONT(13,800);
    const lx=Math.min(472,Math.max(452,sx1+ctx.measureText(lb).width)),lpx=fitPx(lb,lx-sx1,13,800);
    if(lpx>=9)txt(lb,lx,28,lpx,NEON.sub,{align:'right',w:800});}
  const bx=322,bw=136,by=50,bh=14;
  rr(bx,by,bw,bh,7);ctx.fillStyle='rgba(255,255,255,.07)';ctx.fill();ctx.strokeStyle='rgba(200,200,255,.22)';ctx.lineWidth=1;ctx.stroke();
  const fr=clamp(sc/L.stars[1],0,1);
  if(fr>0){ctx.save();rr(bx+2,by+2,Math.max(10,(bw-4)*fr),bh-4,5);const fg=ctx.createLinearGradient(bx,0,bx+bw,0);fg.addColorStop(0,NEON.mag);fg.addColorStop(1,NEON.yel);ctx.shadowColor='rgba(255,62,165,.8)';ctx.shadowBlur=8;ctx.fillStyle=fg;ctx.fill();ctx.restore();}
  const done=phase==='draw'?(atExit()&&preview&&!preview.fail):(phase==='win'||phase==='winAnim'||(phase==='run'));
  const marks=[[0,done],[L.stars[0]/L.stars[1],sc>=L.stars[0]],[1,sc>=L.stars[1]]];
  marks.forEach((m,i)=>goldStar(bx+6+(bw-12)*m[0],by+bh/2,i===0?9:11,m[1]&&(i>0||done)));
  btn('settings',W-62,16,52,52,{ghost:true,color:NEON.cyan,icon:'gear'},()=>{modal='settings';});
  if(hasHelp()&&phase==='draw'&&!hintsHidden&&!tut&&!intro)btn('help',W-54,98,40,40,{color:NEON.mag,icon:'help',round:true,isz:22},()=>{openTut();});
}
function drawBottom(){
  const y=878;
  ctx.save();const bgr=ctx.createLinearGradient(0,y-6,0,H);bgr.addColorStop(0,'rgba(10,8,30,.55)');bgr.addColorStop(1,'rgba(8,6,24,.85)');ctx.fillStyle=bgr;ctx.fillRect(0,y-6,W,H-y+6);
  ctx.fillStyle='rgba(46,230,255,.35)';ctx.fillRect(0,y-6,W,1);ctx.restore();
  const draw=phase==='draw';
  const ready=draw&&atExit();
  const pulse=ready?1+.04*Math.sin(rt*7):1;
  const goCol=ready?(preview&&preview.fail?'#ff7a3d':NEON.mag):'#3b3470',goGlow=ready&&!(preview&&preview.fail)?'rgba(255,62,165,.9)':null;
  whistleBtn=null;
  if(L.whistle){ // ıslıklı bölüm: alt çubukta dört düğme
    btn('undo',18,y+6,90,66,{ghost:true,color:NEON.cyan,icon:'undo',label:T('undo'),on:draw&&canUndo()},undo);
    btn('reset',116,y+6,90,66,{ghost:true,color:NEON.cyan,icon:'reset',label:T('reset'),on:draw&&canUndo()},resetRoute);
    const used=whistleId!=null,wx=214,wy=y+6,ww=86,wh=66;
    whistleBtn={x:wx,y:wy,w:ww,h:wh};
    btn('whistle',wx,wy,ww,wh,{ghost:!whistleMode,color:whistleMode?'#14a8c8':NEON.cyan,img:'whistle',isz:40,label:T('whistle'),on:draw&&!used&&wOpts.length>0,
      pulse:whistleMode?1+.05*Math.sin(rt*9):1,glow:whistleMode?'rgba(46,230,255,.95)':null},toggleWhistleMode);
    // tek kullanımlık: sayaç rozeti ya da kullanıldı işareti
    ctx.save();ctx.translate(wx+ww-8,wy+6);ctx.shadowColor=used?'rgba(47,227,154,.9)':'rgba(255,62,165,.9)';ctx.shadowBlur=10;
    ctx.beginPath();ctx.arc(0,0,12,0,7);ctx.fillStyle=used?'#13a173':NEON.mag;ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke();
    if(used)icon('check',0,1,16,'#ffffff');else txt('1',0,1,15,'#fff',{});ctx.restore();
    btn('go',308,y+4,212,70,{color:goCol,label:T('go'),px:36,on:draw,pulse,glow:goGlow},go);
    if(whistleMode&&!hintsHidden){
      const s=T('whistlePick'),px=fitPx(s,W-80,19),yy=826+Math.sin(rt*4)*2;ctx.font=FONT(px);const w=ctx.measureText(s).width+40;
      glassPanel(W/2-w/2,yy,w,40,20,{border:NEON.cyan,blur:16});
      txt(s,W/2,yy+21,px,'#e8fbff');
    }
  }else{
  btn('undo',22,y+6,104,66,{ghost:true,color:NEON.cyan,icon:'undo',label:T('undo'),on:draw&&route.length>1},undo);
  btn('reset',136,y+6,104,66,{ghost:true,color:NEON.cyan,icon:'reset',label:T('reset'),on:draw&&route.length>1},resetRoute);
  btn('go',252,y+4,266,70,{color:goCol,label:T('go'),px:36,on:draw,pulse,glow:goGlow},go);
  }
  if(toast&&rt-toast.t0<1.8&&!hintsHidden){
    const a=Math.min(1,(1.8-(rt-toast.t0))*3),yy=820-easeOut(Math.min(1,(rt-toast.t0)*5))*8;
    ctx.save();ctx.globalAlpha=a;ctx.font=FONT(20);const w=ctx.measureText(toast.text).width+44;
    glassPanel(W/2-w/2,yy,w,42,21,{border:NEON.red,blur:16,ga:.7,top:'rgba(60,14,48,.95)',bot:'rgba(26,8,30,.96)'});
    txt(toast.text,W/2,yy+22,20,'#fff');ctx.restore();
  }
}
function drawCombo(){
  if(!comboFx)return;const k=(rt-comboFx.t0)/1.0;if(k>1){comboFx=null;return;}
  if(recNoCombo)return; // kayıt aracı üst yazı gösterirken (aynı yerde) çizilmez
  const s=k<.18?easeOutBack(k/.18)*1.1:1.1-(k-.18)*.12;
  ctx.save();ctx.globalAlpha=k>.75?1-(k-.75)/.25:1;ctx.translate(W/2,GY-62-k*16);ctx.rotate(-.06);ctx.scale(s,s);
  // ışın: macenta / camgöbeği
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.rotate(rt*1.5);for(let i=0;i<12;i++){ctx.rotate(Math.PI/6);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-14,-120);ctx.lineTo(14,-120);ctx.closePath();ctx.fillStyle=i%2?'rgba(255,62,165,.16)':'rgba(46,230,255,.14)';ctx.fill();}ctx.restore();
  ctx.save();ctx.shadowColor='rgba(255,62,165,.95)';ctx.shadowBlur=22;
  txt(T('combo')+' x'+comboFx.n,0,0,50,NEON.yel,{stroke:'#c4127a',sw:8});ctx.restore();
  txt(T('combo')+' x'+comboFx.n,0,0,50,NEON.yel,{});
  ctx.restore();
}

// ---------------------------------------------------------------- tutorial çizimi
function drawTut(){
  if(!tut||hintsHidden||phase!=='draw')return;
  const sp=tutSpot();
  const since=rt-tut.stepT;
  // spot
  if(sp&&!tut.touched){
    const a=Math.min(1,(rt-tut.t0)/.4)*.5;
    ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.arc(sp.x,sp.y,sp.r,0,Math.PI*2,true);ctx.fillStyle='rgba(6,3,22,'+a+')';ctx.fill('evenodd');ctx.restore();
  }
  if(sp){const pr=sp.r+6+4*Math.sin(rt*5);ctx.save();ctx.beginPath();ctx.arc(sp.x,sp.y,pr,0,7);ctx.shadowColor='rgba(46,230,255,.9)';ctx.shadowBlur=10;ctx.strokeStyle='rgba(46,230,255,'+(tut.touched?.5:.95)+')';ctx.lineWidth=3.5;ctx.setLineDash([12,9]);ctx.lineDashOffset=-rt*30;ctx.stroke();ctx.restore();}
  // el
  const showHand=(tut.kind==='draw'&&tut.step===2)||(!tut.touched&&route.length===1&&L.best&&L.best.length>1);
  if(showHand){
    if(tut.kind==='solve')drawSolveHand();
    else if(tut.kind==='draw'&&tut.step===2){const k=(rt*1.4)%1;const press=k<.25?Math.sin(k/.25*Math.PI):0;drawHand(380,905+press*-4,1-press*.15,1);}
    else{
      const R=L.best,n=R.length,per=.24,tot=.35+(n-1)*per+.9;let k=(rt-tut.handT0)%tot;
      const a=k<.2?k/.2:k>tot-.3?(tot-k)/.3:1;
      let q=clamp((k-.35)/per,0,n-1);const i=Math.floor(q),f=q-i;
      const P=R.map(c=>[cxOf(c[0]),cyOf(c[1])+8]);
      const cur=i>=n-1?P[n-1]:[lerp(P[i][0],P[i+1][0],f),lerp(P[i][1],P[i+1][1],f)];
      ctx.save();ctx.globalAlpha=a*.75;ctx.lineCap='round';ctx.lineJoin='round';
      ctx.beginPath();ctx.moveTo(P[0][0],P[0][1]);for(let j=1;j<=Math.min(i,n-1);j++)ctx.lineTo(P[j][0],P[j][1]);ctx.lineTo(cur[0],cur[1]);
      ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=16;ctx.stroke();ctx.strokeStyle='rgba(46,230,255,.9)';ctx.lineWidth=6;ctx.stroke();ctx.restore();
      const press=k<.35?Math.sin(clamp(k/.35,0,1)*Math.PI*.5):1;
      drawHand(cur[0],cur[1],1.08-press*.1,a);
    }
  }
  // konuşma bandı (üstte, duvar bölgesinde)
  const s=tutText();
  // bant kapının olmadığı yanda, duvar şeridinde (y 94..226) durur
  const dimg=SPR('door'),dh=Math.min(132,GY-92),dhw=Math.max(dimg?dh*dimg.width/dimg.height/2:38,40)+14,dcx=cxOf(st.exit[0]);
  const rEdge=W-16-(hasHelp()?48:0),lSp=dcx-dhw-16,rSp=rEdge-(dcx+dhw);
  const left=lSp>=rSp,bw=Math.min(W-32-(hasHelp()?48:0),left?lSp:rSp),bx=left?16:dcx+dhw,by=94,fcr=bw<260?20:28,tx0=fcr*2+22;
  let tpx=21,lines;for(;tpx>=13;tpx--){lines=wrap(s,bw-tx0-14,tpx);if(Math.max(52,lines.length*(tpx+5)+22)<=132)break;}
  const lh=tpx+5,bh=Math.max(52,lines.length*lh+22);
  const ap=easeOutBack(clamp(since/.35,0,1));
  ctx.save();ctx.translate(0,(1-ap)*-30);ctx.globalAlpha=clamp(since/.2,0,1);
  glassPanel(bx,by,bw,bh,18,{border:NEON.cyan,blur:18});
  // kahramanın yüzü
  ctx.save();ctx.beginPath();ctx.arc(bx+fcr+12,by+bh/2,fcr,0,7);const fgr=ctx.createLinearGradient(0,by+bh/2-fcr,0,by+bh/2+fcr);fgr.addColorStop(0,'#ff5cb4');fgr.addColorStop(1,'#6a3dff');ctx.fillStyle=fgr;ctx.fill();ctx.clip();
  drawChar('hero',1,bx+fcr+12,by+bh/2+fcr*2.2,{tt:rt,sx:.95*fcr/28,sy:.95*fcr/28,ui:true,rim:false});ctx.restore();
  ctx.save();ctx.beginPath();ctx.arc(bx+fcr+12,by+bh/2,fcr,0,7);ctx.strokeStyle=NEON.mag;ctx.lineWidth=2;ctx.shadowColor='rgba(255,62,165,.9)';ctx.shadowBlur=8;ctx.stroke();ctx.restore();
  lines.forEach((ln,i)=>txt(ln,bx+tx0,by+bh/2+(i-(lines.length-1)/2)*lh+1,tpx,NEON.txt,{align:'left'}));
  if(tut.kind==='draw'&&tut.step===1){
    txt(T('tapNext')+' ▸',bx+bw-12,by+bh+13,16,'#8fefff',{align:'right',stroke:'rgba(8,6,24,.85)',sw:4});
  }
  ctx.restore();
  buttons.push({id:'tutband',x:bx,y:by,w:bw,h:bh,on:true,silent:true,fn:()=>{
    if(tut.kind==='draw'&&tut.step===1){tut.step=2;tut.stepT=rt;SFX.click();}
    else if(tut.kind!=='draw'){closeTut();}
  }});
  if(tut.kind==='draw'&&tut.step===1&&since>3.2){tut.step=2;tut.stepT=rt;}
}
// usta "?" çözümü: (gerekirse) ıslık düğmesi -> hedef müşteri, sonra L.best rotası
function drawSolveHand(){
  const R=L.best,n=R.length,bw=tut.bw,per=.24;
  const needW=bw!=null&&whistleId!==bw&&!!whistleBtn;
  const pre=needW?1.95:0,tot=pre+.35+(n-1)*per+.9;
  let k=(rt-tut.handT0)%tot;
  if(needW&&k<pre){
    const e=st.ents.find(x=>x.id===bw);
    const B=[whistleBtn.x+whistleBtn.w*.5,whistleBtn.y+whistleBtn.h*.42],C=e?[cxOf(e.x),cyOf(e.y)]:B;
    let x,y,press=0;const a=k<.25?k/.25:k>pre-.15?(pre-k)/.15:1;
    if(k<.75){x=B[0];y=B[1];press=k>.35&&k<.6?Math.sin((k-.35)/.25*Math.PI):0;}
    else if(k<1.3){const f=easeOut((k-.75)/.55);x=lerp(B[0],C[0],f);y=lerp(B[1],C[1],f);}
    else{x=C[0];y=C[1];press=k>1.4&&k<1.65?Math.sin((k-1.4)/.25*Math.PI):0;}
    if(k>.6&&e){const to=whistleTarget(st,bw);ctx.save();ctx.globalAlpha=a*clamp((k-.6)/.2,0,1);
      ctx.beginPath();ctx.arc(C[0],C[1]-10*K,CS*.62,0,7);ctx.strokeStyle='rgba(255,226,90,.95)';ctx.lineWidth=4*K;ctx.setLineDash([10*K,7*K]);ctx.lineDashOffset=-rt*30;ctx.stroke();ctx.setLineDash([]);
      if(to){arcArrow(C[0],C[1]-6*K,cxOf(to[0]),cyOf(to[1])-6*K,'#bff4ff',20);}
      ctx.restore();}
    drawHand(x,y,(1.08-press*.12)*(k<.75?1:K),a);
    return;
  }
  k-=pre;
  const a=k<.2?k/.2:k>tot-pre-.3?(tot-pre-k)/.3:1;
  let q=clamp((k-.35)/per,0,n-1);const i=Math.floor(q),f=q-i;
  const P=R.map(c=>[cxOf(c[0]),cyOf(c[1])+8*K]);
  const cur=i>=n-1?P[n-1]:[lerp(P[i][0],P[i+1][0],f),lerp(P[i][1],P[i+1][1],f)];
  ctx.save();ctx.globalAlpha=a*.75;ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(P[0][0],P[0][1]);for(let j=1;j<=Math.min(i,n-1);j++)ctx.lineTo(P[j][0],P[j][1]);ctx.lineTo(cur[0],cur[1]);
  ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=16*K;ctx.stroke();ctx.strokeStyle='rgba(46,230,255,.9)';ctx.lineWidth=6*K;ctx.stroke();ctx.restore();
  const press=k<.35?Math.sin(clamp(k/.35,0,1)*Math.PI*.5):1;
  drawHand(cur[0],cur[1],(1.08-press*.1)*K,a);
}
// usta tanıtım kartı: yeni mekaniği tanıtan tek ekranlık kart (tutorial bandı üslubunda)
function drawIntro(){
  if(!intro||phase!=='draw')return;
  const el=rt-intro.t0,a=clamp(el/.25,0,1),ap=easeOutBack(clamp(el/.4,0,1));
  ctx.save();ctx.fillStyle='rgba(6,3,22,'+(.66*a)+')';ctx.fillRect(0,0,W,H);ctx.restore();
  const n=intro.items.length,rowH=112,pw=470,ph=96+n*rowH+26,px=(W-pw)/2,py=Math.round(GY+250-ph/2);
  ctx.save();ctx.globalAlpha=a;ctx.translate(W/2,py+ph/2);ctx.scale(.7+.3*ap,.7+.3*ap);ctx.translate(-W/2,-(py+ph/2));
  glassPanel(px,py,pw,ph,24,{grad:true,border:NEON.mag,blur:30});
  ribbon(W/2,py-22,T('introNew'),NEON.mag);
  const ACC={keg:'#ff5a78',whistle:NEON.cyan,drunk:NEON.yel};
  intro.items.forEach((k,i)=>{
    const y=py+80+i*rowH,cx=px+70,cy=y+rowH/2-6,r=44,ac=ACC[k]||NEON.cyan;
    if(i>0){ctx.fillStyle='rgba(255,255,255,.08)';ctx.fillRect(px+28,y-4,pw-56,1.5);}
    ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fillStyle=rgba(ac,.18);ctx.fill();ctx.clip();
    if(k==='drunk'){const w=rt*2.3;drawChar('cust',5,cx+Math.sin(w+.7)*3,cy+r*1.75,{ui:true,rot:Math.sin(w)*.1,sx:1.3,sy:1.3,tt:rt,rim:false});}
    else if(k==='keg'){const im=SPR('keg');if(im){const h=r*1.5,w=h*im.width/im.height,ky=cy+r*.72;ctx.drawImage(im,cx-w/2,ky-h,w,h);ctx.restore();ctx.save();kegSpark(cx,ky,{w,h},1.4);}}
    else{const im=SPR('whistle');if(im){const s=r*1.7;ctx.drawImage(im,cx-s/2,cy-s/2+Math.sin(rt*5)*2,s,s);}}
    ctx.restore();
    ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.strokeStyle=ac;ctx.lineWidth=2;ctx.shadowColor=rgba(ac,.9);ctx.shadowBlur=10;ctx.stroke();ctx.restore();
    const tx=cx+r+20,tw=px+pw-30-tx;
    ctx.save();ctx.shadowColor=rgba(ac,.8);ctx.shadowBlur=10;txt(T('intro_'+k+'_t'),tx,cy-22,26,ac,{align:'left',w:800});ctx.restore();
    const lines=wrap(T('intro_'+k),tw,19,700);
    lines.forEach((ln,j)=>txt(ln,tx,cy+8+j*23,19,'#e6e2ff',{align:'left',w:700}));
  });
  if(el>.6)txt(T('introTap'),px+pw-28,py+ph-26,17,NEON.sub,{align:'right',w:800});
  ctx.restore();
}
function drawHand(x,y,s,a){
  const img=SPR('hand');
  ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a;ctx.scale(s,s);
  if(img){const h=80,w=h*img.width/img.height;ctx.drawImage(img,-w*.09,-h*.05,w,h);}
  else{
    ctx.rotate(-.35);ctx.lineJoin='round';
    ctx.fillStyle='#fff';ctx.strokeStyle='#2ee6ff';ctx.lineWidth=3;
    rr(-7,0,14,34,7);ctx.fill();ctx.stroke();
    rr(-14,24,38,38,12);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.arc(0,0,0,0,7);
    ctx.fillStyle='rgba(0,0,0,.12)';rr(-12,46,34,14,7);ctx.fill();
  }
  ctx.restore();
  // dokunma halkası
  ctx.save();const k=(rt*1.6)%1;ctx.globalAlpha=a*(1-k)*.8;ctx.beginPath();ctx.arc(x,y,10+k*26,0,7);ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();ctx.restore();
}

// ---------------------------------------------------------------- paneller
function drawPanel(){
  if(phase!=='win'&&phase!=='fail')return;
  const el=rt-panelT,a=clamp(el/.25,0,1);
  buttons=[];
  ctx.save();ctx.fillStyle='rgba(6,3,22,'+(.72*a)+')';ctx.fillRect(0,0,W,H);ctx.restore();
  const pw=460,ph=phase==='win'?(isUsta(L)?574:530):440,px=(W-pw)/2,py=(H-ph)/2+10;
  const ent=easeOutBack(clamp(el/.4,0,1));
  ctx.save();ctx.translate(W/2,py+ph/2);ctx.scale(.6+.4*ent,.6+.4*ent);ctx.translate(-W/2,-(py+ph/2));ctx.globalAlpha=a;
  const win=phase==='win';
  glassPanel(px,py,pw,ph,28,win?{grad:true,blur:32}:{border:NEON.red,blur:30,ga:.6});
  // başlık hapı
  ribbon(W/2,py-22,win?T('win'):T('fail'+failKind),win?'#12b6d8':NEON.red);
  if(win){
    // yıldızlar
    for(let i=0;i<3;i++){
      const on=i<winStars,d=.35+i*.28,k=clamp((el-d)/.3,0,1);
      if(on&&k>0&&!panelFx[i]){panelFx[i]=true;SFX.star(i);
        for(let j=0;j<14;j++){const an=Math.random()*6.28,v=150+Math.random()*200;uiParts.push({kind:'spark',x:W/2+(i-1)*110,y:py+130-(i===1?18:0),vx:Math.cos(an)*v,vy:Math.sin(an)*v-60,t0:rt,life:.7,rot:0,vr:8,color:j%3===0?NEON.mag:j%3===1?NEON.yel:'#fff',w:6,h:6});}}
      const sz=i===1?50:42,sx=W/2+(i-1)*110,sy=py+130-(i===1?18:0);
      ctx.save();ctx.translate(sx,sy);ctx.rotate((i-1)*.18);
      goldStar(0,0,sz,false);
      if(on&&k>0){const s=k<1?easeOutBack(k)*1.0:1+.04*Math.sin(rt*4+i);ctx.scale(s,s);goldStar(0,0,sz,true);}
      ctx.restore();
    }
    const cnt=clamp((el-.3)/1.0,0,1),shown=Math.round(st.score*easeOut(cnt));
    txt(T('score'),W/2,py+212,18,NEON.sub,{w:700});
    ctx.save();ctx.shadowColor='rgba(255,210,63,.75)';ctx.shadowBlur=16;txt(''+shown,W/2,py+250,48,NEON.yel,{});ctx.restore();
    if(newBest&&el>1.3){ctx.save();ctx.translate(W/2+130,py+232);ctx.rotate(.2);const s=easeOutBack(clamp((el-1.3)/.3,0,1));ctx.scale(s,s);
      ctx.shadowColor='rgba(255,62,165,.9)';ctx.shadowBlur=14;rr(-58,-16,116,32,16);ctx.fillStyle=NEON.mag;ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#ffd0ea';ctx.lineWidth=1.5;ctx.stroke();txt(T('newBest'),0,1,15,'#fff');ctx.restore();}
    // istatistikler
    const rows=[['anger',st.stats.anger],['fight',st.stats.fight],['topple',st.stats.topple],['smash',st.stats.smash]];
    if(isUsta(L))rows.push(['boom',st.stats.boom|0],['chain',st.stats.chain|0]);
    rows.forEach((r,i)=>{const cx=px+70+(i%2)*190,cy=py+305+Math.floor(i/2)*44;
      rr(cx-30,cy-17,170,34,17);ctx.fillStyle='rgba(255,255,255,.06)';ctx.fill();ctx.strokeStyle='rgba(200,200,255,.12)';ctx.lineWidth=1;ctx.stroke();
      ctx.save();ctx.translate(cx-10,cy);const bim=SPR('boom');
      if(r[0]==='boom'||r[0]==='chain'){if(bim){const z=r[0]==='chain'?20:26;ctx.drawImage(bim,-z/2-(r[0]==='chain'?5:0),-z/2,z,z);if(r[0]==='chain')ctx.drawImage(bim,-4,-9,18,18);}else star(0,0,10,'#ff9a2a','#fff',1.5);}
      else if(r[0]==='anger')angerMark(0,0,9,1);else icon(r[0]==='fight'?'fist':r[0]==='smash'?'smash':'chair',0,0,22,r[0]==='fight'?'#ff8fc8':r[0]==='smash'?'#b9a8ff':'#8fefff');ctx.restore();
      txt(T('s'+r[0]),cx+10,cy+1,17,'#d6d0ff',{align:'left',w:700});txt('×'+r[1],cx+130,cy+1,19,'#fff',{align:'right'});});
    const by=py+ph-110;
    btn('p_levels',px+30,by,84,76,{ghost:true,color:NEON.cyan,icon:'grid',isz:34},()=>goScreen('levels'));
    btn('p_retry',px+126,by,84,76,{ghost:true,color:NEON.cyan,icon:'retry',isz:34},()=>goScreen('game',()=>loadLevel(li)));
    btn('p_next',px+222,by,pw-252,76,{color:NEON.mag,label:li+1>=LEVELS.length?T('levelsBtn'):T('next'),px:32,pulse:1+.03*Math.sin(rt*6),glow:'rgba(255,62,165,.85)'},nextLevel);
  }else{
    // KO sahnesi
    ctx.save();ctx.translate(W/2,py+190);
    const eg=ctx.createRadialGradient(0,8,4,0,8,100);eg.addColorStop(0,'rgba(255,62,94,.28)');eg.addColorStop(1,'rgba(255,62,94,0)');
    ctx.save();ctx.scale(1,.25);ctx.beginPath();ctx.arc(0,32,100,0,7);ctx.fillStyle=eg;ctx.fill();ctx.restore();
    if(failKind==='guard'){drawChar('guard',1,-50,0,{ui:true,angry:true,tt:rt});drawChar('hero',1,40,0,{ui:true,tt:rt,sy:1+.03*Math.sin(rt*20),pose:'up',flip:true});}
    else if(failKind==='goal'){drawChar('hero',1,0,0,{ui:true,tt:rt,sy:.97+.03*Math.sin(rt*3)});ctx.save();ctx.translate(55,-70);ctx.rotate(Math.sin(rt*6)*.15);lockIcon(0,0,54);ctx.restore();}
    else{drawChar('hero',1,0,0,{ui:true,ko:true,tt:rt});if(!SPR('hero_ko'))for(let i=0;i<3;i++){const an=rt*4+i*2.1;goldStar(Math.cos(an)*34,-50+Math.sin(an)*9,7,true);}}
    ctx.restore();
    const sub=wrap(T('fail'+failKind+'Sub'),pw-70,21,700);
    sub.forEach((ln,i)=>txt(ln,W/2,py+232+i*26,21,'#e6e2ff',{w:700}));
    txt(T('failTip'),W/2,py+232+sub.length*26+10,16,NEON.sub,{w:600});
    const by=py+ph-112;
    btn('p_levels',px+30,by,84,80,{ghost:true,color:NEON.cyan,icon:'grid',isz:34},()=>goScreen('levels'));
    btn('p_retry',px+126,by,pw-156,80,{color:NEON.mag,icon:'retry',label:T('retry'),px:30,pulse:1+.035*Math.sin(rt*6),glow:'rgba(255,62,165,.8)'},retry);
  }
  ctx.restore();
}
let panelFx={};
// neon başlık hapı (özgündeki kurdelenin yerine)
function ribbon(cx,y,text,col){
  ctx.save();
  const px=fitPx(text,300,32);ctx.font=FONT(px);const w=Math.max(220,ctx.measureText(text).width+76),h=52;
  ctx.translate(cx,y);
  ctx.save();ctx.shadowColor=rgba(col,.85);ctx.shadowBlur=26;
  rr(-w/2,-2,w,h,h/2);const g=ctx.createLinearGradient(0,-2,0,h-2);g.addColorStop(0,shade(col,.04));g.addColorStop(1,shade(col,-.36));ctx.fillStyle=g;ctx.fill();ctx.restore();
  rr(-w/2+3,1,w-6,h*.42,h/2);ctx.fillStyle='rgba(255,255,255,.1)';ctx.fill();
  rr(-w/2,-2,w,h,h/2);ctx.lineWidth=2;ctx.strokeStyle=shade(col,.55);ctx.stroke();
  txt(text,0,h/2-1,px,'#fff',{shadow:'rgba(8,6,24,.35)'});
  ctx.restore();
}
function drawUiParts(){
  for(const p of uiParts){
    const a=rt-p.t0,k=1-a/p.life;
    ctx.save();ctx.globalAlpha=clamp(k*2,0,1);
    if(p.kind==='conf'){const x=p.x+p.vx*a+Math.sin(a*4+p.ph)*24,y=p.y+p.vy*a;ctx.translate(x,y);ctx.rotate(p.rot+p.vr*a);ctx.scale(Math.cos(a*7+p.ph),1);ctx.fillStyle=p.color;ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h);}
    else{const x=p.x+p.vx*a,y=p.y+p.vy*a+300*a*a;ctx.translate(x,y);ctx.rotate(p.vr*a);star(0,0,p.w*k+2,p.color);}
    ctx.restore();
  }
}

// ---------------------------------------------------------------- ekranlar
function drawBg(dark){
  const bg=SPR('bg');
  if(bg)ctx.drawImage(bg,0,0,W,H);
  else{const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2a1450');g.addColorStop(.25,'#171036');g.addColorStop(1,'#0a0820');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    for(let x=0;x<W;x+=60){ctx.fillStyle='rgba(200,210,255,.06)';ctx.fillRect(x,GY,1,H-GY);}}
  if(dark){ctx.fillStyle='rgba(6,4,22,'+dark+')';ctx.fillRect(0,0,W,H);}
}
function drawLogo(x,y,s){
  const img=SPR('logo');
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.rotate(Math.sin(rt*1.6)*.025);
  if(img){const w=430,h=w*img.height/img.width;ctx.drawImage(img,-w/2,-h/2,w,h);}
  else{
    ctx.rotate(-.06);ctx.shadowColor='rgba(255,62,165,.9)';ctx.shadowBlur=20;
    txt('BAR',0,-46,86,'#2ee6ff',{});
    txt('FIGHT',8,40,96,'#ff3ea5',{});
  }
  ctx.restore();
}
function drawLoading(){
  ctx.fillStyle='#0a0820';ctx.fillRect(0,0,W,H);
  let g=ctx.createRadialGradient(W*.35,H*.36,20,W*.35,H*.4,420);g.addColorStop(0,'rgba(255,62,165,.22)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  g=ctx.createRadialGradient(W*.7,H*.55,20,W*.7,H*.55,420);g.addColorStop(0,'rgba(46,230,255,.16)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  drawLogo(W/2,H*.38,.85);
  const p=Math.min(assetsDone/ASSETS.length,(rt-loadStart)/.7);
  const bw=320,bx=(W-bw)/2,by=H*.62;
  rr(bx,by,bw,20,10);ctx.fillStyle='rgba(255,255,255,.07)';ctx.fill();ctx.strokeStyle='rgba(200,200,255,.25)';ctx.lineWidth=1;ctx.stroke();
  ctx.save();rr(bx+3,by+3,Math.max(14,(bw-6)*clamp(p,0,1)),14,7);const fg=ctx.createLinearGradient(bx,0,bx+bw,0);fg.addColorStop(0,NEON.mag);fg.addColorStop(1,NEON.cyan);ctx.shadowColor='rgba(255,62,165,.9)';ctx.shadowBlur=12;ctx.fillStyle=fg;ctx.fill();ctx.restore();
  txt(T('loading')+'.'.repeat(1+Math.floor(rt*3)%3),W/2,by+52,20,NEON.sub,{w:700});
}
function drawTitle(){
  drawBg(.3);
  // neon ışık hüzmeleri
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(let i=0;i<3;i++){const x=120+i*150+Math.sin(rt*.5+i)*20,c=i===1?'46,230,255':'255,62,165';const g=ctx.createLinearGradient(x,0,x+60,H*.8);g.addColorStop(0,'rgba('+c+',.13)');g.addColorStop(1,'rgba('+c+',0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x-20,0);ctx.lineTo(x+40,0);ctx.lineTo(x+160,H*.8);ctx.lineTo(x+20,H*.8);ctx.closePath();ctx.fill();}
  // bokeh
  for(let i=0;i<26;i++){const x=(i*97+rt*(8+i%5*3))%W,y=(i*173+Math.sin(rt*.7+i)*30+rt*(4+i%3))%H;ctx.fillStyle=(i%3===0?'rgba(46,230,255,':i%3===1?'rgba(255,62,165,':'rgba(200,190,255,')+(.12+.12*Math.sin(rt+i))+')';ctx.beginPath();ctx.arc(x,y,1.5+i%3*1.2,0,7);ctx.fill();}
  ctx.restore();
  drawLogo(W/2,220+Math.sin(rt*2)*6,1);
  // karakterler
  const by=700;
  shadow(W/2-150,by,32);shadow(W/2+150,by,32);shadow(W/2,by+20,44);
  drawChar('cust',2,W/2-150,by,{ui:true,angry:true,tt:rt,sx:1.3*(1+.02*Math.sin(rt*9)),sy:1.3*(1-.02*Math.sin(rt*9))});
  angerMark(W/2-124,by-CH*1.3-4,12*(1+.15*Math.max(0,Math.sin(rt*6))),.9);
  drawChar('cust',3,W/2+150,by,{ui:true,tt:rt+1,flip:true,sx:1.3*(1-.015*Math.sin(rt*2.6)),sy:1.3*(1+.025*Math.sin(rt*2.6))});
  const br=Math.sin(rt*3);
  drawChar('hero',1,W/2,by+20,{ui:true,tt:rt,sx:1.7*(1-.025*br),sy:1.7*(1+.04*br)});
  btn('play',W/2-150,790,300,92,{color:NEON.mag,label:T('play'),px:46,r:46,pulse:1+.045*Math.sin(rt*5),glow:'rgba(255,62,165,.9)'},()=>{audioOn();goScreen('levels');});
  btn('settings',W-66,18,52,52,{ghost:true,color:NEON.cyan,icon:'gear'},()=>{modal='settings';});
}
function drawLevels(){
  drawBg(.6);
  // başlık
  glassPanel(30,30,W-60,92,22,{grad:true,blur:24});
  ctx.save();ctx.shadowColor='rgba(255,62,165,.9)';ctx.shadowBlur=16;txt(T('levels'),W/2,76,38,'#fff',{});ctx.restore();
  btn('lv_back',44,48,56,56,{ghost:true,color:NEON.cyan,icon:'back'},()=>goScreen('title'));
  btn('settings',W-100,48,56,56,{ghost:true,color:NEON.cyan,icon:'gear'},()=>{modal='settings';});
  // toplam yıldız
  let tot=0;for(let i=0;i<LEVELS.length;i++)tot+=save.stars[i]|0;
  glassPanel(W/2-80,136,160,40,20,{border:NEON.yel,blur:12,ga:.35});
  goldStar(W/2-48,156,13,true);txt(tot+' / '+LEVELS.length*3,W/2+14,157,21,'#fff');
  // normal bölümler (ızgara eskisi gibi), altında ayrı USTA satırı
  const norm=[],usta=[];LEVELS.forEach((l,i)=>(isUsta(l)?usta:norm).push(i));
  const cols=5,ts=82,gx=(W-60-cols*ts)/(cols-1),rows=Math.ceil(norm.length/cols);
  const gy=Math.min(18,(H-250-60-rows*ts)/Math.max(1,rows-1));
  const nx=nextLevelIdx();
  const tile=(i,x,y,u)=>{
    const un=unlocked(i),sN=save.stars[i]|0,isNext=i===nx;
    const pk=pressT['lv'+i]!=null?Math.max(0,1-(rt-pressT['lv'+i])/.18):0;
    ctx.save();ctx.translate(x+ts/2,y+ts/2+(isNext?Math.sin(rt*4)*3:0));const s=(1-.1*Math.sin(pk*Math.PI))*(isNext?1+.04*Math.sin(rt*4):1);ctx.scale(s,s);ctx.translate(-ts/2,-ts/2);
    const bc=isNext?NEON.mag:u?'rgba(255,62,165,.55)':un?'rgba(46,230,255,.55)':'rgba(200,200,255,.12)';
    ctx.save();
    if(isNext){ctx.shadowColor='rgba(255,62,165,.95)';ctx.shadowBlur=20+8*Math.sin(rt*4);}
    else if(un){ctx.shadowColor=u?'rgba(255,62,165,.35)':'rgba(46,230,255,.3)';ctx.shadowBlur=10;}
    rr(0,0,ts,ts,18);const g=ctx.createLinearGradient(0,0,0,ts);
    if(!un){g.addColorStop(0,'rgba(22,18,50,.8)');g.addColorStop(1,'rgba(12,10,30,.85)');}
    else if(u){g.addColorStop(0,isNext?'rgba(120,24,110,.95)':'rgba(84,18,86,.94)');g.addColorStop(1,'rgba(30,8,40,.96)');}
    else{g.addColorStop(0,isNext?'rgba(70,40,140,.96)':'rgba(42,32,100,.94)');g.addColorStop(1,'rgba(16,12,44,.96)');}
    ctx.fillStyle=g;ctx.fill();ctx.restore();
    if(un){rr(3,3,ts-6,ts*.4,15);ctx.fillStyle='rgba(255,255,255,.07)';ctx.fill();}
    rr(1,1,ts-2,ts-2,17);ctx.strokeStyle=bc;ctx.lineWidth=isNext?2.5:1.5;ctx.stroke();
    if(un){
      txt(''+(i+1),ts/2,ts/2-6,34,u?NEON.yel:'#fff',{});
      for(let k=0;k<3;k++)goldStar(ts/2+(k-1)*21,ts-15-(k===1?3:0),9,k<sN);
    }else{ctx.save();ctx.globalAlpha*=.75;lockIcon(ts/2,ts/2-2,38,'#9f98c8');ctx.restore();txt(''+(i+1),ts-14,ts-13,14,u?'#ff9fd2':NEON.sub,{});}
    ctx.restore();
    buttons.push({id:'lv'+i,x,y,w:ts,h:ts,on:un,fn:()=>goScreen('game',()=>loadLevel(i))});
  };
  norm.forEach((i,n)=>{const c=n%cols,r=Math.floor(n/cols);tile(i,30+c*(ts+gx),200+r*(ts+gy),false);});
  if(usta.length){
    const py=200+rows*(ts+gy)-4,ph=ts+44;
    // macenta neon kenarlı mor cam şerit
    glassPanel(16,py,W-32,ph,20,{border:NEON.mag,blur:22,top:'rgba(64,14,72,.9)',bot:'rgba(22,6,34,.94)'});
    // etiket
    const lb=T('usta'),lw=Math.max(120,(ctx.font=FONT(22),ctx.measureText(lb).width+64));
    ctx.save();ctx.translate(W/2,py);
    ctx.save();ctx.shadowColor='rgba(255,62,165,.9)';ctx.shadowBlur=14;rr(-lw/2,-15,lw,30,15);const tg=ctx.createLinearGradient(0,-15,0,15);tg.addColorStop(0,'#ff5cb4');tg.addColorStop(1,'#c4127a');ctx.fillStyle=tg;ctx.fill();ctx.restore();
    rr(-lw/2,-15,lw,30,15);ctx.strokeStyle='#ffc2e2';ctx.lineWidth=1.5;ctx.stroke();
    txt(lb,0,1,20,'#fff',{w:800});goldStar(-lw/2+18,0,8,true);goldStar(lw/2-18,0,8,true);
    ctx.restore();
    usta.forEach((i,n)=>{const c=n%cols;tile(i,30+c*(ts+gx),py+26,true);});
  }
  if(save.unlockAll)txt(T('allOpen'),W/2,usta.length?H-18:H-34,16,NEON.sub,{w:700});
}
function drawSettings(){
  buttons=[];
  ctx.fillStyle='rgba(6,3,22,.74)';ctx.fillRect(0,0,W,H);
  const pw=440,ph=470,px=(W-pw)/2,py=(H-ph)/2;
  glassPanel(px,py,pw,ph,26,{grad:true,blur:30});
  ribbon(W/2,py-26,T('settings'),NEON.mag);
  const row=(i,label,draw)=>{const y=py+90+i*92;rr(px+24,y,pw-48,72,16);ctx.fillStyle='rgba(255,255,255,.05)';ctx.fill();ctx.strokeStyle='rgba(200,200,255,.1)';ctx.lineWidth=1;ctx.stroke();txt(label,px+46,y+37,22,NEON.txt,{align:'left'});draw(y);};
  row(0,T('sound'),y=>toggle('t_snd',px+pw-130,y+16,!save.muted,()=>{save.muted=!save.muted;persist();}));
  row(1,T('language'),y=>{
    ['tr','en'].forEach((l,k)=>{const bx=px+pw-170+k*76,on=lang===l;
      btn('lang_'+l,bx,y+14,70,44,{ghost:!on,color:on?'#13a9c8':NEON.violet,label:l.toUpperCase(),px:22},()=>{lang=l;save.lang=l;persist();document.documentElement.lang=l;});});
  });
  row(2,T('unlockAll'),y=>toggle('t_unl',px+pw-130,y+16,!!save.unlockAll,()=>{save.unlockAll=!save.unlockAll;persist();}));
  txt(T('keys'),W/2,py+ph-112,14,NEON.sub,{w:600});
  btn('s_close',W/2-110,py+ph-90,220,66,{color:NEON.mag,label:T('close'),px:28,glow:'rgba(255,62,165,.6)'},()=>{modal=null;});
}
function toggle(id,x,y,on,fn){
  buttons.push({id,x,y,w:96,h:42,on:true,fn});
  ctx.save();
  if(on){ctx.shadowColor='rgba(255,62,165,.85)';ctx.shadowBlur=14;}
  rr(x,y,96,42,21);if(on){const g=ctx.createLinearGradient(x,0,x+96,0);g.addColorStop(0,'#c4127a');g.addColorStop(1,NEON.mag);ctx.fillStyle=g;}else ctx.fillStyle='rgba(255,255,255,.1)';ctx.fill();ctx.restore();
  rr(x,y,96,42,21);ctx.strokeStyle=on?'#ffc2e2':'rgba(200,200,255,.25)';ctx.lineWidth=1.5;ctx.stroke();
  const kx=on?x+75:x+21;ctx.save();ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=6;ctx.beginPath();ctx.arc(kx,y+21,15,0,7);ctx.fillStyle='#fff';ctx.fill();ctx.restore();
}
function drawGame(){
  buildRoom();buildOverlay();
  ctx.save();
  if(shake>0)ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake*.8);
  ctx.drawImage(roomLayer,0,0,W,H);
  drawDoor();drawExitCell();drawRouteCells();drawPreviewAreas();drawVision();drawRoute();drawWorld();drawPreviewMarks();drawWhistleMode();drawFx();
  ctx.restore();
  ctx.drawImage(overlayLayer,0,0,W,H);
  if(flash>0){ctx.fillStyle='rgba('+flashCol+','+(flash*.35)+')';ctx.fillRect(0,0,W,H);}
  drawCombo();
  drawTut();
  const tb=buttons;buttons=[];
  drawHud();drawBottom();
  buttons=buttons.concat(tb.filter(b=>b.id==='tutband'));
  drawCoins();
  drawIntro();
  if(phase==='win'||phase==='fail'){if(panelT>0&&rt-panelT<.02)panelFx={};drawPanel();}
  else panelFx={};
}
function drawError(){
  ctx.fillStyle='#0a0820';ctx.fillRect(0,0,W,H);
  txt('core.js / levels.js',W/2,H/2-20,26,'#ff3ea5');txt(lang==='tr'?'yüklenemedi':'failed to load',W/2,H/2+16,22,'#b9b3e0');
}
function draw(){
  buttons=[];
  ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);
  if(!HAS_CORE){drawError();return;}
  if(screen==='loading')drawLoading();
  else if(screen==='title')drawTitle();
  else if(screen==='levels')drawLevels();
  else if(screen==='game'&&st)drawGame();
  if(modal==='settings')drawSettings();
  if(screen==='game'||screen==='levels'||screen==='title')drawUiParts();
  if(trans){const p=(rt-trans.t0)/trans.dur,a=1-Math.abs(p*2-1);ctx.fillStyle='rgba(6,4,22,'+clamp(a*1.1,0,1)+')';ctx.fillRect(0,0,W,H);}
}

// ---------------------------------------------------------------- döngü
function step(dt){update(dt);}
let last=0,ext=false;
function frame(now){
  const n=now/1000,dt=last?Math.min(.05,Math.max(0,n-last)):0;last=n;
  if(!ext){step(dt);draw();}
  requestAnimationFrame(frame);
}
resize();
if(HAS_CORE){
  loadStart=0;loadAssets();
  try{if(document.fonts&&document.fonts.load){Promise.race([document.fonts.load(FONT(20)),new Promise(r=>setTimeout(r,2500))]).then(()=>{fontReady=true;},()=>{fontReady=true;});}else fontReady=true;}catch(e){fontReady=true;}
  L=LEVELS[0];st=parseLevel(L);setGrid(st.w,st.h);route=[st.start.slice()];preview=simulate(L,route);resetVis();
}
requestAnimationFrame(frame);

// ---------------------------------------------------------------- test kancası
window.BF={
  get LEVELS(){return LEVELS;},simulate:typeof simulate==='function'?simulate:null,solve:typeof solve==='function'?solve:null,parseLevel:typeof parseLevel==='function'?parseLevel:null,
  load:i=>{trans=null;modal=null;screen='game';loadLevel(i);return BF.state();},
  setRoute:r=>{if(screen==='game'&&phase==='draw'){route=r.map(c=>c.slice());refresh();}return BF.state();},
  go:()=>{go();return BF.state();},
  whistle:id=>{if(id==null){undoWhistle();}else doWhistle(id);return BF.state();},
  intro:v=>{if(v===false)closeIntro();return intro&&intro.items;},
  tick:(sec,fps)=>{const d=1/(fps||60);let s=sec==null?d:sec;while(s>1e-9){const k=Math.min(d,s);step(k);s-=k;}draw();return BF.state();},
  pause:v=>{ext=v!==false;return ext;},
  sprites:v=>{noSpr=v===false;roomKey='';return !noSpr;},
  screen:name=>{if(name){trans=null;modal=name==='settings'?'settings':null;if(name!=='settings')screen=name;if(name==='game'&&!st)loadLevel(li);}return screen;},
  hints:v=>{hintsHidden=v==null?!hintsHidden:!v;return !hintsHidden;},
  tut:()=>{openTut();return tut&&tut.kind;},
  state:()=>({screen,phase,li,score:st?st.score:0,route:route.map(c=>c.slice()),fail:failKind,stars:winStars,moves:L?L.moves-(route.length-1):0,
    preview:preview&&{fail:preview.fail,failAt:preview.failAt,score:preview.score,goalMet:preview.goalMet},
    goal:L&&L.goal||null,tut:tut&&{kind:tut.kind,step:tut.step},hintsHidden,intro:intro&&intro.items,
    whistle:{enabled:!!(L&&L.whistle),id:whistleId,mode:whistleMode,options:wOpts.slice(),best:L?bestWhistleOf(L):null},
    grid:{W:st?st.w:0,H:st?st.h:0,cs:CS,gx:GX,gy:GY},blasts:blasts.map(b=>+(t-b.t0).toFixed(3)),
    segs:Object.keys(vis).filter(id=>vis[id].q&&vis[id].q.length).map(id=>({id:+id,kind:vis[id].q[0].kind,p:+((t-vis[id].q[0].t0)/vis[id].q[0].dur).toFixed(2)})),brawls:Object.keys(brawls).map(k=>({key:k,n:brawls[k].n,age:+(t-brawls[k].t0).toFixed(3)})),assets:Object.keys(IMG),save:JSON.parse(JSON.stringify(save))}),
  // kayıt aracı (tools/record) kancaları; oyunu etkilemez
  rec:{
    sfxLog:arr=>{sfxLog=arr||null;return !!sfxLog;},
    // günlükteki SFX'leri aynı sentez fonksiyonlarıyla çevrimdışı çalar; Float32 mono örnekleri base64 döndürür
    renderSfx:(log,dur,sr)=>{
      sr=sr||44100;const oc=new OfflineAudioContext(1,Math.ceil(dur*sr),sr);
      const kA=AC,kM=save.muted,kL=sfxLog;AC=oc;save.muted=false;sfxLog=null;
      try{for(const e of log){if(!SFX_RAW[e.n])continue;sfxAt=e.at;SFX_RAW[e.n].apply(null,e.a||[]);}}finally{AC=kA;save.muted=kM;sfxLog=kL;sfxAt=0;}
      return oc.startRendering().then(b=>{const u=new Uint8Array(b.getChannelData(0).buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s);});
    },
    // çarpışma/uçuş/patlama sürüyor ya da çok yakın mı (kayıtta bu anlar hızlandırılmaz)
    busy:()=>hitstop>0||slowT>0||later.some(l=>l.at-t<.2)||Object.keys(vis).some(id=>vis[id].q&&vis[id].q.some(s=>t<s.t0+s.dur)),
    // bitiş kartı için bağımsız kavga bulutu (s: 6x8 ızgaradaki boya göre ölçek)
    brawl:(x,y,s,key)=>{key=key||'rec';const b=recBrawls[key]||(recBrawls[key]={t0:t,n:3,growT:-9,seed:2.31+key.length});
      ctx.save();ctx.translate(x,y);ctx.scale(s*80/CS,s*80/CS);ctx.translate(-x,-y);fightCloud(x,y,[0,1,2],b);ctx.restore();},
    noCombo:v=>{recNoCombo=!!v;return recNoCombo;},
    time:()=>({t,rt})
  }
};
const recBrawls={};let recNoCombo=false;
})();
