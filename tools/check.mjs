// Run with node tools/check.mjs. Uses the same browser code as index.html.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { runInThisContext } from 'node:vm';
import assert from 'node:assert/strict';
const root = new URL('../', import.meta.url);
for (const name of ['thread','spacer','catalog','builds','builder-ui','assets/guide-models','assembly','viewer','products','systems','library']) {
  runInThisContext(readFileSync(new URL(name+'.js',root),'utf8'),{filename:name+'.js'});
}
const {DDD,catalog,builds,buildList,kitRepairs}=runInThisContext('({DDD,catalog,builds,buildList,kitRepairs})');
const {toolListings,productsByFile,storageSystems,systemParts,description,displayPart}=runInThisContext(
  '({toolListings,productsByFile,storageSystems,systemParts,description,displayPart})');
for(const s of storageSystems){
  const paths=systemParts(s);
  assert.ok(builds.some(b=>b.id===s.id));
  assert.equal(paths.length,s.id==='gridfinity'?22:3);
  for(const file of paths){
    const name=file.split('/').pop();
    const [,height,span]=name.match(/^(\d+)x(\d+)/);
    assert.ok(!description({series:s.series,name,height,span}).includes('undefined'));
  }
}
assert.equal(displayPart('Wera 3-8 Zyklop Ratchet'),'Wera 3/8 Zyklop Ratchet');
assert.equal(displayPart('Nepros neXT NBR390X 3-8in Ratchet'),'Nepros neXT NBR390X 3/8 in Ratchet');
assert.equal(displayPart('Wera Zyklop 8000 C 1-2in Comfort Ratchet'),'Wera Zyklop 8000 C 1/2 in Comfort Ratchet');
assert.equal(displayPart('Mitutoyo QuantuMike 1-2in'),'Mitutoyo QuantuMike 1–2 in');
const {holderConnectors,companions}=runInThisContext('({holderConnectors,companions})');
for (const [name,pins] of holderConnectors) {
  const file='Centerpieces/Tool_hooks/'+name;
  assert.ok(catalog.includes(file),file);
  if(pins) {
    const [pin]=companions({file,name}).parts;
    assert.ok(catalog.includes(pin.file));
    assert.equal(pin.quantity,2*Number(name.split('x')[0]));
  }
}
assert.equal(new Set(toolListings.map(p=>p.asin)).size,toolListings.length);
assert.equal(new Set(toolListings.map(p=>p.href)).size,toolListings.length);
for(const {asin,href,parts} of toolListings){
  assert.match(asin,/^[A-Z0-9]{10}$/);
  assert.match(href,/^https:\/\/link\.amazon\/[a-zA-Z0-9]+$/);
  assert.ok(parts.length && new Set(parts).size===parts.length);
}
for(const file of productsByFile.keys()) assert.ok(catalog.includes(file),file);
console.log(toolListings.length,'SiteStripe links for',productsByFile.size,'parts.');
const {scenes,parts}=runInThisContext('guideModels');
const {modelBounds,perspectiveCamera,partGeometry,partRequests}=runInThisContext('({modelBounds,perspectiveCamera,partGeometry,partRequests})');
const close = (a,b,eps=.0001) => assert.ok(Math.abs(a-b)<eps, [a,b].join(' != '));
function validate(options,expectedVolume) {
  const d=DDD.dimensions(options);
  const vertices=DDD.mesh(options);
  const bytes=DDD.stl(vertices);
  const view=new DataView(bytes);
  const count=view.getUint32(80,true);
  assert.equal(count*50+84,bytes.byteLength);
  const verts=new Map(), edges=new Map();
  const lo=[Infinity,Infinity,Infinity], hi=[-Infinity,-Infinity,-Infinity];
  let volume=0;
  for (let i=84;i<bytes.byteLength;i+=50) {
    const v=Array.from({length:12},(_,j)=>view.getFloat32(i+j*4,true));
    const [nx,ny,nz,x,y,z,bx,by,bz,cx,cy,cz]=v;
    close(nx*nx+ny*ny+nz*nz,1);
    const ax=(by-y)*(cz-z)-(bz-z)*(cy-y);
    const ay=(bz-z)*(cx-x)-(bx-x)*(cz-z);
    const az=(bx-x)*(cy-y)-(by-y)*(cx-x);
    assert.ok(ax*nx+ay*ny+az*nz>0);
    volume+=(x*ax+y*ay+z*az)/6;
    const ids=[];
    for (let j=3; j<12; j+=3) {
      const key=v.slice(j,j+3).join(',');
      if(!verts.has(key)) verts.set(key,verts.size);
      ids.push(verts.get(key));
      for(let k=0;k<3;k++) {
        lo[k]=Math.min(lo[k],v[j+k]);
        hi[k]=Math.max(hi[k],v[j+k]);
      }
    }
    for(let j=0;j<3;j++) {
      const a=ids[j],b=ids[(j+1)%3];
      const key=Math.min(a,b)*1e6+Math.max(a,b);
      const sign=(a<b?1:-1);
      if (edges.has(key)) assert.equal(edges.get(key),-sign,'incorrect winding or shared edge');
      edges.set(key,edges.has(key)?0:sign);
    }
  }
  for(const value of edges.values()) assert.equal(value,0,'open edge');
  assert.equal(verts.size-edges.size+count,2-2*d.holes);
  [d.length,d.rise,6.15].forEach((dim,k)=>{close(lo[k],0);close(hi[k],dim);});
  if (expectedVolume) close(volume,expectedVolume,.02);
  console.log(d.name,count+' faces, '+d.holes+' holes, '+volume.toFixed(3)+' mm³');
  return volume;
}
const spec=(height,width,panel='vertical',locking=true)=>({height,width,panel,locking});
const blank=validate(spec(1,1,'vertical',false));
const first=validate(spec(1,1),2745.513257);
validate(spec(2,3),16915.639827);
validate(spec(2,3,'horizontal'),20224.736740);
validate(spec(4,5,'horizontal',false));
validate(spec(3,14));
validate(spec(5,2,'horizontal'));
assert.deepEqual(DDD.mesh(spec(1,5,'horizontal',false)),DDD.mesh(spec(1,5,'vertical',false)));
for (const bad of [spec(0,1),spec(1,0),spec(1,1,'horizontal'),spec(9,1),spec(2,15),
  spec(2,32,'horizontal'),spec(2,1.5),spec(NaN,1),spec(2,2,'diagonal')]) assert.throws(()=>DDD.mesh(bad));

