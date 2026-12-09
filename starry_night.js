"use strict";
const stages = [["sky",.35],["swirls",2.85],["stars",5.85],["moon",8.45],["hills",10.85],["village",12.85],["cypress",15.35]];
const duration=23;
const width=576, height=598, tile=4, columns=144, rows=150;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function noise(x,y){
  const n=Math.sin(x*127.1+y*311.7)*43758.5453;
  return n-Math.floor(n);
}

async function decodeLayer(src){
  const image=new Image();
  image.src=src;
  await image.decode();
  const sheet=document.createElement("canvas");
  sheet.width=width;sheet.height=height;
  const ctx=sheet.getContext("2d");
  ctx.drawImage(image,0,0);
  return new Uint32Array(ctx.getImageData(0,0,width,height).data.buffer);
}

function windAt(x,y){
  // Tangents are local to the two curls. The surrounding blue threads move east.
  let vx=4.5,vy=1.9*Math.cos(x/42+y/29);
  for(const [cx,cy,r] of [[292,166,100],[380,268,61]]){
    const dx=x-cx,dy=y-cy,dist=Math.hypot(dx,dy);
    const influence=Math.exp(-((dist/(r*1.13))**4));
    const speed=clamp(dist/4,0,14);
    vx=vx*(1-influence)-dy/(dist||1)*speed*influence;
    vy=vy*(1-influence)+dx/(dist||1)*speed*influence;
  }
  return [vx,vy];
}

function makeNight(canvas,layers){
  const ctx=canvas.getContext("2d",{alpha:false});
  const frame=ctx.createImageData(width,height);
  const pixels=new Uint32Array(frame.data.buffer);
  const empty=new Uint32Array(width*height).fill(0xff100a06);
  const maps=arrivals.map(text=>Uint8Array.from(atob(text),ch=>ch.charCodeAt(0)));
  const field=[];
  for(let i=0;i<columns*rows;i++){
    const x=(i%columns)*tile,y=Math.floor(i/columns)*tile;
    const [vx,vy]=windAt(x,y);
    const floor=395-40*Math.exp(-((x-475)**2)/15000);
    const tree=(y>18 && x>22 && x<96+.105*y && x>77-.1*y);
    const fixedLight=[[125,36,23],[269,26,14],[411,80,28],[181,150,29],[19,232,20],[200,296,39],[474,240,26],[557,300,15],[518,74,62]].some(([cx,cy,r])=>Math.hypot(x-cx,y-cy)<r);
    field.push({x,y,vx,vy,air:clamp((floor-y)/24,0,1),tree,fixedLight,
      phase:x*.017+y*.024+.48*Math.sin(y/27),jitter:noise(x,y)});
  }
  return function render(t){
    const stage=stages.findLastIndex(s=>t>=s[1]);
    if(stage<0){ctx.fillStyle="#060a10";ctx.fillRect(0,0,width,height);return 0;}
    const start=stages[stage][1],end=stages[stage+1]?.[1]??18.6;
    const progress=clamp((t-start)/(end-start),0,1);
    const old=layers[stage-1]??empty, next=layers[stage];
    let drawn=0;
    for(let i=0;i<field.length;i++){
      const f=field[i];
      const onset=.83*maps[stage][i]/255+.07*f.y/height+.055*f.jitter;
      const fraction=clamp((progress-onset)/.045,0,1);
      if(fraction>0)drawn++;
      // Displace the ink itself. Nearest-neighbour reads preserve the chunky glyph edges.
      let weight=f.air*clamp((t-.7)/1.8,0,1);
      if(f.tree && stage===6)weight*=1-fraction;
      if(f.fixedLight && stage>=2)weight*=.14;
      const wave=weight*(Math.sin(t*1.26-f.phase)+.36*Math.sin(t*2.16+f.phase*.63));
      const dx=Math.round(f.vx*wave),dy=Math.round(f.vy*wave);
      const sx=clamp(f.x+dx,0,width-tile),sy=clamp(f.y+dy,0,height-tile);
      for(let j=0;j<Math.min(tile,height-f.y);j++){
        const dest=(f.y+j)*width+f.x,src=(sy+j)*width+sx;
        for(let k=0;k<tile;k++){
          const useNext=fraction>=1 || (fraction>0 && ((k*5+j*7)%16)/16<fraction);
          pixels[dest+k]=(useNext?next:old)[src+k];
        }
      }
    }
    ctx.putImageData(frame,0,0);
    // Short dashes trace the current through the curls after their reveal.
    ctx.save();ctx.globalCompositeOperation="lighter";
    if(t>3){
      for(let i=0;i<164;i++){
        const small=i%3===0,cx=small?380:292,cy=small?268:166;
        const u=(noise(i,3)+t*(small?.083:.062))%1;
        const a=u*8.3+(small?2.65:.5),r=(1-u)*(small?51:86)+5+noise(i,4)*4;
        const strength=Math.sin(u*Math.PI)*(.16+.33*noise(i,7))*clamp((t-3)/2.6,0,1);
        ctx.fillStyle='rgba(172,209,232,'+strength+')';
        const x=Math.round(cx+r*Math.cos(a)),y=Math.round(cy+r*.83*Math.sin(a));
        ctx.fillRect(x,y,2,1);ctx.fillRect(x+Math.sign(-Math.sin(a)),y+Math.sign(Math.cos(a)),2,1);
      }
    }
    ctx.restore();return stage*field.length+drawn;
  };
}

