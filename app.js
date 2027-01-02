'use strict';
const $ = (query, root = document) => root.querySelector(query);
const all = (query, root = document) => Array.from(root.querySelectorAll(query));
const main = $('#main');
const repo = 'https://github.com/aderusha/DDD-Printable-Wall-Control-System';
const esc = str => String(str).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const originalFile = file => raw(file,kitRepairs[file]?'f3611c814ffaa56e9f5314e6b2552e7853f8d2ba':revision);
const raw = (file,ref=revision) => 'https://raw.githubusercontent.com/aderusha/DDD-Printable-Wall-Control-System/'+ref+'/'+file.split('/').map(encodeURIComponent).join('/');
const filename = file => file.split('/').pop();
const kitFile = file => kitRepairs[file] ? 'kits/printable/'+encodeURIComponent(filename(file)) : raw(file);
function repairNote(file) {
  switch(kitRepairs[file]){
    case 'origin': {
      const detail=file.includes('Box Wrench')?' The repair also removes one zero-area triangle.':
        file.includes('Large Pliers Rack')?' The repair also removes five zero-area triangles.':'';
      return 'The original export sat several meters from the origin. The published STL now starts at the origin.'+detail;
    }
    case 'winding': return 'The mirrored left bracket had inward-facing triangles. The print copy reverses them without moving any vertices.';
    case 'm12': return 'The original had 15 edges shared by four triangles each. The print copy cleans up these seams so each edge joins two triangles.';
    case 'irwin': return 'The print copy repairs 119 edges shared by too many triangles and removes six zero-area triangles.';
  }
}

// Cross-origin download attributes can be ignored for text-format STLs.
// Honor a builder's suggested filename. Keep library filenames intact.
function saveBlob(blob,name) {
  const link=document.createElement('a');
  const url=URL.createObjectURL(blob);
  link.href=url;
  link.download=name;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
const statusBox=$('.download-state');
let hideStatus;
main.addEventListener('click', async event=>{
  const anchor=event.target.closest('a[download]');
  if (!anchor || !anchor.href.startsWith('https://raw.githubusercontent.com/')) return;
  if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
  event.preventDefault();
  if (anchor.hasAttribute('aria-busy')) return;
  anchor.setAttribute('aria-busy','true');
  const name=anchor.download||decodeURIComponent(filename(anchor.href));
  clearTimeout(hideStatus);
  statusBox.hidden=false;
  statusBox.textContent='Downloading '+name+'…';
  try {
    const response=await fetch(anchor.href,{signal:AbortSignal.timeout(60000)});
    if (!response.ok) throw new Error(response.status);
    saveBlob(await response.blob(),name);
    statusBox.textContent='Download started for '+name;
    hideStatus=setTimeout(()=>statusBox.hidden=true,3500);
  } catch {
    statusBox.innerHTML=`Couldn’t fetch the STL. Check your connection or <a href="${anchor.href}" target="_blank" rel="noopener">open the file directly</a>.<button aria-label="Dismiss">${icon('close')}</button>`;
    $('button',statusBox).onclick=()=>statusBox.hidden=true;
  } finally { anchor.removeAttribute('aria-busy'); }
});
const glyphs = {
  arrow:'M4 12h16m-7-7 7 7-7 7',
  back:'M20 12H4m7-7-7 7 7 7',
  external:'M6 18 18 6M7 6h11v11',
  expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  right:'M9 5l7 7-7 7',
  down:'M12 3v12m-5-5 5 5 5-5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4',
  box:'m12 2 9 5v10l-9 5-9-5V7l9-5Zm0 20V12l9-5M3 7l9 5',
  layers:'m12 2 10 5-10 5L2 7l10-5Zm-10 10 10 5 10-5M2 17l10 5 10-5',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list:'M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11',
  bookmark:'M6 3h12a1 1 0 011 1v17l-7-4-7 4V4a1 1 0 011-1Z',
  moon:'M20.8 13.3A9 9 0 0 1 10.7 3.2a9 9 0 1 0 10.1 10.1Z',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
  menu:'M3 6h18M3 12h18M3 18h18',
  close:'m5 5 14 14M19 5 5 19',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  folder:'M2 6a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6Z',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 16v-4m0-4h.01',
  minus:'M5 12h14',
  plus:'M5 12h14M12 5v14',
  reset:'M3 11a9 9 0 1 1 2.6 7.4M3 4v7h7',
  front:'M3 5h18v14H3zM8 11v2m8-2v2',
  rotate:'M4 9c-1.4.8-2 1.7-2 3 0 2.8 4.5 5 10 5s10-2.2 10-5c0-1.3-.6-2.2-2-3M8 14l4 3-4 3M7 6l5-3 5 3v5l-5 3-5-3V6Z',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3',
  check:'m4 12 5 5L20 6',
  vertical:'M5 2h14v20H5zM9 6v4m6-4v4M9 14v4m6-4v4M12 8h.01M12 16h.01',
  horizontal:'M2 5h20v14H2zM6 9v6m6-6v6m6-6v6M9 9h.01M15 9h.01M9 15h.01M15 15h.01'
};
const icon = (name, size=20) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[name]}"/></svg>`;

