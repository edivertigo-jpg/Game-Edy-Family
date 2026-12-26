const $=id=>document.getElementById(id);
const IMG=['a','w','t','s'].flatMap(p=>[1,2,3,4,5,6,7,8,9].map(i=>p+i));
const LV=[[6,8,12,240],[6,10,18,270],[7,10,24,300],[8,10,30,330],[8,11,36,360]];
const load=(k,d)=>{try{return +localStorage.getItem(k)||d}catch{return d}},save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
let level=load('lv',1),best=load('best',0),score=0,start=0,W,H,g,sel,time,max,hints,shuf,run=false,busy=false,sound=true,ac,gen=0;
const mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
let master;
function out(){if(!master){const c=ac.createDynamicsCompressor(),g=ac.createGain();g.gain.value=1.4;g.connect(c).connect(ac.destination);master=g}return master}
function tone(f,at,dur,vol,type){const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.value=f;v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(v).connect(out());o.start(t);o.stop(t+dur)}
/* efek: 440 pilih, 880 cocok, 1200 menang */
function beep(f){if(!sound)return;ac||=new AudioContext();
  if(f==440)tone(660,0,.1,.5,'triangle');
  else if(f==880)[880,1175,1568].forEach((n,i)=>tone(n,i*.06,.22,.45,'triangle'));
  else[523,659,784,1047,1319].forEach((n,i)=>tone(n,i*.11,.35,.5,'triangle'))}
/* jalur dengan maksimal 2 belokan; koordinat -1 dan W/H = pinggir luar */
function path(a,b){
  const D=[[1,0],[-1,0],[0,1],[0,-1]];
  function go(x,y,last,turn,pts){
    for(let d=0;d<4;d++){
      if(last>=0&&(d>>1)==(last>>1))continue;
      let nx=x+D[d][0],ny=y+D[d][1];
      while(nx>=-1&&nx<=W&&ny>=-1&&ny<=H){
        if(nx==b[0]&&ny==b[1])return[...pts,b];
        if(g[ny]?.[nx])break;
        if(turn<2){const r=go(nx,ny,d,turn+1,[...pts,[nx,ny]]);if(r)return r}
        nx+=D[d][0];ny+=D[d][1];
      }
    }
  }
  return go(a[0],a[1],-1,0,[a]);
}
const cells=()=>g.flatMap((r,y)=>r.map((v,x)=>v?[x,y]:0).filter(Boolean));
function find(){const c=cells();for(let i=0;i<c.length;i++)for(let j=i+1;j<c.length;j++){const a=c[i],b=c[j];if(g[a[1]][a[0]]==g[b[1]][b[0]]&&path(a,b))return[a,b]}}
function reshuffle(){
  const v=cells().map(([x,y])=>g[y][x]);let n=0;
  do{let p=cells();if(n++>20)p=mix([...Array(W*H).keys()].map(i=>[i%W,i/W|0])).slice(0,v.length);
    g=g.map(r=>r.map(()=>0));mix(v).forEach((k,i)=>g[p[i][1]][p[i][0]]=k)}while(v.length&&!find());
}
function newLevel(){
  let [w,h,k,t]=LV[Math.min(level,LV.length)-1];if(innerWidth>innerHeight)[w,h]=[h,w];
  W=w;H=h;time=max=t;hints=3;shuf=3;sel=null;busy=false;gen++;start=score;
  const pool=mix([...IMG]).slice(0,k),v=[];for(let i=0;i<W*H/2;i++)v.push(pool[i%k],pool[i%k]);
  mix(v);g=[...Array(H)].map((_,y)=>v.slice(y*W,y*W+W));
  if(!find())reshuffle();draw();hud();
}
function size(){const r=$('wrap').getBoundingClientRect();return Math.floor(Math.min((r.width-20)/W,(r.height-20)/H,80))}
function draw(){
  const s=size(),B=$('board');B.style.gridTemplate=`repeat(${H},${s}px)/repeat(${W},${s}px)`;B.innerHTML='';
  g.forEach((r,y)=>r.forEach((k,x)=>{
    const e=document.createElement(k?'button':'div');
    if(k){e.className='t '+(k[0]=='t'?'t_':k[0]);e.style.margin='1px';e.innerHTML=`<img src="img/${k}.webp" alt="${k}">`;e.onclick=()=>tap(x,y)}
    B.append(e)}));
}
const el=([x,y])=>$('board').children[y*W+x];
function hud(){$('info').textContent=`Level ${level} · ${score} poin`;$('hb').textContent=`Petunjuk (${hints})`;$('sb').textContent=`Acak (${shuf})`;$('bar').firstChild.style.width=time/max*100+'%'}
function line(p){const s=size(),c=n=>Math.max(-8,Math.min((n+.5)*s,1e4));
  const pts=p.map(([x,y])=>`${x<0?-8:x>=W?W*s+8:c(x)},${y<0?-8:y>=H?H*s+8:c(y)}`).join(' ');
  $('board').insertAdjacentHTML('beforeend',`<svg width="${W*s}" height="${H*s}"><polyline points="${pts}" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></svg>`)}
