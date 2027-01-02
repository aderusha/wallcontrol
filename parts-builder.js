'use strict';
// Print coordinates are in mm. The sidepiece sockets open toward the bed.
// On horizontal centerpieces Y starts at the front, Z is up in use.
const DDDParts=(()=>{
  const P=25.4;
  const plateThickness=6.15;
  const driverChamfer={standard:1.5,max:6};
  const wallTab={min:1.5,standard:2.2,max:2.5};
  const round=n=>Math.round(n*10000)/10000;
  const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const arc=(x,y,r,start,end,n)=>range(n+1,i=>{
    const a=(start+(end-start)*i/n)*Math.PI/180;
    return [round(x+r*Math.cos(a)),round(y+r*Math.sin(a))];
  });
  function check(ok,message){if(!ok) throw new Error(message);}
  function number(value,min,max,label,integer=false){
    check(Number.isFinite(value)&&value>=min&&value<=max&&(!integer||Number.isInteger(value)),
      label+' must be '+(integer?'a whole number ':'')+'between '+min+' and '+max+'.');
    if(!integer) check(Math.abs(Math.round(value*10)-value*10)<1e-7,label+' accepts tenths of a millimeter.');
    return value;
  }
  const units=(n,deduction)=>Math.ceil((n+deduction-1e-7)/P);
  function layout(c){
    const maximum=c.panel==='horizontal'?31:14;
    const chamfer=c.kind==='drivers'?(c.chamfer??driverChamfer.standard):0;
    let layouts=[];
    if(c.kind==='hook'){
      number(c.diameter,4,150,'Opening diameter');
      number(c.depth,2,196,'Cutout depth');
      check(c.depth>=c.diameter/2,'Depth includes the round end. Use at least '+round(c.diameter/2)+' mm.');
      layouts=[{minX:c.diameter+10,minY:c.depth+plateThickness,rows:[]}];
    }else{
      check(c.kind==='drivers','Select a centerpiece.');
      number(c.count,1,60,'Driver count',true);
      number(c.large,2,60,'Largest hole');
      number(c.small,2,60,'Smallest hole');
      check(c.small<=c.large,'The smallest hole cannot exceed the largest.');
      number(c.keepout,2,45,'Clearance around each hole');
      number(chamfer,0,driverChamfer.max,'Top chamfer');
      // Keepout is measured from the shaft. Toggling the lead-in must never
      // move a hole or change which sidepieces fit the rack.
      check(chamfer<c.keepout,'Use a chamfer smaller than the keepout so the top edges stay separate.');
      number(c.rows,0,Math.min(8,c.count),'Rows',true);
      const sizes=range(c.count,i=>round(c.large-(c.large-c.small)*i/Math.max(1,c.count-1)));
      for(let n=1;n<=Math.min(8,c.count);n++){
        if(c.rows && n!==c.rows) continue;
        // Place large handles at the back. Split each sorted series into balanced rows.
        const rows=range(n,i=>{
          const diameters=sizes.slice(Math.floor(i*c.count/n),Math.floor((i+1)*c.count/n));
          return {diameters,depth:diameters[0]+2*c.keepout,
            span:diameters.reduce((a,d)=>a+d+2*c.keepout,0)};
        });
        layouts.push({rows,minX:Math.max(...rows.map(r=>r.span)),minY:rows.reduce((a,r)=>a+r.depth,0)});
      }
    }
    const valid=[];
    number(c.width,0,maximum,'Span',true);
    number(c.reach,0,8,'Reach',true);
    for(const opt of layouts){
      const w=units(opt.minX,2.4), r=units(opt.minY,.2);
      if((c.width&&w>c.width)||(c.reach&&r>c.reach)||w>maximum||r>8) continue;
      const width=c.width||w, reach=c.reach||r;
      const score=width*reach+.32*Math.abs(width-2*reach)+.12*reach+.02*opt.rows.length;
      valid.push({...opt,width,reach,score});
    }
    check(valid.length,'This layout needs more space. Try automatic sizing, fewer rows or holes, or smaller dimensions.');
    const {rows,width,reach}=valid.sort((a,b)=>a.score-b.score)[0];
    const body=round(width*P-2.4), rise=round(reach*P-.2), length=round(body+7.8);
    const holes=[];
    let y=rise;
    const gap=(rise-rows.reduce((a,r)=>a+r.depth,0))/(rows.length||1);
    for(const row of rows){
      const extra=(body-row.span)/row.diameters.length;
      let x=3.9;
      for(const d of row.diameters){
        const cell=d+2*c.keepout+extra;
        holes.push({x:round(x+cell/2),y:round(y-(row.depth+gap)/2),d});
        x+=cell;
      }
      y-=row.depth+gap;
    }
    const size=reach+'x'+width;
    const title=c.kind==='hook'?size+' U-hook':size+' screwdriver rack';
    const details=c.kind==='hook'?c.diameter+'mm depth '+c.depth+'mm'+(c.lip?' catch':''):
      c.count+' drivers '+c.large+'-'+c.small+'mm clear '+c.keepout+'mm '+rows.length+' rows'+
      (chamfer?' '+chamfer+'mm top chamfer':'');
    return {size,body,rise,length,width,reach,holes,rows,chamfer,title,name:title+' '+details+'.stl'};
  }

  // The offline slicer bundle instances the repeated countersinks separately.
  // A caller collecting those cutters gets the unperforated web in return.
  function make(kernel,c,webCutters=null){
    const M=kernel.Manifold, objects=[];
    const own=obj=>{objects.push(obj);return obj;};
    const move=(s,x,y,z)=>own(s.translate([x,y,z]));
    const box=(x,y,z,w,h,d)=>move(own(M.cube([w,h,d])),x,y,z);
    const prism=(points,h)=>own(M.extrude(points,h));
    function driverHole({x,y,d},chamfer){
      const r=d/2, t=plateThickness;
      if(!chamfer) return move(own(M.cylinder(t+2,r,r,96)),x,y,-1);
      // A single revolved cutter keeps the bottom and straight bore at d.
      // Extend the 45° slope above the top face to avoid a coincident cap.
      const section=[[0,-1],[r,-1],[r,t-chamfer],[r+chamfer+1,t+1],[0,t+1]];
      return move(own(M.revolve(section,96)),x,y,0);
    }
    const positive=[],negative=[];
    const add=(...parts)=>positive.push(...parts);
    const cut=(...parts)=>negative.push(...parts);
    function countersunkHole(x,y,r,t){
      if(webCutters){
        webCutters.push({x,y,r,t});
        return;
      }
      // Half-millimeter bevels at both faces of the web.
      const section=[[0,-1],[r+1,-1],[r-.5,.5],[r-.5,t-.5],[r+1,t+1],[0,t+1]];
      cut(move(own(M.revolve(section,96)),x,y,0));
    }
    function centerpiece(){
      const d=layout(c), {rise,body,reach,length,holes}=d;
      add(box(3.9,0,0,body,rise,plateThickness));
      for(let i=0;i<reach;i++){
        const y=12.6+i*P;
        for(const sign of [-1,1]){
          const pts=[];
          // Same 0.5 mm lead-in around the tip as on the blank spacer.
          for(const [distance,b] of [[-.25,0],[3.4,0],[3.9,.5]]){
            const x=length/2+sign*(body/2+distance);
            for(const v of [-1,1]) for(const z of [b,3.8-b]) pts.push([round(x),round(y+v*(4.9-b)),z]);
          }
          add(own(M.hull(pts)));
        }
      }
      if(c.kind==='hook'){
        const r=c.diameter/2, cx=length/2, cy=c.depth-r;
        if(c.lip){
          cut(prism([[cx-r,-1],[cx+r,-1],...arc(cx,cy,r,0,180,64)],8));
          for(const x of [3.9,cx+r]) add(box(x,0,6,(body-c.diameter)/2,3.2,3.35));
        }else{
          // The stock 30 mm U has a 2 mm round-over along its top inside edge.
          // Keep the requested bore and depth at the narrowest section.
          const rim=arc(r+2,4.15,2,180,90,6);
          const radial=[[0,-1],[r,-1],...rim,[r+2,7],[0,7]];
          cut(move(own(M.revolve(radial,96)),cx,cy,0));
          const throat=[[-r,-1],[r,-1],...rim,[r+2,7],[-r-2,7],
            ...rim.map(([x,z])=>[-x,z]).reverse()];
          cut(move(own(prism(throat,cy+1).rotate([90,0,0])),cx,cy,0));
          if(cy>=2){
            const mouth=[[cx-r-2,-1],[cx+r+2,-1],...arc(cx+r+2,2,2,-90,-180,6),
              ...arc(cx-r-2,2,2,0,-90,6)];
            cut(prism(mouth,7));
          }
        }
      }
      for(const h of holes) cut(driverHole(h,d.chamfer));
      return {...d,tabs:reach*2};
    }
    function side(){
      const {style,hand,height,tabThickness=wallTab.standard}=c;
      number(tabThickness,wallTab.min,wallTab.max,'Wall tab thickness');
      check(['flat','l','angle','square'].includes(style),'Choose a sidepiece profile.');
      check(['left','right','center'].includes(hand),'Choose a side.');
      number(height,['angle','square'].includes(style)?2:1,8,'Height',true);
      const reach=style==='flat'?0:number(c.reach,1,8,'Arm reach',true);
      const H=round(height*P-.2), end=round(16.35+reach*P);
      const center=hand==='center', thick=center?27.6:6.35;
      const lip=reach>0&&c.tip==='hook', inverted=style!=='flat'&&style!=='square'&&c.inverted;
      const socket=(x,y,w,h)=>{
        cut(box(x-w/2,y-h/2,-1,w,h,5));
        if(center) cut(box(x-w/2,y-h/2,23.6,w,h,5));
      };
      // Rear edge is X=10. The step behind the arm clears the front socket.
      add(box(10,0,0,8.7,H,thick));
      if(!center){
        const rounded=[[0,0],[H,0],...arc(H-2.5,11.2,2.5,0,90,16),...arc(2.5,11.2,2.5,90,180,16)];
        const rail=move(own(prism(rounded,reach?7.35:8.7).rotate([90,0,90])),10,0,0);
        if(reach){
          const step=[[10,0],[17.35,0],...arc(17.35,7.35,1,-90,-180,12),[16.35,14],[10,14]];
          const shoulder=move(own(prism(step,H).rotate([90,0,0])),0,H,0);
          add(own(M.intersection(rail,shoulder)));
        }else add(rail);
      }
      for(let i=0;i<Math.ceil(height/2);i++){
        const remaining=height-i*2;
        const path=bladeProfiles[i===0?(remaining===1?'single':'top'):(remaining===1?'last':'lower')];
        // Only the steel-slot tab changes in print Z. Keep the bed face
        // fixed at zero so the sockets, tab pitch and upright stay put.
        add(prism(path.map(([x,y])=>[x,round(y+H-2*P*i)]),tabThickness));
      }
      for(let i=0;i<height;i++)socket(14.35,12.6+i*P,4,10);
      let sockets=height;
      if(reach){
        const Y=y=>round(inverted?H-y:y);
        const cap=lip&&!inverted?arc(end-3.175,H,3.175,180,0,32):
          style==='l'?arc(end-2.5,H-2.5,2.5,90,0,12):[[end,H]];
        const toe=Math.max(6.2,8.7-7.7*(H-8.7)/(end-18.7));
        const base=style==='l'?[
          ...(lip&&inverted?arc(end-3.175,H-8.7,3.175,0,-180,32):arc(end-2.5,H-6.2,2.5,0,-90,12)),
          ...arc(23.7,H-13.7,5,90,180,20),[18.7,0]
        ]:style==='square'?[[end,0],[18.7,0]]:[[end,H-toe],[18.7,0]];
        const section=[[18.7,H],...cap,...base].map(([x,y])=>[x,Y(y)]);
        if(!inverted) section.reverse();
        add(prism(section,thick));
        // Inverted webs put the ledge on the bottom and the retaining lip on top.
        if(inverted&&lip&&style==='angle'){
          add(prism(arc(end-3.175,7.2,3.175,0,360,48).slice(0,-1),thick));
        }
        const slope=(H-toe)/(end-18.7);
        const clearance=(x,y)=>(y-(x-18.7)*slope)/Math.hypot(1,slope);
        // Measured lightening holes on the original two-row angle brackets.
        const openings=style==='angle' && height===2 && ({
          2:[[29.05,inverted?30.16:31.55,inverted?10.03:10.025]],
          3:[[35.4,inverted?30.16:29.96,10.03]],
          4:[[35.4,28.375,13.2],[67.15,34.725,6.85]],
          5:[[41.75,28.375,13.2],[79.85,34.725,6.85]]
        })[reach];
        if(openings)for(const [x,y,r] of openings)countersunkHole(x,Y(y),r,thick);
        for(let i=0;i<reach;i++){
          const x=29.05+i*P;
          for(let j=0;j<height;j++){
            const y=H-4.35-j*P;
            if(j && (style==='l'||openings||(style==='angle' && clearance(x+5,y-2)<1.8))) break;
            socket(x,Y(y),10,4);
            sockets++;
          }
          if(style==='angle'&&!openings){
            for(let j=0;j<height-1;j++){
              const y=H-17.05-j*P;
              if(clearance(x,y)>9.4) countersunkHole(x,Y(y),6.85,thick);
            }
          }
        }
      }
      const size=height+'x'+reach;
      const title=size+' '+({flat:'flat',l:'L',angle:'angle',square:'square'}[style])+' sidepiece';
      const suffix=tabThickness===wallTab.standard?'':' - '+tabThickness.toFixed(1)+'mm wall tabs';
      return {size,title,reach,height,hand,tabThickness,sockets:sockets*(center?2:1),catches:Math.ceil(height/2),
        name:title+(lip?' hook':'')+(inverted?' inverted':'')+' '+hand+suffix+'.stl'};
    }

    try{
      const info=c.kind==='side'?side():centerpiece();
      const joined=own(M.union(positive));
      let solid=negative.length?own(M.difference([joined,...negative])):joined;
      if(info.hand==='right')solid=own(solid.mirror([1,0,0]));
      solid=own(own(solid.asOriginal()).simplify(.00002));
      check(solid.status()==='NoError' && solid.volume()>0,'Could not form a solid. Adjust the dimensions.');
      const {min,max}=solid.boundingBox();
      info.extent=max.map((v,i)=>round(v-min[i]));
      const {vertProperties,triVerts,numProp}=solid.getMesh();
      const vertices=new Float32Array(triVerts.length*3);
      for(let i=0;i<triVerts.length;i++)for(let k=0;k<3;k++)
        vertices[3*i+k]=round(vertProperties[triVerts[i]*numProp+k]-min[k]);
      return {...info,vertices};
    }finally{
      for(const s of objects.reverse())s.delete();
    }
  }
  // Two four-interval screwdriver bays share the double-sided Center.
  // Keep the print coordinates intact for downloads. In the scene X goes
  // across the panel, Y points up and Z points out toward the user.
  function row(kernel,tabThickness=wallTab.standard){
    const width=4,height=2,reach=2;
    const shape={kind:'side',height,reach,style:'l',tip:'flat',inverted:false,tabThickness};
    const gap=width*P-wallTab.standard, pitch=(width+1)*P;
    const end=16.35+reach*P, top=height*P-.2;
    const prints={
      left:make(kernel,{...shape,hand:'left'}),
      center:make(kernel,{...shape,hand:'center'}),
      right:make(kernel,{...shape,hand:'right'}),
      rack:make(kernel,{kind:'drivers',count:10,small:6,large:10,keepout:5,rows:2,width,reach}),
      back:{vertices:DDD.mesh({height,width,locking:false,panel:'vertical'}),name:'2x4 Plain Rear Centerpiece.stl'}
    };
    const orient=({vertices},project)=>{
      const out=new Float32Array(vertices.length);
      for(let i=0;i<vertices.length;i+=3)out.set(project(vertices[i],vertices[i+1],vertices[i+2]),i);
      return out;
    };
    const faceRight=(x,y,z)=>[-z,y,x];
    const parts={
      left:orient(prints.left,faceRight),center:orient(prints.center,faceRight),
      right:orient(prints.right,(x,y,z)=>[z,y,end-x]),
      rack:orient(prints.rack,(x,y,z)=>[x-3.8,top-6.25+z,end-.1-y]),
      back:orient(prints.back,(x,y,z)=>[x-3.8,top-y,16.25-z])
    };
    const actors=[
      ['left','blue',[0,0,0],[-44,0,0]],
      ['center','blue',[pitch,0,0],[0,0,0]],
      ['right','blue',[pitch+gap,0,0],[44,0,0]]
    ];
    for(const [x,dx] of [[0,-22],[pitch,22]]){
      actors.push(['rack','white',[x,0,0],[dx,46,10]],['back','white',[x,0,0],[dx,-30,-14]]);
    }
    return {prints,parts,angles:[-18,29],scenes:{row:actors}};
  }
  return {make,layout,row,wallTab,driverChamfer};
})();