$('.github').innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M12 .6A11.6 11.6 0 0 0 8.34 23.2c.58.1.8-.26.8-.56v-2.17c-3.25.7-3.93-1.38-3.93-1.38-.52-1.35-1.29-1.7-1.29-1.7-1.05-.72.09-.7.09-.7 1.16.08 1.78 1.2 1.78 1.2 1.04 1.78 2.73 1.27 3.4.97.1-.75.4-1.27.73-1.56-2.59-.3-5.3-1.3-5.3-5.74 0-1.27.45-2.3 1.2-3.12-.12-.3-.52-1.47.12-3.08 0 0 .98-.31 3.2 1.2a11.12 11.12 0 0 1 5.83 0c2.22-1.5 3.2-1.2 3.2-1.2.64 1.61.24 2.78.12 3.08a4.49 4.49 0 0 1 1.2 3.12c0 4.46-2.72 5.44-5.3 5.73.42.36.78 1.07.78 2.16v3.19c0 .3.21.67.8.56A11.6 11.6 0 0 0 12 .6Z"/></svg>`;
function save(key,value) { try { localStorage.setItem('ddd-'+key,value); } catch {} }
function read(key) { try { return localStorage.getItem('ddd-'+key); } catch { return null; } }
function theme() {
  const dark = document.documentElement.dataset.theme==='dark';
  $('#theme').innerHTML=icon(dark?'sun':'moon',22);
  const action='Use '+(dark?'light':'dark')+' mode';
  $('#theme').setAttribute('aria-label',action);
  $('#theme').title=action;
}
theme();
$('#theme').onclick = () => {
  const page=document.documentElement;
  page.dataset.theme=page.dataset.theme==='dark'?'light':'dark';
  save('theme',page.dataset.theme);
  theme();
};
function menu(open) {
  $('#menu').innerHTML=icon(open?'close':'menu',24);
  $('#menu').setAttribute('aria-expanded',open);
  $('#menu').setAttribute('aria-label',open?'Close navigation':'Open navigation');
  $('#nav').classList.toggle('open',open);
}
menu(false);
$('#menu').onclick = () => menu(!$('#nav').classList.contains('open'));
document.addEventListener('keydown', e => { if (e.key==='Escape') menu(false); });
document.addEventListener('click', e => {
  if ($('#nav').classList.contains('open') && !e.composedPath().includes($('#menu'))) menu(false);
});
$('.skip').onclick = e => { e.preventDefault(); main.focus(); };
// Only an explicit choice on this site overrides the vertical starting pattern.
let horizontal = read('panel-choice')==='horizontal';
const panel = () => horizontal ? 'horizontal' : 'vertical';
function choosePanel(value) {
  horizontal=value==='horizontal';
  save('panel-choice',panel());
}
let cleanup;
const intro = (title,text) => `<div class="intro"><h1>${title}</h1><p>${text}</p></div>`;
function choices(label, items, current, id) {
  return `<div role="group" aria-label="${label}" id="${id}" class="choices">${items.map(([key,text,glyph]) =>
    `<button data-choice="${key}" aria-pressed="${key===current}">${glyph?icon(glyph,18):''}${text}</button>`
  ).join('')}</div>`;
}
function selectChoice(id,change) {
  const group = $('#'+id);
  group.onclick = e => {
    const b=e.target.closest('button');
    if (!b || b.getAttribute('aria-pressed')==='true') return;
    all('button', group).forEach(item => item.setAttribute('aria-pressed',item===b));
    change(b.dataset.choice);
  };
}
const panels = () => choices('Panel pattern',[['vertical','Vertical','vertical'],['horizontal','Horizontal','horizontal']],panel(),'panel');
function onPanel(change) {
  selectChoice('panel',value => {
    choosePanel(value);
    change();
  });
}
const modelSwitch = (exploded,id='model-view') => choices('Model view',[['parts','Exploded','layers'],['whole','Assembled','box']],exploded?'parts':'whole',id);
const variant = b => b.id+(horizontal && b.lock?'-h':'');
const link = (href,text) => `<a class="link" href="${href}">${text} ${icon('arrow',18)}</a>`;
function cards(list) {
  return `<div class="cards">${list.map(b=>{
    const count=buildList(b,horizontal).reduce((n,p)=>n+p.quantity,0);
    return `<a class="card" href="#build/${b.id}">
      <div class="preview" data-scene="${variant(b)}"><img src="assets/${variant(b)}.webp" alt="" loading="lazy" decoding="async" width="600" height="400">
        ${cardCanvas(b.title)}
        <span class="part-count">${icon('layers',17)} ${count} parts</span>
      </div>
      <div class="caption"><h3>${b.title}${icon('arrow',22)}</h3><p>${b.description}</p></div>
    </a>`;
  }).join('')}</div>`;
}
const cardCanvas=title=>`<canvas class="assembly-canvas" tabindex="0" title="Drag to rotate · Click to open" aria-label="${esc(title)}. Drag or use arrows to rotate, plus and minus to zoom, Home to reset, Enter to open."></canvas><span class="inspect-icon">${icon('rotate',21)}</span>`;
const orbitCanvas=`<canvas class="assembly-canvas" tabindex="0" aria-label="3D model. Drag or use arrow keys to rotate. Plus and minus zoom. Home resets the view."></canvas>`;
function assemblyTools(hero=false) {
  const tools=[['out','Zoom out','minus'],['in','Zoom in','plus'],['reset','Reset view']];
  if(!hero) tools.push(['expand','Expand view']);
  return `<div class="assembly-tools"><span>${icon('rotate')} Drag to rotate</span>${tools.map(([op,title,symbol])=>`<button class="icon-btn" data-view="${op}" title="${title}" aria-label="${title}">${icon(symbol||op,18)}</button>`).join('')}</div>`;
}
function setupFigure() {
  const el=$('.hero-visual');
  const scene=()=>horizontal?'hero-h':'hero';
  const viewer=assemblyView(el,scene(),true);
  const systems=startSystems();
  let clearCards=previewViews(main);
  selectChoice('model-view',v => {
    el.classList.toggle('whole',v==='whole');
    viewer?.show(scene(),v==='parts');
  });
  const selectors=all('#home-panel,[data-system-panel]');
  for(const button of selectors)button.onclick=()=>panelDialog(value=>{
    if (value===panel()) return;
    choosePanel(value);
    for(const el of selectors)el.innerHTML=homePanelLabel();
    systems.update();
    for(const pose of ['exploded','assembled']) $('.diagram .'+pose).src='assets/'+pose+(horizontal?'-h':'')+'.webp';
    $('.leaders').innerHTML=leaders();
    viewer?.show(scene(),!el.classList.contains('whole'));
    clearCards();
    $('.starters .cards').outerHTML=cards(builds.slice(0,3));
    clearCards=previewViews(main);
  });
  cleanup=()=>{systems.dispose();clearCards();viewer?.dispose();};
}
const homePanelLabel=()=>`${icon(panel(),19)} ${horizontal?'Horizontal':'Vertical'} panel <span>Change</span>`;
function leaders() {
  const [cx,cy,sx,sy,px,py]=horizontal?[380,288,771,356,133,383]:[412,377,671,423,246,490];
  return `<path d="M${cx} ${cy}L472 ${cy+cx-472}V43H563 M${px} ${py}L94 542V556"/>
    <path d="M${sx} ${sy}L864 263H933"/>
    <circle cx="${cx}" cy="${cy}" r="7"/><circle cx="${sx}" cy="${sy}" r="7"/><circle cx="${px}" cy="${py}" r="7"/>`;
}
function overview(anchor) {
  main.innerHTML=`
    <section class="hero">
      <div class="wrap hero-row">
        <div class="hero-copy">
          <div class="eyebrow">Derusha Digital Designs</div>
          <h1>Modular hangers<br>for <em>Wall Control.</em></h1>
          <p>Make custom tool holders for your pegboard with 3D‑printed parts. Start with the twin hook shown here, or try the <a href="#build/driver">four-piece screwdriver rack</a>.</p>
          <div class="actions"><a class="btn primary" href="#build/double">Build this hanger ${icon('arrow')}</a>
          <a class="btn" href="#builder">${icon('box')} Design a part</a></div>
          <button id="home-panel" aria-haspopup="dialog">${homePanelLabel()}</button>
        </div>
        <div class="hero-visual">
          <div class="diagram model-frame">
            <img class="exploded" src="assets/exploded${horizontal?'-h':''}.webp" width="960" height="640" fetchpriority="high" alt="Exploded hanger with two blue sidepieces, a white locking centerpiece and two blue pins in front of a slotted steel panel.">
            <img class="assembled" src="assets/assembled${horizontal?'-h':''}.webp" width="960" height="640" alt="The same hanger seated on the panel with two pins in place.">
            ${orbitCanvas}
            <svg class="leaders" viewBox="0 0 960 640" aria-hidden="true">
              ${leaders()}
            </svg>
            <span class="anno center-label">Centerpiece</span>
            <span class="anno side-label">Sidepiece</span>
            <span class="anno pin-label">Lock pin</span>
          </div>
          <div class="hero-controls">${modelSwitch(true)}${assemblyTools(true)}</div>
        </div>
      </div>
    </section>
    <section class="wrap block starters">
      <div class="section-line"><h2>Starter builds</h2>${link('#guides','View all builds')}</div>
      ${cards(builds.slice(0,3))}
    </section>
    <section class="basics"><div class="wrap block">
      <div class="section-line"><h2>How it fits together</h2>${link('#reference','Read the guide')}</div>
      <div class="steps">
        <div><b>01</b><h3>Choose a centerpiece</h3><p>Start with what you want to hold. The centerpiece might be a rack, a shelf or a clip rail. Its width sets the distance between hooks.</p></div>
        <div><b>02</b><h3>Press the sidepieces on</h3><p>Fit the tabs into the sidepieces. Some centerpieces use loose pins so they can print without supports. Press those pins into the sockets first.</p></div>
        <div><b>03</b><h3>Hook it onto the panel</h3><p>Insert the catches and lower the hanger. For a locking build, turn a printed pin into a round hole with a ¼-inch square drive.</p></div>
      </div>
    </div></section>
    ${systemSections()}
    <section class="wrap block installed">
      <a class="workshop-photo" href="assets/workshop-wall.png" target="_blank" rel="noopener" title="Open full-size workshop photo in a new tab">
        <img src="assets/workshop-wall.png" alt="Blue sidepieces and white centerpieces holding sockets, screwdrivers, calipers and a cordless driver on white Wall Control panels" loading="lazy" decoding="async" width="4080" height="3072">
        <span aria-hidden="true">${icon('expand',18)}</span>
      </a>
      <div><div class="eyebrow">On the wall</div>
        <h2>Find a part for your tools</h2>
        <p>Browse ${catalog.length} printable parts by tool, size or series. You can also find <a href="https://www.printables.com/search/models?q=tag%3Adddwallcontrol" target="_blank" rel="noopener">community designs on Printables</a> tagged #dddwallcontrol.</p>
        <a href="#parts" class="btn">${icon('search')} Browse parts library</a>
      </div>
    </section>`;
  setupFigure();
  if(systemFor(anchor)) document.getElementById(anchor).scrollIntoView({block:'start'});
  return '3D-printable tool hangers';
}
const guideSearch={text:'',category:''};
function guides() {
  const groups=['Starter builds',...new Set(builds.map(b=>b.category))];
  main.innerHTML=`<section class="wrap page guide-index">
    ${intro('Build guides','Choose a hanger, see how it fits together and download every part in one kit.')}
    <div class="toolbar"><div><strong>Wall Control panel</strong> <a class="inline" href="#reference/panels">Which one do I have?</a></div>${panels()}</div>
    <div class="guide-filter">
      <label class="search">${icon('search',21)}<input id="guide-search" aria-label="Search build guides" type="search" placeholder="Search tools, brands or parts" value="${esc(guideSearch.text)}"></label>
      <select id="guide-group" aria-label="Build category"><option value="">All categories</option>${groups.map(g=>`<option ${guideSearch.category===g?'selected':''}>${esc(g)}</option>`).join('')}</select>
      <div><strong role="status" id="guide-count"></strong><button class="inline" id="guide-clear">Clear</button></div>
    </div>
    <div id="guides"></div>
    <div class="callout"><div><h3>Looking for a specific tool?</h3><p>Search all ${catalog.length} STLs, including community designs.</p></div>
      <a href="#parts" class="btn">${icon('search')} Browse parts</a>
    </div></section>`;
  let clearCards;
  const field=$('#guide-search'),group=$('#guide-group');
  function refresh() {
    clearCards?.();
    const keywords=normalizePart(field.value.trim()).split(/\s+/);
    const matches=builds.filter((b,i)=>{
      if(group.value==='Starter builds'?i>=3:group.value && group.value!==b.category) return false;
      const names=buildList(b,horizontal).map(p=>filename(p.file)+' '+p.role+' '+productTerms(p.file));
      const terms=normalizePart([b.title,b.description,b.category,...names].join(' '));
      return keywords.every(word=>terms.includes(word));
    });
    $('#guide-count').textContent=matches.length+(matches.length===1?' build':' builds');
    $('#guide-clear').hidden=!(field.value || group.value);
    $('#guides').innerHTML=matches.length?cards(matches):'<div class="empty"><h3>No matching builds</h3><p>Try another tool, clear your filters or search the <a href="#parts">parts library</a>.</p></div>';
    clearCards=previewViews($('#guides'));
  }
  field.oninput=()=>{guideSearch.text=field.value;refresh();};
  group.onchange=()=>{guideSearch.category=group.value;refresh();};
  $('#guide-clear').onclick=()=>{
    field.value=group.value=guideSearch.text=guideSearch.category='';
    refresh();
    field.focus();
  };
  onPanel(refresh);
  refresh();
  cleanup=()=>clearCards();
  return 'Build guides';
}
function guide(b) {
  const system=storageSystems.find(s=>s.id===b.id||s.guide===b.id);
  let exploded = false;
  const quick=b.layout==='quick';
  const connectors=b.parts.some(p=>p[2]==='Connector pins');
  main.innerHTML=`<section class="wrap page">
    <a class="back" href="#guides">${icon('back',18)} All build guides</a>
    <div class="detail">
      <div class="detail-left">
        <div class="model-stage blueprint">
          ${assemblyTools()}
          <div class="model-frame"><div id="guide-model"></div>${orbitCanvas}</div>
          ${modelSwitch(false)}
        </div>
        <p class="model-key"><span></span> ${quick?'Hook':(b.lock?'Sidepieces &amp; lock pins':'Sidepieces')} <span></span> ${quick?'Retainer':(connectors?'Centerpieces &amp; connectors':'Centerpieces')}</p>
        <p class="model-tip"><span>Scroll to zoom after clicking the model. Shift-drag to pan. Double-click to reset.</span><span>Pinch to zoom. Drag with two fingers to pan.</span></p>
      </div>
      <div class="detail-right">
        <h1>${b.title}</h1><p class="lead">${b.description}</p>
        ${b.lock?`<div class="label-line"><strong>Panel pattern</strong><a class="inline" href="#reference/panels">How to tell</a></div>${panels()}<p class="hint" id="pattern-note"></p>`:
          `<p class="universal">${icon('check')} Fits vertical and horizontal panels</p>`}
        <div id="kit"></div>
        ${toolPanel(buildList(b,horizontal).map(p=>p.file))}
        ${system?`<div class="system-sources">${link('#builder/'+system.id,system.id==='gridfinity'?'Size a custom shelf':'Size a custom tile')}${link('#home/'+system.id,'How '+system.name+' works')}${systemSources(system)}</div>`:''}
        <h2>Assembly</h2>
        <ol class="sequence">${b.steps.map(s=>'<li>'+s+'</li>').join('')}</ol>
        <p class="note">${icon('info')}<span>Print in millimeters at 100% in the supplied orientations. ${b.lock?'Use a ¼-inch square drive and stop once the pin engages. ':''}<a href="#reference/printing">Printing tips</a></span></p>
        ${b.photo?`<figure class="clip-example"><img src="assets/impact-in-use.jpg" alt="DeWalt DCF923 resting in the printed cradle above a wire spool rack" loading="lazy" width="3072" height="4080"><figcaption>The DCF923 seated on a vertical panel.</figcaption></figure>`:''}
        ${b.id==='clips'?`<figure class="clip-example"><img src="assets/clips-in-use.jpg" alt="Two clip rails holding pocket knives and a tape measure" loading="lazy" width="800" height="600"><figcaption>The three-interval hanger on the right holds the tape measure. Both hangers here use the vertical panel pattern.</figcaption></figure>`:''}
      </div>
    </div></section>`;
  const view=assemblyView($('.model-stage'),variant(b),false);
  cleanup=()=>view?.dispose();
  function showModel() {
    $('#guide-model').innerHTML=`<img src="assets/${variant(b)}${exploded?'-parts':''}.webp" alt="${b.title}, ${exploded?'exploded parts':'assembled'}">`;
  }
  function update() {
    showModel();
    const parts=buildList(b,horizontal);
    const total=parts.reduce((n,p)=>n+p.quantity,0);
    if (b.lock) $('#pattern-note').textContent = horizontal && b.id==='calipers' ?
      'This kit uses 3×2 angle sidepieces and a 3×3 horizontal spacer to keep the lock pin accessible below the cradle.' :
      horizontal && b.id==='clips' ? 'The horizontal lock takes two rows. This kit includes taller 4×0 flats.' :
      'Includes the '+panel()+' locking spacer and matching pin'+(b.lock[1]>1?'s.':'.');
    $('#kit').innerHTML=`<a class="btn primary wide" download="DDD-${variant(b)}.zip" href="kits/${variant(b)}.zip">${icon('down')} Download print kit (.zip)</a>
      <div class="section-line"><h2>Print list</h2><span>${total} parts · ${parts.length} STLs</span></div>
      <div class="bom">${parts.map(({file,role,quantity})=>`<a href="${kitFile(file)}" title="Download ${esc(filename(file))}" download>
        <strong>${quantity}×</strong><div><b>${role}</b><span>${esc(displayPart(filename(file).slice(0,-4)).replaceAll('_',' '))}</span></div>${icon('down')}</a>`).join('')}</div>
      <p class="hint">Each file is included once. Print the quantity shown for each part.${connectors?' The rectangular pins print separately so the centerpiece can sit flat on the bed without supports.':''}</p>
      ${parts.filter(p=>p.repair).map(p=>`<p class="hint"><b>${p.role}</b> · ${repairNote(p.file)} <a download href="${originalFile(p.file)}">Download pre-repair STL</a></p>`).join('')}
      ${centerOption(parts.find(p=>p.file.startsWith('Sidepieces/'))?.file)}`;
    all('.bom a').forEach((row,i)=>{
      row.onpointerenter=row.onfocus=()=>view?.highlight(filename(parts[i].file));
      row.onpointerleave=row.onblur=()=>view?.highlight('');
    });
  }
  selectChoice('model-view',v => { exploded=v==='parts'; showModel(); view?.show(variant(b),exploded); });
  if (b.lock) onPanel(()=>{ update(); view?.show(variant(b),exploded); });
  update();
  return b.title;
}


