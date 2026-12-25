'use strict';
const selection = {q:'',family:'All',group:'',height:'',span:'',page:0,view:'grid'};
const printableCommunity='https://www.printables.com/search/models?q=tag%3Adddwallcontrol';
// New and revised tool hooks in 7436be3. Counts are loose rectangular pins
// per holder, measured at both ends. A zero indicates integrated tabs.
const recentSeries='New tool holders';
const holderConnectors=new Map([
  ["1x2 Wera Zyklop 8000 C 1-2in Comfort Ratchet.stl",0],
  ["1x2 14in Saw Blade.stl",0],
  ["1x2 3x 14in Saw Blades.stl",0],
  ["1x2 INBUS Flow 73424 Ratcheting Screwdriver.stl",2],
  ["1x3 Clockwork 300mm Calipers.stl",2],
  ["1x3 Mitutoyo 500-196-30 Calipers.stl",2],
  ["1x4 Mitutoyo 500-785 Super Calipers.stl",2],
  ["1x4 Mitutoyo QuantuMike 0-1in.stl",0],
  ["1x5 Mitutoyo QuantuMike 1-2in.stl",0],
  ["1x5 PB Swiss 8242.RB 4x Phillips.stl",0],
  ["1x5 PB Swiss Metric Hex 2.5-2-1.5-1.27-0.89-0.71.stl",0],
  ["1x5 Wiha 70486 SAE Nut Setter Set.stl",0],
  ["1x5 Wiha 70487 Metric Nut Setter Set.stl",0],
  ["1x6 PB Swiss 8440.RB 6x Torx.stl",0],
  ["1x6 PB Swiss Metric Hex 8-6-5-4-3.stl",0],
  ["1x7 PB Swiss 8240.RB 6x Slotted.stl",0],
  ["1x2 Bosch GSD4V-35 Electric Screwdriver.stl",0],
  ["1x2 Klein Tools 2x Flip Socket.stl",0],
  ["1x2 Klein Tools 32313HD Ratcheting Screwdriver.stl",2],
  ["1x2 Klein Tools 32910 Ratchet Handle.stl",2],
  ["1x2 Nepros neXT NBR390X 3-8in Ratchet.stl",2],
  ["1x2 Titan 11332 Swivel Head Nano Ratchets.stl",0],
  ["2x2 Dalluge 21oz Curved Handle Framing Hammer.stl",0],
  ["2x2 DeWalt DWPW3000 Pressure Washer.stl",4],
  ["2x4 DeWalt DCD803 Installation Driver 2x Attachments.stl",0],
  ["2x2 DeWalt DCD803 Installation Driver Single Attachment.stl",0],
  ["2x2 ToughBuilt TB-H4S2-03 Reload Utility Knife.stl",0],
  ["2x3 DeWalt DCD803 Installation Driver.stl",0],
  ["2x3 DeWalt DCF850 1-4in Impact Driver.stl",0],
  ["2x3 Wera 950-9 Hex-Plus Multicolour Imperial 3 L Key Set.stl",0],
  ["3x2 Craftsman V20 Charger CMCB204-CK.stl",0],
  ["2x3 FOTRIC TK5 Thermal Imager.stl",0],
  ["3x3 DeWalt DCS571 4.5in Circular Saw.stl",0],
  ["3x5 DeWalt DCM200 Bandfile.stl",0],
  ["4x3 DeWalt DCE592B GRABO Lifter.stl",0],
  ["2x5 DeWalt DCB112 12-20V Charger.stl",0],
  ["3x5 xTool S1 2W IR Laser Module.stl",0],
  ["3x5 xTool S1 40W Blue Laser Module.stl",0],
  ["3x5 xTool S1 Laser Module.stl",0],
  ["2x6 xTool RA2 Pro Stepper Base.stl",0],
  ["1x2 Proto J9323 Ratcheting Screwdriver.stl",0],
]);
const saved = new Set();
const generatedSpacer='Centerpieces/Locking_spacer/3x14 Locking Spacer.stl';
const seriesName = file => file.split('/').slice(1,-1).join('/').replaceAll('_',' ')
  .replace('Locking spacer for horizontal Wall Control','Horizontal locking spacers')
  .replace(/^Locking spacer$/,'Vertical locking spacers');
