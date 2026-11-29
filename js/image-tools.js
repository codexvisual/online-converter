/* Online Converter — image tools v2: live preview, presets, worker processing */
(function(){
'use strict';
const IMG_ACCEPT='image/jpeg,image/png,image/gif,image/webp,image/bmp,image/svg+xml,image/tiff,image/heic,.psd,.tif,.tiff,.heic,.heif,.raw,.cr2,.nef,.arw,.dng';
const MAX_PREVIEW=1000;

/* ----------------------------- helpers ----------------------------- */
function fmtSize(n){ return n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB'; }
function baseName(f){ return (f.name||'image').replace(/\.[^.]+$/,''); }
function outName(f,suffix,ext){ return baseName(f)+suffix+'.'+ext; }
function canvas(w,h){ const c=document.createElement('canvas'); c.width=Math.max(1,Math.round(w)); c.height=Math.max(1,Math.round(h)); return c; }
function toBlob(c,type,q){ return new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error('Could not encode image')),type,q)); }
const decodeCache=new WeakMap();

async function decodeAny(file){
  if(decodeCache.has(file)) return decodeCache.get(file);
  const p=(async()=>{
    if(/\.svg$/i.test(file.name)||file.type==='image/svg+xml'){
      const txt=(await file.text()).replace(/<\?xml[^>]*\?>/,'').trim();
      const im=new Image(); const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(txt);
      await new Promise((res,rej)=>{im.onload=res;im.onerror=()=>rej(new Error('Invalid SVG image'));im.src=url;});
      return {__img:im,width:im.naturalWidth||800,height:im.naturalHeight||600,close(){}};
    }
    if(window.createImageBitmap){ try{ return await createImageBitmap(file); }catch(e){} }
    const url=URL.createObjectURL(file); const im=new Image();
    await new Promise((res,rej)=>{im.onload=res;im.onerror=()=>rej(new Error('Cannot read '+file.name));im.src=url;});
    return {__img:im,width:im.naturalWidth,height:im.naturalHeight,close(){URL.revokeObjectURL(url);}};
  })();
  decodeCache.set(file,p);
  try{ return await p; }catch(e){ decodeCache.delete(file); throw e; }
}

async function prepareImage(file){
  const n=(file.name||'').toLowerCase();
  if(/\.(heic|heif)$/.test(n)){
    await ensureLib('heic2any');
    const out=await window.heic2any({blob:file,toType:'image/jpeg',quality:0.92});
    return new File([Array.isArray(out)?out[0]:out],outName(file,'','jpg'),{type:'image/jpeg'});
  }
  if(/\.(tif|tiff)$/.test(n)){
    await ensureLib('UTIF');
    const buf=await file.arrayBuffer(); const ifds=window.UTIF.decode(buf);
    window.UTIF.decodeImage(buf,ifds[0]);
    const c=canvas(ifds[0].width,ifds[0].height), ctx=c.getContext('2d');
    const id=ctx.createImageData(c.width,c.height); id.data.set(window.UTIF.toRGBA8(ifds[0])); ctx.putImageData(id,0,0);
    return new File([await toBlob(c,'image/jpeg',0.92)],outName(file,'','jpg'),{type:'image/jpeg'});
  }
  if(/\.psd$/.test(n)){
    await ensureLib('PSD');
    const psd=window.PSD.fromBuffer(await file.arrayBuffer());
    const png=await new Promise((res,rej)=>psd.toImage((e,b)=>e?rej(e):res(b)));
    return new File([png],outName(file,'','png'),{type:'image/png'});
  }
  if(/\.(raw|cr2|nef|arw|dng)$/.test(n)) throw new Error('RAW needs a camera-specific decoder. Save it as JPG or TIFF first.');
  return file;
}

async function deliverItems(panel,items,zipName){
  const arr=(items||[]).filter(Boolean);
  if(!arr.length) throw new Error('No images were created.');
  if(arr.length===1){ offerDownload(panel,arr[0].blob,arr[0].name); return arr; }
  await waitForCore('JSZip');
  const zip=new JSZip();
  arr.forEach((it,i)=>zip.file(it.name||('image_'+(i+1)+'.jpg'),it.blob));
  offerDownload(panel,await zip.generateAsync({type:'blob'}),(zipName||'images')+'.zip');
  return arr;
}

function opts(rows){ return rows.join(''); }
function field(label,inner){ const m=inner.match(/id="([^"]+)"/); return '<div class="field"><label'+(m?' for="'+m[1]+'"':'')+'>'+label+'</label>'+inner+'</div>'; }
function range(id,label,min,max,val,step){ return field(label,'<input id="'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+(step||1)+'" value="'+val+'" />'); }
function select(id,label,options){ return field(label,'<select id="'+id+'">'+options.map(o=>'<option value="'+o[0]+'">'+o[1]+'</option>').join('')+'</select>'); }
function text(id,label,val,ph){ return field(label,'<input id="'+id+'" type="text" value="'+(val||'')+'" placeholder="'+(ph||'')+'" />'); }
function number(id,label,val,min,max){ return field(label,'<input id="'+id+'" type="number" value="'+(val||'')+'" min="'+(min||0)+'" max="'+(max||99999)+'" />'); }
function color(id,label,val){ return field(label,'<input id="'+id+'" type="color" value="'+val+'" />'); }
function presets(list){ return '<div class="preset-row">'+list.map((p,i)=>'<button type="button" class="preset-btn'+(i===0?' active':'')+'" data-preset="'+escapeHtml(p[0])+'">'+escapeHtml(p[1])+'</button>').join('')+'</div>'; }
function advanced(inner){ return '<details class="advanced"><summary>Advanced options</summary><div class="options">'+inner+'</div></details>'; }

function bindPresets(panel,apply){
  panel.addEventListener('click',e=>{
    const b=e.target.closest('.preset-btn'); if(!b) return;
    panel.querySelectorAll('.preset-btn').forEach(x=>x.classList.toggle('active',x===b));
    apply(b.dataset.preset);
    panel.dispatchEvent(new Event('input',{bubbles:true}));
  });
}

/* ------------------------- shared live preview (pro) ------------------------- */
function makeLive(panel,extra,cfg){
  const box=document.createElement('div'); box.className='live-box';
  const stage=document.createElement('div'); stage.className='live-stage';
  const orig=document.createElement('canvas'); orig.className='live-original';
  const cv=document.createElement('canvas'); cv.className='live-preview';
  const inner=document.createElement('div'); inner.className='live-inner';
  const handle=document.createElement('div'); handle.className='live-split-handle'; handle.innerHTML='<i class="fa-solid fa-grip-lines-vertical"></i>';
  inner.appendChild(orig); inner.appendChild(cv); inner.appendChild(handle); stage.appendChild(inner);
  const bar=document.createElement('div'); bar.className='live-bar';
  bar.innerHTML='<span class="live-label"><i class="fa-solid fa-bolt"></i> LIVE</span>'+
    '<button type="button" class="live-tool" data-act="undo" aria-label="Undo" title="Undo (Ctrl+Z)"><i class="fa-solid fa-rotate-left"></i></button>'+
    '<button type="button" class="live-tool" data-act="redo" aria-label="Redo" title="Redo (Ctrl+Y)"><i class="fa-solid fa-rotate-right"></i></button>'+
    '<button type="button" class="live-tool" data-act="reset" aria-label="Reset all adjustments" title="Reset all"><i class="fa-solid fa-eraser"></i></button>'+
    '<button type="button" class="live-tool" data-act="compare" aria-label="Compare before and after" title="Before / after"><i class="fa-solid fa-arrows-left-right"></i></button>'+
    '<span class="live-zoom"><button type="button" class="live-tool" data-act="zoomout" aria-label="Zoom out">−</button><span class="zoom-label">100%</span><button type="button" class="live-tool" data-act="zoomin" aria-label="Zoom in">+</button></span>'+
    '<span class="live-dims"></span>';
  box.appendChild(stage); box.appendChild(bar);
  extra.innerHTML=''; extra.appendChild(box);
  let im=null, raf=0, token=0, zoom=1, split=50, compare=false;
  let hist=[], hi=0, hTimer=0, defaults=null;
  const get=id=>{ const el=panel.querySelector('#'+id); return el?(el.type==='checkbox'?el.checked:el.value):''; };
  function controls(){ return [...panel.querySelectorAll('.options input,.options select,.options textarea')].filter(e=>e.id); }
  function snapshot(){ return JSON.stringify(controls().map(el=>[el.id,el.type==='checkbox'?el.checked:el.value])); }
  function pushHistory(){
    const s=snapshot(); if(hist[hi]===s)return;
    hist=hist.slice(0,hi+1); hist.push(s); if(hist.length>40)hist.shift(); hi=hist.length-1; syncButtons();
  }
  function restore(s){
    try{ JSON.parse(s).forEach(pair=>{ const el=panel.querySelector('#'+pair[0]); if(!el)return; if(el.type==='checkbox')el.checked=pair[1]; else el.value=pair[1]; }); }catch(e){}
    refresh();
  }
  function syncButtons(){
    const u=bar.querySelector('[data-act=undo]'),r=bar.querySelector('[data-act=redo]');
    if(u)u.disabled=hi<=0; if(r)r.disabled=hi>=hist.length-1;
  }
  function size(){
    if(!im) return {w:600,h:400};
    if(cfg.previewSize) return cfg.previewSize(im,get);
    const w=Math.min(cfg.maxW||MAX_PREVIEW,im.width);
    return {w:w,h:Math.max(1,Math.round(im.height*w/im.width))};
  }
  function paintOriginal(){ if(!im)return; orig.width=cv.width; orig.height=cv.height; orig.getContext('2d').drawImage(im,0,0,cv.width,cv.height); }
  async function draw(){
    if(!im) return;
    const my=++token;
    const s=size(); cv.width=s.w; cv.height=s.h;
    inner.style.width=s.w+'px'; inner.style.height=s.h+'px';
    const ctx=cv.getContext('2d');
    try{ await cfg.render(ctx,s.w,s.h,im,get,true); }
    catch(e){ if(my===token) bar.querySelector('.live-dims').textContent='Preview error'; }
    if(my!==token)return;
    paintOriginal();
    bar.querySelector('.live-dims').textContent=(cfg.dims?cfg.dims(im,get):s.w+' × '+s.h)+(cfg.estimate?' · estimating…':'');
    if(cfg.afterDraw) cfg.afterDraw(cv,bar,get);
    syncButtons();
  }
  function refresh(){ if(raf)cancelAnimationFrame(raf); raf=requestAnimationFrame(()=>{raf=0;draw();}); }
  function scheduleHistory(){ clearTimeout(hTimer); hTimer=setTimeout(pushHistory,350); }
  const onCfg=e=>{
    if(e.target===panel||(e.target.closest&&e.target.closest('.options,.live-bar,.preset-row,.advanced'))){
      refresh(); if(e.type==='input') scheduleHistory(); else pushHistory();
    }
  };
  panel.addEventListener('input',onCfg); panel.addEventListener('change',onCfg);
  function setCompare(on){
    compare=on; box.classList.toggle('comparing',on);
    inner.style.setProperty('--split',split+'%');
    handle.style.left=split+'%';
  }
  handle.addEventListener('pointerdown',e=>{e.preventDefault();handle.setPointerCapture&&handle.setPointerCapture(e.pointerId);});
  inner.addEventListener('pointermove',e=>{ if(!compare||e.buttons===0)return; const b=inner.getBoundingClientRect(); split=Math.max(2,Math.min(98,Math.round(100*(e.clientX-b.left)/b.width))); setCompare(true); });
  bar.addEventListener('click',e=>{
    const b=e.target.closest('.live-tool'); if(!b)return;
    const a=b.dataset.act;
    if(a==='undo'){ if(hi>0){hi--;restore(hist[hi]);syncButtons();} }
    else if(a==='redo'){ if(hi<hist.length-1){hi++;restore(hist[hi]);syncButtons();} }
    else if(a==='reset'){
      if(defaults) restore(defaults);
      else controls().forEach(el=>{ if(el.dataset.def!==undefined){ if(el.type==='checkbox')el.checked=el.dataset.def==='true'; else el.value=el.dataset.def; } });
      pushHistory();
    }
    else if(a==='compare') setCompare(!compare);
    else if(a==='zoomin'||a==='zoomout'){
      zoom=Math.max(0.25,Math.min(4,a==='zoomin'?zoom+0.25:zoom-0.25));
      inner.style.transform='scale('+zoom+')'; inner.style.transformOrigin='top center';
      bar.querySelector('.zoom-label').textContent=Math.round(zoom*100)+'%';
    }
  });
  document.addEventListener('keydown',e=>{
    if(!(e.ctrlKey||e.metaKey))return;
    if(e.key.toLowerCase()==='z'&&!e.shiftKey){e.preventDefault();if(hi>0){hi--;restore(hist[hi]);}}
    if(e.key.toLowerCase()==='y'||(e.key.toLowerCase()==='z'&&e.shiftKey)){e.preventDefault();if(hi<hist.length-1){hi++;restore(hist[hi]);}}
  });
  controls().forEach(el=>{ el.dataset.def=el.type==='checkbox'?String(el.checked):el.value; });
  defaults=snapshot(); hist=[defaults]; hi=0; syncButtons();
  return {
    canvas:cv, original:orig, stage:inner, refresh, draw, setCompare,
    setSource:async file=>{ im=await decodeAny(await prepareImage(file)); await draw(); },
    clear:()=>{ im=null; token++; cv.width=cv.height=1; orig.width=orig.height=1; inner.style.width='0px'; inner.style.height='0px'; const d=bar.querySelector('.live-dims'); if(d)d.textContent=''; },
    getImage:()=>im, get:get, size:size,
    renderFull:async(ctx,w,h)=>{ if(!im) await setSource(cfg.firstFile()); return cfg.render(ctx,w,h,im,get,false); }
  };
}

