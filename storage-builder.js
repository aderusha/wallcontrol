'use strict';

// All storage dimensions are millimeters. Z=0 is the print bed.
// Cross-sections come from the one-cell Gridfinity frame and the 4×4 HSW tile.
const DDDStorage=(()=>{
  const pitch=25.4, grid=42, hexStep=23.6, hexPitch=hexStep*Math.sqrt(3)/2;
  const round=n=>Math.round(n*10000)/10000;
  const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const slots=n=>Math.ceil((n-1e-7)/pitch);
  function integer(value,min,max,label){
    if(!Number.isInteger(value)||value<min||value>max)
      throw new Error(`${label} must be a whole number from ${min} to ${max}.`);
    return value;
  }

  function layout(c){
    const shelf=c.kind==='gridfinity';
    if(!shelf && c.kind!=='honeycomb')throw new Error('Choose a storage system.');
    if(!['vertical','horizontal'].includes(c.panel))throw new Error('Select a panel pattern.');
    const max=c.panel==='horizontal'?31:14;
    let span,rows;
    if(shelf){
      integer(c.wide,1,max===31?18:8,'Cells wide');
      integer(c.deep,1,4,'Cells deep');
      // 41.5 mm across the outer lip. Keep 42 mm center spacing, including
      // the close-fitting six-wide frame with ten slot intervals.
      const minSpan=slots(grid*c.wide-.5+2.4), minReach=slots(grid*c.deep+.2);
      span=integer(c.span??0,0,max,'Span')||minSpan;
      rows=integer(c.reach??0,0,8,'Reach')||minReach;
      if(span<minSpan||rows<minReach)
        throw new Error(`Use at least ${minSpan} intervals of span and ${minReach} of reach for these cells, or choose Auto.`);
    }else{
      span=integer(c.span,2,max,'Span');
      rows=integer(c.height,1,8,'Height');
    }
    const body=round(pitch*span-2.4),length=round(body+7.8),rise=round(pitch*rows-.2);
    const centers=[];
    if(shelf){
      for(let j=0;j<c.deep;j++)for(let i=0;i<c.wide;i++){
        centers.push([length/2+grid*(i-(c.wide-1)/2),rise/2+grid*(j-(c.deep-1)/2)]);
      }
    }else{
      // Whole hexagons only. Reserve half the 1.6 mm rear web at the edge.
      const high=Math.floor(rise/hexStep);
      let across=1+Math.floor((body-44/Math.sqrt(3)-1.6)/hexPitch);
      if(high===1 && across%2===0)across--;
      for(let i=0;i<across;i++){
        const count=high-i%2;
        for(let j=0;j<count;j++)centers.push([
          length/2+hexPitch*(i-(across-1)/2),rise/2+hexStep*(j-(count-1)/2)
        ]);
      }
    }
    const size=rows+'x'+span, extent=[length,rise,shelf?10.8:8];
    const title=shelf?`${c.wide}×${c.deep} Gridfinity shelf`:`${rows}×${span} Honeycomb tile`;
    // Legacy callers use a single switch for the two concentric features.
    const magnets=c.magnets??(c.holes!==false), screws=c.screws??(c.holes!==false);
    const floor=magnets?(screws?'':'magnet pockets'):(screws?'screw holes':'solid floor');
    const name=shelf?`${size} Gridfinity Frame ${c.deep}x${c.wide}${floor?' '+floor:''}.stl`:
      `${size} Honeycomb Storage Wall.stl`;
    return {shelf,span,rows,centers,title,name,extent,tabs:2*rows,body,...(shelf?{magnets,screws,floor}:{})};
  }

  // The inner walls join corresponding points of counterclockwise sections.
  // Triangulate each flat face once, including all its openings. Adjacent
  // cells do not contain duplicate walls or closed-off internal surfaces.
  function make(kernel,c){
    const d=layout(c),{shelf,rows,centers,extent:[length,rise,t]}=d;
    const out=new Float32Array(9*(rows*140+120+centers.length*(shelf?4700:70)));
    let pos=0;
    const point=v=>{out[pos++]=v[0];out[pos++]=v[1];out[pos++]=v[2]};
    const tri=(a,b,c)=>{point(a);point(b);point(c)};
    const quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)};
    const fan=(loop,center)=>loop.forEach((v,i)=>tri(v,loop[(i+1)%loop.length],center));
    const border=DDD.plateEdges(length,rise,rows,t,quad,fan);
    function face(outer,holes,z,reverse=false){
      const loops=[outer,...holes.map(hole=>hole.slice().reverse())];
      const points=loops.flat().map(([x,y])=>[x,y,z]);
      for(const [a,b,c] of kernel.triangulate(loops)){
        if(reverse)tri(points[c],points[b],points[a]);
        else tri(points[a],points[b],points[c]);
      }
    }
    function wall(sections){
      let bottom;
      for(const [z,loop] of sections){
        const top=loop.map(([x,y])=>[x,y,z]);
        if(bottom)for(let i=0;i<top.length;i++){
          const j=(i+1)%top.length;
          quad(bottom[i],top[i],top[j],bottom[j]);
        }
        bottom=top;
      }
    }
    const xy=(x,y)=>[Math.fround(round(x)),Math.fround(round(y))];
    const bottom=[],top=[];
    for(const [x,y] of centers){
      if(shelf){
        const corners=(a,r)=>[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([sx,sy],j)=>
          range(25,i=>{
            const u=(24*j+i)*Math.PI/48;
            return xy(x+sx*a+r*Math.cos(u),y+sy*a+r*Math.sin(u));
          }));
        const floor=corners(17,1.15), seat=corners(17,1.85), lip=corners(17.25,3.5);
        wall([[6.05,floor],[6.85,seat],[8.65,seat],[t,lip]]);
        top.push(lip);
        const holes=[];
        if(d.magnets||d.screws)for(const dx of [-13,13])for(const dy of [-13,13]){
          const circle=r=>range(96,i=>xy(x+dx+r*Math.cos(i*Math.PI/48),y+dy+r*Math.sin(i*Math.PI/48)));
          const sections=[];
          if(d.screws){
            const screw=circle(1.75), sink=circle(4.25);
            sections.push([0,sink],[2.5,screw],[d.magnets?3.65:6.05,screw]);
            bottom.push(sink);
          }
          if(d.magnets){
            const pocket=circle(3.25);
            if(!d.screws)face(pocket,[],3.65);
            sections.push([3.65,pocket],[6.05,pocket]);
          }
          wall(sections);
          holes.push(sections.at(-1)[1]);
        }
        face(floor,holes,6.05);
      }else{
        const hex=flat=>range(6,i=>xy(x+flat/Math.sqrt(3)*Math.cos(i*Math.PI/3),
                                      y+flat/Math.sqrt(3)*Math.sin(i*Math.PI/3)));
        const rear=hex(22),socket=hex(20),entry=hex(20.8);
        wall([[0,rear],[2,rear],[2.9,socket],[7.5,socket],[t,entry]]);
        bottom.push(rear);
        top.push(entry);
      }
    }
    face(border,bottom,0,true);
    face(border,top,t);
    if(pos>out.length)throw new Error('Storage mesh exceeded its buffer.');
    return {...d,vertices:out.subarray(0,pos)};
  }

  function kit(kernel,c,piece=make(kernel,c)){
    const {shelf,span,rows}=piece;
    const height=shelf?integer(c.height??2,2,8,'Sidepiece height'):rows;
    const shape={kind:'side',height,style:shelf?'angle':'flat',reach:shelf?rows:0,
      tip:'flat',inverted:false,tabThickness:c.tabThickness};
    const prints={piece};
    for(const hand of ['left','right','center'])prints[hand]=DDDParts.make(kernel,{...shape,hand});
    const locking=shelf && c.locking;
    if(shelf){
      const back={height,width:span,locking,panel:c.panel,rear:true};
      const {name,rise}=DDD.dimensions(back);
      prints.back={name,rise,vertices:DDD.mesh(back)};
    }
    const count=shelf?(locking?6:4):3;
    const steps=shelf?[
      `Stand the ${height}×${span} rear centerpiece between the sidepieces. Keep the arms at the top.`,
      'Face the stepped bin seats up. Fit the frame tabs into the arms, then press the sidepieces into place.'
    ]:[
      'Face the print-bed side of the tile toward the steel panel.',
      'Press the flat sidepieces onto the tabs at both ends.'
    ];
    steps.push(`Insert the hooks ${span} slot intervals apart and lower the assembly into place.`);
    if(locking)steps.push('Below the frame, turn one lock pin into each outer hole of the lowest row with a 1/4-inch square drive. Stop when the tips engage the panel.');
    steps.push(shelf?'Check the shelf is seated before setting bins in the recesses.':
      'Check the tile is seated before fitting your Honeycomb Storage Wall inserts.');
    const lines=[piece.title,'Derusha Digital Designs · DDD Wall Control',`Panel pattern · ${c.panel}`,
      ...(shelf?[`Magnet pockets · ${piece.magnets?'yes':'no'}`,`Countersunk screw holes · ${piece.screws?'yes':'no'}`]:[]),
      'Print in millimeters at 100% in the supplied orientation.','','Print list',
      ...Object.entries(prints).filter(([k])=>k!=='center').map(([,p])=>'1 x '+p.name)];
    if(locking)lines.push('2 x 8mm Lock Pin.stl');
    lines.push('','Assembly',...steps.map((s,i)=>(i+1)+'. '+s));
    return {prints,locking,count,steps,notes:lines.join('\r\n')+'\r\n'};
  }

  function assembly({prints,locking},horizontal,pin){
    const {piece,left,right,back}=prints;
    const {span,shelf,extent:[length,rise]}=piece;
    // An odd-height sidepiece has a lower catch 3.1 mm below the upright.
    const halfGap=(span*pitch-2.2)/2, drop=3.1*(left.height%2);
    function orient({vertices:v},map){
      const xyz=new Float32Array(v.length);
      for(let i=0;i<v.length;i+=3)xyz.set(map(v[i],v[i+1],v[i+2]),i);
      return xyz;
    }
    // Mount the frame in the top arm sockets. The pins stay in the bottom row.
    const parts={
      left:orient(left,(x,y,z)=>[-halfGap-z,y-drop,x-10]),
      right:orient(right,(x,y,z)=>[halfGap+z,y-drop,right.extent[0]-x-10]),
      piece:orient(piece,shelf?(x,y,z)=>[x-length/2,back.rise-6.25+z,6.45+rise-y]:
                              (x,y,z)=>[x-length/2,y,z+2.45])
    };
    const spread=Math.min(40,16+span*3);
    const actors=[
      ['left','blue',[0,0,0],[-spread,0,0]],
      ['right','blue',[0,0,0],[spread,0,0]],
      ['piece','white',[0,0,0],shelf?[0,44,9]:[0,0,0]]
    ];
    if(back){
      parts.back=orient(back,(x,y,z)=>[x-length/2,back.rise-y,6.25-z]);
      actors.push(['back','white',[0,0,0],[0,0,0]]);
    }
    if(locking){
      const name='8mm Lock Pin.stl';
      parts[name]=pin;
      for(const end of [-1,1])actors.push([name,'blue',
        [end*(span-1)*pitch/2-.1,horizontal?25.3:12.6,1.435],[0,0,36]]);
    }
    return {parts,angles:shelf?[-26,29]:[-22,14],scenes:{storage:actors}};
  }
  return {layout,make,kit,assembly};
})();