const partSize = name => name.match(/^(\d+(?:\.\d+)?)x(\d+(?:\.\d+)?)(?=\s|_|-)/i);
const byNumber = (a,b) => a.localeCompare(b,'en',{numeric:true});
const normalizePart = s => s.toLowerCase().replaceAll('×','x').replace(/[_/.-]/g,' ').replace(/(\d)\s*x\s*(?=\d)/g,'$1x');
const preview = item => 'assets/parts/'+item.index+'.webp';
// Keep disk names and paths intact. A slash is only valid in the displayed size.
const displayPart = text => text.replace(/\b3-8\b/g,'3/8')
  .replace(/\b(1-2|1-4|3-8)in\b/g,(_,size)=>size.replace('-',/QuantuMike/.test(text)?'–':'/')+' in')
  .replace('0-1in','0–1 in').replace('Wera 950-9 ','Wera 950/9 ');

function libraryEntries() {
  try {
    for(const name of JSON.parse(read('saved')||'[]')) if(catalog.includes(name)) saved.add(name);
  } catch {}
  const featured = [
    '2x4 10x 10mm Screwdriver Holder','2x2 L Bracket Flat Left',
    horizontal?'2x3 Locking Spacer for horizontal Wall Control':'2x3 Locking Spacer','2x2_milwaukee_M12_battery_x1',
    '2x2 30mm U hook','2x3 Spacer clip-on','2x2 Angle Bracket Flat Right','Quickhook 2in Medium',
    '2x0 Flat Right','8mm Lock Pin','4x10x8mm Pin','2x4 Spacer perforated'
  ].map(n=>n+'.stl');
  return catalog.map((file,index)=>{
    const name=filename(file);
    const size=partSize(name);
    const family=file.split('/')[0], series=seriesName(file);
    const title=displayPart(name.slice(size?.[0].length||0,-4)).replaceAll('_',' ').trim()
      .replace(/^milwaukee /i,'Milwaukee ').replace(/^10x 10mm Screwdriver Holder$/,'Screwdriver rack · 10 mm');
    const featuredIndex=featured.indexOf(name);
    const rank=featuredIndex<0 || (name.includes('Pin.stl') && family!=='Accessories')?1000:featuredIndex;
    return {file,index,name,family,series,title,rank,height:size?.[1]||'',span:size?.[2]||'',
      terms:normalizePart(file+' '+title+' '+series+' '+productTerms(file)+(family==='Centerpieces'?' center piece':'')+(family==='Sidepieces'?' side piece':'')+(/ Center *\.stl$/.test(file)?' middle row connector':''))};
  }).sort((a,b)=>a.rank-b.rank || byNumber(a.name,b.name));
}
const relatedGuide = item => builds.find(b=>buildList(b,horizontal).some(p=>p.file===item.file));
function description(item) {
  const {file,family,name,series,height,span}=item;
  if(name==='1x2 Wera 3-8 Zyklop Ratchet.stl') return 'Set the head of the 3/8-inch Zyklop ratchet into the rounded pocket with the handle hanging down. The preview shows the mounted position. The STL opens upside down for printing.';
  if(name.includes('DeWalt DCF923 ')) return 'The DCF923 is a 3/8-inch impact wrench. The cradle holds the head with the handle pointing down. Use the guide to choose the locking spacer for your panel.';
  if (holderConnectors.has(name)) {
    const pins=holderConnectors.get(name);
    const width=`Space the sidepieces ${span} slot intervals apart.`;
    if (pins) {
      const orientation=name.endsWith(' Calipers.stl')?'Face the flat print-bed side toward the wall. ':'';
      return `${orientation}${width} Print ${pins} rectangular connector pins and fit ${pins/2} into each end before pressing on the sidepieces.`;
    }
    const row=height==='1'?'one built-in tab':height+' built-in tabs';
    return `${width} Match the ${row} on each end to the sockets in the sidepieces. No separate connector pins are needed.`;
  }
  if (series==='Gridfinity') {
    const grid=name.match(/Frame (\d+)x(\d+)/);
    return `The frame holds ${grid[1]}×${grid[2]} Gridfinity cells. Mount it across bracket arms with ${height} socket rows and space the hooks ${span} intervals apart. Face the stepped recesses up.`;
  }
  if (series==='Honeycomb Storage Wall') return `Use ${height}×0 flats with the hooks ${span} slot intervals apart. Fit Honeycomb Storage Wall accessories to the front. The size describes the Wall Control mounting grid.`;
  if(file===generatedSpacer) return 'This vertical spacer spans 14 slot intervals. Allow 361 × 76 mm on the print bed, including the 3.9 mm tabs. Seat the sidepieces and thread an 8 mm lock pin into any of the 42 holes that line up with the panel.';
  if (name==='3x1 Halder Secural.stl') return 'The saddle spans three slot intervals and has two tabs per end despite the 3×1 filename. Use a 2×3 back spacer with two-unit arms.';
  if (name==='1x3 Chinese Digital Calipers 150mm.stl') return 'The cradle has one connector socket per end. Use two rectangular pins in total. Select the panel pattern in the guide to get the matching brackets.';
  if (name.startsWith('1x3 Knipex 3x Pliers Wrench')) return 'This block has two sockets per end. Pair it with two-row flat sidepieces and four loose pins.';
  if (name==='4x10x8mm Pin.stl') return 'Use one pin per pair of empty sockets. Printing the pins separately keeps overhanging tabs off centerpieces that need a different bed orientation.';
  if (name==='8mm Lock Pin.stl') return 'Use a ¼-inch square drive to thread this pin through a locking spacer. The tip engages a round hole in the steel after you seat the hooks.';
  if (name==='Wall Control Panel Model.stl' || name.includes('thread model')) return 'A reference model for designing and checking custom parts.';
  if (series.includes('locking spacers')) return `Use with a ${series.startsWith('Horizontal')?'horizontal':'vertical'} panel and the DDD 8 mm lock pin. This part has integral side tabs. Choose sidepieces ${span} slot interval${span==='1'?'':'s'} apart.`;
  if (/^Spacer (blank flush|clip-on)/.test(series)) return `Use ${2*Number(height)} loose connector pins, ${height} per side. The separate pins let the centerpiece print flat without supports.`;
  if (name==='2x4 10x 10mm Screwdriver Holder.stl') return 'Mount the taller row of holes toward the wall, with the flat face underneath. The rack spans four slot intervals. Add a perforated spacer between the two uprights.';
  if (name==='2x2_milwaukee_M12_battery_x1.stl') return 'Face the pocket opening up. Fit two separate connector pins into each end, then press on the flat sidepieces.';
  if (series==='Spacer blank' || series==='Spacer perforated') return 'The tabs are built in. Use this as a back between upright sidepieces, or fit it across bracket arms with enough reach to support both ends.';
  if (family==='Centerpieces' && height) return `The nominal size is ${height} high by ${span} across. For a horizontal rack, match the bracket reach to the first number. Check the sides for built-in tabs or rectangular sockets before printing.`;
  if (family==='Sidepieces' && series==='Retainers') return 'Use a retainer to stabilize a standalone sidepiece. Match the height and check the panel pattern on locking variants.';
  if (family==='Sidepieces' && height) return `The nominal size is ${height} high with ${span==='0'?'no projecting arm':span+' units of reach'}. ${/ Center *\.stl$/.test(name)?'Use this Center sidepiece between two adjacent bays.':'Check that the sockets face the centerpiece when assembled.'}`;
  if (name.includes('Quickhook')) return 'Quickhooks are a separate two-piece system. Match the hook with a press-fit retainer. The lockable version also takes a lock peg.';
  return 'Inspect the part and check its mating features before printing.';
}

