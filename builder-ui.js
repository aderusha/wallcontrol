'use strict';

const makerModes={
  spacer:['Spacer','Size a plain or locking rear centerpiece for the hooks on your panel.'],
  side:['Sidepieces','Match the height to the rear centerpiece and the reach to the depth of the centerpiece.'],
  hook:['U-hook','Set the opening and the distance from the front edge to the back of the cutout.'],
  drivers:['Screwdriver rack','Enter shaft hole diameters. The largest holes go at the back.'],
  gridfinity:['Gridfinity shelf','Size a shelf for your bins in 42 mm cells. The builder matches the frame to the wall slots.'],
  honeycomb:['Honeycomb Storage Wall','Choose a tile size in Wall Control units. The builder fits complete Honeycomb Storage Wall sockets between the sidepieces.']
};
function builderIntro(kind){
  return `${intro('Part builder',makerModes[kind][1])}
    <nav class="maker-nav" aria-label="Part to build">
      ${Object.entries(makerModes).map(([key,[label]])=>`<a href="#builder${key==='spacer'?'':'/'+key}" ${key===kind?'aria-current="page"':''}>${label}</a>`).join('')}
    </nav>`;
}

const sideHands=[['left','Left'],['center','Center'],['right','Right']];
const rowLink='<a href="#reference/rows">See how to join a row</a>';
const rowHint=`Use left and right sidepieces at the ends. Add one center sidepiece between each pair of bays. ${rowLink}`;

// Two inverted angles omit "Inverted" on the Center file. Both socket
// patterns match their ends. One U bracket has a space before ".stl".
function sideVariants(file){
  if(!file?.startsWith('Sidepieces/') || !/ (Left|Right|Center) *\.stl$/.test(file))return {};
  const stem=file.replace(/ (Left|Right|Center) *\.stl$/,'')
    .replace(/(3x[78] Angle Bracket) Inverted Flat$/,'$1 Flat');
  const ends=stem.replace(/(3x[78] Angle Bracket) Flat$/,'$1 Inverted Flat');
  const variants={};
  for(const [hand,label] of sideHands){
    const base=(hand==='center'?stem:ends)+' '+label;
    const path=[base+'.stl',base+' .stl'].find(f=>catalog.includes(f));
    if(path)variants[hand]=path;
  }
  return variants;
}
function centerFile(file){
  return sideVariants(file).center;
}
function centerOption(file,inspect=false){
  const center=centerFile(file);
  if(!center||center===file)return '';
  const name=filename(center).slice(0,-4).trim().replace(/^(\d+)x/,'$1×');
  return `<aside class="row-extra"><strong>Joining two bays?</strong>
    <p class="hint">Use one center sidepiece in place of the two inner sidepieces. ${rowLink}.</p>
    <a class="btn" download href="${raw(center)}">${icon('down',17)} ${esc(name)} STL</a>
    ${inspect?`<button class="link" data-match="${catalog.indexOf(center)}">Preview Center ${icon('arrow',16)}</button>`:''}</aside>`;
}

function tabControl(){
  const {min,max,standard}=DDDParts.wallTab;
  const value=makerState.side.tabThickness??standard;
  const options=[];
  for(let i=min*10;i<=max*10;i++){
    const n=i/10;
    options.push(`<option value="${n}" ${value===n?'selected':''}>${n.toFixed(1)} mm${n===standard?' (standard)':''}</option>`);
  }
  return `<div class="tab-fit">
    <label for="tabThickness">Wall tab thickness</label>
    <select name="tabThickness" id="tabThickness" aria-describedby="tab-help">${options.join('')}</select>
    <p id="tab-help" class="hint">Adjusts only the tabs that enter the panel, in print Z. For tight painted slots, try one step thinner and test a single sidepiece.</p>
  </div>`;
}
function downloadPart(d){
  saveBlob(partFile(d),d.name);
}

