'use strict';

// Classic script packets work on GitHub Pages and from a local file URL.
// Share a mesh between guides, including opposite panel configurations.
function inflateMesh(encoded) {
  const data=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
  const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).arrayBuffer();
}
const guideRequests=new Map();
async function decodeGuide(count,encoded) {
  const buffer=await inflateMesh(encoded);
  return {xyz:new Float32Array(buffer,0,count*3),faces:new Uint16Array(buffer,count*12)};
}
function guideGeometry(index,count,encoded) {
  const entry=guideRequests.get(index);
  if(!entry) return;
  entry.received=true;
  entry.resolve(decodeGuide(count,encoded));
}
function guideMesh(index) {
  if(guideRequests.has(index)) return guideRequests.get(index).promise;
  const entry={};
  guideRequests.set(index,entry);
  entry.promise=new Promise((resolve,reject)=>{
    entry.resolve=resolve;
    const script=document.createElement('script');
    script.src='assets/guides/'+index+'.js';
    script.onload=()=>{
      script.remove();
      // A packet must call guideGeometry before load fires.
      if(!entry.received) reject(new Error('Missing guide geometry '+index));
    };
    script.onerror=()=>{
      script.remove();
      reject(new Error('Guide mesh unavailable '+index));
    };
    document.head.append(script);
  }).catch(error=>{guideRequests.delete(index);throw error;});
  return entry.promise;
}
async function assemblyData(scene) {
  const {parts,scenes,views}=guideModels;
  const keys=new Set(scenes[scene].map(([file,,,,key=file])=>key));
  const entries=await Promise.all([...keys].map(async key=>[key,await guideMesh(parts[key])]));
  return {parts:Object.fromEntries(entries),scenes,views};
}