/* --------------------------- tool framework --------------------------- */
function imageTool(panel,cfg){
  let files=[], live=null, running=false;
  const status=panel.querySelector('.status');
  const multi=cfg.multiple!==false;
  const fileKey=f=>[f.name,f.size,f.lastModified].join(':');
  function clearResult(){ clearDownload(panel); }
  createDropzone(panel,{accept:cfg.accept||IMG_ACCEPT,multiple:multi,core:false,
    title:cfg.dropTitle||'Drop your images here or click to upload',
    acceptLabel:'JPG, PNG, WEBP, GIF, SVG, TIFF, HEIC, PSD',
    onFiles:incoming=>{
      const picked=[...incoming];
      if(!multi) files=picked.slice(0,1);
      else{
        const seen=new Set(files.map(fileKey));
        picked.forEach(f=>{ const k=fileKey(f); if(!seen.has(k)){ seen.add(k); files.push(f); } });
      }
      clearResult(); renderList();
      if(cfg.render && live && files[0]) live.setSource(files[0]);
      if(cfg.onFiles) cfg.onFiles(files,extra,get,live);
      if(cfg.auto && files.length) run();
    }});
  const list=document.createElement('div'); list.className='file-list image-file-list';
  const optsEl=document.createElement('div'); optsEl.className='options image-options'; optsEl.innerHTML=cfg.options||'';
  const extra=document.createElement('div'); extra.className='image-extra';
  if(cfg.extra && !cfg.render) extra.innerHTML=cfg.extra;
  const actions=document.createElement('div'); actions.className='actions';
  actions.innerHTML='<button class="btn btn-primary" type="button"><i class="fa-solid fa-wand-magic-sparkles"></i> '+escapeHtml(cfg.button||'Process images')+'</button>';
  panel.insertBefore(list,status); panel.insertBefore(optsEl,status); panel.insertBefore(extra,status); panel.insertBefore(actions,status);
  if(cfg.render) live=makeLive(panel,extra,Object.assign({},cfg,{firstFile:()=>files[0]}));
  if(cfg.bind) cfg.bind(panel);
  function get(id){ const el=panel.querySelector('#'+id); return el?(el.type==='checkbox'?el.checked:el.value):''; }
  function renderList(){
    if(!files.length){ list.innerHTML='<div class="file-hint">No images selected yet.</div>'; return; }
    const total=files.reduce((n,f)=>n+(f.size||0),0);
    list.innerHTML='<div class="image-list-head"><span><strong>'+files.length+'</strong> image'+(files.length===1?'':'s')+' · '+fmtSize(total)+'</span><button type="button" class="image-clear" data-clear>'+tt('Clear all')+'</button></div>'
      +files.map((f,i)=>'<div class="image-file"><i class="fa-solid fa-image"></i><span title="'+escapeHtml(f.name)+'">'+escapeHtml(f.name)+'</span><small>'+fmtSize(f.size)+'</small><button type="button" class="image-file-remove" data-remove="'+i+'" aria-label="Remove '+escapeHtml(f.name)+'" title="Remove"><i class="fa-solid fa-xmark"></i></button></div>').join('');
    const clr=list.querySelector('[data-clear]');
    if(clr) clr.addEventListener('click',()=>{ files=[]; clearResult(); renderList(); if(live&&live.clear) live.clear(); });
    list.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>{
      files.splice(Number(b.dataset.remove),1); clearResult(); renderList();
      if(live){ if(files[0]) live.setSource(files[0]); else if(live.clear) live.clear(); }
      if(cfg.onFiles&&files.length) cfg.onFiles(files,extra,get,live);
    }));
  }
  renderList();
  if(cfg.autoFile && !files.length){
    (async()=>{
      try{
        const cv=canvas(16,16),ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,16,16);
        const b=await toBlob(cv,'image/png'); const f=new File([b],'canvas.png',{type:'image/png'});
        files=[f]; renderList(); if(cfg.render&&live) await live.setSource(f);
      }catch(e){}
    })();
  }
  const ctl=taskController(panel,actions.querySelector('button'));
  async function run(){
    if(running) return;
    if(!files.length){ setStatus(panel,t('status_select'),'error'); return; }
    running=true; ctl.start();
    try{
      const items=await cfg.process(files,get,panel,extra,live,ctl);
      setProgress(panel,100);
      await deliverItems(panel,items,cfg.zipName||'images');
      setStatus(panel,'Done · '+items.length+' image(s) ready.','success');
    }catch(e){ friendlyError(panel,e); }
    finally{ ctl.done(); running=false; }
  }
  actions.querySelector('button').addEventListener('click',run);
  return {panel,extra:()=>extra,get,files:()=>files,live:()=>live};
}

async function processAll(files,get,cfg){
  const out=[];
  for(let i=0;i<files.length;i++){
    if(cfg.ctl) cfg.ctl.check();
    const im=await decodeAny(await prepareImage(files[i]));
    const size0=cfg.fullSize?cfg.fullSize(im,get):{w:im.width,h:im.height};
    let cur=canvas(size0.w,size0.h);
    await cfg.render(cur.getContext('2d'),cur.width,cur.height,im,get,false);
    const type=cfg.type(get,files[i]);
    let q=cfg.quality?cfg.quality(get):0.94;
    let blob=await toBlob(cur,type,q);
    const targetKB=cfg.target?Number(cfg.target(get))||0:0;
    if(targetKB>0 && blob.size>targetKB*1024){
      /* PNG ignores the quality argument, so shrink dimensions instead of wasting quality steps */
      const lossy=type!=='image/png';
      for(let a=0;a<9 && blob.size>targetKB*1024;a++){
        if(cfg.ctl) cfg.ctl.check();
        if(lossy && q>0.30){
          q=Math.max(0.30,q-0.10);
          blob=await toBlob(cur,type,q);
        }else{
          const next=canvas(Math.max(1,Math.round(cur.width*0.88)),Math.max(1,Math.round(cur.height*0.88)));
          next.getContext('2d').drawImage(cur,0,0,next.width,next.height);
          cur=next;
          blob=await toBlob(cur,type,q);
        }
      }
    }
    out.push({blob,name:cfg.name(files[i],get,{w:cur.width,h:cur.height})});
    setProgress(cfg.panel,10+Math.round(80*(i+1)/files.length));
  }
  return out;
}

/* ----------------------- interactive crop stage ----------------------- */
async function makeCropUI(extra,im,inp){
  const s=Math.min(1,640/im.width);
  const c=canvas(im.width*s,im.height*s); c.className='stage-canvas';
  c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  const wrap=document.createElement('div'); wrap.className='image-stage'; wrap.appendChild(c);
  const layer=document.createElement('div'); layer.className='crop-layer';
  const box=document.createElement('div'); box.className='crop-box';
  ['nw','ne','se','sw'].forEach(pos=>{ const h=document.createElement('div'); h.className='crop-handle crop-handle--'+pos; h.dataset.pos=pos; box.appendChild(h); });
  layer.appendChild(box); wrap.appendChild(layer); extra.innerHTML=''; extra.appendChild(wrap);
  const rect={x:0,y:0,w:im.width,h:im.height};
  function paint(){
    box.style.left=(100*rect.x/im.width)+'%'; box.style.top=(100*rect.y/im.height)+'%';
    box.style.width=(100*rect.w/im.width)+'%'; box.style.height=(100*rect.h/im.height)+'%';
  }
  function sync(write){
    if(write!==false){
      if(inp.x)inp.x.value=Math.round(rect.x); if(inp.y)inp.y.value=Math.round(rect.y);
      if(inp.w)inp.w.value=Math.round(rect.w); if(inp.h)inp.h.value=Math.round(rect.h);
    }
    paint();
  }
  function applyInputs(){
    rect.x=Math.max(0,Math.min(im.width-10,Number(inp.x&&inp.x.value)||0));
    rect.y=Math.max(0,Math.min(im.height-10,Number(inp.y&&inp.y.value)||0));
    rect.w=Math.max(10,Math.min(im.width-rect.x,Number(inp.w&&inp.w.value)||10));
    rect.h=Math.max(10,Math.min(im.height-rect.y,Number(inp.h&&inp.h.value)||10));
    paint();
  }
  [inp.x,inp.y,inp.w,inp.h].forEach(el=>{ if(el){el.addEventListener('input',applyInputs);el.addEventListener('change',applyInputs);} });
  sync();
  let drag=null; const sc=()=>im.width/(c.clientWidth||c.width);
  const start=(e,pos)=>{e.preventDefault();e.stopPropagation();drag={pos,sx:e.clientX,sy:e.clientY,r:{x:rect.x,y:rect.y,w:rect.w,h:rect.h}};try{box.setPointerCapture(e.pointerId);}catch(err){}};
  box.addEventListener('pointerdown',e=>start(e,'move'));
  box.querySelectorAll('.crop-handle').forEach(h=>h.addEventListener('pointerdown',e=>start(e,h.dataset.pos)));
  box.addEventListener('pointermove',e=>{
    if(!drag)return; const dx=(e.clientX-drag.sx)*sc(),dy=(e.clientY-drag.sy)*sc(); let {x,y,w,h}=drag.r;
    if(drag.pos==='move'){x=drag.r.x+dx;y=drag.r.y+dy;}
    else{
      if(drag.pos.indexOf('w')>=0){x=drag.r.x+dx;w=drag.r.w-dx;}
      if(drag.pos.indexOf('e')>=0){w=drag.r.w+dx;}
      if(drag.pos.indexOf('n')>=0){y=drag.r.y+dy;h=drag.r.h-dy;}
      if(drag.pos.indexOf('s')>=0){h=drag.r.h+dy;}
    }
    rect.x=Math.max(0,Math.min(im.width-10,x)); rect.y=Math.max(0,Math.min(im.height-10,y));
    rect.w=Math.max(10,Math.min(im.width-rect.x,w)); rect.h=Math.max(10,Math.min(im.height-rect.y,h)); sync();
  });
  box.addEventListener('pointerup',()=>drag=null); box.addEventListener('pointercancel',()=>drag=null);
  return {rect:()=>({x:Math.round(rect.x),y:Math.round(rect.y),w:Math.round(rect.w),h:Math.round(rect.h)}),sync:sync,applyInputs:applyInputs,canvas:c};
}

