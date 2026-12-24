'use strict';

const makerModes={
  spacer:['Spacer','Size a plain or locking back for the hooks on your panel.'],
  side:['Sidepiece','Match the height to the back spacer and the reach to the depth of the centerpiece.'],
  hook:['U-hook','Set the opening and the distance from the front edge to the back of the cutout.'],
  drivers:['Screwdriver rack','Enter finished hole sizes. The rack places the largest holes at the back.']
};
function builderIntro(kind){
  return `${intro('Part builder',makerModes[kind][1])}
    <nav class="maker-nav" aria-label="Part to build">
      ${Object.entries(makerModes).map(([key,[label]])=>`<a href="#builder${key==='spacer'?'':'/'+key}" ${key===kind?'aria-current="page"':''}>${label}</a>`).join('')}
    </nav>`;
}

const makerState={
  side:{style:'angle',hand:'left',height:2,reach:2,tip:'flat',inverted:false},
  hook:{diameter:30,depth:35,lip:false,width:0,reach:0},
  drivers:{count:10,small:6,large:10,keepout:5,rows:0,width:0,reach:0}
};
let loadingSolid;
function loadSolid(){
  if(!loadingSolid) loadingSolid=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='assets/manifold.js';
    script.onerror=()=>reject(Error('The solid modeling library could not load. Reload to try again.'));
    script.onload=()=>globalThis.dddKernel?resolve(globalThis.dddKernel):reject(Error('The modeling library did not start.'));
    document.head.append(script);
  }).catch(error=>{loadingSolid=null;throw error;});
  return loadingSolid;
}