function assemblyGPU(gl) {
  function program(vertex,fragment) {
    const result=gl.createProgram();
    for (const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      gl.attachShader(result,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(result);
    if (!gl.getProgramParameter(result,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(result));
    return result;
  }
  const solids=program(`
    layout(location=0) in vec3 vertex;
    uniform vec2 orbit, center, scale;
    uniform vec3 position, pivot;
    uniform float distanceToEye;
    uniform float spin;
    out vec3 coord;
    mat2 rotate(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
    void main() {
      vec3 p=vertex;
      p.xy=rotate(spin)*p.xy;
      p+=position-pivot;
      p.xz=rotate(-orbit.x)*p.xz;
      p.yz=rotate(orbit.y)*p.yz;
      coord=p;
      // Perspective frustum with near and far planes at D/3 and 2D.
      float w=distanceToEye-p.z;
      gl_Position=vec4((p.xy*distanceToEye-center*w)*scale,1.4*w-.8*distanceToEye,w);
    }`,`
    in vec3 coord;
    uniform float material;
    out vec4 surface;
    void main() {
      vec3 n=normalize(cross(dFdx(coord),dFdy(coord)));
      surface=vec4(n*.5+.5,material);
    }`);

  // Deferred lighting keeps the thread facets, bevels and joints readable
  // from either side. Depth samples give nearby faces soft contact shading.
  const shade=program(`
    out vec2 uv;
    void main() {
      uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
      gl_Position=vec4(uv*2.-1.,0.,1.);
    }`,`
    in vec2 uv;
    uniform highp sampler2D surfaces, depths;
    uniform float pixels, distanceToEye;
    float eyeDepth(vec2 at) { return .4*distanceToEye/(1.2-texture(depths,at).r); }
    out vec4 frag;
    void main() {
      vec4 data=texture(surfaces,uv);
      if(data.w<.1) {frag=vec4(0.);return;}
      vec3 n=normalize(data.rgb*2.-1.);
      vec2 texel=1./vec2(textureSize(surfaces,0));
      float z=eyeDepth(uv);
      float px=pixels*distanceToEye/z;
      float occlusion=0.;
      float phi=fract(dot(floor(gl_FragCoord.xy),vec2(.754877666,.569840296)))*6.283185;
      vec2 ray=vec2(sin(phi),cos(phi));
      for(int i=0;i<20;++i) {
        float t=(float(i)+.6)/20.;
        vec2 delta=round(ray*max(1.,px*(.15+t*t*10.)));
        vec2 at=uv+texel*delta;
        float dz=z-eyeDepth(at);
        vec3 diff=vec3(delta/px,dz);
        float d=max(length(diff),.001);
        occlusion+=max(0.,dot(n,diff)/d-.04)*(1.-smoothstep(3.,18.,d));
        ray=mat2(-.73737,.67549,-.67549,-.73737)*ray;
      }
      vec3 base=data.w<.35?vec3(.104,.371,.902):
                data.w<.65?vec3(.862,.89,.94):
                data.w<.88?vec3(.44,.5,.58):vec3(1.,.53,.095);
      vec3 light=normalize(vec3(-.6,.89,.82));
      float k=max(0.,dot(n,light));
      float top=max(0.,dot(n,normalize(vec3(.5,.76,-.35))));
      float fill=max(0.,dot(n,normalize(vec3(.71,.14,.72))));
      float spec=pow(max(0.,dot(n,normalize(light+vec3(0,0,1)))),36.);
      float edge=pow(max(0.,dot(n,normalize(vec3(.88,.45,.21)))),16.);
      vec3 rgb=base*(.64+.47*k+.16*top+.13*fill)+vec3(.145*spec+.08*edge+.05*top);
      frag=vec4(rgb*max(.39,1.-occlusion*.082),1.);
    }`);

  const target=gl.createFramebuffer();
  const body=gl.createTexture(), depth=gl.createTexture();
  const location=(p,name)=>gl.getUniformLocation(p,name);
  const uniforms=Object.fromEntries(['orbit','center','scale','position','spin','material','pivot','distanceToEye'].map(k=>[k,location(solids,k)]));
  let w=0,h=0;
  function size(width,height) {
    if (w===width && h===height) return;
    w=gl.canvas.width=width; h=gl.canvas.height=height;
    gl.viewport(0,0,w,h);
    gl.bindFramebuffer(gl.FRAMEBUFFER,target);
    for (const [tex,internal,format,type,attachment] of [
      [body,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.COLOR_ATTACHMENT0],
      [depth,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,gl.DEPTH_ATTACHMENT]
    ]) {
      gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texImage2D(gl.TEXTURE_2D,0,internal,w,h,0,format,type,null);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,attachment,gl.TEXTURE_2D,tex,0);
    }
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) throw new Error('3D framebuffer unavailable');
  }
  function upload(data) {
    const xyz=data.xyz||data;
    const faces=data.faces;
    const buffers=[];
    const vao=gl.createVertexArray();
    gl.bindVertexArray(vao);
    for(const [binding,array] of [[gl.ARRAY_BUFFER,xyz],[gl.ELEMENT_ARRAY_BUFFER,faces]]) {
      if(!array) continue;
      const buffer=gl.createBuffer();
      buffers.push(buffer);
      gl.bindBuffer(binding,buffer);
      gl.bufferData(binding,array,gl.STATIC_DRAW);
    }
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
    return {vao,xyz,...modelBounds(xyz),indexed:!!faces,count:faces?faces.length:xyz.length/3,
      type:faces instanceof Uint32Array?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,
      release(){gl.deleteVertexArray(vao);buffers.forEach(buffer=>gl.deleteBuffer(buffer));}};
  }
  function draw(parts,view,focus) {
    const {width,height,yaw,tilt,cx,cy,pixels}=view;
    size(width,height);
    gl.bindFramebuffer(gl.FRAMEBUFFER,target);
    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.useProgram(solids);
    gl.uniform2f(uniforms.scale,2*pixels/w,2*pixels/h);
    gl.uniform2f(uniforms.center,cx,cy);
    gl.uniform2f(uniforms.orbit,yaw,tilt);
    gl.uniform3fv(uniforms.pivot,view.pivot);
    gl.uniform1f(uniforms.distanceToEye,view.distance);
    for (const p of parts) {
      gl.uniform1f(uniforms.material,focus===p.file?1:p.color);
      gl.uniform1f(uniforms.spin,p.spin);
      gl.uniform3fv(uniforms.position,p.position);
      gl.bindVertexArray(p.geometry.vao);
      if(p.geometry.indexed) gl.drawElements(gl.TRIANGLES,p.geometry.count,p.geometry.type,0);
      else gl.drawArrays(gl.TRIANGLES,0,p.geometry.count);
    }
    gl.bindVertexArray(null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(shade);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D,body);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D,depth);
    gl.uniform1i(location(shade,'surfaces'),0);
    gl.uniform1i(location(shade,'depths'),1);
    gl.uniform1f(location(shade,'pixels'),pixels);
    gl.uniform1f(location(shade,'distanceToEye'),view.distance);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  return {upload,draw};
}

// Cards share one off-screen WebGL context. A visible card keeps its own
// pixels and camera, so 20 previews never exhaust the browser's GL limit.
let cardRenderer,cardGL;
function assemblyView(container,initialScene,initialExploded,loadPart,dynamic=false) {
  const canvas=container.querySelector('canvas');
  const small=container.matches('.preview,.thumb');
  const holder=small||dynamic?container:container.querySelector('.model-frame');
  const hero=initialScene.startsWith('hero');
  const options={antialias:false,alpha:true,preserveDrawingBuffer:true};
  const gl=small?(cardGL ||= document.createElement('canvas').getContext('webgl2',options)):canvas.getContext('webgl2',options);
  if (!gl) return null;
  const surface=small?canvas.getContext('2d'):null;
  const buffers=new Map();

  const clamp=(x,low,high)=>Math.min(high,Math.max(low,x));
  const smooth=(v,a=0,b=1)=>{
    const t=clamp((v-a)/(b-a),0,1);
    return t*t*(3-2*t);
  };
  const pointers=new Map();
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let scene=initialScene, time=Number(initialExploded), target=time;
  let yaw=0,tilt=0,zoom=1,offsetX=0,offsetY=0,focus='',models,renderer,actors;
  let raf,previous,disposed=false,projection,angles;
  const observer=new ResizeObserver(queue);

  // Keep each printable component rigid. Withdraw the screw at its actual
  // 2.5 mm lead, then spread the sides before lifting the deck off the arms.
  function pose(part) {
    const [dx,dy,dz]=part.delta;
    let x=0,y=0,z=0;
    part.spin=0;
    const release=hero ? smooth(time,.47,.79):0;
    if (part.file==='8mm Lock Pin.stl') {
      const turns=smooth(time,0,.32)*2.5;
      const exit=turns*DDD.thread.pitch;
      z=exit+(dz-6.25)*smooth(time,.32,.84);
      part.spin=turns*2*Math.PI;
    } else if (part.file==='4x10x8mm Pin.stl') {
      x=dx*smooth(time,.52,.8);
      y=dy*smooth(time,.8,1);
      z=dz*smooth(time,.8,1);
    } else if (scene==='quickhook') {
      x=dx*smooth(time);
    } else if (part.color===.25) {
      x=dx*smooth(time,hero ? .75 : (part.hasLock ? .34 : 0),hero ? 1 : .73);
      z=dz*release;
    } else if (part.color===.5) {
      // Free both sets of tabs from the shared Center before lifting.
      if(scene==='row') x=dx*smooth(time,0,.73);
      const pinned=part.file.includes('clip-on')||scene.startsWith('calipers');
      const lift=smooth(time,pinned ? .8 : .48,1);
      y=dy*lift;
      if(scene==='bench' && !part.file.includes('Tray')) {
        y=Math.min(29,dy)*lift+Math.max(0,dy-29)*smooth(time,0,.45);
      }
      z=dz*(hero?release:lift);
    }
    if (hero && part.color!==.75 && part.file!=='8mm Lock Pin.stl') {
      y+=2.5*(smooth(time,.35,.47)-smooth(time,.75,.89));
    }
    part.position=[part.base[0]+x,part.base[1]+y,part.base[2]+z];
  }

  function camera() {
    const limit=small?650:1800;
    const ratio=Math.min(Math.max(devicePixelRatio,small?1.45:1.8),2.25,limit/canvas.clientWidth);
    const width=Math.max(1,Math.round(canvas.clientWidth*ratio)),height=Math.max(1,Math.round(canvas.clientHeight*ratio));
    return projection(width,height,yaw,tilt,zoom,offsetX,offsetY);
  }
  function frame(now) {
    raf=null;
    if (disposed || !actors || !canvas.clientWidth || gl.isContextLost()) return;
    if (time!==target) {
      const dt=previous ? Math.min(80,now-previous) : 16;
      time=reduce.matches?target:time+Math.sign(target-time)*Math.min(dt/960,Math.abs(target-time));
      if (Math.abs(target-time)<.0001) time=target;
    }
    previous=time!==target?now:0;
    actors.forEach(pose);
    try {
      const view=camera();
      renderer.draw(actors,view,focus);
      if (surface) {
        if(canvas.width!==view.width || canvas.height!==view.height) {
          canvas.width=view.width;
          canvas.height=view.height;
        }
        surface.clearRect(0,0,canvas.width,canvas.height);
        surface.drawImage(gl.canvas,0,0);
      }
    } catch (error) {
      fallback(error);
      return;
    }
    container.classList.add('interactive');
    container.classList.toggle('turned',!!(yaw||tilt||offsetX||offsetY||zoom!==1));
    container.classList.toggle('moving',time!==target);
    if (time!==target) queue();
  }
  function queue() {
    if (!disposed && !raf && actors) raf=requestAnimationFrame(frame);
  }
  function initialize() {
    if (!renderer) renderer=small?(cardRenderer ||= assemblyGPU(gl)):assemblyGPU(gl);
    for (const geometry of buffers.values()) geometry.release();
    buffers.clear();
    for (const [file,,,,geometry=file] of models.scenes[scene]) {
      if(!buffers.has(geometry)) buffers.set(geometry,renderer.upload(models.parts[geometry]));
    }
    const hasLock=models.scenes[scene].some(([file])=>file==='8mm Lock Pin.stl');
    actors=models.scenes[scene].map(([file,tone,base,delta,geometry=file])=>({
      file,base,delta,hasLock,color:{blue:.25,white:.5,panel:.75}[tone],
      geometry:buffers.get(geometry)
    }));
    angles=models.angles || models.views?.[scene] || [-33,21];
    const margin=small?1.24:hero?1.07:dynamic?1.18:1.135;
    projection=perspectiveCamera(actors,angles,!small && scene!=='inspect',margin);
    container.classList.add('ready');
    observer.observe(holder);
    queue();
  }
  function expand(on) {
    container.classList.toggle('expanded',on);
    document.body.classList.toggle('view-open',on);
    const btn=container.querySelector('[data-view="expand"]');
    if(btn) {
      const label=on?'Close expanded view':'Expand view';
      btn.innerHTML=icon(on?'close':'expand');
      btn.title=label;
      btn.setAttribute('aria-label',label);
    }
    queue();
  }
  function escape(event) {
    if (event.key==='Escape' && container.classList.contains('expanded')) {
      event.preventDefault();
      expand(false);
    }
  }
  function dispose() {
    if(disposed) return;
    if(container.classList.contains('expanded')) expand(false);
    disposed=true;
    observer.disconnect();
    document.removeEventListener('keydown',escape);
    cancelAnimationFrame(raf);
    for(const geometry of buffers.values()) geometry.release();
    buffers.clear();
    if(!small) gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
  function fallback(error) {
    if(disposed) return;
    if(error) console.warn(error);
    container.classList.remove('ready','interactive','turned','moving');
    if (loadPart || dynamic) container.dispatchEvent(new Event('unavailable'));
    dispose();
  }
  function control(op) {
    if (op==='reset') {
      yaw=tilt=offsetX=offsetY=0; zoom=1;
    }
    if(op==='front' && angles) {
      yaw=-angles[0]*Math.PI/180;
      tilt=-angles[1]*Math.PI/180;
    }
    if (op==='expand') expand(!container.classList.contains('expanded'));
    if (op==='in' || op==='out') zoom=clamp(zoom*(op==='in'?1.24:1/1.24),.55,5);
    queue();
  }
  const pinch=()=>{
    const [a,b]=pointers.values();
    return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
  };
  let press;
  canvas.addEventListener('click',event=>{
    // A release after turning a preview must not open its surrounding link.
    if (press?.dragged && event.detail) {
      event.preventDefault();
      event.stopPropagation();
    }
  });
  canvas.addEventListener('pointerdown',event=>{
    if (event.button!==0) return;
    press={x:event.clientX,y:event.clientY,dragged:pointers.size>0};
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  });
  canvas.addEventListener('lostpointercapture',event=>{pointers.delete(event.pointerId);queue();});
  canvas.addEventListener('pointermove',event=>{
    const old=pointers.get(event.pointerId);
    if(!old) return;
    if(!press.dragged && Math.hypot(event.clientX-press.x,event.clientY-press.y)<3) return;
    press.dragged=true;
    const d=pointers.size===2?pinch():0;
    const x=event.clientX,y=event.clientY;
    pointers.set(event.pointerId,{x,y});
    if (d || event.shiftKey) {
      if (d) zoom=clamp(zoom*pinch()/d,.55,5);
      offsetX+=(x-old.x)/(canvas.clientWidth*pointers.size);
      offsetY+=(y-old.y)/(canvas.clientHeight*pointers.size);
    }
    else {
      yaw+=(x-old.x)*5.3/canvas.clientWidth;
      tilt+=(y-old.y)*5.3/canvas.clientWidth;
    }
    queue();
  });
  canvas.addEventListener('wheel',e=>{
    if (document.activeElement!==canvas && !container.classList.contains('expanded')) return;
    e.preventDefault();
    zoom=clamp(zoom*Math.exp(-e.deltaY*.0015),.55,5);
    queue();
  },{passive:false});
  if(!small) canvas.addEventListener('dblclick',()=>control('reset'));
  canvas.addEventListener('keydown',e=>{
    const dir={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if (dir) {
      e.preventDefault();
      yaw+=dir[0]*.14; tilt+=dir[1]*.14;
      queue();
    }
    if (small && e.key==='Enter') { e.preventDefault(); canvas.click(); }
    if (e.key==='Home') { e.preventDefault(); control('reset'); }
    if (e.key==='+' || e.key==='=') control('in');
    if (e.key==='-') control('out');
  });
  document.addEventListener('keydown',escape);
  container.querySelector('.assembly-tools,.view-tools')?.addEventListener('click',e=>{
    const op=e.target.closest('button')?.dataset.view;
    if (op) control(op);
  });
  canvas.addEventListener('webglcontextlost',()=>fallback());
  let request=0;
  async function loadScene() {
    const current=++request;
    actors=null;
    container.classList.remove('interactive','moving');
    try {
      const data=await (loadPart?loadPart():assemblyData(scene));
      if(disposed || current!==request) return;
      models=data;
      initialize();
    } catch(error) {
      if(current===request) fallback(error);
    }
  }
  if(!dynamic) loadScene();
  return {
    dispose,
    replace(data) {
      if(disposed) return;
      models=data;
      try {initialize();} catch(error) {fallback(error);}
    },
    show(key,exploded) {
      if(disposed) return;
      const changed=scene!==key;
      scene=key;
      target=Number(exploded);

      if(changed) loadScene();
      else queue();
    },
    highlight(file) {
      focus=file;
      queue();
    }
  };
}

function previewViews(root,loader) {
  const instances=[];
  const observer=new IntersectionObserver(changes=>{
    for(const change of changes) {
      if (!change.isIntersecting) continue;
      const el=change.target;
      observer.unobserve(el);
      const view=assemblyView(el,el.dataset.scene||'inspect',false,loader?()=>loader(el):null);
      if(view) instances.push(view);
    }
  },{rootMargin:'160px'});
  root.querySelectorAll('.preview,.thumb').forEach(el=>observer.observe(el));
  return ()=>{
    observer.disconnect();
    for(const view of instances) view.dispose();
  };
}