/* ------------------------- blur region stage ------------------------- */
async function makeBlurUI(extra,im){
  const s=Math.min(1,640/im.width);
  const c=canvas(im.width*s,im.height*s); c.className='stage-canvas';
  c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  const wrap=document.createElement('div'); wrap.className='image-stage'; wrap.appendChild(c);
  const layer=document.createElement('div'); layer.className='crop-layer blur-layer'; wrap.appendChild(layer);
  extra.innerHTML=''; extra.appendChild(wrap);
  const regions=[];
  function render(){ layer.innerHTML=''; regions.forEach(r=>{const d=document.createElement('div');d.className='blur-region';d.style.left=r.x+'px';d.style.top=r.y+'px';d.style.width=r.w+'px';d.style.height=r.h+'px';layer.appendChild(d);}); }
  let start=null,cur=null;
  layer.addEventListener('pointerdown',e=>{const b=layer.getBoundingClientRect();start={x:e.clientX-b.left,y:e.clientY-b.top};cur=document.createElement('div');cur.className='blur-region blur-region--live';layer.appendChild(cur);try{layer.setPointerCapture(e.pointerId);}catch(err){}});
  layer.addEventListener('pointermove',e=>{if(!start||!cur)return;const b=layer.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;cur.style.left=Math.min(start.x,x)+'px';cur.style.top=Math.min(start.y,y)+'px';cur.style.width=Math.abs(x-start.x)+'px';cur.style.height=Math.abs(y-start.y)+'px';});
  layer.addEventListener('pointerup',e=>{if(!start)return;const b=layer.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;const r={x:Math.min(start.x,x),y:Math.min(start.y,y),w:Math.abs(x-start.x),h:Math.abs(y-start.y)};if(r.w>5&&r.h>5){regions.push(r);render();}else if(cur)cur.remove();start=null;cur=null;});
  render();
  return {regions:()=>regions,scale:()=>({x:im.width/c.width,y:im.height/c.height}),canvas:c,clear:()=>{regions.length=0;render();}};
}

/* ------------------------ background removal worker ------------------------ */
/* Border-seeded flood fill with median background colour and source-colour
   propagation, so gradients and shadows are removed instead of only flat corners. */
/* Row/column border estimation: removes gradients and flat backdrops without
   spreading into the subject. */
const BG_WORKER_SRC = `
self.onmessage=function(e){
  var d=e.data,data=new Uint8ClampedArray(d.buffer),w=d.width,h=d.height,tol=d.tol,feather=d.feather;
  var mx=d.sx,my=d.sy; /* magic-wand seed in 0..1, or -1 for border mode */
  var N=w*h;
  function rgb(p,c){var dr=data[p]-c[0],dg=data[p+1]-c[1],db=data[p+2]-c[2];return Math.sqrt((dr*dr+dg*dg+db*db)/3);}
  function median(v){v.sort(function(a,b){return a-b;});return v.length?v[v.length>>1]:0;}
  var bg;
  if(mx>=0){
    var sp=(Math.round(my*(h-1))*w+Math.round(mx*(w-1)))*4;
    bg=[data[sp],data[sp+1],data[sp+2]];
  }else{
    var sampX=[],sampY=[],sampZ=[];
    function sample(p){sampX.push(data[p]);sampY.push(data[p+1]);sampZ.push(data[p+2]);}
    var step=Math.max(1,Math.floor(Math.min(w,h)/120));
    for(var x=0;x<w;x+=step){sample(x*4);sample(((h-1)*w+x)*4);}
    for(var y=0;y<h;y+=step){sample(y*w*4);sample((y*w+w-1)*4);}
    bg=[median(sampX),median(sampY),median(sampZ)];
  }
  var rowBg=[],colBg=[];
  if(mx<0){
    function edgeBg(ids){
      var s=[0,0,0],n=0;
      for(var k=0;k<ids.length;k++){var p=ids[k]*4;if(rgb(p,bg)<=tol*1.8){s[0]+=data[p];s[1]+=data[p+1];s[2]+=data[p+2];n++;}}
      return n?[s[0]/n,s[1]/n,s[2]/n]:bg;
    }
    for(var y=0;y<h;y++)rowBg.push(edgeBg([y*w,y*w+w-1]));
    for(var x=0;x<w;x++)colBg.push(edgeBg([x,(h-1)*w+x]));
  }
  function score(x,y){
    var p=(y*w+x)*4;
    return mx>=0?rgb(p,bg):Math.min(rgb(p,bg),rgb(p,rowBg[y]),rgb(p,colBg[x]));
  }
  /* Flood fill from the clicked point (magic wand) or the image border:
     only the connected region of that colour is removed. */
  var seen=new Uint8Array(N),queue=new Int32Array(N),head=0,tail=0;
  function add(i){if(seen[i])return;seen[i]=1;queue[tail++]=i;}
  if(mx>=0){
    var sy0=Math.round(my*(h-1)),sx0=Math.round(mx*(w-1));
    if(score(sx0,sy0)<=tol)add(sy0*w+sx0);
  }else{
    for(var x=0;x<w;x++){if(score(x,0)<=tol)add(x);if(score(x,h-1)<=tol)add((h-1)*w+x);}
    for(var y=1;y<h-1;y++){if(score(0,y)<=tol)add(y*w);if(score(w-1,y)<=tol)add(y*w+w-1);}
  }
  while(head<tail){
    var i=queue[head++],x=i%w,y=(i-x)/w;
    if(x>0&&!seen[i-1]&&score(x-1,y)<=tol)add(i-1);
    if(x<w-1&&!seen[i+1]&&score(x+1,y)<=tol)add(i+1);
    if(y>0&&!seen[i-w]&&score(x,y-1)<=tol)add(i-w);
    if(y<h-1&&!seen[i+w]&&score(x,y+1)<=tol)add(i+w);
  }
  var alpha=new Uint8Array(N);alpha.fill(255);
  for(var i=0;i<N;i++){
    if(!seen[i])continue;
    var x=i%w,y=(i-x)/w,s=score(x,y);
    alpha[i]=s<tol*0.6?0:(s>=tol?255:Math.round(255*(tol-s)/(tol*0.4)));
  }
  if(feather>0&&feather<100){
    var blurred=alpha.slice(),f=feather/100;
    for(var y=1;y<h-1;y++)for(var x=1;x<w-1;x++){
      var i=y*w+x,v=alpha[i];if(v===0||v===255)continue;
      var sum=0;for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++)sum+=alpha[i+dy*w+dx];
      blurred[i]=Math.round(v+(sum/9-v)*f);
    }
    alpha=blurred;
  }
  for(var i=0;i<N;i++)data[i*4+3]=alpha[i];
  self.postMessage({id:d.id,buffer:data.buffer,width:w,height:h},[data.buffer]);
};
`;
let bgWorker=null;
function getBgWorker(){
  if(bgWorker) return bgWorker;
  try{
    const u=URL.createObjectURL(new Blob([BG_WORKER_SRC],{type:'text/javascript'}));
    bgWorker=new Worker(u);
    URL.revokeObjectURL(u); // worker already holds the script
  }catch(e){ return null; }
  return bgWorker;
}
let bgSeq=0;
async function removeBg(im,w,h,tol,feather,seed){
  const c=canvas(w,h),ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0,w,h);
  const idata=ctx.getImageData(0,0,w,h),copy=new Uint8ClampedArray(idata.data);
  const worker=getBgWorker();
  if(!worker){ /* synchronous fallback */
    const data=copy;
    const dist=(p,c)=>Math.abs(data[p]-c[0])+Math.abs(data[p+1]-c[1])+Math.abs(data[p+2]-c[2]);
    const alpha=new Uint8Array(w*h);alpha.fill(255);
    const queue=new Int32Array(w*h);let head=0,tail=0;
    const add=i=>{if(alpha[i]!==255)return;alpha[i]=0;queue[tail++]=i;};
    const target=seed?[data[(Math.round(seed.y*(h-1))*w+Math.round(seed.x*(w-1)))*4],
      data[(Math.round(seed.y*(h-1))*w+Math.round(seed.x*(w-1)))*4+1],
      data[(Math.round(seed.y*(h-1))*w+Math.round(seed.x*(w-1)))*4+2]]:null;
    if(seed){
      const sy0=Math.round(seed.y*(h-1)),sx0=Math.round(seed.x*(w-1));
      if(dist((sy0*w+sx0)*4,target)<=tol)add(sy0*w+sx0);
    }else{
      for(let x=0;x<w;x++){
        const a=x*4,b=((h-1)*w+x)*4;
        const c=[(data[a]+data[b])/2,(data[a+1]+data[b+1])/2,(data[a+2]+data[b+2])/2];
        if(dist(a,c)<=tol)add(x);if(dist(b,c)<=tol)add((h-1)*w+x);
      }
      for(let y=1;y<h-1;y++){
        const a=y*w*4,b=(y*w+w-1)*4;
        const c=[(data[a]+data[b])/2,(data[a+1]+data[b+1])/2,(data[a+2]+data[b+2])/2];
        if(dist(a,c)<=tol)add(y*w);if(dist(b,c)<=tol)add(y*w+w-1);
      }
    }
    while(head<tail){
      const i=queue[head++],x=i%w,y=(i-x)/w,c=target||[(data[(y*w)*4]+data[(y*w+w-1)*4])/2,
        (data[(y*w)*4+1]+data[(y*w+w-1)*4+1])/2,(data[(y*w)*4+2]+data[(y*w+w-1)*4+2])/2];
      if(x>0&&alpha[i-1]===255&&dist((i-1)*4,c)<=tol)add(i-1);
      if(x<w-1&&alpha[i+1]===255&&dist((i+1)*4,c)<=tol)add(i+1);
      if(y>0&&alpha[i-w]===255&&dist((i-w)*4,target||c)<=tol)add(i-w);
      if(y<h-1&&alpha[i+w]===255&&dist((i+w)*4,target||c)<=tol)add(i+w);
    }
    for(let i=0;i<w*h;i++)data[i*4+3]=alpha[i]?255:0;
    idata.data.set(data);ctx.putImageData(idata,0,0);return c;
  }
  return await new Promise((res,rej)=>{
    const my=++bgSeq;
    const onMsg=e=>{
      if(e.data.id!==my)return;
      worker.removeEventListener('message',onMsg);
      const out=ctx.createImageData(w,h); out.data.set(new Uint8ClampedArray(e.data.buffer)); ctx.putImageData(out,0,0); res(c);
    };
    worker.addEventListener('message',onMsg);
    const timer=setTimeout(()=>{worker.removeEventListener('message',onMsg);rej(new Error('Background worker timed out'));},15000);
    worker.addEventListener('message',()=>clearTimeout(timer),{once:true});
    worker.postMessage({id:my,buffer:copy.buffer,width:w,height:h,tol:tol,feather:feather,sx:seed?seed.x:-1,sy:seed?seed.y:-1},[copy.buffer]);
  });
}

/* ============================== TOOLS ============================== */