const config = {width:3,height:2,locking:true};
function builderView(label) {
  return `<div class="view-panel">
        <div class="viewport blueprint">
          <div class="viewer-title"><strong id="model-title"></strong>
            <div class="view-tools">
              ${[['out','Zoom out','minus'],['in','Zoom in','plus'],['front','Face view','front'],['reset','Reset view','reset']].map(([v,t,ic])=>`<button class="icon-btn" data-view="${v}" title="${t}" aria-label="${t}">${icon(ic)}</button>`).join('')}
            </div>
          </div>
          <canvas tabindex="0" aria-label="3D ${label} preview. Drag or use arrow keys to rotate. Press Home to reset."></canvas>
          <div class="plan"></div>
          <div class="rotate-hint">${icon('rotate',19)} Drag to rotate</div>
        </div>
        <div id="stats" class="stats" aria-live="polite"></div>
      </div>`;
}

function builder(preset) {
  if(['gridfinity','honeycomb'].includes(preset))return storageBuilder(preset);
  if(['side','hook','drivers'].includes(preset)) return customBuilder(preset);
  const previousPanel=horizontal;
  let panelChanged=false;
  const rear=preset==='back';
  const partLabel=rear?'Rear centerpiece':'Spacer';
  if (rear) {
    const target=location.hash.split('/')[2]?.match(/^([1-8])x([1-9]|[12]\d|3[01])$/);
    if(target){
      config.height=Number(target[1]);
      config.width=Math.min(Number(target[2]),horizontal?31:14);
      if(horizontal && config.height===1)config.locking=false;
    }
  }
  if (preset==='3x14') {
    horizontal=false;
    Object.assign(config,{height:3,width:14,locking:true});
  }
  const stepper = (label,field) => `<div class="step-field"><label for="${field}">${label}</label>
    <div class="stepper"><button data-step="-1" aria-label="Decrease ${field}">${icon('minus')}</button>
    <input id="${field}" type="number" inputmode="numeric" step="1" value="${config[field]}" required>
    <button data-step="1" aria-label="Increase ${field}">${icon('plus')}</button></div></div>`;
  main.innerHTML=`<section class="wrap page builder">
    ${builderIntro('spacer')}
    <div class="workspace">
      <div class="controls">
        <div class="label-line"><strong>Panel pattern</strong><a class="inline" href="#reference/panels">How to tell</a></div>
        ${panels()}
        <strong>${partLabel} type</strong>
        ${choices(partLabel+' type',[['locking','Locking','lock'],['plain','Non-locking','front']],config.locking?'locking':'plain','type')}
        <div class="pair">${stepper('Height','height')}${stepper('Width','width')}</div>
        <p id="limits" class="hint"></p>
        <div id="feedback" role="status"></div>
        <button class="btn primary wide" id="download">${icon('down')} Download ${partLabel.toLowerCase()} STL</button>
        <a class="btn wide" download href="kits/8mm%20Lock%20Pin.stl" id="pin">${icon('down')} Download lock pin STL</a>
      </div>
      ${builderView(partLabel.toLowerCase())}
    </div>
    <div class="extra">
      <div><h2>Matching sidepieces</h2><p id="fit"></p><div id="sides"></div></div>
      <div><h2>Print &amp; install</h2><p id="install"></p>${link('#reference/measurements','Dimensions and thread profile')}</div>
    </div></section>`;
  const viewer = spacerViewer($('.viewport'));
  const inputs = [$('#height'),$('#width')];
  const setPrintParts=easyPrintControls('spacer',partLabel);
  let vertices, dims;
  const format = n=>Number(n.toFixed(2));
  function refresh(auto=false) {
    const min=horizontal && config.locking ? 2 : 1, max=horizontal?31:14;
    let adjustment='';
    inputs.forEach((input,i)=>{
      const lower=i?1:min, upper=i?max:8;
      input.min=lower; input.max=upper;
      if (auto && Number.isInteger(input.valueAsNumber) && (input.valueAsNumber<lower || input.valueAsNumber>upper)) {
        input.value = Math.min(upper,Math.max(lower,input.valueAsNumber));
        adjustment = i ? 'Width reduced to the vertical panel limit.' : 'Height increased to fit the horizontal lock row.';
      }
      input.previousElementSibling.disabled=input.valueAsNumber<=lower;
      input.nextElementSibling.disabled=input.valueAsNumber>=upper;
      input.setAttribute('aria-invalid',!input.validity.valid);
    });
    $('#pin').hidden=!config.locking;
    $('#limits').textContent=`${min}–8 rows high · 1–${max} slot intervals wide. Each interval is 1 inch (25.4 mm).`;
    $('#install').textContent='Keep the broad face and tabs flat on the bed at 100% scale. No supports are intended. Press the tabs into the sidepieces before hanging.'+
      (config.locking?' Seat the hooks, then turn a printed lock pin into an aligned round hole with a ¼-inch square drive.':' The solid blank fits both panel patterns.');
    try {
      const next={height:inputs[0].valueAsNumber,width:inputs[1].valueAsNumber,locking:config.locking,panel:panel()};
      dims=DDD.dimensions({...next,rear});
      vertices=DDD.mesh(next);
      Object.assign(config,next);
      viewer.update(dims,vertices);
      $('#download').disabled=false;
      $('.view-panel').classList.remove('invalid');
      const name=next.height+' × '+next.width+' '+(config.locking?'locking ':'plain ')+partLabel.toLowerCase();
      $('#model-title').textContent=name;
      $('#stats').innerHTML=[['Bed footprint',format(dims.length)+' × '+format(dims.rise)+' mm'],['Thickness',dims.thickness+' mm'],['Tabs',dims.tabs],['Lock holes',dims.holes]].map(([s,n])=>`<div><span>${s}</span><strong>${n}</strong></div>`).join('');
      const desc=config.locking ? (horizontal?'Horizontal holes sit between tab rows, so a lock needs at least two rows.':'Vertical holes align with the tab rows. One lock pin can secure the part.'):'No threaded holes. The panel choice only changes the width limit.';
      $('#feedback').innerHTML=`<p class="hint">${adjustment?' <strong>'+adjustment+'</strong> ':''}${desc}</p>`+
        (Math.max(dims.length,dims.rise)>220?'<p class="warning">Check the footprint against your print bed. Split long spans into separate bays instead of scaling down.</p>':'');
      $('#fit').textContent=`Use ${next.height}×0 flat sidepieces for this ${partLabel.toLowerCase()}. For a shelf or rack, match the sidepiece reach to the depth of the centerpiece.`;
      showMatchingSides(next.height,0,link('#builder/side/'+next.height+'x0/'+next.width,'Customize sidepieces'),
        sides=>setPrintParts({piece:{vertices,name:dims.name},...sides,...(config.locking?{pin:$('#pin').getAttribute('href')}:{})}));
    } catch(error) {
      setPrintParts(null);
      $('#feedback').innerHTML=`<p class="warning">${esc(error.message)}</p>`;
      $('#download').disabled=true;
      $('#fit').textContent='';
      $('#sides').textContent='Enter a valid size to see matching parts.';
      $('.view-panel').classList.add('invalid');
      $('#model-title').textContent='Last valid size';
    }
  }
  inputs.forEach(input=>{
    input.oninput=()=>refresh();
    input.parentElement.querySelectorAll('button').forEach(b=>b.onclick=()=>{
      if (b.dataset.step==='1') input.stepUp(); else input.stepDown();
      refresh();
    });
  });
  onPanel(()=>{ panelChanged=true; refresh(true); });
  selectChoice('type',v=>{ config.locking=v==='locking'; refresh(true); });
  $('#download').onclick=()=>downloadPart({vertices,name:dims.name});
  refresh(true);
  cleanup=()=>{
    viewer.destroy?.();
    if (preset==='3x14' && !panelChanged) horizontal=previousPanel;
  };
  return partLabel+' builder';
}