function customBuilder(kind){
  const side=kind==='side', hook=kind==='hook', rack=kind==='drivers', state=makerState[kind];
  const size=location.hash.split('/')[2]?.match(/^([1-8])x([0-8])$/);
  if(side&&size) Object.assign(state,{height:Number(size[1]),reach:Number(size[2])||2,
    style:size[2]==='0'?'flat':'l',tip:'flat',hand:'left',inverted:false});
  const field=(label,key,min,max,step=1)=>`<div class="step-field"><label for="${key}">${label}</label>
    <div class="stepper"><button data-step="-1" aria-label="Decrease ${label}">${icon('minus')}</button>
    <input id="${key}" name="${key}" type="number" inputmode="${step===1?'numeric':'decimal'}" min="${min}" max="${max}" step="${step}" value="${state[key]}" required>
    <button data-step="1" aria-label="Increase ${label}">${icon('plus')}</button></div></div>`;
  const pick=(label,key,max)=>`<label class="step-field">${label}<select id="${key}" name="${key}">${Array.from({length:max+1},(_,i)=>`<option value="${i}" ${state[key]===i?'selected':''}>${i||'Auto'}</option>`).join('')}</select></label>`;
  const options=(label,key,list)=>`<strong>${label}</strong>${choices(label,list,state[key],key)}`;
  const toggle=(key,label)=>`<label class="check"><input type="checkbox" id="${key}" name="${key}" ${state[key]?'checked':''}>${label}</label>`;

  main.innerHTML=`<section class="wrap page builder">
    ${builderIntro(kind)}
    <div class="workspace">
      <div class="controls maker">
        ${side?`${options('Profile','style',[['flat','Flat'],['l','L bracket'],['angle','Angle'],['square','Square']])}
          ${options('Side','hand',[['left','Left'],['right','Right'],['center','Center']])}
          <div class="pair">${field('Height','height',1,8)}${field('Reach','reach',1,8)}</div>
          <div id="arm-options">${options('Arm end','tip',[['flat','Flat end'],['hook','Raised hook']])}
          ${toggle('inverted','Invert the arm to the bottom')}</div>
          <p class="hint" id="profile-hint"></p>`:
        `${hook?`<div class="pair">${field('Diameter (mm)','diameter',4,150,.1)}${field('Depth (mm)','depth',2,196,.1)}</div>
          ${toggle('lip','Add 3.2 mm front stops')}
          <p class="hint">Depth includes the rounded end. Allow room for the object to slide in. The stops project above both arms.</p>`:
        `<div class="pair">${field('Drivers','count',1,60)}${pick('Rows','rows',8)}</div>
          <div class="pair">${field('Smallest (mm)','small',2,60,.1)}${field('Largest (mm)','large',2,60,.1)}</div>
          ${field('Keepout around each hole (mm)','keepout',2,45,.1)}
          <p class="hint" id="clearance-note"></p>`}
          <div class="pair">${pick('Reach','reach',8)}${pick('Span','width',horizontal?31:14)}</div>
          <p class="hint">Auto fits the 25.4 mm grid. <button id="home-panel" aria-haspopup="dialog">${homePanelLabel()}</button></p>`}
        <div id="feedback" role="status"><p class="hint">Loading the 3D builder…</p></div>
        <button class="btn primary wide" id="download" disabled>${icon('down')} Download STL</button>
        ${side?`<button class="btn wide" id="opposite" hidden></button>`:''}
      </div>
      ${builderView(makerModes[kind][0])}
    </div>
    <div class="extra">
      <div><h2>${side?'Choosing a centerpiece':'Matching sidepieces'}</h2><p id="fit"></p><div id="sides"></div></div>
      <div><h2>Print &amp; install</h2><p id="install">${side?
        'Print on the broad side as exported. The 2.2 mm wall catches lie flat in XY. Fit the tabs into the sockets, insert the catches into the panel, then lower them into place.':
        'Print flat with the tabs against the bed. Face the front edge away from the panel and press both ends into the bracket arms.'} Test the fit before loading. Custom sizes have no rated load.</p>
        ${link('#reference/measurements','Dimensions and fit')}</div>
    </div></section>`;

  const stage=$('.viewport'),viewer=assemblyView(stage,'inspect',false,null,true);
  const controls=$('.controls'),inputs=all('input,select',controls);
  const button=$('#download'),other=$('#opposite'),feedback=$('#feedback');
  let closed=false, kernel, model, timer;
  function fallback(){
    $('.plan',stage).textContent='WebGL 2 is unavailable. You can still download the STL and preview it in your slicer.';
    $('canvas',stage).hidden=true;
    $('.view-tools',stage).hidden=true;
  }
  if(!viewer) fallback();
  stage.addEventListener('unavailable',fallback);
  function showModel(d){
    const p=d.vertices,xyz=new Float32Array(p.length);
    for(let i=0;i<p.length;i+=3){
      xyz[i]=side?-p[i]:p[i];
      xyz[i+1]=side?p[i+1]:p[i+2];
      xyz[i+2]=side?-p[i+2]:-p[i+1];
    }
    viewer?.replace(singleModel(xyz,side?'blue':'white',side?[state.hand==='right'?28:-28,19]:[-24,38]));
    $('#model-title').textContent=d.title.replace('x','×');
    const stats=[['Print size (mm)',d.extent.join(' × ')],...(side?
      [['Catches',d.catches],['Sockets',d.sockets]]:
      [['Tabs',d.tabs],rack?['Holes',d.holes.length]:['Opening',state.diameter+' mm']])];
    $('#stats').innerHTML=stats.map(([s,n])=>`<div><span>${s}</span><strong>${n}</strong></div>`).join('');
    const rows=rack?d.rows.map(r=>r.diameters.map(v=>Number(v.toFixed(2))).join(' · ')):[];
    if(rack){
      const mode=state.count===1?'One driver uses the largest hole size.':state.large===state.small?
        'All holes have the same diameter.':'Hole diameters step evenly between sizes.';
      $('#clearance-note').textContent=mode+' Allow at least '+(state.keepout*2)+' mm between hole edges and '+state.keepout+' mm around the perimeter.';
    }
    const info=side?'Both panel patterns · 25.4 mm per unit.':
      `Use ${d.reach}-unit arms with the hooks ${d.width} slot interval${d.width===1?'':'s'} apart.`;
    feedback.innerHTML=`<p class="hint">${info}</p>`+
      (rack?`<details><summary>${rows.length} row${rows.length===1?'':'s'} · Hole sizes in mm</summary>${rows.map((r,i)=>`<p class="hint">Row ${i+1}${i===0?' (back)':''} · ${r}</p>`).join('')}</details>`:'')+
      (Math.max(...d.extent)>220?'<p class="warning">Check the print bed size before slicing. Keep the scale at 100%.</p>':'');
    if(side){
      const pair=state.hand==='center'?'A center sidepiece accepts tabs from both sides and uses one extra slot interval between bays. ':'Use one left and one right sidepiece. ';
      $('#fit').textContent=pair+`Choose a ${d.height}-row upright back spacer.`+(d.reach?` A ${d.reach}-row horizontal centerpiece fills the reach of the arm.`:' Flats hold an upright centerpiece.');
      const span=Number(location.hash.split('/')[3]);
      $('#sides').innerHTML=link('#builder/back/'+d.height+'x'+(Number.isInteger(span)&&span>0&&span<=(horizontal?31:14)?span:config.width),'Build a matching back spacer');
      const opposite=state.hand==='left'?'right':'left';
      other.hidden=state.hand==='center';
      other.innerHTML=icon('down')+' Download '+opposite+' STL';
      button.innerHTML=icon('down')+' Download '+state.hand+' STL';
    }else{
      const label='2x'+d.reach+' L Bracket Flat ';
      const files=['Left','Right'].map(h=>'Sidepieces/L_brackets/'+label+h+'.stl');
      const stock=files.every(f=>catalog.includes(f));
      $('#fit').textContent=`Use a pair of 2×${d.reach} L brackets with a 2×${d.width} back spacer. ${stock?'Get the original pair below or customize the profile.':'Generate the pair with the sidepiece builder.'}`;
      $('#sides').innerHTML=(stock?files.map(f=>`<a class="btn" download href="${raw(f)}">${icon('down',17)} ${filename(f).slice(0,-4)}</a>`).join(''):'')+
        link('#builder/side/2x'+d.reach+'/'+d.width,'Make the sidepieces')+link('#builder/back/2x'+d.width,'Make the back spacer');
    }
    $('.view-panel').classList.remove('invalid');
    button.disabled=false;
    if(other) other.disabled=false;
  }
  function fail(error){
    feedback.innerHTML=`<p class="warning">${esc(error.message)}</p>`;
    $('.view-panel').classList.add('invalid');
    $('#model-title').textContent=model?'Last valid size':'Invalid dimensions';
    $('#fit').textContent='Enter a valid size to see matching parts.';
    $('#sides').textContent='';
    button.disabled=true;
    if(other) other.disabled=true;
  }
  function refresh(delay=0){
    clearTimeout(timer);
    if(side){
      const flat=state.style==='flat', square=state.style==='square';
      $('#height').min=flat||state.style==='l'?1:2;
      $('#reach').closest('.step-field').hidden=flat;
      $('#arm-options').hidden=flat;
      $('#inverted').parentElement.hidden=square;
      $('#profile-hint').textContent=({flat:'Upright only. One socket per row on each mounting face.',l:'An open underside leaves room for hanging tools.',angle:'A diagonal web ties the arm to the upright. Choose at least two rows.',square:'A full side panel carries extra rows of arm sockets. Choose at least two rows.'})[state.style];
    }
    for(const el of inputs){
      if(el.type==='number'){
        el.previousElementSibling.disabled=el.valueAsNumber<=Number(el.min);
        el.nextElementSibling.disabled=el.valueAsNumber>=Number(el.max);
        el.setAttribute('aria-invalid',!el.validity.valid);
      }
    }
    if(!kernel)return;
    button.disabled=true;
    if(other)other.disabled=true;
    const generate=()=>{
      const next={...state,kind,panel:panel()};
      for(const el of inputs) next[el.name]=el.type==='checkbox'?el.checked:el.type==='number'?el.valueAsNumber:Number(el.value);
      try{
        const d=DDDParts.make(kernel,next);
        Object.assign(state,next);
        showModel(d);
        model=d;
      }catch(error){fail(error);}
    };
    if(delay)timer=setTimeout(generate,delay);else generate();
  }
  if(side) for(const key of ['style','tip','hand'])selectChoice(key,v=>{
    state[key]=v;
    if(key==='style'&&['angle','square'].includes(v)&&$('#height').value==='1')$('#height').value=2;
    refresh();
  });
  if(!side) $('#home-panel').onclick=()=>panelDialog(value=>{
    choosePanel(value);
    $('#home-panel').innerHTML=homePanelLabel();
    const span=$('#width'),selected=Number(span.value);
    span.innerHTML=Array.from({length:horizontal?32:15},(_,n)=>`<option value="${n}">${n||'Auto'}</option>`).join('');
    span.value=selected<=span.options.length-1?selected:0;
    refresh();
  });
  for(const el of inputs){
    el.oninput=()=>refresh(el.type==='number'?90:0);
    if(el.type==='number')all('button',el.parentElement).forEach(b=>b.onclick=()=>{
      if(b.dataset.step==='1')el.stepUp();else el.stepDown();
      refresh();
    });
  }
  function download(d){saveBlob(new Blob([DDD.stl(d.vertices)],{type:'model/stl'}),d.name);}
  button.onclick=()=>download(model);
  if(other)other.onclick=()=>download(DDDParts.make(kernel,{...state,hand:state.hand==='left'?'right':'left'}));
  refresh();
  loadSolid().then(m=>{if(!closed){kernel=m;refresh();}}).catch(e=>{if(!closed)fail(e);});
  cleanup=()=>{closed=true;clearTimeout(timer);viewer?.dispose();};
  return makerModes[kind][0]+' builder';
}