/* 1 — Compress IMAGE */
INITERS['image-compress']=function(panel){
  const render=(ctx,w,h,im,get)=>{ ctx.clearRect(0,0,w,h); ctx.drawImage(im,0,0,w,h); };
  const outType=(get,f)=>{
    const fmt=get('cmpF');
    if(fmt==='png') return 'image/png';
    if(fmt==='webp') return 'image/webp';
    if(fmt==='jpeg') return 'image/jpeg';
    const ext=((f&&f.name)||'').split('.').pop().toLowerCase();
    return ext==='png'?'image/png':ext==='webp'?'image/webp':'image/jpeg';
  };
  const outExt=(get,f)=>outType(get,f).split('/')[1].replace('jpeg','jpg');
  imageTool(panel,{button:'Compress images',zipName:'compressed_images',render,
    options:opts([
      presets([['80','Balanced'],['60','Smaller'],['92','Best quality']]),
      range('cmpQ','JPG / WebP quality',20,98,80),
      select('cmpF','Output format',[['keep','Keep original'],['jpeg','JPG'],['webp','WebP'],['png','PNG']]),
      advanced(field('Target size (KB, optional)','<input id="cmpTarget" type="number" min="10" placeholder="e.g. 300" />'))
    ]),
    afterDraw:async(cv,bar,get)=>{
      const target=Number(get('cmpTarget'))||0;
      const fmt=get('cmpF'), q=Number(get('cmpQ'))/100;
      const type=fmt==='jpeg'?'image/jpeg':fmt==='webp'?'image/webp':fmt==='png'?'image/png':'image/jpeg';
      const blob=await new Promise(r=>cv.toBlob(r,type,q));
      let extra=' · ~'+fmtSize(blob.size);
      if(target){
        let qq=q, out=blob;
        for(let i=0;i<7&&out.size>target*1024&&qq>0.25;i++){ qq-=0.08; out=await new Promise(r=>cv.toBlob(r,type,qq)); }
        extra+=' · target '+Math.round(qq*100)+'%';
      }
      bar.querySelector('.live-dims').textContent=cv.width+' × '+cv.height+extra;
    },
    fullSize:(im)=>({w:im.width,h:im.height}),
    type:outType,
    quality:get=>Number(get('cmpQ'))/100,
    name:(f,get)=>outName(f,'-compressed',outExt(get,f)),
    process:(files,get,panel)=>processAll(files,get,{panel,target:g=>g('cmpTarget'),fullSize:(im)=>({w:im.width,h:im.height}),render,type:outType,quality:g=>Number(g('cmpQ'))/100,name:(f,g)=>outName(f,'-compressed',outExt(g,f))})
  });
  bindPresets(panel,p=>{const q={Balanced:80,Smaller:60,'Best quality':92}[p];if(q)panel.querySelector('#cmpQ').value=q;});
};

/* 2 — Resize IMAGE */
const RESIZE_PRESETS=[['custom','Custom'],['1080x1080','IG Post'],['1080x1920','IG Story'],['1200x628','FB Post'],['851x315','FB Cover'],['1600x900','X Post'],['1280x720','YT Thumb'],['1200x627','LinkedIn']];
function resizeFormat(get,file){
  const fmt=get('rsF')||'keep';
  if(fmt==='png') return {type:'image/png',ext:'png'};
  if(fmt==='webp') return {type:'image/webp',ext:'webp'};
  if(fmt==='jpeg') return {type:'image/jpeg',ext:'jpg'};
  const orig=(file&&file.name||'').split('.').pop().toLowerCase();
  if(orig==='png'||orig==='webp') return {type:'image/'+orig,ext:orig};
  return {type:'image/jpeg',ext:'jpg'};
}
function resizeDims(im,get){
  if(get('rsTab')==='pct'){
    const s=Math.max(0.05,Math.min(3,(Number(get('rsPct'))||100)/100));
    return {w:Math.round(im.width*s),h:Math.round(im.height*s)};
  }
  const W=Math.max(0,Math.round(Number(get('rsW'))||0));
  const H=Math.max(0,Math.round(Number(get('rsH'))||0));
  if(W&&H) return {w:W,h:H};
  if(W) return {w:W,h:Math.max(1,Math.round(im.height*W/im.width))};
  if(H) return {h:H,w:Math.max(1,Math.round(im.width*H/im.height))};
  return {w:im.width,h:im.height};
}
INITERS['image-resize']=function(panel){
  const render=(ctx,w,h,im)=>{
    ctx.clearRect(0,0,w,h);
    ctx.imageSmoothingEnabled=true;
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(im,0,0,w,h);
  };
  const tool=imageTool(panel,{button:'Resize images',zipName:'resized_images',render,
    previewSize:(im,get)=>{const d=resizeDims(im,get);const s=Math.min(1,MAX_PREVIEW/Math.max(d.w,d.h));return {w:Math.max(1,Math.round(d.w*s)),h:Math.max(1,Math.round(d.h*s))};},
    dims:(im,get)=>{const d=resizeDims(im,get);return Math.max(1,Math.min(8000,d.w))+' × '+Math.max(1,Math.min(8000,d.h));},
    options:opts([
      '<div class="seg-row" role="tablist" aria-label="Resize mode"><button type="button" class="seg-btn active" data-tab="size" role="tab" aria-selected="true" aria-controls="rsSizeWrap">By size</button><button type="button" class="seg-btn" data-tab="pct" role="tab" aria-selected="false" aria-controls="rsPctWrap">As percentage</button></div>',
      '<input id="rsTab" type="hidden" value="size" />',
      presets(RESIZE_PRESETS),
      '<div class="field field--wide" id="rsSizeWrap" role="tabpanel"><label>Dimensions (px)</label><div class="size-row"><input id="rsW" type="number" min="1" max="8000" inputmode="numeric" placeholder="width" aria-label="Width in pixels" /><button type="button" id="rsLock" class="lock-btn" aria-pressed="true" title="Aspect ratio locked" aria-label="Lock aspect ratio"><i class="fa-solid fa-link"></i></button><input id="rsH" type="number" min="1" max="8000" inputmode="numeric" placeholder="height" aria-label="Height in pixels" /></div><small class="field-hint" id="rsSizeHint"></small></div>',
      '<div class="field field--wide" id="rsPctWrap" role="tabpanel" hidden><label for="rsPct">Scale (%)</label><input id="rsPct" type="range" min="5" max="300" value="100" /><small class="field-hint" id="rsPctHint">100%</small></div>',
      select('rsF','Output format',[['keep','Keep original'],['jpeg','JPG'],['png','PNG'],['webp','WebP']]),
      range('rsQ','Quality',30,100,94),
      field('Target size (KB, optional)','<input id="rsTarget" type="number" min="10" placeholder="e.g. 300" />')
    ]),
    fullSize:(im,get)=>{const d=resizeDims(im,get);return {w:Math.max(1,Math.min(8000,d.w)),h:Math.max(1,Math.min(8000,d.h))};},
    type:(g,f)=>resizeFormat(g,f).type,
    quality:g=>Math.max(0.3,Number(g('rsQ')||94)/100),
    name:(f,g)=>outName(f,'-resized',resizeFormat(g,f).ext),
    process:(files,get,panel)=>processAll(files,get,{panel,fullSize:(im,g)=>{const d=resizeDims(im,g);return {w:Math.max(1,Math.min(8000,d.w)),h:Math.max(1,Math.min(8000,d.h))};},render,type:(g,f)=>resizeFormat(g,f).type,quality:g=>Math.max(0.3,Number(g('rsQ')||94)/100),target:g=>g('rsTarget'),name:(f,g)=>outName(f,'-resized',resizeFormat(g,f).ext)}),
    afterDraw:()=>syncHint()
  });
  const q=sel=>panel.querySelector(sel);
  const tabEl=q('#rsTab'), wEl=q('#rsW'), hEl=q('#rsH'), pctEl=q('#rsPct'), lockBtn=q('#rsLock');
  const sizeWrap=q('#rsSizeWrap'), pctWrap=q('#rsPctWrap');
  let lockOn=true;
  const src=()=>{const l=tool.live();return l&&l.getImage?l.getImage():null;};
  function syncTab(){
    const pct=tabEl.value==='pct';
    sizeWrap.hidden=pct; pctWrap.hidden=!pct;
    panel.querySelectorAll('.seg-btn').forEach(b=>{const on=b.dataset.tab===tabEl.value;b.classList.toggle('active',on);b.setAttribute('aria-selected',on?'true':'false');});
  }
  function syncLock(){
    lockBtn.classList.toggle('off',!lockOn);
    lockBtn.setAttribute('aria-pressed',lockOn?'true':'false');
    lockBtn.title=lockOn?'Aspect ratio locked':'Aspect ratio unlocked';
    lockBtn.innerHTML='<i class="fa-solid '+(lockOn?'fa-link':'fa-link-slash')+'"></i>';
  }
  function syncHint(){
    const im=src();
    const sh=q('#rsSizeHint');
    if(sh) sh.textContent=im?('Original '+im.width+' × '+im.height):'';
    const ph=q('#rsPctHint');
    if(ph&&im){const s=Math.max(0.05,Math.min(3,(Number(pctEl.value)||100)/100));ph.textContent=pctEl.value+'% · '+Math.round(im.width*s)+' × '+Math.round(im.height*s);}
    else if(ph) ph.textContent=pctEl.value+'%';
  }
  function setPreset(name){ panel.querySelectorAll('.preset-btn').forEach(b=>b.classList.toggle('active',b.dataset.preset===name)); }
  function setTab(t){ if(tabEl.value!==t){tabEl.value=t;syncTab();if(t==='pct')setPreset('');} }
  panel.querySelectorAll('.seg-btn').forEach(b=>b.addEventListener('click',()=>{setTab(b.dataset.tab);panel.dispatchEvent(new Event('input',{bubbles:true}));}));
  lockBtn.addEventListener('click',()=>{
    lockOn=!lockOn; syncLock();
    const im=src();
    if(lockOn&&im&&im.width&&wEl.value) hEl.value=Math.max(1,Math.round(Number(wEl.value)*im.height/im.width));
    panel.dispatchEvent(new Event('input',{bubbles:true}));
  });
  wEl.addEventListener('input',()=>{
    setTab('size'); setPreset('custom');
    const im=src();
    if(lockOn&&im&&im.width){const W=Number(wEl.value);if(W>0)hEl.value=Math.max(1,Math.round(W*im.height/im.width));}
    syncHint();
  });
  hEl.addEventListener('input',()=>{
    setTab('size'); setPreset('custom');
    const im=src();
    if(lockOn&&im&&im.width){const H=Number(hEl.value);if(H>0)wEl.value=Math.max(1,Math.round(H*im.width/im.height));}
    syncHint();
  });
  pctEl.addEventListener('input',()=>{setTab('pct');syncHint();});
  bindPresets(panel,p=>{
    if(p==='custom'){
      setTab('size');
      const im=src();
      if(im){wEl.value=im.width;hEl.value=im.height;}else{wEl.value='';hEl.value='';}
    }else{
      const m=/^(\d+)x(\d+)$/.exec(p);
      if(m){setTab('size');wEl.value=m[1];hEl.value=m[2];lockOn=true;syncLock();}
    }
    syncHint();
  });
  syncTab();syncLock();syncHint();
};