// Limit suggestions to a known recipe or a standard upright spacer.
// A filename with matching digits alone does not establish compatibility.
function companions(item,guide) {
  const {height,series,name,file}=item;
  if (guide && !file.startsWith('Accessories/')) {
    return {label:'Also in the '+guide.title+' kit',
      parts:buildList(guide,horizontal).filter(part=>part.file!==file)};
  }
  const pins=holderConnectors.get(name);
  if (pins) return {label:'Separate connectors',parts:[{file:'Accessories/4x10x8mm Pin.stl',quantity:pins}]};
  if (height && (/^Spacer /.test(series) || series.includes('locking spacers'))) {
    const parts=['Left','Right'].map(side=>({
      file:'Sidepieces/Flats/'+height+'x0 Flat '+side+'.stl',quantity:1
    }));
    if (series.includes('locking spacers')) parts.push({file:'Accessories/8mm Lock Pin.stl',quantity:1});
    if (/^Spacer (blank flush|clip-on)/.test(series)) {
      parts.push({file:'Accessories/4x10x8mm Pin.stl',quantity:2*Number(height)});
    }
    return {label:'For a single upright spacer',parts};
  }
  if (/^Quickhook (\d+in|Lockable)/.test(name)) {
    const mate=name.includes('Lockable')?'Quickhook Lock Peg':'Quickhook Retainer';
    return {label:'Pairs with',parts:[{file:'Quickhooks/'+mate+'.stl',quantity:1}]};
  }
}

