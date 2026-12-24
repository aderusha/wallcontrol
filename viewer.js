'use strict';

// Establish the pivot and framing once at load, using the two end poses at
// the default angle. A drag changes only the angles. Zoom changes only the
// focal length. Neither animation nor rotation feeds back into this fit.
function perspectiveCamera(actors,angles,includeExplosion,margin) {
  const [a,b]=angles.map(degrees=>degrees*Math.PI/180);
  const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(n=>-n);
  const bounds=[];
  for(const actor of actors) {
    const {min,max}=actor.geometry;
    for(const step of includeExplosion?[0,1]:[0]) {
      const translation=actor.base.map((x,i)=>x+actor.delta[i]*step);
      const offset=translation.map((x,i)=>x+min[i]);
      const end=translation.map((x,i)=>x+max[i]);
      for(let i=0;i<3;i++) {
        lo[i]=Math.min(lo[i],offset[i]); hi[i]=Math.max(hi[i],end[i]);
      }
      bounds.push([actor.geometry.xyz,translation]);
    }
  }
  const pivot=lo.map((v,i)=>(v+hi[i])/2);
  const distance=1.65*Math.hypot(...hi.map((v,i)=>v-lo[i]));
  let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity;
  for(const [xyz,t] of bounds) {
    const [dx,dy,dz]=t.map((x,i)=>x-pivot[i]);
    for(let i=0;i<xyz.length;i+=3) {
      const x=xyz[i]+dx,y=xyz[i+1]+dy,z=xyz[i+2]+dz;
      const rz=z*ca-x*sa;
      const k=distance/(distance-rz*cb-y*sb);
      const u=(x*ca+z*sa)*k,v=(y*cb-rz*sb)*k;
      left=Math.min(left,u); right=Math.max(right,u);
      bottom=Math.min(bottom,v); top=Math.max(top,v);
    }
  }
  return function view(width,height,yaw,tilt,zoom,offsetX,offsetY) {
    const pixels=Math.min(width/(right-left),height/(top-bottom))*zoom/margin;
    return {width,height,pixels,distance,pivot,yaw:a+yaw,tilt:b+tilt,
      cx:(right+left)/2-offsetX*width/pixels,cy:(top+bottom)/2+offsetY*height/pixels};
  };
}

function modelBounds(xyz) {
  const min=[Infinity,Infinity,Infinity],max=min.map(n=>-n);
  for(let i=0;i<xyz.length;i+=3) for(let k=0;k<3;k++) {
    const n=xyz[i+k];
    min[k]=Math.min(min[k],n);
    max[k]=Math.max(max[k],n);
  }
  return {min,max};
}

function singleModel(geometry,tone,angles) {
  return {angles,parts:{model:geometry},scenes:{inspect:[['model',tone,[0,0,0],[0,0,0]]]}};
}

function spacerViewer(container) {
  let dims;
  function diagram(d) {
    container.querySelector('.view-tools').hidden = container.querySelector('canvas').hidden = true;
    const path = ['M3.9 0','h'+d.body];
    for (const sign of [1,-1]) {
      for (let i=0;i<d.tabs/2;i++) path.push('v'+(sign*(i?15.6:7.7)),'h'+(sign*3.9),'v'+(sign*9.8),'h'+(-sign*3.9));
      path.push('v'+(sign*7.7));
      if (sign===1) path.push('h'+(-d.body));
    }
    const holes = d.centersY.flatMap(y => d.centersX.map(x =>
      '<circle cx="'+x+'" cy="'+y+'" r="7.5" fill="var(--tint)" stroke="#60718a" stroke-width="0.65"/>'));
    container.querySelector('.plan').innerHTML = '<svg viewBox="-4 -4 '+(d.length+8)+' '+(d.rise+8)+'" role="img" aria-label="Spacer face diagram"><path d="'+path.join(' ')+'Z" fill="#fff" stroke="#60718a" stroke-width="0.65"/>'+holes.join('')+'</svg>';
  }

  const viewer=assemblyView(container,'inspect',false,null,true);
  container.addEventListener('unavailable',()=>{if(dims) diagram(dims);});
  return {
    update(info, vertices) {
      dims=info;
      if (!viewer) return diagram(info);
      // Bed coordinates to wall coordinates. Keep the export untouched.
      const xyz=new Float32Array(vertices.length);
      for(let i=0;i<xyz.length;i+=3) {
        xyz[i]=vertices[i];
        xyz[i+1]=-vertices[i+1];
        xyz[i+2]=-vertices[i+2];
      }
      viewer.replace(singleModel(xyz,'white',[-25,24]));
    },
    destroy(){viewer?.dispose();}
  };
}
