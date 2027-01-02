// Standalone checks for the custom builders. Use --all for all 1,800 sides.
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {runInThisContext} from 'node:vm';
import assert from 'node:assert/strict';
for(const name of ['catches','parts-builder','storage-builder']){
  runInThisContext(readFileSync(new URL('../'+name+'.js',import.meta.url),'utf8'));
}
if(!runInThisContext("typeof DDD !== 'undefined'")){
  for(const name of ['thread','spacer'])runInThisContext(readFileSync(new URL('../'+name+'.js',import.meta.url),'utf8'));
}
const {DDDParts,DDD,DDDStorage}=runInThisContext('({DDDParts,DDD,DDDStorage})');
createRequire(import.meta.url)('../assets/manifold.js');
const kernel=await globalThis.dddKernel;
const {Manifold:M,Mesh}=kernel;
const side={kind:'side',hand:'left',style:'l',height:2,reach:2,tip:'flat',inverted:false};
const hook={kind:'hook',diameter:30,depth:35,lip:false,width:0,reach:0};
const rack={kind:'drivers',small:6,large:10,keepout:5,count:10,rows:0,width:0,reach:0};
let count=0;
const make=c=>DDDParts.make(kernel,c);
function check(c){
  const d=make(c), v=d.vertices;
  const data=new DataView(DDD.stl(v));
  assert.equal(data.getUint32(80,true)*50+84,data.byteLength);
  const edges=new Map(), points=new Map();
  for(let i=0;i<v.length;i+=9){
    const face=[];
    for(let k=0;k<9;k+=3){
      const key=v.subarray(i+k,i+k+3).join(',');
      if(!points.has(key))points.set(key,points.size);
      face.push(points.get(key));
    }
    for(let k=0;k<3;k++){
      const a=face[k],b=face[(k+1)%3];
      assert.notEqual(a,b);
      const edge=Math.min(a,b)*1e6+Math.max(a,b);
      const dir=a<b?1:-1;
      if(edges.has(edge))assert.equal(edges.get(edge),-dir,d.name);
      edges.set(edge,edges.has(edge)?0:dir);
    }
  }
  for(const balance of edges.values())assert.equal(balance,0,d.name);
  if(d.hand){
    // Read the actual binary STL on the wall side of the upright. Right
    // sidepieces are mirrored in X. All tabs are flat on the print bed.
    let min=Infinity,max=-Infinity;
    for(let t=84;t<data.byteLength;t+=50)for(let p=t+12;p<t+48;p+=12){
      const x=data.getFloat32(p,true);
      if((d.hand==='right'?d.extent[0]-x:x)<9.999){
        const z=data.getFloat32(p+8,true);
        min=Math.min(z,min);max=Math.max(z,max);
      }
    }
    assert.equal(min,0);
    assert.ok(Math.abs(max-(c.tabThickness??2.2))<.00001,d.name);
  }
  if(d.holes){
    assert.equal(points.size-edges.size+v.length/9,2-2*d.holes.length);
    for(const p of d.holes){
      assert.ok(Math.min(p.x-3.9,d.length-3.9-p.x,p.y,d.rise-p.y)>=p.d/2+c.keepout-.0002);
      for(const q of d.holes)if(p!==q)
        assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>=(p.d+q.d)/2+2*c.keepout-.0002);
    }
  }
  count++;
  return d;
}
const all=process.argv.includes('--all');
for(const hand of ['left','right','center'])for(const style of ['flat','l','square','angle']){
  const min=['flat','l'].includes(style)?1:2;
  const heights=all?Array.from({length:9-min},(_,i)=>i+min):[min,3,8];
  for(const height of heights)for(let reach=1;reach<=(style==='flat'?1:8);reach++){
    if(!all&&style!=='flat'&&reach!==(height===min?2:height))continue;
    for(const tip of style==='flat'?['flat']:['hook','flat']){
      for(const inverted of ['angle','l'].includes(style)?[true,false]:[false]){
        const d=check({...side,hand,style,height,reach,tip,inverted});
        assert.equal(d.catches,Math.ceil(height/2));
        assert.equal(d.extent[2],hand==='center'?27.6:13.7);
        if(style==='flat')assert.equal(d.sockets,height*(hand==='center'?2:1));
      }
    }
  }
}
assert.deepEqual(check(hook).extent,[56.2,50.6,6.15]);
check({...hook,diameter:38.1,depth:62.7,lip:true});
check({...hook,diameter:10,depth:5});
check({...hook,diameter:150,depth:196,lip:true});
// Exercise all eleven thickness settings on all three hands with upper
// and lower blades. The nominal socket spacing and overall bounds stay put.
for(const hand of ['left','center','right']){
  for(const [style,height] of [['flat',1],['angle',3],['l',4],['square',5]]){
    const shape={...side,style,height,hand},ref=make(shape);
    for(let i=15;i<=25;i++){
      const d=check({...shape,tabThickness:i/10});
      assert.deepEqual(d.extent,ref.extent);
      assert.equal(d.sockets,ref.sockets);
      if(i===22)assert.deepEqual(d.vertices,ref.vertices);
      else assert.ok(d.name.includes((i/10).toFixed(1)+'mm wall tabs'));
    }
  }
}
for(const value of [1.4,2.6,2.21,NaN])assert.throws(()=>make({...side,tabThickness:value}));
// Verify every opening in the binary STL at the bed, the start of the
// top chamfer, and the top surface. The shaft diameter stays unchanged.
function checkRack(c,amount){
  const d=check(c), data=new DataView(DDD.stl(d.vertices));
  assert.equal(d.chamfer,amount);
  const vertices=new Map();
  for(let t=84;t<data.byteLength;t+=50)for(let p=t+12;p<t+48;p+=12){
    const v=[0,4,8].map(offset=>data.getFloat32(p+offset,true));
    vertices.set(v.join(','),v);
  }
  for(const h of d.holes){
    const r=h.d/2, levels=amount?[0,6.15-amount,6.15]:[0,6.15];
    const counts=levels.map(()=>0);
    for(const [x,y,z] of vertices.values()){
      const radius=Math.hypot(x-h.x,y-h.y);
      if(radius>r+amount+.001)continue;
      const level=levels.findIndex(t=>Math.abs(z-t)<.0002);
      assert.ok(level>=0,d.name);
      assert.ok(Math.abs(radius-r-(level===levels.length-1?amount:0))<.0002,d.name);
      counts[level]++;
    }
    assert.ok(counts.every(n=>n>=96),d.name);
  }
  return d;
}
const standardRack=checkRack(rack,1.5);
assert.deepEqual(standardRack.extent,[107,50.6,6.15]);
for(const chamfer of [0,.1,2.3,4.9]){
  const d=checkRack({...rack,chamfer},chamfer);
  assert.deepEqual(d.holes,standardRack.holes);
  assert.deepEqual(d.extent,standardRack.extent);
}
checkRack({...rack,small:2,large:2,count:1,keepout:7,chamfer:6},6);
for(const chamfer of [-.1,.25,5,6.1,NaN])assert.throws(()=>make({...rack,chamfer}));
for(const n of [1,2,7,10,13,19,23,60])assert.equal(check({...rack,count:n}).holes.length,n);
check({...rack,count:7,rows:3,small:8,large:8,keepout:9.7});
for(const c of [{...hook,depth:13},{...hook,width:1},{...rack,small:11},{...rack,count:0},
                {...rack,keepout:1},{...rack,reach:1,width:2},{...side,height:1.5},{...side,reach:0}]){
  assert.throws(()=>make(c));
}

