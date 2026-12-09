"use strict";
const renderNight=makeNight(document.querySelector("canvas"));
const get=id=>document.getElementById(id);
const audio=document.querySelector("audio");
const bars=document.querySelector("i"), listing=document.querySelector("pre");
const notes=["lay the sky in blue threads","turn the wind round two vortices","light the stars in broken rings","cut a crescent from the gold disc","trace the ridges above the valley","light the windows below the steeple","grow the cypress like a dark flame"];
const samples=[
 ["const value = sampledBlue(x,y);","const level = Math.floor(value * 4.4 + wind);","dash(t, x, y, angle, length, blues[level]);"],
 ["const a = offset + p * tau * turn;","const r = (1 - p) * radius + track;","dash(t, cx + r*cos(a), cy + r*sin(a), a + PI/2);"],
 ["const d = Math.hypot(x,y) / radius;","const band = Math.cos(d * 27);","halo(cx, cy, radius, start, false);"],
 ["const cut = Math.hypot(x-r*.24, y+r*.14) < r*.44;","const ink = cut ? shadow : gold;","halo(649, 87, 82, start, true);"],
 ["const top = ridge(x);","const line = Math.sin((y-top)*.115 + wind);","dash(t, x, y, -.25, 3, stone);"],
 ["const roof = 3 + Math.min(j,w-j)*.55;","mark(t, x+j, y-roof, tile, 2, roof);","house(389, 600, 31, 13.35, true);"],
 ["const v = y / height;","const span = base * Math.pow(f,.73);","const t = 15.35 + (1-v)*2.32;","mark(t, x, y, bark, 3, 3);"]
];
let t=0,prev=null,playing=true,sound=false,listingKey="";
stages.forEach(()=>bars.append(document.createElement("em")));
function show(){
  const strokes=renderNight(t);
  const idx=stages.findLastIndex(([,start])=>t>=start);
  get("command").textContent="node starry_night.js".slice(0,Math.floor(t*32));
  document.querySelector("time").textContent="t "+t.toFixed(2).padStart(5,"0")+"s";
  get("counts").textContent=t>=20?'> "the starry night", vincent van gogh, 1889':"  marks "+strokes+"    swirls "+(idx<1?0:Math.min(2,1+Math.floor((t-stages[1][1])/1.6)))+"/2";
  document.querySelector("label").textContent=idx<0?"":"step "+(idx+1)+"/7  "+stages[idx][0]+"()";
  [...bars.children].forEach((bar,i)=>bar.className=i===idx?"current":i<idx?"on":"");
  const length=idx<0?0:Math.floor((t-stages[idx][1])*55);
  const key=idx+"/"+Math.min(300,length);
  if(key!==listingKey){
    listingKey=key;listing.replaceChildren();
    if(idx>=0){
      const lines=["function "+stages[idx][0]+"(t) {","  // "+notes[idx],...samples[idx].map(s=>"  "+s),"}"].join("\n").slice(0,length).split("\n");
      lines.forEach((line,i)=>{const num=document.createElement("small"),token=document.createElement(i===0?"strong":i===1?"s":"span");num.textContent=String(38+idx*21+i);token.textContent=line;listing.append(num,token,"\n");});
    }
  }
}
function sync(){
  audio.pause();
  if(playing&&sound){audio.currentTime=t;audio.play().catch(()=>{sound=false;get("sound").textContent="Sound off";});}
  get("play").textContent=playing?"Pause":"Play";
}
function toggle(){playing=!playing;prev=null;sync();}
function restart(){t=0;prev=null;playing=true;show();sync();}
get("play").onclick=toggle;get("restart").onclick=restart;
get("sound").onclick=()=>{sound=!sound;get("sound").textContent=sound?"Sound on":"Sound off";sync();};
document.querySelector("main").onkeydown=e=>{if(e.target.tagName==="BUTTON")return;if(e.code==="Space"){e.preventDefault();toggle();}if(e.key.toLowerCase()==="r")restart();};
function frame(now){if(playing){if(prev!==null)t+=(now-prev)/1000;if(t>=duration){t%=duration;sync();}show();}prev=now;requestAnimationFrame(frame);}
requestAnimationFrame(frame);