// Sweep the full size range. Integrate signed volume independently of the
// plate triangulation. The lead-in is a 0.5 mm rectangular frustum.
const tab=3.4*9.8*3.8+.5*(9.8*3.8-(9.8+3.8)*.5+1/3);
const bore=blank-first;
let total=0;
for (const panel of ['vertical','horizontal']) for(const locking of [false,true]) {
  for(let h=(locking && panel==='horizontal'?2:1);h<=8;h++) {
    for(let w=1;w<=(panel==='horizontal'?31:14);w++){
      const options=spec(h,w,panel,locking);
      const holes=locking?w*(h-Number(panel==='horizontal')):0;
      const expected=(25.4*w-2.4)*(25.4*h-.2)*6.15+2*tab*h-holes*bore;
      const v=DDD.mesh(options);
      let volume=0;
      for (let i=0;i<v.length;i+=9) {
        const ax=v[i+3]-v[i],ay=v[i+4]-v[i+1],az=v[i+5]-v[i+2];
        const bx=v[i+6]-v[i],by=v[i+7]-v[i+1],bz=v[i+8]-v[i+2];
        const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;
        if (!(x*x+y*y+z*z>0)) throw Error('Degenerate face '+[h,w,panel]);
        volume+=(v[i]*x+v[i+1]*y+v[i+2]*z)/6;
      }
      close(volume,expected,Math.max(.005,expected*.000002));
      total++;
    }
  }
}
assert.equal(new Set(builds.map(b=>b.id)).size,builds.length);
const kits = builds.flatMap(b=>b.lock ? [b.id,b.id+'-h'] : [b.id]);
assert.deepEqual(Object.keys(scenes).sort(),[...kits,'hero','hero-h'].sort());
assert.deepEqual(readdirSync(new URL('kits/',root)).filter(n=>n.endsWith('.zip')).sort(),kits.map(id=>id+'.zip').sort());
for(const file of Object.keys(kitRepairs)){
  assert.ok(existsSync(new URL('kits/printable/'+encodeURIComponent(file.split('/').at(-1)),root)),file);
  assert.ok(builds.some(b=>[false,true].some(h=>buildList(b,h).some(p=>p.file===file && p.repair))),file);
}
for (const build of builds) {
  assert.ok(build.title && build.category && build.description && build.steps.length>=3,build.id);
  if (!build.lock) assert.deepEqual(buildList(build,false),buildList(build,true));
}
for (const build of builds) for(const hor of [false,true]) {
  const id=build.id+(hor&&build.lock?'-h':'');
  for(const path of ['assets/'+id+'.webp','assets/'+id+'-parts.webp','kits/'+id+'.zip'])
    assert.ok(existsSync(new URL(path,root)),path);
  const bill=[];
  for(const {file,quantity} of buildList(build,hor)){
    assert.ok(catalog.includes(file),file);
    assert.ok(quantity>0 && Number.isInteger(quantity));
    for(let n=0;n<quantity;n++) bill.push(file.split('/').at(-1));
  }
  assert.deepEqual(scenes[id].map(actor=>actor[0]).sort(),bill.sort(),id);
  if(build.id==='pliers'){
    assert.equal(build.mount,'reversed');
    for(const hand of ['Left','Right'])assert.ok(bill.includes('2x4 Angle Bracket Inverted Flat '+hand+'.stl'));
    assert.ok(bill.includes('2x4 Spacer blank.stl'));
  }
  if(build.id==='ratchet')assert.equal(build.mount,'underside');
  if(build.id==='double'){
    const hero=hor?'hero-h':'hero';
    assert.deepEqual(scenes[hero].slice(1).map(actor=>actor[0]).sort(),bill,hero);
  }
}
// A Center replaces the two inner ends when joining bays. It stays out
// of the single-bay kit count. All stock side families except straps have one.
const {sideVariants,centerFile}=runInThisContext('({sideVariants,centerFile})');
const sideFiles=catalog.filter(f=>/^Sidepieces\/.* (Left|Right|Center) *\.stl$/.test(f));
for(const file of sideFiles){
  const {left,center,right}=sideVariants(file);
  assert.ok(left && right,file);
  if(file.includes('/Strap_mounts/'))assert.equal(center,undefined);
  else{
    assert.ok(center && sideFiles.includes(center),file);
    for(const sibling of [left,center,right])assert.equal(centerFile(sibling),center,file);
  }
}
for(const build of builds)for(const hor of [false,true]){
  const list=buildList(build,hor).map(p=>p.file);
  if(!build.sides)continue;
  const center=centerFile(list[0]);
  assert.ok(center && center===centerFile(list[1]) && !list.includes(center),build.id);
}
const decode = runInThisContext('decodeGuide');
const meshes = {};
for (const [name,index] of Object.entries(parts)) {
  const text=readFileSync(new URL('assets/guides/'+index+'.js',root),'utf8').trim();
  assert.ok(text.startsWith('guideGeometry(') && text.endsWith(');'));
  const [id,count,encoded]=JSON.parse('['+text.slice('guideGeometry('.length,-2)+']');
  assert.equal(id,index);
  meshes[name]=await decode(count,encoded);
}
for (const actors of Object.values(scenes)) {
  const scene=actors.map(([file,tone,base,delta,geometry=file])=>{
    const {xyz,faces:triangles}=meshes[geometry];
    assert.ok(xyz.length>0 && xyz.every(Number.isFinite));
    assert.ok(triangles.length>0 && triangles.length%3===0 && triangles.every(i=>i<xyz.length/3));
    assert.ok(['blue','white','panel'].includes(tone));
    if(file==='4x10x8mm Pin.stl')assert.equal(tone,'white');
    if(file==='8mm Lock Pin.stl')assert.equal(tone,'blue');
    assert.ok(base.concat(delta).every(Number.isFinite));
    return {geometry:{xyz,...modelBounds(xyz)},base,delta};
  });
  const frame=perspectiveCamera(scene,[-32,23],true,1.135);
  const start=frame(960,640,0,0,1,0,0);
  for(let i=0;i<=32;i++) {
    const view=frame(960,640,i*Math.PI/16,i/4,1,0,0);
    for(const field of ['pixels','distance','cx','cy','pivot']) assert.equal(view[field],start[field]);
  }
  close(frame(960,640,0,0,2,0,0).pixels,start.pixels*2);
}
// Decode the same preview packets as the browser, including 32-bit draw indices.
const files=new Set(readdirSync(new URL('assets/parts/',root)));
for (let i=0;i<catalog.length;i++){
  assert.ok(files.has(i+'.webp') && files.has(i+'.js'),catalog[i]);
  const src=readFileSync(new URL('assets/parts/'+i+'.js',root),'utf8').trim();
  assert.ok(src.startsWith('partGeometry(') && src.endsWith(');'));
  const packet=JSON.parse('['+src.slice(13,-2)+']');
  assert.equal(packet[0],i);
  if(catalog[i].endsWith('/4x10x8mm Pin.stl'))assert.equal(packet[4],'white');
  const model=await new Promise(resolve=>{
    partRequests.set(i,{resolve});
    partGeometry(...packet);
  });
  partRequests.delete(i);
  const {xyz,faces}=model.parts.model;
  if(catalog[i]==='Centerpieces/Locking_spacer/3x14 Locking Spacer.stl'){
    assert.deepEqual(model.extent,[361,76,6.15]);
    assert.equal(faces.length,DDD.mesh(spec(3,14)).length/3);
  }
  assert.ok(model.extent.every(n=>n>0) && xyz.length>0 && xyz.length%3===0,catalog[i]);
  assert.ok(faces.length && faces.length%3===0 && faces.every(n=>n<xyz.length/3),catalog[i]);
}
console.log(total,'spacer configurations,',builds.length,'guides,',kits.length,'kits,',Object.keys(scenes).length,'animated scenes,',catalog.length,'STL previews.');
await import('./check-parts.mjs');
