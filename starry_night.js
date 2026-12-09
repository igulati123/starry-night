"use strict";
const stages = [
  ["sky", .35], ["swirls", 2.85], ["stars", 5.85], ["moon", 8.45],
  ["hills", 10.85], ["village", 12.85], ["cypress", 15.35]
];
const duration = 23;
const width = 720, height = 748, tau = Math.PI * 2;

function makeNight(canvas){
  const ctx=canvas.getContext("2d");
  const paper=document.createElement("canvas");
  paper.width=width; paper.height=height;
  const ink=paper.getContext("2d");
  const marks=[], lights=[], streams=[];
  let seed=1889, drawn=0, last=-1;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  function pick(list){return list[Math.floor(random()*list.length)];}
  function mark(t,x,y,color,w=2,h=2){
    marks.push({t,x:Math.round(x),y:Math.round(y),color,w,h});
  }
  function dash(t,x,y,angle,length,color,weight=2){
    for(let j=0;j<length;j+=2)mark(t+j*.001,x+j*Math.cos(angle),y+j*Math.sin(angle),color,2,weight);
  }
  function sampledBlue(x,y){
    const i=3*(Math.min(75,Math.floor(y/height*76))*96+Math.min(95,Math.floor(x/width*96)));
    const value=(palette[i]*.18+palette[i+1]*.35+palette[i+2]*.47)/255;
    return value;
  }
  const blues=["#101b39","#162447","#1d3159","#263e69","#36517f","#536d94","#7794af"];
  for(let y=0;y<height;y+=4){
    for(let x=0;x<width;x+=5){
      const wind=Math.sin(y*.084+1.4*Math.sin(x*.013)+.7*Math.sin(x*.024-y*.017));
      const value=sampledBlue(x,y);
      const level=Math.min(6,Math.max(0,Math.floor(value*4.4+wind*1.05+random()*1.6)));
      const t=.35+2.28*(x/width)+random()*.16;
      mark(t,x,y,blues[Math.max(0,level-2)],5,4);
      dash(t+.01,x,y+1,.32*Math.cos(x*.014+y*.012),3+random()*3,blues[level],1);
    }
  }
  // Parallel spiral tracks break into short strokes around each vortex.
  for(const [cx,cy,radius,turn,offset] of [[359,202,147,1.42,.25],[466,342,79,1.32,3.35]]){
    for(let track=-16;track<=16;track+=2){
      const color=pick(["#344f82","#466a99","#7696b0","#a6bcbb","#ced1ab","#788aa0"]);
      for(let i=0;i<260;i++){
        const p=i/260, a=offset+p*tau*turn;
        const r=(1-p)*radius+5+track;
        if(r<4 || random()<.13)continue;
        const x=cx+Math.cos(a)*r*1.23, y=cy+Math.sin(a)*r*.86;
        const t=2.85+p*2.45+random()*.23;
        dash(t,x,y,a+Math.PI/2,3+random()*4,color,1);
        if(track===0 && i%3===0)streams.push({x,y,t});
      }
    }
  }
  const stars=[[148,44,34],[333,33,15],[509,101,39],[225,185,37],[21,287,27],[247,368,53],[594,300,31],[694,378,19],[76,215,12]];
  function halo(cx,cy,r,start,moon){
    for(let y=-r;y<=r;y+=3){
      for(let x=-r;x<=r;x+=3){
        const d=Math.hypot(x,y)/r;
        if(d>1)continue;
        const band=Math.cos(d*27+.55*Math.sin(Math.atan2(y,x)*5));
        const t=start+.48*d+.2*random();
        const cut=moon && Math.hypot(x-r*.24,y+r*.14)<r*.44;
        const color=cut?"#5d512c":d<.44?pick(["#fff6a6","#fff298","#ffe16a"]):
          d<.62?pick(["#d3ba59","#f7dc73","#f8eaa3"]):band>.12?pick(["#ae9450","#c6bd7e","#a39e63"]):"#364463";
        if(d>.64 && band<0 && random()<.57)continue;
        dash(t,cx+x,cy+y,Math.atan2(y,x)+Math.PI/2,moon?4:3,color,d<.57?3:1);
      }
    }
    lights.push({x:cx,y:cy,start,r,moon});
  }
  stars.forEach(([x,y,r],i)=>halo(x,y,r,5.85+i*.205,false));
  halo(649,87,82,8.45,true);
  function ridge(x){return 504-63*Math.exp(-((x-583)**2)/26000)+19*Math.sin(x*.009)+8*Math.sin(x*.033);}
  for(let x=0;x<width;x+=3){
    const top=ridge(x);
    for(let y=top;y<height;y+=3){
      const line=Math.sin((y-top)*.115+1.9*Math.sin(x*.017));
      const layer=10.85+1.48*x/width+.25*(y-top)/(height-top);
      mark(layer,x,y,pick(["#0b142d","#101c37","#142340"]),3,4);
      if(line>.56)dash(layer+.02,x,y,-.25,3,pick(["#223a61","#334d70","#506686"]),1);
    }
  }
  function house(x,y,size,t,church=false){
    const w=Math.round(size),h=Math.round(size*.54);
    mark(t,x,y,"#17243a",w,h);
    for(let j=0;j<w;j+=2){
      const roof=Math.round(3+Math.min(j,w-j)*.55);
      mark(t+.04,x+j,y-roof,pick(["#31394b","#4d4951","#615548"]),2,roof);
      if(j%6===0)mark(t+.08,x+j,y-roof,"#929087",2,1);
    }
    for(let j=4;j<w-2;j+=8){
      mark(t+.15,x+j,y+3,pick(["#bd9d41","#f9da6e","#76805d"]),3,4);
    }
    if(church){
      mark(t+.18,x+w/2,y-54,"#64748a",5,55);
      for(let j=0;j<14;j++)mark(t+.2,x+w/2-4+j/2,y-52-j,"#8a9aaf",Math.max(1,10-j*.7),2);
    }
  }
  for(let row=0;row<4;row++){
    for(let x=157+row%2*28;x<width;x+=52+random()*21){
      house(x,558+row*48+random()*22,18+random()*17,12.85+row*.38+random()*.28);
    }
  }
  house(389,600,31,13.35,true);
  // Narrow, overlapping tongues give the tree a jagged flame-shaped silhouette.
  for(let y=19;y<height;y+=3){
    const v=y/height;
    for(let x=6;x<240;x+=3){
      const tongues=[[103,19,70],[77,235,40],[136,173,47],[175,423,46],[46,453,34]];
      let depth=-1;
      for(const [cx,top,base] of tongues){
        if(y<=top)continue;
        const f=(y-top)/(height-top), span=base*Math.pow(f,.73)+2*Math.sin(y*.1);
        depth=Math.max(depth,1-Math.abs(x-cx-5*Math.sin(y*.025+cx))/Math.max(1,span));
      }
      if(depth<0)continue;
      const t=15.35+(1-v)*2.32+random()*.18;
      mark(t,x,y,"#101817",3,3);
      const grain=Math.sin(x*.29+.85*Math.sin(y*.042)+depth*2);
      if(grain>.15)dash(t+.025,x,y,-1.28,3+random()*3,pick(["#35402b","#58412a","#42432a","#263523"]),1);
    }
  }
  marks.sort((a,b)=>a.t-b.t);
  function render(t){
    if(t<last || last<0){drawn=0;ink.fillStyle="#070e1a";ink.fillRect(0,0,width,height);}
    last=t;
    while(drawn<marks.length && marks[drawn].t<=t){
      const m=marks[drawn++];ink.fillStyle=m.color;ink.fillRect(m.x,m.y,m.w,m.h);
    }
    ctx.drawImage(paper,0,0);
    for(const star of lights){
      if(t<star.start+.5)continue;
      const pulse=.12+.10*Math.sin(t*2.3+star.x);
      ctx.fillStyle='rgba(255,238,153,'+pulse+')';
      ctx.fillRect(star.x-(star.moon?star.r*.42:2),star.y,4,3);
    }
    for(let i=0;i<streams.length;i++){
      const p=streams[i];
      const flash=Math.sin(t*3.4-i*.22);
      if(t>p.t && flash>.76){
        ctx.fillStyle='rgba(206,223,230,'+(flash-.76)*2+')';ctx.fillRect(p.x,p.y,3,1);
      }
    }
    return drawn;
  }
  return render;
}
