'use strict';

const storageSystems = [
  {
    id:'gridfinity', series:'Gridfinity', name:'Gridfinity', unit:'frames',
    headline:'Bring your bins to the wall',
    description:'Zack Freedman’s Gridfinity bins sit on a 42 mm grid. A DDD frame takes the place of a baseplate on the wall. Its end tabs fit the arms of two Wall Control brackets. Drop your existing bins into the recesses and lift them out to take them to the bench.',
    example:'On the 2×4 frame shown here, 2 is the bracket reach and 4 is the span between hooks. The 1×2 at the end of the filename counts Gridfinity cells. Use two single bins or one double bin.',
    action:'Build the two-bin shelf',
    resources:[['Zack Freedman’s introduction','https://www.youtube.com/watch?v=ra_9zU-mnl8'],['Gridfinity bins and generators','https://gridfinity.xyz/']]
  },
  {
    id:'honeycomb', series:'Honeycomb Storage Wall', name:'Honeycomb Storage Wall', unit:'tiles',
    headline:'Use your honeycomb accessories',
    description:'RostaP’s Honeycomb Storage Wall (HSW) uses hexagonal openings for inserts and accessories. The DDD tile adds tabs along both edges so you can hang a small section from Wall Control slots. The honeycomb faces out.',
    example:'Pair the 4×4 tile with two 4×0 flats. The numbers count Wall Control units. For an accessory that needs an insert, fit the matching HSW insert into a hexagon first. The kit supplies the tile and flats. Choose your own inserts and holders.',
    action:'Build the 4×4 adapter',
    resources:[['Original HSW tiles, inserts and instructions','https://www.printables.com/model/152592-honeycomb-storage-wall']]
  }
];
const systemFor = id => storageSystems.find(s=>s.id===id);
const systemParts = sys => catalog.filter(path=>seriesName(path)===sys.series);
const systemSources = sys => sys.resources.map(([name,url])=>
  `<a class="link" href="${url}" target="_blank" rel="noopener">${name} ${icon('external',17)}</a>`).join('');

function systemSections(){
  return storageSystems.map(sys=>`<section class="wrap block other-system" id="${sys.id}" aria-labelledby="${sys.id}-name">
    <div class="system-copy">
      <div class="eyebrow">${sys.headline}</div>
      <h2 id="${sys.id}-name">${sys.name}</h2>
      <p>${sys.description}</p><p>${sys.example}</p>
      <div class="actions"><a class="btn primary" href="#build/${sys.id}">${sys.action} ${icon('arrow',18)}</a>
      <a class="btn" href="#parts/${sys.id}">Browse ${systemParts(sys).length} ${sys.unit}</a></div>
      <div class="system-sources">${systemSources(sys)}</div>
    </div>
    <div class="model-stage blueprint" data-system="${sys.id}" role="group" aria-label="${sys.name} example">
      ${assemblyTools()}
      <div class="model-frame"><div class="part-still"><img src="assets/${sys.id}.webp" loading="lazy" width="1200" height="800" alt="${sys.name} assembly"></div>${orbitCanvas}</div>
      ${modelSwitch(false,sys.id+'-model-view')}
    </div>
  </section>`).join('');
}

function startSystems(){
  const views=[];
  const observer=new IntersectionObserver(changes=>{
    for(const event of changes){
      if(!event.isIntersecting) continue;
      const el=event.target, id=el.dataset.system;
      observer.unobserve(el);
      const view=assemblyView(el,id,false);
      if(view) views.push(view);
      selectChoice(id+'-model-view',mode=>{
        const exploded=mode==='parts';
        const poster=$('img',el);
        poster.alt=systemFor(id).name+(exploded?' exploded parts':' assembly');
        poster.src='assets/'+id+(exploded?'-parts':'')+'.webp';
        view?.show(id,exploded);
      });
    }
  },{rootMargin:'240px'});
  all('[data-system]').forEach(el=>observer.observe(el));
  return ()=>{observer.disconnect();views.forEach(view=>view.dispose());};
}
