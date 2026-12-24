// Standalone checks for the three custom builders. Use --all for all 1,800 sides.
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {runInThisContext} from 'node:vm';
import assert from 'node:assert/strict';
for(const name of ['catches','parts-builder']){
  runInThisContext(readFileSync(new URL('../'+name+'.js',import.meta.url),'utf8'));
}
if(!runInThisContext("typeof DDD !== 'undefined'")){
  for(const name of ['thread','spacer'])runInThisContext(readFileSync(new URL('../'+name+'.js',import.meta.url),'utf8'));
}
const {DDDParts,DDD}=runInThisContext('({DDDParts,DDD})');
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
console.log(count,'custom part meshes, four single bays and a two-bay Center assembly passed.');
