'use strict';

// Store each STL once, plus a print list with quantities. ZIP method 0
// keeps the binary STL bytes intact and requires no server or ZIP library.
function printArchive(entries){
  const table=Uint32Array.from({length:256},(_,v)=>{
    for(let i=0;i<8;i++)v=(v>>>1)^((v&1)?0xedb88320:0);
    return v;
  });
  const header=(...fields)=>{
    const buf=new DataView(new ArrayBuffer(fields.reduce((n,[size])=>n+size,0)));
    let off=0;
    for(const [size,value] of fields){
      if(size===2)buf.setUint16(off,value,true);else buf.setUint32(off,value,true);
      off+=size;
    }
    return buf.buffer;
  };
  const encoder=new TextEncoder(),body=[],directory=[];
  let offset=0,length=0;
  for(const [name,content] of entries){
    const path=encoder.encode(name);
    const data=typeof content==='string'?encoder.encode(content):new Uint8Array(content);
    let crc=0xffffffff;
    for(const byte of data)crc=(crc>>>8)^table[(crc^byte)&255];
    const common=[[2,20],[2,0x800],[2,0],[2,0],[2,33],[4,~crc],
      [4,data.length],[4,data.length],[2,path.length],[2,0]];
    const local=header([4,0x04034b50],...common);
    const central=header([4,0x02014b50],[2,20],...common,[2,0],[2,0],[2,0],[4,0],[4,offset]);
    body.push(local,path,data);
    directory.push(central,path);
    offset+=local.byteLength+path.length+data.length;
    length+=central.byteLength+path.length;
  }
  const end=header([4,0x06054b50],[2,0],[2,0],[2,entries.length],[2,entries.length],[4,length],[4,offset],[2,0]);
  return new Blob([...body,...directory,end],{type:'application/zip'});
}

async function storageArchive(kit){
  async function asset(path){
    const r=await fetch(path,{signal:AbortSignal.timeout(20000)});
    if(!r.ok)throw new Error('Kit asset unavailable');
    return r.arrayBuffer();
  }
  const [license,pin]=await Promise.all([asset('LICENSE'),kit.locking?asset('kits/8mm%20Lock%20Pin.stl'):null]);
  const entries=[['PRINT LIST.txt',kit.notes],['LICENSE.txt',license]];
  for(const [key,part] of Object.entries(kit.prints)){
    if(key!=='center')entries.push([part.name,DDD.stl(part.vertices)]);
  }
  if(pin)entries.push(['8mm Lock Pin.stl',pin]);
  return printArchive(entries);
}

const storageState={
  gridfinity:{wide:3,deep:2,height:2,magnets:true,screws:true,locking:true,reach:0,span:0},
  honeycomb:{height:4,span:4}
};