// Assemble the actual triangles in a left sidepiece's print coordinates.
// Check that tabs engage, with no plastic overlap, on both sides and the back.
const managed=[];
function solid(v,project){
  const xyz=[],idx=[],seen=new Map();
  for(let i=0;i<v.length;i+=3){
    const p=project(v[i],v[i+1],v[i+2]),key=p.join(',');
    if(!seen.has(key)){seen.set(key,xyz.length/3);xyz.push(...p);}
    idx.push(seen.get(key));
  }
  const s=new M(new Mesh({numProp:3,vertProperties:Float32Array.from(xyz),triVerts:Uint32Array.from(idx)}));
  managed.push(s);
  assert.equal(s.status(),'NoError');
  assert.ok(s.volume()>0);
  return s;
}
function overlap(a,b){
  const hit=M.intersection(a,b),vol=hit.volume();
  hit.delete();
  return vol;
}
function fit(c,style,inverted){
  try{
    const {width,reach,vertices}=make(c);
    const gap=width*25.4-2.2, end=16.35+reach*25.4;
    const shape={...side,style,inverted,reach};
    const left=solid(make(shape).vertices,(x,y,z)=>[x,y,z]);
    const right=solid(make({...shape,hand:'right'}).vertices,(x,y,z)=>[end-x,y,-gap-z]);
    const plate=solid(vertices,(x,y,z)=>[end-.1-y,(inverted?2.45:44.35)+z,3.8-x]);
    const back=solid(DDD.mesh({width,height:2,locking:false,panel:'vertical'}),(x,y,z)=>[16.25-z,50.6-y,3.8-x]);
    for(const a of [plate,back]){
      for(const b of [left,right])assert.ok(overlap(a,b)<.001);
      const shifted=a.translate([0,.6,0]);
      for(const b of [left,right])assert.ok(overlap(shifted,b)>1,'Tab should hit a socket wall');
      shifted.delete();
    }
    assert.ok(overlap(plate,back)<.001);
  }finally{for(const s of managed.splice(0))s.delete();}
}
fit(hook,'l',false);
fit(rack,'angle',false);
fit({...hook,depth:52,diameter:40,lip:true},'l',true);
fit({...rack,rows:1,count:5},'square',false);
// Use the exact projected triangles and translations from the row example.
for(const thickness of [1.5,2.2,2.5])try{
  const {parts,scenes,prints}=DDDParts.row(kernel,thickness);
  for(const key of ['left','center','right'])assert.equal(prints[key].tabThickness,thickness);
  assert.deepEqual(Object.keys(prints),['left','center','right','rack','back']);
  const solids=scenes.row.map(([key,,[a,b,c]])=>
    solid(parts[key],(x,y,z)=>[x+a,y+b,z+c]));
  assert.equal(solids.length,7);
  for(const [i,a] of solids.entries()){
    for(const b of solids.slice(i+1))assert.ok(overlap(a,b)<.001,'Connected row interference');
  }
  const [left,center,right,first,back1,second,back2]=solids;
  for(const [end,plate,back] of [[left,first,back1],[right,second,back2]]){
    for(const piece of [plate,back]){
      const shifted=piece.translate([0,.6,0]);
      managed.push(shifted);
      for(const side of [end,center])assert.ok(overlap(shifted,side)>1,'Row tab missed its socket');
    }
  }
}finally{for(const s of managed.splice(0))s.delete();}
// Check the actual triangles used for the storage previews, including odd
// numbers of flat sockets. Shifting a tab out of its clearance should hit plastic.
const grid={kind:'gridfinity',panel:'vertical',wide:3,deep:2,holes:true,locking:true};
const tile={kind:'honeycomb',panel:'vertical',height:4,span:4};
function storageFit(c,extent,openings,volume){
  try{
    const kit=DDDStorage.kit(kernel,c);
    const {piece,left,right,center}=kit.prints;
    assert.deepEqual(piece.extent,extent);
    assert.equal(piece.centers.length,openings);
    assert.equal(kit.count,piece.shelf?(c.locking?6:4):3);
    assert.equal(kit.notes.includes('2 x 8mm Lock Pin.stl'),kit.count===6);
    assert.ok(!kit.notes.includes(center.name));
    const height=c.height??2;
    for(const part of [left,center,right]){
      assert.equal(part.tabThickness,c.tabThickness??2.2);
      assert.equal(part.height,height);
      assert.equal(part.catches,Math.ceil(height/2));
      assert.equal(part.reach,piece.shelf?piece.rows:0);
    }
    for(const part of Object.values(kit.prints))assert.ok(DDD.stl(part.vertices).byteLength>84);
    const {parts,scenes}=DDDStorage.assembly(kit,c.panel==='horizontal',null);
    assert.equal(scenes.storage.length,kit.count);
    const [a,b,plate,...back]=['left','right','piece',...(piece.shelf?['back']:[])].map(key=>
      solid(parts[key],(x,y,z)=>[x,y,z]));
    assert.equal(plate.genus(),piece.shelf?(piece.screws?4*openings:0):openings);
    if(volume)assert.ok(Math.abs(plate.volume()-volume)<1,piece.name);
    for(const p of [plate,...back]){
      const shifted=p.translate(piece.shelf?[0,.6,0]:[0,0,.6]);
      managed.push(shifted);
      for(const end of [a,b]){
        assert.ok(overlap(p,end)<.001,piece.name+' interferes with a sidepiece');
        assert.ok(overlap(shifted,end)>1,piece.name+' missed a socket');
      }
    }
    if(piece.shelf){
      const horizontal=c.panel==='horizontal';
      const top=height*25.4-.2;
      assert.ok(overlap(plate,back[0])<.001);
      assert.ok(Math.abs(plate.boundingBox().min[1]-(top-6.25))<.001);
      assert.ok(Math.abs(back[0].boundingBox().max[1]-top)<.001);
      assert.equal(back[0].genus(),c.locking?piece.span*(height-Number(horizontal)):0);
      const pins=scenes.storage.filter(([key])=>key==='8mm Lock Pin.stl');
      assert.equal(pins.length,c.locking?2:0);
      for(const [,,position] of pins)assert.equal(position[1],horizontal?25.3:12.6);
    }
    return plate.volume();
  }finally{for(const s of managed.splice(0))s.delete();}
}
storageFit(grid,[157.8,101.4,10.8],6,119391.87);
// Derive the expected cut volume independently. Each cell has four 96-sided
// features. In a combined hole the two cutters share 2.4 mm of the bore.
const cell={...grid,wide:1,deep:1}, cellExtent=[56.2,50.6,10.8];
const solidFloor=storageFit({...cell,holes:false},cellExtent,1);
const area=48*Math.sin(Math.PI/48);
const pocket=area*3.25**2*2.4;
const screw=area*(1.75**2*(6.05-2.5)+2.5/3*(4.25**2+4.25*1.75+1.75**2));
for(const magnets of [false,true])for(const screws of [false,true]){
  const volume=storageFit({...cell,magnets,screws},cellExtent,1);
  const shared=magnets&&screws?area*1.75**2*2.4:0;
  const cut=4*((magnets?pocket:0)+(screws?screw:0)-shared);
  assert.ok(Math.abs(solidFloor-volume-cut)<.05,'Gridfinity pocket or countersink volume changed');
}
storageFit({...grid,panel:'horizontal',wide:1,deep:1,tabThickness:1.5},[56.2,50.6,10.8],1);
storageFit({...grid,holes:false,locking:false,height:5,reach:6,span:8},[208.6,152.2,10.8],6);
storageFit({...grid,height:4},[157.8,101.4,10.8],6,119391.87);
for(const height of [3,6,7,8]){
  storageFit({...grid,height,wide:1,deep:1,panel:height%2?'horizontal':'vertical'},[56.2,50.6,10.8],1);
}
for(const height of [1,2.5,9,NaN])assert.throws(()=>DDDStorage.kit(kernel,{...grid,height}),/Sidepiece height/);
storageFit(tile,[107,101.4,8],14,40222.9);
storageFit({...tile,height:1,span:2},[56.2,25.2,8],1);
storageFit({...tile,height:5,span:7,tabThickness:2.5},[183.2,126.8,8],36);
for(const [height,span,n] of [[6,6,39],[6,8,50],[8,31,285]]){
  assert.equal(DDDStorage.layout({...tile,panel:'horizontal',height,span}).centers.length,n);
}
for(const c of [{...grid,span:5},{...grid,reach:3},{...grid,wide:9},{...grid,deep:5},
                {...tile,span:15},{...tile,span:1},{...tile,height:0},{...tile,height:1.5}]){
  assert.throws(()=>DDDStorage.layout(c));
}
console.log(count,'custom part meshes, four single bays, a two-bay Center assembly and storage kits at every sidepiece height passed.');