function showMatchingSides(height,reach,links,onParts){
  const owner=$('#sides');
  const base=reach?`Sidepieces/L_brackets/${height}x${reach} L Bracket Flat`:`Sidepieces/Flats/${height}x0 Flat`;
  const files=sideHands.map(([,label])=>base+' '+label+'.stl');
  owner.innerHTML=`${tabControl()}
    <div class="side-set" role="group" aria-label="Matching sidepieces"></div>
    <span class="source-hint" role="status"></span>
    <p class="hint">${rowHint}.</p>${links}`;
  const control=$('#tabThickness',owner),set=$('.side-set',owner),note=$('.source-hint',owner);
  function render(){
    const tabThickness=Number(control.value);
    makerState.side.tabThickness=tabThickness;
    const stock=tabThickness===DDDParts.wallTab.standard && files.every(f=>catalog.includes(f));
    note.textContent=stock?'Original STLs · 2.2 mm wall tabs':'Generated STLs · '+tabThickness.toFixed(1)+' mm wall tabs';
    const sides={};
    set.innerHTML=sideHands.map(([hand,label],i)=>{
      const content=icon('down',17)+' '+label+' STL';
      const aria=`aria-label="Download ${label.toLowerCase()} sidepiece STL"`;
      if(stock){
        // Retain the original geometry and URL, even for legacy L Bracket files.
        const url=raw(files[i]), name=`${height}x${reach} ${reach?'L':'flat'} sidepiece ${hand}.stl`;
        sides[hand]=()=>stockPart(new URL(url),name);
        return `<a class="btn" ${aria} title="${name}" download="${name}" href="${url}">${content}</a>`;
      }
      sides[hand]=async()=>DDDParts.make(await loadSolid(),{
        kind:'side',hand,style:reach?'l':'flat',height,reach,tabThickness,tip:'flat',inverted:false});
      return `<button class="btn" ${aria} data-generate="${hand}">${content}</button>`;
    }).join('');
    onParts(sides);
    for(const button of all('button',set)){
      button.onclick=async()=>{
        button.disabled=true;
        try{
          const part=await sides[button.dataset.generate]();
          if(button.isConnected)downloadPart(part);
        }catch(error){
          note.textContent=error.message;
        }finally{button.disabled=false;}
      };
    }
  }
  control.oninput=render;
  render();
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

function rangeOptions(max,current=0){
  return Array.from({length:max+1},(_,i)=>`<option value="${i}" ${current===i?'selected':''}>${i||'Auto'}</option>`).join('');
}

function makerFields(state){
  const field=(label,key,min,max,step=1)=>`<div class="step-field"><label for="${key}">${label}</label>
    <div class="stepper"><button data-step="-1" aria-label="Decrease ${label}">${icon('minus')}</button>
    <input id="${key}" name="${key}" type="number" inputmode="${step===1?'numeric':'decimal'}" min="${min}" max="${max}" step="${step}" value="${state[key]}" required>
    <button data-step="1" aria-label="Increase ${label}">${icon('plus')}</button></div></div>`;
  const pick=(label,key,max)=>`<label class="step-field">${label}<select id="${key}" name="${key}">${rangeOptions(max,state[key])}</select></label>`;
  const options=(label,key,list)=>`<strong>${label}</strong>${choices(label,list,state[key],key)}`;
  const toggle=(key,label)=>`<label class="check"><input type="checkbox" id="${key}" name="${key}" ${state[key]?'checked':''}>${label}</label>`;
  return {field,pick,options,toggle};
}

function customBuilder(kind){
  const side=kind==='side', hook=kind==='hook', rack=kind==='drivers', state=makerState[kind];
  if(rack) state.chamfer??=DDDParts.driverChamfer.standard;
  const size=location.hash.split('/')[2]?.match(/^([1-8])x([0-8])$/);
  if(side&&size) Object.assign(state,{height:Number(size[1]),reach:Number(size[2])||2,
    style:size[2]==='0'?'flat':'l',tip:'flat',hand:'left',inverted:false});
  const {field,pick,options,toggle}=makerFields(state);

  main.innerHTML=`<section class="wrap page builder">
    ${builderIntro(kind)}
    <div class="workspace">
      <div class="controls maker">
        ${side?`${options('Sidepiece profile','style',[['flat','Flat'],['l','L'],['angle','Angle'],['square','Square']])}
          ${options('Preview sidepiece','hand',sideHands)}
          <div class="pair">${field('Height','height',1,8)}${field('Reach','reach',1,8)}</div>
          <div id="arm-options">${options('Arm end','tip',[['flat','Flat end'],['hook','Raised hook']])}
          ${toggle('inverted','Invert the arm to the bottom')}</div>
          <p class="hint" id="profile-hint"></p>${tabControl()}`:
        `${hook?`<div class="pair">${field('Diameter (mm)','diameter',4,150,.1)}${field('Depth (mm)','depth',2,196,.1)}</div>
          ${toggle('lip','Add 3.2 mm front stops')}
          <p class="hint">Depth includes the rounded end. Allow room for the object to slide in. The stops project above both arms.</p>`:
        `<div class="pair">${field('Drivers','count',1,60)}${pick('Rows','rows',8)}</div>
          <div class="pair">${field('Smallest (mm)','small',2,60,.1)}${field('Largest (mm)','large',2,60,.1)}</div>
          <div class="pair">${field('Keepout (mm)','keepout',2,45,.1)}${field('Chamfer (mm)','chamfer',0,DDDParts.driverChamfer.max,.1)}</div>
          <p class="hint">Keepout starts at the shaft hole and includes the 45° top chamfer. Set chamfer to 0 for straight holes.</p>
          <p class="hint" id="clearance-note"></p>`}
          <div class="pair">${pick('Reach','reach',8)}${pick('Span','width',horizontal?31:14)}</div>
          <p class="hint">Auto fits the 25.4 mm grid. <button id="home-panel" aria-haspopup="dialog">${homePanelLabel()}</button></p>`}
        <div id="feedback" role="status"><p class="hint">Loading the 3D builder…</p></div>
        ${side?`<strong>Download sidepieces (STL)</strong>
          <div class="side-set" role="group" aria-label="Download sidepieces">
            ${sideHands.map(([hand,label])=>`<button class="btn" data-hand="${hand}" aria-label="Download ${label} sidepiece STL" disabled>${icon('down',17)} ${label}</button>`).join('')}
          </div><p class="hint">${rowHint}.</p>`:
          `<button class="btn primary wide" id="download" disabled>${icon('down')} Download STL</button>`}
      </div>
      ${builderView(makerModes[kind][0])}
    </div>
    <div class="extra">
      <div><h2>${side?'Choosing a centerpiece':'Matching sidepieces'}</h2><p id="fit"></p><div id="sides"></div></div>
      <div><h2>Print &amp; install</h2><p id="install">${side?
        'Print on the broad side as exported. The wall tabs lie flat in XY. Fit the tabs into the sockets, insert the catches into the panel, then lower them into place.':
        'Print flat with the tabs against the bed. Face the front edge away from the panel and press both ends into the sidepiece arms.'} Test the fit before loading. Custom sizes have no rated load.</p>
        ${link('#reference/measurements','Dimensions and fit')}</div>
    </div></section>`;

  const stage=$('.viewport'),viewer=assemblyView(stage,'inspect',false,null,true);
  const controls=$('.controls'),inputs=all('input,select',controls);
  const buttons=all('#download,[data-hand]',controls),feedback=$('#feedback');
  const setPrintParts=easyPrintControls(kind);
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
    $('#model-title').textContent=d.title.replace('x','×')+(side?' · '+sideHands.find(([hand])=>hand===d.hand)[1]:'');
    const stats=[['Print size (mm)',d.extent.join(' × ')],...(side?
      [['Wall tabs',d.catches+' × '+d.tabThickness.toFixed(1)+' mm'],['Sockets',d.sockets]]:
      [['Tabs',d.tabs],rack?['Holes',d.holes.length]:['Opening',state.diameter+' mm']])];
    $('#stats').innerHTML=stats.map(([s,n])=>`<div><span>${s}</span><strong>${n}</strong></div>`).join('');
    const rows=rack?d.rows.map(r=>r.diameters.map(v=>Number(v.toFixed(2))).join(' · ')):[];
    if(rack){
      const mode=state.count===1?'One driver uses the largest hole size.':state.large===state.small?
        'All holes have the same diameter.':'Hole diameters step evenly between sizes.';
      const margin=Number((state.keepout-d.chamfer).toFixed(1));
      $('#clearance-note').textContent=mode+' Each opening has at least '+margin+' mm of flat space around the rim.';
    }
    const info=side?'Both panel patterns · 25.4 mm per unit.':
      `Use sidepieces with ${d.reach}-unit arms with the hooks ${d.width} slot interval${d.width===1?'':'s'} apart.`;
    feedback.innerHTML=`<p class="hint">${info}</p>`+
      (rack?`<details><summary>${rows.length} row${rows.length===1?'':'s'} · Hole sizes in mm</summary>${rows.map((r,i)=>`<p class="hint">Row ${i+1}${i===0?' (back)':''} · ${r}</p>`).join('')}</details>`:'')+
      (Math.max(...d.extent)>220?'<p class="warning">Check the print bed size before slicing. Keep the scale at 100%.</p>':'');
    if(side){
      const pair=state.hand==='center'?'The center sidepiece has sockets on both faces and adds one slot interval to the row. ':'';
      $('#fit').textContent=pair+`Choose a ${d.height}-row rear centerpiece.`+(d.reach?` A ${d.reach}-row horizontal centerpiece fills the reach of the arm.`:' Flat sidepieces hold the centerpiece against the panel.');
      const span=Number(location.hash.split('/')[3]);
      $('#sides').innerHTML=link('#builder/back/'+d.height+'x'+(Number.isInteger(span)&&span>0&&span<=(horizontal?31:14)?span:config.width),'Build a matching rear centerpiece');
      for(const b of buttons) b.classList.toggle('primary',b.dataset.hand===d.hand);
      setPrintParts({[d.hand]:d});
    }else{
      $('#fit').textContent=`Use 2×${d.reach} flat-ended L sidepieces with a 2×${d.width} rear centerpiece.`;
      showMatchingSides(2,d.reach,link('#builder/side/2x'+d.reach+'/'+d.width,'Customize sidepieces')+
        link('#builder/back/2x'+d.width,'Make the rear centerpiece'),sides=>setPrintParts({piece:d,...sides}));
    }
    $('.view-panel').classList.remove('invalid');
    for(const b of buttons)b.disabled=false;
  }
  function fail(error){
    if(rack) $('#clearance-note').textContent='';
    feedback.innerHTML=`<p class="warning">${esc(error.message)}</p>`;
    $('.view-panel').classList.add('invalid');
    $('#model-title').textContent=model?'Last valid size':'Invalid dimensions';
    $('#fit').textContent='Enter a valid size to see matching parts.';
    $('#sides').textContent='';
    for(const b of buttons)b.disabled=true;
  }
  function refresh(delay=0){
    clearTimeout(timer);
    setPrintParts(null);
    if(side){
      const flat=state.style==='flat', square=state.style==='square';
      $('#height').min=flat||state.style==='l'?1:2;
      $('#reach').closest('.step-field').hidden=flat;
      $('#arm-options').hidden=flat;
      $('#inverted').parentElement.hidden=square;
      $('#profile-hint').textContent=({flat:'Flat sidepiece with no arm. One socket per row on each mounting face.',l:'An open underside leaves room for hanging tools.',angle:'A diagonal web supports the arm. Choose at least two rows.',square:'A full side panel carries extra rows of arm sockets. Choose at least two rows.'})[state.style];
    }
    for(const el of inputs){
      if(el.type==='number'){
        el.previousElementSibling.disabled=el.valueAsNumber<=Number(el.min);
        el.nextElementSibling.disabled=el.valueAsNumber>=Number(el.max);
        el.setAttribute('aria-invalid',!el.validity.valid);
      }
    }
    if(!kernel)return;
    if(!side)$('#sides').replaceChildren();
    for(const b of buttons)b.disabled=true;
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
    span.innerHTML=rangeOptions(horizontal?31:14);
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
  for(const b of buttons)b.onclick=()=>{
    const hand=b.dataset.hand;
    downloadPart(!hand||hand===model.hand?model:DDDParts.make(kernel,{...state,hand}));
  };
  refresh();
  loadSolid().then(m=>{if(!closed){kernel=m;refresh();}}).catch(e=>{if(!closed)fail(e);});
  cleanup=()=>{closed=true;clearTimeout(timer);viewer?.dispose();};
  return makerModes[kind][0]+' builder';
}