function panelHelp() {
  const panelDiagram = h => `<svg viewBox="0 0 240 98" role="img" aria-label="Holes line up with slot ${h?'ends':'centers'}">
    ${Array.from({length:5},(_,i)=>`<rect x="${21+i*48}" y="25" width="6" height="48" rx="1.5"/>`).join('')}
    ${(h?[25,73]:[49]).map(y=>`<line x1="11" y1="${y}" x2="229" y2="${y}" stroke-dasharray="4 3" stroke-width="1.3"/>
      ${[48,96,144,192].map(x=>`<circle cx="${x}" cy="${y}" r="6"/>`).join('')}`).join('')}
  </svg>`;
  return `<p>Look at a round hole next to a slot. The slots stay upright on both patterns. The height of the holes tells you which lock to print.</p>
          <div class="patterns">${[false,true].map(h=>`<div>${panelDiagram(h)}<h3>${h?'Horizontal':'Vertical'}</h3><p>${h?'Holes line up with the ends of a slot.':'A hole lines up with the middle of a slot.'}</p></div>`).join('')}</div>`;
}
main.addEventListener('click', event=>{
  if (!event.target.closest('.inline[href="#reference/panels"]') || !window.HTMLDialogElement) return;
  event.preventDefault();
  panelDialog(value=>$('#panel [data-choice="'+value+'"]').click());
});
function panelDialog(choose) {
  const dialog=document.createElement('dialog');
  dialog.className='prose';
  dialog.setAttribute('aria-labelledby','panel-dialog-title');
  dialog.innerHTML=`<div class="label-line"><h2 id="panel-dialog-title">Which panel do I have?</h2><button class="icon-btn" aria-label="Close">${icon('close')}</button></div>${panelHelp()}
    <div class="actions"><button class="btn" data-panel="vertical">Use vertical</button><button class="btn" data-panel="horizontal">Use horizontal</button></div>`;
  main.append(dialog);
  dialog.onclick=e=>{
    const action=e.target.closest('button');
    if (!action) return;
    if (action.dataset.panel) choose(action.dataset.panel);
    dialog.close();
  };
  dialog.onclose=()=>dialog.remove();
  dialog.showModal();
}