/* 3 — Crop IMAGE */
INITERS['image-crop']=function(panel){
  let ui=null, live=null;
  const render=(ctx,w,h,im,get)=>{
    const r={x:Number(get('cpX'))||0,y:Number(get('cpY'))||0,w:Number(get('cpW'))||100,h:Number(get('cpH'))||100};
    const x=Math.max(0,Math.min(r.x,im.width-1)),y=Math.max(0,Math.min(r.y,im.height-1));
    const sw=Math.max(1,Math.min(r.w,im.width-x)),sh=Math.max(1,Math.min(r.h,im.height-y));
    ctx.clearRect(0,0,w,h); ctx.drawImage(im,x,y,sw,sh,0,0,w,h);
  };
  const t0=imageTool(panel,{button:'Crop images',zipName:'cropped_images',render,
    options:opts([
      presets([['free','Free'],['1:1','1 : 1'],['4:3','4 : 3'],['16:9','16 : 9'],['9:16','9 : 16']]),
      field('Rectangle (px)','<div class="quad"><input id="cpX" type="number" placeholder="X" /><input id="cpY" type="number" placeholder="Y" /><input id="cpW" type="number" placeholder="W" /><input id="cpH" type="number" placeholder="H" /></div>'),
      select('cpF','Format',[['jpeg','JPG'],['png','PNG'],['webp','WebP']]),
      advanced(range('cpZoom','Preview zoom',40,100,100))
    ]),
    onFiles:async(files,extra,get,l)=>{
      const im=await decodeAny(await prepareImage(files[0]));
      ui=await makeCropUI(extra,im,{x:panel.querySelector('#cpX'),y:panel.querySelector('#cpY'),w:panel.querySelector('#cpW'),h:panel.querySelector('#cpH')});
      const result=document.createElement('canvas'); result.className='crop-result'; result.id='cropResult';
      const lab=document.createElement('div'); lab.className='file-hint'; lab.textContent='Output preview';
      extra.appendChild(lab); extra.appendChild(result);
      const upd=()=>{
        const d=ui.rect(), s=Math.min(1,520/Math.max(d.w,d.h));
        result.width=Math.max(1,Math.round(d.w*s)); result.height=Math.max(1,Math.round(d.h*s));
        render(result.getContext('2d'),result.width,result.height,im,get);
      };
      panel.addEventListener('input',upd); panel.addEventListener('change',upd);
      ui.canvas.addEventListener('pointerup',upd); ui.canvas.addEventListener('pointermove',()=>{ if(ui) upd(); });
      upd();
    },
    fullSize:(im)=>({w:im.width,h:im.height}),
    type:g=>g('cpF')==='png'?'image/png':g('cpF')==='webp'?'image/webp':'image/jpeg',
    quality:()=>0.94,
    name:(f,g)=>outName(f,'-cropped',g('cpF')==='png'?'png':g('cpF')==='webp'?'webp':'jpg'),
    process:(files,get,panel)=>processAll(files,get,{panel,fullSize:im=>({w:im.width,h:im.height}),render,type:g=>g('cpF')==='png'?'image/png':g('cpF')==='webp'?'image/webp':'image/jpeg',quality:()=>0.94,name:(f,g)=>outName(f,'-cropped',g('cpF')==='png'?'png':g('cpF')==='webp'?'webp':'jpg')})
  });
  bindPresets(panel,p=>{
    if(!ui||p==='free')return;
    const r=ui.rect(), ratios={'1:1':1,'4:3':4/3,'16:9':16/9,'9:16':9/16};
    const ar=ratios[p]; let w=r.w,h=Math.round(w/ar);
    if(h>r.h){h=r.h;w=Math.round(h*ar);}
    panel.querySelector('#cpW').value=w; panel.querySelector('#cpH').value=h;
    if(ui)ui.applyInputs();
    panel.dispatchEvent(new Event('input',{bubbles:true}));
  });
  return t0;
};

/* 4 — Convert to JPG */
INITERS['image-to-jpg']=function(panel){
  const render=(ctx,w,h,im,get)=>{ctx.clearRect(0,0,w,h);ctx.fillStyle=get('ijBg')||'#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(im,0,0,w,h);};
  imageTool(panel,{button:'Convert to JPG',zipName:'converted_jpg',render,
    options:opts([range('ijQ','Quality',30,98,92),color('ijBg','Background colour (fills transparency)','#ffffff')]),
    fullSize:im=>({w:im.width,h:im.height}),type:()=> 'image/jpeg',quality:g=>Number(g('ijQ'))/100,name:f=>outName(f,'','jpg'),
    process:(files,get,panel)=>processAll(files,get,{panel,fullSize:im=>({w:im.width,h:im.height}),render,type:()=> 'image/jpeg',quality:g=>Number(g('ijQ'))/100,name:f=>outName(f,'','jpg')})
  });
};

/* 5 — Convert from JPG */
let gifencModule=null;
async function getGifenc(){
  if(!gifencModule){
    try{ gifencModule=await import((window.__BASE_PATH__||'')+'assets/vendor/gifenc.esm.js'); }
    catch(e){ gifencModule=await import('https://cdn.jsdelivr.net/npm/gifenc@1.0.3/dist/gifenc.esm.js'); }
  }
  return gifencModule;
}
INITERS['jpg-to-image']=function(panel){
  const render=(ctx,w,h,im)=>{ctx.clearRect(0,0,w,h);ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(im,0,0,w,h);};
  imageTool(panel,{button:'Convert images',zipName:'converted_images',render,
    options:opts([
      select('jiF','Output format',[['png','PNG'],['gif','Animated GIF']]),
      advanced(field('GIF delay (ms)','<input id="jiD" type="number" min="20" max="2000" value="120" />')+field('GIF width','<input id="jiW" type="number" min="64" max="1200" value="480" />'))
    ]),
    process:async(files,get,panel)=>{
      if(get('jiF')==='gif'){
        const g=await getGifenc(), enc=g.GIFEncoder();
        const W=Math.max(64,Math.min(1200,Number(get('jiW'))||480));
        const first=await decodeAny(await prepareImage(files[0]));
        const H=Math.max(1,Math.round(first.height*W/first.width));
        const delay=Math.max(20,Number(get('jiD'))||120);
        for(const f of files){
          const im=await decodeAny(await prepareImage(f));
          const c=canvas(W,H),ctx=c.getContext('2d',{willReadFrequently:true});
          ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.drawImage(im,0,0,W,H);
          const rgba=ctx.getImageData(0,0,W,H).data, pal=g.quantize(rgba,256,'rgb565');
          enc.writeFrame(g.applyPalette(rgba,pal),W,H,{palette:pal,delay:delay});
          setProgress(panel,10+Math.round(70*files.indexOf(f)/files.length));
        }
        enc.finish();
        return [{blob:new Blob([enc.bytes()],{type:'image/gif'}),name:'animated.gif'}];
      }
      return await processAll(files,get,{panel,fullSize:im=>({w:im.width,h:im.height}),render,type:()=> 'image/png',quality:()=>1,name:f=>outName(f,'','png')});
    }
  });
};

/* 6 — Photo editor */
const PHOTO_PRESETS=[['none','Original'],['film','Film'],['noir','Noir'],['vintage','Vintage'],['fresh','Fresh'],['warm','Warm'],['cool','Cool'],['drama','Drama']];
function num(get,id,d){ const v=Number(get(id)); return isFinite(v)?v:d; }
function applyFx(ctx,w,h,src,get){
  const fx=get('peFx')||'none', k=Math.max(0,Math.min(2,num(get,'peFxK',100)/100));
  if(fx==='none'||k<=0) return;
  if(fx==='pixelate'){
    const step=Math.max(2,Math.round(28*k)), c=canvas(Math.max(1,Math.round(w/step)),Math.max(1,Math.round(h/step)));
    c.getContext('2d').drawImage(src,0,0,c.width,c.height);
    ctx.clearRect(0,0,w,h); ctx.imageSmoothingEnabled=false; ctx.drawImage(c,0,0,w,h); ctx.imageSmoothingEnabled=true; return;
  }
  if(fx==='motion'){
    ctx.clearRect(0,0,w,h); ctx.globalAlpha=Math.min(0.5,0.18*k);
    for(let i=-4;i<=4;i++) ctx.drawImage(src,i*3*k,0,w,h);
    ctx.globalAlpha=1; return;
  }
  if(fx==='blur'||fx==='gaussian'){
    ctx.clearRect(0,0,w,h); ctx.filter='blur('+(5*k)+'px)'; ctx.drawImage(src,0,0,w,h); ctx.filter='none'; return;
  }
  if(fx==='duotone'||fx==='sketch'){
    const tmp=canvas(w,h),tc=tmp.getContext('2d',{willReadFrequently:true});tc.drawImage(src,0,0);
    const d=tc.getImageData(0,0,w,h),a=d.data;
    const c1=fx==='duotone'?[25,35,90]:[0,0,0], c2=fx==='duotone'?[255,120,80]:[255,255,255];
    for(let i=0;i<a.length;i+=4){
      const l=(a[i]*0.299+a[i+1]*0.587+a[i+2]*0.114)/255;
      const v=fx==='sketch'?Math.min(255,255-(1-l)*255*k):l;
      a[i]=c1[0]+(c2[0]-c1[0])*v; a[i+1]=c1[1]+(c2[1]-c1[1])*v; a[i+2]=c1[2]+(c2[2]-c1[2])*v;
    }
    tc.putImageData(d,0,0);ctx.clearRect(0,0,w,h);ctx.drawImage(tmp,0,0);return;
  }
}
function drawEdited(ctx,w,h,im,get){
  const br=num(get,'peB',100),ct=num(get,'peC',100),sat=num(get,'peS',100),exp=num(get,'peExp',100)/100;
  const blur=num(get,'peBlur',0),gr=num(get,'peG',0),sep=num(get,'peSep',0);
  const temp=num(get,'peTemp',0),tint=num(get,'peTint',0),hi=num(get,'peHi',0),sh=num(get,'peSh',0);
  const sharp=num(get,'peSharp',0),vig=num(get,'peVig',0),grain=num(get,'peGrain',0);
  const flip=get('peFlip')||'none',rot=num(get,'peRot',0),straight=num(get,'peStraight',0);
  ctx.clearRect(0,0,w,h);
  ctx.save(); ctx.translate(w/2,h/2); ctx.rotate((rot+straight)*Math.PI/180);
  if(flip==='h'||flip==='both')ctx.scale(-1,1);
  if(flip==='v'||flip==='both')ctx.scale(1,-1);
  const s=Math.max(Math.abs(w/im.width),Math.abs(h/im.height))*1.02;
  ctx.filter='brightness('+(br*exp)+'%) contrast('+ct+'%) saturate('+sat+'%) blur('+blur+'px) grayscale('+gr+'%) sepia('+sep+'%)';
  ctx.drawImage(im,-im.width*s/2,-im.height*s/2,im.width*s,im.height*s); ctx.filter='none'; ctx.restore();
  if(temp){ctx.globalCompositeOperation='overlay';ctx.fillStyle=temp>0?'rgba(255,170,80,'+Math.min(.5,temp/200)+')':'rgba(70,150,255,'+Math.min(.5,-temp/200)+')';ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='source-over';}
  if(tint){ctx.globalCompositeOperation='soft-light';ctx.fillStyle=tint>0?'rgba(255,80,180,'+Math.min(.5,tint/200)+')':'rgba(80,255,140,'+Math.min(.5,-tint/200)+')';ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='source-over';}
  if(hi){ctx.globalCompositeOperation='screen';const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,'+Math.min(.35,Math.abs(hi)/250)+')');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=hi>0?g:'rgba(0,0,0,0)';ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='source-over';}
  if(sh){ctx.globalCompositeOperation='multiply';const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,'+Math.min(.4,Math.abs(sh)/250)+')');ctx.fillStyle=sh<0?g:'rgba(255,255,255,0)';ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='source-over';}
  if(sharp>0){
    const tmp=canvas(w,h),tc=tmp.getContext('2d',{willReadFrequently:true});tc.drawImage(ctx.canvas,0,0);
    const d=tc.getImageData(0,0,w,h),a=d.data,out=new Uint8ClampedArray(a);
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
      const i=(y*w+x)*4;
      for(let c=0;c<3;c++){const v=a[i+c]*2-(a[i-4+c]+a[i+4+c]+a[i-w*4+c]+a[i+w*4+c])/4;out[i+c]=Math.max(0,Math.min(255,a[i+c]+(v-a[i+c])*sharp/250));}
    }
    d.data.set(out);tc.putImageData(d,0,0);ctx.clearRect(0,0,w,h);ctx.drawImage(tmp,0,0);
  }
  const fxSrc=canvas(w,h);fxSrc.getContext('2d').drawImage(ctx.canvas,0,0);
  applyFx(ctx,w,h,fxSrc,get);
  if(vig>0){const g=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*0.25,w/2,h/2,Math.max(w,h)*0.72);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,'+(vig/200)+')');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);}
  if(grain>0){const tile=canvas(64,64),tc=tile.getContext('2d'),d=tc.createImageData(64,64);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=Math.round(grain*1.5);}tc.putImageData(d,0,0);ctx.globalAlpha=Math.min(0.4,grain/200);ctx.fillStyle=ctx.createPattern(tile,'repeat');ctx.fillRect(0,0,w,h);ctx.globalAlpha=1;}
  const fw=num(get,'peFW',0);
  if(fw>0){const k=fw*w/900;ctx.strokeStyle=get('peFrame')||'#e5322d';ctx.lineWidth=Math.max(1,k*2);ctx.strokeRect(k,k,w-k*2,h-k*2);}
  const text=(get('peText')||'').trim();
  if(text){const fs=Math.max(10,Math.min(num(get,'peSize',36),w/10));ctx.font='800 '+fs+'px Inter,Arial,sans-serif';ctx.textAlign='left';ctx.textBaseline='top';ctx.lineWidth=Math.max(2,fs/9);ctx.strokeStyle='#000';ctx.strokeText(text,w*0.05,h*0.82);ctx.fillStyle=get('peColor')||'#fff';ctx.fillText(text,w*0.05,h*0.82);}
  const sticker=get('peSticker');
  if(sticker){ctx.font=Math.round(w/7)+'px sans-serif';ctx.textAlign='right';ctx.textBaseline='top';ctx.fillText(sticker,w*0.94,w*0.03);}
}
INITERS['photo-editor']=function(panel){
  imageTool(panel,{button:'Apply edits',zipName:'edited_photos',multiple:false,
    render:(ctx,w,h,im,get)=>drawEdited(ctx,w,h,im,get),
    options:opts([
      presets(PHOTO_PRESETS),
      range('peExp','Exposure',50,180,100),range('peB','Brightness',50,160,100),range('peC','Contrast',50,180,100),range('peS','Saturation',0,220,100),
      range('peTemp','Temperature',-100,100,0),range('peTint','Tint',-100,100,0),range('peHi','Highlights',-100,100,0),range('peSh','Shadows',-100,100,0),
      range('peSharp','Sharpness',0,100,0),range('peBlur','Blur',0,12,0),range('peG','Grayscale',0,100,0),range('peSep','Sepia',0,100,0),range('peVig','Vignette',0,100,0),range('peGrain','Film grain',0,80,0),
      select('peFx','Effect',[['none','None'],['duotone','Duotone'],['sketch','Sketch'],['pixelate','Pixelate'],['motion','Motion blur'],['blur','Gaussian blur']]),range('peFxK','Effect intensity',0,200,100),
      select('peFlip','Flip',[['none','None'],['h','Horizontal'],['v','Vertical'],['both','Both']]),select('peRot','Rotate',[['0','0°'],['90','90°'],['180','180°'],['270','270°']]),range('peStraight','Straighten',-15,15,0),
      advanced([text('peText','Caption','','Your caption'),number('peSize','Caption size',36,10,160),color('peColor','Caption colour','#ffffff'),color('peFrame','Frame colour','#e5322d'),range('peFW','Frame width',0,40,0),select('peSticker','Sticker',[['','None'],['⭐','Star'],['❤️','Heart'],['😀','Smile'],['🔥','Fire'],['✨','Sparkle']])].join(''))
    ]),
    fullSize:im=>({w:im.width,h:im.height}),type:()=> 'image/jpeg',quality:()=>0.94,name:f=>outName(f,'-edited','jpg'),
    process:(files,get,panel)=>processAll(files,get,{panel,fullSize:im=>({w:im.width,h:im.height}),render:(ctx,w,h,im,g)=>drawEdited(ctx,w,h,im,g),type:()=> 'image/jpeg',quality:()=>0.94,name:f=>outName(f,'-edited','jpg')})
  });
  bindPresets(panel,p=>{
    const map={film:[105,110,110,85,8,0,0,0,12,0,0,22,20,12],noir:[105,135,0,0,0,0,0,0,18,0,100,0,35,0],vintage:[105,95,78,0,18,0,0,0,8,0,10,45,30,16],fresh:[108,112,122,0,-8,0,0,0,14,0,0,0,8,0],warm:[110,108,115,0,30,0,0,0,10,0,0,18,14,0],cool:[105,108,110,0,-30,0,0,0,10,0,0,0,10,0],drama:[105,145,105,0,0,0,0,0,25,0,0,0,45,8]};
    const v=map[p]; if(!v)return;
    const ids=['peExp','peB','peC','peS','peTemp','peTint','peHi','peSh','peSharp','peBlur','peG','peSep','peVig','peGrain'];
    ids.forEach((id,i)=>{const el=panel.querySelector('#'+id);if(el)el.value=v[i];});
    const fx=panel.querySelector('#peFx');if(fx)fx.value='none';
  });
};