// Classic scripts keep the geometry available from a file URL. Load only
// the currently visible previews and retain a small cache across filters.
const partRequests=new Map();
function partGeometry(index,extent,a,e,tone,count,encoded) {
  const request=partRequests.get(index);
  if(!request) return;
  request.received=true;
  request.resolve(inflateMesh(encoded).then(buffer=>{
    const xyz=Float32Array.from(new Int16Array(buffer,0,count*3),n=>n/590);
    // Odd vertex counts can put 32-bit indices on a two-byte boundary.
    const faces=count<65536?new Uint16Array(buffer,count*6):new Uint32Array(buffer.slice(count*6));
    return {...singleModel({xyz,faces},tone,[-a,e]),extent};
  }));
}
function partModel(index) {
  if (partRequests.has(index)) return partRequests.get(index).promise;
  const entry={};
  entry.promise=new Promise((resolve,reject)=>{
    entry.resolve=resolve;
    const script=document.createElement('script');
    script.src='assets/parts/'+index+'.js';
    script.onerror=()=>{script.remove();partRequests.delete(index);reject(new Error('Part unavailable'));};
    script.onload=()=>{
      script.remove();
      entry.ready=true;
      if (!entry.received) reject(new Error('No part geometry'));
      for (const [key,item] of partRequests) {
        if(partRequests.size<=28) break;
        if(item.ready) partRequests.delete(key);
      }
    };
    document.head.append(script);
  });
  partRequests.set(index,entry);
  return entry.promise;
}

