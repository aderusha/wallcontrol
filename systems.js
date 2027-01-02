'use strict';

const storageSystems = [
  {
    id:'gridfinity', guide:'gridfinity-3x2', exploded:true, series:'Gridfinity', name:'Gridfinity', unit:'frames',
    headline:'Bring your bins to the wall',
    description:'Zack Freedman’s Gridfinity bins sit on a 42 mm grid. A DDD frame takes the place of a baseplate on the wall. Its end tabs fit the arms of two Wall Control sidepieces. Drop your existing bins into the recesses and lift them out to take them to the bench.',
    example:'This frame is three cells wide and two deep. The filename lists depth first, so look for 2×3. A 2×6 locking rear centerpiece joins the sidepieces. Two pins keep the shelf from lifting off the panel.',
    action:'Build the 3×2 locking shelf',
    resources:[['Zack Freedman’s introduction','https://www.youtube.com/watch?v=ra_9zU-mnl8'],['Gridfinity bins and generators','https://gridfinity.xyz/']]
  },
  {
    id:'honeycomb', series:'Honeycomb Storage Wall', name:'Honeycomb Storage Wall', unit:'tiles',
    headline:'Use your honeycomb accessories',
    description:'RostaP’s Honeycomb Storage Wall (HSW) uses hexagonal openings for inserts and accessories. The DDD tile adds tabs along both edges so you can hang a small section from Wall Control slots. The honeycomb faces out.',
    example:'Pair the 4×4 tile with two 4×0 flat sidepieces. The numbers count Wall Control units. For an accessory that needs an insert, fit the matching HSW insert into a hexagon first. The kit supplies the tile and sidepieces. Choose your own inserts and holders.',
    action:'Build the 4×4 adapter',
    resources:[['Original HSW tiles, inserts and instructions','https://www.printables.com/model/152592-honeycomb-storage-wall']]
  }
];
const systemFor = id => storageSystems.find(s=>s.id===id);
const systemGuide = sys => builds.find(b=>b.id===(sys.guide||sys.id));
const systemParts = sys => catalog.filter(path=>seriesName(path)===sys.series);
const systemSources = sys => sys.resources.map(([name,url])=>
  `<a class="link" href="${url}" target="_blank" rel="noopener">${name} ${icon('external',17)}</a>`).join('');

function systemSections(){
  return storageSystems.map(sys=>`<section class="wrap block other-system" id="${sys.id}" aria-labelledby="${sys.id}-name">
    <div class="system-copy">
      <div class="eyebrow">${sys.headline}</div>
      <h2 id="${sys.id}-name">${sys.name}</h2>
      <p>${sys.description}</p><p>${sys.example}</p>
      ${systemGuide(sys).lock?`<button data-system-panel aria-haspopup="dialog">${homePanelLabel()}</button>`:''}
      <div class="actions"><a class="btn primary" href="#build/${systemGuide(sys).id}">${sys.action} ${icon('arrow',18)}</a>
      <a class="btn" href="#parts/${sys.id}">Browse ${systemParts(sys).length} ${sys.unit}</a></div>
      <div class="system-sources">${link('#builder/'+sys.id,sys.id==='gridfinity'?'Size a custom shelf':'Size a custom tile')}${systemSources(sys)}</div>
    </div>
    <div class="model-stage blueprint" data-system="${sys.id}" role="group" aria-label="${sys.name} example">
      ${assemblyTools()}
      <div class="model-frame"><div class="part-still"><img src="assets/${variant(systemGuide(sys))}${sys.exploded?'-parts':''}.webp" loading="lazy" width="1200" height="800" alt="${systemGuide(sys).title}${sys.exploded?' exploded parts':' assembly'}"></div>${orbitCanvas}</div>
      ${modelSwitch(!!sys.exploded,sys.id+'-model-view')}
    </div>
  </section>`).join('');
}

function startSystems(){
  const stages=all('[data-system]').map(el=>{
    const sys=systemFor(el.dataset.system),build=systemGuide(sys);
    let view,exploded=!!sys.exploded;
    function update(){
      const key=variant(build),poster=$('img',el);
      poster.alt=build.title+(exploded?' exploded parts':' assembly');
      poster.src='assets/'+key+(exploded?'-parts':'')+'.webp';
      view?.show(key,exploded);
    }
    selectChoice(sys.id+'-model-view',mode=>{exploded=mode==='parts';update();});
    return {el,update,start(){view=assemblyView(el,variant(build),exploded);},dispose(){view?.dispose();}};
  });
  const observer=new IntersectionObserver(changes=>{
    for(const {target,isIntersecting} of changes)if(isIntersecting){
      observer.unobserve(target);
      stages.find(s=>s.el===target).start();
    }
  },{rootMargin:'240px'});
  stages.forEach(s=>observer.observe(s.el));
  return {
    update:()=>stages.forEach(s=>s.update()),
    dispose(){observer.disconnect();stages.forEach(s=>s.dispose());}
  };
}
