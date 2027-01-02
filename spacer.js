// Millimeters. See SYSTEM.md for the SketchUp datums and measured thread profile.
const DDD = (() => {
  'use strict';
  const pitch = 25.4, thickness = 6.15, projection = 3.9, tabDepth = 3.8;
  const thread = Object.freeze({ pitch: 2.5, major: 16, minor: 13.5, scale: 1.025, phase: 0.625 });
  const range = (n, fn) => Array.from({length:n}, (_, i) => fn(i));
  const decode = str => Uint8Array.from(atob(str), ch => ch.charCodeAt(0)).buffer;
  let tile;

  function dimensions({height, width, panel, locking, rear = false}) {
    if (!['vertical', 'horizontal'].includes(panel) || typeof locking !== 'boolean')
      throw new Error('Select a panel pattern and spacer type.');
    const horizontal = panel === 'horizontal';
    const max = horizontal ? 31 : 14;
    const min = horizontal && locking ? 2 : 1;
    if (!Number.isInteger(height) || height < min || height > 8)
      throw new Error('Height must be a whole number from ' + min + ' to 8.');
    if (!Number.isInteger(width) || width < 1 || width > max)
      throw new Error('Width must be a whole number from 1 to ' + max + '.');
    const body = pitch * width - 2.4;
    const rows = locking ? height - Number(horizontal) : 0;
    return {
      body, length:body + 2 * projection, rise:pitch * height - .2, thickness,
      holes:rows * width, tabs:height * 2,
      centersX:range(width, i => 15.3 + pitch*i),
      centersY:range(rows, i => (horizontal ? 25.3 : 12.6) + pitch*i),
      name:height + 'x' + width + (rear
        ? (locking ? ' Locking Rear Centerpiece - ' + panel : ' Plain Rear Centerpiece')
        : (locking ? ' Locking Spacer - ' + panel : ' Spacer blank')) + '.stl'
    };
  }

  // Triangle soup in bed orientation. The bore, margins and tabs share edges
  // exactly. There are no intersecting boxes or internal faces to heal.
  function mesh(options) {
    const {length, rise, centersX, centersY, holes} = dimensions(options);
    const left = projection, right = length - projection;
    const band = .25;
    const out = new Float32Array((holes * 4510 + 128 * options.height + 100) * 9);
    let pos = 0;
    function point(v) {
      out[pos++] = v[0]; out[pos++] = v[1]; out[pos++] = v[2];
    }
    function tri(a,b,c) { point(a); point(b); point(c); }
    function quad(a,b,c,d) { tri(a,b,c); tri(a,c,d); }
    function fan(loop, center) {
      loop.forEach((v,i) => tri(v, loop[(i+1) % loop.length], center));
    }
    const rect = (x0,x1,y0,y1,z) => [[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]];
    const breaks = (xs, end) => [0, ...xs.slice(1).map(x => x - pitch/2), end];
    const xs = breaks(centersX, length), ys = breaks(centersY,rise);
    xs[0] = left + band;
    xs[xs.length-1] = right - band;

    // Thread.js contains one 22 mm square of the checked female thread.
    // Repeat its surface, joining its four edges to each cell's boundary.
    if (holes) {
      if (!tile) {
        const xyz = new Float32Array(decode(threadTile.xyz));
        const index = new Uint16Array(decode(threadTile.indices));
        tile = new Float32Array(index.length*3);
        index.forEach((id,i) => tile.set(xyz.subarray(3*id,3*id+3),3*i));
      }
      centersY.forEach((cy,j) => centersX.forEach((cx,i) => {
        for (let k=0; k<tile.length; k+=3) {
          out[pos++] = cx + tile[k];
          out[pos++] = cy + tile[k+1];
          out[pos++] = tile[k+2];
        }
        for (const z of [0,thickness]) {
          const outer = rect(xs[i],xs[i+1],ys[j],ys[j+1],z);
          const inner = rect(cx-11,cx+11,cy-11,cy+11,z);
          if (!z) { outer.reverse(); inner.reverse(); }
          for (let k=0; k<4; k++) {
            const b = (k+1)%4;
            quad(outer[k],outer[b],inner[b],inner[k]);
          }
        }
      }));
    } else {
      // The plain plate has no internal seams, regardless of the panel.
      xs.splice(1,xs.length-2);
      quad(...rect(xs[0],xs[1],0,rise,0).reverse());
      quad(...rect(xs[0],xs[1],0,rise,thickness));
    }

    plateEdges(length,rise,options.height,thickness,quad,fan,band,xs,ys);
    if (pos > out.length) throw new Error('Model exceeds buffer size.');
    return out.subarray(0,pos);
  }

  // The storage builders fill the top and bottom up to this same tabbed rim.
  // Spacers use a narrow band to join the thread tiles along the two sides.
  function plateEdges(length,rise,height,thickness,quad,fan,band=0,xs=[],ys=[]) {
    const left=projection, right=length-projection;
    const stops = [0];
    for (let n=0; n<height; n++) stops.push(7.7+pitch*n,17.5+pitch*n);
    stops.push(rise);
    for (const sign of [-1,1]) {
      const x = sign < 0 ? left : right;
      const innerX = x-sign*band;
      // These two narrow strips reconcile the tab and bore row spacing.
      if (band) for (const z of [0,thickness]) {
        const loop = [...stops.map(y => [x,y,z]), ...ys.map(y => [innerX,y,z]).reverse()];
        if ((sign < 0) !== (z === 0)) loop.reverse();
        fan(loop,[(x+innerX)/2,rise/2,z]);
      }
      const face = (...vs) => quad(...(sign < 0 ? vs.reverse() : vs));
      for (let i=1; i<stops.length; i++) {
        const a = stops[i-1], b = stops[i];
        const section = (at, bevel=0) => [
          [at,a+bevel,bevel], [at,b-bevel,bevel],
          [at,b-bevel,tabDepth-bevel], [at,a+bevel,tabDepth-bevel]
        ];
        face([x,a,tabDepth],[x,b,tabDepth],[x,b,thickness],[x,a,thickness]);
        if (i%2) { face(...section(x)); continue; }
        let previous = section(x);
        for (const bevel of [0,.5]) {
          const next = section(x+sign*(projection-.5+bevel),bevel);
          for (let j=0; j<4; j++) {
            const b = (j+1)%4;
            face(previous[j],previous[b],next[b],next[j]);
          }
          previous = next;
        }
        face(...previous);
      }
    }
    for (const y of [0,rise]) {
      const ends = [left,...xs,right];
      const loop = [...ends.map(x => [x,y,0]), [right,y,tabDepth],
                    ...ends.map(x => [x,y,thickness]).reverse(), [left,y,tabDepth]];
      if (y) loop.reverse();
      fan(loop,[length/2,y,thickness/2]);
    }
    return [...stops.map(y=>[right,y]), ...stops.map(y=>[left,y]).reverse()];
  }

  function stl(vertices) {
    const buffer = new ArrayBuffer(84 + vertices.length/9 * 50);
    new Uint8Array(buffer).set(new TextEncoder().encode('DDD Wall Control | Derusha Digital Designs | millimeters'));
    const data = new DataView(buffer);
    data.setUint32(80,vertices.length/9,true);
    let offset=84;
    const write = v => { data.setFloat32(offset,v,true); offset+=4; };
    for (let i=0; i<vertices.length; i+=9) {
      const ax=vertices[i+3]-vertices[i], ay=vertices[i+4]-vertices[i+1], az=vertices[i+5]-vertices[i+2];
      const bx=vertices[i+6]-vertices[i], by=vertices[i+7]-vertices[i+1], bz=vertices[i+8]-vertices[i+2];
      const x=ay*bz-az*by, y=az*bx-ax*bz, z=ax*by-ay*bx;
      const n=Math.sqrt(x*x+y*y+z*z);
      if (!n) throw new Error('Invalid triangle.');
      write(x/n); write(y/n); write(z/n);
      for (let j=0; j<9; j++) write(vertices[i+j]);
      offset+=2;
    }
    return buffer;
  }
  return {dimensions, mesh, stl, thread, plateEdges};
})();