/* 7 — Upscale Image */
INITERS['image-upscale']=function(panel){
  const AI_MODEL=(window.__BASE_PATH__||'')+'assets/vendor/realesr-general-x4v3.onnx';
  const TILE=128,PAD=8,SCALE=4;

  function cropId(src,x,y,w,h){
    const out=new ImageData(w,h);
    for(let row=0;row<h;row++){
      const from=((y+row)*src.width+x)*4;
      out.data.set(src.data.subarray(from,from+w*4),row*w*4);
    }
    return out;
  }

  async function aiRender(ctx,w,h,im,get){
    setStatus(panel,'Loading AI upscaler (bundled, ~4.6 MB)…','info');
    showProgress(panel,true);
    await ensureLib('ort');
    const ort=window.ort;
    ort.env.wasm.wasmPaths=new URL('assets/vendor/',document.baseURI).href;
    ort.env.wasm.numThreads=1;
    if(!window.__ocModelBuf){
      const res=await fetch(AI_MODEL,{mode:'cors'});
      if(!res.ok)throw new Error('AI model download failed ('+res.status+')');
      window.__ocModelBuf=await res.arrayBuffer();
    }
    if(!window.__ocSessionPromise){
      window.__ocSessionPromise=ort.InferenceSession.create(window.__ocModelBuf,{executionProviders:['wasm']});
    }
    const session=await window.__ocSessionPromise;
    setStatus(panel,'Enhancing with Real-ESRGAN…','info');

    const cap=512;
    const s=Math.min(1,cap/Math.max(im.width,im.height));
    if(s<1) setStatus(panel,'AI mode scales large images down to '+cap+'px first — output may be softer.','info');
    const sw=Math.max(1,Math.round(im.width*s)),sh=Math.max(1,Math.round(im.height*s));
    const small=canvas(sw,sh);
    const sctx=small.getContext('2d',{willReadFrequently:true});
    sctx.imageSmoothingEnabled=true;sctx.imageSmoothingQuality='high';
    sctx.drawImage(im,0,0,sw,sh);
    const src=sctx.getImageData(0,0,sw,sh).data;
    const out=canvas(sw*SCALE,sh*SCALE);
    const octx=out.getContext('2d');
    const step=TILE-2*PAD;
    let total=0,done=0;
    for(let y=0;y<sh;y+=step)for(let x=0;x<sw;x+=step)total++;
    for(let y=0;y<sh;y+=step){
      for(let x=0;x<sw;x+=step){
        const tw=Math.min(TILE,sw-x),th=Math.min(TILE,sh-y);
        const planes=new Float32Array(tw*th*3);
        const ip=tw*th;
        /* NCHW: three separate channel planes, not interleaved RGB. */
        for(let j=0;j<th;j++)for(let i=0;i<tw;i++){
          const p=((y+j)*sw+(x+i))*4,k=j*tw+i;
          planes[k]=src[p]/255;
          planes[ip+k]=src[p+1]/255;
          planes[2*ip+k]=src[p+2]/255;
        }
        const tensor=new ort.Tensor('float32',planes,[1,3,th,tw]);
        const feed={};feed[session.inputNames[0]]=tensor;
        const res=await session.run(feed);
        const od=res[session.outputNames[0]].data;
        const ow=tw*SCALE,oh=th*SCALE;
        const tile=new ImageData(ow,oh);
        const plane=ow*oh;
        for(let k=0;k<plane;k++){
          const p=k*4;
          tile.data[p]=Math.max(0,Math.min(255,od[k]*255));
          tile.data[p+1]=Math.max(0,Math.min(255,od[plane+k]*255));
          tile.data[p+2]=Math.max(0,Math.min(255,od[2*plane+k]*255));
          tile.data[p+3]=255;
        }
        const lx=x===0?0:PAD,rx=(x+tw===sw)?tw:tw-PAD;
        const ty=y===0?0:PAD,by=(y+th===sh)?th:th-PAD;
        const kw=rx-lx,kh=by-ty;
        if(kw>0&&kh>0){
          const piece=canvas(kw*SCALE,kh*SCALE);
          piece.getContext('2d').putImageData(cropId(tile,lx*SCALE,ty*SCALE,kw*SCALE,kh*SCALE),0,0);
          octx.drawImage(piece,(x+lx)*SCALE,(y+ty)*SCALE);
        }
        done++;
        setProgress(panel,Math.round(done/total*100));
      }
    }
    ctx.clearRect(0,0,w,h);
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    ctx.drawImage(out,0,0,w,h);
    showProgress(panel,false);
    setStatus(panel,'AI-enhanced with Real-ESRGAN (4x model).','success');
  }

  const basicRender=(ctx,w,h,im,get)=>{
    const q=get('upQ')||'quality';
    ctx.clearRect(0,0,w,h);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    if(q==='fast'){ctx.drawImage(im,0,0,w,h);return;}
    const half=canvas(Math.max(1,Math.round(w/2)),Math.max(1,Math.round(h/2)));
    const hc=half.getContext('2d');hc.imageSmoothingEnabled=true;hc.imageSmoothingQuality='high';hc.drawImage(im,0,0,half.width,half.height);
    ctx.drawImage(half,0,0,w,h);
    if(q==='detail'){
      const d=ctx.getImageData(0,0,w,h),a=d.data,out=new Uint8ClampedArray(a),W=w,H=h;
      for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
        const i=(y*W+x)*4;
        for(let k=0;k<3;k++){const v=a[i+k]*2-(a[i-4+k]+a[i+4+k]+a[i-W*4+k]+a[i+W*4+k])/4;out[i+k]=Math.max(0,Math.min(255,a[i+k]+(v-a[i+k])*0.22));}
      }
      d.data.set(out);ctx.putImageData(d,0,0);
    }
  };

  const render=async(ctx,w,h,im,get)=>{
    if(get('upEngine')==='ai'){
      try{ await aiRender(ctx,w,h,im,get); return; }
      catch(e){ setStatus(panel,'AI unavailable ('+e.message+') — using balanced mode.','error'); }
    }
    basicRender(ctx,w,h,im,get);
  };

  imageTool(panel,{button:'Upscale images',zipName:'upscaled_images',render,
    previewSize:(im,get)=>{const f=Number(get('upF'))||2;const w=Math.min(MAX_PREVIEW,im.width*f);return {w:w,h:Math.round(im.height*f*w/(im.width*f))};},
    options:opts([
      select('upEngine','Engine',[['quality','Fast (balanced)'],['ai','AI · Real-ESRGAN 4x (bundled, slower)']]),
      presets([['2','2x'],['3','3x'],['4','4x']]),
      select('upF','Scale factor',[['2','2x'],['3','3x'],['4','4x']]),
      select('upQ','Quality mode',[['quality','Balanced'],['detail','Sharpen detail'],['fast','Fast']]),
      select('upO','Format',[['png','PNG'],['jpeg','JPG'],['webp','WebP']]),
      '<p class="file-hint">AI mode runs on your device and can take a while on large images.</p>'
    ]),
    fullSize:(im,get)=>{const f=Number(get('upF'))||2;return {w:Math.min(8000,Math.round(im.width*f)),h:Math.min(8000,Math.round(im.height*f))};},
    type:g=>g('upO')==='png'?'image/png':g('upO')==='webp'?'image/webp':'image/jpeg',quality:()=>0.95,
    name:(f,g)=>outName(f,'-upscaled',g('upO')==='png'?'png':g('upO')==='webp'?'webp':'jpg'),
    process:(files,get,panel2,extra,live,ctl)=>processAll(files,get,{panel:panel2,ctl,fullSize:(im,g)=>{const f=Number(g('upF'))||2;return {w:Math.min(8000,Math.round(im.width*f)),h:Math.min(8000,Math.round(im.height*f))};},render,type:g=>g('upO')==='png'?'image/png':g('upO')==='webp'?'image/webp':'image/jpeg',quality:()=>0.95,name:f=>outName(f,'-upscaled','png')})
  });
  bindPresets(panel,p=>{const el=panel.querySelector('#upF');if(el)el.value=p;});
};