function gravity(){
  const m=(level-1)%5;if(!m)return;
  const slide=(a,end)=>{const f=a.filter(Boolean),z=Array(a.length-f.length).fill(0);return end?[...z,...f]:[...f,...z]};
  if(m==2||m==4)g=g.map(r=>slide(r,m==4));
  else for(let x=0;x<W;x++)slide(g.map(r=>r[x]),m==1).forEach((v,y)=>g[y][x]=v);
}
function tap(x,y){
  if(!run||busy)return;const b=[x,y];
  if(sel&&sel[0]==x&&sel[1]==y){el(b).classList.remove('sel');sel=null;return}
  const p=sel&&g[sel[1]][sel[0]]==g[y][x]&&path(sel,b);
  if(!p){if(sel)el(sel).classList.remove('sel');sel=b;el(b).classList.add('sel');beep(440);return}
  const a=sel,id=gen;sel=null;busy=true;el(b).classList.add('sel');line(p);beep(880);
  setTimeout(()=>{if(id!=gen)return;g[a[1]][a[0]]=g[y][x]=0;score+=10;gravity();busy=false;
    if(!cells().length)return win();
    if(!find())reshuffle();draw();hud()},220);
}
function show(t,m,btn){run=false;$('ot').textContent=t;$('om').textContent=m;$('go').textContent=btn;$('ov').hidden=false}
let state='new';
function win(){score+=Math.ceil(time);best=Math.max(best,score);save('best',best);level++;save('lv',level);state='new';draw();hud();beep(1200);show('Mantap!',`Skor ${score}. Terbaik ${best}.`,'Lanjut level '+level)}
$('go').onclick=()=>{$('ov').hidden=true;if(state!='pause'){if(state=='lose')score=start;newLevel()}state='play';run=true};
$('rs').onclick=()=>{level=1;score=0;save('lv',1);state='new';$('go').onclick()};
$('pb').onclick=()=>{if(run){state='pause';show('Jeda','Istirahat dulu.','Lanjut')}};
$('hb').onclick=()=>{if(!run||busy||!hints)return;const m=find();if(m){hints--;m.forEach(c=>{const e=el(c);e.classList.remove('hint');void e.offsetWidth;e.classList.add('hint')});hud()}};
$('sb').onclick=()=>{if(!run||busy||!shuf)return;shuf--;sel=null;reshuffle();draw();hud()};
$('snd').onclick=()=>{sound=!sound;$('snd').textContent=sound?'🔊':'🔇'};
setInterval(()=>{if(!run)return;time-=.25;if(time<=0){time=0;state='lose';show('Waktu habis','Coba lagi, bang.','Ulangi level')}$('bar').firstChild.style.width=time/max*100+'%'},250);
document.addEventListener('visibilitychange',()=>{if(document.hidden)$('pb').onclick()});
addEventListener('resize',()=>{if(g){draw();sel=null}});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
/* backsound: melodi asli tangga nada pelog, disintesis langsung */
const MEL=[0,2,3,2,4,3,2,0,1,2,4,5,4,2,3,-1,0,3,4,3,5,4,2,1,2,4,3,2,1,0,0,-1];
const SC=[262,277,311,392,415,523];
let step=0;
function note(f,dur,vol,type){const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.value=f;v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(v).connect(out());o.start(t);o.stop(t+dur)}
setInterval(()=>{
  if(!run||!sound||!ac||document.hidden)return;
  const n=MEL[step%MEL.length];
  if(n>=0){note(SC[n]*2,.5,.22,'triangle');note(SC[n]*5.4,.12,.05,'sine')}
  if(step%4==0)note(SC[[0,3,2,0][(step>>3)%4]]/1,.9,.18,'triangle');
  step++;
},240);
/* AudioContext baru boleh aktif setelah disentuh */
addEventListener('pointerdown',()=>{ac||=new AudioContext();ac.resume()});
/* tombol install */
let ask=null;
const installed=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
$('ins').hidden=!!installed||!location.protocol.startsWith('http');
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;$('ins').hidden=false});
addEventListener('appinstalled',()=>{ask=null;$('ins').hidden=true});
$('ins').onclick=async()=>{
  if(ask){ask.prompt();await ask.userChoice;ask=null;return}
  $('om').textContent=/iphone|ipad/i.test(navigator.userAgent)
    ?'Di Safari: tombol Bagikan, lalu "Tambahkan ke Layar Utama".'
    :'Buka di Chrome, tunggu sebentar lalu muat ulang. Atau menu ⋮, pilih "Instal aplikasi" (bukan "Buat pintasan").';
};
