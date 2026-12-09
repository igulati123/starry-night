"use strict";
const stages=[["sky",.35],["swirls",2.85],["stars",5.85],["moon",8.45],["hills",10.85],["village",12.85],["cypress",15.35]];
const duration=23, tile=4, width=columns*tile, height=rows*tile;

function makeNight(canvas){
  const ctx=canvas.getContext("2d");
  const backing=document.createElement("canvas");
  backing.width=width;backing.height=height;
  const ink=backing.getContext("2d");
  const events=[], glints=[];
  const tau=Math.PI*2;
  let head=0,last=-1;

  function hash(n){
    const s=Math.sin(n*127.17+1889)*43758.5453;
    return s-Math.floor(s);
  }
  function phase(zone,x,y){
    if(zone===1){
      const small=x>.61 && y>.37;
      return (Math.atan2(y-(small?.48:.32),x-(small?.665:.49))/tau+1)%1;
    }
    if(zone===2)return .7*x+.3*y;
    if(zone===3)return Math.min(1,Math.hypot((x-.92)*4,(y-.15)*3));
    if(zone===6)return 1-y;
    return .77*x+.23*y+.06*Math.sin(y*13+x*9);
  }
  function shade(r,g,b,gain,add){
    return 'rgb('+[r,g,b].map(c=>Math.round(Math.max(0,Math.min(255,c*gain+add)))).join(',')+')';
  }
  const inks=[];
  for(let j=0;j<pigments.length;j+=3){
    const [r,g,b]=pigments.subarray(j,j+3);
    inks.push([shade(r,g,b,.45,1),shade(r,g,b,1.13,5),shade(r,g,b,1.3,18)]);
  }
  for(let i=0;i<cells.length;i++){
    const x=i%columns,y=Math.floor(i/columns),u=x/columns,v=y/rows;
    const zone=directions[i]>>4, bearing=(directions[i]&15)*Math.PI/16;
    const start=stages[zone][1],end=stages[zone+1]?.[1]??19.8;
    const sweep=Math.max(0,Math.min(1,phase(zone,u,v)));
    const t=start+(end-start)*(.79*sweep+.16*hash(i));
    if(zone>0)events.push({i,t:.35+2.15*u+.22*hash(i),under:true});
    events.push({i,t});
    if(hash(i+71)>.91){
      glints.push({x:x*tile+1,y:y*tile+1,dx:Math.cos(bearing),dy:Math.sin(bearing),
        phase:phase(zone,u,v)*tau*3+hash(i)*.5,t,bright:inks[cells[i]][2]});
    }
  }
  events.sort((a,b)=>a.t-b.t);

  function drawCell({i,under}){
    const x=(i%columns)*tile,y=Math.floor(i/columns)*tile;
    const colors=inks[cells[i]],a=(directions[i]&15)*Math.PI/16;
    ink.fillStyle=under?"#101a33":colors[0];ink.fillRect(x,y,tile,tile);
    ink.fillStyle=under?"#26375a":colors[1];
    // A stepped slash with a light tip reads as a glyph at the native scale.
    for(let k=-1;k<=1;k++){
      ink.fillRect(x+1+Math.round(k*Math.cos(a)),y+1+Math.round(k*Math.sin(a)),2,1);
    }
    if(!under && hash(i)>.34){
      ink.fillStyle=colors[2];ink.fillRect(x+1+Math.round(Math.cos(a)),y+1+Math.round(Math.sin(a)),1,1);
    }
  }
  return function render(t){
    if(t<last || last<0){head=0;ink.fillStyle="#070d18";ink.fillRect(0,0,width,height);}
    last=t;
    while(head<events.length && events[head].t<=t)drawCell(events[head++]);
    ctx.drawImage(backing,0,0);
    // Light travels along short brush-aligned tracks even during the final hold.
    for(const g of glints){
      if(t<g.t)continue;
      const beat=(t*.64+g.phase/tau)%1;
      if(beat>.38)continue;
      const p=beat/.38;
      ctx.globalAlpha=.65*Math.sin(p*Math.PI);
      ctx.fillStyle=g.bright;
      ctx.fillRect(Math.round(g.x+g.dx*(p-.5)*8),Math.round(g.y+g.dy*(p-.5)*8),2,1);
    }
    ctx.globalAlpha=1;
    return head;
  };
}