function rowExample(){
  const stage=$('.row-model'),status=$('[role=status]',stage);
  const printButtons=all('[data-print]',stage.parentElement);
  let view,closed=false,exploded=false;
  function unavailable(){
    stage.hidden=true;
  }
  stage.addEventListener('unavailable',unavailable);
  selectChoice('row-model-view',v=>{
    exploded=v==='parts';
    view?.show('row',exploded);
  });
  const observer=new IntersectionObserver(async entries=>{
    if(closed||!entries.some(e=>e.isIntersecting))return;
    observer.disconnect();
    try{
      const kernel=await loadSolid();
      if(closed)return;
      const control=$('#tabThickness',stage.parentElement);
      function render(){
        const thickness=Number(control.value);
        makerState.side.tabThickness=thickness;
        const example=DDDParts.row(kernel,thickness);
        for(const button of printButtons){
          const d=example.prints[button.dataset.print];
          button.title=d.name;
          button.onpointerenter=button.onfocus=()=>view?.highlight(button.dataset.print);
          button.onpointerleave=button.onblur=()=>view?.highlight('');
          button.onclick=()=>downloadPart(d);
          button.disabled=false;
        }
        status.hidden=true;
        if(view)view.replace(example);
        else view=assemblyView(stage,'row',exploded,async()=>example);
        if(!view)unavailable();
      }
      control.oninput=render;
      render();
    }catch(error){
      if(closed)return;
      console.warn(error);
      unavailable();
      $('.row-prints',stage.parentElement).textContent='The row files could not load. Reload the page to try again.';
    }
  },{rootMargin:'300px'});
  observer.observe(stage);
  return ()=>{closed=true;observer.disconnect();view?.dispose();};
}