INITERS['remove-bg']=function(panel){
  /* U^2-Net p (Apache-2.0, xuebinqin/U-2-Net) runs on-device after a one-time
     ~5 MB model download. The border flood-fill below is the offline fallback. */
  const BG_MODEL=(window.__BASE_PATH__||'')+'assets/vendor/u2netp.onnx';
  const aiCache=new WeakMap();
  let aiWarned=false, wandSeed=null, wandBound=false;
  const S=320;
  async function aiAlpha(im,w,h){
    const hit=aiCache.get(im);
    if(hit&&hit.w===w&&hit.h===h) return hit.alpha;
    await ensureLib('ort');
    const ort=window.ort;
    ort.env.wasm.wasmPaths=new URL('assets/vendor/',document.baseURI).href;
    ort.env.wasm.numThreads=1;
    if(!window.__ocBgBuf){
      setStatus(panel,'Loading background model (first use)…','info');
      const res=await fetch(BG_MODEL,{mode:'cors'});
      if(!res.ok) throw new Error('Model download failed ('+res.status+')');
      window.__ocBgBuf=await res.arrayBuffer();
    }
    if(!window.__ocBgSession){
      window.__ocBgSession=ort.InferenceSession.create(window.__ocBgBuf,{executionProviders:['wasm']});
    }
    const session=await window.__ocBgSession;
    const small=canvas(S,S),sc=small.getContext('2d',{willReadFrequently:true});
    sc.drawImage(im,0,0,S,S);
    const src=sc.getImageData(0,0,S,S).data;
    const planes=new Float32Array(S*S*3);
    const mean=[0.485,0.456,0.406],std=[0.229,0.224,0.225];
    /* NCHW layout: channel planes are stored back-to-back, not interleaved. */
    for(let i=0;i<S*S;i++){
      planes[i]=(src[i*4]/255-mean[0])/std[0];
      planes[S*S+i]=(src[i*4+1]/255-mean[1])/std[1];
      planes[2*S*S+i]=(src[i*4+2]/255-mean[2])/std[2];
    }
    const feed={};feed[session.inputNames[0]]=new ort.Tensor('float32',planes,[1,3,S,S]);
    const out=await session.run(feed);
    const d=out[session.outputNames[0]].data;
    let mn=Infinity,mx=-Infinity;
    for(let i=0;i<d.length;i++){if(d[i]<mn)mn=d[i];if(d[i]>mx)mx=d[i];}
    const range=(mx-mn)||1;
    /* The ONNX model already emits sigmoid probabilities in 0..1. Stretch only
       raw-logit exports, otherwise confident masks get over-contrasted. */
    const prob=mx<=1.5&&mn>=-0.5;
    const mask=new Uint8ClampedArray(S*S*4);
    for(let i=0;i<S*S;i++){
      const v=prob?Math.round(255*Math.max(0,Math.min(1,d[i]))):Math.round(255*(d[i]-mn)/range);
      mask[i*4]=mask[i*4+1]=mask[i*4+2]=v;mask[i*4+3]=255;
    }
    const mc=canvas(S,S);mc.getContext('2d').putImageData(new ImageData(mask,S,S),0,0);
    const big=canvas(w,h),bc=big.getContext('2d',{willReadFrequently:true});
    bc.imageSmoothingEnabled=true;bc.imageSmoothingQuality='high';
    bc.drawImage(mc,0,0,w,h);
    const alpha=bc.getImageData(0,0,w,h).data;
    aiCache.set(im,{w,h,alpha});
    return alpha;
  }
  const render=async(ctx,w,h,im,get)=>{
    const tol=Number(get('bgTol'))||45, feather=Number(get('bgFeather'))||0;
    ctx.clearRect(0,0,w,h);ctx.drawImage(im,0,0,w,h);
    if(get('bgMode')==='ai'){
      try{
        const alpha=await aiAlpha(im,w,h);
        const idata=ctx.getImageData(0,0,w,h);
        for(let i=0;i<w*h;i++) idata.data[i*4+3]=alpha[i*4];
        ctx.putImageData(idata,0,0);
      }catch(e){
        if(!aiWarned){ setStatus(panel,'AI model unavailable — using fast background removal instead.','info'); aiWarned=true; }
        const c=await removeBg(im,w,h,tol,feather);
        ctx.clearRect(0,0,w,h);ctx.drawImage(c,0,0);
      }
    } else if(get('bgMode')==='wand'){
      if(wandSeed){
        const c=await removeBg(im,w,h,tol,feather,wandSeed);
        ctx.clearRect(0,0,w,h);ctx.drawImage(c,0,0);
      }
    } else {
      const c=await removeBg(im,w,h,tol,feather);
      ctx.clearRect(0,0,w,h);ctx.drawImage(c,0,0);
    }
    const bg=get('bgColor');
    if(bg&&bg!=='transparent'){ ctx.globalCompositeOperation='destination-over';ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='source-over'; }
  };
  imageTool(panel,{button:'Remove background',zipName:'no_background',render,auto:true,
    onFiles:(files,extra,get,live)=>{
      wandSeed=null;
      if(wandBound||!live) return;
      wandBound=true;
      live.canvas.style.cursor='crosshair';
      live.canvas.addEventListener('click',e=>{
        if(get('bgMode')!=='wand') return;
        const b=live.canvas.getBoundingClientRect();
        const nx=(e.clientX-b.left)/b.width, ny=(e.clientY-b.top)/b.height;
        if(nx<0||nx>1||ny<0||ny>1) return;
        wandSeed={x:nx,y:ny};
        setStatus(panel,'Magic wand: colour selected — removing that area.','info');
        live.refresh();
        const btn=panel.querySelector('.actions .btn-primary');
        if(btn) btn.click();
      });
    },
    options:opts([
      select('bgMode','Method',[['ai','AI cutout (best quality)'],['wand','Magic wand (click a background area)'],['fast','Fast (plain backgrounds)']]),
      '<p class="file-hint">AI cutout runs on your device. The ~4.5 MB model is bundled; first use loads it locally. Nothing is uploaded.</p>',
      '<p class="file-hint">Magic wand: click any background colour in the preview to erase that connected area. Raise Tolerance for gradients.</p>',
      presets([['45','Auto remove'],['20','Fine edges'],['80','Aggressive']]),
      range('bgTol','Tolerance (fast mode)',10,120,45),range('bgFeather','Edge smoothing',0,100,25),
      select('bgColor','Replace with',[['transparent','Transparent'],['#ffffff','White'],['#e5322d','Brand red'],['#1f2328','Dark']])
    ]),
    fullSize:im=>{const s=Math.min(1,2000/Math.max(im.width,im.height));return {w:Math.round(im.width*s),h:Math.round(im.height*s)};},
    type:()=> 'image/png',quality:()=>1,name:f=>outName(f,'-nobg','png'),
    process:(files,get,panel,extra,live,ctl)=>processAll(files,get,{panel,ctl,fullSize:im=>{const s=Math.min(1,2000/Math.max(im.width,im.height));return {w:Math.round(im.width*s),h:Math.round(im.height*s)};},render,type:()=> 'image/png',quality:()=>1,name:f=>outName(f,'-nobg','png')})
  });
  bindPresets(panel,p=>{const v={'Auto remove':45,'Fine edges':20,'Aggressive':80}[p];if(v)panel.querySelector('#bgTol').value=v;});
};

/* 9 — Watermark IMAGE */
INITERS['image-watermark']=function(panel){
  const custom={x:0.7,y:0.85};
  const render=async(ctx,w,h,im,get)=>{
    ctx.clearRect(0,0,w,h);ctx.drawImage(im,0,0,w,h);
    const text=(get('wmText')||'').trim(),pos=get('wmPos'),op=(Number(get('wmO'))||45)/100;
    ctx.globalAlpha=op;
    const markFile=(panel.querySelector('#wmImage')||{}).files&&panel.querySelector('#wmImage').files[0];
    if(markFile){
      const mk=await decodeAny(markFile);
      const mw=w*(Number(get('wmScale'))||20)/100;
      const mh=Math.max(1,Math.round(mk.height*mw/mk.width));
      const pts=pos==='tile'?[]:[pos];
      if(pos==='tile')for(let y=0;y<h;y+=mh*2)for(let x=0;x<w;x+=mw*2)pts.push([x,y]);
      else pts.push(({tl:[w*0.03,w*0.03],tr:[w-w*0.03-mw,w*0.03],bl:[w*0.03,h-w*0.03-mh],br:[w-w*0.03-mw,h-w*0.03-mh],c:[(w-mw)/2,(h-mh)/2],custom:[custom.x*w,custom.y*h]})[pos]||[w-w*0.03-mw,h-w*0.03-mh]);
      pts.forEach(p=>ctx.drawImage(mk,p[0],p[1],mw,mh));
    } else if(text){
      const fs=Math.max(9,Math.min(Number(get('wmSize'))||36,w/8));
      ctx.font='800 '+fs+'px Inter,Arial,sans-serif';ctx.fillStyle=get('wmColor')||'#fff';ctx.textBaseline='top';ctx.textAlign='left';
      const tw=ctx.measureText(text).width;
      if(pos==='tile'){for(let y=0;y<h;y+=fs*3)for(let x=0;x<w;x+=tw+fs*2){ctx.save();ctx.translate(x,y);ctx.rotate(-Math.PI/6);ctx.fillText(text,0,0);ctx.restore();}}
      else{
        const x=pos==='custom'?custom.x*w:(pos.indexOf('l')>=0?w*0.03:(pos==='c'?(w-tw)/2:w-tw-w*0.03));
        const y=pos==='custom'?custom.y*h:(pos.indexOf('t')>=0?h*0.03:(pos==='c'?(h-fs)/2:h-fs-h*0.03));
        ctx.fillText(text,x,y);
      }
    }
    ctx.globalAlpha=1;
  };
  imageTool(panel,{button:'Add watermark',zipName:'watermarked_images',render,
    options:opts([
      presets([['br','Bottom right'],['c','Center'],['tl','Top left'],['tile','Tile']]),
      text('wmText','Watermark text','© Your brand',''),
      field('Or image','<input id="wmImage" type="file" accept="image/png,image/jpeg" />'),
      range('wmO','Opacity',5,100,45),
      select('wmPos','Position',[['br','Bottom right'],['bl','Bottom left'],['tr','Top right'],['tl','Top left'],['c','Center'],['tile','Tile'],['custom','Drag on preview']]),
      number('wmSize','Font size',36,10,200),color('wmColor','Colour','#ffffff'),
      select('wmF','Output format',[['jpeg','JPG'],['png','PNG']]),
      advanced(range('wmScale','Image size (%)',5,60,20))
    ]),
    onFiles:(files,extra,get,live)=>{
      const cv=live.canvas;
      const move=e=>{if(get('wmPos')!=='custom')return;const b=cv.getBoundingClientRect();custom.x=(e.clientX-b.left)/b.width;custom.y=(e.clientY-b.top)/b.height;live.refresh();};
      cv.style.cursor='move';cv.addEventListener('pointermove',move);
    },
    fullSize:im=>({w:im.width,h:im.height}),type:g=>g('wmF')==='png'?'image/png':'image/jpeg',quality:()=>0.94,name:(f,g)=>outName(f,'-watermarked',g('wmF')==='png'?'png':'jpg'),
    process:(files,get,panel)=>processAll(files,get,{panel,fullSize:im=>({w:im.width,h:im.height}),render,type:g=>g('wmF')==='png'?'image/png':'image/jpeg',quality:()=>0.94,name:(f,g)=>outName(f,'-watermarked',g('wmF')==='png'?'png':'jpg')})
  });
  bindPresets(panel,p=>{const el=panel.querySelector('#wmPos');if(el)el.value=p;});
};

