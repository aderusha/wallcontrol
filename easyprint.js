'use strict';

// EasyPrint accepts one print-oriented model per import. Keep the exact STL
// downloaded by the builder, including the filename and the original units.
function partFile(part){
  return new File([DDD.stl(part.vertices)],part.name,{type:'model/stl'});
}

// Stock parts are served with generic MIME types. Use the same import flow
// as for generated files instead of asking EasyPrint to fetch those URLs.
async function stockPart(url){
  const response=await fetch(url,{signal:AbortSignal.timeout(30000)});
  if(!response.ok)throw Error('STL unavailable');
  return new File([await response.blob()],decodeURIComponent(filename(url.pathname)),{type:'model/stl'});
}

function easyPrintControls(kind,primaryLabel){
  const labels={
    piece:primaryLabel||({gridfinity:'Gridfinity frame',honeycomb:'Honeycomb tile'})[kind]||makerModes[kind][0],
    left:'Left sidepiece',center:'Center sidepiece',right:'Right sidepiece',
    back:'Rear centerpiece',pin:'8 mm lock pin'
  };
  const home=$('link[rel=canonical]').href;
  const base=location.protocol==='file:'?home:document.baseURI;
  const form=document.createElement('form');
  form.className='easyprint';
  form.action='https://slicer.printables.com/import';
  form.method='post';
  form.enctype='multipart/form-data';
  form.target='_blank';
  form.rel='noopener noreferrer';
  form.innerHTML=`
    <input type="hidden" name="file_source_name" value="DDD Wall Control">
    <input type="hidden" name="file_source_url" value="${home}#builder${kind==='spacer'?'':'/'+kind}">
    <input type="file" name="file" hidden>
    <label for="slice-part">Part to slice</label>
    <select id="slice-part" disabled></select>
    <button type="submit" class="btn wide" aria-describedby="slice-info" disabled>
      <svg width="23" height="22" viewBox="0 0 88 84" aria-hidden="true" fill="#fd5000">
        <path d="M72.66 16.8 43.59.01 14.52 16.8v33.56l29.07-16.78zM0 67.2l29.08 16.78L58.15 67.2V33.63L29.08 50.41z"/>
      </svg>
      Print with EasyPrint ${icon('external',17)}
    </button>
    <p id="slice-info">Sends one STL to Prusa and opens EasyPrint in a new tab.</p>
    <p role="status"></p>`;
  $('.controls').append(form);
  const select=$('select',form),submit=$('button',form),file=$('[name=file]',form),message=$('[role=status]',form);
  let parts,ready,request=0;

  // Prepare an optional companion part only when selected. Invalidate it
  // immediately on edits, even during a delayed geometry rebuild.
  async function prepare(){
    const id=++request;
    ready=null;
    submit.disabled=true;
    file.value='';
    message.textContent='';
    const source=parts?.[select.value];
    if(!source)return;
    const stillCurrent=()=>form.isConnected && request===id;
    try{
      let part=source;
      if(typeof source==='function' || typeof source==='string'){
        message.textContent='Preparing STL…';
        part=typeof source==='function'?await source():await stockPart(new URL(source,base));
      }
      if(!stillCurrent())return;
      ready=part;
      message.textContent='';
      submit.disabled=false;
    }catch{
      if(stillCurrent())message.textContent='Couldn’t load this STL. Reselect the part to retry or use its download button.';
    }
  }
  // The preview already has a Left / Center / Right switch. Selecting
  // another hand here also changes the preview and rebuilds the part.
  if(kind==='side'){
    select.replaceChildren(...sideHands.map(([hand])=>new Option(labels[hand],hand)));
    select.onchange=()=>$('#hand [data-choice="'+select.value+'"]').click();
  }else select.onchange=prepare;

  // Use a native form so the new tab follows Prusa's redirect, leaving
  // the generator and its settings intact. No upload occurs on selection.
  form.onsubmit=event=>{
    try{
      if(!ready || submit.disabled){event.preventDefault();return;}
      const model=ready instanceof File?ready:partFile(ready);
      if(!model.size || model.size>100_000_000)throw Error('File size outside import limits');
      const files=new DataTransfer();
      files.items.add(model);
      file.files=files.files;
      message.textContent='';
    }catch{
      event.preventDefault();
      message.textContent='Couldn’t prepare the file for EasyPrint. Download the STL and open it in your slicer.';
    }
  };
  return next=>{
    parts=next;
    select.disabled=!parts;
    if(parts && kind==='side'){
      select.value=Object.keys(parts)[0];
    }else if(parts){
      const chosen=select.value;
      select.replaceChildren(...Object.keys(labels).filter(key=>Object.hasOwn(parts,key)).map(key=>new Option(labels[key],key)));
      if(Object.hasOwn(parts,chosen))select.value=chosen;
    }
    prepare();
  };
}