function reference(anchor) {
  const thread=DDD.thread;
  main.innerHTML=`<section class="wrap page reference">
    ${intro('How it works','A hanger starts with what you want to hold. Choose the centerpiece first, then match the sidepieces to it.')}
    <div class="ref-layout">
      <div class="toc">
      ${[['assembly','The three parts'],['rows','Joining a row'],['names','Reading filenames'],['panels','Panel patterns'],['printing','Printing & assembly'],['measurements','Fit dimensions'],['sources','Design sources']].map(([id,title])=>`<a href="#reference/${id}">${title}</a>`).join('')}
      </div>
      <div class="prose">
        <section id="assembly">
          <h2>The three parts</h2>
          <div class="model-stage blueprint reference-model">
            ${assemblyTools()}
            <div class="model-frame"><div id="guide-model"></div>${orbitCanvas}</div>
            ${modelSwitch(true)}
          </div>
          <p><b>Sidepieces</b> hook into the long slots. Use a left and a right with the sockets facing each other. Flats hold a part against the wall. L, angle and square sidepieces add arms for a rack or a shelf.</p>
          <p><b>Centerpieces</b> press into those sockets. A hanger can have two at once. For example, the <a href="#build/driver">screwdriver holder</a> uses a horizontal tool rack and a vertical rear centerpiece.</p>
          <p><b>Pins</b> come in two kinds. When built-in tabs would hang above the print bed, the centerpiece has sockets instead. Separate rectangular connector pins let the part print flat without supports. Press each pin halfway into the centerpiece, then into the sidepiece.</p>
          <p>A threaded lock pin keeps the hanger from lifting off the wall. A locking spacer offers several positions so you can pick a hole you can reach.</p>
          ${link('#build/double','Build the twin hook hanger')}
        </section>
        <section id="rows">
          <h2>Joining a row</h2>
          <p>Keep one Left and one Right at the outer ends. Where two hangers meet, use a single <b>Center</b> sidepiece. Its sockets accept tabs from both sides. A row of three hangers needs two Centers.</p>
          <div class="model-stage blueprint row-model">
            ${assemblyTools()}
            <div class="model-frame"><span role="status">Loading the two racks…</span>${orbitCanvas}</div>
            ${modelSwitch(false,'row-model-view')}
          </div>
          <h3>Two screwdriver racks · 20 drivers</h3>
          <p>Both racks use 2×2 L sidepieces. Press one rack and rear centerpiece into each face of the center sidepiece, then fit the outer sidepieces. Each rack spans four slot intervals. The Center adds one, so the outer hooks sit <b>4 + 1 + 4 = 9 intervals apart</b>.</p>
          <p>Print seven pieces from five files. The plain backs fit either panel pattern.</p>
          ${tabControl()}
          <div class="row-prints" role="group" aria-label="Two-rack print list">
            ${[['left','1× Left'],['center','1× Center'],['right','1× Right'],['rack','2× Rack'],['back','2× Rear centerpiece']].map(([key,label])=>
              `<button class="btn" data-print="${key}" disabled>${icon('down',17)} ${label} STL</button>`).join('')}
          </div>
          ${link('#builder/drivers','Size your own screwdriver rack')}
        </section>
        <section id="names">
          <h2>Reading filenames</h2>
          <p>Each number counts nominal one-inch units. The second number means something different on each part.</p>
          <div class="names"><div><span>Sidepiece</span><b>2×2 L sidepiece</b>2 high × 2 out</div><div><span>Rear centerpiece</span><b>2×4 Spacer</b>2 high × 4 across</div></div>
          <p>A 2×4 screwdriver rack sits across the arms of two 2×2 sidepieces. The 2 becomes its depth. Keep the tall row of holes at the back and the low row at the front. Hook the sidepieces into columns 1 and 5, four intervals apart. A 2×4 rear centerpiece stands upright between them.</p>
          <p>For a vertical stack, add the heights. A 2×3 rail over a 1×3 spacer needs 3×0 flat sidepieces. Both centerpieces have the same width. Use a <a href="#reference/rows">Center sidepiece</a> to join adjacent bays.</p>
        </section>
        <section id="panels">
          <h2>Which panel do I have?</h2>
          ${panelHelp()}
          <p>Plain spacers and ordinary sidepieces work on either panel. Choose the correct pattern for locking spacers, locking retainers and any other part that uses a round hole. A horizontal lock needs two or more spacer rows.</p>
          <div class="label-line"><strong>Your panel</strong>${panels()}</div>
          <p class="hint">Used for build kits and the spacer builder on this device.</p>
          ${link('#builder','Make a spacer')}
        </section>
        <section id="printing">
          <h2>Printing &amp; assembly</h2>
          <ol class="sequence">
            <li><b>Keep the supplied orientation.</b> Import at 100% in millimeters. Lay the hook profile flat in XY to keep stress along the layers. Check that the spacer tabs touch the bed. The standard parts are designed to print without supports.</li>
            <li><b>Inspect the slice.</b> PLA is a good starting point for rigidity. Add perimeters until the catches are solid. Check long spans for flex. Keep the threads and sockets clear.</li>
            <li><b>Press the joints together.</b> Fit integral tabs directly. If both pieces have sockets, put one 4×10×8 mm pin halfway into each socket first. Squeeze evenly by hand or with parallel clamps. Check printer calibration if the fit is too tight.</li>
            <li><b>Seat the hooks.</b> Angle the catches into the vertical slots, bring the back against the steel, then lower the assembly. Bare panels may have more play than powder-coated panels.</li>
            <li><b>Engage the lock if fitted.</b> Look through a threaded opening to check alignment. Turn an 8 mm lock pin with a ¼-inch square drive until the tip enters the steel hole. Back it out before lifting the assembly off.</li>
          </ol>
          <p class="note">${icon('info')}<span>Test the fit of an unloaded hanger first. Printed parts vary with material, orientation and printer settings. These guides provide no load rating.</span></p>
        </section>
        <section id="measurements">
          <h2>Fit dimensions</h2>
          <p>For a standard tabbed spacer, H is height and W is width in grid units. Measure X from the left tab tip and Y from the bottom edge in the flat print layout. All values below are in millimeters.</p>
          <dl>${[
            ['Plate width','25.4 × W − 2.4'],['Width over tabs','25.4 × W + 5.4'],['Plate height','25.4 × H − 0.2'],['Thickness','6.15'],
            ['Sidepiece wall tab','2.2 standard · 1.5 to 2.5 in the builder'],
            ['Centerpiece tab projection × length × thickness','3.9 × 9.8 × 3.8 with 0.5 bevel'],
            ['Sidepiece socket','4 deep × 10 long × 4 wide'],['Separate connector','7.9 across × 9.9 long × 3.9 thick'],
            ['First thread center','X = 15.3, Y = 12.6 vertical or 25.3 horizontal'],['Grid spacing','25.4 in X and Y'],['Lock rows','H vertical or H − 1 horizontal']
          ].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
          <h3>The DDD lock thread</h3>
          <p>The original 8 mm lock pin uses a single-start right-hand thread. Its major and minor diameters are ${thread.major} and ${thread.minor} mm. The spacer uses ${thread.major*thread.scale} and ${Number((thread.minor*thread.scale).toFixed(4))} mm. Both have ${thread.pitch} mm pitch. Print the <a href="kits/8mm%20Lock%20Pin.stl" download>matching lock pin</a> for this custom profile.</p>
          <p>Test the thread on a small spacer before printing a large one. If PrusaSlicer reports a wall-direction error on the stock pin with Arachne, try the Classic perimeter generator and inspect the preview.</p>
          <p>Check the width over the tabs against your print bed. The <a href="#builder/3x14">3×14 vertical locking spacer</a> measures 361 × 76 mm. Keep it at 100% scale so the holes line up with the panel.</p>
          <a class="link" href="SYSTEM.md" download>Download engineering notes (.md) ${icon('down',18)}</a>
        </section>
        <section id="sources">
          <h2>Design sources</h2>
          <p>Allen Derusha designed the system in SketchUp for Derusha Digital Designs. The original models define the fit. Contributors have added tool holders and editable Fusion 360, STEP and FreeCAD designs. The locking mechanism grew from an idea by <a href="https://www.thingiverse.com/seth_a/designs">Seth Altobelli</a>.</p>
          <div class="actions">${['SketchUp','Fusion360','FreeCAD','Step'].map(n=>`<a class="btn" href="${repo}/tree/main/Sources/${n}">${n==='Step'?'STEP':n} ${icon('external',17)}</a>`).join('')}</div>
        </section>
      </div>
    </div></section>`;
  let exploded=true;
  const model=()=>horizontal?'double-h':'double';
  const view=assemblyView($('.reference-model'),model(),true);
  function show() {
    $('#guide-model').innerHTML=`<img src="assets/${model()}${exploded?'-parts':''}.webp" alt="Twin hook with two sidepieces, a locking spacer and two pins">`;
    view?.show(model(),exploded);
  }
  show();
  selectChoice('model-view',v=>{exploded=v==='parts';show();});
  onPanel(show);
  const stopRow=rowExample();
  cleanup=()=>{view?.dispose();stopRow();};
  if (anchor) document.getElementById(anchor)?.scrollIntoView({block:'start'});
  return 'How it works';
}

function route() {
  cleanup?.();
  cleanup=null;
  const [page,id]=location.hash.slice(1).split('/');
  const build=page==='build' && builds.find(b=>b.id===id);
  const routes={guides,parts:library,builder,reference};
  const active=build?'guides':Object.hasOwn(routes,page)?page:'home';
  all('#nav a').forEach(a=>{
    if (a.hash==='#'+active) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  window.scrollTo(0,0);
  main.focus({preventScroll:true});
  const title=build?guide(build):active==='home'?overview(id):routes[active](id);
  document.title=title+' · DDD Wall Control';
}
window.addEventListener('hashchange',route);
if ('scrollRestoration' in history) history.scrollRestoration='manual';
route();
