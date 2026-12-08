const DIRS=[[0,-1],[1,0],[0,1],[-1,0]];
const PTS={anger:100,fight:300,join:200,topple:50,smash:75,trip:-50,boom:150};
// Harita: . boş  # kolon  P başlangıç  E çıkış  c sandalye  t masa  b fıçı
//         C ayakta müşteri  S oturan müşteri  ^ > v < güvenlik (baktığı yön)
//         D sarhoş müşteri (type 'cust', drunk:true)  X barut fıçısı (type 'keg')
// Izgara boyutu haritadan okunur (W sütun x H satır); st.w/st.h eski adlar, st.W/st.H aynı değerler.
function parseLevel(L){
  const W=L.map[0].length,H=L.map.length;
  const st={goal:L.goal?Object.assign({},L.goal):null,w:W,h:H,W,H,walls:new Set(),ents:[],start:null,exit:null,score:0,
    stats:{anger:0,fight:0,topple:0,smash:0,trip:0,boom:0,chain:0},whistled:null};
  let id=0;
  const add=(type,x,y,o)=>st.ents.push(Object.assign({id:id++,type,x,y,angry:false,fight:false,toppled:false,gone:false,seated:false},o||{}));
  L.map.forEach((row,y)=>[...row].forEach((ch,x)=>{
    if(ch==='#')st.walls.add(x+','+y);
    else if(ch==='P')st.start=[x,y];
    else if(ch==='E')st.exit=[x,y];
    else if(ch==='c')add('chair',x,y);
    else if(ch==='t')add('table',x,y);
    else if(ch==='b')add('barrel',x,y);
    else if(ch==='X')add('keg',x,y);
    else if(ch==='C')add('cust',x,y);
    else if(ch==='D')add('cust',x,y,{drunk:true});
    else if(ch==='S'){add('chair',x,y);add('cust',x,y,{seated:true});}
    else if('^>v<'.includes(ch))add('guard',x,y,{dir:'^>v<'.indexOf(ch)});
  }));
  return st;
}
function cloneState(st){return Object.assign({},st,{ents:st.ents.map(e=>Object.assign({},e)),stats:Object.assign({},st.stats)});}
function entsAt(st,x,y){const r=[];for(const e of st.ents)if(!e.gone&&e.x===x&&e.y===y)r.push(e);return r;}
function inGrid(st,x,y){return x>=0&&y>=0&&x<st.w&&y<st.h;}
function isWall(st,x,y){return st.walls.has(x+','+y);}
function guardAt(st,x,y){for(const e of st.ents)if(e.type==='guard'&&e.x===x&&e.y===y)return true;return false;}
function walkable(st,x,y){return inGrid(st,x,y)&&!isWall(st,x,y)&&!guardAt(st,x,y);}
function landable(st,x,y){
  if(!walkable(st,x,y))return false;
  if(x===st.exit[0]&&y===st.exit[1])return false;
  if(x===st.start[0]&&y===st.start[1])return false;
  return true;
}
function goalMet(st){
  if(!st.goal)return true;
  const k=Object.keys(st.goal)[0];
  return st.stats[k]>=st.goal[k];
}
function guardVision(st,g){
  const d=DIRS[g.dir],cells=[];let x=g.x+d[0],y=g.y+d[1];
  for(let i=0;i<5;i++){
    if(!inGrid(st,x,y)||isWall(st,x,y))break;
    cells.push([x,y]);
    if(entsAt(st,x,y).length)break;
    x+=d[0];y+=d[1];
  }
  return cells;
}
// Müşteri grubu (custs) bir hücreye indi; oradaki diğerleri (there) ile etkileşim.
// Eşyalar devrilir, müşteri varsa kavga, yoksa kızma. Barut fıçıları (keg) burada devrilmez; çağıran patlatır.
function landOn(st,custs,there){
  let pts=0,kind='move';
  const thereCust=there.filter(e=>e.type==='cust');
  for(const e of there)if(e.type!=='cust'&&e.type!=='keg'&&!e.toppled){e.toppled=true;pts+=PTS.topple;st.stats.topple++;kind='topple';}
  if(custs.length&&thereCust.length){
    const already=thereCust.some(e=>e.fight);
    custs.concat(thereCust).forEach(e=>{e.fight=true;e.angry=true;e.seated=false;});
    pts+=already?PTS.join:PTS.fight;st.stats.fight++;kind='fight';
  }else{
    custs.forEach(e=>{e.seated=false;if(!e.angry){e.angry=true;pts+=PTS.anger;st.stats.anger++;kind='anger';}});
  }
  st.score+=pts;
  return {pts,kind};
}
// Barut fıçısı patlaması (zincirleme). Her patlama için ev'e bir 'boom' olayı eklenir.
function explode(st,keg,ev){
  const q=[keg],by=new Map();
  while(q.length){
    const k=q.shift();if(k.gone)continue;
    k.gone=true;
    const b={k:'boom',id:k.id,at:[k.x,k.y],pts:PTS.boom,smash:[],thrown:[],chain:[],by:by.has(k)?by.get(k):null};
    st.score+=PTS.boom;st.stats.boom++;if(k!==keg)st.stats.chain++;
    for(const d of DIRS){
      const nx=k.x+d[0],ny=k.y+d[1];
      if(!inGrid(st,nx,ny))continue;
      const there=entsAt(st,nx,ny).filter(e=>e.type!=='guard');
      if(!there.length)continue;
      for(const e of there)if(e.type==='keg'&&q.indexOf(e)<0){q.push(e);by.set(e,k.id);b.chain.push(e.id);}
      const items=there.filter(e=>e.type!=='cust'&&e.type!=='keg');
      if(items.length){
        items.forEach(e=>{e.gone=true;b.smash.push(e.id);});
        const p=PTS.smash*items.length;st.score+=p;st.stats.smash+=items.length;b.pts+=p;
      }
      const custs=there.filter(e=>e.type==='cust');
      if(custs.length){
        const mx=nx+d[0],my=ny+d[1];
        let to=[nx,ny],land=[];
        if(landable(st,mx,my)){to=[mx,my];land=entsAt(st,mx,my);custs.forEach(e=>{e.x=mx;e.y=my;});}
        const r=landOn(st,custs,land.filter(e=>e.type!=='guard'));
        b.pts+=r.pts;
        b.thrown.push({ids:custs.map(e=>e.id),from:[nx,ny],to,kind:r.kind,pts:r.pts,hit:land.map(e=>e.id)});
        for(const e of land)if(e.type==='keg'&&!e.gone&&q.indexOf(e)<0){q.push(e);by.set(e,k.id);b.chain.push(e.id);}
      }
    }
    ev.push(b);
  }
}
// Oyuncu prev hücresinden cur hücresine vardı; sonraki adımı next (yoksa null).
function stepSim(st,prev,cur,next){
  const ev=[];const cx=cur[0],cy=cur[1];
  const here=entsAt(st,cx,cy);
  if(here.some(e=>e.type==='cust'&&(e.angry||e.fight)))return {ev,fail:'angry'};
  if(here.length){
    if(here.every(e=>e.toppled)){
      st.score+=PTS.trip;st.stats.trip++;
      ev.push({k:'trip',at:cur,pts:PTS.trip});
    }else{
      const dx=cx-prev[0],dy=cy-prev[1];
      const ox=next?next[0]-cx:dx,oy=next?next[1]-cy:dy;
      let cands;
      if(ox===dx&&oy===dy){ // düz geçiş: ileri-sağ, ileri-sol, sağ, sol
        const rx=-dy,ry=dx;
        cands=[[cx+dx+rx,cy+dy+ry],[cx+dx-rx,cy+dy-ry],[cx+rx,cy+ry],[cx-rx,cy-ry]];
      }else{ // dönüş: dış köşe, düz ileri, dönüşün tersi
        cands=[[cx+dx-ox,cy+dy-oy],[cx+dx,cy+dy],[cx-ox,cy-oy]];
      }
      let tg=null;
      for(const c of cands)if(landable(st,c[0],c[1])){tg=c;break;}
      const custs=here.filter(e=>e.type==='cust');
      const ids=here.map(e=>e.id);
      if(!tg){
        if(custs.length){
          custs.forEach(e=>{e.angry=true;e.seated=false;});
          ev.push({k:'jam',at:cur,ids});
          return {ev,fail:'jam'};
        }
        const kegs=here.filter(e=>e.type==='keg'),items=here.filter(e=>e.type!=='keg');
        if(items.length){
          items.forEach(e=>{e.gone=true;});
          const pts=PTS.smash*items.length;st.score+=pts;st.stats.smash+=items.length;
          ev.push({k:'smash',ids:items.map(e=>e.id),at:cur,dir:[dx,dy],pts});
        }
        for(const k of kegs)explode(st,k,ev); // inecek yeri olmayan fıçı yerinde patlar
      }else{
        const vx=tg[0]-cx,vy=tg[1]-cy;
        const there=entsAt(st,tg[0],tg[1]);
        const thereCust=there.filter(e=>e.type==='cust');
        let pts=0,kind='topple';
        const topple=e=>{if(!e.toppled&&e.type!=='keg'){e.toppled=true;pts+=PTS.topple;st.stats.topple++;}};
        here.forEach(e=>{e.x=tg[0];e.y=tg[1];if(e.type!=='cust')topple(e);else e.seated=false;});
        there.forEach(e=>{if(e.type!=='cust')topple(e);});
        if(custs.length&&thereCust.length){
          const already=thereCust.some(e=>e.fight);
          custs.concat(thereCust).forEach(e=>{e.fight=true;e.angry=true;e.seated=false;});
          pts+=already?PTS.join:PTS.fight;st.stats.fight++;kind='fight';
        }else if(custs.length){
          custs.forEach(e=>{e.angry=true;pts+=PTS.anger;st.stats.anger++;});kind='anger';
        }else if(thereCust.length){
          thereCust.forEach(e=>{if(!e.angry){e.angry=true;pts+=PTS.anger;st.stats.anger++;kind='anger';}e.seated=false;});
        }
        st.score+=pts;
        ev.push({k:'push',ids,from:cur,to:tg,kind,pts,hit:there.map(e=>e.id)});
        // itilen ya da üstüne bir şey inen barut fıçısı hedef hücrede patlar
        for(const k of here.concat(there))if(k.type==='keg'&&!k.gone)explode(st,k,ev);
        // sarhoş: aynı vektörde bir hücre daha sendeler (kavgaya girmediyse ve yerinden fırlamadıysa)
        for(const d of custs){
          if(!d.drunk||d.gone||d.fight||d.x!==tg[0]||d.y!==tg[1])continue;
          const sx=tg[0]+vx,sy=tg[1]+vy;
          if(!landable(st,sx,sy))continue;
          const land=entsAt(st,sx,sy);
          d.x=sx;d.y=sy;
          const r=landOn(st,[d],land);
          ev.push({k:'stagger',ids:[d.id],from:tg.slice(),to:[sx,sy],kind:r.kind,pts:r.pts,hit:land.map(e=>e.id)});
          for(const k of land)if(k.type==='keg'&&!k.gone)explode(st,k,ev);
        }
      }
    }
  }
  for(const g of st.ents){
    if(g.type!=='guard')continue;
    if(guardVision(st,g).some(c=>c[0]===cx&&c[1]===cy))return {ev,fail:'guard',guard:g.id};
  }
  if(next===null&&cx===st.exit[0]&&cy===st.exit[1]&&!goalMet(st))return {ev,fail:'goal'};
  return {ev,fail:null};
}
// Islık: sakin müşteri kovboyun başlangıç hücresine doğru bir hücre yürür
// (mesafesi büyük eksende; eşitse dikey). Hedef boş ve inilebilir değilse geçersiz (null).
function whistleTarget(st,id){
  const e=st.ents.find(e=>e.id===id&&e.type==='cust'&&!e.gone);
  if(!e||e.angry||e.fight)return null;
  const dx=st.start[0]-e.x,dy=st.start[1]-e.y;
  const mx=Math.abs(dx)>Math.abs(dy)?Math.sign(dx):0,my=mx?0:Math.sign(dy);
  if(!mx&&!my)return null;
  const tx=e.x+mx,ty=e.y+my;
  if(!landable(st,tx,ty)||entsAt(st,tx,ty).length)return null;
  return [tx,ty];
}
// Islığı uygula; başarılıysa olay döner, değilse null (durum değişmez).
function applyWhistle(st,id){
  const to=whistleTarget(st,id);if(!to)return null;
  const e=st.ents.find(e=>e.id===id);const from=[e.x,e.y];
  e.x=to[0];e.y=to[1];e.seated=false;st.whistled=id;
  return {k:'whistle',id,from,to};
}
// Bölümde ıslıkla çağrılabilecek müşteri id'leri (L.whistle yoksa boş).
function whistleOptions(L){
  if(!L.whistle)return [];
  const st=parseLevel(L);
  return st.ents.filter(e=>e.type==='cust'&&whistleTarget(st,e.id)).map(e=>e.id);
}
// opts.whistle: rota başlamadan ıslıkla çağrılan müşteri id'si (yoksa null).
// Dönüş: pre = rota öncesi olaylar (ıslık), whistle = kullanılan id ya da null.
function simulate(L,route,opts){
  const st=parseLevel(L);const steps=[];let fail=null,failAt=-1;const pre=[];
  const w=opts&&opts.whistle!=null?opts.whistle:null;
  if(w!==null){
    const e=L.whistle?applyWhistle(st,w):null;
    if(!e)return {st,steps,fail:'whistle',failAt:0,score:st.score,goalMet:goalMet(st),pre,whistle:w};
    pre.push(e);
  }
  for(let i=1;i<route.length;i++){
    const cur=route[i],next=route[i+1]||null;
    const atExit=cur[0]===st.exit[0]&&cur[1]===st.exit[1];
    if(!next&&!atExit){ // rota ucu: itme henüz belli değil, ama tehlikeyi göster
      if(entsAt(st,cur[0],cur[1]).some(e=>e.type==='cust'&&(e.angry||e.fight))){fail='angry';failAt=i;}
      else if(st.ents.some(g=>g.type==='guard'&&guardVision(st,g).some(c=>c[0]===cur[0]&&c[1]===cur[1]))){fail='guard';failAt=i;}
      break;
    }
    const r=stepSim(st,route[i-1],cur,next);steps.push(r);
    if(r.fail){fail=r.fail;failAt=i;break;}
  }
  return {st,steps,fail,failAt,score:st.score,goalMet:goalMet(st),pre,whistle:w};
}
function countRoutes(L){
  const st0=parseLevel(L);let total=0;const ex=st0.exit[0],ey=st0.exit[1];
  const seen=new Uint8Array(st0.w*st0.h);seen[st0.start[1]*st0.w+st0.start[0]]=1;
  function rec(x,y,len){
    for(const d of DIRS){
      const nx=x+d[0],ny=y+d[1];
      if(!walkable(st0,nx,ny)||seen[ny*st0.w+nx])continue;
      if(Math.abs(nx-ex)+Math.abs(ny-ey)>L.moves-len-1)continue;
      if(nx===ex&&ny===ey){total++;continue;}
      seen[ny*st0.w+nx]=1;rec(nx,ny,len+1);seen[ny*st0.w+nx]=0;
    }
  }
  rec(st0.start[0],st0.start[1],0);
  return total;
}
// Tek başlangıç durumundan DFS. onWin(route,state) her kazanan rota için çağrılır.
function solveFrom(L,st0,onWin){
  const W=st0.w,seen=new Uint8Array(W*st0.h);seen[st0.start[1]*W+st0.start[0]]=1;
  function rec(st,route){
    const cur=route[route.length-1],prev=route[route.length-2];
    for(const d of DIRS){
      const n=[cur[0]+d[0],cur[1]+d[1]];
      if(!walkable(st0,n[0],n[1])||seen[n[1]*W+n[0]])continue;
      const left=L.moves-route.length;
      if(Math.abs(n[0]-st0.exit[0])+Math.abs(n[1]-st0.exit[1])>left)continue;
      let s=st;
      if(route.length>1){if(entsAt(st,cur[0],cur[1]).length){s=cloneState(st);if(stepSim(s,prev,cur,n).fail)continue;}else if(stepSim(st,prev,cur,n).fail)continue;}
      if(n[0]===st0.exit[0]&&n[1]===st0.exit[1]){
        const s2=cloneState(s);
        if(!stepSim(s2,cur,n,null).fail)onWin(route.concat([n]),s2);
        continue;
      }
      seen[n[1]*W+n[0]]=1;route.push(n);rec(s,route);route.pop();seen[n[1]*W+n[0]]=0;
    }
  }
  rec(st0,[st0.start]);
}
// En yüksek puanlı kazanan rota. opts.whistle: belirli bir ıslık seçimi (id ya da null) ile sınırla;
// verilmezse L.whistle olan bölümde ıslıksız + her geçerli ıslık denenir.
// Dönüş: {score,route,wins,total,whistle} (+ ıslıklı bölümde winsNoWhistle, byWhistle).
// wins = en az bir ıslık seçimiyle kazanan farklı rota sayısı.
function solve(L,opts){
  const fixed=opts&&('whistle' in opts);
  const choices=fixed?[opts.whistle==null?null:opts.whistle]:(L.whistle?[null].concat(whistleOptions(L)):[null]);
  let best={score:-1e9,route:null,whistle:null};
  const multi=choices.length>1;const keys=multi?new Set():null;let wins=0;const byWhistle={};
  for(const w of choices){
    const st0=parseLevel(L);
    if(w!==null&&!(L.whistle&&applyWhistle(st0,w))){byWhistle[w]=0;continue;}
    let n=0;
    solveFrom(L,st0,(route,s2)=>{
      n++;
      if(multi)keys.add(route.join(';'));else wins++;
      if(s2.score>best.score)best={score:s2.score,route,whistle:w};
    });
    byWhistle[w===null?'none':w]=n;
  }
  best.wins=multi?keys.size:wins;best.total=countRoutes(L);
  if(L.whistle||fixed){best.winsNoWhistle=byWhistle.none!==undefined?byWhistle.none:null;best.byWhistle=byWhistle;}
  return best;
}
if(typeof module!=='undefined')module.exports={DIRS,PTS,parseLevel,cloneState,entsAt,inGrid,isWall,guardAt,walkable,landable,guardVision,goalMet,stepSim,simulate,solve,countRoutes,
  explode,whistleTarget,applyWhistle,whistleOptions,solveFrom};