function storageBuilder(kind){
  const shelf=kind==='gridfinity', system=systemFor(kind), state=storageState[kind];
  const preset=location.hash.split('/')[2]?.match(/^(\d+)x(\d+)$/);
  if(preset){
    const [,a,b]=preset.map(Number);
    Object.assign(state,shelf?{wide:a,deep:b,span:0,reach:0}:{height:a,span:b});
  }
  const {field,pick,toggle}=makerFields(state);
  const spanMax=()=>horizontal?31:14, wideMax=()=>horizontal?18:8;
  const partLabel=shelf?'Shelf':'Tile';
  main.innerHTML=`<section class="wrap page builder storage-maker">
    ${builderIntro(kind)}
    <div class="workspace">
      <div class="controls maker">
        <div class="label-line"><strong>Panel pattern</strong><a class="inline" href="#reference/panels">How to tell</a></div>
        ${panels()}
        ${shelf?`<div class="pair">${field('Cells wide','wide',1,wideMax())}${field('Cells deep','deep',1,4)}</div>
          ${toggle('magnets','Magnet pockets (Ø6.5 × 2.4 mm)')}
          ${toggle('screws','Countersunk screw holes (Ø3.5 mm)')}
          <label class="step-field" for="height">Sidepiece height
            <select name="height" id="height">${Array.from({length:7},(_,i)=>{
              const height=i+2, hooks=Math.ceil(height/2);
              return `<option value="${height}" ${state.height===height?'selected':''}>${height} rows · ${hooks} ${hooks===1?'hook':'hooks'} per sidepiece</option>`;
            }).join('')}</select>
          </label>
          <strong>Rear centerpiece</strong>
          ${choices('Rear centerpiece',[['locking','Locking','lock'],['plain','Plain','front']],state.locking?'locking':'plain','back-type')}
          <details class="frame-options"><summary>Fit existing sidepieces</summary>
            <p class="hint">Auto uses the smallest frame that fits your grid. For existing sidepieces, set their reach and the span between hook columns.</p>
            <div class="pair">${pick('Reach','reach',8)}${pick('Span','span',spanMax())}</div>
          </details>`:`<div class="pair">${field('Height','height',1,8)}${field('Span','span',2,spanMax())}</div>
          <p class="hint">Height counts rows of wall slots. Span counts the intervals between the hooks. Hexagons keep the standard spacing for HSW inserts.</p>`}
        ${tabControl()}
        <div id="feedback" role="status"></div>
        <button id="storage-zip" class="btn primary wide" disabled>${icon('down')} Download kit ZIP</button>
        <button id="download" class="btn wide" disabled>${icon('down')} Download ${partLabel.toLowerCase()} STL</button>
        <p class="hint" id="zip-note" role="status"></p>
      </div>
      ${builderView(makerModes[kind][0])}
    </div>
    <div class="extra">
      <div><h2>Matching parts</h2>
        <p id="fit"></p><div id="sides"></div>
      </div>
      <div><h2>Print &amp; install</h2>
        <p>Print flat as exported at 100% scale. ${shelf?'The bin recesses face up.':'The side against the print bed goes against the panel.'}</p>
        <ol class="sequence" id="storage-steps"></ol>
        <div class="system-sources">${link('#home/'+kind,'How '+system.name+' works')}${link('#parts/'+kind,'Browse existing '+system.unit)}</div>
      </div>
    </div>
  </section>`;
  const stage=$('.viewport'),controls=$('.maker'),buttons=[$('#storage-zip'),$('#download')];
  const [zip,download]=buttons,feedback=$('#feedback'),notice=$('#zip-note');
  if(location.protocol==='file:'){
    zip.hidden=true;
    download.classList.add('primary');
    notice.textContent='Individual STLs work offline. Open the hosted site for a single ZIP.';
  }
  stage.insertAdjacentHTML('afterend',choices('Storage view',[['part',partLabel],['whole','Assembled'],['parts','Exploded']],'whole','storage-view'));
  const viewer=assemblyView(stage,'storage',false,null,true);
  const inputs=all('input,select',controls);
  const setPrintParts=easyPrintControls(kind);
  let kernel,pin,kit,scene,previous,job,closed=false,mode='whole',busy=false;
  function unavailable(){
    $('.plan',stage).textContent='3D preview unavailable. Download the STL to view it in a slicer.';
    $('canvas',stage).hidden=$('.view-tools',stage).hidden=$('#storage-view').hidden=true;
  }
  if(!viewer)unavailable();
  stage.addEventListener('unavailable',unavailable);

  function display(){
    if(!scene||!viewer)return;
    if(mode==='part'){
      viewer.replace({parts:scene.parts,angles:shelf?[-20,47]:[-18,12],
        scenes:{storage:[['piece','white',[0,0,0],[0,0,0]]]}});
    }else viewer.replace(scene);
    viewer.show('storage',mode==='parts');
  }
  selectChoice('storage-view',value=>{
    const swap=mode==='part'||value==='part';
    mode=value;
    if(swap)display();else viewer?.show('storage',mode==='parts');
  });

  function printButton(id,label){
    return `<button class="btn" data-generate="${id}">${icon('down',17)} ${label} STL</button>`;
  }
  function showKit(){
    const {piece:d,left:{height}}=kit.prints;
    const {span,rows,extent,centers}=d;
    $('#model-title').textContent=d.title;
    const stats=[[partLabel+' size (mm)',extent.join(' × ')],[shelf?'Cells':'Sockets',centers.length],['Prints',kit.count]];
    $('#stats').innerHTML=stats.map(([key,value])=>`<div><span>${key}</span><strong>${value}</strong></div>`).join('');
    const spec=shelf?`${rows}×${span} frame · ${height}×${rows} angle sidepieces · ${height}×${span} rear centerpiece`:`${centers.length} sockets · ${rows}×0 flat sidepieces`;
    feedback.innerHTML=`<p class="hint">${spec}</p>`+
      (Math.max(...extent)>220?'<p class="warning">Check the full footprint against your print bed. Keep the scale at 100%.</p>':'');
    $('#fit').textContent=shelf?`Use left and right ${height}×${rows} angle sidepieces and a ${height}×${span} ${kit.locking?'locking':'plain'} rear centerpiece.${kit.locking?' Print two lock pins.':''}`:
      `Use left and right ${rows}×0 flat sidepieces. The tile spans ${span} intervals. No rear centerpiece or pins are needed.`;
    $('#sides').innerHTML=`<div class="side-set" role="group" aria-label="Matching sidepieces">${sideHands.map(([key,name])=>printButton(key,name)).join('')}</div>
      <p class="hint">${rowHint}. The single-bay kit leaves out the center sidepiece.</p>
      ${shelf?printButton('back','Rear centerpiece'):''}
      ${kit.locking?`<a href="kits/8mm%20Lock%20Pin.stl" class="btn" download>${icon('down',17)} Lock pin STL</a>`:''}`;
    $('#storage-steps').innerHTML=kit.steps.map(line=>`<li>${line}</li>`).join('');
    $('.view-panel').classList.remove('invalid');
    zip.disabled=busy;
    download.disabled=false;
    setPrintParts({...kit.prints,...(kit.locking?{pin:'kits/8mm%20Lock%20Pin.stl'}:{})});
  }

  function invalid(message){
    feedback.innerHTML=`<p class="warning">${esc(message)}</p>`;
    $('.view-panel').classList.add('invalid');
    $('#model-title').textContent=scene?'Last valid size':'Invalid dimensions';
    $('#fit').textContent='Enter a valid size to see matching parts.';
    $('#storage-steps').replaceChildren();
  }
  function generate(){
    const c={...state,kind,panel:panel()};
    for(const el of inputs)c[el.name]=el.type==='checkbox'?el.checked:el.type==='number'?el.valueAsNumber:Number(el.value);
    try{
      const key=[kind,c.panel,c.span,shelf?null:c.height,c.wide,c.deep,c.magnets,c.screws,c.reach].join('/');
      const piece=previous?.key===key?previous.piece:DDDStorage.make(kernel,c);
      const result=DDDStorage.kit(kernel,c,piece);
      const nextScene=DDDStorage.assembly(result,horizontal,pin);
      previous={key,piece};
      kit=result;
      scene=nextScene;
      Object.assign(state,c);
      display();
      showKit();
    }catch(error){invalid(error.message);}
  }
  function refresh(delay=0){
    clearTimeout(job);
    setPrintParts(null);
    kit=null;
    for(const button of buttons)button.disabled=true;
    $('#sides').replaceChildren();
    for(const el of inputs)if(el.type==='number'){
      el.previousElementSibling.disabled=el.valueAsNumber<=Number(el.min);
      el.nextElementSibling.disabled=el.valueAsNumber>=Number(el.max);
      el.setAttribute('aria-invalid',!el.validity.valid);
    }
    if(!kernel)return;
    if(delay)job=setTimeout(generate,120);else generate();
  }
  for(const el of inputs){
    el.oninput=()=>{
      if(el.id==='tabThickness')makerState.side.tabThickness=Number(el.value);
      refresh(el.type==='number'?120:0);
    };
    if(el.type==='number')for(const button of all('button',el.parentElement)){
      button.onclick=()=>{
        if(button.dataset.step==='1')el.stepUp();else el.stepDown();
        refresh();
      };
    }
  }
  onPanel(()=>{
    if(shelf){
      $('#wide').max=wideMax();
      const span=$('#span'),selected=Number(span.value);
      span.innerHTML=rangeOptions(spanMax());
      span.value=selected<=spanMax()?selected:0;
    }else $('#span').max=spanMax();
    refresh();
  });
  if(shelf)selectChoice('back-type',v=>{state.locking=v==='locking';refresh();});
  download.onclick=()=>downloadPart(kit.prints.piece);
  $('#sides').onclick=e=>{
    const btn=e.target.closest('[data-generate]');
    if(kit&&btn)downloadPart(kit.prints[btn.dataset.generate]);
  };
  zip.onclick=async()=>{
    const snapshot=kit,pattern=state.panel;
    busy=zip.disabled=true;
    notice.textContent='Packing STLs and assembly steps…';
    try{
      const archive=await storageArchive(snapshot);
      if(!closed){
        const {piece,left}=snapshot.prints;
        const sides=piece.shelf&&left.height!==2?` - ${left.height}-row sidepieces`:'';
        const floor=piece.floor?' - '+piece.floor:'';
        saveBlob(archive,piece.title.replaceAll('×','x')+floor+sides+' - '+(snapshot.locking?pattern+' locking':'kit')+'.zip');
        notice.textContent='';
      }
    }catch{
      notice.textContent='Kit download failed. Try again or use the individual STLs below.';
    }finally{busy=false;zip.disabled=!kit;}
  };
  feedback.innerHTML='<p class="hint">Building the model…</p>';
  refresh();
  Promise.all([loadSolid(),shelf?guideMesh(guideModels.parts['8mm Lock Pin.stl']):null])
    .then(([solid,p])=>{if(!closed){kernel=solid;pin=p;refresh();}})
    .catch(()=>{if(!closed)invalid('Unable to load the model. Reload the page to try again.');});
  cleanup=()=>{closed=true;clearTimeout(job);viewer?.dispose();};
  return makerModes[kind][0]+' builder';
}
