"use strict";
let renderNight;
const get=id=>document.getElementById(id);
const audio=document.querySelector("audio");
const bars=document.querySelector("i"), listing=document.querySelector("pre");
const notes=["lay the sky in blue threads","turn the wind round two vortices","light the stars in broken rings","cut a crescent from the gold disc","trace the ridges above the valley","light the windows below the steeple","grow the cypress like a dark flame"];
const samples = stages.map(([name], index) => [
  "const layer = layers["+index+"]; // "+name,
  "const wind = windAt(x, y);",
  "const wave = Math.sin(t * 1.26 - phase);"
]);
let t=0,prev=null,playing=true,sound=false,listingKey="";
stages.forEach(()=>bars.append(document.createElement("em")));
function show(){
  if(!renderNight)return;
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
Promise.all(layerSources.map(decodeLayer)).then(layers=>{
  renderNight=makeNight(document.querySelector("canvas"),layers);
  requestAnimationFrame(frame);
}).catch(()=>{get("counts").textContent="The artwork could not load. Reopen the complete project folder.";});