/* 10 — Meme generator */
function wrapText(ctx,text,x,y,maxW,lh,top){
  const words=text.toUpperCase().split(/\s+/),lines=[];let line='';
  words.forEach(w=>{const test=line?line+' '+w:w;if(ctx.measureText(test).width>maxW&&line){lines.push(line);line=w;}else line=test;});
  if(line)lines.push(line);
  lines.forEach((l,i)=>{const yy=top?y+i*lh:y-i*lh;ctx.strokeText(l,x,yy);ctx.fillText(l,x,yy);});
}
INITERS['meme-generator']=function(panel){
  const render=(ctx,w,h,im,get)=>{
    ctx.clearRect(0,0,w,h);ctx.drawImage(im,0,0,w,h);
    const size=Math.max(10,Math.min(Number(get('mmSize'))||56,w/6));
    const font=get('mmFont')||'Impact';
    ctx.font='900 '+size+'px '+(font==='Impact'?'Impact,Arial Black,sans-serif':'Inter,Arial,sans-serif');
    ctx.textAlign='center';ctx.textBaseline='top';ctx.lineWidth=Math.max(2,size*(Number(get('mmOutline'))||12)/100);
    ctx.strokeStyle='#000';ctx.fillStyle=get('mmColor')||'#fff';
    const top=(get('mmTop')||'').trim(),bottom=(get('mmBottom')||'').trim();
    if(top)wrapText(ctx,top,w/2,size*0.5,w-16,size*1.1,true);
    if(bottom)wrapText(ctx,bottom,w/2,h-size*0.5-size*1.1*(bottom.split(' ').length>4?2:1),w-16,size*1.1,false);
  };
  imageTool(panel,{button:'Create meme',zipName:'memes',multiple:false,render,
    options:opts([
      text('mmTop','Top text','','TOP TEXT'),text('mmBottom','Bottom text','','BOTTOM TEXT'),
      number('mmSize','Font size',56,16,160),color('mmColor','Colour','#ffffff'),
      select('mmFont','Font',[['Impact','Impact'],['Arial','Arial']]),range('mmOutline','Outline',2,25,12)
    ]),
    fullSize:im=>({w:im.width,h:im.height}),type:()=> 'image/jpeg',quality:()=>0.94,name:f=>outName(f,'-meme','jpg'),
    process:(files,get,panel)=>processAll(files,get,{panel,fullSize:im=>({w:im.width,h:im.height}),render,type:()=> 'image/jpeg',quality:()=>0.94,name:f=>outName(f,'-meme','jpg')})
  });
};

/* 11 — Rotate IMAGE */
INITERS['image-rotate']=function(panel){
  const render=(ctx,w,h,im,get)=>{
    const deg=Number(get('irotA'))||90, swap=deg===90||deg===270;
    const ow=swap?im.height:im.width, oh=swap?im.width:im.height;
    const s=Math.min(w/ow,h/oh);
    ctx.clearRect(0,0,w,h);
    ctx.save(); ctx.translate(w/2,h/2); ctx.rotate(deg*Math.PI/180); ctx.scale(s,s);
    ctx.drawImage(im,-im.width/2,-im.height/2); ctx.restore();
  };
  imageTool(panel,{button:'Rotate images',zipName:'rotated_images',render,
    previewSize:(im,get)=>{const deg=Number(get('irotA'))||90;const swap=deg===90||deg===270;const w=Math.min(MAX_PREVIEW,swap?im.height:im.width);return {w:w,h:Math.round((swap?im.width:im.height)*w/(swap?im.height:im.width))};},
    options:opts([presets([['90','90° ↻'],['180','180°'],['270','90° ↺']]),select('irotA','Rotation',[['90','90° clockwise'],['180','180°'],['270','90° counter-clockwise']]),select('irotF','Output format',[['jpeg','JPG'],['png','PNG'],['webp','WebP']])]),
    fullSize:(im,get)=>{const deg=Number(get('irotA'))||90;const swap=deg===90||deg===270;return {w:swap?im.height:im.width,h:swap?im.width:im.height};},
    type:g=>g('irotF')==='png'?'image/png':g('irotF')==='webp'?'image/webp':'image/jpeg',quality:()=>0.94,name:(f,g)=>outName(f,'-rotated',g('irotF')==='png'?'png':g('irotF')==='webp'?'webp':'jpg'),
    process:(files,get,panel)=>processAll(files,get,{panel,fullSize:(im,g)=>{const deg=Number(g('irotA'))||90;const swap=deg===90||deg===270;return {w:swap?im.height:im.width,h:swap?im.width:im.height};},render,type:g=>g('irotF')==='png'?'image/png':g('irotF')==='webp'?'image/webp':'image/jpeg',quality:()=>0.94,name:(f,g)=>outName(f,'-rotated',g('irotF')==='png'?'png':g('irotF')==='webp'?'webp':'jpg')})
  });
  bindPresets(panel,p=>{const el=panel.querySelector('#irotA');if(el)el.value=p;});
};

/* 12 — HTML to IMAGE */
let htmlToken=0;
INITERS['html-to-image']=function(panel){
  const render=async(ctx,w,h,im,get)=>{
    const W=w,H=h,html=get('hiHtml')||'';
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="width:'+W+'px;height:'+H+'px;overflow:hidden;background:#fff;font-family:Arial,sans-serif;padding:12px">'+html+'</div></foreignObject></svg>';
    const my=++htmlToken;
    const img=new Image(); const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
    await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src=url;});
    if(my!==htmlToken)return;
    ctx.clearRect(0,0,w,h);ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(img,0,0,w,h);
  };
  imageTool(panel,{button:'Render to image',zipName:'html_image',multiple:false,autoFile:true,render,
    previewSize:(im,get)=>{const W=Math.max(100,Math.min(3000,Number(get('hiW'))||800)),H=Math.max(100,Math.min(3000,Number(get('hiH'))||600));const s=Math.min(1,MAX_PREVIEW/Math.max(W,H));return {w:Math.round(W*s),h:Math.round(H*s)};},
    options:opts([
      field('HTML','<textarea id="hiHtml" rows="5">&lt;h1 style="color:#E5322D"&gt;Hello!&lt;/h1&gt;&lt;p&gt;Live HTML preview.&lt;/p&gt;</textarea>'),
      field('Canvas size (px)','<div class="dual"><input id="hiW" type="number" value="800" min="100" max="3000" aria-label="Width in pixels" /><input id="hiH" type="number" value="600" min="100" max="3000" aria-label="Height in pixels" /></div>'),
      select('hiF','Format',[['jpeg','JPG'],['png','PNG'],['svg','SVG']])
    ]),
    fullSize:(im,get)=>{const W=Math.max(100,Math.min(3000,Number(get('hiW'))||800)),H=Math.max(100,Math.min(3000,Number(get('hiH'))||600));return {w:W,h:H};},
    type:g=>g('hiF')==='png'?'image/png':'image/jpeg',quality:()=>0.94,name:(f,g)=>g('hiF')==='svg'?'page.svg':'page.'+(g('hiF')==='png'?'png':'jpg'),
    process:async(files,get,panel)=>{
      const W=Math.max(100,Math.min(3000,Number(get('hiW'))||800)),H=Math.max(100,Math.min(3000,Number(get('hiH'))||600));
      const html=get('hiHtml')||'';
      const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="width:'+W+'px;height:'+H+'px;overflow:hidden;background:#fff;font-family:Arial,sans-serif;padding:12px">'+html+'</div></foreignObject></svg>';
      if(get('hiF')==='svg')return [{blob:new Blob([svg],{type:'image/svg+xml'}),name:'page.svg'}];
      const c=canvas(W,H),ctx=c.getContext('2d');await render(ctx,W,H,null,get);
      return [{blob:await toBlob(c,get('hiF')==='png'?'image/png':'image/jpeg',0.94),name:'page.'+(get('hiF')==='png'?'png':'jpg')}];
    }
  });
};

/* 13 — Blur face / regions */
INITERS['blur-face']=function(panel){
  let ui=null;
  const render=(ctx,w,h,im,get)=>{
    ctx.clearRect(0,0,w,h);ctx.drawImage(im,0,0,w,h);
    const regions=ui?ui.regions():[],sc=ui?ui.scale():{x:1,y:1};
    if(!regions.length)return;
    const blur=Number(get('bfBlur'))||12;
    ctx.save();ctx.filter='blur('+blur+'px)';
    regions.forEach(r=>{ctx.save();ctx.beginPath();ctx.rect(r.x*sc.x,r.y*sc.y,r.w*sc.x,r.h*sc.y);ctx.clip();ctx.drawImage(im,0,0,w,h);ctx.restore();});
    ctx.restore();
  };
  imageTool(panel,{button:'Blur regions',zipName:'blurred_images',render,
    options:opts([range('bfBlur','Blur strength',2,40,14),select('bfF','Output',[['jpeg','JPG'],['png','PNG']])]),
    onFiles:async(files,extra,get,live)=>{
      const im=await decodeAny(await prepareImage(files[0])); ui=await makeBlurUI(extra,im);
      const lab=document.createElement('div'); lab.className='file-hint'; lab.textContent='Output preview';
      const result=document.createElement('canvas'); result.className='crop-result';
      extra.appendChild(lab); extra.appendChild(result);
      const upd=()=>{
        const s=Math.min(1,520/Math.max(im.width,im.height));
        result.width=Math.max(1,Math.round(im.width*s)); result.height=Math.max(1,Math.round(im.height*s));
        render(result.getContext('2d'),result.width,result.height,im,get);
      };
      panel.addEventListener('input',upd); panel.addEventListener('change',upd);
      ui.canvas.addEventListener('pointerup',()=>upd());
      upd();
    },
    fullSize:im=>({w:im.width,h:im.height}),type:g=>g('bfF')==='png'?'image/png':'image/jpeg',quality:()=>0.94,name:(f,g)=>outName(f,'-blurred',g('bfF')==='png'?'png':'jpg'),
    process:(files,get,panel)=>processAll(files,get,{panel,fullSize:im=>({w:im.width,h:im.height}),render,type:g=>g('bfF')==='png'?'image/png':'image/jpeg',quality:()=>0.94,name:(f,g)=>outName(f,'-blurred',g('bfF')==='png'?'png':'jpg')})
  });
};
window.OCIMG={decodeAny:decodeAny,prepareImage:prepareImage,toBlob:toBlob,canvas:canvas,deliverItems:deliverItems,outName:outName,makeLive:makeLive,imageTool:imageTool,processAll:processAll};
})();