function inspectPart(item,entries) {
  const {file,title,name,height,span}=item;
  const guide=relatedGuide(item);
  const pairing=companions(item,guide);
  const matches=pairing?.parts.filter(next=>catalog.includes(next.file));
  const opposite=file.replace(/(Left|Right)\.stl$/,hand=>hand==='Left.stl'?'Right.stl':'Left.stl');
  const variants=sideVariants(file);
  const mates=(variants.center?[variants.left,variants.right]:[opposite])
    .filter(next=>next && file!==next && catalog.includes(next) && !matches?.some(m=>m.file===next));
  const sideFile=item.family==='Sidepieces'?file:matches?.find(m=>m.file.startsWith('Sidepieces/'))?.file;
  const frame=name.match(/Gridfinity Frame (\d+)x(\d+)/);
  const github=repo+'/blob/'+revision+'/'+file.split('/').map(encodeURIComponent).join('/');
  const dialog=document.createElement('dialog');
  dialog.className='inspect';
  dialog.setAttribute('aria-labelledby','inspection-title');
  dialog.innerHTML=`<div class="label-line"><h2 id="inspection-title">${height?height+'×'+span+' ':''}${esc(title)}</h2>
    <button class="icon-btn" aria-label="Close part" data-close>${icon('close')}</button></div>
    <div class="inspect-content">
      <div>
        <div class="model-stage blueprint">
          ${assemblyTools()}
          <div class="model-frame"><div class="part-still"><img src="${preview(item)}" alt="${esc(title)}"></div>${orbitCanvas}</div>
        </div>
        <p class="hint" role="status">Loading the 3D model…</p>
        ${matches?.length?`<div class="matches"><strong>${esc(pairing.label)}</strong>
          ${matches.map(next=>`<button data-match="${catalog.indexOf(next.file)}"><b>${next.quantity}×</b> ${esc(displayPart(filename(next.file).slice(0,-4).replaceAll('_',' ')))} ${icon('right',16)}</button>`).join('')}
        </div>`:''}
        ${centerOption(sideFile,true)}
      </div>
      <div class="part-info">
        <b>${esc(item.family)}${item.series?' / '+esc(item.series):''}</b>
        <p>${esc(description(item))}</p>
        ${toolPanel([file])}
        ${storageSystems.filter(s=>item.series===s.series).map(s=>link('#home/'+s.id,'How '+s.name+' works')).join('')}
        <p class="source-name">STL file · ${esc(name)}</p>
        ${kitRepairs[file]?`<p>${repairNote(file)}</p><a class="btn primary" href="${kitFile(file)}" download>${icon('down')} Download print copy</a>`:''}
        <a href="${originalFile(file)}" data-original download class="btn${kitRepairs[file]?'':' primary'}">${icon('down')} Download ${kitRepairs[file]?'pre-repair ':''}STL</a>
        ${frame?link('#builder/gridfinity/'+frame[2]+'x'+frame[1],'Customize this shelf'):''}
        ${item.series==='Honeycomb Storage Wall'?link('#builder/honeycomb/'+height+'x'+span,'Customize this tile'):''}
        ${file===generatedSpacer?link('#builder/3x14','Customize this spacer'):''}
        ${/^Sidepieces\/(Flats|L_brackets|Angle_brackets|Square_brackets)\//.test(file)?link('#builder/side','Design a sidepiece'):''}
        ${item.series==='U hooks'?link('#builder/hook','Size a single U-hook'):''}
        ${/Screwdriver (Holder|rack)/i.test(name)?link('#builder/drivers','Lay out a screwdriver rack'):''}
        ${guide?link('#build/'+guide.id,guide.title+' build guide'):''}
        ${mates.map(next=>`<button class="link" data-match="${catalog.indexOf(next)}">See matching ${next.endsWith('Left.stl')?'Left':'Right'} side ${icon('arrow',17)}</button>`).join('')}
        ${variants.center===file?link('#reference/rows','See how to join a row'):''}
        <a class="link" href="${github}" target="_blank" rel="noopener">View on GitHub ${icon('external',17)}</a>
      </div>
    </div>`;
  main.append(dialog);
  const controller=new AbortController();
  const stage=$('.model-stage',dialog), note=$('[role=status]',dialog);
  function unavailable() { note.textContent='3D view unavailable. Showing a rendered preview.'; }
  stage.addEventListener('unavailable',unavailable);
  let blob;
  const viewer=assemblyView(stage,'inspect',false,async()=>{
    const model=await partModel(item.index);
    const extent=model.extent;
    note.textContent='Print dimensions · '+extent.map(n=>Number(n.toFixed(2))).join(' × ')+' mm';
    return model;
  });
  if(!viewer) unavailable();
  const download=$('[data-original]',dialog);
  download.onclick=async e=>{
    e.stopPropagation();
    e.preventDefault();
    if (download.getAttribute('aria-busy')) return;
    download.setAttribute('aria-busy','true');
    try {
      if(!blob) {
        const response=await fetch(originalFile(file),{signal:controller.signal});
        if(!response.ok) throw new Error();
        blob=await response.blob();
      }
      saveBlob(blob,name);
    } catch {note.innerHTML=`Check your connection or <a href="${originalFile(file)}" target="_blank" rel="noopener">open the STL directly</a>.`;}
    finally {download.removeAttribute('aria-busy');}
  };
  // close events are queued. Release this model and its title before
  // opening the companion dialog, even if no frame has been drawn yet.
  function dismiss(){
    dialog.onclose=null;
    if(dialog.open)dialog.close();
    controller.abort();
    viewer?.dispose();
    dialog.remove();
  }
  dialog.onclose=dismiss;
  $('[data-close]',dialog).onclick=dismiss;
  all('[data-match]',dialog).forEach(button=>button.onclick=()=>{
    dismiss();
    inspectPart(entries.find(x=>x.index===Number(button.dataset.match)),entries);
  });
  all('a[href^="#"]',dialog).forEach(a=>a.onclick=dismiss);
  dialog.showModal();
}

function library(seriesId) {
  const search=selection;
  const system=systemFor(seriesId);
  const series=seriesId==='new'?recentSeries:system?.series;
  if(series) Object.assign(search,{q:'',family:'Centerpieces',group:series,height:'',span:'',page:0});
  else if (search.group===recentSeries) Object.assign(search,{family:'All',group:'',page:0});
  const entries=libraryEntries();
  const types=['All','Centerpieces','Sidepieces','Quickhooks','Accessories','Saved'];
  const desc={
    All:'Start with a centerpiece for the tool you want to hold. Drag to rotate a part or select it to see dimensions.',
    Centerpieces:'The first number is height, or depth on a shelf. The second sets the span between your sidepieces.',
    Sidepieces:'Use Left and Right at the ends and a Center between bays. The numbers give height and arm reach.',
    Quickhooks:'Pair a lightweight hook with its retainer. These fit directly into the panel without a centerpiece.',
    Accessories:'Find the rectangular connector pins, threaded lock pin, retainers and design references.',
    Saved:'Your shortlist is saved in this browser. Select a bookmark again to remove a part.'
  };
  let grid=search.view==='grid',clearCards;
  const filter=(id,label)=>`<select aria-label="${label}" id="${id}"></select>`;
  main.innerHTML=`<section class="wrap page library">
    <div class="library-head">
      <div><h1>Parts library</h1><p>Browse ${catalog.length} original and contributed STLs. Need a full set? <a href="#guides">Open build guides</a></p></div>
      <a href="${printableCommunity}" class="btn" target="_blank" rel="noopener">More on Printables ${icon('external',18)}</a>
    </div>
    <div class="system-links"><strong>Explore</strong>${link('#parts/new',recentSeries)}${storageSystems.map(s=>link('#home/'+s.id,s.name)).join('')}</div>
    <div class="families" role="group" aria-label="Part type"></div>
    <p class="family-hint"></p>
    <div class="filters">
      <label class="search">${icon('search',22)}<input aria-label="Search parts" type="search" placeholder="Search tools, part names or sizes" value="${esc(search.q)}"></label>
      <button id="mobile-filter" aria-expanded="false" class="inline" aria-controls="more-filters">Filter by series and size</button>
      <div id="more-filters">${filter('group','Series')}${filter('height-filter','Nominal height')}${filter('span-filter','Width or reach')}</div>
    </div>
    <div class="label-line">
      <strong id="found" aria-live="polite"></strong>
      <button class="link" id="clear">Clear filters</button>
      <div class="layout-switch" role="group" aria-label="Library layout">
        <button data-layout="grid" aria-label="Grid view" title="Grid view">${icon('grid')}</button>
        <button data-layout="list" aria-label="List view" title="List view">${icon('list')}</button>
      </div>
    </div>
    <div id="results"></div><div class="pages"></div>
    <div class="callout"><div><h3>See what other makers have built</h3><p>Find more designs tagged <b>#dddwallcontrol</b> on Printables.</p></div><a class="btn" href="${printableCommunity}" target="_blank" rel="noopener">Community models ${icon('external',17)}</a></div>
  </section>`;
  function inType(item,category=search.family) {
    return category==='All'||(category==='Saved'?saved.has(item.file):item.family===category);
  }
  function setup() {
    $('.families').innerHTML=types.map(type=>`<button aria-pressed="${search.family===type}" data-type="${type}">${type==='Saved'?icon('bookmark',17):''}${type==='All'?'All parts':type}<span>${entries.filter(item=>inType(item,type)).length}</span></button>`).join('');
    $('.family-hint').textContent=desc[search.family];
    const current=entries.filter(item=>inType(item));
    for (const [id,field,prop,caption] of [
      ['group','group','series','All series'],['height-filter','height','height','Any height'],
      ['span-filter','span','span',search.family==='Centerpieces'?'Any width':search.family==='Sidepieces'?'Any reach':'Width or reach']
    ]) {
      const options=[...new Set(current.map(item=>item[prop]).filter(Boolean))].sort(prop==='series'?byNumber:(a,b)=>Number(a)-Number(b));
      if (field==='group' && current.some(item=>holderConnectors.has(item.name))) options.unshift(recentSeries);
      if (!options.includes(search[field])) search[field]='';
      const el=$('#'+id);
      el.disabled=!options.length;
      const prefix=field==='height'?'Height · ':field==='span'?(search.family==='Sidepieces'?'Reach · ':search.family==='Centerpieces'?'Width · ':'Span · '):'';
      el.innerHTML=`<option value="">${caption}</option>`+options.map(s=>`<option value="${esc(s)}" ${search[field]===s?'selected':''}>${prefix}${esc(s)}</option>`).join('');
      el.onchange=e=>{search[field]=e.target.value;update();};
    }
  }
  function filterLabel() {
    const button=$('#mobile-filter');
    const filterCount=[search.group,search.height,search.span].filter(Boolean).length;
    button.textContent=(button.getAttribute('aria-expanded')==='true'?'Hide filters':'Filter by series and size')+(filterCount?' ('+filterCount+')':'');
  }
  function update(page=0) {
    if (search.group===recentSeries && location.hash!=='#parts/new') history.replaceState(null,'','#parts/new');
    if (search.group!==recentSeries && location.hash==='#parts/new') history.replaceState(null,'','#parts');
    if (system && search.group!==system.series && location.hash==='#parts/'+seriesId) history.replaceState(null,'','#parts');
    filterLabel();
    if(series && !clearCards && search.group===series && window.matchMedia('(max-width:780px)').matches){
      $('#mobile-filter').setAttribute('aria-expanded','true');
      filterLabel();
    }
    const query=normalizePart(search.q).trim().split(/\s+/);
    const inGroup=item=>search.group===recentSeries?holderConnectors.has(item.name):!search.group || item.series===search.group;
    const filtered=entries.filter(item=>inType(item) && inGroup(item)
      && (!search.height || item.height===search.height) && (!search.span || item.span===search.span)
      && query.every(t=>/^\d+x\d+$/.test(t) && item.height
        ? item.height+'x'+item.span===t || (item.series==='Gridfinity' && item.title.endsWith('Frame '+t))
        : item.terms.includes(t)));
    const size=search.group==='Gridfinity'?systemParts(systemFor('gridfinity')).length:20;
    search.page=Math.max(0,Math.min(page,Math.ceil(filtered.length/size)-1));
    const start=search.page*size, end=Math.min(start+size,filtered.length);
    $('#found').textContent=filtered.length?`${start+1}–${end} of ${filtered.length} ${filtered.length===1?'part':'parts'}`:'No matches';
    $('#clear').hidden=!(search.group || search.q || search.height || search.span || search.family!=='All');
    all('[data-layout]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.layout===search.view));
    clearCards?.();
    const gallery=$('#results');
    gallery.className=grid?'part-grid':'part-list';
    gallery.innerHTML=filtered.slice(start,end).map(item=>{
      const {file,title,height,span,series,index,family}=item;
      const name=displayPart(item.name.slice(0,-4));
      const guide=relatedGuide(item);
      const marked=saved.has(file);
      const size=height?height+'×'+span:'';
      return `<article class="part-card">
        <div class="thumb" data-item="${index}" title="Inspect ${esc(name)} in 3D" aria-label="Inspect ${esc(name)} in 3D">
          <img width="420" height="280" src="${preview(item)}" alt="" loading="lazy">
          ${size?`<span class="size-badge">${size}</span>`:''}
          ${cardCanvas(name)}
        </div>
        <button data-bookmark="${index}" class="save-part" aria-pressed="${marked}" title="${marked?'Remove from saved':'Save part'}" aria-label="Save ${esc(name)}">${icon('bookmark',19)}</button>
        <div class="part-label">
          <span>${esc(series||family)}</span>
          <button data-item="${index}" title="${esc(name)}">${!grid && height?size+' ':''}${esc(title)}</button>
        </div>
        <div class="part-links">
          ${guide?`<a class="inline" href="#build/${guide.id}">Build guide ${icon('right',15)}</a>`:`<button class="inline" data-item="${index}">Inspect in 3D</button>`}
          <a href="${kitFile(file)}" download class="btn" aria-label="Download ${kitRepairs[file]?'print copy of ':''}${esc(name)}">${icon('down',17)} ${kitRepairs[file]?'Print STL':'STL'}</a>
        </div></article>`;
    }).join('')||`<div class="empty"><h3>${search.family==='Saved'&&!saved.size?'Your saved parts will appear here':'No parts match these filters'}</h3><p>${search.family==='Saved'&&!saved.size?'Bookmark a part in the library to keep it here.':'Try a shorter name, a different size, or clear the filters.'}</p></div>`;
    clearCards=previewViews(gallery,el=>partModel(Number(el.dataset.item)));
    $('.pages').innerHTML=filtered.length>size?`<button class="btn" ${!start?'disabled':''} data-p="-1">${icon('back',18)} Previous</button><span>${search.page+1} / ${Math.ceil(filtered.length/size)}</span><button class="btn" data-p="1" ${end===filtered.length?'disabled':''}>Next ${icon('arrow',18)}</button>`:'';
  }
  $('.families').onclick=e=>{
    const tab=e.target.closest('[data-type]');
    if(!tab) return;
    search.family=tab.dataset.type;
    search.group=search.height=search.span='';
    setup();update();
    $('.families [aria-pressed=true]').focus({preventScroll:true});
  };
  $('#mobile-filter').onclick=e=>{
    const button=e.currentTarget;
    button.setAttribute('aria-expanded',button.getAttribute('aria-expanded')!=='true');
    filterLabel();
  };
  $('#results').onclick=e=>{
    const btn=e.target.closest('[data-item],[data-bookmark]');
    if (!btn) return;
    const {bookmark,item}=btn.dataset;
    if(item!==undefined) inspectPart(entries.find(x=>x.index===Number(item)),entries);
    if(bookmark!==undefined) {
      const file=catalog[Number(bookmark)];
      if (saved.has(file)) saved.delete(file); else saved.add(file);
      save('saved',JSON.stringify([...saved]));
      $('.families [data-type=Saved] span').textContent=saved.size;
      btn.setAttribute('aria-pressed',saved.has(file));
      btn.title=saved.has(file)?'Remove from saved':'Save part';
      if(search.family==='Saved') update(search.page);
    }
  };
  $('.layout-switch').onclick=e=>{
    const button=e.target.closest('[data-layout]');
    if(!button) return;
    search.view=button.dataset.layout;
    grid=search.view==='grid'; update(search.page);
  };
  $('.pages').onclick=e=>{
    const btn=e.target.closest('button');
    if(!btn) return;
    update(search.page+Number(btn.dataset.p));
    $('.filters').scrollIntoView({block:'start'});
  };
  $('.search input').oninput=e=>{search.q=e.target.value;update();};
  $('#clear').onclick=()=>{
    search.q=search.group=search.height=search.span=$('.search input').value='';
    search.family='All'; setup();update();$('.search input').focus();
  };
  cleanup=()=>{clearCards?.();const dialog=$('.inspect');if(dialog)dialog.close();};
  setup();update(search.page);
  return 'Parts library';
}
