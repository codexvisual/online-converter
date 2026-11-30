/* Online Converter app */
if(typeof window.t!=='function'){
  window.t=k=>k;
  window.applyI18n=()=>{};
  window.setLang=()=>{};
  window.I18N={lang:'en',DICTS:{},LANGS:[]};
}
if(window.pdfjsLib && pdfjsLib.GlobalWorkerOptions){
  pdfjsLib.GlobalWorkerOptions.workerSrc=(window.__BASE_PATH__||'')+'assets/vendor/pdf.worker.min.js';
}
/* Remove obsolete localStorage translation cache (consent-based, session-only now). */
try{Object.keys(localStorage).filter(k=>k.indexOf('oc-tr3|')===0).forEach(k=>localStorage.removeItem(k));}catch(e){}


const CATEGORIES = ['Organize PDF','Optimize PDF','Convert to PDF','Convert from PDF','Edit PDF','PDF Security','PDF Intelligence','Image Tools'];
function isComingSoon(t){ return t.comingSoon===true || typeof INITERS[t.id]!=='function'; }
function allCategories(){
  return TOOLS.some(isComingSoon) ? CATEGORIES.concat('Coming Soon') : CATEGORIES;
}
const CAT_I18N = {'Organize PDF':'cat_organize','Optimize PDF':'cat_optimize','Convert to PDF':'cat_convert_to','Convert from PDF':'cat_convert_from','Edit PDF':'cat_edit','PDF Security':'cat_security','PDF Intelligence':'cat_intelligence','Image Tools':'cat_image'};
function catLabel(cat){ return CAT_I18N[cat]?t(CAT_I18N[cat]):cat; }

const TOOLS = [
  {id:'merge',name:'Merge PDF',desc:'Combine PDF, JPG and PNG files in the order you want.',icon:'fa-object-group',cat:'Organize PDF',impl:true},
  {id:'split',name:'Split PDF',desc:'Separate one page or a whole set for easy conversion.',icon:'fa-scissors',cat:'Organize PDF',impl:true},
  {id:'compress',name:'Compress PDF',desc:'Reduce file size while optimizing for maximal quality.',icon:'fa-compress',cat:'Optimize PDF',impl:true},
  {id:'batch',name:'Batch process',desc:'Compress, rotate or watermark many PDFs at once.',icon:'fa-layer-group',cat:'Optimize PDF',impl:true},
  {id:'pdf-to-word',name:'PDF to Word',desc:'Convert PDFs to editable DOCX documents.',icon:'fa-file-word',cat:'Convert from PDF',impl:true},
  {id:'pdf-to-excel',name:'PDF to Excel',desc:'Convert PDFs to XLSX spreadsheets.',icon:'fa-file-excel',cat:'Convert from PDF',impl:true},
  {id:'pdf-to-ppt',name:'PDF to PowerPoint',desc:'Convert PDFs to PPTX slides.',icon:'fa-file-powerpoint',cat:'Convert from PDF',impl:true},
  {id:'pdf-to-jpg',name:'PDF to JPG',desc:'Convert each PDF page to a JPG image.',icon:'fa-image',cat:'Convert from PDF',impl:true},
  {id:'pdf-to-pdfa',name:'Prepare PDF for archiving',desc:'Prepare a PDF for archiving by cleaning and flattening pages. Not a certified PDF/A file.',icon:'fa-file-shield',cat:'Convert from PDF',impl:true},
  {id:'pdf-to-html',name:'PDF to HTML',desc:'Convert PDFs to web pages.',icon:'fa-code',cat:'Convert from PDF',impl:true},
  {id:'word-to-pdf',name:'Word to PDF',desc:'Convert DOCX documents to PDF.',icon:'fa-file-word',cat:'Convert to PDF',impl:true},
  {id:'excel-to-pdf',name:'Excel to PDF',desc:'Convert XLSX spreadsheets to PDF.',icon:'fa-file-excel',cat:'Convert to PDF',impl:true},
  {id:'ppt-to-pdf',name:'PowerPoint to PDF',desc:'Convert PPTX slides to PDF.',icon:'fa-file-powerpoint',cat:'Convert to PDF',impl:true},
  {id:'jpg-to-pdf',name:'JPG to PDF',desc:'Convert images to PDF.',icon:'fa-image',cat:'Convert to PDF',impl:true},
  {id:'html-to-pdf',name:'HTML to PDF',desc:'Convert web pages to PDF.',icon:'fa-code',cat:'Convert to PDF',impl:true},
  {id:'scan-to-pdf',name:'Scan to PDF',desc:'Capture scans and save as PDF.',icon:'fa-camera',cat:'Organize PDF',impl:true},
  {id:'edit',name:'Edit PDF',desc:'Add text, images and shapes to your PDF.',icon:'fa-pen-to-square',cat:'Edit PDF',impl:true},
  {id:'rotate',name:'Rotate PDF',desc:'Rotate PDF pages.',icon:'fa-rotate',cat:'Edit PDF',impl:true},
  {id:'page-numbers',name:'Page numbers',desc:'Add page numbers to PDFs.',icon:'fa-list-ol',cat:'Edit PDF',impl:true},
  {id:'watermark',name:'Watermark',desc:'Stamp text or image over PDF pages.',icon:'fa-droplet',cat:'Edit PDF',impl:true},
  {id:'crop',name:'Crop PDF',desc:'Crop PDF pages.',icon:'fa-crop',cat:'Edit PDF',impl:true},
  {id:'sign',name:'Sign PDF',desc:'Sign PDF documents.',icon:'fa-signature',cat:'PDF Security',impl:true},
  {id:'unlock',name:'Unlock PDF',desc:'Remove PDF password.',icon:'fa-lock-open',cat:'PDF Security',impl:true},
  {id:'protect',name:'Protect PDF',desc:'Encrypt PDF with a password.',icon:'fa-lock',cat:'PDF Security',impl:true},
  {id:'organize',name:'Organize PDF',desc:'Sort, delete and rotate pages.',icon:'fa-layer-group',cat:'Organize PDF',impl:true},
  {id:'repair',name:'Repair PDF',desc:'Recover data from damaged PDF.',icon:'fa-wrench',cat:'Optimize PDF',impl:true},
  {id:'compare',name:'Compare PDF',desc:'Show differences between two PDFs.',icon:'fa-code-compare',cat:'PDF Security',impl:true},
  {id:'metadata',name:'PDF Metadata',desc:'View and edit PDF title, author, subject and keywords.',icon:'fa-tags',cat:'Edit PDF',impl:true},
  {id:'flatten',name:'Flatten PDF',desc:'Flatten form fields and annotations into the page.',icon:'fa-clone',cat:'Edit PDF',impl:true},
  {id:'grayscale',name:'PDF to Grayscale',desc:'Convert a PDF to grayscale (black & white).',icon:'fa-circle-half-stroke',cat:'Edit PDF',impl:true},
  {id:'pdf-to-text',name:'PDF to Text',desc:'Extract all text from a PDF as a TXT file.',icon:'fa-file-lines',cat:'Convert from PDF',impl:true},
  {id:'pdf-to-csv',name:'PDF to CSV',desc:'Extract text into a CSV spreadsheet.',icon:'fa-file-csv',cat:'Convert from PDF',impl:true},
  {id:'add-blank',name:'Add blank pages',desc:'Insert blank pages into a PDF.',icon:'fa-file-circle-plus',cat:'Organize PDF',impl:true},
  {id:'remove-blank',name:'Remove blank pages',desc:'Detect and delete blank pages automatically.',icon:'fa-file-circle-minus',cat:'Organize PDF',impl:true},
  {id:'resize-pages',name:'Resize pages',desc:'Resize all pages to A4, Letter, Legal or A3.',icon:'fa-expand',cat:'Edit PDF',impl:true},
  {id:'header-footer',name:'Header & footer',desc:'Add header and footer text to every page.',icon:'fa-align-center',cat:'Edit PDF',impl:true},
  {id:'remove-pages',name:'Remove pages',desc:'Delete selected pages from a PDF.',icon:'fa-file-circle-minus',cat:'Organize PDF',impl:true},
  {id:'extract-pages',name:'Extract pages',desc:'Save selected pages as a new PDF.',icon:'fa-file-export',cat:'Organize PDF',impl:true},
  {id:'summarize',name:'PDF Summarize',desc:'Get a quick summary of a PDF document.',icon:'fa-wand-magic-sparkles',cat:'PDF Intelligence',impl:true},
  {id:'translate',name:'Translate PDF',desc:'Translate PDF text into another language.',icon:'fa-language',cat:'PDF Intelligence',impl:true},
  {id:'ocr',name:'OCR PDF',desc:'Make scanned PDFs searchable with OCR.',icon:'fa-file-circle-check',cat:'Optimize PDF',impl:true},
  {id:'pdf-to-markdown',name:'PDF to Markdown',desc:'Convert PDF text to clean Markdown.',icon:'fa-file-code',cat:'PDF Intelligence',impl:true},
  {id:'redact',name:'Redact PDF',desc:'Permanently hide sensitive content in PDFs.',icon:'fa-eye-slash',cat:'PDF Security',impl:true},
  {id:'pdf-forms',name:'PDF Forms',desc:'Fill and save editable PDF form fields.',icon:'fa-square-check',cat:'Edit PDF',impl:true},
  {id:'image-compress',name:'Compress IMAGE',desc:'Compress JPG, PNG, SVG and GIF images while saving space and maintaining quality.',icon:'fa-compress',cat:'Image Tools',impl:true},
  {id:'image-resize',name:'Resizer',desc:'Define dimensions by percent or pixel and resize your images.',icon:'fa-expand',cat:'Image Tools',impl:true},
  {id:'image-crop',name:'Crop IMAGE',desc:'Crop images with a visual rectangle editor or exact pixels.',icon:'fa-crop',cat:'Image Tools',impl:true},
  {id:'image-to-jpg',name:'Convert to JPG',desc:'Turn PNG, GIF, TIF, PSD, SVG, WEBP, HEIC and RAW images into JPG.',icon:'fa-file-image',cat:'Image Tools',impl:true},
  {id:'jpg-to-image',name:'Convert from JPG',desc:'Turn JPG images into PNG or animated GIF.',icon:'fa-images',cat:'Image Tools',impl:true},
  {id:'photo-editor',name:'Photo editor',desc:'Spice up pictures with filters, text, frames and stickers.',icon:'fa-pen-to-square',cat:'Image Tools',impl:true},
  {id:'image-upscale',name:'Upscale Image',desc:'Enlarge images with high-quality resampling while keeping detail.',icon:'fa-maximize',cat:'Image Tools',impl:true},
  {id:'remove-bg',name:'Remove background',desc:'Remove plain image backgrounds instantly and save a transparent PNG.',icon:'fa-wand-magic-sparkles',cat:'Image Tools',impl:true},
  {id:'image-watermark',name:'Watermark IMAGE',desc:'Stamp text or an image over your pictures with custom opacity and position.',icon:'fa-droplet',cat:'Image Tools',impl:true},
  {id:'meme-generator',name:'Meme generator',desc:'Caption meme images or your own pictures in seconds.',icon:'fa-face-laugh',cat:'Image Tools',impl:true},
  {id:'image-rotate',name:'Rotate IMAGE',desc:'Rotate many images at once by 90, 180 or 270 degrees.',icon:'fa-rotate',cat:'Image Tools',impl:true},
  {id:'html-to-image',name:'HTML to IMAGE',desc:'Convert HTML snippets into JPG, PNG or SVG images.',icon:'fa-code',cat:'Image Tools',impl:true},
  {id:'blur-face',name:'Blur face',desc:'Blur faces, licence plates or any selected region to hide private information.',icon:'fa-eye-slash',cat:'Image Tools',impl:true},
  {id:'image-base64',name:'Image to Base64',desc:'Convert any image into a Base64 data URL and copy it instantly.',icon:'fa-code',cat:'Image Tools',impl:true},
  {id:'base64-image',name:'Base64 to Image',desc:'Turn Base64 data back into a downloadable image file.',icon:'fa-file-image',cat:'Image Tools',impl:true},
  {id:'image-color-picker',name:'Image Color Picker',desc:'Pick exact colours from an image and sample its dominant palette.',icon:'fa-palette',cat:'Image Tools',impl:true},
  {id:'image-metadata',name:'Metadata Viewer',desc:'Inspect image details and strip embedded EXIF metadata.',icon:'fa-tags',cat:'Image Tools',impl:true},
  {id:'svg-optimizer',name:'SVG Optimizer',desc:'Minify SVG files by removing comments, metadata and redundant whitespace.',icon:'fa-file-code',cat:'Image Tools',impl:true},
  {id:'image-format-detector',name:'Format Detector',desc:'Detect real image formats from file signatures, not extensions.',icon:'fa-magnifying-glass',cat:'Image Tools',impl:true},
  {id:'image-border',name:'Image Border',desc:'Add frames, padding and rounded corners with a live preview.',icon:'fa-square',cat:'Image Tools',impl:true},
  {id:'image-favicon',name:'Favicon Generator',desc:'Create a full set of favicon PNG sizes from any image.',icon:'fa-icons',cat:'Image Tools',impl:true},
  {id:'image-contact-sheet',name:'Contact Sheet',desc:'Arrange many images into a labelled contact sheet.',icon:'fa-table-cells',cat:'Image Tools',impl:true},
];

function $(sel,root=document){return root.querySelector(sel);}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function formatBytes(b){if(b<1024)return b+' B';if(b<1048576)return (b/1024).toFixed(1)+' KB';return (b/1048576).toFixed(1)+' MB';}
function downloadBlob(blob,name){ if(!window.saveAs) ensureLib('saveAs').catch(()=>{}); if(window.saveAs) saveAs(blob,name); else { const u=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),5000);} }

/* ---------- Advanced UX: toasts, theme, recents ---------- */
function toast(message,type='info',ms=3400){
  let wrap=document.getElementById('toastWrap');
  if(!wrap){ wrap=document.createElement('div'); wrap.id='toastWrap'; wrap.className='toast-wrap'; wrap.setAttribute('aria-live','polite'); document.body.appendChild(wrap); }
  const t=document.createElement('div');
  const icon=type==='success'?'fa-circle-check':type==='error'?'fa-circle-exclamation':type==='warn'?'fa-triangle-exclamation':'fa-circle-info';
  t.className='toast '+(type||'info');
  t.innerHTML='<i class="fa-solid '+icon+'"></i><span>'+escapeHtml(message)+'</span>';
  wrap.appendChild(t);
  requestAnimationFrame(()=>t.classList.add('show'));
  setTimeout(()=>{ t.classList.remove('show'); setTimeout(()=>t.remove(),260); },ms);
}

const RECENT_KEY='oc-recent';
function getRecent(){
  try{ return JSON.parse(localStorage.getItem(RECENT_KEY)||'[]').filter(id=>TOOLS.some(t=>t.id===id)); }
  catch(e){ return []; }
}
function pushRecent(id){
  try{
    let r=getRecent().filter(x=>x!==id);
    r.unshift(id); r=r.slice(0,8);
    localStorage.setItem(RECENT_KEY,JSON.stringify(r));
  }catch(e){}
}

function initTheme(){
  const root=document.documentElement;
  const btn=document.getElementById('themeToggle');
  const meta=document.querySelector('meta[name="theme-color"]');
  const paint=(mode)=>{
    if(mode==='dark') root.setAttribute('data-theme','dark'); else root.removeAttribute('data-theme');
    if(btn) btn.innerHTML='<i class="fa-solid fa-'+(mode==='dark'?'sun':'moon')+'"></i>';
    if(btn) btn.setAttribute('aria-label',mode==='dark'?'Switch to light mode':'Switch to dark mode');
    if(meta) meta.setAttribute('content',mode==='dark'?'#0f1115':'#E5322D');
  };
  let mode=root.getAttribute('data-theme')==='dark'?'dark':'light';
  paint(mode);
  if(btn){
    btn.addEventListener('click',()=>{
      mode = mode==='dark' ? 'light' : 'dark';
      paint(mode);
      try{ localStorage.setItem('oc-theme',mode); }catch(e){}
      toast(mode==='dark'?'Dark mode on':'Light mode on','info',1600);
    });
  }
}


function initToTop(){
  const btn=document.getElementById('toTop');
  if(!btn) return;
  const onScroll=()=>btn.classList.toggle('show',window.scrollY>480);
  window.addEventListener('scroll',onScroll,{passive:true});
  onScroll();
  btn.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
}

function initHeaderScroll(){
  const header=document.querySelector('.header');
  if(!header) return;
  const onScroll=()=>header.classList.toggle('is-scrolled',window.scrollY>6);
  window.addEventListener('scroll',onScroll,{passive:true});
  onScroll();
}

function initAccessibility(){
  document.querySelectorAll('.icon-btn,.more-btn,.file-remove,.preview-modal__close,.to-top').forEach(b=>{
    if(!b.getAttribute('aria-label')) b.setAttribute('aria-label',b.title||'Action');
  });
  document.addEventListener('keydown',e=>{
    if(e.key!=='Tab') return;
    const modal=document.querySelector('.preview-modal,.feedback-box');
    if(!modal) return;
    const f=[...modal.querySelectorAll('button,a,input,textarea,select,[tabindex]:not([tabindex="-1"])')].filter(x=>!x.disabled);
    if(!f.length) return;
    const first=f[0],last=f[f.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  });
  document.addEventListener('keydown',e=>{
    const tag=(e.target.tagName||'').toLowerCase();
    if(tag==='input'||tag==='textarea'||tag==='select'||e.target.isContentEditable) return;
    const card=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('.card');
    if(!card) return;
    const cards=[...document.querySelectorAll('.section .card')].filter(c=>c.style.display!=='none'&&c.offsetParent!==null);
    const i=cards.indexOf(card);
    if(i<0) return;
    if(e.key==='Enter'){card.click();e.preventDefault();return;}
    let n=i;
    if(e.key==='ArrowRight'||e.key==='ArrowDown') n=Math.min(cards.length-1,i+1);
    if(e.key==='ArrowLeft'||e.key==='ArrowUp') n=Math.max(0,i-1);
    if(n!==i){cards[n].focus();e.preventDefault();}
  });
}

function initFeedback(){
  const btn=document.createElement('button');
  btn.className='feedback-btn';
  btn.innerHTML='<i class="fa-solid fa-bug"></i>';
  btn.title=t('btn_feedback');
  btn.setAttribute('aria-label',t('btn_feedback'));
  document.body.appendChild(btn);
  btn.addEventListener('click',()=>{
    const wrap=document.createElement('div'); wrap.className='overlay feedback-modal';
    wrap.innerHTML='<div class="feedback-box" role="dialog" aria-modal="true"><h3>'+t('feedback_title')+'</h3><p>'+t('feedback_desc')+'</p>'
      +'<p class="feedback-email">Send to: <a href="mailto:support@filofa.com">support@filofa.com</a></p>'
      +'<textarea id="fbText" rows="4" placeholder="What happened?"></textarea>'
      +'<pre id="fbDetails" hidden></pre>'
      +'<div class="actions"><button class="btn btn-primary" id="fbMail"><i class="fa-solid fa-envelope"></i> '+t('feedback_send')+'</button>'
      +'<button class="btn btn-ghost" id="fbCopy"><i class="fa-solid fa-copy"></i> '+t('feedback_copy')+'</button>'
      +'<button class="btn btn-ghost" id="fbCancel">'+t('feedback_cancel')+'</button></div></div>';
    document.body.appendChild(wrap);
    const hm=(currentHash()||'').match(/^#\/tool\/([^/?#]+)/);
    const tool=hm?hm[1]:'home';
    const details='Tool: '+tool+'\nPage: '+location.href+'\nEmail: support@filofa.com\nUser agent: '+navigator.userAgent+'\nLast error: '+(window.__ocLastError||'none');
    wrap.querySelector('#fbDetails').textContent=details;
    const build=()=>'Problem report\n\n'+wrap.querySelector('#fbText').value+'\n\n---\n'+details;
    wrap.querySelector('#fbMail').addEventListener('click',()=>{
      window.location.href='mailto:support@filofa.com?subject='+encodeURIComponent('Online Converter problem: '+tool)+'&body='+encodeURIComponent(build());
    });
    wrap.querySelector('#fbCopy').addEventListener('click',async()=>{
      try{ await navigator.clipboard.writeText(build()); toast('Details copied','success'); }
      catch(e){ toast('Copy failed — select the text manually','error'); }
    });
    wrap.querySelector('#fbCancel').addEventListener('click',()=>wrap.remove());
    wrap.addEventListener('click',e=>{ if(e.target===wrap) wrap.remove(); });
    wrap.querySelector('#fbText').focus();
  });
}

function initHomeDrop(){
  const isHome=()=>['#/','#'].includes(currentHash());
  let overlay=null;
  const close=()=>{ if(overlay){overlay.remove();overlay=null;} };
  window.addEventListener('dragover',e=>{
    if(!isHome()||!e.dataTransfer||!Array.from(e.dataTransfer.types).includes('Files')) return;
    e.preventDefault();
    if(!overlay){
      overlay=document.createElement('div'); overlay.className='home-drop-overlay';
      overlay.innerHTML='<div><i class="fa-solid fa-file-arrow-down"></i><h2>'+t('drop_title')+'</h2><p>'+t('privacy_notice')+'</p></div>';
      document.body.appendChild(overlay);
    }
  });
  window.addEventListener('dragleave',e=>{ if(overlay&&!e.relatedTarget) close(); });
  window.addEventListener('drop',e=>{
    if(!overlay) return;
    e.preventDefault(); close();
    const f=Array.from(e.dataTransfer.files||[])[0];
    if(!f) return;
    const isPdf=/\.pdf$/i.test(f.name)||f.type==='application/pdf';
    const picks=isPdf?['merge','split','compress','rotate','edit','pdf-to-word']:['jpg-to-pdf','word-to-pdf','excel-to-pdf','ppt-to-pdf','html-to-pdf'];
    const wrap=document.createElement('div'); wrap.className='overlay';
    wrap.innerHTML='<div class="feedback-box" role="dialog" aria-modal="true"><h3>'+escapeHtml(f.name)+'</h3><p>'+t('drop_title')+'</p><div class="suggest-grid">'
      +picks.map(id=>{const tool=TOOLS.find(x=>x.id===id);return '<button class="suggest-item" data-id="'+id+'"><i class="fa-solid '+tool.icon+'"></i><span>'+escapeHtml(t('tool_'+tool.id+'_name'))+'</span></button>';}).join('')
      +'</div><div class="actions"><button class="btn btn-ghost" id="sgClose">'+t('feedback_cancel')+'</button></div></div>';
    document.body.appendChild(wrap);
    wrap.querySelectorAll('.suggest-item').forEach(b=>b.addEventListener('click',()=>{navigate('#/tool/'+b.dataset.id);wrap.remove();}));
    wrap.querySelector('#sgClose').addEventListener('click',()=>wrap.remove());
    wrap.addEventListener('click',ev=>{if(ev.target===wrap)wrap.remove();});
  });
}

function initShortcuts(){
  document.addEventListener('keydown',e=>{
    const tag=(e.target.tagName||'').toLowerCase();
    const typing=tag==='input'||tag==='textarea'||tag==='select'||e.target.isContentEditable;
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
      e.preventDefault();
      const visible=[...document.querySelectorAll('#headerSearchInput,#searchInput,#appsSearch,input[type="search"]')]
        .find(el=>el && el.offsetParent!==null && !el.disabled);
      if(visible){ visible.focus(); if(visible.select) visible.select(); }
      else if(!['#/','#'].includes(currentHash())){
        navigate('#/');
        setTimeout(()=>{ const s=document.getElementById('searchInput'); if(s){ s.focus(); if(s.select) s.select(); } },120);
      } else {
        const b=document.getElementById('menuBtn'); if(b) b.click();
        setTimeout(()=>{ const s=document.getElementById('appsSearch'); if(s){ s.focus(); if(s.select) s.select(); } },120);
      }
      return;
    }
    if(e.key==='Escape'){
      document.querySelectorAll('.nav-has-dropdown.open').forEach(x=>x.classList.remove('open'));
      const m=document.querySelector('.menu'); if(m) m.classList.remove('open');
      if(document.querySelector('.preview-overlay')) hidePreview();
      return;
    }
    if(e.key==='/'&&!typing){
      const s=document.getElementById('searchInput');
      if(s){ e.preventDefault(); s.focus(); }
    }
  });
}

window.addEventListener('unhandledrejection',e=>{
  const panel=document.querySelector('#app .panel');
  const st=panel && panel.querySelector('.status');
  const msg=(e.reason && e.reason.message) ? e.reason.message : String(e.reason||'Unexpected error');
  if(st){ st.textContent='Something went wrong: '+msg; st.className='status show error'; }
  else if(typeof toast==='function') toast('Something went wrong: '+msg,'error');
});
function clearDownload(panel){
  const box=panel && panel.querySelector('.download-box');
  if(!box) return;
  if(box._url) URL.revokeObjectURL(box._url);
  if(box.parentNode) box.parentNode.removeChild(box);
}
function offerDownload(panel,blob,name){
  if(!panel){ downloadBlob(blob,name); return; }
  let box=panel.querySelector('.download-box');
  if(!box){ box=document.createElement('div'); box.className='download-box'; panel.insertBefore(box,panel.querySelector('.status')); }
  if(box._url){ URL.revokeObjectURL(box._url); }
  const url=URL.createObjectURL(blob); box._url=url;
  box.innerHTML='';
  const a=document.createElement('a');
  a.className='download-link'; a.href=url; a.download=name;
  a.innerHTML='<i class="fa-solid fa-circle-down"></i> Download '+escapeHtml(name);
  box.appendChild(a);
  a.click();
  toast('Ready: '+name,'success');
}
const STATUS_KEYS={"Add at least one PDF.": "st_0", "Cancelled — no download was generated.": "st_1", "Cancelled. No download generated.": "st_2", "Cancelling after the current file…": "st_3", "Cancelling after the current step…": "st_4", "Cannot remove every page.": "st_5", "Choose an angle first — click 90° left/right or drag the dial.": "st_6", "Converted slide text only — original layout is not preserved.": "st_7", "Converted to Markdown!": "st_8", "Converted to grayscale!": "st_9", "Converted — image-based PDF; text is not selectable.": "st_10", "Converted!": "st_11", "Converting slides…": "st_12", "Copy failed — select the text manually.": "st_13", "Could not read that file.": "st_14", "Create a signature first.": "st_15", "Done!": "st_16", "Drag on the page to mark areas to redact.": "st_17", "Drag the crop box to select the area.": "st_18", "Draw at least one redaction box.": "st_19", "Enter HTML first.": "st_20", "Enter a password.": "st_21", "Enter page numbers to extract.": "st_22", "Enter page numbers to remove.": "st_23", "Enter watermark text.": "st_24", "Flattened!": "st_25", "Form saved!": "st_26", "Live translation ready — choose a format and download.": "st_27", "Load a PDF first.": "st_28", "Loading PDF…": "st_29", "Maximum 20 files per batch. Remove some first.": "st_30", "Metadata loaded. Edit and apply.": "st_31", "Metadata saved!": "st_32", "Metadata stripped from a fresh copy of the original.": "st_33", "Need at least 2 files (PDF or images).": "st_34", "No readable text found — this PDF may be a scan. Use the OCR PDF tool first.": "st_35", "No readable text found. Use OCR PDF first for scanned files.": "st_36", "No text extracted.": "st_37", "No text to apply.": "st_38", "No valid pages in that range.": "st_39", "Not enough readable text to summarize.": "st_40", "Nothing to copy yet.": "st_41", "Nothing to summarize. Try OCR for scanned files.": "st_42", "OCR is loading… the first run may take a moment.": "st_43", "Order reset.": "st_44", "Overlay-only mode — text is still selectable underneath. Use Flatten for real redaction.": "st_45", "PDF loaded. Click any text to edit it, or click empty space to add new text.": "st_46", "Prepared for archiving. Not a certified PDF/A file.": "st_47", "Protected with permissions!": "st_48", "Reading PDF…": "st_49", "Run summarize first.": "st_50", "Select a DOCX first.": "st_51", "Select a PDF first.": "st_52", "Select a PPTX first.": "st_53", "Select an XLSX first.": "st_54", "Select an image.": "st_55", "Select both PDFs first.": "st_56", "Select images first.": "st_57", "Source and target language are the same.": "st_58", "Split complete!": "st_59", "This PDF appears to be damaged. Try the Repair PDF tool.": "st_60", "This file is password protected. Unlock it first — your original file is untouched.": "st_61", "Translating live preview…": "st_62", "Translation cancelled — nothing was sent.": "st_63", "Type text to find first.": "st_64", "Unlocked!": "st_65", "Upload a PDF with readable text first.": "st_66"};
function setStatus(panel,msg,type){ if(STATUS_KEYS[msg]) msg=t(STATUS_KEYS[msg]); else if(typeof tt==='function') msg=tt(msg); const el=panel.querySelector('.status'); if(type==='error') window.__ocLastError=msg; if(!el)return; el.textContent=msg; el.className='status show '+(type||''); if(type!=='error'){ const h=panel.querySelector('.error-hint'); if(h) h.remove(); } }
function isEncryptedPdf(bytes){
  try{ return /\/Encrypt/.test(new TextDecoder('latin1').decode(bytes)); }catch(e){ return false; }
}
function unlockRequired(panel,name){
  setStatus(panel,'This PDF is password protected. Unlock it first with the Unlock PDF tool'+(name?' ('+name+')':'')+'.','error');
  showErrorHint(panel,'unlock','Open Unlock PDF');
}
function sanitizeHtml(html){
  return ensureLib('DOMPurify').then(()=>DOMPurify.sanitize(html,{USE_PROFILES:{html:true}}));
}
function showErrorHint(panel,id,label){
  let box=panel.querySelector('.error-hint');
  if(!box){ box=document.createElement('div'); box.className='error-hint'; panel.insertBefore(box,panel.querySelector('.status')); }
  box.innerHTML='<a href="#/tool/'+id+'"><i class="fa-solid fa-wrench"></i> '+label+'</a>';
}
function friendlyError(panel,e){
  const msg=String((e&&e.message)||e||'Unknown error');
  if(msg==='CANCELLED'){ setStatus(panel,'Cancelled — no download was generated.','info'); return; }
  const low=msg.toLowerCase();
  if(/encrypt|password|protected|decrypt|owner/.test(low)){
    setStatus(panel,'This file is password protected. Unlock it first — your original file is untouched.','error');
    showErrorHint(panel,'unlock','Open Unlock PDF');
  }else if(/corrupt|damag|invalid|no pdf header|xref|broken|unexpected|cannot read|could not read/.test(low)){
    setStatus(panel,'This PDF appears to be damaged. Try the Repair PDF tool.','error');
    showErrorHint(panel,'repair','Open Repair PDF');
  }else{
    const h=panel.querySelector('.error-hint'); if(h) h.remove();
    setStatus(panel,msg,'error');
  }
}
function showProgress(panel,on){
  const el=panel.querySelector('.progress'); if(!el)return;
  el.classList.toggle('show',on);
  let lab=panel.querySelector('.progress-label');
  if(on&&!lab){ lab=document.createElement('div'); lab.className='progress-label'; lab.textContent='0%'; el.parentNode.insertBefore(lab,el.nextSibling); }
  if(!on){ const b=el.querySelector('div'); if(b)b.style.width='0%'; if(lab)lab.remove(); }
}
function setProgress(panel,p){
  const el=panel.querySelector('.progress'); if(!el)return;
  const v=Math.min(100,Math.max(0,Math.round(p)));
  const b=el.querySelector('div'); if(b)b.style.width=v+'%';
  const lab=panel.querySelector('.progress-label'); if(lab)lab.textContent=v+'%';
}
function taskController(panel,btn){
  const ctl={cancelled:false,btn:btn};
  let cb=panel.querySelector('.task-cancel');
  if(!cb){
    cb=document.createElement('button'); cb.className='btn btn-ghost task-cancel'; cb.type='button'; cb.hidden=true;
    cb.innerHTML='<i class="fa-solid fa-xmark"></i> Cancel';
    const a=panel.querySelector('.actions'); if(a)a.appendChild(cb); else panel.appendChild(cb);
  }
  ctl.cancelBtn=cb;
  cb.onclick=()=>{ ctl.cancelled=true; cb.disabled=true; setStatus(panel,'Cancelling after the current step…','info'); };
  ctl.start=()=>{ ctl.cancelled=false; cb.hidden=false; cb.disabled=false; if(btn)btn.disabled=true; showProgress(panel,true); setProgress(panel,0); };
  ctl.check=()=>{ if(ctl.cancelled) throw new Error('CANCELLED'); };
  ctl.done=()=>{ cb.hidden=true; if(btn)btn.disabled=false; showProgress(panel,false); };
  return ctl;
}

const UNICODE_FONTS={
  bengali:{re:/[\u0980-\u09FF]/,file:'NotoSansBengali.ttf'},
  devanagari:{re:/[\u0900-\u097F]/,file:'NotoSansDevanagari.ttf'},
  arabic:{re:/[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/,file:'NotoSansArabic.ttf'}
};
const unicodeFontBytes=new Map();
function unicodeFontKey(text){
  for(const [k,v] of Object.entries(UNICODE_FONTS)) if(v.re.test(text||'')) return k;
  return '';
}
async function embedUnicodeFont(doc,text){
  const key=unicodeFontKey(text);
  if(!key) return await doc.embedFont(PDFLib.StandardFonts.Helvetica);
  await ensureLib('regeneratorRuntime');
  await ensureLib('fontkit');
  if(!doc.__fontkitRegistered){ doc.registerFontkit(window.fontkit); doc.__fontkitRegistered=true; }
  if(!unicodeFontBytes.has(key)){
    const url=(window.__BASE_PATH__||'')+'assets/fonts/'+UNICODE_FONTS[key].file;
    const r=await fetch(url);
    if(!r.ok) throw new Error('Unicode font could not be loaded.');
    unicodeFontBytes.set(key,new Uint8Array(await r.arrayBuffer()));
  }
  return await doc.embedFont(unicodeFontBytes.get(key),{subset:true});
}
function fileMatchesAccept(file,accept){
  if(!accept) return true;
  const name=(file.name||'').toLowerCase(), type=(file.type||'').toLowerCase();
  return accept.split(',').map(x=>x.trim().toLowerCase()).filter(Boolean).some(a=>{
    if(a.startsWith('.')) return name.endsWith(a);
    if(a.endsWith('/*')) return type.startsWith(a.slice(0,-1));
    if(a.indexOf('/')>0) return type===a;
    return name.endsWith('.'+a);
  });
}
function createDropzone(panel,{accept,multiple,onFiles,core=true,title,acceptLabel:label}){
  const dz=document.createElement('div');
  dz.className='dropzone';
  dz.tabIndex=0; dz.setAttribute('role','button');
  dz.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); input.click(); } });
  const acceptLabel=label||(accept?accept.split(',').map(x=>x.trim().split('/').pop().toUpperCase()).join(', '):'any');
  const titleText=title||'Drop your PDF/Image here or click to upload';
  const shownTitle=typeof tt==='function'?tt(titleText):titleText;
  const shownAdd=typeof tt==='function'?tt(multiple?'Add more files':'Choose another file'):(multiple?'Add more files':'Choose another file');
  dz.dataset.title=titleText; dz.dataset.addLabel=multiple?'Add more files':'Choose another file';
  dz.innerHTML='<div class="dz-illustration" aria-hidden="true"><span class="dz-ill-file"><i class="fa-solid fa-file-lines"></i></span><span class="dz-ill-arrow"><i class="fa-solid fa-arrow-down"></i></span><span class="dz-ill-cloud"><i class="fa-solid fa-cloud-arrow-up"></i></span></div>'
    +'<h3>'+escapeHtml(shownTitle)+'</h3><p>'+t('drop_supported')+' '+escapeHtml(acceptLabel)+' · '+t('privacy_notice')+'</p>';
  const input=document.createElement('input');
  input.type='file'; input.accept=accept||''; input.multiple=!!multiple; input.style.display='none';
  dz.appendChild(input);
  dz.addEventListener('click',()=>input.click());
  ['dragenter','dragover'].forEach(e=>dz.addEventListener(e,ev=>{ev.preventDefault();dz.classList.add('drag')}));
  ['dragleave','drop'].forEach(e=>dz.addEventListener(e,ev=>{ev.preventDefault();dz.classList.remove('drag')}));
  const handle=async(list)=>{
    if(!list || !list.length) return;
    const accepted=[...list].filter(f=>fileMatchesAccept(f,accept));
    if(!accepted.length){ toast('This tool accepts: '+acceptLabel,'error',4200); return; }
    const big=accepted.filter(f=>f.size>150*1024*1024);
    if(big.length) toast(big.length+' file(s) exceed 150 MB and may be slow to process.','warn',5200);
    try{
      if(core){ await waitForCore('PDFLib'); await waitForCore('pdfjsLib'); }
    }catch(e){ setStatus(panel,e.message,'error'); return; }
    onFiles(accepted);
  };
  dz.addEventListener('drop',e=>{handle([...e.dataTransfer.files]);});
  input.addEventListener('change',e=>{handle([...e.target.files]);input.value='';});
  if(panel.firstChild) panel.insertBefore(dz, panel.firstChild); else panel.appendChild(dz);
  return dz;
}

const LIB_URLS={
  PDFLib:['assets/vendor/pdf-lib.min.js','https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js'],
  pdfjsLib:['assets/vendor/pdf.min.js','https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js'],
  JSZip:['assets/vendor/jszip.min.js','https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js'],
  docx:['assets/vendor/docx.iife.js','https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.iife.js'],
  XLSX:['assets/vendor/xlsx.full.min.js','https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js'],
  PptxGenJS:['assets/vendor/pptxgen.bundle.js','https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js'],
  mammoth:['assets/vendor/mammoth.browser.min.js','https://cdn.jsdelivr.net/npm/mammoth@1.6.0/mammoth.browser.min.js'],
  html2pdf:['assets/vendor/html2pdf.bundle.min.js','https://cdn.jsdelivr.net/npm/html2pdf.js@0.10.1/dist/html2pdf.bundle.min.js'],
  Tesseract:['assets/vendor/tesseract.min.js','https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js'],
  ORT:['assets/vendor/ort.all.min.js','https://cdn.jsdelivr.net/npm/onnxruntime-web@1.19.0/dist/ort.all.min.js'],
  heic2any:['assets/vendor/heic2any.min.js','https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js'],
  UTIF:['assets/vendor/UTIF.js','https://cdn.jsdelivr.net/npm/utif@3.1.0/UTIF.js'],
  PSD:['assets/vendor/psd.index.js','https://cdn.jsdelivr.net/npm/psd.js@3.9.2/dist/index.js'],
  DOMPurify:['assets/vendor/purify.min.js','https://cdn.jsdelivr.net/npm/dompurify@3.5.0/dist/purify.min.js'],
  regeneratorRuntime:['assets/vendor/regenerator-runtime.js','https://cdn.jsdelivr.net/npm/regenerator-runtime@0.14.1/runtime.js'],
  fontkit:['assets/vendor/fontkit.umd.min.js','https://cdn.jsdelivr.net/npm/@pdf-lib/fontkit@1.1.1/dist/fontkit.umd.min.js'],
  saveAs:['assets/vendor/FileSaver.min.js','https://cdn.jsdelivr.net/npm/file-saver@2.0.5/dist/FileSaver.min.js']
};
const localScriptPromises={};
function ensureLocalScript(src){
  if(!localScriptPromises[src]) localScriptPromises[src]=new Promise((resolve,reject)=>{
    const s=document.createElement('script'); s.src=src; s.async=true;
    s.onload=()=>resolve();
    s.onerror=()=>{ delete localScriptPromises[src]; reject(new Error('Could not load '+src)); };
    document.head.appendChild(s);
  });
  return localScriptPromises[src];
}
const LIB_SRI={
 "https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.iife.js": "sha384-v5JwXHXYQQRi5zRcJWDssEQsr2vhTpf4uXXDq+4OV6/mtd8zOakGLqBxLpmumXKr",
 "https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js": "sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT",
 "https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js": "sha384-Cck14aA9cifjYolcnjebXRfWGkz5ltHMBiG4px/j8GS+xQcb7OhNQWZYyWjQ+UwQ",
 "https://cdn.jsdelivr.net/npm/mammoth@1.6.0/mammoth.browser.min.js": "sha384-nFoSjZIoH3CCp8W639jJyQkuPHinJ2NHe7on1xvlUA7SuGfJAfvMldrsoAVm6ECz",
 "https://cdn.jsdelivr.net/npm/html2pdf.js@0.10.1/dist/html2pdf.bundle.min.js": "sha384-Yv5O+t3uE3hunW8uyrbpPW3iw6/5/Y7HitWJBLgqfMoA36NogMmy+8wWZMpn3HWc",
 "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js": "sha384-GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F",
 "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.19.0/dist/ort.all.min.js": "sha384-ZhoKUGnbDvUkS76iXApwmz5Eylb1sS8JBKxV5+O86ywkdOBBD50E593K5HrA5g3k",
 "https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js": "sha384-OTofQ0MEeiSgh62havBcemCIK0gqj809wX6UA0uPISNMRnR6NZyCdGzX3SbLrgwL",
 "https://cdn.jsdelivr.net/npm/utif@3.1.0/UTIF.js": "sha384-RyBmXHdfZ/Uon+ud+/AqSyWpUWnKYt2tkRG/P4gWoRUGDU+qIAV3tGBPNlYTBZEF",
 "https://cdn.jsdelivr.net/npm/psd.js@3.9.2/dist/index.js": "sha384-sZ4a2y4Nl987yJ5Q6/ZvJ3EcqyidmEKvX6h6u66W26wbSX54+bL7nTYYW9b9sEW/",
 "https://cdn.jsdelivr.net/npm/dompurify@3.5.0/dist/purify.min.js": "sha384-DOUwTXbuiiQxlONuue5N42674XXDfjIJ/LTPtJMZ2ZV1Ir4NRQ3OnM/yM505YQAc",
 "https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js": "sha384-weMABwrltA6jWR8DDe9Jp5blk+tZQh7ugpCsF3JwSA53WZM9/14PjS5LAJNHNjAI",
 "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js": "sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e",
 "https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js": "sha384-+mbV2IY1Zk/X1p/nWllGySJSUN8uMs+gUAN10Or95UBH0fpj6GfKgPmgC5EXieXG",
 "https://cdn.jsdelivr.net/npm/file-saver@2.0.5/dist/FileSaver.min.js": "sha384-PlRSzpewlarQuj5alIadXwjNUX+2eNMKwr0f07ShWYLy8B6TjEbm7ZlcN/ScSbwy"
};
const libPromises={};
function pdfWorkerSetup(){
  if(window.pdfjsLib&&pdfjsLib.GlobalWorkerOptions&&!pdfjsLib.GlobalWorkerOptions.workerSrc)
    pdfjsLib.GlobalWorkerOptions.workerSrc=(window.__BASE_PATH__||'')+'assets/vendor/pdf.worker.min.js';
}
async function ensureCoreLibs(){
  try{
    await Promise.all([ensureLib('PDFLib'),ensureLib('pdfjsLib'),ensureLib('JSZip')]);
    pdfWorkerSetup();
  }catch(e){ /* tools will surface a clear error when they need the library */ }
}
function ensureLib(name,ms=20000){
  const libName=Object.keys(LIB_URLS).find(k=>k.toLowerCase()===String(name).toLowerCase())||name;
  const loaded=()=>window[name]||window[libName];
  if(name==='pdfjsLib') pdfWorkerSetup();
  if(loaded()) return Promise.resolve();
  if(!libPromises[libName]) libPromises[libName]=new Promise((resolve,reject)=>{
    const urls=Array.isArray(LIB_URLS[libName])?LIB_URLS[libName]:[LIB_URLS[libName]];
    let idx=0;
    const tryNext=()=>{
      if(loaded()){ resolve(); return; }
      if(idx>=urls.length){ delete libPromises[libName]; reject(new Error('Could not load '+name+' library. Check your connection.')); return; }
      const sc=document.createElement('script');
      let done=false;
      const timer=setTimeout(()=>{ if(done)return; done=true; sc.onload=null; sc.onerror=null; try{sc.remove();}catch(e){} tryNext(); },ms);
      const cleanup=()=>{ done=true; clearTimeout(timer); sc.onload=null; sc.onerror=null; };
      sc.src=urls[idx++]; sc.async=true;
      if(LIB_SRI[sc.src]){ sc.integrity=LIB_SRI[sc.src]; sc.crossOrigin='anonymous'; }
      sc.onload=()=>{ if(done)return; cleanup(); pdfWorkerSetup(); if(loaded()) resolve(); else { try{sc.remove();}catch(e){} tryNext(); } };
      sc.onerror=()=>{ if(done)return; cleanup(); try{sc.remove();}catch(e){} tryNext(); };
      document.head.appendChild(sc);
    };
    tryNext();
  });
  return libPromises[libName];
}
const thumbCache=new WeakMap();
function waitForCore(name,ms=12000){
  pdfWorkerSetup();
  if(window[name]) return Promise.resolve();
  if(LIB_URLS[name]) return ensureLib(name,ms).then(()=>{ pdfWorkerSetup(); });
  return new Promise((res,rej)=>{
    const t0=Date.now();
    const iv=setInterval(()=>{
      if(window[name]){ clearInterval(iv); res(); }
      else if(Date.now()-t0>ms){ clearInterval(iv); rej(new Error('Required library failed to load. Check your connection and reload.')); }
    },100);
  });
}
/* Reflow every page onto a target page size using canvas rasterization (reliable across pdf-lib builds) */
async function normalizePageSize(source,target,margin=24){
  const {PDFDocument}=PDFLib;
  const out=await PDFDocument.create();
  const dims=Array.isArray(target)?target:(target==='letter'?[612,792]:[595.28,841.89]);
  const [pw,ph]=dims;
  const m=Math.max(0,Math.min(120,Number(margin)||0));
  const srcBytes=await source.save();
  const pdf=await pdfjsLib.getDocument({data:srcBytes,useWorkerFetch:false,isEvalSupported:false}).promise;
  for(let i=1;i<=pdf.numPages;i++){
    const pg=await pdf.getPage(i);
    const base=pg.getViewport({scale:1});
    const scale=Math.max(1,Math.min(2,1800/Math.max(base.width,base.height)));
    const vp=pg.getViewport({scale});
    const canvas=document.createElement('canvas');
    canvas.width=vp.width; canvas.height=vp.height;
    await pg.render({canvasContext:canvas.getContext('2d'),viewport:vp}).promise;
    const jpg=canvas.toDataURL('image/jpeg',0.92).split(',')[1];
    const img=await out.embedJpg(Uint8Array.from(atob(jpg),ch=>ch.charCodeAt(0)));
    const page=out.addPage(dims);
    const availW=Math.max(10,pw-2*m), availH=Math.max(10,ph-2*m);
    const s=Math.min(availW/vp.width,availH/vp.height);
    const w=vp.width*s, h=vp.height*s;
    page.drawImage(img,{x:(pw-w)/2,y:(ph-h)/2,width:w,height:h});
  }
  return out;
}

/* Detect a file kind from its magic bytes (more reliable than MIME/name) */
async function detectFileKind(file){
  const type=(file.type||'').toLowerCase();
  const name=(file.name||'').toLowerCase();
  try{
    const h=new Uint8Array(await file.slice(0,12).arrayBuffer());
    if(h[0]===0x25&&h[1]===0x50&&h[2]===0x44&&h[3]===0x46&&h[4]===0x2D) return 'pdf';
    if(h[0]===0xFF&&h[1]===0xD8&&h[2]===0xFF) return 'image';
    if(h[0]===0x89&&h[1]===0x50&&h[2]===0x4E&&h[3]===0x47) return 'image';
    if(h[0]===0x47&&h[1]===0x49&&h[2]===0x46) return 'image';
    if(h[0]===0x42&&h[1]===0x4D) return 'image';
    if(h[0]===0x52&&h[1]===0x49&&h[2]===0x46&&h[8]===0x57&&h[9]===0x45&&h[10]===0x42&&h[11]===0x50) return 'image';
  }catch(e){}
  if(type==='application/pdf'||name.endsWith('.pdf')) return 'pdf';
  if(type.startsWith('image/')||/\.(jpe?g|png|webp|gif|bmp)$/i.test(name)) return 'image';
  return 'unknown';
}

async function thumbUrl(f){
  const kind=await detectFileKind(f);
  if(kind==='pdf') await waitForCore('pdfjsLib');
  if(thumbCache.has(f)) return thumbCache.get(f);
  const work=(async()=>{
    let url=null;
    try{
      if(kind==='image'){
        // Rasterize to a data URL instead of keeping a permanent object URL alive.
        const draw=(src)=>{
          const scale=Math.min(1,280/Math.max(src.width||src.naturalWidth||1,src.height||src.naturalHeight||1));
          const cv=document.createElement('canvas');
          cv.width=Math.max(1,Math.round((src.width||src.naturalWidth)*scale));
          cv.height=Math.max(1,Math.round((src.height||src.naturalHeight)*scale));
          cv.getContext('2d').drawImage(src,0,0,cv.width,cv.height);
          return cv.toDataURL('image/jpeg',0.7);
        };
        try{
          const bmp=await createImageBitmap(f);
          url=draw(bmp); if(bmp.close) bmp.close();
        }catch(e){
          const tmp=URL.createObjectURL(f);
          try{ const im=new Image(); im.src=tmp; await im.decode(); url=draw(im); }
          finally{ URL.revokeObjectURL(tmp); }
        }
      }
      else if(kind==='pdf'){
        const bytes=new Uint8Array(await f.arrayBuffer());
        const pdf=await pdfjsLib.getDocument({data:bytes,useWorkerFetch:false,isEvalSupported:false}).promise;
        const page=await pdf.getPage(1);
        const vp=page.getViewport({scale:0.35});
        const canvas=document.createElement('canvas');
        canvas.width=vp.width; canvas.height=vp.height;
        await page.render({canvasContext:canvas.getContext('2d'),viewport:vp}).promise;
        url=canvas.toDataURL('image/jpeg',0.7);
      }
    }catch(e){ url=null; }
    return url;
  })();
  const url=await Promise.race([work,new Promise(res=>setTimeout(()=>res(null),5000))]);
  thumbCache.set(f,url);
  return url;
}
function renderFileList(container,files,onChange,onRotate){
  const panel=container.closest('.panel');
  clearDownload(panel);
  container.innerHTML='';
  const multi=files.length>1;

  files.forEach((f,i)=>{
    const item=document.createElement('div');
    item.className='file-item';
    item.dataset.index=String(i);
    item._file=f;

    const badge=document.createElement('div');
    badge.className='file-badge';
    badge.textContent=String(i+1);
    item.appendChild(badge);

    const rm=document.createElement('button');
    rm.className='file-remove'; rm.type='button'; rm.title='Remove file';
    rm.innerHTML='<i class="fa-solid fa-xmark"></i>';
    rm.addEventListener('click',e=>{
      e.stopPropagation();
      const idx=files.indexOf(f);
      if(idx>-1) files.splice(idx,1);
      onChange();
    });
    item.appendChild(rm);

    const thumb=document.createElement('div');
    thumb.className='file-thumb';
    thumb.title='Click to preview';
    const isImg=f.type.startsWith('image/');
    thumb.innerHTML='<div class="thumb-doc"><span class="tag">'+(isImg?'IMG':'PDF')+'</span><div class="lines"><i style="width:92%"></i><i style="width:74%"></i><i style="width:86%"></i><i style="width:58%"></i></div></div>';
    thumbUrl(f).then(u=>{
    if(u && thumb.isConnected){
      thumb.innerHTML='<img src="'+u+'" alt="" draggable="false" />';
      if(f._rotation){
        const im=thumb.querySelector('img');
        im.style.transform='rotate('+f._rotation+'deg)';
        im.style.transition='transform .2s';
      }
    }
  });
    thumb.addEventListener('click',e=>{ e.stopPropagation(); openFilePreview(f); });
    item.appendChild(thumb);

    const info=document.createElement('div');
    info.className='file-info';
    const name=document.createElement('span'); name.className='name'; name.textContent=f.name; name.title=f.name;
    const size=document.createElement('span'); size.className='size'; size.textContent=formatBytes(f.size);
    info.appendChild(name); info.appendChild(size); item.appendChild(info);

    const mv=document.createElement('div'); mv.className='file-move';
    if(onRotate){
      const rl=document.createElement('button'); rl.type='button'; rl.title='Rotate left'; rl.innerHTML='<i class="fa-solid fa-rotate-left"></i>';
      rl.addEventListener('click',e=>{ e.stopPropagation(); f._rotation=((f._rotation||0)-90+360)%360; onChange(); });
      const rr=document.createElement('button'); rr.type='button'; rr.title='Rotate right'; rr.innerHTML='<i class="fa-solid fa-rotate-right"></i>';
      rr.addEventListener('click',e=>{ e.stopPropagation(); f._rotation=((f._rotation||0)+90)%360; onChange(); });
      mv.appendChild(rl); mv.appendChild(rr);
      if(f._rotation){ const deg=document.createElement('span'); deg.className='file-rotation'; deg.textContent=f._rotation+'°'; deg.title='Rotation: '+f._rotation+'°'; mv.appendChild(deg); }
    }
    if(multi){
      const up=document.createElement('button'); up.type='button'; up.title='Move earlier'; up.innerHTML='<i class="fa-solid fa-chevron-up"></i>';
      up.disabled=files.indexOf(f)===0;
      up.addEventListener('click',e=>{
        e.stopPropagation();
        const idx=files.indexOf(f);
        if(idx>0){ [files[idx-1],files[idx]]=[files[idx],files[idx-1]]; onChange(); }
      });
      const down=document.createElement('button'); down.type='button'; down.title='Move later'; down.innerHTML='<i class="fa-solid fa-chevron-down"></i>';
      down.disabled=files.indexOf(f)===files.length-1;
      down.addEventListener('click',e=>{
        e.stopPropagation();
        const idx=files.indexOf(f);
        if(idx>-1 && idx<files.length-1){ [files[idx+1],files[idx]]=[files[idx],files[idx+1]]; onChange(); }
      });
      const grip=document.createElement('span'); grip.className='grip'; grip.title='Drag to reorder';
      grip.innerHTML='<i class="fa-solid fa-grip-vertical"></i>';
      mv.appendChild(up); mv.appendChild(down); mv.appendChild(grip);
    }
    if(mv.children.length) item.appendChild(mv);
    // drag-to-reorder (grip is a visual affordance; whole card is draggable)
    if(multi){
      item.draggable=true;
      item.addEventListener('dragstart',e=>{
        e.dataTransfer.setData('text/plain',String(i));
        e.dataTransfer.effectAllowed='move';
        item.classList.add('dragging');
      });
      item.addEventListener('dragend',()=>item.classList.remove('dragging'));
      item.addEventListener('dragover',e=>{
        e.preventDefault(); e.dataTransfer.dropEffect='move';
        item.classList.add('drag-over');
      });
      item.addEventListener('dragleave',()=>item.classList.remove('drag-over'));
      item.addEventListener('drop',e=>{
        e.preventDefault(); item.classList.remove('drag-over');
        const from=parseInt(e.dataTransfer.getData('text/plain'),10);
        const to=files.indexOf(f);
        if(!isNaN(from)&&from>=0&&from<files.length&&to>=0&&to!==from){
          const moved=files.splice(from,1)[0];
          files.splice(to,0,moved);
          onChange();
        }
      });
    }
    container.appendChild(item);
  });

  if(multi){
    const hint=document.createElement('div');
    hint.className='file-hint';
    hint.innerHTML='<i class="fa-solid fa-up-down-left-right"></i> Drag a card up / down with your mouse to change the order';
    container.appendChild(hint);
    enableCardDrag(container,files,onChange);
  }

  const dz=panel && panel.querySelector('.dropzone');
  if(dz){
    dz.classList.toggle('compact', files.length>0);
    const h3=dz.querySelector('h3');
    const raw=files.length?(dz.dataset.addLabel||'Add more files'):(dz.dataset.title||'Drop your PDF/Image here or click to upload');
    if(h3) h3.textContent = typeof tt==='function'?tt(raw):raw;
  }
}

/* pointer based drag sorting (mouse + touch) */
function enableCardDrag(container,files,onChange){
  let dragEl=null, ghost=null, startX=0, startY=0, dragging=false, raf=null, lastX=0, lastY=0;

  const beginDrag=()=>{
    dragging=true;
    const r=dragEl.getBoundingClientRect();
    ghost=dragEl.cloneNode(true);
    ghost.className='file-item file-ghost';
    ghost.style.width=r.width+'px';
    ghost.style.height=r.height+'px';
    ghost.style.left=r.left+'px';
    ghost.style.top=r.top+'px';
    document.body.appendChild(ghost);
    dragEl.classList.add('dragging');
    document.body.classList.add('is-dragging-card');
  };

  const onMove=e=>{
    if(!dragEl) return;
    if(!dragging){
      if(Math.abs(e.clientX-startX)<6 && Math.abs(e.clientY-startY)<6) return;
      beginDrag();
    }
    e.preventDefault();
    lastX=e.clientX; lastY=e.clientY;
    if(raf) return;
    raf=requestAnimationFrame(()=>{
      raf=null;
      if(!ghost) return;
      ghost.style.transform='translate('+(lastX-startX)+'px,'+(lastY-startY)+'px) rotate(1.5deg)';
      const under=document.elementFromPoint(lastX,lastY);
      const target=under && under.closest ? under.closest('.file-item') : null;
      if(target && target!==dragEl && target!==ghost && container.contains(target)){
        const r=target.getBoundingClientRect();
        if(lastX > r.left + r.width/2) target.after(dragEl); else target.before(dragEl);
      }
    });
  };

  const onUp=()=>{
    window.removeEventListener('pointermove',onMove);
    window.removeEventListener('pointerup',onUp);
    window.removeEventListener('pointercancel',onUp);
    if(raf){ cancelAnimationFrame(raf); raf=null; }
    if(ghost){ ghost.remove(); ghost=null; }
    document.body.classList.remove('is-dragging-card');
    if(dragEl) dragEl.classList.remove('dragging');
    if(dragging){
      const order=[...container.querySelectorAll('.file-item')].map(el=>el._file).filter(Boolean);
      files.length=0; files.push(...order);
      dragEl=null; dragging=false;
      onChange();
      return;
    }
    dragEl=null; dragging=false;
  };

  container.addEventListener('pointerdown',e=>{
    const item=e.target.closest('.file-item');
    if(!item || !container.contains(item)) return;
    if(e.target.closest('button')) return;
    if(e.pointerType!=='mouse' && !e.target.closest('.grip')) return;
    dragEl=item; startX=e.clientX; startY=e.clientY; dragging=false;
    window.addEventListener('pointermove',onMove,{passive:false});
    window.addEventListener('pointerup',onUp);
    window.addEventListener('pointercancel',onUp);
  });
}

/* large preview modal */
let previewOverlay=null;
function hidePreview(){
  if(!previewOverlay)return;
  previewOverlay.classList.remove('show');
  if(previewOverlay._url){ URL.revokeObjectURL(previewOverlay._url); previewOverlay._url=null; }
  const body=previewOverlay.querySelector('.preview-modal__body');
  if(body) body.innerHTML='';
}
function ensurePreviewOverlay(){
  if(previewOverlay) return previewOverlay;
  const ov=document.createElement('div');
  ov.className='preview-overlay';
  ov.innerHTML='<div class="preview-modal" role="dialog" aria-modal="true"><div class="preview-modal__head"><span class="preview-modal__name"></span><button type="button" class="preview-modal__close" aria-label="Close"><i class="fa-solid fa-xmark"></i></button></div><div class="preview-modal__body"></div></div>';
  document.body.appendChild(ov);
  ov.addEventListener('click',e=>{
    if(e.target===ov || e.target.closest('.preview-modal__close')) hidePreview();
  });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape') hidePreview(); });
  previewOverlay=ov;
  return ov;
}
async function openFilePreview(f){
  const ov=ensurePreviewOverlay();
  const kind=await detectFileKind(f);
  const body=ov.querySelector('.preview-modal__body');
  ov.querySelector('.preview-modal__name').textContent=f.name;
  body.innerHTML='<div class="preview-loading"><i class="fa-solid fa-spinner fa-spin"></i> Loading preview…</div>';
  ov.classList.add('show');
  try{
    if(kind==='image'){
      const img=document.createElement('img');
      img.alt=f.name;
      ov._url=URL.createObjectURL(f);
      img.src=ov._url;
      await new Promise((res,rej)=>{ img.onload=res; img.onerror=rej; });
      if(f._rotation) img.style.transform='rotate('+f._rotation+'deg)';
      body.innerHTML='';
      body.appendChild(img);
      return;
    }
    const bytes=new Uint8Array(await f.arrayBuffer());
    const pdf=await pdfjsLib.getDocument({data:bytes,useWorkerFetch:false,isEvalSupported:false}).promise;
    const page=await pdf.getPage(1);
    const targetW=Math.min(720, window.innerWidth-120);
    const targetH=Math.max(240, window.innerHeight*0.68);
    const base=page.getViewport({scale:1});
    const scale=Math.max(0.3, Math.min(targetW/base.width, targetH/base.height, 2));
    const vp=safeViewport(page,scale);
    const canvas=document.createElement('canvas');
    canvas.width=vp.width; canvas.height=vp.height;
    await page.render({canvasContext:canvas.getContext('2d'),viewport:vp}).promise;
    body.innerHTML='';
    body.appendChild(canvas);
    if(f._rotation){
      canvas.style.transform='rotate('+f._rotation+'deg)';
      canvas.style.transformOrigin='center center';
    }
    if(pdf.numPages>1){
      const more=document.createElement('div');
      more.className='preview-more';
      more.textContent='Page 1 of '+pdf.numPages;
      body.appendChild(more);
    }
  }catch(e){
    body.innerHTML='<div class="preview-loading">Preview is not available for this file.</div>';
  }
}

/* ---------- Powerful tool search ---------- */
const SEARCH_ALIASES={
  merge:'combine join unite concatenate append attach multiple',
  split:'separate divide cut slice break apart',
  compress:'reduce shrink smaller optimize size quality weight',
  batch:'bulk multiple many files queue at once',
  'pdf-to-word':'doc docx editable text microsoft word office',
  'pdf-to-excel':'xls xlsx spreadsheet sheet table cells columns',
  'pdf-to-ppt':'pptx powerpoint slides presentation deck',
  'pdf-to-jpg':'image images picture photo jpeg export render',
  'pdf-to-pdfa':'archive iso longterm standard compliance',
  'pdf-to-html':'web webpage website html browser',
  'word-to-pdf':'doc docx microsoft word document office',
  'excel-to-pdf':'xls xlsx spreadsheet sheet table office',
  'ppt-to-pdf':'pptx powerpoint slides presentation deck office',
  'jpg-to-pdf':'image images picture photo jpeg png camera',
  'html-to-pdf':'web webpage website url link browser',
  'scan-to-pdf':'scanner camera photo capture mobile document',
  edit:'annotate draw text image shape modify write',
  rotate:'turn orientation landscape portrait spin angle',
  'page-numbers':'number numbering pagination footer count',
  watermark:'stamp brand logo overlay text mark',
  crop:'trim margin edges cut frame',
  sign:'signature esign autograph initials contract',
  unlock:'password remove decrypt locked open access',
  protect:'password encrypt secure lock privacy safety',
  organize:'reorder sort arrange move pages order',
  repair:'fix recover damaged corrupt broken restore',
  compare:'diff difference changes versions match',
  metadata:'title author subject keywords tags properties info details',
  flatten:'layers form annotations merge bake',
  grayscale:'black white mono monochrome gray grey',
  'pdf-to-text':'txt plain extract writing copy',
  'pdf-to-csv':'comma spreadsheet xls table data rows',
  'add-blank':'insert empty page',
  'remove-blank':'delete empty page detect clean',
  'resize-pages':'size dimensions a4 letter legal a3 scale fit',
  'header-footer':'margin top bottom text running brand',
  'remove-pages':'delete remove pages cut drop',
  'extract-pages':'extract pull select save keep pages',
  'image-compress':'image jpg png gif svg photo shrink reduce optimize size quality weight',
  'image-resize':'image jpg png gif svg photo dimensions scale percent pixels width height',
  'image-crop':'image jpg png gif photo trim rectangle cut frame editor',
  'image-to-jpg':'image png gif tif tiff psd svg webp heic raw jpeg convert batch',
  'jpg-to-image':'jpg jpeg png gif animated convert batch',
  'photo-editor':'image photo filters effects text stickers frame edit',
  'image-upscale':'image enlarge high resolution quality bigger scale photo',
  'remove-bg':'image background transparency transparent cutout erase',
  'image-watermark':'image photo stamp text logo overlay mark opacity',
  'meme-generator':'meme caption funny text image photo generator',
  'image-rotate':'image photo spin turn orientation landscape portrait batch',
  'html-to-image':'html webpage web page screenshot jpg png svg code',
  'blur-face':'image photo blur face plate private hide region censor',
  'image-base64':'data url encode text copy image',
  'base64-image':'data url decode save image file',
  'image-color-picker':'colour swatch palette hex rgb eyedropper sample',
  'image-metadata':'exif iptc info strip clean remove data',
  'svg-optimizer':'minify clean vector reduce size',
  'image-format-detector':'magic bytes mime type identify check',
  'image-border':'frame padding rounded corner mat polaroid',
  'image-favicon':'icon app web 16 32 48 180 set',
  'image-contact-sheet':'thumbnail grid gallery overview print',
  summarize:'summary tldr ai brief key points overview',
  translate:'language spanish bengali hindi arabic french german chinese korean japanese urdu',
  ocr:'scan scanned text recognize searchable image photo',
  'pdf-to-markdown':'md markdown text convert notes',
  redact:'black out hide censor sensitive remove confidential',
  'pdf-forms':'fill form fields input checkbox questionnaire',
};
function normSearch(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
function editDistance(a,b,max){
  if(Math.abs(a.length-b.length)>max)return max+1;
  const n=b.length;let prev=[],cur=[];
  for(let j=0;j<=n;j++)prev[j]=j;
  for(let i=1;i<=a.length;i++){
    cur[0]=i;let rowMin=i;
    for(let j=1;j<=n;j++){
      const cost=a[i-1]===b[j-1]?0:1;
      cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+cost);
      if(cur[j]<rowMin)rowMin=cur[j];
    }
    if(rowMin>max)return max+1;
    const tmp=prev;prev=cur;cur=tmp;
  }
  return prev[n];
}
function fuzzyWordScore(word,tok){
  if(!word||!tok)return 0;
  if(word===tok)return 1;
  if(tok.length>=3&&word.startsWith(tok))return .94;
  if(word.length>=4&&tok.startsWith(word))return .86;
  if(tok.length>=4){
    const max=tok.length>=8?2:1;
    const d=editDistance(word,tok,max);
    if(d<=max)return d===0?1:d===1?.74:.62;
  }
  return 0;
}
const SEARCH_INDEX=TOOLS.map(t=>({
  id:t.id,
  name:normSearch(t.name),
  desc:normSearch(t.desc),
  cat:normSearch(t.cat),
  alias:normSearch(SEARCH_ALIASES[t.id]||'')
}));
const SEARCH_INDEX_BY_ID={};
SEARCH_INDEX.forEach(e=>{SEARCH_INDEX_BY_ID[e.id]=e;});
function scoreTool(entry,tokens,phrase){
  if(!tokens.length)return 1;
  const nameWords=entry.name.split(/[^a-z0-9]+/).filter(Boolean);
  const aliasWords=entry.alias.split(/[^a-z0-9]+/).filter(Boolean);
  let total=0;
  for(const tok of tokens){
    let best=0;
    if(nameWords.indexOf(tok)>-1)best=120;
    else if(entry.name.startsWith(tok))best=100;
    else if(entry.name.indexOf(tok)>-1)best=80;
    else if(aliasWords.indexOf(tok)>-1)best=65;
    else if(entry.alias.indexOf(tok)>-1)best=50;
    else if(entry.cat.indexOf(tok)>-1)best=40;
    else if(entry.desc.indexOf(tok)>-1)best=30;
    if(!best){
      let f=0;
      for(const w of nameWords){const s=fuzzyWordScore(w,tok);if(s>f)f=s;}
      if(!f)for(const w of aliasWords){const s=fuzzyWordScore(w,tok);if(s>f)f=s;}
      if(f)best=Math.round(f*28);
    }
    if(!best)return 0;
    total+=best;
  }
  if(phrase){
    if(entry.name.indexOf(phrase)>-1)total+=120;
    else if(entry.alias.indexOf(phrase)>-1)total+=40;
  }
  return total;
}
function highlightMatches(el,text,tokens){
  if(!el)return;
  const valid=(tokens||[]).filter(x=>/[a-z0-9]/i.test(x)).sort((a,b)=>b.length-a.length);
  if(!valid.length){el.textContent=text;return;}
  const re=new RegExp('('+valid.map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','ig');
  const parts=String(text).split(re);
  el.innerHTML=parts.map((p,i)=>i%2?'<mark>'+escapeHtml(p)+'</mark>':escapeHtml(p)).join('');
}

/* Router */
function renderHome(root){
  root.innerHTML='';
  const hero=document.createElement('section');
  hero.className='hero';
  hero.innerHTML=`
    <div class="container">
      <h1 data-i18n="hero_title">${t('hero_title')}</h1>
      <p data-i18n="hero_desc">${t('hero_desc')}</p>
      <div class="search"><i class="fa-solid fa-magnifying-glass"></i><input id="searchInput" placeholder="${t('search_tools')}" data-i18n="search_tools" data-i18n-attr="placeholder" /><button class="search-clear" id="searchClear" type="button" aria-label="Clear search"><i class="fa-solid fa-xmark"></i></button></div>
      <a class="hero-studio" href="#/studio"><i class="fa-solid fa-layer-group"></i> Open Image Studio <span>— all 22 image tools in one workspace</span> <i class="fa-solid fa-arrow-right"></i></a>
      <div class="hero-chips">
        <span class="hero-chip"><i class="fa-solid fa-bolt"></i><span data-i18n="hero_chip_free">${t('hero_chip_free')}</span></span>
        <span class="hero-chip hero-chip--green"><i class="fa-solid fa-shield-halved"></i><span data-i18n="hero_chip_private">${t('hero_chip_private')}</span></span>
        <span class="hero-chip hero-chip--blue"><i class="fa-solid fa-wifi"></i><span data-i18n="hero_chip_offline">${t('hero_chip_offline')}</span></span>
        <span class="hero-chip hero-chip--violet"><i class="fa-solid fa-layer-group"></i><span class="chip-count">${TOOLS.length.toLocaleString(I18N.lang)}</span> <span data-i18n="hero_chip_tools">${t('hero_chip_tools')}</span></span>
      </div>
    </div>`;
  root.appendChild(hero);

  const recent=getRecent();
  if(recent.length){
    const rsec=document.createElement('section');
    rsec.className='section container recent-sec';
    const rt=document.createElement('div'); rt.className='cat-title';
    const rs=document.createElement('span'); rs.textContent=t('recent'); rt.appendChild(rs);
    rsec.appendChild(rt);
    const rgrid=document.createElement('div'); rgrid.className='grid';
    recent.forEach(id=>{ const t=TOOLS.find(x=>x.id===id); if(t) rgrid.appendChild(makeCard(t)); });
    rsec.appendChild(rgrid);
    root.appendChild(rsec);
  }

  const filters=document.createElement('div');
  filters.className='tool-filters container';
  const tags=[
    {key:'all',label:'filter_all',cats:null},
    {key:'organize',label:'cat_organize',cats:['Organize PDF']},
    {key:'optimize',label:'cat_optimize',cats:['Optimize PDF']},
    {key:'convert',label:'nav_convert',cats:['Convert from PDF','Convert to PDF']},
    {key:'edit',label:'cat_edit',cats:['Edit PDF']},
    {key:'security',label:'cat_security',cats:['PDF Security']},
    {key:'intelligence',label:'cat_intelligence',cats:['PDF Intelligence']},
    {key:'image',label:'cat_image',cats:['Image Tools']}
  ];
  tags.forEach((tag,i)=>{
    const b=document.createElement('button');
    b.className='tool-tag'+(i===0?' active':'');
    b.textContent=t(tag.label);
    b.dataset.cats=tag.cats?tag.cats.join('|'):'';
    b.addEventListener('click',()=>{
      filters.querySelectorAll('.tool-tag').forEach(x=>x.classList.remove('active'));
      b.classList.add('active');
      const cats=b.dataset.cats?b.dataset.cats.split('|'):null;
      sec.querySelectorAll('.card').forEach(c=>{
        const ok=!cats||cats.includes(c.dataset.cat);
        c.dataset.filtered=ok?'1':'0';
      });
      applySearch();
    });
    filters.appendChild(b);
  });
  root.appendChild(filters);

  const sec=document.createElement('section');
  sec.className='section container';
  // group by category
  allCategories().forEach(cat=>{
    const tools=TOOLS.filter(t=>cat==='Coming Soon'?isComingSoon(t):(!isComingSoon(t)&&t.cat===cat));
    if(!tools.length)return;
    const title=document.createElement('div'); title.className='cat-title'; const titleSpan=document.createElement('span'); titleSpan.textContent=catLabel(cat); title.appendChild(titleSpan); sec.appendChild(title);
    const grid=document.createElement('div'); grid.className='grid';
    tools.forEach(t=>grid.appendChild(makeCard(t)));
    sec.appendChild(grid);
  });
  root.appendChild(sec);
  const input=$('#searchInput');
  const clearBtn=document.getElementById('searchClear');
  const heroContainer=input.parentElement.parentElement;
  const countEl=document.createElement('div');
  countEl.className='search-count';
  heroContainer.insertBefore(countEl, input.parentElement.nextSibling);

  const resultsEl=document.createElement('div');
  resultsEl.className='search-results';
  input.parentElement.appendChild(resultsEl);
  let activeResult=-1;
  resultsEl.addEventListener('click',e=>{
    const all=e.target.closest('[data-all]');
    if(all){ resetFilters(); applySearch(); input.focus(); }
  });
  document.addEventListener('click',e=>{
    if(!input.parentElement.contains(e.target)) resultsEl.classList.remove('show');
  });

  const emptyEl=document.createElement('div');
  emptyEl.className='search-empty';
  emptyEl.innerHTML='<i class="fa-solid fa-magnifying-glass"></i>'
    +'<p>No tools found for “<strong></strong>”</p>'
    +'<div class="search-empty__actions"><button type="button" class="btn btn-sm" data-search-reset>Clear search</button><button type="button" class="btn btn-ghost btn-sm" data-search-all style="display:none">Search all categories</button></div>'
    +'<div class="search-sugg"></div>';
  heroContainer.insertBefore(emptyEl, countEl.nextSibling);
  const emptyQuery=emptyEl.querySelector('strong');
  const suggWrap=emptyEl.querySelector('.search-sugg');
  const searchAllBtn=emptyEl.querySelector('[data-search-all]');
  const allFilter=filters.querySelector('.tool-tag');
  function resetFilters(){
    filters.querySelectorAll('.tool-tag').forEach(x=>x.classList.remove('active'));
    if(allFilter) allFilter.classList.add('active');
    sec.querySelectorAll('.card').forEach(c=>{c.dataset.filtered='1';});
  }
  ['Merge PDF','Compress PDF','PDF to Word','Split PDF','Protect PDF'].forEach(label=>{
    const b=document.createElement('button');
    b.type='button'; b.textContent=label;
    b.addEventListener('click',()=>{ resetFilters(); input.value=label; applySearch(); input.focus(); });
    suggWrap.appendChild(b);
  });
  emptyEl.querySelector('[data-search-reset]').addEventListener('click',()=>{ input.value=''; applySearch(); input.focus(); });
  searchAllBtn.addEventListener('click',()=>{ resetFilters(); applySearch(); input.focus(); });

  const blocks=[...sec.children].reduce((acc,el)=>{
    if(el.classList.contains('cat-title')){
      const grid=el.nextElementSibling;
      if(grid&&grid.classList.contains('grid')) acc.push({title:el,grid,order:acc.length,orig:[...grid.children]});
    }
    return acc;
  },[]);

  function renderResults(items,total,filterActive){
    resultsEl.innerHTML='';
    if(!items.length){
      resultsEl.innerHTML='<div class="search-results__empty">No tools found for “'+escapeHtml(input.value.trim())+'”</div>'
        +(filterActive?'<button type="button" class="search-results__all" data-all>Search all categories</button>':'');
    }else{
      items.forEach((c,i)=>{
        const tool=TOOLS.find(x=>x.id===c.dataset.toolId);
        const b=document.createElement('button');
        b.type='button'; b.className='search-result';
        b.dataset.toolId=c.dataset.toolId;
        b.innerHTML='<span class="search-result__icon"><i class="fa-solid '+(tool?tool.icon:'fa-wand-magic-sparkles')+'"></i></span>'
          +'<span class="search-result__text"><strong>'+escapeHtml(c.dataset.title||'')+'</strong><small>'+escapeHtml(c.dataset.cat||'')+' · '+escapeHtml(c.dataset.desc||'')+'</small></span>'
          +'<i class="fa-solid fa-arrow-up-right-from-square search-result__go"></i>';
        paintIcon(b.querySelector('.search-result__icon'),c.dataset.toolId,c.dataset.cat);
        b.addEventListener('click',()=>{ navigate('#/tool/'+c.dataset.toolId); resultsEl.classList.remove('show'); input.blur(); });
        resultsEl.appendChild(b);
      });
      resultsEl.insertAdjacentHTML('beforeend','<div class="search-results__foot">'+total+' result'+(total===1?'':'s')+'<span>↑↓ navigate · ↵ open</span></div>');
    }
    activeResult=-1;
    resultsEl.classList.add('show');
  }

  function applySearch(){
    const phrase=normSearch(input.value.trim());
    const tokens=phrase?phrase.split(/\s+/).filter(Boolean):[];
    const activeFilter=filters.querySelector('.tool-tag.active');
    const filterActive=!!(activeFilter&&activeFilter.dataset.cats);
    let visible=0;
    blocks.forEach(b=>{
      let maxScore=0;
      b.grid.querySelectorAll('.card').forEach(c=>{
        const entry=SEARCH_INDEX_BY_ID[c.dataset.toolId];
        const score=(entry&&tokens.length)?scoreTool(entry,tokens,phrase):1;
        c.dataset.score=score;
        if(score>maxScore)maxScore=score;
        const filtered=c.dataset.filtered!=='0';
        const show=(!tokens.length||score>0)&&filtered;
        c.style.display=show?'':'none';
        if(show)visible++;
        highlightMatches(c.querySelector('h3'),c.dataset.title||'',tokens);
        highlightMatches(c.querySelector('p'),c.dataset.desc||'',tokens);
      });
      if(tokens.length){
        [...b.grid.querySelectorAll('.card')]
          .sort((a,b2)=>(+b2.dataset.score)-(+a.dataset.score))
          .forEach(c=>b.grid.appendChild(c));
      }else{
        b.orig.forEach(c=>b.grid.appendChild(c));
      }
      b.maxScore=maxScore;
    });
    const ordered=tokens.length
      ? blocks.slice().sort((a,b)=>b.maxScore-a.maxScore||a.order-b.order)
      : blocks.slice().sort((a,b)=>a.order-b.order);
    ordered.forEach(b=>{ sec.appendChild(b.title); sec.appendChild(b.grid); });
    blocks.forEach(b=>{
      const any=[...b.grid.querySelectorAll('.card')].some(c=>c.style.display!=='none');
      b.title.style.display=any?'':'none';
      b.grid.style.display=any?'':'none';
    });
    if(clearBtn) clearBtn.classList.toggle('show',!!input.value.trim());
    if(tokens.length){
      const ranked=[...sec.querySelectorAll('.card')]
        .filter(c=>c.style.display!=='none'&&(+c.dataset.score)>0)
        .sort((a,b)=>(+b.dataset.score)-(+a.dataset.score));
      renderResults(ranked.slice(0,6),visible,filterActive);
      countEl.textContent=visible+' tool'+(visible===1?'':'s')+' found';
      emptyQuery.textContent=input.value.trim();
      emptyEl.classList.toggle('show',visible===0);
      searchAllBtn.style.display=(visible===0&&filterActive)?'':'none';
    }else{
      countEl.textContent='';
      emptyEl.classList.remove('show');
      searchAllBtn.style.display='none';
      resultsEl.classList.remove('show');
    }
    countEl.classList.toggle('show',!!tokens.length);
  }

  input.addEventListener('input',applySearch);
  input.addEventListener('keydown',e=>{
    const rows=[...resultsEl.querySelectorAll('.search-result')];
    if((e.key==='ArrowDown'||e.key==='ArrowUp')&&rows.length){
      e.preventDefault(); e.stopPropagation();
      activeResult=e.key==='ArrowDown'?Math.min(rows.length-1,activeResult+1):Math.max(0,activeResult-1);
      rows.forEach((r,i)=>r.classList.toggle('active',i===activeResult));
      rows[activeResult].scrollIntoView({block:'nearest'});
      return;
    }
    if(e.key==='Enter'&&rows.length&&resultsEl.classList.contains('show')){
      e.preventDefault(); e.stopPropagation();
      (rows[activeResult]||rows[0]).click();
      return;
    }
    if(e.key==='Escape'){
      if(resultsEl.classList.contains('show')){ resultsEl.classList.remove('show'); }
      else if(input.value){ input.value=''; applySearch(); }
    }
  });
  if(clearBtn) clearBtn.addEventListener('click',()=>{ input.value=''; applySearch(); input.focus(); });
}

const ICON_PALETTES=[
 ['#ff8a80','#e5322d','#b71c1c'],['#ffb199','#f4511e','#bf360c'],['#ffcc80','#f57c00','#e65100'],['#ffe082','#d97706','#a16207'],
 ['#93c5fd','#2563eb','#1e3a8a'],['#7dd3fc','#0284c7','#075985'],['#67e8f9','#0891b2','#164e63'],['#6ee7b7','#0d9488','#115e59'],
 ['#c4b5fd','#7c3aed','#4c1d95'],['#d8b4fe','#9333ea','#6b21a8'],['#6ee7b7','#059669','#065f46'],['#a7f3d0','#16a34a','#14532d'],
 ['#a5b4fc','#4f46e5','#312e81'],['#f0abfc','#c026d3','#86198f'],['#f9a8d4','#db2777','#9d174d'],['#fda4af','#e11d48','#881337'],
 ['#cbd5e1','#475569','#1e293b'],['#bef264','#65a30d','#3f6212']
];
const ICON_BASE={'Organize PDF':0,'Optimize PDF':2,'Convert to PDF':4,'Convert from PDF':6,'Edit PDF':8,'PDF Security':10,'PDF Intelligence':12,'Image Tools':14};
function iconHash(s){let h=0;for(let i=0;i<(s||'').length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h);}
function paintIcon(el,id,cat){
  if(!el)return;
  const base=ICON_BASE[cat]; if(base===undefined)return;
  const p=ICON_PALETTES[(base+(iconHash(id)%3))%ICON_PALETTES.length];
  el.style.setProperty('--ic1',p[0]);el.style.setProperty('--ic2',p[1]);el.style.setProperty('--ic3',p[2]);
}

function showComingSoonModal(t){
  const old=document.querySelector('.oc-soon-modal'); if(old) old.remove();
  const wrap=document.createElement('div'); wrap.className='oc-soon-modal';
  wrap.setAttribute('role','dialog'); wrap.setAttribute('aria-modal','true');
  wrap.innerHTML='<div class="oc-soon-backdrop"></div><div class="oc-soon-dialog">'
    +'<button class="oc-soon-close" type="button" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>'
    +'<div class="oc-soon-icon"><i class="fa-solid fa-hammer"></i></div>'
    +'<h2>Coming Soon</h2>'
    +'<p><strong>'+escapeHtml(t.name)+'</strong> is still being built. Your files are safe — no workspace has been opened. Try one of the other 66 ready-to-use tools in the meantime.</p>'
    +'<div class="actions"><button class="btn btn-primary" type="button" data-act="browse"><i class="fa-solid fa-table-cells-large"></i> Browse all tools</button>'
    +'<a class="btn btn-ghost" href="mailto:support@filofa.com?subject='+encodeURIComponent('Tool request: '+t.name)+'">Request this tool</a></div></div>';
  document.body.appendChild(wrap);
  const close=()=>{wrap.remove();document.removeEventListener('keydown',onKey);};
  const onKey=e=>{if(e.key==='Escape')close();};
  wrap.querySelector('.oc-soon-close').addEventListener('click',close);
  wrap.querySelector('.oc-soon-backdrop').addEventListener('click',close);
  wrap.querySelector('[data-act="browse"]').addEventListener('click',()=>{close();navigate('#/tools');});
  document.addEventListener('keydown',onKey);
  const btn=wrap.querySelector('.oc-soon-close'); if(btn) btn.focus();
}

function makeCard(tool){
  const nm=t('tool_'+tool.id+'_name'), ds=t('tool_'+tool.id+'_desc');
  const card=document.createElement('a');
  card.className='card';
  card.href=siteBase()+'tools/'+tool.id+'/';
  card.tabIndex=0;
  card.setAttribute('role','link');
  card.dataset.name=tool.name;
  card.dataset.toolId=tool.id;
  card.dataset.title=tool.name;
  card.dataset.desc=tool.desc;
  card.dataset.search=(tool.name+' '+tool.desc+' '+tool.cat).toLowerCase();
  card.dataset.cat=tool.cat;
  card.innerHTML=`<div class="icon"><i class="fa-solid ${tool.icon}"></i></div><h3>${escapeHtml(nm)}</h3><p>${escapeHtml(ds)}</p>`;
  if(tool.comingSoon===true || !INITERS[tool.id]){
    const badge=document.createElement('span'); badge.className='card-badge'; badge.textContent='Coming Soon'; card.appendChild(badge);
  }
  if(tool.id==='translate'){
    const badge=document.createElement('span'); badge.className='card-badge online-badge'; badge.textContent='Online service'; card.appendChild(badge);
  }
  paintIcon(card.querySelector('.icon'),tool.id,tool.cat);
  const open=e=>{
    if(e) e.preventDefault();
    if(tool.comingSoon===true || !INITERS[tool.id]){ showComingSoonModal(t); return; }
    navigate('#/tool/'+tool.id);
  };
  card.addEventListener('click',open);
  card.addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' '||e.key==='Spacebar'){ e.preventDefault(); open(); }
  });
  return card;
}

function renderTools(root){
  root.innerHTML='';
  const sec=document.createElement('section');
  sec.className='section container';
  sec.innerHTML='<h1>'+t('all_tools')+'</h1>';
  allCategories().forEach(cat=>{
    const tools=TOOLS.filter(t=>cat==='Coming Soon'?isComingSoon(t):(!isComingSoon(t)&&t.cat===cat));
    if(!tools.length)return;
    const title=document.createElement('div'); title.className='cat-title'; const titleSpan=document.createElement('span'); titleSpan.textContent=catLabel(cat); title.appendChild(titleSpan); sec.appendChild(title);
    const grid=document.createElement('div'); grid.className='grid';
    tools.forEach(t=>grid.appendChild(makeCard(t)));
    sec.appendChild(grid);
  });
  root.appendChild(sec);
}

function renderAbout(root){
  root.innerHTML='';
  const sec=document.createElement('section');
  sec.className='about container';
  sec.innerHTML=`
    <h1>${t('about_title')}</h1>
    <p>Online Converter is a free, browser-based PDF toolkit inspired by iLovePDF. Files are processed locally in your browser. Translate PDF is the exception: it sends extracted text to a third-party translation service only after you agree.</p>
    <p>Implemented with pdf-lib, pdf.js and Web Crypto. Some advanced conversions are still in progress.</p>`;
  root.appendChild(sec);
}

function renderTool(root,id){
  const tool=TOOLS.find(t=>t.id===id);
  root.innerHTML='';
  if(!tool){ root.innerHTML='<div class="container" style="padding:40px">Tool not found.</div>'; return; }
  pushRecent(id);
  const wrap=document.createElement('section');
  wrap.className='tool-page container';
  const header=document.createElement('div');
  header.className='tool-header';
  header.innerHTML=`<div class="icon"><i class="fa-solid ${tool.icon}"></i></div><div class="tool-header__text"><nav class="tool-crumb" aria-label="Breadcrumb"><a href="#/" data-i18n="footer_home">${t('footer_home')}</a><i class="fa-solid fa-chevron-right"></i><a href="#/tools" data-i18n="all_tools">${t('all_tools')}</a><i class="fa-solid fa-chevron-right"></i><span data-i18n="${CAT_I18N[tool.cat]||'filter_all'}">${catLabel(tool.cat)}</span></nav><h1>${escapeHtml(t('tool_'+tool.id+'_name'))}${tool.id==='translate'?' <span class="online-badge">'+t('online_service')+'</span>':''}</h1><p>${escapeHtml(t('tool_'+tool.id+'_desc'))}</p></div>`;
  paintIcon(header.querySelector('.icon'),tool.id,tool.cat);
  wrap.appendChild(header);
  const panel=document.createElement('div');
  panel.className='panel';
  wrap.appendChild(panel);
  root.appendChild(wrap);
  const how=document.createElement('section');
  how.className='tool-howto container';
  how.innerHTML='<h2>'+t('howto_title')+'</h2><p>'+escapeHtml(t('howto_prefix')+' '+t('tool_'+tool.id+'_name')+', '+t('howto_suffix')+' '+t('tool_'+tool.id+'_desc'))+'</p>';
  wrap.appendChild(how);

  const status=document.createElement('div'); status.className='status'; status.setAttribute('role','status'); status.setAttribute('aria-live','polite'); panel.appendChild(status);
  // progress added by init maybe; ensure
  const progress=document.createElement('div'); progress.className='progress'; progress.innerHTML='<div></div>'; panel.appendChild(progress);

  if(tool.impl && !tool.comingSoon && INITERS[tool.id]){
    try { INITERS[tool.id](panel); }
    catch(e){ panel.innerHTML+='<p class="status show error">'+escapeHtml(e.message)+'</p>'; }
  } else {
    panel.innerHTML='<div class="empty-state"><div class="empty-state__icon"><i class="fa-solid fa-hammer"></i></div>'
      +'<h2>This tool isn’t ready yet</h2>'
      +'<p>We’re still building <strong>'+escapeHtml(tool.name)+'</strong>. Nothing is broken — your files are safe, and all the other tools are ready to use right now.</p>'
      +'<div class="actions"><a class="btn btn-primary" href="#/">Browse all tools</a>'
      +'<a class="btn btn-ghost" href="mailto:support@filofa.com?subject='+encodeURIComponent('Tool request: '+tool.name)+'">Request this tool</a></div></div>';
  }
}

const INITERS = {};

/* Convert an uploaded PDF or image file into a PDFDocument (with optional rotation) */
async function fileToPdf(file,rotation=0){
  const {PDFDocument,degrees}=PDFLib;
  const type=(file.type||'').toLowerCase();
  const kind=await detectFileKind(file);
  if(kind==='pdf'){
    const doc=await PDFDocument.load(new Uint8Array(await file.arrayBuffer()));
    if(rotation) doc.getPages().forEach(p=>p.setRotation(degrees((p.getRotation().angle+rotation)%360)));
    return doc;
  }
  if(kind==='image'){
    const doc=await PDFDocument.create();
    const bytes=new Uint8Array(await file.arrayBuffer());
    let img;
    if(type==='image/jpeg'||type==='image/jpg'||/\.jpe?g$/i.test(file.name||'')) img=await doc.embedJpg(bytes);
    else if(type==='image/png'||/\.png$/i.test(file.name||'')) img=await doc.embedPng(bytes);
    else{
      const dataUrl=await new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.onerror=()=>rej(new Error('Cannot read image'));fr.readAsDataURL(file);});
      const el=new Image(); el.src=dataUrl; await el.decode();
      const c=document.createElement('canvas'); c.width=el.naturalWidth; c.height=el.naturalHeight;
      c.getContext('2d').drawImage(el,0,0);
      const jpg=c.toDataURL('image/jpeg',0.92).split(',')[1];
      img=await doc.embedJpg(Uint8Array.from(atob(jpg),ch=>ch.charCodeAt(0)));
    }
    const {width,height}=img.scale(1);
    const page=doc.addPage([width,height]);
    page.drawImage(img,{x:0,y:0,width,height});
    if(rotation) page.setRotation(degrees(rotation%360));
    return doc;
  }
  throw new Error('Unsupported file type: '+(file.name||type));
}

/* ---------- MERGE ---------- */
INITERS.merge = function(panel){
  let files=[];
  const list=document.createElement('div'); list.className='file-list';
  const summary=document.createElement('div'); summary.className='file-hint'; summary.hidden=true;
  createDropzone(panel,{accept:'application/pdf,image/jpeg,image/png,image/webp,image/gif,image/bmp',multiple:true,onFiles:f=>{files=files.concat(f);rerender();}});
  panel.insertBefore(list, panel.querySelector('.status'));
  panel.insertBefore(summary, panel.querySelector('.status'));
  function rerender(){
    renderFileList(list,files,rerender,true);
    const bytes=files.reduce((n,f)=>n+(f.size||0),0);
    summary.hidden=!files.length;
    summary.textContent=files.length+' file(s) · '+formatBytes(bytes)+(files.length<2?' · add one more file to merge':'');
  }
  rerender();
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML='<div class="field"><label for="mgSize">Page size / alignment</label><select id="mgSize">'
    +'<option value="first" selected>Auto — match first page</option>'
    +'<option value="a4">A4 — fit &amp; center all pages</option>'
    +'<option value="letter">Letter — fit &amp; center all pages</option>'
    +'<option value="original">Keep original sizes</option></select></div>'
    +'<div class="field"><label for="mgMargin">Margin (pt)</label><input id="mgMargin" type="number" min="0" max="120" value="24" /></div>';
  panel.insertBefore(opts, panel.querySelector('.status'));
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-object-group"></i> Merge files';
  btn.addEventListener('click', async()=>{
    if(files.length<2){setStatus(panel,'Need at least 2 files (PDF or images).','error');return;}
    const ctl=taskController(panel,btn); ctl.start();
    try{
      const {PDFDocument}=PDFLib;
      const mode=(panel.querySelector('#mgSize')||{}).value||'first';
      const margin=(panel.querySelector('#mgMargin')||{}).value||24;
      let target=null;
      const merged=await PDFDocument.create();
      for(let i=0;i<files.length;i++){
        ctl.check();
        let doc=await fileToPdf(files[i],files[i]._rotation||0);
        if(mode==='first'){
          if(i===0){
            const fp=doc.getPage(0), s=fp.getSize(), rot=(fp.getRotation().angle||0)%360;
            target=(rot===90||rot===270)?[s.height,s.width]:[s.width,s.height];
          }else{
            doc=await normalizePageSize(doc,target,margin);
          }
        }else if(mode!=='original'){
          doc=await normalizePageSize(doc,mode,margin);
        }
        const pages=await merged.copyPages(doc,doc.getPageIndices());
        pages.forEach(p=>merged.addPage(p));
        setProgress(panel,(i+1)/files.length*100);
      }
      const out=await merged.save();
      offerDownload(panel, new Blob([out],{type:'application/pdf'}),'merged.pdf');
      setStatus(panel,'Merged '+files.length+' file'+(files.length===1?'':'s')+' successfully!','success');
    }catch(e){friendlyError(panel,e);}
    finally{ctl.done();}
  });
  const clearBtn=document.createElement('button'); clearBtn.className='btn btn-ghost'; clearBtn.type='button';
  clearBtn.innerHTML='<i class="fa-solid fa-trash-can"></i> Clear all';
  clearBtn.addEventListener('click',()=>{ files=[]; rerender(); clearDownload(panel); setStatus(panel,'Files cleared.','info'); });
  actions.appendChild(btn); actions.appendChild(clearBtn);
  panel.insertBefore(actions, panel.querySelector('.status'));
};

/* ---------- SPLIT ---------- */
INITERS.split = function(panel){
  let files=[];
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];rerender();updateInfo();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML=`
    <div class="field"><label>Mode</label>
      <select id="splitMode">
        <option value="all">All pages (one PDF per page)</option>
        <option value="jpg">All pages (one JPG per page)</option>
        <option value="ranges">Page ranges</option>
        <option value="every">Every N pages</option>
      </select>
    </div>
    <div class="field"><label for="splitScale">JPG scale (for JPG mode)</label><select id="splitScale"><option value="1">1x</option><option value="1.5" selected>1.5x</option><option value="2">2x</option></select></div>
    <div class="field"><label for="splitRanges">Ranges (e.g. 1-3,4,5-7)</label><input id="splitRanges" placeholder="1-3,4" /></div>
    <div class="field"><label for="splitEvery">Every N pages</label><input id="splitEvery" type="number" value="2" min="1" /></div>`;
  panel.insertBefore(opts,panel.querySelector('.status'));
  const modeSel=panel.querySelector('#splitMode');
  const info=document.createElement('div'); info.className='file-hint'; info.hidden=true;
  panel.insertBefore(info,panel.querySelector('.status'));
  function syncSplitFields(){
    const m=modeSel.value;
    [['splitScale','jpg'],['splitRanges','ranges'],['splitEvery','every']].forEach(([id,only])=>{
      const el=panel.querySelector('#'+id), f=el&&el.closest('.field');
      if(f) f.hidden=only!==m;
    });
  }
  modeSel.addEventListener('change',syncSplitFields); syncSplitFields();
  async function updateInfo(){
    if(!files.length){ info.hidden=true; return; }
    try{
      const {PDFDocument}=PDFLib;
      const d=await PDFDocument.load(new Uint8Array(await files[0].arrayBuffer()),{ignoreEncryption:true});
      info.hidden=false; info.textContent='This PDF has '+d.getPageCount()+' page(s).';
    }catch(e){ info.hidden=true; }
  }
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-scissors"></i> Split PDF';
  btn.addEventListener('click', async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    try{
      showProgress(panel,true);
      const {PDFDocument}=PDFLib;
      const bytes=new Uint8Array(await files[0].arrayBuffer());
      const doc=await PDFDocument.load(bytes);
      const total=doc.getPageCount();
      const mode=panel.querySelector('#splitMode').value;
      if(mode==='every'){
        const n=parseInt(panel.querySelector('#splitEvery').value)||2;
        const zip=new JSZip();
        for(let i=0;i<total;i+=n){
          const nd=await PDFDocument.create();
          const pages=await nd.copyPages(doc,[...Array(Math.min(n,total-i)).keys()].map(x=>i+x));
          pages.forEach(p=>nd.addPage(p));
          const b=await nd.save();
          zip.file(`pages_${i+1}-${Math.min(i+n,total)}.pdf`,b);
          setProgress(panel,(i+n)/total*100);
        }
        const blob=await zip.generateAsync({type:'blob'});
        offerDownload(panel, blob,'split_every.zip');
      } else if(mode==='jpg'){
        const pdf=await pdfjsLib.getDocument({data:bytes,useWorkerFetch:false,isEvalSupported:false}).promise;
        const scale=parseFloat(panel.querySelector('#splitScale').value)||1.5;
        const zip=new JSZip();
        for(let i=1;i<=pdf.numPages;i++){
          const pg=await pdf.getPage(i);
          const vp=pg.getViewport({scale});
          const canvas=document.createElement('canvas');
          canvas.width=vp.width; canvas.height=vp.height;
          await pg.render({canvasContext:canvas.getContext('2d'),viewport:vp}).promise;
          const jpg=await new Promise(res=>canvas.toBlob(res,'image/jpeg',0.92));
          zip.file('page_'+i+'.jpg',jpg);
          setProgress(panel,i/pdf.numPages*100);
        }
        const blob=await zip.generateAsync({type:'blob'});
        offerDownload(panel,blob,'split_jpg.zip');
      } else if(mode==='all'){
        const zip=new JSZip();
        for(let i=0;i<total;i++){
          const nd=await PDFDocument.create();
          const [p]=await nd.copyPages(doc,[i]);
          nd.addPage(p);
          const b=await nd.save();
          zip.file(`page_${i+1}.pdf`,b);
          setProgress(panel,(i+1)/total*100);
        }
        const blob=await zip.generateAsync({type:'blob'});
        offerDownload(panel, blob,'split_pages.zip');
      } else {
        const ranges=parseRanges(panel.querySelector('#splitRanges').value,total);
        if(ranges.length===1){
          const nd=await PDFDocument.create();
          const pages=await nd.copyPages(doc,ranges[0].map(x=>x-1));
          pages.forEach(p=>nd.addPage(p));
          const b=await nd.save();
          offerDownload(panel, new Blob([b],{type:'application/pdf'}),'split.pdf');
        } else {
          const zip=new JSZip();
          for(let r=0;r<ranges.length;r++){
            const nd=await PDFDocument.create();
            const pages=await nd.copyPages(doc,ranges[r].map(x=>x-1));
            pages.forEach(p=>nd.addPage(p));
            const b=await nd.save();
            zip.file(`part_${r+1}.pdf`,b);
          }
          const blob=await zip.generateAsync({type:'blob'});
          offerDownload(panel, blob,'split_parts.zip');
        }
      }
      setStatus(panel,'Split complete!','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

function parseRanges(str,total){
  const parts=str.split(',').map(s=>s.trim()).filter(Boolean);
  const out=[];
  for(const p of parts){
    if(p.includes('-')){
      const [a,b]=p.split('-').map(n=>parseInt(n));
      const arr=[]; for(let i=a;i<=b;i++){ if(i>=1&&i<=total) arr.push(i);}
      if(arr.length) out.push(arr);
    } else {
      const n=parseInt(p); if(n>=1&&n<=total) out.push([n]);
    }
  }
  if(!out.length){
    if(str.trim()) throw new Error('No valid pages in "'+str+'". Use e.g. 1,3,5-7.');
    return [[...Array(total).keys()].map(i=>i+1)];
  }
  return out;
}
function packPages(pages){
  const a=[...new Set(pages)].sort((x,y)=>x-y);
  if(!a.length) return '';
  const out=[]; let s=a[0], p=a[0];
  for(let i=1;i<=a.length;i++){
    if(i<a.length && a[i]===p+1){ p=a[i]; continue; }
    out.push(s===p?String(s):s+'-'+p); s=p=a[i];
  }
  return out.join(',');
}
/* Visual page picker used by Extract / Remove pages. The range field stays as
   an alternative; both stay in sync. Previews are lazy-free but capped at 60
   pages so a large PDF cannot freeze the tab. */
function buildPagePicker(panel,file,inputId){
  const host=document.createElement('div'); host.className='page-picker';
  host.innerHTML='<div class="page-picker-head"><span><strong>'+tt('Select pages')+'</strong> · <span class="page-picker-count">'+tt('None selected')+'</span></span>'
    +'<span class="page-picker-tools"><button type="button" data-act="all">'+tt('All')+'</button><button type="button" data-act="none">'+tt('None')+'</button></span></div>'
    +'<div class="page-picker-grid"></div>';
  const before=panel.querySelector('.actions')||panel.querySelector('.status');
  panel.insertBefore(host,before);
  const grid=host.querySelector('.page-picker-grid'), count=host.querySelector('.page-picker-count');
  const input=panel.querySelector('#'+inputId);
  const selected=new Set(); let total=0;
  const pages=()=>[...selected].sort((a,b)=>a-b);
  function paint(){
    count.textContent=selected.size?selected.size+tt(' selected'):tt('None selected');
    grid.querySelectorAll('.page-card').forEach(c=>c.classList.toggle('sel',selected.has(Number(c.dataset.page))));
  }
  function syncInput(){ if(input) input.value=packPages(pages()); }
  host.querySelector('[data-act=all]').addEventListener('click',()=>{ for(let n=1;n<=total;n++)selected.add(n); paint(); syncInput(); });
  host.querySelector('[data-act=none]').addEventListener('click',()=>{ selected.clear(); paint(); syncInput(); });
  if(input) input.addEventListener('change',()=>{
    const raw=input.value.trim(); selected.clear();
    if(raw){ try{ parseRanges(raw,total).flat().forEach(n=>selected.add(n)); }catch(e){} }
    paint();
  });
  (async()=>{
    try{
      const pdf=await pdfjsLib.getDocument({data:new Uint8Array(await file.arrayBuffer()),useWorkerFetch:false,isEvalSupported:false}).promise;
      total=pdf.numPages;
      const limit=Math.min(total,60);
      for(let n=1;n<=limit;n++){
        const pg=await pdf.getPage(n), base=pg.getViewport({scale:1});
        const vp=pg.getViewport({scale:Math.min(1,120/base.width)});
        const cv=document.createElement('canvas');
        cv.width=Math.max(1,Math.round(vp.width)); cv.height=Math.max(1,Math.round(vp.height));
        await pg.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;
        const card=document.createElement('button'); card.type='button'; card.className='page-card'; card.dataset.page=String(n);
        card.title='Page '+n;
        card.innerHTML='<img src="'+cv.toDataURL('image/jpeg',0.55)+'" alt="" /><span>'+n+'</span><i class="fa-solid fa-check"></i>';
        card.addEventListener('click',()=>{ const p=Number(card.dataset.page); if(selected.has(p))selected.delete(p); else selected.add(p); paint(); syncInput(); });
        grid.appendChild(card);
      }
      if(total>limit){
        const hint=document.createElement('div'); hint.className='file-hint';
        hint.textContent='Showing the first '+limit+' pages. Use the range field for later pages.';
        host.appendChild(hint);
      }
    }catch(e){
      const hint=document.createElement('div'); hint.className='file-hint';
      hint.textContent='Page previews unavailable: '+e.message; host.appendChild(hint);
    }
  })();
  return {host,pages,total:()=>total};
}

/* ---------- COMPRESS ---------- */
INITERS.compress = function(panel){
  let files=[];
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];rerender();result.hidden=true;}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML=`
    <div class="field"><label>Compression level</label>
      <select id="compLvl"><option value="recommended" selected>Recommended (keep text &amp; vectors)</option><option value="extreme">Extreme (flatten pages to images)</option></select></div>
    <div class="field"><label>Image quality</label>
      <select id="compQ"><option value="auto">Auto by level</option><option value="0.85">High</option><option value="0.7">Medium</option><option value="0.5">Low</option></select></div>
    <div class="field"><label for="compScale">Render scale (image modes)</label><select id="compScale"><option value="auto">Auto by level</option><option value="1.5">1.5×</option><option value="1.2">1.2×</option><option value="1">1×</option></select></div>
    <div class="field"><label for="compTarget">Target size (KB, optional)</label><input id="compTarget" type="number" min="20" placeholder="e.g. 500" /></div>`;
  panel.insertBefore(opts,panel.querySelector('.status'));
  const result=document.createElement('div'); result.className='compare-summary'; result.hidden=true;
  panel.insertBefore(result,panel.querySelector('.status'));
  const lvlSel=panel.querySelector('#compLvl');
  const extremeHint=document.createElement('p'); extremeHint.className='file-hint'; extremeHint.hidden=true;
  extremeHint.textContent=tt('Extreme mode turns every page into an image: text will no longer be selectable or searchable.');
  panel.insertBefore(extremeHint,panel.querySelector('.status'));
  function syncCompressFields(){
    const extreme=lvlSel.value==='extreme';
    ['compQ','compScale','compTarget'].forEach(id=>{ const el=panel.querySelector('#'+id), f=el&&el.closest('.field'); if(f)f.hidden=!extreme; });
    extremeHint.hidden=!extreme;
    result.hidden=true;
  }
  lvlSel.addEventListener('change',syncCompressFields); syncCompressFields();
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-compress"></i> Compress PDF';
  btn.addEventListener('click', async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    const ctl=taskController(panel,btn); ctl.start();
    try{
      const level=panel.querySelector('#compLvl').value;
      const qSel=panel.querySelector('#compQ').value;
      const target=parseInt(panel.querySelector('#compTarget').value)||0;
      const scaleSel=panel.querySelector('#compScale').value;
      const {PDFDocument}=PDFLib;
      const bytes=new Uint8Array(await files[0].arrayBuffer());
      const orig=bytes.byteLength;
      let out;
      if(level!=='extreme'){
        const doc=await PDFDocument.load(bytes);
        out=await doc.save({useObjectStreams:true});
      } else {
        const pdf=await pdfjsLib.getDocument({data:bytes,useWorkerFetch:false,isEvalSupported:false}).promise;
        const render=async(q,sc)=>{
          const doc=await PDFDocument.create();
          for(let n=1;n<=pdf.numPages;n++){ ctl.check();
            const page=await pdf.getPage(n);
            const vp=safeViewport(page,sc);
            const canvas=document.createElement('canvas');
            canvas.width=vp.width; canvas.height=vp.height;
            await page.render({canvasContext:canvas.getContext('2d'),viewport:vp}).promise;
            const blob=await new Promise(res=>canvas.toBlob(res,'image/jpeg',q));
            const img=await doc.embedJpg(new Uint8Array(await blob.arrayBuffer()));
            const p2=doc.addPage([vp.width,vp.height]);
            p2.drawImage(img,{x:0,y:0,width:vp.width,height:vp.height});
          }
          return await doc.save({useObjectStreams:true});
        };
        let q=qSel==='auto'?0.55:(parseFloat(qSel)||0.75);
        let sc=scaleSel==='auto'?1.1:(parseFloat(scaleSel)||1.35);
        out=await render(q,sc);
        if(target>0 && out.byteLength>target*1024){
          for(let attempt=0;attempt<3 && out.byteLength>target*1024;attempt++){
            const ratio=target*1024/out.byteLength;
            q=Math.max(0.30,q-Math.max(0.04,Math.min(0.12,(1-ratio)*0.20)));
            sc=Math.max(0.70,sc*(ratio<0.5?0.85:0.93));
            out=await render(q,sc);
            setProgress(panel,60+attempt*10);
          }
        }
      }
      const pct=Math.round((1-out.byteLength/orig)*100);
      const already=pct<=0;
      if(already) offerDownload(panel, files[0], files[0].name.replace(/\.pdf$/i,'')+'-original.pdf');
      else offerDownload(panel, new Blob([out],{type:'application/pdf'}),'compressed.pdf');
      result.hidden=false;
      result.innerHTML='<strong>Compression result</strong><br>Original: '+formatBytes(orig)+' → '+(already?'kept original':formatBytes(out.byteLength))
        +'<br>'+(already?'Already optimized — recompression would make it larger, so your original file is kept.':pct+'% smaller')
        +(level==='extreme'?' · Pages flattened to images for maximum saving':' · Text and vectors preserved');
      setStatus(panel,already?'Already optimized — original file kept for download.':`Done. Original ${formatBytes(orig)} → ${formatBytes(out.byteLength)} (${pct}% smaller).`,already?'info':'success');
      setProgress(panel,100);
    }catch(e){friendlyError(panel,e);}
    finally{ctl.done();}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- BATCH PROCESS ---------- */
INITERS.batch = function(panel){
  let files=[], btn=null, cancel=false;
  const updateLabel=()=>{ if(btn) btn.innerHTML='<i class="fa-solid fa-layer-group"></i> Process '+files.length+' / 20 file(s)'; };
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf,.pdf',multiple:true,onFiles:f=>{
    const room=20-files.length;
    if(room<=0){setStatus(panel,'Maximum 20 files per batch. Remove some first.','error');return;}
    files=files.concat(f.slice(0,room));
    if(f.length>room) setStatus(panel,'Only the first '+room+' file(s) were added (20 max).','info');
    rerender();updateLabel();
  }});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML='<div class="field"><label for="btOp">Operation</label><select id="btOp"><option value="compress">Compress (re-save optimized)</option><option value="rotate">Rotate all pages</option><option value="watermark">Add text watermark</option></select></div>'
    +'<div class="field"><label for="btRot">Rotation</label><select id="btRot"><option value="90">90°</option><option value="180">180°</option><option value="270">270°</option></select></div>'
    +'<div class="field"><label for="btText">Watermark text</label><input id="btText" value="CONFIDENTIAL" /></div>'
    +'<div class="field"><label for="btOut">Output</label><select id="btOut"><option value="zip">ZIP archive</option><option value="pdf">Single merged PDF</option></select></div>';
  panel.insertBefore(opts,panel.querySelector('.status'));
  const opSel=panel.querySelector('#btOp');
  const rotField=panel.querySelector('#btRot').closest('.field');
  const textField=panel.querySelector('#btText').closest('.field');
  function syncBatchFields(){
    rotField.hidden=opSel.value!=='rotate';
    textField.hidden=opSel.value!=='watermark';
  }
  opSel.addEventListener('change',syncBatchFields); syncBatchFields();
  const actions=document.createElement('div'); actions.className='actions';
  const btnEl=document.createElement('button'); btnEl.className='btn btn-primary'; btnEl.id='btRun'; btn=btnEl;
  updateLabel();
  const cancelBtn=document.createElement('button'); cancelBtn.className='btn btn-ghost'; cancelBtn.type='button'; cancelBtn.innerHTML='<i class="fa-solid fa-xmark"></i> Cancel'; cancelBtn.disabled=true;
  cancelBtn.addEventListener('click',()=>{cancel=true;setStatus(panel,'Cancelling after the current file…','info');});
  btn.addEventListener('click',async()=>{
    if(files.length<1){setStatus(panel,'Add at least one PDF.','error');return;}
    try{
        cancel=false; cancelBtn.disabled=false; btn.disabled=true;
      showProgress(panel,true); setProgress(panel,5);
      await waitForCore('PDFLib'); await waitForCore('JSZip');
      const {PDFDocument,StandardFonts,degrees,rgb}=PDFLib;
      const op=panel.querySelector('#btOp').value;
      const rot=parseInt(panel.querySelector('#btRot').value)||90;
      const wm=panel.querySelector('#btText').value||'CONFIDENTIAL';
      const outMode=panel.querySelector('#btOut').value;
      const merged=outMode==='pdf'?await PDFDocument.create():null;
      const zip=new JSZip();
      for(const [i,f] of files.entries()){
        if(cancel){ setStatus(panel,'Cancelled. No download generated.','info'); return; }
        setStatus(panel,'Processing file '+(i+1)+' of '+files.length+'…','info');
        const bytes=new Uint8Array(await f.arrayBuffer());
        if(isEncryptedPdf(bytes)){ unlockRequired(panel,f.name); return; }
        const doc=await PDFDocument.load(bytes,{ignoreEncryption:true});
        const pages=doc.getPages();
        if(op==='rotate') pages.forEach(p=>p.setRotation(degrees((p.getRotation().angle+rot)%360)));
        else if(op==='watermark'){
          const font=await embedUnicodeFont(doc,wm);
          pages.forEach(p=>{
            const {width,height}=p.getSize();
            p.drawText(wm,{x:24,y:24,size:Math.min(28,width/16),font,color:rgb(0.8,0.1,0.1),opacity:0.25,rotate:degrees(0)});
          });
        }
        const out=await doc.save({useObjectStreams:true});
        let base=f.name.replace(/\.pdf$/i,'');
        let n=1; while(zip.file(base+'-processed.pdf')) base=f.name.replace(/\.pdf$/i,'')+'('+(++n)+')';
        if(merged){
          const loaded=await PDFDocument.load(out);
          const copy=await merged.copyPages(loaded,loaded.getPageIndices());
          copy.forEach(p=>merged.addPage(p));
        } else zip.file(base+'-processed.pdf',out);
        setProgress(panel,10+85*(i+1)/files.length);
      }
      if(merged){
        offerDownload(panel,new Blob([await merged.save()],{type:'application/pdf'}),'batch-merged.pdf');
      } else {
        const blob=await zip.generateAsync({type:'blob'});
        offerDownload(panel,blob,'batch-processed.zip');
      }
      setProgress(panel,100);
      setStatus(panel,'Processed '+files.length+' file(s)!','success');
        cancelBtn.disabled=true; btn.disabled=false;
    }catch(e){friendlyError(panel,e);}
    finally{btn.disabled=false; showProgress(panel,false);}
      cancelBtn.disabled=true;
  });
  const clearAll=document.createElement('button'); clearAll.className='btn btn-ghost'; clearAll.type='button';
  clearAll.innerHTML='<i class="fa-solid fa-trash-can"></i> Clear all';
  clearAll.addEventListener('click',()=>{ files=[]; rerender(); updateLabel(); clearDownload(panel); setStatus(panel,'Files cleared.','info'); });
  actions.appendChild(btn);
  actions.appendChild(cancelBtn);
  actions.appendChild(clearAll);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- ROTATE ---------- */
INITERS.rotate = function(panel){
  let files=[];
  let rotation=0;
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));

  const studio=document.createElement('div');
  studio.className='rotate-studio';
  studio.hidden=true;
  studio.innerHTML=`
    <div class="rotate-studio__head"><span>Rotate preview</span><strong id="rotAngleVal">0°</strong></div>
    <div class="rotate-body">
      <div class="rotate-stage" id="rotStage" title="Click to turn 90°">
        <div class="rotate-page" id="rotPage"><img id="rotImg" alt="Page preview" /></div>
      </div>
      <div class="rotate-dial" id="rotDial" title="Drag to rotate">
        <div class="rotate-dial__ring"></div>
        <div class="rotate-dial__arm" id="rotArm"><div class="rotate-dial__handle"><i class="fa-solid fa-arrows-rotate"></i></div></div>
        <div class="rotate-dial__center"><i class="fa-solid fa-rotate"></i></div>
      </div>
    </div>
    <div class="rotate-quick">
      <button type="button" data-rot="-90"><i class="fa-solid fa-rotate-left"></i> 90° left</button>
      <button type="button" data-rot="90"><i class="fa-solid fa-rotate-right"></i> 90° right</button>
      <button type="button" data-rot="180">180°</button>
      <button type="button" data-rot="reset"><i class="fa-solid fa-rotate-left"></i> Reset</button>
    </div>
    <p class="rotate-tip">Starts at 90° · drag the round handle to rotate freely · click the page for a quick 90° turn</p>`;
  panel.insertBefore(studio,panel.querySelector('.status'));

  const rotPage=studio.querySelector('#rotPage');
  const rotImg=studio.querySelector('#rotImg');
  const rotArm=studio.querySelector('#rotArm');
  const dial=studio.querySelector('#rotDial');
  const angleVal=studio.querySelector('#rotAngleVal');
  const applyRotation=()=>{
    rotPage.style.transform='rotate('+rotation+'deg)';
    rotArm.style.transform='rotate('+rotation+'deg)';
    angleVal.textContent=(((Math.round(rotation/90)*90)%360+360)%360)+'°';
  };

  let dialDrag=false;
  const setFromPointer=e=>{
    const r=dial.getBoundingClientRect();
    const cx=r.left+r.width/2, cy=r.top+r.height/2;
    let deg=Math.atan2(e.clientY-cy, e.clientX-cx)*180/Math.PI+90;
    deg=(deg+360)%360;
    if(e.shiftKey) deg=Math.round(deg/15)*15;
    rotation=Math.round(deg);
    applyRotation();
  };
  dial.addEventListener('pointerdown',e=>{
    dialDrag=true;
    try{ dial.setPointerCapture(e.pointerId); }catch(_){}
    setFromPointer(e);
  });
  dial.addEventListener('pointermove',e=>{ if(dialDrag) setFromPointer(e); });
  dial.addEventListener('pointerup',()=>{ dialDrag=false; });
  dial.addEventListener('pointercancel',()=>{ dialDrag=false; });

  studio.querySelector('#rotStage').addEventListener('click',()=>{ rotation=(rotation+90)%360; applyRotation(); });
  studio.querySelectorAll('.rotate-quick button').forEach(b=>{
    b.addEventListener('click',()=>{
      const v=b.dataset.rot;
      if(v==='reset') rotation=0;
      else rotation=(rotation+parseInt(v,10)+360)%360;
      applyRotation();
    });
  });

  function rerender(){
    renderFileList(list,files,rerender);
    studio.hidden=files.length===0;
    if(files.length){
      rotation=90; applyRotation();
      thumbUrl(files[0]).then(u=>{ if(u && rotImg.isConnected) rotImg.src=u; });
    }
  }
  rerender();

  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML=`<div class="field"><label for="rotPages">Pages (blank = all)</label><input id="rotPages" placeholder="1,3,5-7" /></div>`;
  panel.insertBefore(opts,panel.querySelector('.status'));
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-rotate"></i> Rotate PDF';
  btn.addEventListener('click', async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    const r=((Math.round(rotation/90)*90)%360+360)%360;
    if(!r){setStatus(panel,'Choose an angle first — click 90° left/right or drag the dial.','error');return;}
    try{
      showProgress(panel,true);
      const {PDFDocument,degrees}=PDFLib;
      const bytes=new Uint8Array(await files[0].arrayBuffer());
      const doc=await PDFDocument.load(bytes);
      const total=doc.getPageCount();
      const pagesInput=panel.querySelector('#rotPages').value.trim();
      let targets;
      if(!pagesInput) targets=[...Array(total).keys()];
      else targets=parseRanges(pagesInput,total).flat().map(n=>n-1);
      targets.forEach(i=>{ const p=doc.getPage(i); p.setRotation(degrees((p.getRotation().angle+r)%360)); });
      const out=await doc.save();
      offerDownload(panel, new Blob([out],{type:'application/pdf'}),'rotated.pdf');
      setStatus(panel,'Rotated '+r+'° successfully!','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- ORGANIZE ---------- */
INITERS.organize = function(panel){
  let files=[], order=[], rotations={}, thumbs={}, srcDoc=null, pdfDoc=null, thumbObserver=null;
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:async f=>{
    files=[f[0]]; order=[]; rotations={}; thumbs={};
    try{
      showProgress(panel,true); setProgress(panel,10);
      const bytes=new Uint8Array(await files[0].arrayBuffer());
      srcDoc=await PDFLib.PDFDocument.load(bytes);
      order=srcDoc.getPageIndices().slice();
      pdfDoc=await pdfjsLib.getDocument({data:bytes,useWorkerFetch:false,isEvalSupported:false}).promise;
      // Thumbnails are rendered on demand by IntersectionObserver (see renderOrder).
      renderOrder();
      setStatus(panel,'Loaded '+order.length+' page(s). Drag to reorder, rotate or delete.','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  }});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();
  const hint=document.createElement('p'); hint.className='pdf-editor__tip'; hint.textContent='Drag tiles to reorder · rotate · delete';
  panel.insertBefore(hint,panel.querySelector('.status'));
  const orderBox=document.createElement('div'); orderBox.className='page-grid'; panel.insertBefore(orderBox,panel.querySelector('.status'));
  function renderOrder(){
    if(thumbObserver){ thumbObserver.disconnect(); thumbObserver=null; }
    orderBox.innerHTML='';
    if(typeof IntersectionObserver==='function'&&pdfDoc){
      thumbObserver=new IntersectionObserver(entries=>{
        entries.forEach(e=>{
          if(!e.isIntersecting) return;
          const el=e.target, idx=Number(el.dataset.idx);
          thumbObserver.unobserve(el);
          renderThumb(idx,el);
        });
      },{rootMargin:'250px'});
    }
    order.forEach((idx,i)=>{
      const item=document.createElement('div'); item.className='page-tile'; item.draggable=true; item.dataset.i=String(i);
      item.innerHTML='<div class="page-tile__thumb">'+(thumbs[idx]?'<img src="'+thumbs[idx]+'" alt="Page '+(idx+1)+'">':'<i class="fa-solid fa-file-pdf"></i>')+'</div>'
        +'<div class="page-tile__bar"><span>Page '+(idx+1)+'</span><span class="page-tile__tools">'
        +'<button type="button" data-a="up" title="Move left" '+(i===0?'disabled':'')+'><i class="fa-solid fa-arrow-left"></i></button>'
        +'<button type="button" data-a="down" title="Move right" '+(i===order.length-1?'disabled':'')+'><i class="fa-solid fa-arrow-right"></i></button>'
        +'<button type="button" data-a="rotl" title="Rotate left"><i class="fa-solid fa-rotate-left"></i></button>'
        +'<button type="button" data-a="rotr" title="Rotate right"><i class="fa-solid fa-rotate-right"></i></button>'
        +'<button type="button" data-a="del" title="Delete"><i class="fa-solid fa-trash"></i></button>'
        +'</span></div>'+(rotations[idx]?'<span class="page-tile__rot">'+rotations[idx]+'°</span>':'');
      item.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',String(i));item.classList.add('dragging');});
      item.addEventListener('dragend',()=>item.classList.remove('dragging'));
      item.addEventListener('dragover',e=>e.preventDefault());
      item.addEventListener('drop',e=>{
        e.preventDefault();
        const from=parseInt(e.dataTransfer.getData('text/plain'),10);
        if(!isNaN(from)&&from!==i){const [m]=order.splice(from,1);order.splice(i,0,m);renderOrder();}
      });
      item.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
        const a=b.dataset.a;
        if(a==='up'&&i>0){[order[i-1],order[i]]=[order[i],order[i-1]];}
        else if(a==='down'&&i<order.length-1){[order[i+1],order[i]]=[order[i],order[i+1]];}
        else if(a==='rotl'){rotations[idx]=((rotations[idx]||0)-90+360)%360;}
        else if(a==='rotr'){rotations[idx]=((rotations[idx]||0)+90)%360;}
        else if(a==='del'){order.splice(i,1);delete rotations[idx];}
        renderOrder();
      }));
      const slot=item.querySelector('.page-tile__thumb');
      if(thumbObserver&&!thumbs[idx]){ slot.dataset.idx=String(idx); thumbObserver.observe(slot); }
      orderBox.appendChild(item);
    });
  }
  async function renderThumb(idx,slot){
    if(thumbs[idx]){ slot.innerHTML='<img src="'+thumbs[idx]+'" alt="Page '+(idx+1)+'">'; return; }
    if(!pdfDoc||slot.dataset.rendering) return;
    slot.dataset.rendering='1';
    try{
      const pg=await pdfDoc.getPage(idx+1);
      const vp=pg.getViewport({scale:0.45});
      const cv=document.createElement('canvas'); cv.width=vp.width; cv.height=vp.height;
      await pg.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;
      thumbs[idx]=cv.toDataURL('image/jpeg',0.75);
      if(slot.isConnected) slot.innerHTML='<img src="'+thumbs[idx]+'" alt="Page '+(idx+1)+'">';
    }catch(e){ /* keep the placeholder icon when a page cannot be rendered */ }
    finally{ delete slot.dataset.rendering; }
  }
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-layer-group"></i> Save organized PDF';
  btn.addEventListener('click', async()=>{
    if(!files.length||!order.length){setStatus(panel,'Load a PDF first.','error');return;}
    try{
      showProgress(panel,true); setProgress(panel,10);
      const {PDFDocument,degrees}=PDFLib;
      const bytes=new Uint8Array(await files[0].arrayBuffer());
      const doc=await PDFDocument.load(bytes);
      const nd=await PDFDocument.create();
      const pages=await nd.copyPages(doc,order);
      pages.forEach((p,i)=>{
        const rot=rotations[order[i]]||0;
        if(rot) p.setRotation(degrees((p.getRotation().angle+rot)%360));
        nd.addPage(p);
        setProgress(panel,10+85*(i+1)/pages.length);
      });
      const out=await nd.save();
      offerDownload(panel, new Blob([out],{type:'application/pdf'}),'organized.pdf');
      setProgress(panel,100);
      setStatus(panel,'Saved '+pages.length+' page(s)!','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  const resetBtn=document.createElement('button'); resetBtn.className='btn btn-ghost'; resetBtn.innerHTML='<i class="fa-solid fa-rotate"></i> Reset order';
  resetBtn.addEventListener('click',()=>{
    if(!srcDoc){setStatus(panel,'Load a PDF first.','error');return;}
    order=srcDoc.getPageIndices().slice(); rotations={}; renderOrder();
    setStatus(panel,'Order reset.','success');
  });
  actions.appendChild(btn); actions.appendChild(resetBtn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- PAGE NUMBERS ---------- */
INITERS['page-numbers'] = function(panel){
  let files=[];
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML=`
    <div class="field"><label>Position</label>
      <select id="pnPos"><option value="bottom-center">Bottom center</option><option value="bottom-left">Bottom left</option><option value="bottom-right">Bottom right</option><option value="top-center">Top center</option><option value="top-left">Top left</option><option value="top-right">Top right</option></select></div>
    <div class="field"><label>Format</label>
      <select id="pnFmt"><option value="arabic">1, 2, 3...</option><option value="roman">I, II, III...</option><option value="letters">A, B, C...</option></select></div>
    <div class="field"><label for="pnStart">Start number</label><input id="pnStart" type="number" value="1" /></div>
    <div class="field"><label for="pnSize">Font size</label><input id="pnSize" type="number" value="12" /></div>
    <div class="field"><label for="pnColor">Color</label><select id="pnColor"><option value="0,0,0">Black</option><option value="0.3,0.3,0.3">Gray</option><option value="0.8,0,0">Red</option><option value="0,0,0.7">Blue</option></select></div>
    <div class="field"><label for="pnPrefix">Prefix</label><input id="pnPrefix" placeholder="Page " /></div>
    <div class="field"><label for="pnPages">Pages (blank = all)</label><input id="pnPages" placeholder="1,3,5-7" /></div>`;
  panel.insertBefore(opts,panel.querySelector('.status'));
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-list-ol"></i> Add page numbers';
  btn.addEventListener('click', async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    try{
      showProgress(panel,true);
      const {PDFDocument,StandardFonts,rgb}=PDFLib;
      const bytes=new Uint8Array(await files[0].arrayBuffer());
      const doc=await PDFDocument.load(bytes);
      const start=parseInt(panel.querySelector('#pnStart').value)||1;
      const size=parseInt(panel.querySelector('#pnSize').value)||12;
      const prefix=panel.querySelector('#pnPrefix').value;
      const pos=panel.querySelector('#pnPos').value;
      const fmt=panel.querySelector('#pnFmt').value;
      const col=panel.querySelector('#pnColor').value.split(',').map(Number);
      const pagesInput=panel.querySelector('#pnPages').value.trim();
      const total=doc.getPageCount();
      const targets=pagesInput?parseRanges(pagesInput,total).flat().map(n=>n-1):[...Array(total).keys()];
      const prefixRaw=panel.querySelector('#pnPrefix').value||'Page ';
      const font=await embedUnicodeFont(doc,prefixRaw);
      const toRoman=n=>{
        if(n<1||n>99) return String(n);
        const ones=['','I','II','III','IV','V','VI','VII','VIII','IX'], tens=['','X','XX','XXX','XL','L','LX','LXX','LXXX','XC'];
        return tens[Math.floor(n/10)]+ones[n%10];
      };
      const toLetters=n=>String.fromCharCode(64+((n-1)%26)+1);
      for(const [k,i] of targets.entries()){
        const page=doc.getPage(i);
        const {width,height}=page.getSize();
        const num=start+k;
        const label=fmt==='roman'?toRoman(num):fmt==='letters'?toLetters(num):String(num);
        const text=prefix+label;
        const tw=font.widthOfTextAtSize(text,size);
        const margin=24;
        let x,y;
        if(pos==='bottom-center'){x=(width-tw)/2;y=margin;}
        else if(pos==='bottom-left'){x=margin;y=margin;}
        else if(pos==='bottom-right'){x=width-tw-margin;y=margin;}
        else if(pos==='top-center'){x=(width-tw)/2;y=height-size-margin;}
        else if(pos==='top-left'){x=margin;y=height-size-margin;}
        else {x=width-tw-margin;y=height-size-margin;}
        page.drawText(text,{x,y,size,font,color:rgb(col[0],col[1],col[2])});
        setProgress(panel,(k+1)/targets.length*100);
      }
      const out=await doc.save();
      offerDownload(panel, new Blob([out],{type:'application/pdf'}),'numbered.pdf');
      setStatus(panel,'Done!','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- WATERMARK ---------- */
INITERS.watermark = function(panel){
  let files=[];
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML=`
    <div class="field"><label>Type</label>
      <select id="wmType"><option value="text">Text</option><option value="image">Image</option></select></div>
    <div class="field" id="wmTextWrap"><label for="wmText">Text</label><input id="wmText" value="CONFIDENTIAL" /></div>
    <div class="field" id="wmImgWrap" hidden><label for="wmImg">Image</label><input id="wmImg" type="file" accept="image/*" /></div>
    <div class="field"><label>Position</label>
      <select id="wmPos"><option value="center">Center</option><option value="top-left">Top left</option><option value="top-center">Top center</option><option value="top-right">Top right</option><option value="bottom-left">Bottom left</option><option value="bottom-center">Bottom center</option><option value="bottom-right">Bottom right</option><option value="tile">Tile (repeat)</option></select></div>
    <div class="field"><label for="wmSize">Font size</label><input id="wmSize" type="number" value="48" /></div>
    <div class="field"><label for="wmScale">Scale (image)</label><input id="wmScale" type="number" step="0.1" value="0.3" /></div>
    <div class="field"><label for="wmColor">Color</label><select id="wmColor"><option value="0.5,0.5,0.5">Gray</option><option value="0.8,0,0">Red</option><option value="0,0,0.7">Blue</option><option value="0,0,0">Black</option></select></div>
    <div class="field"><label for="wmOpacity">Opacity (0-1)</label><input id="wmOpacity" type="number" step="0.1" value="0.3" /></div>
    <div class="field"><label for="wmRot">Rotation</label><input id="wmRot" type="number" value="45" /></div>
    <div class="field"><label for="wmLayer">Layer</label><select id="wmLayer"><option value="over">Over content</option><option value="under">Under content</option></select></div>
    <div class="field"><label for="wmPages">Pages (blank = all)</label><input id="wmPages" placeholder="1,3,5-7" /></div>`;
  panel.insertBefore(opts,panel.querySelector('.status'));
  const typeSel=opts.querySelector('#wmType');
  typeSel.addEventListener('change',()=>{
    opts.querySelector('#wmTextWrap').hidden=typeSel.value!=='text';
    opts.querySelector('#wmImgWrap').hidden=typeSel.value!=='image';
  });

  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-droplet"></i> Add watermark';
  btn.addEventListener('click', async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    const type=opts.querySelector('#wmType').value;
    if(type==='text' && !opts.querySelector('#wmText').value.trim()){setStatus(panel,'Enter watermark text.','error');return;}
    if(type==='image' && !opts.querySelector('#wmImg').files[0]){setStatus(panel,'Select an image.','error');return;}
    try{
      showProgress(panel,true);
      const {PDFDocument,StandardFonts,rgb,degrees}=PDFLib;
      const bytes=new Uint8Array(await files[0].arrayBuffer());
      const doc=await PDFDocument.load(bytes);
      const text=opts.querySelector('#wmText').value||'WATERMARK';
      const font=await embedUnicodeFont(doc,text);
      const size=parseInt(opts.querySelector('#wmSize').value)||48;
      const opRaw=parseFloat(opts.querySelector('#wmOpacity').value);
      const opacity=isFinite(opRaw)?Math.max(0,Math.min(1,opRaw)):0.3;
      const rotRaw=parseInt(opts.querySelector('#wmRot').value);
      const rot=isFinite(rotRaw)?rotRaw:45;
      const col=opts.querySelector('#wmColor').value.split(',').map(Number);
      const pos=opts.querySelector('#wmPos').value;
      const layer=opts.querySelector('#wmLayer').value;
      const pagesInput=opts.querySelector('#wmPages').value.trim();
      const total=doc.getPageCount();
      const targets=pagesInput?parseRanges(pagesInput,total).flat().map(n=>n-1):[...Array(total).keys()];

      let img=null;
      if(type==='image'){
        const f=opts.querySelector('#wmImg').files[0];
        const ni=await normalizedImage(f);
        img=ni.kind==='png'?await doc.embedPng(ni.bytes):await doc.embedJpg(ni.bytes);
      }

      for(const [k,i] of targets.entries()){
        const page=doc.getPage(i);
        const {width,height}=page.getSize();
        if(img){
          const sc=parseFloat(opts.querySelector('#wmScale').value)||0.3;
          const dims=img.scale(sc);
          const positions=calcPositions(pos,width,height,dims.width,dims.height);
          for(const [x,y] of positions){
            page.drawImage(img,{x,y,width:dims.width,height:dims.height,opacity});
          }
        } else {
          const tw=font.widthOfTextAtSize(text,size);
          const positions=calcPositions(pos,width,height,tw,size);
          for(const [x,y] of positions){
            page.drawText(text,{x,y,size,font,color:rgb(col[0],col[1],col[2]),opacity,rotate:degrees(rot)});
          }
        }
        setProgress(panel,(k+1)/targets.length*100);
      }
      const out=await doc.save();
      offerDownload(panel, new Blob([out],{type:'application/pdf'}),'watermarked.pdf');
      setStatus(panel,'Watermark added to '+targets.length+' page(s)!','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

function calcPositions(pos,pw,ph,w,h){
  const m=24;
  if(pos==='tile'){
    const out=[];
    for(let x=m;x<pw-m;x+=Math.max(w+40,80)){
      for(let y=m;y<ph-m;y+=Math.max(h+40,60)){
        out.push([x,y]);
      }
    }
    return out;
  }
  let x,y;
  if(pos==='top-left'){x=m;y=ph-h-m;}
  else if(pos==='top-center'){x=(pw-w)/2;y=ph-h-m;}
  else if(pos==='top-right'){x=pw-w-m;y=ph-h-m;}
  else if(pos==='bottom-left'){x=m;y=m;}
  else if(pos==='bottom-center'){x=(pw-w)/2;y=m;}
  else if(pos==='bottom-right'){x=pw-w-m;y=m;}
  else {x=(pw-w)/2;y=(ph-h)/2;}
  return [[x,y]];
}

/* ---------- PROTECT ---------- */
INITERS.protect = async function(panel){
  let files=[];
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML=`
    <div class="field"><label for="protPwd">${tt('User password (to open)')}</label><div class="pwd-row"><input id="protPwd" type="password" /><button type="button" class="pwd-toggle" data-for="protPwd" aria-label="Show password"><i class="fa-solid fa-eye"></i></button></div></div>
    <div class="field"><label for="protConfirm">${tt('Confirm password')}</label><input id="protConfirm" type="password" /></div>
    <div class="field"><label for="protOwner">${tt('Owner password (optional)')}</label><div class="pwd-row"><input id="protOwner" type="password" placeholder="defaults to user password" /><button type="button" class="pwd-toggle" data-for="protOwner" aria-label="Show password"><i class="fa-solid fa-eye"></i></button></div></div>
    <div class="field"><label>Permissions</label>
      <div class="perm-grid">
        <label><input type="checkbox" id="permPrint" checked /> Print</label>
        <label><input type="checkbox" id="permCopy" checked /> Copy text</label>
        <label><input type="checkbox" id="permModify" /> Modify</label>
        <label><input type="checkbox" id="permAnnotate" checked /> Annotate</label>
      </div>
    </div>
    <div class="field"><label>Password strength</label><div id="pwdStrength" class="pwd-strength">—</div><small>AES-256 encryption (PDF 2.0, /V5 /R6). Works offline.</small></div>`;
  panel.insertBefore(opts,panel.querySelector('.status'));
  const strength=opts.querySelector('#pwdStrength');
  opts.querySelector('#protPwd').addEventListener('input',e=>{
    const v=e.target.value;
    let score=0;
    if(v.length>=8)score++;
    if(v.length>=12)score++;
    if(/[A-Z]/.test(v)&&/[a-z]/.test(v))score++;
    if(/\d/.test(v))score++;
    if(/[^A-Za-z0-9]/.test(v))score++;
    const labels=['Very weak','Weak','Fair','Good','Strong','Very strong'];
    strength.textContent=v?labels[Math.min(score,5)]:'—';
    strength.dataset.level=String(Math.min(score,5));
  });
  opts.querySelectorAll('.pwd-toggle').forEach(b=>b.addEventListener('click',()=>{
    const input=panel.querySelector('#'+b.dataset.for), shown=input.type==='text';
    input.type=shown?'password':'text';
    b.innerHTML='<i class="fa-solid fa-'+(shown?'eye':'eye-slash')+'"></i>';
    b.setAttribute('aria-label',shown?'Show password':'Hide password');
  }));
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-lock"></i> Protect PDF';
  btn.addEventListener('click', async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    const pwd=panel.querySelector('#protPwd').value;
    if(!pwd){setStatus(panel,'Enter a password.','error');return;}
    if(pwd!==panel.querySelector('#protConfirm').value){setStatus(panel,'Passwords do not match.','error');return;}
    try{
      showProgress(panel,true);
      const {configure,lock}=await import('../assets/vendor/pdf-lib-encrypt.js');
      configure(window.PDFLib);
      const bytes=new Uint8Array(await files[0].arrayBuffer());
      const owner=panel.querySelector('#protOwner').value.trim()||pwd;
      const permissions={
        printing:panel.querySelector('#permPrint').checked,
        copying:panel.querySelector('#permCopy').checked,
        modifying:panel.querySelector('#permModify').checked,
        annotating:panel.querySelector('#permAnnotate').checked
      };
      const encrypted=await lock(bytes,pwd,{ownerPassword:owner,permissions});
      offerDownload(panel, new Blob([encrypted],{type:'application/pdf'}),'protected.pdf');
      setStatus(panel,'Protected with permissions!','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- UNLOCK ---------- */
INITERS.unlock = async function(panel){
  let files=[];
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML=`
    <div class="field"><label for="unlockPwd">${tt('Password')}</label><div class="pwd-row"><input id="unlockPwd" type="password" /><button type="button" class="pwd-toggle" data-for="unlockPwd" aria-label="Show password"><i class="fa-solid fa-eye"></i></button></div></div>`;
  panel.insertBefore(opts,panel.querySelector('.status'));
  opts.querySelector('.pwd-toggle').addEventListener('click',e=>{
    const input=panel.querySelector('#unlockPwd'), shown=input.type==='text';
    input.type=shown?'password':'text';
    e.currentTarget.innerHTML='<i class="fa-solid fa-'+(shown?'eye':'eye-slash')+'"></i>';
    e.currentTarget.setAttribute('aria-label',shown?'Show password':'Hide password');
  });
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-lock-open"></i> Unlock PDF';
  btn.addEventListener('click', async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    const pwd=panel.querySelector('#unlockPwd').value;
    try{
      showProgress(panel,true);
      const {configure,unlockInPlace}=await import('../assets/vendor/pdf-lib-encrypt.js');
      configure(window.PDFLib);
      const bytes=new Uint8Array(await files[0].arrayBuffer());
      const doc=await PDFLib.PDFDocument.load(bytes,{ignoreEncryption:true});
      await unlockInPlace(doc,pwd);
      const out=await doc.save({useObjectStreams:false});
      offerDownload(panel, new Blob([out],{type:'application/pdf'}),'unlocked.pdf');
      setStatus(panel,'Unlocked!','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- SIGN ---------- */
INITERS.sign = function(panel){
  let files=[];
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();

  const studio=document.createElement('div'); studio.className='sig-studio';
  studio.innerHTML=`
    <div class="sig-modes">
      <button type="button" data-mode="draw" class="active"><i class="fa-solid fa-pen"></i> Draw</button>
      <button type="button" data-mode="type"><i class="fa-solid fa-keyboard"></i> Type</button>
      <button type="button" data-mode="image"><i class="fa-solid fa-image"></i> Upload</button>
    </div>
    <div class="sig-canvas-wrap" id="sigDraw">
      <canvas id="sigCanvas" width="420" height="160" style="touch-action:none"></canvas>
      <div class="sig-canvas-tools">
        <label>Color <input id="sigColor" type="color" value="#1a3a6b" /></label>
        <label>Thickness <input id="sigThick" type="range" min="1" max="8" value="2.5" step="0.5" /></label>
        <button type="button" id="sigClear"><i class="fa-solid fa-eraser"></i> Clear</button>
        <button type="button" id="sigUndo" title="Undo"><i class="fa-solid fa-undo"></i></button>
        <button type="button" id="sigRedo" title="Redo"><i class="fa-solid fa-redo"></i></button>
      </div>
    </div>
    <div class="sig-type" id="sigType" hidden>
      <input id="sigText" placeholder="Your name" />
      <select id="sigFont"><option value="cursive">Cursive</option><option value="serif">Serif</option><option value="sans">Sans</option></select>
    </div>
    <div class="sig-image" id="sigImage" hidden>
      <input id="sigFile" type="file" accept="image/*" />
    </div>
    <div class="sig-preview"><span>Preview:</span><img id="sigPreview" alt="Signature preview" /><button type="button" id="sigClearAll"><i class="fa-solid fa-trash-can"></i> ${tt('Clear signature')}</button></div>`;
  panel.insertBefore(studio,panel.querySelector('.status'));

  const canvas=studio.querySelector('#sigCanvas');
  const ctx=canvas.getContext('2d');
  ctx.strokeStyle='#1a3a6b'; ctx.lineWidth=2.5; ctx.lineCap='round'; ctx.lineJoin='round';
  let drawing=false, mode='draw', hasDrawn=false, signatureReady=false;
  const sigHistory=[]; let sh=-1;
  const snapSig=()=>{ sigHistory.splice(sh+1); sigHistory.push(ctx.getImageData(0,0,canvas.width,canvas.height)); sh=sigHistory.length-1; };
  const restoreSig=()=>{ if(sh>=0){ ctx.putImageData(sigHistory[sh],0,0); signatureReady=sh>0; if(typeof updatePreview==='function') updatePreview(); } };
  snapSig();
  const startDraw=e=>{drawing=true;const r=canvas.getBoundingClientRect();const sx=canvas.width/r.width,sy=canvas.height/r.height;ctx.beginPath();ctx.moveTo((e.clientX-r.left)*sx,(e.clientY-r.top)*sy);};
  const moveDraw=e=>{if(!drawing)return;const r=canvas.getBoundingClientRect();const sx=canvas.width/r.width,sy=canvas.height/r.height;ctx.lineTo((e.clientX-r.left)*sx,(e.clientY-r.top)*sy);ctx.stroke();hasDrawn=true;updatePreview();};
  const endDraw=()=>{ if(drawing&&hasDrawn){ snapSig(); hasDrawn=false; signatureReady=true; if(typeof updatePreview==='function') updatePreview(); } drawing=false; };
  canvas.addEventListener('pointerdown',startDraw);
  canvas.addEventListener('pointermove',moveDraw);
  canvas.addEventListener('pointerup',endDraw);
  canvas.addEventListener('pointerleave',endDraw);
  studio.querySelector('#sigColor').addEventListener('input',e=>{ctx.strokeStyle=e.target.value;});
  studio.querySelector('#sigThick').addEventListener('input',e=>{ctx.lineWidth=parseFloat(e.target.value);});
  studio.querySelector('#sigClear').addEventListener('click',()=>{ctx.clearRect(0,0,canvas.width,canvas.height);hasDrawn=false;signatureReady=false;snapSig();updatePreview();});
studio.querySelector('#sigUndo').addEventListener('click',()=>{ if(sh>0){sh--;restoreSig();} });
studio.querySelector('#sigRedo').addEventListener('click',()=>{ if(sh<sigHistory.length-1){sh++;restoreSig();} });
  studio.querySelectorAll('.sig-modes button').forEach(b=>{
    b.addEventListener('click',()=>{
      studio.querySelectorAll('.sig-modes button').forEach(x=>x.classList.remove('active'));
      b.classList.add('active'); mode=b.dataset.mode;
      studio.querySelector('#sigDraw').hidden=mode!=='draw';
      studio.querySelector('#sigType').hidden=mode!=='type';
      studio.querySelector('#sigImage').hidden=mode!=='image';
      updatePreview();
    });
  });
  studio.querySelector('#sigText').addEventListener('input',updatePreview);
  studio.querySelector('#sigFont').addEventListener('change',updatePreview);
  studio.querySelector('#sigFile').addEventListener('change',updatePreview);

  let sigUrl=null;
  function updatePreview(){
    const img=studio.querySelector('#sigPreview');
    if(sigUrl){ URL.revokeObjectURL(sigUrl); sigUrl=null; }
    if(mode==='draw'){
      if(!signatureReady){ img.style.display='none'; return; }
      img.src=canvas.toDataURL('image/png'); img.style.display='block';
    } else if(mode==='type'){
      const t=studio.querySelector('#sigText').value.trim();
      if(!t){ img.style.display='none'; return; }
      const c=document.createElement('canvas'); c.width=420;c.height=160; const x=c.getContext('2d');
      const font=studio.querySelector('#sigFont').value;
      const family=font==='cursive'?'cursive':font==='serif'?'Georgia,serif':'Arial,sans-serif';
      x.font='48px '+family; x.fillStyle=studio.querySelector('#sigColor').value||'#1a3a6b'; x.textBaseline='middle'; x.fillText(t,12,80);
      img.src=c.toDataURL('image/png'); img.style.display='block';
    } else {
      const f=studio.querySelector('#sigFile').files[0];
      if(!f){ img.style.display='none'; return; }
      sigUrl=URL.createObjectURL(f); img.src=sigUrl; img.style.display='block';
    }
  }
  updatePreview();
  studio.querySelector('#sigClearAll').addEventListener('click',()=>{
    ctx.clearRect(0,0,canvas.width,canvas.height);
    signatureReady=false; hasDrawn=false;
    studio.querySelector('#sigText').value=''; studio.querySelector('#sigFile').value='';
    snapSig(); updatePreview(); setStatus(panel,'Signature cleared.','info');
  });

  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML=`
    <div class="field"><label>Position</label>
      <select id="signPos"><option value="bottom-right">Bottom right</option><option value="bottom-center">Bottom center</option><option value="bottom-left">Bottom left</option><option value="top-right">Top right</option><option value="top-left">Top left</option></select></div>
    <div class="field"><label for="signSize">Size</label><select id="signSize"><option value="0.18">Small</option><option value="0.25" selected>Medium</option><option value="0.35">Large</option></select></div>
    <div class="field"><label for="signPage">Page</label><select id="signPage"><option value="last">Last page</option><option value="first">First page</option><option value="all">All pages</option></select></div>`;
  panel.insertBefore(opts,panel.querySelector('.status'));

  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-signature"></i> Sign PDF';
  btn.addEventListener('click', async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    const img=studio.querySelector('#sigPreview');
    if(img.style.display==='none'){setStatus(panel,'Create a signature first.','error');return;}
    try{
      showProgress(panel,true);
      const {PDFDocument}=PDFLib;
      const bytes=new Uint8Array(await files[0].arrayBuffer());
      const doc=await PDFDocument.load(bytes);
      const scale=parseFloat(panel.querySelector('#signSize').value)||0.25;
      const pos=panel.querySelector('#signPos').value;
      const pageSel=panel.querySelector('#signPage').value;
      const total=doc.getPageCount();
      const targets=pageSel==='first'?[0]:pageSel==='all'?[...Array(total).keys()]:[total-1];
      const src=img.src;
      const ib=await (await fetch(src)).arrayBuffer();
      let sig;
      if(src.startsWith('data:image/png')) sig=await doc.embedPng(new Uint8Array(ib));
      else if(src.endsWith('.jpg')||src.endsWith('.jpeg')) sig=await doc.embedJpg(new Uint8Array(ib));
      else sig=await doc.embedPng(new Uint8Array(ib));
      const dims=sig.scale(scale);
      for(const i of targets){
        const page=doc.getPage(i);
        const {width,height}=page.getSize();
        const margin=24;
        let x,y;
        if(pos.includes('right')) x=width-dims.width-margin;
        else if(pos.includes('left')) x=margin;
        else x=(width-dims.width)/2;
        if(pos.startsWith('top')) y=height-dims.height-margin;
        else y=margin;
        page.drawImage(sig,{x,y,width:dims.width,height:dims.height});
        setProgress(panel,(targets.indexOf(i)+1)/targets.length*100);
      }
      offerDownload(panel,new Blob([await doc.save()],{type:'application/pdf'}),'signed.pdf');
      setStatus(panel,'Signed '+targets.length+' page(s)!','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- PDF TO JPG ---------- */
INITERS['pdf-to-jpg'] = function(panel){
  let files=[], pdfDocPromise=null;
  async function getPdf(){
    if(!pdfDocPromise) pdfDocPromise=pdfjsLib.getDocument({data:new Uint8Array(await files[0].arrayBuffer()),useWorkerFetch:false,isEvalSupported:false}).promise;
    return pdfDocPromise;
  }
  const list=document.createElement('div'); list.className='file-list';
  const preview=document.createElement('div'); preview.className='jpg-preview'; preview.hidden=true;
  preview.innerHTML='<div class="jpg-preview-head"><strong>Output preview</strong><span class="jpg-preview-info"></span></div><img alt="First page preview" />';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];pdfDocPromise=null;rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  panel.insertBefore(preview,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); renderPreview(); }
  rerender();
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML=`
    <div class="field"><label for="jpgFmt">Format</label><select id="jpgFmt"><option value="jpeg">JPG</option><option value="png">PNG</option></select></div>
    <div class="field"><label for="jpgQ">Quality</label><select id="jpgQ"><option value="0.95">High</option><option value="0.85">Medium</option><option value="0.7">Low</option></select></div>
    <div class="field"><label for="jpgScale">Scale (DPI)</label><select id="jpgScale"><option value="1">1x (72 dpi)</option><option value="1.5">1.5x</option><option value="2" selected>2x (144 dpi)</option><option value="3">3x (216 dpi)</option><option value="4">4x (288 dpi)</option></select></div>
    <div class="field"><label for="jpgPages">Pages (blank = all)</label><input id="jpgPages" placeholder="1,3,5-7" /></div>`;
  panel.insertBefore(opts,panel.querySelector('.status'));
  let previewSeq=0, previewTimer=0;
  async function renderPreview(){
    if(!files.length){ preview.hidden=true; return; }
    const my=++previewSeq;
    try{
      const fmt=panel.querySelector('#jpgFmt').value;
      const q=parseFloat(panel.querySelector('#jpgQ').value)||0.92;
      const scale=parseFloat(panel.querySelector('#jpgScale').value)||2;
      const raw=panel.querySelector('#jpgPages').value.trim();
      const pdf=await getPdf();
      const targets=raw?parseRanges(raw,pdf.numPages).flat().map(n=>n-1):[0];
      const i=Math.max(0,Math.min(pdf.numPages-1,targets[0]||0));
      const page=await pdf.getPage(i+1), vp=safeViewport(page,scale);
      const cv=document.createElement('canvas'); cv.width=Math.round(vp.width); cv.height=Math.round(vp.height);
      await page.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;
      const blob=await new Promise(res=>cv.toBlob(res,fmt==='png'?'image/png':'image/jpeg',fmt==='png'?undefined:q));
      if(my!==previewSeq) return;
      const img=preview.querySelector('img');
      if(img._url) URL.revokeObjectURL(img._url);
      img._url=URL.createObjectURL(blob); img.src=img._url;
      preview.querySelector('.jpg-preview-info').textContent='page '+(i+1)+' · '+cv.width+' × '+cv.height+' · ~'+formatBytes(blob.size);
      preview.hidden=false;
    }catch(e){ if(my===previewSeq) preview.hidden=true; }
  }
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-image"></i> Convert to JPG';
  btn.addEventListener('click', async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    try{
      showProgress(panel,true);
      const fmt=panel.querySelector('#jpgFmt').value;
      const q=parseFloat(panel.querySelector('#jpgQ').value)||0.92;
      const scale=parseFloat(panel.querySelector('#jpgScale').value)||2;
      const mime=fmt==='png'?'image/png':'image/jpeg';
      const ext=fmt==='png'?'png':'jpg';
      const pdf=await getPdf();
      const total=pdf.numPages;
      const raw=panel.querySelector('#jpgPages').value.trim();
      const targets=raw?parseRanges(raw,total).flat().map(n=>n-1):[...Array(total).keys()];
      const zip=new JSZip();
      let singleBlob=null;
      for(const [k,i] of targets.entries()){
        const page=await pdf.getPage(i+1);
        const viewport=safeViewport(page,scale);
        const canvas=document.createElement('canvas');
        canvas.width=viewport.width; canvas.height=viewport.height;
        await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
        const blob=await new Promise(res=>canvas.toBlob(res,mime,fmt==='png'?undefined:q));
        if(targets.length===1) singleBlob=blob;
        else zip.file(`page_${i+1}.${ext}`,blob);
        setProgress(panel,(k+1)/targets.length*100);
      }
      if(singleBlob) offerDownload(panel, singleBlob,`page_${targets[0]+1}.${ext}`);
      else { const b=await zip.generateAsync({type:'blob'}); offerDownload(panel, b,'pdf_pages.zip'); }
      setStatus(panel,'Converted!','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
  const fmtSel=panel.querySelector('#jpgFmt'), qField=panel.querySelector('#jpgQ').closest('.field');
  function syncFmt(){
    const png=fmtSel.value==='png';
    qField.hidden=png;
    btn.innerHTML='<i class="fa-solid fa-image"></i> '+(png?'Convert to PNG':'Convert to JPG');
    renderPreview();
  }
  fmtSel.addEventListener('change',syncFmt);
  panel.addEventListener('input',e=>{ if(e.target.closest('.options')){ clearTimeout(previewTimer); previewTimer=setTimeout(renderPreview,300); } });
  panel.addEventListener('change',e=>{ if(e.target.closest('.options')) renderPreview(); });
  syncFmt();
};

/* Decode an image with EXIF orientation and normalise it to PNG/JPEG bytes for pdf-lib. */
async function normalizedImage(file){
  const type=(file.type||'').toLowerCase(), name=(file.name||'').toLowerCase();
  let bmp;
  try{ bmp=await createImageBitmap(file,{imageOrientation:'from-image'}); }
  catch(e){ bmp=await createImageBitmap(file); }
  const c=document.createElement('canvas'); c.width=bmp.width; c.height=bmp.height;
  c.getContext('2d').drawImage(bmp,0,0);
  const isPng=type==='image/png'||name.endsWith('.png');
  const blob=await new Promise(res=>c.toBlob(res,isPng?'image/png':'image/jpeg',0.92));
  return {bytes:new Uint8Array(await blob.arrayBuffer()),kind:isPng?'png':'jpg',width:c.width,height:c.height,bitmap:bmp};
}
function safeViewport(page,scale){
  let v=page.getViewport({scale});
  if(v.width*v.height>16e6){ const f=Math.sqrt(16e6/(v.width*v.height)); v=page.getViewport({scale:scale*f}); }
  return v;
}
/* ---------- JPG TO PDF / SCAN ---------- */
function initImagesToPdf(panel){
  let files=[];
  const list=document.createElement('div'); list.className='file-list';
  const summary=document.createElement('div'); summary.className='file-hint'; summary.hidden=true;
  createDropzone(panel,{accept:'image/*',multiple:true,onFiles:f=>{files=files.concat(f);rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  panel.insertBefore(summary,panel.querySelector('.status'));
  function rerender(){
    renderFileList(list,files,rerender);
    const bytes=files.reduce((n,f)=>n+(f.size||0),0);
    summary.hidden=!files.length;
    summary.textContent=files.length+' image(s) · '+formatBytes(bytes)+' · '+files.length+' PDF page(s) in this order';
  }
  rerender();
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML=`
    <div class="field"><label>Page size</label>
      <select id="imgSize"><option value="auto">Original image size</option><option value="a4">A4 (210×297mm)</option><option value="letter">Letter (8.5×11in)</option><option value="legal">Legal (8.5×14in)</option></select></div>
    <div class="field"><label>Orientation</label>
      <select id="imgOri"><option value="auto">Auto (from image)</option><option value="portrait">Portrait</option><option value="landscape">Landscape</option></select></div>
    <div class="field"><label>Fit</label>
      <select id="imgFit"><option value="contain">Fit (keep aspect)</option><option value="cover">Fill (crop)</option><option value="stretch">Stretch</option></select></div>
    <div class="field"><label>Margin</label>
      <select id="imgMargin"><option value="0">None</option><option value="10">Small (10mm)</option><option value="20">Medium (20mm)</option><option value="40">Large (40mm)</option></select></div>`;
  panel.insertBefore(opts,panel.querySelector('.status'));
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-file-pdf"></i> Convert to PDF';
  btn.addEventListener('click', async()=>{
    if(!files.length){setStatus(panel,'Select images first.','error');return;}
    const ctl=taskController(panel,btn); ctl.start();
    try{
      const {PDFDocument}=PDFLib;
      const doc=await PDFDocument.create();
      const size=panel.querySelector('#imgSize').value;
      const ori=panel.querySelector('#imgOri').value;
      const fit=panel.querySelector('#imgFit').value;
      const marginMm=parseInt(panel.querySelector('#imgMargin').value)||0;
      const mm=72/25.4;
      const pageSize={a4:[595.28,841.89],letter:[612,792],legal:[612,1008]};
      for(let i=0;i<files.length;i++){
        ctl.check();
        const im=await normalizedImage(files[i]);
        let pageW=im.width, pageH=im.height, bytes=im.bytes, kind=im.kind;
        if(size!=='auto'){
          let [pw0,ph0]=pageSize[size];
          if(ori==='landscape'||(ori==='auto'&&im.width>im.height)) [pw0,ph0]=[ph0,pw0];
          const m=marginMm*mm, aw=pw0-2*m, ah=ph0-2*m;
          const r=im.width/im.height, ar=aw/ah;
          let dw,dh;
          if(fit==='contain'){ dw=r>ar?aw:ah*r; dh=r>ar?aw/r:ah; }
          else if(fit==='cover'){ dw=r>ar?ah*r:aw; dh=r>ar?ah:aw/r; }
          else { dw=aw; dh=ah; }
          const c=document.createElement('canvas'); c.width=Math.round(pw0); c.height=Math.round(ph0);
          const ctx=c.getContext('2d'); ctx.fillStyle='#fff'; ctx.fillRect(0,0,c.width,c.height);
          ctx.drawImage(im.bitmap,m+(aw-dw)/2,m+(ah-dh)/2,dw,dh);
          const blob=await new Promise(res=>c.toBlob(res,'image/jpeg',0.92));
          bytes=new Uint8Array(await blob.arrayBuffer()); kind='jpg';
          pageW=pw0; pageH=ph0;
        }
        const embedded=kind==='png'?await doc.embedPng(bytes):await doc.embedJpg(bytes);
        const page=doc.addPage([pageW,pageH]);
        page.drawImage(embedded,{x:0,y:0,width:pageW,height:pageH});
        setProgress(panel,(i+1)/files.length*100);
      }
      const out=await doc.save();
      offerDownload(panel,new Blob([out],{type:'application/pdf'}),'images.pdf');
      setStatus(panel,'Converted '+files.length+' image(s)!','success');
    }catch(e){friendlyError(panel,e);}
    finally{ctl.done();}
  });
  const clearBtn=document.createElement('button'); clearBtn.className='btn btn-ghost'; clearBtn.type='button';
  clearBtn.innerHTML='<i class="fa-solid fa-trash-can"></i> Clear all';
  clearBtn.addEventListener('click',()=>{ files=[]; rerender(); clearDownload(panel); setStatus(panel,'Images cleared.','info'); });
  actions.appendChild(btn); actions.appendChild(clearBtn);
  panel.insertBefore(actions,panel.querySelector('.status'));
}
INITERS['jpg-to-pdf']=initImagesToPdf;
INITERS['scan-to-pdf']=initImagesToPdf;


/* ---------- PDF TO WORD ---------- */
INITERS['pdf-to-word'] = function(panel){
  let files=[];
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{
    files=[f[0]]; cachedPages=[]; fullText=''; extractJob=null; extractToken++; rerender(); extract();
  }});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();

  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML=`
    <div class="field"><label>Output format</label>
      <select id="wFmt"><option value="docx">DOCX (Word)</option><option value="images">DOCX — pages as images (scans; text not editable)</option><option value="txt">Plain text (TXT)</option><option value="md">Markdown (MD)</option></select></div>
    <div class="field"><label>Layout</label>
      <select id="wLay"><option value="smart" selected>Smart (headings + tables)</option><option value="preserve">Preserve layout (line by line)</option><option value="flow">Flow (paragraphs)</option></select></div>
    <div class="field"><label for="wPages">Pages (blank = all)</label><input id="wPages" placeholder="1,3,5-7" /></div>
    <div class="field"><label for="wPn">Include page numbers</label><select id="wPn"><option value="no">No</option><option value="yes">Yes</option></select></div>
    <div class="field"><label for="wFont">Font</label><select id="wFont"><option value="default">Default</option><option value="serif">Serif</option><option value="mono">Monospace</option></select></div>
    <div class="field"><label for="wHead">Heading size threshold (pt)</label><input id="wHead" type="number" value="16" min="10" max="60" /></div>`;
  panel.insertBefore(opts,panel.querySelector('.status'));

  const preview=document.createElement('div'); preview.className='translate-preview'; preview.hidden=true;
  preview.innerHTML='<div class="field"><label>Preview (first page)</label><textarea id="wPreview" rows="8" readonly></textarea></div>';
  panel.insertBefore(preview,panel.querySelector('.status'));
  panel.querySelector('#wPages').addEventListener('change',()=>{ cachedPages=[]; fullText=''; extractJob=null; extractToken++; if(files.length) extract(); });

  let cachedPages=[]; // [{lines:[{text,size,bold,italic,xs,parts,col,y}]}]
  let fullText='';
  let extractJob=null;
  let extractToken=0;  // invalidates an in-flight extraction when the file/pages change
  let groupSeq=0;      // table detection never spans columns or full-width rows

  function extract(){
    if(!files.length) return Promise.resolve();
    if(extractJob) return extractJob;
    const token=++extractToken;
    extractJob=(async()=>{
    let pdf=null;
    try{
      setStatus(panel,'Reading PDF…','info');
      const bytes=new Uint8Array(await files[0].arrayBuffer());
      pdf=await pdfjsLib.getDocument({data:bytes,useWorkerFetch:false,isEvalSupported:false}).promise;
      if(token!==extractToken) return;
      const pages=[];
      let txt='';
      const pageInput=panel.querySelector('#wPages').value.trim();
      const total=pdf.numPages;
      const targets=parseRanges(pageInput,total).flat().map(n=>n-1);
      for(const i of targets){
        if(i<0||i>=total) continue;
        const page=await pdf.getPage(i+1);
        const tc=await page.getTextContent();
        groupSeq=0;
        const lines=extractLines(tc.items);
        pages.push({page:i+1,lines});
        txt+=lines.map(l=>l.text).join('\n')+'\n\n';
        if(token!==extractToken) return;
      }
      if(token!==extractToken) return;
      cachedPages=pages;
      fullText=txt.trim();
      const hasText=pages.some(pg=>pg.lines.some(l=>l.text.trim()));
      preview.hidden=!hasText;
      preview.querySelector('#wPreview').value=linesToText(pages[0]||{lines:[]});
      if(!hasText){
        setStatus(panel,'No readable text found — this PDF looks scanned. Use OCR PDF, or choose “pages as images” below.','error');
        showErrorHint(panel,'ocr','Open OCR PDF');
      }else{
        setStatus(panel,'Extracted '+pages.length+' page(s). Choose options and convert.','success');
      }
    }catch(e){ if(token===extractToken) friendlyError(panel,e); }
    finally{
      if(pdf){ try{ await pdf.destroy(); }catch(e){} }
      if(token===extractToken) extractJob=null;
    }
    })();
    return extractJob;
  }
  function nextGroup(){ return ++groupSeq; }

  function extractLines(items){
    const its=[];
    for(const it of items){
      if(!it.str || !it.str.trim()) continue;
      const tr=it.transform||[1,0,0,1,0,0];
      const size=Math.max(6,Math.hypot(tr[2],tr[3])||it.height||10);
      /* Word cannot search for presentation ligatures or zero-width marks. */
      const str=it.str.replace(/\uFB00/g,'ff').replace(/\uFB01/g,'fi').replace(/\uFB02/g,'fl')
        .replace(/\uFB03/g,'ffi').replace(/\uFB04/g,'ffl').replace(/[\u00AD\u200B-\u200D\uFEFF]/g,'');
      if(!str.trim()) continue;
      its.push({x:tr[4],y:tr[5],size:size,w:Math.max(0,it.width||str.length*size*0.5),text:str,
        bold:/bold/i.test(it.fontName||''),italic:/italic|oblique/i.test(it.fontName||'')});
    }
    if(!its.length) return [];
    /* Group into visual rows. Two columns often share a y, so rows are split
       again by the gutter detector below before reading order is decided. */
    const rows=[];
    for(const it of its.slice().sort((a,b)=>b.y-a.y||a.x-b.x)){
      let row=rows.find(r=>Math.abs(r.y-it.y)<=Math.max(r.size,it.size)*0.55);
      if(!row){ row={y:it.y,size:it.size,items:[]}; rows.push(row); }
      row.items.push(it);
      if(it.size>row.size) row.size=it.size;
    }
    rows.sort((a,b)=>b.y-a.y);
    return layoutRows(rows,0);
  }

  /* Walk a column/page: if a mostly-empty vertical band separates two blocks
     of text, recurse into each side so the result reads column by column. */
  function layoutRows(rows,depth){
    const g=depth>2?null:detectGutter(rows,depth);
    if(!g) return rowsToLines(rows,true);
    const split=g.split, W=g.W;
    const cls=rows.map(row=>{
      const L=[],R=[];
      for(const it of row.items){
        if(it.x+it.w/2<split) L.push(it); else R.push(it);
      }
      let minX=Infinity,maxX=-Infinity;
      for(const it of row.items){ if(it.x<minX) minX=it.x; if(it.x+it.w>maxX) maxX=it.x+it.w; }
      if(!L.length||!R.length){
        /* A line that crosses the gutter is a page-level title/header, not a
           column line — keep it in place instead of pushing it into one side. */
        const straddles=minX<split-2&&maxX>split+2;
        return {row:row,L:L,R:R,kind:(!straddles&&maxX-minX<=W*0.52)?'col':'full'};
      }
      let maxRight=-Infinity,minLeft=Infinity;
      for(const it of L) if(it.x+it.w>maxRight) maxRight=it.x+it.w;
      for(const it of R) if(it.x<minLeft) minLeft=it.x;
      return {row:row,L:L,R:R,kind:(minLeft-maxRight>Math.max(4,row.size*0.8))?'mixed':'full'};
    });
    /* Rows that really belong to a column define the body. Anything above or
       below that range is a title/footer even if it sits on one side. */
    const ys=cls.filter(c=>c.kind!=='full').map(c=>c.row.y);
    const bodyTop=ys.length?Math.max.apply(null,ys):Infinity;
    const bodyBottom=ys.length?Math.min.apply(null,ys):-Infinity;
    const full=[],left=[],right=[];
    for(const c of cls){
      if(c.kind==='mixed'){
        left.push({y:c.row.y,size:c.row.size,items:c.L});
        right.push({y:c.row.y,size:c.row.size,items:c.R});
      }else if(c.kind==='full'||c.row.y>bodyTop||c.row.y<bodyBottom){
        full.push(c.row);
      }else{
        (c.L.length?left:right).push({y:c.row.y,size:c.row.size,items:c.L.length?c.L:c.R});
      }
    }
    const leftLines=left.length?layoutRows(left,depth+1):[];
    const rightLines=right.length?layoutRows(right,depth+1):[];
    const fullLines=rowsToLines(full,false);
    return mergeBands(leftLines,rightLines,fullLines);
  }

  /* x position of a vertical gutter that is empty for most body rows. */
  function detectGutter(rows,depth){
    if(rows.length<5) return null;
    const all=[]; rows.forEach(r=>r.items.forEach(it=>all.push(it)));
    if(all.length<8) return null;
    let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
    for(const it of all){
      if(it.x<minX) minX=it.x;
      if(it.x+it.w>maxX) maxX=it.x+it.w;
      if(it.y<minY) minY=it.y;
      if(it.y>maxY) maxY=it.y;
    }
    const W=maxX-minX, H=maxY-minY;
    if(W<Math.max(150,240-depth*40)||H<80) return null;
    const BIN=2, n=Math.max(1,Math.ceil(W/BIN));
    const cover=new Array(n).fill(0);
    for(const r of rows){
      const seen=new Uint8Array(n);
      for(const it of r.items){
        const a=Math.max(0,Math.floor((it.x-minX)/BIN));
        const b=Math.min(n-1,Math.ceil((it.x+it.w-minX)/BIN));
        for(let k=a;k<=b;k++) seen[k]=1;
      }
      for(let k=0;k<n;k++) if(seen[k]) cover[k]++;
    }
    /* A few full-width titles/headings are tolerated; a real gutter stays empty
       for at least ~65% of the rows on the page. */
    const need=Math.max(1,Math.floor(rows.length*0.65));
    const lo=Math.floor(n*0.18), hi=Math.ceil(n*0.82);
    let best=null, runStart=-1;
    for(let k=lo;k<=hi;k++){
      const empty=cover[k]<need;
      if(empty&&runStart<0) runStart=k;
      if((!empty||k===hi)&&runStart>=0){
        const end=empty?k:k-1;
        if(!best||end-runStart+1>best.len) best={a:runStart,b:end,len:end-runStart+1};
        runStart=-1;
      }
    }
    /* A real gutter is interior: whitespace at the right edge of short lines
       must not be mistaken for a second column. */
    if(!best||best.a<=lo||best.b>=hi-1) return null;
    if(best.len*BIN<Math.max(14,W*0.045)) return null;
    if(cover[best.a-1]<1||cover[best.b+1]<1) return null;
    const split=minX+((best.a+best.b+1)/2)*BIN;
    let left=0,right=0;
    for(const it of all){ if(it.x+it.w/2<split) left++; else right++; }
    if(left<all.length*0.15||right<all.length*0.15) return null;
    /* Distinguish a two-column layout from a table: real text columns wrap
       close to the column edge, while table cells are short. */
    const lw=[],rw=[];
    for(const r of rows){
      let lm=0,rm=0;
      for(const it of r.items){
        if(it.x+it.w/2<split) lm=Math.max(lm,it.x+it.w-minX);
        else rm=Math.max(rm,it.x+it.w-split);
      }
      if(lm>0) lw.push(lm);
      if(rm>0) rw.push(rm);
    }
    const median=a=>{ if(!a.length) return 0; a=a.slice().sort((x,y)=>x-y); return a[Math.floor(a.length/2)]; };
    if(median(lw)<(split-minX)*0.55||median(rw)<(maxX-split)*0.55) return null;
    return {split:split,W:W};
  }

  function rowsToLines(rows,oneGroup){
    const g=oneGroup?nextGroup():0;
    const lines=[];
    for(const row of rows){
      const items=row.items.slice().sort((a,b)=>a.x-b.x);
      if(!items.length) continue;
      let text='',cell='',prev=null;
      const parts=[];
      for(const it of items){
        const gap=prev?it.x-(prev.x+prev.w):0;
        /* pdf.js often splits a single word into several runs; only add a space
           when the physical gap is wide enough to be a real word space. */
        const space=prev&&gap>Math.max(0.6,Math.min(prev.size,it.size)*0.14)&&!/\s$/.test(text)&&!/^\s/.test(it.text);
        if(space) text+=' ';
        text+=it.text;
        if(prev&&gap>Math.max(12,Math.min(prev.size,it.size)*1.7)){
          if(cell.trim()) parts.push(cell.trim());
          cell=it.text;
        }else{
          cell+=(space?' ':'')+it.text;
        }
        prev=it;
      }
      if(cell.trim()) parts.push(cell.trim());
      text=text.replace(/\s+/g,' ').trim();
      if(!text) continue;
      const sizes=items.map(i=>i.size);
      const avg=sizes.reduce((a,b)=>a+b,0)/sizes.length;
      let minX=Infinity,maxX=-Infinity;
      for(const it of items){ if(it.x<minX) minX=it.x; if(it.x+it.w>maxX) maxX=it.x+it.w; }
      lines.push({text:text,size:Math.round(avg),bold:items.some(i=>i.bold),
        italic:items.some(i=>i.italic),xs:items.map(i=>Math.round(i.x)),
        parts:parts,col:oneGroup?g:nextGroup(),y:row.y,w:Math.max(0,maxX-minX)});
    }
    return lines;
  }

  /* Read left column, then right column, but keep full-width rows (titles,
     section headings) at their correct vertical position. */
  function mergeBands(leftLines,rightLines,fullLines){
    const out=[];
    const full=fullLines.slice().sort((a,b)=>b.y-a.y);
    let hi=Infinity;
    for(const f of full){
      out.push.apply(out,bandLines(leftLines,rightLines,hi,f.y));
      out.push(f);
      hi=f.y;
    }
    out.push.apply(out,bandLines(leftLines,rightLines,hi,-Infinity));
    return out;
  }
  function bandLines(L,R,hi,lo){
    return L.filter(x=>x.y<hi&&x.y>lo).concat(R.filter(x=>x.y<hi&&x.y>lo));
  }

  function detectTables(lines){
    const blocks=[]; let cur=[];
    const flush=()=>{
      if(cur.length>=2){
        const counts=cur.map(l=>l.parts.length);
        if(Math.min.apply(null,counts)>=2&&Math.max.apply(null,counts)-Math.min.apply(null,counts)<=1)
          blocks.push({start:cur[0].i,end:cur[cur.length-1].i,rows:cur.map(l=>l.parts)});
      }
      cur=[];
    };
    lines.forEach((l,i)=>{
      const ok=l.parts&&l.parts.length>=2;
      if(ok&&cur.length){
        const prev=cur[cur.length-1];
        if(l.col!==prev.col||Math.abs(prev.y-l.y)>Math.max(prev.size,l.size)*2.6) flush();
      }
      if(ok) cur.push({...l,i});
      else flush();
    });
    flush();
    return blocks;
  }

  function smartBlocks(lines,threshold){
    const tables=detectTables(lines);
    const out=[]; let i=0;
    while(i<lines.length){
      const t=tables.find(b=>b.start===i);
      if(t){ out.push({type:'table',rows:t.rows,col:lines[i].col}); i=t.end+1; continue; }
      const l=lines[i];
      out.push({type:l.size>=threshold?'heading':'para',text:l.text,bold:l.bold,
        italic:l.italic,col:l.col,size:l.size,y:l.y,w:l.w});
      i++;
    }
    return mergeParagraphs(out);
  }

  /* Words that keep their hyphen when a line breaks after it ("well-" +
     "known"), so compound terms are not glued into one word. */
  const COMPOUND_HEAD=/^(well|ill|self|non|pre|post|multi|co|re|anti|semi|mid|over|under|cross|full|half|part|real|user|data|case|end|day|week|year|up|down|on|off|one|two|three|four|five|long|short|high|low|large|small|big|old|new|top|bottom|left|right|front|back|first|second|third|state|country|world|hand|head|home|life|time|work|team|side|open|fine|free|fast|slow|hard|soft|web|cloud|machine|human|cost|risk|law|market|price|quality|service|product|customer|business)$/i;
  /* Wrapped lines of one paragraph should stay in a single Word paragraph. */
  function mergeParagraphs(blocks){
    const out=[];
    for(const b of blocks){
      const p=out[out.length-1];
      if(b.type==='para'&&p&&p.type==='para'&&p.col===b.col&&shouldJoin(p,b)){
        if(/[-\u2010\u2011]$/.test(p.text)){
          /* Soft hyphenation ("docu-" + "ment") joins without a hyphen; a real
             compound hyphen ("well-" + "known") is kept, still without a space. */
          const before=p.text.slice(-2,-1), after=b.text.charAt(0);
          const lower=/[a-z\u00e0-\u00f6\u00f8-\u00ff]/;
          const head=p.text.slice(0,-1).split(/\s+/).pop();
          p.text=(lower.test(before)&&lower.test(after)&&!COMPOUND_HEAD.test(head))
            ? p.text.slice(0,-1)+b.text : p.text+b.text;
        }
        else p.text=p.text+' '+b.text;
        if(b.bold) p.bold=true;
        if(b.italic) p.italic=true;
        p.y=b.y;
        p.w=b.w;
        p.size=Math.max(p.size||0,b.size||0);
      }else out.push(Object.assign({},b));
    }
    return out;
  }
  function shouldJoin(a,b){
    if(!a.text||!b.text) return false;
    if(a.size&&b.size&&Math.abs(a.size-b.size)>2) return false;
    if(a.y!=null&&b.y!=null&&Math.abs(a.y-b.y)>Math.max(a.size||12,b.size||12)*2) return false;
    /* A short line (heading, list lead-in) is not a wrapped paragraph line. */
    if(a.w&&b.w&&a.w<b.w*0.6) return false;
    if(/[.!?:;]$/.test(a.text)) return false;
    if(/^(\d+[.)]|[-•*])\s/.test(b.text)) return false;
    return true;
  }

  function linesToText(p){ return (p.lines||[]).map(l=>l.text).join('\n'); }

  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-file-word"></i> Convert to Word';
  btn.addEventListener('click', async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    if(!cachedPages.length) await extract();
    if(!cachedPages.length){setStatus(panel,'No pages found — check the page range.','error');return;}
    try{
      showProgress(panel,true);
      const fmt=panel.querySelector('#wFmt').value;
      const layout=panel.querySelector('#wLay').value;
      const pn=panel.querySelector('#wPn').value==='yes';
      const fontSel=panel.querySelector('#wFont').value;
      const threshold=parseInt(panel.querySelector('#wHead').value)||16;
      if(fmt==='docx'||fmt==='images') await ensureLib('docx');
      if((fmt==='docx'||fmt==='images')&&!window.docx)
        throw new Error('The Word library could not load. Check your connection and try again.');
      const noText='No readable text found — use OCR PDF, or choose “pages as images”.';
      const readable=()=>cachedPages.some(pg=>pg.lines.some(l=>l.text.trim()));
      if(fmt!=='images'&&!readable()) throw new Error(noText);
      if(fmt==='txt'){
        offerDownload(panel,new Blob([fullText],{type:'text/plain'}),'converted.txt');
      } else if(fmt==='md'){
        const md=cachedPages.map(pg=>{
          let s='## Page '+pg.page+'\n\n';
          if(layout==='preserve') s+=pg.lines.map(l=>l.text).join('\n\n');
          else if(layout==='flow') s+=pg.lines.map(l=>l.text).join(' ');
          else s+=smartBlocks(pg.lines,threshold).map(b=>{
            if(b.type==='heading') return '### '+b.text;
            if(b.type==='table') return '| '+b.rows.map(r=>r.map(c=>String(c).replace(/\|/g,'\\|')).join(' | ')).join(' |\n| ')+' |';
            return b.text;
          }).join('\n\n');
          return s;
        }).join('\n\n---\n\n');
        offerDownload(panel,new Blob([md],{type:'text/markdown'}),'converted.md');
      } else if(fmt==='images'){
        const {Document,Packer,Paragraph,TextRun,PageBreak,ImageRun}=window.docx;
        if(!ImageRun) throw new Error('This Word library build cannot embed images. Use OCR PDF instead.');
        if(cachedPages.length>100) throw new Error('Pages-as-images mode is limited to 100 pages. Convert a smaller page range first.');
        const pdf=await pdfjsLib.getDocument({data:new Uint8Array(await files[0].arrayBuffer()),useWorkerFetch:false,isEvalSupported:false}).promise;
        const children=[];
        for(const [pi,pg] of cachedPages.entries()){
          const page=await pdf.getPage(pg.page);
          const vp=page.getViewport({scale:2});
          const cv=document.createElement('canvas');
          cv.width=Math.max(1,Math.round(vp.width)); cv.height=Math.max(1,Math.round(vp.height));
          await page.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;
          /* Scanned pages are photos, so JPEG keeps the file small; pages with
             real text stay PNG so the glyph edges do not blur. */
          const type=pg.lines.some(l=>l.text.trim())?'image/png':'image/jpeg';
          const blob=await new Promise(res=>cv.toBlob(res,type,0.86));
          if(!blob) throw new Error('Could not render page '+pg.page+'.');
          const data=new Uint8Array(await blob.arrayBuffer());
          /* 600 px ≈ 6.25 in, so the image fits inside Word's default 6.5 in
             text column on Letter and inside A4's 6.27 in column. */
          const fit=Math.min(1,600/cv.width);
          children.push(new Paragraph({children:[new ImageRun({data,transformation:{width:Math.max(1,Math.round(cv.width*fit)),height:Math.max(1,Math.round(cv.height*fit))}})]}));
          if(pn) children.push(new Paragraph({children:[new TextRun('— Page '+pg.page+' —')]}));
          if(pi<cachedPages.length-1) children.push(new Paragraph({children:[new PageBreak()]}));
          setProgress(panel,15+80*(pi+1)/cachedPages.length);
        }
        try{ await pdf.destroy(); }catch(e){}
        const blob=await Packer.toBlob(new Document({sections:[{children}]}));
        offerDownload(panel,blob,'converted.docx');
      } else {
        const {Document,Packer,Paragraph,TextRun,PageBreak,Table,TableRow,TableCell}=window.docx;
        const fontMap={default:undefined,serif:'Times New Roman',mono:'Courier New'};
        const fn=fontMap[fontSel];
        const run=(text,opts={})=>new TextRun(Object.assign({text:text||' ',font:fn},opts));
        const children=[];
        for(const [pi,pg] of cachedPages.entries()){
          if(pn) children.push(new Paragraph({children:[run('— Page '+pg.page+' —',{italics:true,size:20,color:'808080'})]}));
          if(layout==='preserve'){
            for(const l of pg.lines) children.push(new Paragraph({children:[run(l.text,{bold:l.bold,italics:l.italic,size:Math.max(16,l.size*2)})]}));
          } else if(layout==='flow'){
            for(const b of smartBlocks(pg.lines,threshold)){
              if(b.type==='table'){ for(const r of b.rows) children.push(new Paragraph({children:[run(r.join(' '))]})); }
              else children.push(new Paragraph({children:[run(b.text)]}));
            }
          } else {
            for(const b of smartBlocks(pg.lines,threshold)){
              if(b.type==='heading') children.push(new Paragraph({heading:'Heading1',children:[run(b.text,{bold:true,size:Math.min(44,threshold*2+6)})]}));
              else if(b.type==='table' && Table && TableRow && TableCell){
                children.push(new Table({rows:b.rows.map(r=>new TableRow({children:r.map(c=>new TableCell({children:[new Paragraph({children:[run(c)]})]}))}))}));
              } else children.push(new Paragraph({children:[run(b.text)]}));
            }
          }
          if(pi<cachedPages.length-1) children.push(new Paragraph({children:[new PageBreak()]}));
          setProgress(panel,15+80*(pi+1)/cachedPages.length);
        }
        const doc=new Document({sections:[{children}]});
        const blob=await Packer.toBlob(doc);
        offerDownload(panel,blob,'converted.docx');
      }
      setProgress(panel,100);
      setStatus(panel,fmt==='images'?'Converted pages as images — text is not editable.':'Converted '+cachedPages.length+' page(s)!','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- PDF TO EXCEL ---------- */
INITERS['pdf-to-excel'] = function(panel){
  let files=[];
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML='<div class="field"><label for="xlMode">Extraction mode</label><select id="xlMode"><option value="table">Detect tables (columns)</option><option value="rows">One text item per row</option><option value="lines">One line per row</option></select></div>'
    +'<div class="field"><label for="xlSheets">Sheets</label><select id="xlSheets"><option value="one">Single sheet</option><option value="page">One sheet per page</option></select></div>'
    +'<div class="field"><label for="xlPages">Pages</label><input id="xlPages" placeholder="All (e.g. 1-3,5)" /></div>'
    +'<div class="field"><label for="xlMark">Page markers</label><select id="xlMark"><option value="yes">Yes</option><option value="no" selected>No</option></select></div>';
  panel.insertBefore(opts,panel.querySelector('.status'));
  const prev=document.createElement('div'); prev.className='translate-preview'; prev.hidden=true;
  prev.innerHTML='<label style="font-size:13px;font-weight:700">Data preview</label><textarea id="xlPreview" rows="6" readonly></textarea>';
  panel.insertBefore(prev,panel.querySelector('.status'));
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-file-excel"></i> Convert to Excel';
  btn.addEventListener('click', async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    try{
      showProgress(panel,true); setProgress(panel,10);
      const bytes=new Uint8Array(await files[0].arrayBuffer());
      const pdf=await pdfjsLib.getDocument({data:bytes,useWorkerFetch:false,isEvalSupported:false}).promise;
      await ensureLib('XLSX');
      const mode=panel.querySelector('#xlMode').value;
      const perPage=panel.querySelector('#xlSheets').value==='page';
      const marks=panel.querySelector('#xlMark').value==='yes';
      const pages=parseRanges(panel.querySelector('#xlPages').value.trim(),pdf.numPages).flat();
      const wb=XLSX.utils.book_new();
      let preview='';
      const allRows=[];
      for(const [pi,pno] of pages.entries()){
        const tc=await (await pdf.getPage(pno)).getTextContent();
        const rows=[];
        if(mode==='rows'){
          tc.items.forEach(it=>{ if(it.str.trim()) rows.push([it.str.trim()]); });
        }else{
          const items=tc.items.filter(it=>it.str&&it.str.trim()).map(it=>({s:it.str.trim(),x:it.transform[4],y:it.transform[5],w:it.width||it.str.length*(it.height||10)*0.5}));
          const lines=[];
          items.forEach(it=>{
            let line=lines.find(l=>Math.abs(l.y-it.y)<3.2);
            if(!line){line={y:it.y,items:[]};lines.push(line);}
            line.items.push(it);
          });
          lines.sort((a,b)=>b.y-a.y);
          // Cluster x positions across lines to discover real table columns.
          const starts=[];
          lines.forEach(l=>{ if(l.items.length>1) l.items.slice(1).forEach(it=>starts.push(it.x)); });
          starts.sort((a,b)=>a-b);
          const cols=[];
          starts.forEach(x=>{ if(!cols.length||x-cols[cols.length-1]>8) cols.push(x); });
          lines.forEach(line=>{
            line.items.sort((a,b)=>a.x-b.x);
            if(mode==='lines') rows.push([line.items.map(i=>i.s).join(' ')]);
            else if(cols.length){
              const cells=cols.map(()=>'');
              line.items.forEach(it=>{
                let ci=0;
                for(let k=0;k<cols.length;k++) if(it.x>=cols[k]-4) ci=k;
                cells[ci]=(cells[ci]?cells[ci]+' ':'')+it.s;
              });
              rows.push(cells);
            } else {
              const cells=[]; let prev=null;
              line.items.forEach(it=>{
                const gap=prev?(it.x-(prev.x+prev.w)):0;
                const threshold=prev?Math.max(8,(prev.w/Math.max(1,prev.s.length))*1.6):0;
                if(!prev||gap>threshold) cells.push(it.s);
                else cells[cells.length-1]=(cells[cells.length-1]||'')+' '+it.s;
                prev=it;
              });
              rows.push(cells);
            }
          });
        }
        if(marks) rows.unshift(['--- Page '+pno+' ---']);
        if(perPage){
          const ws=XLSX.utils.aoa_to_sheet(rows);
          const maxCols=Math.max(1,...rows.map(r=>r.length));
          ws['!cols']=Array.from({length:maxCols},()=>({wch:24}));
          XLSX.utils.book_append_sheet(wb,ws,'Page '+pno);
        }else{
          if(pi>0) allRows.push(['']);
          for(const r of rows) allRows.push(r);
        }
        if(pi===0) preview=rows.slice(0,12).map(r=>r.join(' | ')).join('\n');
        setProgress(panel,15+80*(pi+1)/pages.length);
      }
      if(!perPage){
        const ws=XLSX.utils.aoa_to_sheet(allRows);
        const maxCols=Math.max(1,...allRows.map(r=>r.length));
        ws['!cols']=Array.from({length:maxCols},()=>({wch:24}));
        XLSX.utils.book_append_sheet(wb,ws,'PDF');
      }
      const xlsxArray=XLSX.write(wb,{bookType:'xlsx',type:'array'});
      offerDownload(panel,new Blob([xlsxArray],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),'converted.xlsx');
      prev.hidden=false; prev.querySelector('#xlPreview').value=preview;
      setProgress(panel,100);
      setStatus(panel,'Converted '+pages.length+' page(s) to Excel.','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- PDF TO PPT ---------- */
INITERS['pdf-to-ppt'] = function(panel){
  let files=[];
  let busy=false;
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML='<div class="field"><label for="ptQ">Image quality</label><select id="ptQ"><option value="0.7">Lower (small file)</option><option value="0.85" selected>Balanced</option><option value="0.95">Higher</option></select></div>'
    +'<div class="field"><label for="ptScale">Render scale</label><select id="ptScale"><option value="1.2">1.2×</option><option value="1.6" selected>1.6×</option><option value="2">2×</option><option value="2.5">2.5×</option></select></div>'
    +'<div class="field"><label for="ptAspect">Slide aspect</label><select id="ptAspect"><option value="page" selected>Match PDF page</option><option value="16:9">16:9 widescreen</option><option value="4:3">4:3 classic</option></select></div>'
 +'<div class="field"><label for="ptMode">Slide content</label><select id="ptMode"><option value="text" selected>Editable text (approximate layout)</option><option value="image">Page images (exact appearance)</option></select></div>'
    +'<div class="field"><label for="ptPages">Pages</label><input id="ptPages" placeholder="All (e.g. 1-3,5)" /></div>';
  panel.insertBefore(opts,panel.querySelector('.status'));
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-file-powerpoint"></i> Convert to PowerPoint';
  /* Group pdf.js runs into visual lines; kerning-split runs must not become
     separate, overlapping text boxes on the slide. */
  function pptLines(items){
    const its=[];
    for(const it of items){
      if(!it.str||!it.str.trim()) continue;
      const tr=it.transform||[1,0,0,1,0,0];
      const size=Math.max(6,Math.hypot(tr[2],tr[3])||it.height||10);
      const str=it.str.replace(/\uFB00/g,'ff').replace(/\uFB01/g,'fi').replace(/\uFB02/g,'fl')
        .replace(/\uFB03/g,'ffi').replace(/\uFB04/g,'ffl').replace(/[\u00AD\u200B-\u200D\uFEFF]/g,'');
      if(!str.trim()) continue;
      its.push({x:tr[4],y:tr[5],size:size,w:Math.max(0,it.width||str.length*size*0.5),text:str,
        bold:/bold/i.test(it.fontName||''),italic:/italic|oblique/i.test(it.fontName||'')});
    }
    const rows=[];
    for(const it of its.slice().sort((a,b)=>b.y-a.y||a.x-b.x)){
      let row=rows.find(r=>Math.abs(r.y-it.y)<=Math.max(r.size,it.size)*0.55);
      if(!row){ row={y:it.y,size:it.size,items:[]}; rows.push(row); }
      row.items.push(it);
      if(it.size>row.size) row.size=it.size;
    }
    rows.sort((a,b)=>b.y-a.y);
    const lines=[];
    for(const row of rows){
      const sorted=row.items.slice().sort((a,b)=>a.x-b.x);
      /* A wide gap is a second column or a table cell, not a word space. */
      const segments=[]; let seg=[];
      for(const it of sorted){
        if(seg.length){
          const prev=seg[seg.length-1];
          if(it.x-(prev.x+prev.w)>Math.max(12,Math.min(prev.size,it.size)*1.7)){ segments.push(seg); seg=[]; }
        }
        seg.push(it);
      }
      if(seg.length) segments.push(seg);
      for(const items of segments){
        let text='',prev=null,minX=Infinity,maxX=-Infinity;
        for(const it of items){
          const gap=prev?it.x-(prev.x+prev.w):0;
          if(prev&&gap>Math.max(0.6,Math.min(prev.size,it.size)*0.14)&&!/\s$/.test(text)&&!/^\s/.test(it.text)) text+=' ';
          text+=it.text;
          if(it.x<minX) minX=it.x;
          if(it.x+it.w>maxX) maxX=it.x+it.w;
          prev=it;
        }
        text=text.replace(/\s+/g,' ').trim();
        if(!text) continue;
        lines.push({text:text,x:minX,y:row.y,w:Math.max(0,maxX-minX),size:row.size,
          bold:items.some(i=>i.bold),italic:items.some(i=>i.italic)});
      }
    }
    return lines;
  }
  function showImageHint(panel){
    let box=panel.querySelector('.ppt-mode-hint');
    if(!box){
      box=document.createElement('div'); box.className='error-hint ppt-mode-hint';
      box.innerHTML='<a href="#"><i class="fa-solid fa-wrench"></i> '+tt('Use page images')+'</a>';
      panel.insertBefore(box,panel.querySelector('.status'));
      box.querySelector('a').addEventListener('click',e=>{
        e.preventDefault(); panel.querySelector('#ptMode').value='image'; btn.click();
      });
    }
  }
  btn.addEventListener('click', async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    if(busy) return;
    busy=true; btn.disabled=true;
    let pdf=null;
    try{
      showProgress(panel,true); setProgress(panel,8);
      const bytes=new Uint8Array(await files[0].arrayBuffer());
      if(isEncryptedPdf(bytes)){ unlockRequired(panel,files[0].name); return; }
      pdf=await pdfjsLib.getDocument({data:bytes,useWorkerFetch:false,isEvalSupported:false}).promise;
      await ensureLib('PptxGenJS');
      if(!window.PptxGenJS) throw new Error('The PowerPoint library could not load. Check your connection and try again.');
      const q=parseFloat(panel.querySelector('#ptQ').value)||0.85;
      const scale=parseFloat(panel.querySelector('#ptScale').value)||1.6;
      const aspect=panel.querySelector('#ptAspect').value;
      const textMode=panel.querySelector('#ptMode').value==='text';
      const pages=parseRanges(panel.querySelector('#ptPages').value.trim(),pdf.numPages).flat();
      if(!pages.length) throw new Error('No valid pages in that range.');
      const pptx=new PptxGenJS();
      pptx.author='Online Converter';
      pptx.subject=textMode?'PDF to PowerPoint (editable text)':'PDF to PowerPoint';
      /* "Match PDF page" takes the first selected page as the slide size;
         a different-sized page is fitted and centred on that slide. */
      const first=await pdf.getPage(pages[0]);
      const fb=first.getViewport({scale:1});
      const slideW=aspect==='16:9'?13.333:aspect==='4:3'?10:fb.width/72;
      const slideH=aspect==='page'?fb.height/72:7.5;
      pptx.defineLayout({name:'OCPPT',width:slideW,height:slideH});
      pptx.layout='OCPPT';
      const fit=aspect==='page'?1:Math.min(slideW/(fb.width/72),slideH/(fb.height/72));
      const boxX=(slideW-fb.width/72*fit)/2, boxY=(slideH-fb.height/72*fit)/2;
      let empty=0;
      for(const [i,pno] of pages.entries()){
        const page=await pdf.getPage(pno);
        const base=page.getViewport({scale:1});
        const srcW=base.width/72, srcH=base.height/72;
        /* Uniform fit keeps the page proportions for every aspect option. */
        const pf=aspect==='page'?Math.min(slideW/srcW,slideH/srcH):fit;
        const x0=aspect==='page'?(slideW-srcW*pf)/2:boxX;
        const y0=aspect==='page'?(slideH-srcH*pf)/2:boxY;
        const slide=pptx.addSlide();
        if(textMode){
          const lines=pptLines((await page.getTextContent()).items);
          if(!lines.length) empty++;
          for(const l of lines){
            let x=x0+l.x*pf/72;
            let y=y0+(base.height-l.y-l.size*1.15)*pf/72;
            let w=(l.w+l.size*0.35)*pf/72, h=l.size*1.55*pf/72;
            if(x>=slideW-0.05||y>=slideH-0.05) continue;
            w=Math.min(w,slideW-x); h=Math.min(h,slideH-y);
            if(w<=0.05||h<=0.05) continue;
            slide.addText(l.text,{x:x,y:y,w:w,h:h,fontSize:Math.max(5,l.size*pf),
              fontFace:'Arial',bold:l.bold,italic:l.italic,margin:0,valign:'mid'});
          }
        }else{
          const viewport=safeViewport(page,scale);
          const canvas=document.createElement('canvas');
          canvas.width=Math.max(1,Math.round(viewport.width));
          canvas.height=Math.max(1,Math.round(viewport.height));
          await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
          const img=canvas.toDataURL('image/jpeg',q);
          slide.addImage({data:img,x:x0,y:y0,w:srcW*pf,h:srcH*pf});
        }
        setProgress(panel,10+85*(i+1)/pages.length);
      }
      if(textMode&&empty===pages.length){
        setStatus(panel,'No readable text found — this PDF looks scanned. Choose “page images” and convert again, or use OCR PDF first.','error');
        showImageHint(panel); return;
      }
      const pptxBuf=await pptx.write({outputType:'arraybuffer'});
      offerDownload(panel,new Blob([pptxBuf],{type:'application/vnd.openxmlformats-officedocument.presentationml.presentation'}),'converted.pptx');
      setProgress(panel,100);
      const note=textMode&&empty?' ('+empty+' page(s) had no text)':'';
      setStatus(panel,(textMode?'Converted '+pages.length+' page(s) to editable slides.':'Converted '+pages.length+' page(s) to PowerPoint.')+note,'success');
    }catch(e){friendlyError(panel,e);}
    finally{
      if(pdf){ try{ await pdf.destroy(); }catch(e){} }
      busy=false; btn.disabled=false; showProgress(panel,false);
    }
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- PREPARE PDF FOR ARCHIVING ---------- */
INITERS['pdf-to-pdfa'] = function(panel){
  let files=[];
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();
  const note=document.createElement('div'); note.className='tool-note tool-note--warn';
  note.innerHTML='<i class="fa-solid fa-circle-info"></i> This tool prepares a PDF for archiving. It does <strong>not</strong> produce a certified PDF/A file.';
  panel.insertBefore(note,panel.querySelector('.status'));
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML='<div class="field"><label for="paMode">Method</label><select id="paMode"><option value="preserve">Preserve vector text (recommended)</option><option value="raster">Flatten to images (maximum compatibility)</option></select></div>'
    +'<div class="field"><label for="paScale">Render scale (flatten mode)</label><select id="paScale"><option value="1.5" selected>1.5×</option><option value="2">2×</option></select></div>';
  panel.insertBefore(opts,panel.querySelector('.status'));
  const checks=document.createElement('div'); checks.className='compare-summary'; checks.hidden=true;
  panel.insertBefore(checks,panel.querySelector('.status'));
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-file-shield"></i> Prepare for archiving';
  btn.addEventListener('click', async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    try{
      showProgress(panel,true); setProgress(panel,10);
      const {PDFDocument}=PDFLib;
      const orig=new Uint8Array(await files[0].arrayBuffer());
      if(isEncryptedPdf(orig)){ unlockRequired(panel); return; }
      const mode=panel.querySelector('#paMode').value;
      const found=[];
      let doc;
      if(mode==='raster'){
        const pdf=await pdfjsLib.getDocument({data:orig,useWorkerFetch:false,isEvalSupported:false}).promise;
        doc=await PDFDocument.create();
        const scale=parseFloat(panel.querySelector('#paScale').value)||1.5;
        const cv=document.createElement('canvas');
        for(let n=1;n<=pdf.numPages;n++){
          const page=await pdf.getPage(n);
          const base=page.getViewport({scale:1});
          const vp=safeViewport(page,scale);
          cv.width=vp.width; cv.height=vp.height;
          await page.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;
          const blob=await new Promise(res=>cv.toBlob(res,'image/jpeg',0.9));
          const img=await doc.embedJpg(new Uint8Array(await blob.arrayBuffer()));
          const p=doc.addPage([base.width,base.height]);
          p.drawImage(img,{x:0,y:0,width:base.width,height:base.height});
          setProgress(panel,30+50*n/pdf.numPages);
        }
        found.push('Pages flattened to images');
      }else{
        doc=await PDFDocument.load(orig,{ignoreEncryption:true});
        setProgress(panel,70);
      }
      doc.setTitle(doc.getTitle()||'Document');
      doc.setCreator('Online Converter');
      doc.setProducer('Online Converter');
      doc.setModificationDate(new Date());
      const out=await doc.save({useObjectStreams:true});
      offerDownload(panel,new Blob([out],{type:'application/pdf'}),'archive-ready.pdf');
      checks.hidden=false;
      checks.innerHTML='<strong>What was done</strong><br>'+(found.length?found.map(x=>'• '+x).join('<br>')+'<br>':'')+'• Metadata refreshed<br><small>This is not a certified PDF/A file.</small>';
      setProgress(panel,100);
      setStatus(panel,'Prepared for archiving. Not a certified PDF/A file.','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- PDF TO HTML ---------- */
INITERS['pdf-to-html'] = function(panel){
  let files=[];
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-code"></i> Convert to HTML';
  btn.addEventListener('click', async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    try{
      showProgress(panel,true);
      const bytes=new Uint8Array(await files[0].arrayBuffer());
      const pdf=await pdfjsLib.getDocument({data:bytes}).promise;
      let body='';
      for(let i=1;i<=pdf.numPages;i++){
        const page=await pdf.getPage(i);
        const tc=await page.getTextContent();
        body += '<h2>Page '+i+'</h2><p>'+tc.items.map(it=>escapeHtml(it.str)).join(' ')+'</p>';
        setProgress(panel,i/pdf.numPages*100);
      }
      if(!/<p>\S/.test(body)){ setStatus(panel,'No readable text found — use OCR PDF first for scanned files.','error'); return; }
      const html='<!DOCTYPE html><html><head><meta charset="utf-8"><title>Converted</title></head><body>'+body+'</body></html>';
      offerDownload(panel, new Blob([html],{type:'text/html'}),'converted.html');
      setStatus(panel,'Converted!','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- WORD TO PDF ---------- */
INITERS['word-to-pdf'] = function(panel){
  let files=[];
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document',multiple:false,onFiles:f=>{files=[f[0]];rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML=`
    <div class="field"><label for="w2pSize">Page size</label><select id="w2pSize"><option value="a4">A4</option><option value="letter">Letter</option><option value="legal">Legal</option></select></div>
    <div class="field"><label for="w2pOri">Orientation</label><select id="w2pOri"><option value="portrait">Portrait</option><option value="landscape">Landscape</option></select></div>
    <div class="field"><label for="w2pMargin">Margin (pt)</label><input id="w2pMargin" type="number" value="10" min="0" max="60" /></div>`;
  panel.insertBefore(opts,panel.querySelector('.status'));
  const note=document.createElement('div'); note.className='tool-note tool-note--warn';
  note.innerHTML='<i class="fa-solid fa-circle-info"></i> Pages are rendered as images, so text will not be selectable in the PDF.';
  panel.insertBefore(note,panel.querySelector('.status'));
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-file-pdf"></i> Convert to PDF';
  btn.addEventListener('click', async()=>{
    if(!files.length){setStatus(panel,'Select a DOCX first.','error');return;}
    try{
      showProgress(panel,true);
      const ab=new Uint8Array(await files[0].arrayBuffer());
      await ensureLib('mammoth'); await ensureLib('html2pdf');
      const result=await mammoth.convertToHtml({arrayBuffer:ab});
      const pageSize=panel.querySelector('#w2pSize').value;
      const orient=panel.querySelector('#w2pOri').value;
      const margin=parseInt(panel.querySelector('#w2pMargin').value)||10;
      const opt={margin, filename:'converted.pdf', image:{type:'jpeg',quality:0.98}, html2canvas:{scale:2}, jsPDF:{unit:'pt',format:pageSize,orientation:orient}};
      const safe=await sanitizeHtml(result.value);
      const blob=await html2pdf().set(opt).from(safe).outputPdf('blob');
      offerDownload(panel,blob,'converted.pdf');
      setStatus(panel,'Converted — image-based PDF; text is not selectable.','info');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- EXCEL TO PDF ---------- */
INITERS['excel-to-pdf'] = function(panel){
  let files=[];
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'.xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',multiple:false,onFiles:f=>{files=[f[0]];rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML=`
    <div class="field"><label for="e2pSize">Page size</label><select id="e2pSize"><option value="a4">A4</option><option value="letter">Letter</option><option value="legal">Legal</option></select></div>
    <div class="field"><label for="e2pOri">Orientation</label><select id="e2pOri"><option value="landscape" selected>Landscape</option><option value="portrait">Portrait</option></select></div>
    <div class="field"><label for="e2pMargin">Margin (pt)</label><input id="e2pMargin" type="number" value="10" min="0" max="60" /></div>`;
  panel.insertBefore(opts,panel.querySelector('.status'));
  const note=document.createElement('div'); note.className='tool-note tool-note--warn';
  note.innerHTML='<i class="fa-solid fa-circle-info"></i> Pages are rendered as images, so text will not be selectable in the PDF.';
  panel.insertBefore(note,panel.querySelector('.status'));
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-file-pdf"></i> Convert to PDF';
  btn.addEventListener('click', async()=>{
    if(!files.length){setStatus(panel,'Select an XLSX first.','error');return;}
    try{
      showProgress(panel,true);
      const ab=new Uint8Array(await files[0].arrayBuffer());
      await ensureLib('XLSX'); await ensureLib('html2pdf');
      const wb=XLSX.read(ab,{type:'array'});
      const html=wb.SheetNames.map(name=>'<h2>'+escapeHtml(name)+'</h2>'+XLSX.utils.sheet_to_html(wb.Sheets[name])).join('<div style="page-break-after:always"></div>');
      const pageSize=panel.querySelector('#e2pSize').value;
      const orient=panel.querySelector('#e2pOri').value;
      const margin=parseInt(panel.querySelector('#e2pMargin').value)||10;
      const opt={margin, filename:'converted.pdf', html2canvas:{scale:2}, jsPDF:{unit:'pt',format:pageSize,orientation:orient}};
      await ensureLib('html2pdf');
      const safe=await sanitizeHtml(html);
      const blob=await html2pdf().set(opt).from(safe).outputPdf('blob');
      offerDownload(panel,blob,'converted.pdf');
      setStatus(panel,'Converted '+wb.SheetNames.length+' sheet(s) — image-based PDF; text is not selectable.','info');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- POWERPOINT TO PDF ---------- */
INITERS['ppt-to-pdf'] = function(panel){
  let files=[];
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'.pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation',multiple:false,onFiles:f=>{files=[f[0]];rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();
  const note=document.createElement('div'); note.className='tool-note tool-note--warn';
  note.innerHTML='<i class="fa-solid fa-circle-info"></i> Pages are rendered as images, so text will not be selectable in the PDF.';
  panel.insertBefore(note,panel.querySelector('.status'));
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-file-pdf"></i> Convert to PDF';
  btn.addEventListener('click', async()=>{
    if(!files.length){setStatus(panel,'Select a PPTX first.','error');return;}
    try{
      showProgress(panel,true); setStatus(panel,'Converting slides…','info');
      const bytes=new Uint8Array(await files[0].arrayBuffer());
      const pdfBytes=await pptxFallbackPdf(bytes);
      offerDownload(panel, new Blob([pdfBytes],{type:'application/pdf'}),'converted.pdf');
      setStatus(panel,'Converted slide text only — original layout is not preserved.','info');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

async function pptxFallbackPdf(bytes){
  const {PDFDocument,StandardFonts,rgb}=PDFLib;
  const zip=await JSZip.loadAsync(bytes);
  const slideNames=Object.keys(zip.files)
    .filter(n=>/^ppt\/slides\/slide\d+\.xml$/.test(n))
    .sort((a,b)=>parseInt(a.match(/slide(\d+)\.xml/)[1])-parseInt(b.match(/slide(\d+)\.xml/)[1]));
  const doc=await PDFDocument.create();
  const font=await doc.embedFont(StandardFonts.Helvetica);
  const bold=await doc.embedFont(StandardFonts.HelveticaBold);
  const W=720,H=540;
  const decode=s=>s.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
  for(let si=0;si<slideNames.length;si++){
    const xml=await zip.file(slideNames[si]).async('string');
    const texts=[...xml.matchAll(/<a:t>([\s\S]*?)<\/a:t>/g)].map(m=>decode(m[1])).filter(Boolean);
    const page=doc.addPage([W,H]);
    page.drawText('Slide '+(si+1),{x:40,y:H-36,size:10,font,color:rgb(0.55,0.55,0.55)});
    let y=H-80;
    for(const t of texts){
      const words=t.split(/\s+/);
      let line='';
      for(const w of words){
        const test=line?line+' '+w:w;
        if(font.widthOfTextAtSize(test,18)>W-80){ page.drawText(line,{x:40,y,size:18,font:bold,color:rgb(0,0,0)}); y-=26; line=w; }
        else line=test;
      }
      if(line){ page.drawText(line,{x:40,y,size:18,font:bold,color:rgb(0,0,0)}); y-=30; }
      if(y<60){ break; }
    }
  }
  if(!slideNames.length){ const page=doc.addPage([W,H]); page.drawText('No slides found',{x:40,y:H/2,size:18,font}); }
  return await doc.save();
}

/* ---------- HTML TO PDF ---------- */
INITERS['html-to-pdf'] = function(panel){
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML=`
    <div class="field" style="grid-column:1/-1"><label for="htmlFile">Or upload an HTML file</label><input id="htmlFile" type="file" accept=".htm,.html,text/html" /></div>
    <div class="field" style="grid-column:1/-1"><label>HTML content</label><textarea id="htmlIn" style="width:100%;min-height:160px;padding:10px;border:1px solid var(--border);border-radius:10px"></textarea></div>
    <div class="field"><label for="h2pSize">Page size</label><select id="h2pSize"><option value="a4">A4</option><option value="letter">Letter</option><option value="legal">Legal</option></select></div>
    <div class="field"><label for="h2pMargin">Margin (pt)</label><input id="h2pMargin" type="number" value="10" min="0" max="60" /></div>`;
  panel.insertBefore(opts,panel.querySelector('.status'));
  const note=document.createElement('div'); note.className='tool-note tool-note--warn';
  note.innerHTML='<i class="fa-solid fa-circle-info"></i> Pages are rendered as images, so text will not be selectable in the PDF.';
  panel.insertBefore(note,panel.querySelector('.status'));
  opts.querySelector('#htmlFile').addEventListener('change',async e=>{
    const f=e.target.files&&e.target.files[0]; if(!f) return;
    try{ opts.querySelector('#htmlIn').value=await f.text(); setStatus(panel,'Loaded '+f.name+' — click Convert to PDF.','success'); }
    catch(err){ setStatus(panel,'Could not read that file.','error'); }
  });
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-file-pdf"></i> Convert to PDF';
  btn.addEventListener('click', async()=>{
    const html=panel.querySelector('#htmlIn').value.trim();
    if(!html){setStatus(panel,'Enter HTML first.','error');return;}
    try{
      showProgress(panel,true);
      const pageSize=panel.querySelector('#h2pSize').value;
      const margin=parseInt(panel.querySelector('#h2pMargin').value)||10;
      const opt={margin, filename:'converted.pdf', html2canvas:{scale:2}, jsPDF:{unit:'pt',format:pageSize}};
      await ensureLib('html2pdf');
      const safe=await sanitizeHtml(html);
      const blob=await html2pdf().set(opt).from(safe).outputPdf('blob');
      offerDownload(panel,blob,'converted.pdf');
      setStatus(panel,'Converted!','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- EDIT PDF ---------- */
INITERS.edit = function(panel){
  let files=[], pdfDoc=null, pageNum=1, totalPages=0, items=[], selected=null, addMode=true, deleted=[];
  let viewport=null, renderScale=1;
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];loadDoc(files[0]);rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  const editWarn=document.createElement('div'); editWarn.className='tool-note tool-note--warn';
  editWarn.innerHTML='<i class="fa-solid fa-triangle-exclamation"></i> Edited text may remain in the file\'s hidden text layer. Use <a href="#/tool/redact">Redact</a> for sensitive content.';
  panel.insertBefore(editWarn,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }

  const editor=document.createElement('div');
  editor.className='pdf-editor'; editor.hidden=true;
  editor.innerHTML=`
    <div class="pdf-editor__bar">
      <div class="pdf-editor__nav">
        <button type="button" data-act="prev" title="Previous page"><i class="fa-solid fa-chevron-left"></i></button>
        <span id="edPage">Page 1</span>
        <button type="button" data-act="next" title="Next page"><i class="fa-solid fa-chevron-right"></i></button>
      </div>
      <div class="pdf-editor__tools">
        <button type="button" data-act="add" class="active"><i class="fa-solid fa-plus"></i> Add text</button>
        <label>Size <input id="edSize" type="number" min="8" max="120" value="18" /></label>
        <label>Color <input id="edColor" type="color" value="#111111" /></label>
        <select id="edFont" title="Font">
          <option value="Helvetica">Helvetica</option>
          <option value="HelveticaBold">Helvetica Bold</option>
          <option value="TimesRoman">Times</option>
          <option value="Courier">Courier</option>
        </select>
        <button type="button" data-act="del" title="Delete selected"><i class="fa-solid fa-trash"></i></button>
        <button type="button" data-act="clear" title="Clear all text"><i class="fa-solid fa-eraser"></i></button>
      </div>
    </div>
    <div class="pdf-editor__stage" id="edStage">
      <canvas id="edCanvas"></canvas>
      <div class="pdf-editor__layer" id="edLayer"></div>
    </div>
    <p class="pdf-editor__tip">Click existing text to edit it · Click empty space to add text · Drag to move · Double-click to edit · Delete key removes</p>`;
  panel.insertBefore(editor,panel.querySelector('.status'));

  const stage=editor.querySelector('#edStage');
  const canvas=editor.querySelector('#edCanvas');
  const layer=editor.querySelector('#edLayer');
  const pageLabel=editor.querySelector('#edPage');
  const sizeInput=editor.querySelector('#edSize');
  const colorInput=editor.querySelector('#edColor');
  const fontSelect=editor.querySelector('#edFont');
  const addBtn=editor.querySelector('[data-act="add"]');

  const select=item=>{
    selected=item;
    layer.querySelectorAll('.ed-text').forEach(el=>el.classList.toggle('selected',el._item===item));
    if(item){ sizeInput.value=item.size; colorInput.value=item.color; fontSelect.value=item.font; }
  };

  function fontCss(font){
    if(font==='Courier') return 'monospace';
    if(font==='TimesRoman') return 'Georgia,serif';
    return 'Arial,sans-serif';
  }

  function renderItems(){
    layer.innerHTML='';
    items.filter(it=>it.page===pageNum).forEach(item=>{
      const el=document.createElement('div');
      el.className='ed-text'+(selected===item?' selected':'')+(item.pdfRect?' ed-text--source':'');
      el._item=item;
      el.style.left=item.x+'px'; el.style.top=item.y+'px';
      el.style.fontSize=item.size+'px'; el.style.color=item.color;
      el.style.fontFamily=fontCss(item.font);
      el.style.fontWeight=item.font==='HelveticaBold'?'700':'400';
      el.textContent=item.text;
      el.addEventListener('pointerdown',e=>{
        e.stopPropagation(); select(item);
        if(el.isContentEditable) return;
        const sx=e.clientX, sy=e.clientY, ox=item.x, oy=item.y;
        const move=ev=>{ item.x=ox+ev.clientX-sx; item.y=oy+ev.clientY-sy; item.moved=true; el.style.left=item.x+'px'; el.style.top=item.y+'px'; };
        const up=()=>{ window.removeEventListener('pointermove',move); window.removeEventListener('pointerup',up); };
        window.addEventListener('pointermove',move); window.addEventListener('pointerup',up);
      });
      el.addEventListener('dblclick',e=>{
        e.stopPropagation();
        el.contentEditable='true'; el.focus(); select(item);
        const range=document.createRange(); range.selectNodeContents(el);
        const sel=window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
      });
      el.addEventListener('input',()=>{ item.text=el.textContent; item.changed=true; });
      el.addEventListener('blur',()=>{ el.contentEditable='false'; });
      layer.appendChild(el);
    });
  }

  async function extractText(page){
    try{
      const tc=await page.getTextContent();
      const list=[];
      for(const it of tc.items){
        if(!it.str || !it.str.trim()) continue;
        let m;
        try{ m=pdfjsLib.Util.transform(viewport.transform,it.transform); }
        catch(e){ m=[1,0,0,1,it.transform[4]*renderScale,viewport.height-it.transform[5]*renderScale]; }
        const sizeCss=Math.max(6,Math.min(120,Math.hypot(m[2],m[3])||(it.height||12)*renderScale));
        const wCss=(it.width||0)*renderScale;
        list.push({
          page:pageNum,
          x:m[4], y:m[5]-sizeCss*0.86, origX:m[4], origY:m[5]-sizeCss*0.86,
          size:sizeCss, color:'#111111', font:'Helvetica',
          text:it.str.trim(),
          pdfRect:{x:it.transform[4],y:it.transform[5],w:it.width||0,h:it.height||sizeCss/renderScale,size:Math.hypot(it.transform[2],it.transform[3])||it.height||sizeCss/renderScale},
          changed:false, source:true
        });
      }
      return list;
    }catch(e){ return []; }
  }

  async function renderPage(){
    if(!pdfDoc) return;
    const page=await pdfDoc.getPage(pageNum);
    const base=page.getViewport({scale:1});
    renderScale=Math.min(1.7,Math.max(0.55,780/base.width));
    viewport=safeViewport(page,renderScale);
    const vp=viewport;
    canvas.width=vp.width; canvas.height=vp.height;
    canvas.style.width=vp.width+'px'; canvas.style.height=vp.height+'px';
    stage.style.width=vp.width+'px'; stage.style.height=vp.height+'px';
    await page.render({canvasContext:canvas.getContext('2d'),viewport:vp}).promise;
    pageLabel.textContent='Page '+pageNum+' / '+totalPages;
    const existing=await extractText(page);
    items=items.filter(it=>!it.source||it.page!==pageNum).concat(existing);
    renderItems();
  }

  async function loadDoc(file){
    try{
      setStatus(panel,'Loading PDF…','success');
      const bytes=new Uint8Array(await file.arrayBuffer());
      pdfDoc=await pdfjsLib.getDocument({data:bytes,useWorkerFetch:false,isEvalSupported:false}).promise;
      totalPages=pdfDoc.numPages; pageNum=1; items=[]; deleted=[]; selected=null;
      editor.hidden=false;
      await renderPage();
      setStatus(panel,'PDF loaded. Click any text to edit it, or click empty space to add new text.','success');
    }catch(e){ setStatus(panel,'Could not open PDF: '+e.message,'error'); }
  }

  stage.addEventListener('click',e=>{
    if(!addMode || e.target.closest('.ed-text')) return;
    const r=stage.getBoundingClientRect();
    const item={page:pageNum,x:e.clientX-r.left+stage.scrollLeft,y:e.clientY-r.top+stage.scrollTop,
      text:'Type here',size:parseInt(sizeInput.value)||18,color:colorInput.value,font:fontSelect.value,changed:true};
    items.push(item); select(item); renderItems();
    const el=layer.querySelector('.ed-text:last-child');
    if(el){ el.contentEditable='true'; el.focus(); const range=document.createRange(); range.selectNodeContents(el); const sel=window.getSelection(); sel.removeAllRanges(); sel.addRange(range); }
  });

  editor.querySelectorAll('[data-act]').forEach(b=>{
    b.addEventListener('click',()=>{
      const act=b.dataset.act;
      if(act==='prev'){ if(pageNum>1){ pageNum--; selected=null; renderPage(); } }
      else if(act==='next'){ if(pageNum<totalPages){ pageNum++; selected=null; renderPage(); } }
      else if(act==='add'){ addMode=true; addBtn.classList.add('active'); }
      else if(act==='del'){
        if(selected){ if(selected.source) deleted.push(selected); items=items.filter(x=>x!==selected); selected=null; renderItems(); }
      }
      else if(act==='clear'){ deleted.push(...items.filter(x=>x.source)); items=[]; selected=null; renderItems(); }
    });
  });
  [sizeInput,colorInput,fontSelect].forEach(inp=>{
    inp.addEventListener('input',()=>{
      if(!selected) return;
      if(inp===sizeInput) selected.size=parseInt(inp.value)||18;
      else if(inp===colorInput) selected.color=inp.value;
      else selected.font=inp.value;
      selected.changed=true;
      renderItems();
    });
  });
  document.addEventListener('keydown',e=>{
    if(editor.hidden) return;
    if(e.key==='Delete' && selected && !e.target.isContentEditable){ if(selected.source) deleted.push(selected); items=items.filter(x=>x!==selected); selected=null; renderItems(); }
    if(e.key==='Escape') select(null);
  });

  const sampleColor=(x,y,w,h,dark)=>{
    try{
      const ctx=canvas.getContext('2d');
      const rx=Math.max(0,Math.round(x)), ry=Math.max(0,Math.round(y));
      const rw=Math.max(1,Math.min(canvas.width-rx,Math.round(w)));
      const rh=Math.max(1,Math.min(canvas.height-ry,Math.round(h)));
      const d=ctx.getImageData(rx,ry,rw,rh).data;
      let best=null, bestLum=dark?999:-1;
      for(let i=0;i<d.length;i+=4){
        const lum=(d[i]+d[i+1]+d[i+2])/3;
        if((dark&&lum<bestLum)||(!dark&&lum>bestLum)){ bestLum=lum; best=[d[i],d[i+1],d[i+2]]; }
      }
      if(best) return PDFLib.rgb(best[0]/255,best[1]/255,best[2]/255);
    }catch(e){}
    return dark?PDFLib.rgb(0,0,0):PDFLib.rgb(1,1,1);
  };
  const rgbFromHex=h=>PDFLib.rgb(parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255);

  rerender();
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-pen-to-square"></i> Apply edits';
  btn.addEventListener('click', async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    if(!items.length){setStatus(panel,'No text to apply.','error');return;}
    try{
      showProgress(panel,true);
      const {PDFDocument,StandardFonts,rgb}=PDFLib;
      const bytes=new Uint8Array(await files[0].arrayBuffer());
      const doc=await PDFDocument.load(bytes);
      const fontMap={Helvetica:StandardFonts.Helvetica,HelveticaBold:StandardFonts.HelveticaBold,TimesRoman:StandardFonts.TimesRoman,Courier:StandardFonts.Courier};
      const cache={};
      const getFont=async (name,text)=>{
        const k=unicodeFontKey(text)?('unicode:'+unicodeFontKey(text)):name;
        if(!cache[k]) cache[k]=unicodeFontKey(text)?await embedUnicodeFont(doc,text):await doc.embedFont(fontMap[name]||StandardFonts.Helvetica);
        return cache[k];
      };

      const toDraw=[], toRedact=[];
      for(const item of items){
        if(item.source && !item.changed && !item.moved) continue;
        toDraw.push(item);
        if(item.pdfRect) toRedact.push(item);
      }
      for(const item of deleted) if(item.pdfRect) toRedact.push(item);

      for(const item of toRedact){
        const page=doc.getPage(Math.min(Math.max(item.page-1,0),doc.getPageCount()-1));
        const r=item.pdfRect;
        const sx=item.origX!==undefined?item.origX:item.x;
        const sy=item.origY!==undefined?item.origY:item.y;
        const bg=sampleColor(sx-2,sy-2,r.w*renderScale+6,r.h*renderScale+6,false);
        page.drawRectangle({x:Math.max(0,r.x-1.5),y:Math.max(0,r.y-r.h*0.25),width:r.w+3,height:r.h*1.35,color:bg});
      }
      for(const [idx,item] of toDraw.entries()){
        const page=doc.getPage(Math.min(Math.max(item.page-1,0),doc.getPageCount()-1));
        const pw=page.getWidth();
        const font=await getFont(item.font,item.text);
        const color=rgbFromHex(item.color);
        if(item.pdfRect){
          const r=item.pdfRect;
          const lines=String(item.text).split('\n');
          lines.forEach((line,li)=>{
            if(line) page.drawText(line,{x:r.x,y:r.y-li*r.size*1.18,size:r.size,font,color});
          });
        } else {
          const cssPerPoint=Math.max(0.01,canvas.clientWidth/pw);
          const fontSize=item.size/cssPerPoint;
          const x=item.x/cssPerPoint;
          const lines=String(item.text).split('\n');
          lines.forEach((line,li)=>{
            const y=page.getHeight()-(item.y+item.size*0.82+li*item.size*1.18)/cssPerPoint;
            if(line) page.drawText(line,{x,y,size:fontSize,font,color});
          });
        }
        setProgress(panel,(idx+1)/Math.max(1,toDraw.length)*100);
      }
      const out=await doc.save();
      offerDownload(panel,new Blob([out],{type:'application/pdf'}),'edited.pdf');
      setStatus(panel,'Edited! '+items.length+' text item(s) applied.','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- CROP PDF ---------- */
INITERS.crop = function(panel){
  let files=[], pdfDoc=null, pageNum=1, total=0, vp=null, scale=1, box=null;
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];rerender();loadDoc();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();

  const ed=document.createElement('div'); ed.className='pdf-editor'; ed.hidden=true;
  ed.innerHTML=`
    <div class="pdf-editor__bar">
      <div class="pdf-editor__nav">
        <button type="button" data-a="p" title="Previous page"><i class="fa-solid fa-chevron-left"></i></button>
        <span id="cpPage">Page 1</span>
        <button type="button" data-a="n" title="Next page"><i class="fa-solid fa-chevron-right"></i></button>
      </div>
      <div class="pdf-editor__tools">
        <label><input id="cpAll" type="checkbox" checked /> Apply to all pages</label>
        <button type="button" data-a="undo" title="Undo"><i class="fa-solid fa-undo"></i></button>
        <button type="button" data-a="redo" title="Redo"><i class="fa-solid fa-redo"></i></button>
        <button type="button" data-a="r"><i class="fa-solid fa-rotate-left"></i> Reset</button>
        <button type="button" data-a="full">Full page</button>
        <button type="button" data-a="half">Center 50%</button>
      </div>
    </div>
    <div class="pdf-editor__stage" id="cpStage">
      <canvas id="cpCanvas"></canvas>
      <div class="crop-layer" id="cpLayer"><div class="crop-box" id="cpBox"></div></div>
    </div>
    <p class="pdf-editor__tip">Drag the box to move · Drag the white handles to resize</p>`;
  panel.insertBefore(ed,panel.querySelector('.status'));

  const stage=ed.querySelector('#cpStage'), canvas=ed.querySelector('#cpCanvas');
  const layer=ed.querySelector('#cpLayer'), cropBox=ed.querySelector('#cpBox');
  const handles=['nw','n','ne','e','se','s','sw','w'];
  handles.forEach(h=>{
    const d=document.createElement('div');
    d.className='crop-handle crop-handle--'+h; d.dataset.h=h;
    cropBox.appendChild(d);
  });

  const paint=()=>{
    if(!box) return;
    cropBox.style.left=box.x+'px'; cropBox.style.top=box.y+'px';
    cropBox.style.width=box.w+'px'; cropBox.style.height=box.h+'px';
  };
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  const boxHistory=[]; let bh=-1;
  const pushBox=()=>{
    if(!box) return;
    boxHistory.splice(bh+1);
    boxHistory.push({...box}); bh=boxHistory.length-1;
  };

  async function renderPage(){
    if(!pdfDoc) return;
    const page=await pdfDoc.getPage(pageNum);
    const base=page.getViewport({scale:1});
    scale=Math.min(1.6,Math.max(0.55,780/base.width));
    vp=safeViewport(page,scale);
    canvas.width=vp.width; canvas.height=vp.height;
    canvas.style.width=vp.width+'px'; canvas.style.height=vp.height+'px';
    stage.style.width=vp.width+'px'; stage.style.height=vp.height+'px';
    await page.render({canvasContext:canvas.getContext('2d'),viewport:vp}).promise;
    ed.querySelector('#cpPage').textContent='Page '+pageNum+' / '+total;
    if(!box || box.page!==pageNum) box={page:pageNum,x:vp.width*0.1,y:vp.height*0.1,w:vp.width*0.8,h:vp.height*0.8};
    if(!boxHistory.length) pushBox();
    paint();
  }

  async function loadDoc(){
    try{
      pdfDoc=await pdfjsLib.getDocument({data:new Uint8Array(await files[0].arrayBuffer()),useWorkerFetch:false,isEvalSupported:false}).promise;
      total=pdfDoc.numPages; pageNum=1; box=null; ed.hidden=false;
      await renderPage();
      setStatus(panel,'Drag the crop box to select the area.','success');
    }catch(e){ friendlyError(panel,e); }
  }

  let drag=null;
  const pos=e=>{
    const r=stage.getBoundingClientRect();
    return {x:e.clientX-r.left+stage.scrollLeft, y:e.clientY-r.top+stage.scrollTop};
  };
  const onDown=e=>{
    const h=e.target.dataset && e.target.dataset.h;
    drag={mode:h||'move', start:pos(e), orig:{...box}};
    e.preventDefault(); e.stopPropagation();
  };
  cropBox.addEventListener('pointerdown',onDown);
  layer.addEventListener('pointerdown',e=>{
    if(e.target===layer){
      const p=pos(e);
      box={page:pageNum,x:clamp(p.x,0,vp.width-20),y:clamp(p.y,0,vp.height-20),w:20,h:20};
      drag={mode:'se',start:p,orig:{...box}};
      paint();
    }
  });
  window.addEventListener('pointermove',e=>{
    if(!drag||!box) return;
    const p=pos(e), dx=p.x-drag.start.x, dy=p.y-drag.start.y;
    const o=drag.orig, m=drag.mode;
    if(m==='move'){
      box.x=clamp(o.x+dx,0,vp.width-o.w);
      box.y=clamp(o.y+dy,0,vp.height-o.h);
    } else {
      let x=o.x,y=o.y,w=o.w,h=o.h;
      if(m.includes('w')){ x=clamp(o.x+dx,0,o.x+o.w-20); w=o.x+o.w-x; }
      if(m.includes('e')){ w=clamp(o.w+dx,20,vp.width-o.x); }
      if(m.includes('n')){ y=clamp(o.y+dy,0,o.y+o.h-20); h=o.y+o.h-y; }
      if(m.includes('s')){ h=clamp(o.h+dy,20,vp.height-o.y); }
      box.x=x; box.y=y; box.w=w; box.h=h;
    }
    paint();
  });
  window.addEventListener('pointerup',()=>{ if(drag){ drag=null; pushBox(); } });

  ed.querySelectorAll('[data-a]').forEach(b=>b.addEventListener('click',()=>{
    const a=b.dataset.a;
    if(a==='p' && pageNum>1){ pageNum--; box=null; renderPage(); }
    else if(a==='n' && pageNum<total){ pageNum++; box=null; renderPage(); }
    else if(a==='r'){ box={page:pageNum,x:vp.width*0.1,y:vp.height*0.1,w:vp.width*0.8,h:vp.height*0.8}; paint(); pushBox(); }
    else if(a==='full'){ box={page:pageNum,x:0,y:0,w:vp.width,h:vp.height}; paint(); pushBox(); }
    else if(a==='half'){ box={page:pageNum,x:vp.width*0.25,y:vp.height*0.25,w:vp.width*0.5,h:vp.height*0.5}; paint(); pushBox(); }
    else if(a==='undo' && bh>0){ bh--; box={...boxHistory[bh]}; paint(); }
    else if(a==='redo' && bh<boxHistory.length-1){ bh++; box={...boxHistory[bh]}; paint(); }
  }));

  rerender();
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-crop"></i> Crop PDF';
  btn.addEventListener('click',async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    if(!box){box={page:pageNum,x:vp.width*0.1,y:vp.height*0.1,w:vp.width*0.8,h:vp.height*0.8};paint();pushBox();}
    try{
      showProgress(panel,true);
      const {PDFDocument}=PDFLib;
      const doc=await PDFDocument.load(new Uint8Array(await files[0].arrayBuffer()));
      const all=ed.querySelector('#cpAll').checked;
      const targets=all?[...Array(doc.getPageCount()).keys()]:[pageNum-1];
      for(const [i,idx] of targets.entries()){
        if(idx<0||idx>=doc.getPageCount()) continue;
        const page=doc.getPage(idx);
        const bx=Number(box.x)||parseFloat(cropBox.style.left)||0;
        const by=Number(box.y)||parseFloat(cropBox.style.top)||0;
        const bw=Number(box.w)||parseFloat(cropBox.style.width)||page.getWidth();
        const bh=Number(box.h)||parseFloat(cropBox.style.height)||page.getHeight();
        const s=(Number(vp&&vp.width)||canvas.width||1)/Number(page.getWidth()||1);
        const safe=n=>Number.isFinite(n)?n:0;
        page.setCropBox(
          safe(bx/s),
          safe(page.getHeight()-(by+bh)/s),
          safe(Math.max(1,bw/s)),
          safe(Math.max(1,bh/s))
        );
        setProgress(panel,(i+1)/targets.length*100);
      }
      offerDownload(panel,new Blob([await doc.save()],{type:'application/pdf'}),'cropped.pdf');
      setStatus(panel,'Cropped '+targets.length+' page(s)!','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- REPAIR PDF ---------- */
INITERS.repair = function(panel){
  let files=[];
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML='<div class="field"><label for="rpMode">Repair mode</label><select id="rpMode"><option value="auto">Auto (try all methods)</option><option value="structure">Structure only (fast)</option><option value="rebuild">Rebuild pages (aggressive)</option></select></div>'
    +'<div class="field"><label for="rpScale">Render scale for rebuild</label><select id="rpScale"><option value="1.2">1.2×</option><option value="1.5" selected>1.5×</option><option value="2">2×</option></select></div>';
  panel.insertBefore(opts,panel.querySelector('.status'));
  const rpMode=panel.querySelector('#rpMode'), rpScaleField=panel.querySelector('#rpScale').closest('.field');
  function syncRepairFields(){ rpScaleField.hidden=rpMode.value==='structure'; }
  rpMode.addEventListener('change',syncRepairFields); syncRepairFields();
  const report=document.createElement('div'); report.className='compare-summary'; report.hidden=true;
  panel.insertBefore(report,panel.querySelector('.status'));

  async function rebuild(bytes,scale){
    const pdf=await pdfjsLib.getDocument({data:bytes,useWorkerFetch:false,isEvalSupported:false,stopAtErrors:false}).promise;
    const {PDFDocument}=PDFLib;
    const out=await PDFDocument.create();
    const canvas=document.createElement('canvas');
    let saved=0;
    for(let n=1;n<=pdf.numPages;n++){
      try{
        const page=await pdf.getPage(n);
        const base=page.getViewport({scale:1});
        const vp=safeViewport(page,scale);
        canvas.width=vp.width; canvas.height=vp.height;
        await page.render({canvasContext:canvas.getContext('2d'),viewport:vp}).promise;
        const blob=await new Promise(res=>canvas.toBlob(res,'image/jpeg',0.85));
        const img=await out.embedJpg(new Uint8Array(await blob.arrayBuffer()));
        const p=out.addPage([base.width,base.height]);
        p.drawImage(img,{x:0,y:0,width:base.width,height:base.height});
        saved++;
      }catch(e){ /* skip unreadable page */ }
      setProgress(panel,n/pdf.numPages*100);
    }
    return {pdf:out,saved,total:pdf.numPages};
  }

  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-wrench"></i> Repair PDF';
  btn.addEventListener('click',async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    try{
      showProgress(panel,true); setProgress(panel,10);
      const {PDFDocument}=PDFLib;
      const orig=new Uint8Array(await files[0].arrayBuffer());
      if(isEncryptedPdf(orig)){ unlockRequired(panel); return; }
      const mode=panel.querySelector('#rpMode').value;
      const scale=parseFloat(panel.querySelector('#rpScale').value)||1.5;
      let bytes=orig, method='', doc=null, reportText='';

      if(mode!=='rebuild'){
        for(const candidate of [orig, (()=>{const a=new Uint8Array(orig.length+16);a.set(orig);const tail=new TextEncoder().encode('\n%%EOF\n');a.set(tail,orig.length);return a;})()]){
          try{
            doc=await PDFDocument.load(candidate,{ignoreEncryption:true});
            bytes=candidate; method='structure'; break;
          }catch(e){}
        }
      }
      if(!doc && mode!=='structure'){
        try{
          const res=await rebuild(orig,scale);
          doc=res.pdf;
          reportText='Rebuilt '+res.saved+' of '+res.total+' page(s) from renderable content.';
          method='rebuild';
        }catch(e){ reportText='Page rebuild failed: '+e.message; }
      }
      if(!doc){
        const err=reportText||'Could not recover this PDF. The file may be too damaged or not a valid PDF.';
        report.hidden=false; report.textContent=err;
        setStatus(panel,err,'error');
        return;
      }
      showProgress(panel,true); setProgress(panel,95);
      const out=await doc.save({useObjectStreams:method==='structure'});
      offerDownload(panel,new Blob([out],{type:'application/pdf'}),'repaired.pdf');
      report.hidden=false;
      report.textContent=(method==='rebuild'?reportText+' ':'')+'Method: '+method+' · Original '+formatBytes(orig.length)+' → '+formatBytes(out.length);
      setProgress(panel,100);
      setStatus(panel,'Repaired with '+method+' method.','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- COMPARE PDF ---------- */
INITERS.compare = function(panel){
  let f1=[],f2=[];
  const wrap=document.createElement('div'); wrap.className='compare-wrap';
  wrap.innerHTML=`
    <div class="compare-drop">
      <div class="dropzone" id="cd1"><i class="fa-solid fa-cloud-arrow-up"></i><h3>${tt('First PDF')}</h3><p>${tt('Click or drop')}</p><input type="file" accept="application/pdf" hidden></div>
      <div class="dropzone" id="cd2"><i class="fa-solid fa-cloud-arrow-up"></i><h3>${tt('Second PDF')}</h3><p>${tt('Click or drop')}</p><input type="file" accept="application/pdf" hidden></div>
    </div>
    <div class="options">
      <div class="field"><label for="cmpView">View</label><select id="cmpView"><option value="side">Side by side</option><option value="diff">Text diff</option></select></div>
      <div class="field"><label for="cmpMax">Max pages</label><input id="cmpMax" type="number" value="6" min="1" max="20" /></div>
    </div>`;
  panel.insertBefore(wrap,panel.querySelector('.status'));
  const resultBox=document.createElement('div'); resultBox.className='compare-result';
  panel.insertBefore(resultBox,panel.querySelector('.status'));
  const d1=wrap.querySelector('#cd1'), d2=wrap.querySelector('#cd2');
  const i1=d1.querySelector('input'), i2=d2.querySelector('input');
  function fileChosen(zone,file){
    zone.querySelector('h3').textContent=file.name;
    resultBox.innerHTML=''; clearDownload(panel);
    const s=panel.querySelector('.status'); if(s){ s.textContent=''; s.className='status'; }
  }
  d1.addEventListener('click',()=>i1.click()); d2.addEventListener('click',()=>i2.click());
  i1.addEventListener('change',e=>{ const f=e.target.files[0]; if(f){ f1=[f]; fileChosen(d1,f); } e.target.value=''; });
  i2.addEventListener('change',e=>{ const f=e.target.files[0]; if(f){ f2=[f]; fileChosen(d2,f); } e.target.value=''; });
  [[d1,v=>f1=v?[v]:[],'First PDF'],[d2,v=>f2=v?[v]:[],'Second PDF']].forEach(([zone,set,label])=>{
    ['dragenter','dragover'].forEach(t=>zone.addEventListener(t,ev=>{ev.preventDefault();zone.classList.add('drag');}));
    ['dragleave','drop'].forEach(t=>zone.addEventListener(t,ev=>{ev.preventDefault();zone.classList.remove('drag');}));
    zone.addEventListener('drop',ev=>{
      const f=[...(ev.dataTransfer&&ev.dataTransfer.files||[])].find(x=>x.type==='application/pdf'||/\.pdf$/i.test(x.name));
      if(f){ set(f); fileChosen(zone,f); } else toast('Drop a PDF file.','error');
    });
    const clear=document.createElement('button'); clear.type='button'; clear.className='compare-clear';
    clear.title='Clear file'; clear.setAttribute('aria-label','Clear '+label);
    clear.innerHTML='<i class="fa-solid fa-xmark"></i>';
    clear.addEventListener('click',ev=>{ ev.stopPropagation(); set(null); zone.querySelector('h3').textContent=label; resultBox.innerHTML=''; clearDownload(panel); });
    zone.appendChild(clear);
  });

  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-code-compare"></i> Compare';
  btn.addEventListener('click', async()=>{
    if(!f1.length||!f2.length){setStatus(panel,'Select both PDFs first.','error');return;}
    let p1=null,p2=null;
    try{
      showProgress(panel,true);
      [p1,p2]=await Promise.all([pdfjsLib.getDocument({data:new Uint8Array(await f1[0].arrayBuffer()),useWorkerFetch:false,isEvalSupported:false}).promise,
                                       pdfjsLib.getDocument({data:new Uint8Array(await f2[0].arrayBuffer()),useWorkerFetch:false,isEvalSupported:false}).promise]);
      const max=parseInt(panel.querySelector('#cmpMax').value)||6;
      const n=Math.min(max,Math.max(p1.numPages,p2.numPages));
      const view=panel.querySelector('#cmpView').value;
      resultBox.innerHTML='';
      if(view==='side'){
        const grid=document.createElement('div'); grid.className='compare-grid';
        for(let i=1;i<=n;i++){
          const row=document.createElement('div'); row.className='compare-row';
          const lab=document.createElement('div'); lab.className='compare-row__label'; lab.textContent='Page '+i; row.appendChild(lab);
          const cell1=document.createElement('div'); cell1.className='compare-cell';
          const cell2=document.createElement('div'); cell2.className='compare-cell';
          for(const [cell,pdf,pageNo] of [[cell1,p1,i],[cell2,p2,i]]){
            if(pageNo<=pdf.numPages){
              const pg=await pdf.getPage(pageNo);
              const vp=pg.getViewport({scale:0.65});
              const c=document.createElement('canvas'); c.width=vp.width;c.height=vp.height;
              await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;
              cell.appendChild(c);
            } else {
              cell.innerHTML='<span class="muted">No page</span>';
            }
          }
          row.appendChild(cell1); row.appendChild(cell2);
          grid.appendChild(row);
        }
        resultBox.appendChild(grid);
      }
      // text diff
      async function extract(pdf){
        let t='';
        for(let i=1;i<=pdf.numPages;i++){
          const tc=await (await pdf.getPage(i)).getTextContent();
          t += tc.items.map(it=>it.str).join(' ')+'\n';
        }
        return t;
      }
      const a=await extract(p1), b=await extract(p2);
      const wa=a.split(/\s+/).filter(Boolean).slice(0,1200), wb=b.split(/\s+/).filter(Boolean).slice(0,1200);
      const dp=Array.from({length:wa.length+1},()=>new Uint16Array(wb.length+1));
      for(let i=wa.length-1;i>=0;i--) for(let j=wb.length-1;j>=0;j--)
        dp[i][j]=wa[i]===wb[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
      const ops=[]; let ii=0,jj=0;
      while(ii<wa.length&&jj<wb.length){
        if(wa[ii]===wb[jj]){ops.push(['same',wa[ii]]);ii++;jj++;}
        else if(dp[ii+1][jj]>=dp[ii][jj+1]) ops.push(['del',wa[ii++]]);
        else ops.push(['add',wb[jj++]]);
      }
      while(ii<wa.length) ops.push(['del',wa[ii++]]);
      while(jj<wb.length) ops.push(['add',wb[jj++]]);
      let diff='',changes=0;
      const pre=document.createElement('div'); pre.className='compare-diff';
      for(const [type,w] of ops){
        if(type==='same'){ diff+='  '+w+'\n'; pre.appendChild(document.createTextNode(w+' ')); }
        else{ changes++;
          const sp=document.createElement('span'); sp.className=type==='del'?'diff-del':'diff-add';
          sp.textContent=w+' '; pre.appendChild(sp);
          diff+=(type==='del'?'- ':'+ ')+w+'\n';
        }
      }
      const summary=document.createElement('div'); summary.className='compare-summary';
      summary.textContent='Compared '+n+' page(s). '+changes+' changed word(s).';
      resultBox.appendChild(summary);
      if(view==='diff') resultBox.appendChild(pre);
      else { const toggle=document.createElement('button'); toggle.className='btn btn-ghost'; toggle.textContent='Show text diff'; toggle.addEventListener('click',()=>{toggle.remove();resultBox.appendChild(pre);}); resultBox.appendChild(toggle); }
      offerDownload(panel, new Blob([diff],{type:'text/plain'}),'compare.txt');
      setStatus(panel,'Compared! '+changes+' changed word(s).','success');
    }catch(e){friendlyError(panel,e);}
    finally{
      showProgress(panel,false);
      if(p1){ try{ await p1.destroy(); }catch(e){} }
      if(p2){ try{ await p2.destroy(); }catch(e){} }
    }
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- INFO PAGES ---------- */
const INFO = {
  privacy:{title:'Privacy policy',icon:'fa-shield-halved',body:'Files are processed locally in your browser and are not uploaded to our servers. Translate PDF is the one exception: after you agree, the extracted text is sent to a third-party translation service (Google Translate or MyMemory). Your PDF file itself is never uploaded. Nothing is sent before consent.'},
  terms:{title:'Terms & conditions',icon:'fa-file-contract',body:'Online Converter is provided free of charge for personal and commercial use. The service is offered “as is” without warranty. You are responsible for the files you process and for keeping backups.'},
  contact:{title:'Contact us',icon:'fa-envelope',body:'Questions, feedback or business enquiries? Email us at <a href="mailto:support@filofa.com">support@filofa.com</a> or visit filofa.com. We usually reply within one business day.'},
  faq:{title:'Frequently asked questions',icon:'fa-circle-question',body:'Are my files uploaded? No — files are processed locally in your browser. Translate PDF sends extracted text to an online service only after you agree. Is it free? Yes, all tools are free. Do I need an account? No. Which formats are supported? PDF, DOCX, XLSX, PPTX, JPG, PNG and HTML.'},
  pricing:{title:'100% free',icon:'fa-tag',body:'Online Converter is 100% free. There are no subscriptions, hidden fees or file limits. Advanced server-side workflows are available through Filofa Technology on request.'},
  features:{title:'Features',icon:'fa-table-cells-large',body:'Online Converter brings 66 free PDF and image tools into one private, browser-based toolkit: merge, split, compress, convert, edit, sign, protect, OCR and more.'},
  about:{title:'About us',icon:'fa-circle-info',body:'Online Converter is a free, browser-based PDF and image toolkit developed by Filofa Technology. Files are processed locally in your browser; Translate PDF sends extracted text to an online service only after you agree.'},
  security:{title:'Security',icon:'fa-shield-halved',body:'Files are processed locally in your browser and are not stored by us. Translate PDF is the only exception: after you agree, extracted text is sent to a third-party translation service. Your PDF file itself is never uploaded.'},
  'privacy-policy':{title:'Privacy policy',icon:'fa-shield-halved',body:'Files are processed locally in your browser and are not uploaded to our servers. Translate PDF is the one exception: after you agree, the extracted text is sent to a third-party translation service. Your PDF file is never uploaded. Nothing is sent before consent.'},
  cookies:{title:'Cookie policy',icon:'fa-cookie-bite',body:'Online Converter does not set advertising or tracking cookies. We store only local preferences such as theme and language in your browser storage. Third-party translation services may set their own cookies if you use Translate PDF.'}
};
function renderInfo(root,key){
  const info=INFO[key]||INFO.about;
  const mailBtn=key==='contact'?'<a class="btn btn-primary" href="mailto:support@filofa.com"><i class="fa-solid fa-envelope"></i> Email support@filofa.com</a>':'';
  root.innerHTML='';
  const sec=document.createElement('section');
  sec.className='about container';
  sec.innerHTML=`<div class="tool-header"><div class="icon"><i class="fa-solid ${info.icon}"></i></div><div><h1>${info.title}</h1><p>Online Converter</p></div></div><p style="max-width:760px">${info.body}</p><div class="actions">${mailBtn}<a class="btn btn-primary" href="#/tools"><i class="fa-solid fa-table-cells-large"></i> Explore all tools</a><a class="btn btn-ghost" href="#/">Back to home</a></div>`;
  root.appendChild(sec);
}

/* ---------- REMOVE PAGES ---------- */
INITERS['remove-pages'] = function(panel){
  let files=[], picker=null;
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{
    if(picker&&picker.host.parentNode)picker.host.parentNode.removeChild(picker.host);
    files=[f[0]]; rerender(); picker=buildPagePicker(panel,files[0],'rmPages');
  }});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){
    renderFileList(list,files,rerender);
    if(!files.length&&picker){ if(picker.host.parentNode)picker.host.parentNode.removeChild(picker.host); picker=null; }
  }
  rerender();
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML='<div class="field"><label for="rmPages">Pages to remove (e.g. 2,4-6)</label><input id="rmPages" placeholder="1,3,5-7" /></div>';
  panel.insertBefore(opts,panel.querySelector('.status'));
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-file-circle-minus"></i> Remove pages';
  btn.addEventListener('click',async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    try{
      showProgress(panel,true);
      const {PDFDocument}=PDFLib;
      const doc=await PDFDocument.load(new Uint8Array(await files[0].arrayBuffer()));
      const total=doc.getPageCount();
      const raw=panel.querySelector('#rmPages').value.trim();
      const picked=picker?picker.pages():[];
      const chosen=picked.length?picked:(raw?parseRanges(raw,total).flat():[]);
      const pages=[...new Set(chosen.map(n=>n-1))].sort((a,b)=>b-a);
      if(!pages.length){setStatus(panel,'Select pages on the thumbnails or enter page numbers.','error');return;}
      if(pages.length>=total){setStatus(panel,'Cannot remove every page.','error');return;}
      pages.forEach(i=>doc.removePage(i));
      offerDownload(panel,new Blob([await doc.save()],{type:'application/pdf'}),'pages-removed.pdf');
      setStatus(panel,'Removed '+pages.length+' page(s).','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- EXTRACT PAGES ---------- */
INITERS['extract-pages'] = function(panel){
  let files=[], picker=null;
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{
    if(picker&&picker.host.parentNode)picker.host.parentNode.removeChild(picker.host);
    files=[f[0]]; rerender(); picker=buildPagePicker(panel,files[0],'exPages');
  }});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){
    renderFileList(list,files,rerender);
    if(!files.length&&picker){ if(picker.host.parentNode)picker.host.parentNode.removeChild(picker.host); picker=null; }
  }
  rerender();
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML='<div class="field"><label for="exPages">Pages to extract (e.g. 2,4-6)</label><input id="exPages" placeholder="1,3,5-7" /></div>';
  panel.insertBefore(opts,panel.querySelector('.status'));
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-file-export"></i> Extract pages';
  btn.addEventListener('click',async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    try{
      showProgress(panel,true);
      const {PDFDocument}=PDFLib;
      const src=await PDFDocument.load(new Uint8Array(await files[0].arrayBuffer()));
      const total=src.getPageCount();
      const raw=panel.querySelector('#exPages').value.trim();
      const picked=picker?picker.pages():[];
      const pages=[...new Set(picked.length?picked:(raw?parseRanges(raw,total).flat():[]))];
      if(!pages.length){setStatus(panel,'Select pages on the thumbnails or enter page numbers.','error');return;}
      const out=await PDFDocument.create();
      const copied=await out.copyPages(src,pages.map(n=>n-1));
      copied.forEach(p=>out.addPage(p));
      offerDownload(panel,new Blob([await out.save()],{type:'application/pdf'}),'extracted-pages.pdf');
      setStatus(panel,'Extracted '+pages.length+' page(s).','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- PDF TO MARKDOWN ---------- */
INITERS['pdf-to-markdown'] = function(panel){
  let files=[];
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-file-code"></i> Convert to Markdown';
  btn.addEventListener('click',async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    try{
      showProgress(panel,true);
      const pdf=await pdfjsLib.getDocument({data:new Uint8Array(await files[0].arrayBuffer()),useWorkerFetch:false,isEvalSupported:false}).promise;
      const out=[];
      for(let n=1;n<=pdf.numPages;n++){
        const page=await pdf.getPage(n);
        const tc=await page.getTextContent();
        const lines=[]; let lastY=null, cur='';
        for(const it of tc.items){
          const y=it.transform[5];
          if(lastY!==null && Math.abs(y-lastY)>4){ if(cur.trim()) lines.push(cur.trim()); cur=''; }
          cur+=(cur?' ':'')+it.str;
          lastY=y;
        }
        if(cur.trim()) lines.push(cur.trim());
        const md=lines.map((l,i)=>{
          if(i===0) return '# '+l;
          if(/^[\d\.\)\-]+\s/.test(l) || /^[•\-*]\s/.test(l)) return '- '+l.replace(/^[\d\.\)\-]+\s|^[•\-*]\s/,'');
          return l;
        }).join('\n\n');
        out.push('## Page '+n+'\n\n'+md);
        setProgress(panel,n/pdf.numPages*100);
      }
      if(!out.some(s=>s.replace(/##\s+Page\s+\d+/g,'').trim())){
        setStatus(panel,'No readable text found — use OCR PDF first for scanned files.','error');
        return;
      }
      offerDownload(panel,new Blob([out.join('\n\n---\n\n')],{type:'text/markdown'}),'converted.md');
      setStatus(panel,'Converted to Markdown!','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- SUMMARIZE ---------- */
INITERS.summarize = function(panel){
  let files=[], extracted='', pdfPages=0;
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];extracted='';rerender();extract();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML='<div class="field"><label for="sumCount">Sentences in summary</label><input id="sumCount" type="number" value="5" min="1" max="30" /></div>'
    +'<div class="field"><label for="sumMode">Style</label><select id="sumMode"><option value="balanced">Balanced</option><option value="short">Short &amp; punchy</option><option value="detailed">Detailed</option></select></div>'
    +'<div class="field"><label for="sumFmt">Output</label><select id="sumFmt"><option value="txt">Text (.txt)</option><option value="md">Markdown (.md)</option></select></div>';
  panel.insertBefore(opts,panel.querySelector('.status'));
  const prev=document.createElement('div'); prev.className='translate-preview'; prev.hidden=true;
  prev.innerHTML='<label style="font-size:13px;font-weight:700">Preview <small style="color:var(--muted);font-weight:400">— extracted text first, then the summary</small></label><textarea id="sumPreview" rows="9" readonly placeholder="Extracted text will appear here..."></textarea>';
  panel.insertBefore(prev,panel.querySelector('.status'));

  async function extract(){
    if(!files.length) return;
    try{
      showProgress(panel,true); setProgress(panel,10);
      const pdf=await pdfjsLib.getDocument({data:new Uint8Array(await files[0].arrayBuffer()),useWorkerFetch:false,isEvalSupported:false}).promise;
      pdfPages=pdf.numPages;
      const chunks=[];
      for(let n=1;n<=pdf.numPages;n++){
        const tc=await (await pdf.getPage(n)).getTextContent();
        const rows=[];
        tc.items.forEach(it=>{
          if(!it.str || !it.str.trim()) return;
          const x=it.transform[4], y=it.transform[5];
          let row=rows.find(r=>Math.abs(r.y-y)<3);
          if(!row){row={y,x:it.x,parts:[]};rows.push(row);}
          row.parts.push({x,str:it.str});
        });
        rows.sort((a,b)=>b.y-a.y);
        chunks.push(rows.map(r=>r.parts.sort((a,b)=>a.x-b.x).map(p=>p.str).join(' ')).join('\n'));
        setProgress(panel,10+70*n/pdf.numPages);
      }
      extracted=chunks.join('\n\n').replace(/[ \t]+/g,' ').trim();
      if(extracted){
        prev.hidden=false;
        prev.querySelector('#sumPreview').value=extracted.slice(0,2500);
        setStatus(panel,'Text extracted from '+pdfPages+' page(s). Choose options and summarize.','success');
      }else{
        setStatus(panel,'No readable text found — this PDF may be a scan. Use the OCR PDF tool first.','error');
      }
    }catch(e){ friendlyError(panel,e); }
    finally{ showProgress(panel,false); }
  }

  function buildSummary(text,count,mode){
    const minLen=mode==='short'?35:mode==='detailed'?20:25;
    const stop=new Set(('the a an and or but if then than that this these those with from into onto for of in on at by as is are was were be been being to it its it\'s their our your his her they them we us he she i you not no nor so such very can could should would may might must will just about after before between during each few more most other some only own same too also here there when where why how all any both every many much one two three new like get got made make use used using work works year years day days time times').split(' '));
    const sentences=text.replace(/\s+/g,' ')
      .split(/(?<=[.!?])\s+|\n+/)
      .map(s=>s.trim()).filter(s=>s.length>=minLen);
    const pool=sentences.length?sentences:text.split(/\s+/).filter(Boolean);
    const freq={};
    text.toLocaleLowerCase().replace(/[^\p{L}\p{N}\s]/gu,' ').split(/\s+/).forEach(w=>{
      if(w.length>3&&!stop.has(w)) freq[w]=(freq[w]||0)+1;
    });
    const max=Math.max(1,...Object.values(freq));
    const scored=pool.map((s,i)=>{
      const words=s.toLocaleLowerCase().replace(/[^\p{L}\p{N}\s]/gu,' ').split(/\s+/).filter(w=>w&&!stop.has(w));
      const raw=words.reduce((a,w)=>a+(freq[w]||0)/max,0)/Math.sqrt(words.length||1);
      const bonus=mode==='short'?-s.length/900 : mode==='detailed'?s.length/1200 : 0;
      return {s,i,score:raw+bonus};
    });
    const seen=new Set();
    const picked=[];
    scored.sort((a,b)=>b.score-a.score).forEach(x=>{
      const key=x.s.toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu,'').slice(0,70);
      if(picked.length<count&&key&&!seen.has(key)){ seen.add(key); picked.push(x); }
    });
    picked.sort((a,b)=>a.i-b.i);
    return picked.map(x=>x.s.replace(/\s+([,.!?])/g,'$1'));
  }

  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-wand-magic-sparkles"></i> Summarize PDF';
  btn.addEventListener('click',async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    if(!extracted) await extract();
    if(!extracted){setStatus(panel,'Nothing to summarize. Try OCR for scanned files.','error');return;}
    try{
      showProgress(panel,true); setProgress(panel,80);
      const count=Math.max(1,Math.min(parseInt(panel.querySelector('#sumCount').value)||5,30));
      const mode=panel.querySelector('#sumMode').value;
      const fmt=panel.querySelector('#sumFmt').value;
      const picked=buildSummary(extracted,count,mode);
      if(!picked.length){setStatus(panel,'Not enough readable text to summarize.','error');return;}
      const body=fmt==='md'?'## Summary\n\n'+picked.map(s=>'- '+s).join('\n'):picked.join('\n\n');
      prev.hidden=false;
      prev.querySelector('#sumPreview').value=body;
      offerDownload(panel,new Blob([body],{type:fmt==='md'?'text/markdown':'text/plain'}),fmt==='md'?'summary.md':'summary.txt');
      setProgress(panel,100);
      setStatus(panel,'Summary ready ('+picked.length+' sentences from '+pdfPages+' page(s)).','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  const copyBtn=document.createElement('button'); copyBtn.className='btn btn-ghost'; copyBtn.innerHTML='<i class="fa-solid fa-copy"></i> Copy summary';
  copyBtn.addEventListener('click',async()=>{
    const v=prev.querySelector('#sumPreview').value;
    if(!v){setStatus(panel,'Run summarize first.','error');return;}
    try{await navigator.clipboard.writeText(v);toast('Summary copied','success');}catch(e){setStatus(panel,'Copy failed — select the text manually.','error');}
  });
  const ocrBtn=document.createElement('button'); ocrBtn.className='btn btn-ghost'; ocrBtn.innerHTML='<i class="fa-solid fa-file-circle-check"></i> OCR first';
  ocrBtn.addEventListener('click',()=>{navigate('#/tool/ocr');});
  actions.appendChild(btn); actions.appendChild(copyBtn); actions.appendChild(ocrBtn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- REDACT ---------- */
INITERS.redact = function(panel){
  let files=[], boxes=[], pdfDoc=null, pageNum=1, total=0, vp=null;
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];loadDoc();rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  const ed=document.createElement('div'); ed.className='pdf-editor'; ed.hidden=true;
  ed.innerHTML='<div class="pdf-editor__bar"><div class="pdf-editor__nav"><button type="button" data-a="p"><i class="fa-solid fa-chevron-left"></i></button><span id="rdPage">Page 1</span><button type="button" data-a="n"><i class="fa-solid fa-chevron-right"></i></button></div><div class="pdf-editor__tools"><input id="rdFind" type="text" placeholder="'+tt('Find text (all pages)...')+'" style="padding:6px 8px;border:1px solid var(--border);border-radius:8px" /><button type="button" data-a="find"><i class="fa-solid fa-magnifying-glass"></i> Find</button><button type="button" data-a="c"><i class="fa-solid fa-eraser"></i> Clear boxes</button><label style="display:inline-flex;align-items:center;gap:5px"><input type="checkbox" id="rdFlatten" checked /> Flatten (removes text)</label></div></div><div class="pdf-editor__stage" id="rdStage"><canvas id="rdCanvas"></canvas><div class="pdf-editor__layer" id="rdLayer"></div></div><p class="pdf-editor__tip">Drag on the page to draw a black redaction box</p>';
  panel.insertBefore(ed,panel.querySelector('.status'));
  const stage=ed.querySelector('#rdStage'), canvas=ed.querySelector('#rdCanvas'), layer=ed.querySelector('#rdLayer');
  function drawBoxes(){
    layer.innerHTML='';
    boxes.filter(b=>b.page===pageNum).forEach(b=>{
      const el=document.createElement('div'); el.className='redact-box';
      el.style.left=b.x+'px'; el.style.top=b.y+'px'; el.style.width=b.w+'px'; el.style.height=b.h+'px';
      layer.appendChild(el);
    });
  }
  async function renderPage(){
    const page=await pdfDoc.getPage(pageNum);
    const base=page.getViewport({scale:1});
    const sc=Math.min(1.6,Math.max(0.55,780/base.width));
    vp=page.getViewport({scale:sc});
    canvas.width=vp.width; canvas.height=vp.height;
    canvas.style.width=vp.width+'px'; canvas.style.height=vp.height+'px';
    stage.style.width=vp.width+'px'; stage.style.height=vp.height+'px';
    await page.render({canvasContext:canvas.getContext('2d'),viewport:vp}).promise;
    ed.querySelector('#rdPage').textContent='Page '+pageNum+' / '+total;
    drawBoxes();
  }
  async function loadDoc(){
    try{
      if(pdfDoc){ try{ await pdfDoc.destroy(); }catch(e){} }
      pdfDoc=await pdfjsLib.getDocument({data:new Uint8Array(await files[0].arrayBuffer()),useWorkerFetch:false,isEvalSupported:false}).promise;
      total=pdfDoc.numPages; pageNum=1; boxes=[]; ed.hidden=false;
      await renderPage();
      setStatus(panel,'Drag on the page to mark areas to redact.','success');
    }catch(e){friendlyError(panel,e);}
  }
  let drawing=null;
  stage.addEventListener('pointerdown',e=>{
    if(e.target.closest('.redact-box')) return;
    const r=stage.getBoundingClientRect();
    drawing={x:e.clientX-r.left+stage.scrollLeft,y:e.clientY-r.top+stage.scrollTop};
  });
  window.addEventListener('pointermove',e=>{
    if(!drawing) return;
    const r=stage.getBoundingClientRect();
    const x=e.clientX-r.left+stage.scrollLeft, y=e.clientY-r.top+stage.scrollTop;
    drawing.w=Math.abs(x-drawing.x); drawing.h=Math.abs(y-drawing.y);
    let b=layer.querySelector('.redact-box--live');
    if(!b){ b=document.createElement('div'); b.className='redact-box redact-box--live'; layer.appendChild(b); }
    b.style.left=Math.min(drawing.x,x)+'px'; b.style.top=Math.min(drawing.y,y)+'px';
    b.style.width=drawing.w+'px'; b.style.height=drawing.h+'px';
  });
  window.addEventListener('pointerup',()=>{
    if(!drawing) return;
    const live=layer.querySelector('.redact-box--live'); if(live) live.remove();
    if(drawing.w>5 && drawing.h>5){
      const r=stage.getBoundingClientRect();
      const bx=Math.min(drawing.x,drawing.x+(drawing.w||0)),by=Math.min(drawing.y,drawing.y+(drawing.h||0));
      boxes.push({page:pageNum,x:bx,y:by,w:drawing.w,h:drawing.h,
        xr:bx/vp.width,yr:by/vp.height,wr:drawing.w/vp.width,hr:drawing.h/vp.height});
      drawBoxes();
    }
    drawing=null;
  });
  ed.querySelectorAll('[data-a]').forEach(b=>b.addEventListener('click',()=>{
    const a=b.dataset.a;
    if(a==='p' && pageNum>1){pageNum--;renderPage();}
    else if(a==='n' && pageNum<total){pageNum++;renderPage();}
    else if(a==='c'){boxes=[];drawBoxes();}
    else if(a==='find'){
      const q=(ed.querySelector('#rdFind').value||'').trim().toLowerCase();
      if(!q){setStatus(panel,'Type text to find first.','error');return;}
      (async()=>{
        try{
          boxes=boxes.filter(b=>!b.found);
          let n=0, firstPage=0;
          for(let pg=1;pg<=total;pg++){
            const page=await pdfDoc.getPage(pg), base=page.getViewport({scale:1});
            const tc=await page.getTextContent();
            const sc=Math.min(1.6,Math.max(0.55,780/base.width));
            const W=base.width*sc, H=base.height*sc;
            tc.items.forEach(it=>{
              if(!it.str||it.str.toLowerCase().indexOf(q)<0)return;
              const x=it.transform[4],y=it.transform[5];
              const w=it.width||(it.str.length*(it.height||10)*0.5),h=it.height||10;
              const bx=x*sc,by=(base.height-y-h)*sc,bw=w*sc,bh=h*sc;
              boxes.push({page:pg,x:bx,y:by,w:bw,h:bh,found:true,
                xr:bx/W,yr:by/H,wr:bw/W,hr:bh/H});
              if(!n) firstPage=pg;
              n++;
            });
          }
          if(n&&firstPage!==pageNum){ pageNum=firstPage; await renderPage(); }
          else drawBoxes();
          setStatus(panel,n?n+' match(es) marked across all '+total+' page(s).':'No matches found in this PDF.',n?'success':'info');
        }catch(e){friendlyError(panel,e);}
      })();
    }
  }));
  rerender();
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-eye-slash"></i> Apply redactions';
  btn.addEventListener('click',async()=>{
    if(!boxes.length){setStatus(panel,'Draw at least one redaction box.','error');return;}
    try{
      showProgress(panel,true);
      const {PDFDocument}=PDFLib;
      const src=await pdfjsLib.getDocument({data:new Uint8Array(await files[0].arrayBuffer()),useWorkerFetch:false,isEvalSupported:false}).promise;
      const flatten=!!ed.querySelector('#rdFlatten').checked;
      if(flatten){
        const out=await PDFDocument.create();
        const cv=document.createElement('canvas');
        for(let pno=1;pno<=src.numPages;pno++){
          const page=await src.getPage(pno);
          const base=page.getViewport({scale:1});
          const sc=1.5;
          const v=safeViewport(page,sc);
          cv.width=v.width; cv.height=v.height;
          const ctx=cv.getContext('2d');
          await page.render({canvasContext:ctx,viewport:v}).promise;
          boxes.filter(b=>b.page===pno).forEach(b=>{
            ctx.fillStyle='#000';
            ctx.fillRect(b.xr*cv.width,b.yr*cv.height,b.wr*cv.width,b.hr*cv.height);
          });
          const blob=await new Promise(res=>cv.toBlob(res,'image/jpeg',0.92));
          const img=await out.embedJpg(new Uint8Array(await blob.arrayBuffer()));
          const np=out.addPage([base.width,base.height]);
          np.drawImage(img,{x:0,y:0,width:base.width,height:base.height});
          setProgress(panel,pno/src.numPages*100);
        }
        const saved=await out.save();
        try{ await src.destroy(); }catch(e){}
        offerDownload(panel,new Blob([saved],{type:'application/pdf'}),'redacted.pdf');
        setStatus(panel,'Redacted '+boxes.length+' area(s) — pages flattened, no selectable text remains.','success');
      }else{
        const doc=await PDFDocument.load(new Uint8Array(await files[0].arrayBuffer()));
        for(const b of boxes){
          const page=doc.getPage(Math.min(b.page-1,doc.getPageCount()-1));
          const {width,height}=page.getSize();
          page.drawRectangle({x:b.xr*width,y:height-(b.yr+b.hr)*height,width:b.wr*width,height:b.hr*height,color:PDFLib.rgb(0,0,0)});
        }
        offerDownload(panel,new Blob([await doc.save()],{type:'application/pdf'}),'redacted.pdf');
        setStatus(panel,'Overlay-only mode — text is still selectable underneath. Use Flatten for real redaction.','info');
      }
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- PDF FORMS ---------- */
INITERS['pdf-forms'] = function(panel){
  let files=[], doc=null, fieldEls=[];
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];rerender();loadForm();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();
  const formBox=document.createElement('div'); formBox.className='form-fields'; formBox.hidden=true;
  panel.insertBefore(formBox,panel.querySelector('.status'));
  async function loadForm(){
    formBox.innerHTML='<p class="muted">Reading form fields…</p>';
    try{
      const {PDFDocument}=PDFLib;
      doc=await PDFDocument.load(new Uint8Array(await files[0].arrayBuffer()));
      const form=doc.getForm();
      const fields=form.getFields();
      fieldEls=[]; formBox.innerHTML='';
      if(!fields.length){ formBox.innerHTML='<p class="muted">This PDF has no fillable form fields.</p>'; formBox.hidden=false; return; }
      fields.forEach((f,i)=>{
        const name=f.getName();
        const wrap=document.createElement('div'); wrap.className='field';
        const label=document.createElement('label'); label.textContent=name; wrap.appendChild(label);
        let input;
        if(typeof f.isChecked==='function'){
          input=document.createElement('input'); input.type='checkbox';
          try{ input.checked=f.isChecked(); }catch(e){}
        } else if(typeof f.getOptions==='function'&&typeof f.select==='function'){
          input=document.createElement('select');
          let opts=[]; try{ opts=f.getOptions()||[]; }catch(e){}
          opts.forEach(o=>{ const op=document.createElement('option'); op.value=o; op.textContent=o||'(blank)'; input.appendChild(op); });
          try{ input.value=f.getSelected()||opts[0]||''; }catch(e){}
        } else {
          input=document.createElement('input'); input.type='text';
          try{ input.value=f.getText()||''; }catch(e){}
        }
        input.dataset.index=String(i); wrap.appendChild(input); formBox.appendChild(wrap);
        fieldEls.push(input);
      });
      formBox.hidden=false;
      setStatus(panel,'Found '+fields.length+' form field(s).','success');
    }catch(e){ friendlyError(panel,e); }
  }
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-square-check"></i> Save filled form';
  btn.addEventListener('click',async()=>{
    if(!doc){setStatus(panel,'Select a PDF first.','error');return;}
    try{
      showProgress(panel,true);
      const form=doc.getForm(), fields=form.getFields();
      fieldEls.forEach((el,i)=>{
        const f=fields[i];
        if(el.type==='checkbox'){
          if(el.checked) f.check();
          else f.uncheck();
          if(el.checked && f.acroField && !f.isChecked()){
            try{ const on=f.acroField.getOnValue(); f.acroField.setValue(on||PDFLib.PDFName.of('Yes')); }catch(e){}
          }
        }
        else if(el.tagName==='SELECT'){ try{ f.select(el.value); }catch(e){} }
        else { try{ f.setText(el.value); }catch(e){} }
      });
      try{ form.updateFieldAppearances(); }catch(e){}
      offerDownload(panel,new Blob([await doc.save()],{type:'application/pdf'}),'filled-form.pdf');
      setStatus(panel,'Form saved!','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- OCR PDF ---------- */
INITERS.ocr = function(panel){
  let files=[], extracted=[];
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){
    renderFileList(list,files,rerender);
    const p=panel.querySelector('.translate-preview'); if(p) p.hidden=true;
  }
  rerender();
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML='<div class="field"><label for="ocrLang">Language</label><select id="ocrLang">'
    +'<option value="eng">English</option><option value="spa">Español</option><option value="fra">Français</option>'
    +'<option value="deu">Deutsch</option><option value="ita">Italiano</option><option value="por">Português</option>'
    +'<option value="hin">हिन्दी</option><option value="ben">বাংলা</option><option value="ara">العربية</option><option value="rus">Русский</option></select></div>'
    +'<div class="field"><label for="ocrScale">Render scale</label><select id="ocrScale"><option value="1.5">1.5× (fast)</option><option value="1.8" selected>1.8× (balanced)</option><option value="2.5">2.5× (accurate)</option></select></div>'
    +'<div class="field"><label for="ocrOut">Output</label><select id="ocrOut"><option value="pdf">Searchable PDF + text</option><option value="txt">Text only (.txt)</option></select></div>'
    +'<div class="field"><label for="ocrPages">Pages</label><input id="ocrPages" placeholder="All (e.g. 1-3,5)" /></div>';
  panel.insertBefore(opts,panel.querySelector('.status'));
  const prev=document.createElement('div'); prev.className='translate-preview'; prev.hidden=true;
  prev.innerHTML='<label style="font-size:13px;font-weight:700">Recognized text</label><textarea id="ocrPreview" rows="8" readonly></textarea>';
  panel.insertBefore(prev,panel.querySelector('.status'));
  function b64Bytes(dataUrl){
    const b=atob(dataUrl.split(',')[1]); const u=new Uint8Array(b.length);
    for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i); return u;
  }
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-file-circle-check"></i> Run OCR';
  btn.addEventListener('click',async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    const ctl=taskController(panel,btn); ctl.start();
    try{ setProgress(panel,5);
      await ensureLib('Tesseract');
      setStatus(panel,'OCR is loading… the first run may take a moment.','info');
      const lang=panel.querySelector('#ocrLang').value;
      const scale=parseFloat(panel.querySelector('#ocrScale').value)||1.8;
      const outMode=panel.querySelector('#ocrOut').value;
      const pdf=await pdfjsLib.getDocument({data:new Uint8Array(await files[0].arrayBuffer()),useWorkerFetch:false,isEvalSupported:false}).promise;
      const wanted=parseRanges(panel.querySelector('#ocrPages').value.trim(),pdf.numPages).flat();
      extracted=[];
      const canvas=document.createElement('canvas');
      for(const [pi,n] of wanted.entries()){
        ctl.check();
        const page=await pdf.getPage(n);
        const base=page.getViewport({scale:1});
        const vp=safeViewport(page,scale);
        canvas.width=vp.width; canvas.height=vp.height;
        await page.render({canvasContext:canvas.getContext('2d'),viewport:vp}).promise;
        const r=await Tesseract.recognize(canvas,lang,{
          logger:m=>{ if(m.status==='recognizing text') setProgress(panel,5+75*((pi+(m.progress||0))/wanted.length)); }
        });
        // Store this page's own rendered image before moving to the next page.
        extracted.push({n,w:base.width,h:base.height,scaleX:base.width/vp.width,jpg:canvas.toDataURL('image/jpeg',0.85),words:r.data.words||[],text:r.data.text||''});
      }
      try{ await pdf.destroy(); }catch(e){}
      const allText=extracted.map(p=>'--- Page '+p.n+' ---\n'+p.text).join('\n\n');
      prev.hidden=false; prev.querySelector('#ocrPreview').value=allText;
      const {PDFDocument,StandardFonts}=PDFLib;
      const out=await PDFDocument.create();
      const font=await embedUnicodeFont(out,allText);
      if(outMode==='txt'){
        offerDownload(panel,new Blob([allText],{type:'text/plain'}),'ocr-text.txt');
      }else{
        for(const pg of extracted){
          const p=out.addPage([pg.w,pg.h]);
          const img=await out.embedJpg(b64Bytes(pg.jpg));
          p.drawImage(img,{x:0,y:0,width:pg.w,height:pg.h});
          const scaleX=pg.scaleX||1;
          for(const word of (pg.words||[])){
            const b=word.bbox||{}, x=(b.x0||0)*scaleX, y=pg.h-(b.y1||0)*scaleX;
            const size=Math.max(6,Math.min(14,((b.y1||0)-(b.y0||0))*scaleX));
            try{ p.drawText(word.text||'',{x,y,size,font,opacity:0}); }catch(e){ /* glyph not in Helvetica */ }
          }
          setProgress(panel,80+20*(extracted.indexOf(pg)+1)/extracted.length);
        }
        offerDownload(panel,new Blob([await out.save()],{type:'application/pdf'}),'ocr.pdf');
      }
      setProgress(panel,100);
      setStatus(panel,'OCR complete — '+extracted.length+' page(s) processed.','success');
    }catch(e){friendlyError(panel,e);}
    finally{ctl.done();}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

/* ---------- TRANSLATE PDF ---------- */
INITERS.translate = function(panel){
  const LANGS=[
    ['auto','Auto detect'],['en','English'],['bn','বাংলা'],['hi','हिन्दी'],['es','Español'],
    ['fr','Français'],['de','Deutsch'],['pt','Português'],['it','Italiano'],['ru','Русский'],
    ['ar','العربية'],['zh-CN','中文（简体）'],['ja','日本語'],['ko','한국어'],['ur','اردو'],
    ['tr','Türkçe'],['vi','Tiếng Việt'],['th','ไทย'],['id','Bahasa Indonesia'],['ms','Bahasa Melayu'],
    ['nl','Nederlands'],['pl','Polski'],['sv','Svenska'],['da','Dansk'],['fi','Suomi'],
    ['el','Ελληνικά'],['he','עברית'],['fa','فارسی'],['ta','தமிழ்'],['te','తెలుగు'],
    ['mr','मराठी'],['gu','ગુજરાતી'],['pa','ਪੰਜਾਬੀ']
  ];
  const optList=(skipAuto)=>LANGS.filter(l=>!skipAuto||l[0]!=='auto').map(l=>`<option value="${l[0]}">${l[1]}</option>`).join('');
  let files=[],raw='',job=0,changeTimer=null;
  const translationCache=new Map();

  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];rerender();extract();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){
    renderFileList(list,files,rerender);
    const p=panel.querySelector('.translate-preview'); if(p) p.hidden=true;
  }
  rerender();

  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML=`<div class="field"><label for="trFrom">From</label><select id="trFrom">${optList(false)}</select></div>
    <div class="field"><label for="trTo">To</label><select id="trTo">${optList(true)}</select></div>
    <div class="field"><label for="trProvider">Translation engine</label><select id="trProvider"><option value="auto" selected>Auto (best available)</option><option value="google">GoogleTranslate (best quality)</option><option value="mymemory">MyMemory (fallback)</option></select></div>
    <div class="field"><label for="trFmt">Download as</label><select id="trFmt">
      <option value="docx">Word document (.docx)</option>
      <option value="pdf">PDF document</option>
      <option value="txt">Plain text (.txt)</option>
      <option value="html">Web page (.html)</option>
    </select></div>
    <div class="field"><label>&nbsp;</label><button type="button" class="btn btn-ghost" id="trSwap"><i class="fa-solid fa-arrows-left-right"></i> Swap</button></div>`;
  panel.insertBefore(opts,panel.querySelector('.status'));
  opts.querySelector('#trTo').value='bn';
  const note=document.createElement('div'); note.className='tool-note tool-note--online';
  note.innerHTML='<i class="fa-solid fa-cloud"></i> Online service: the extracted text is sent to a third-party translation service only after you agree. Your PDF file is never uploaded.';
  panel.insertBefore(note,panel.querySelector('.status'));

  const prev=document.createElement('div'); prev.className='translate-preview'; prev.hidden=true;
  prev.innerHTML='<div class="field"><label>Extracted text</label><textarea id="trText" rows="5" readonly></textarea></div>'
    +'<div class="field"><label>Live translation <small id="trMeta" style="color:var(--muted);font-weight:400"></small></label><textarea id="trOut" rows="9" readonly placeholder="Translation appears here as soon as the PDF is read..."></textarea></div>'
    +'<div class="field" id="trSideWrap" style="grid-column:1/-1;display:none"><label>Side-by-side comparison</label><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div id="trLeft" style="white-space:pre-wrap;max-height:340px;overflow:auto;padding:12px;border:1px solid var(--border);border-radius:10px;font-size:13px;line-height:1.6"></div><div id="trRight" style="white-space:pre-wrap;max-height:340px;overflow:auto;padding:12px;border:1px solid var(--border);border-radius:10px;font-size:13px;line-height:1.6"></div></div></div>';
  panel.insertBefore(prev,panel.querySelector('.status'));

  function label(code){ const l=LANGS.find(x=>x[0]===code); return l?l[1]:code; }

  async function extract(){
    try{
      setStatus(panel,'Reading PDF…','info');
      const bytes=new Uint8Array(await files[0].arrayBuffer());
      if(isEncryptedPdf(bytes)){ unlockRequired(panel,files[0].name); return; }
      pdf=await pdfjsLib.getDocument({data:bytes,useWorkerFetch:false,isEvalSupported:false}).promise;
      const parts=[];
      for(let n=1;n<=pdf.numPages;n++){
        const tc=await (await pdf.getPage(n)).getTextContent();
        const rows=[];
        for(const it of tc.items){
          if(!it.str||!it.str.trim()) continue;
          const tr=it.transform||[1,0,0,1,0,0];
          const size=Math.max(6,Math.hypot(tr[2],tr[3])||it.height||10);
          const x=tr[4], y=tr[5];
          const w=Math.max(0,it.width||it.str.length*size*0.5);
          let r=rows.find(r=>Math.abs(r.y-y)<=Math.max(r.size||size,size)*0.55);
          if(!r){ r={y,size,items:[]}; rows.push(r); }
          r.items.push({x,y,size,w,text:it.str});
          if(size>r.size) r.size=size;
        }
        rows.sort((a,b)=>b.y-a.y);
        const pageText=rows.map(r=>{
          const sorted=r.items.slice().sort((a,b)=>a.x-b.x);
          let text='',prev=null;
          for(const it of sorted){
            const gap=prev?it.x-(prev.x+prev.w):0;
            if(prev&&gap>Math.max(0.6,Math.min(prev.size,it.size)*0.14)&&!/\s$/.test(text)&&!/^\s/.test(it.text)) text+=' ';
            text+=it.text;
            prev=it;
          }
          return text.replace(/\s+/g,' ').trim();
        }).filter(Boolean).join('\n');
        parts.push(pageText);
      }
      try{ await pdf.destroy(); }catch(e){}
      raw=parts.map(p=>p.trim()).filter(Boolean).join('\n\n');
      prev.hidden=!raw;
      prev.querySelector('#trText').value=raw;
      if(!raw){ setStatus(panel,'No readable text found. Use OCR PDF first for scanned files.','error'); return; }
      setStatus(panel,'Text extracted from '+pdf.numPages+' page(s). Click “Translate text” to send it online.','info');
    }catch(e){ friendlyError(panel,e); }
  }

  /* Group by paragraph; split long paragraphs on sentence boundaries. */
  function makeChunks(text){
    const groups=[];
    for(const para of text.split(/\n{2,}/)){
      const p=para.replace(/\s*\n\s*/g,' ').trim();
      if(!p)continue;
      const parts=[]; let cur='';
      for(const s of p.split(/(?<=[.!?।])\s+/)){
        if((cur+' '+s).length>450&&cur){ parts.push(cur); cur=s; }
        else cur=cur?cur+' '+s:s;
      }
      if(cur)parts.push(cur);
      groups.push(parts.length?parts:[p]);
    }
    return groups;
  }

  async function translateText(text,from,to,provider){
    const key=(provider||'auto')+'|'+from+'|'+to+'|'+text;
    if(translationCache.has(key)) return {text:translationCache.get(key),ok:true};
    let result=null;
    try{
      if(provider==='mymemory') throw new Error('skipped');
      for(let a=0;a<2&&!result;a++){
        try{
          const u='https://translate.googleapis.com/translate_a/single?client=gtx&sl='+encodeURIComponent(from)+'&tl='+encodeURIComponent(to)+'&dt=t&q='+encodeURIComponent(text);
          const r=await fetch(u); if(!r.ok)throw new Error('HTTP '+r.status);
          const j=await r.json();
          const t=(j[0]||[]).map(x=>x[0]||'').join('').trim();
          if(t)result=t;
        }catch(e){}
        if(!result)await new Promise(r=>setTimeout(r,350));
      }
    }catch(e){}
    if(!result){
      try{
        const u='https://api.mymemory.translated.net/get?q='+encodeURIComponent(text)+'&langpair='+encodeURIComponent((from==='auto'?'en':from)+'|'+to);
        const r=await fetch(u); const j=await r.json();
        const t=j.responseData&&j.responseData.translatedText;
        if(t&&!/MYMEMORY WARNING|INVALID|QUERY LENGTH/i.test(t))result=t;
      }catch(e){}
    }
    if(result){
      if(result!==text) translationCache.set(key,result);
      return {text:result,ok:true};
    }
    return {text,ok:false};
  }

  function hasConsent(){ try{ return sessionStorage.getItem('ocTranslateConsent')==='yes'; }catch(e){ return false; } }
  function requestConsent(done){
    if(hasConsent()){ done(); return; }
    const wrap=document.createElement('div'); wrap.className='oc-consent-modal';
    wrap.setAttribute('role','dialog'); wrap.setAttribute('aria-modal','true');
    wrap.innerHTML='<div class="oc-consent-backdrop"></div><div class="oc-consent-dialog">'
      +'<div class="oc-consent-icon"><i class="fa-solid fa-cloud-arrow-up"></i></div><h2>Send text online?</h2>'
      +'<p>Translate PDF uses an online translation service. The text extracted from your PDF will be sent to that service. Your PDF file itself is never uploaded. Nothing is sent until you agree.</p>'
      +'<div class="actions"><button class="btn btn-primary" type="button" data-act="agree">Agree and translate</button><button class="btn btn-ghost" type="button" data-act="cancel">Cancel</button></div></div>';
    document.body.appendChild(wrap);
    let closed=false;
    const close=()=>{ if(closed)return; closed=true; document.removeEventListener('keydown',onKey); wrap.remove(); };
    const onKey=e=>{
      if(e.key==='Escape'){ close(); setStatus(panel,'Translation cancelled — nothing was sent.','info'); return; }
      if(e.key==='Tab'){
        const btns=[...wrap.querySelectorAll('button')], i=btns.indexOf(document.activeElement);
        if(btns.length){ e.preventDefault(); btns[(i+(e.shiftKey?-1:1)+btns.length)%btns.length].focus(); }
      }
    };
    document.addEventListener('keydown',onKey);
    wrap.querySelector('[data-act="agree"]').addEventListener('click',()=>{ try{sessionStorage.setItem('ocTranslateConsent','yes');}catch(e){} close(); if(consentNote)consentNote.hidden=false; done(); });
    wrap.querySelector('[data-act="cancel"]').addEventListener('click',()=>{ close(); setStatus(panel,'Translation cancelled — nothing was sent.','info'); });
    wrap.querySelector('.oc-consent-backdrop').addEventListener('click',close);
    wrap.querySelector('[data-act="agree"]').focus();
  }
  function translateWithConsent(){
    if(!raw){ setStatus(panel,'Upload a PDF with readable text first.','error'); return; }
    requestConsent(()=>translateLive());
  }

  async function translateLive(){
    if(!raw)return Promise.resolve();
    const my=++job;
    const from=panel.querySelector('#trFrom').value, to=panel.querySelector('#trTo').value;
    const outBox=prev.querySelector('#trOut');
    if(from===to){
      outBox.value=raw;
      prev.querySelector('#trMeta').textContent='(same language — original text)';
      prev.querySelector('#trLeft').textContent=raw;
      prev.querySelector('#trRight').textContent=raw;
      setStatus(panel,'Source and target language are the same.','info');
      return;
    }
    const groups=makeChunks(raw);
    const flat=[];
    groups.forEach((g,gi)=>g.forEach((t,pi)=>flat.push({t,gi,pi})));
    const done=groups.map(g=>new Array(g.length).fill(null));
    const rebuild=()=>done.map(arr=>arr.filter(Boolean).join(' ')).filter(Boolean).join('\n\n');
    prev.hidden=false;
    outBox.value='';
    prev.querySelector('#trLeft').textContent=raw;
    prev.querySelector('#trRight').textContent='';
    prev.querySelector('#trMeta').textContent='('+label(from)+' → '+label(to)+', '+flat.length+' segments)';
    showProgress(panel,true);
    setStatus(panel,'Translating live preview…','info');
    let cursor=0, finished=0, failed=0;
    async function worker(){
      while(cursor<flat.length&&my===job){
        const idx=cursor++;
        const item=flat[idx];
        const res=await translateText(item.t,from,to,panel.querySelector('#trProvider').value||'auto');
        if(my!==job)return;
        if(!res.ok) failed++;
        done[item.gi][item.pi]=res.text;
        finished++;
        const built=rebuild();
        outBox.value=built;
        prev.querySelector('#trRight').textContent=built;
        setProgress(panel,Math.round(finished/flat.length*100));
      }
    }
    await Promise.all([worker(),worker(),worker()]);
    if(my!==job)return;
    showProgress(panel,false);
    if(failed>=flat.length){
      outBox.value='';
      prev.querySelector('#trRight').textContent='';
      setStatus(panel,'Translation service could not be reached. Nothing was changed — check your connection or try the MyMemory engine.','error');
      return;
    }
    if(failed){
      setStatus(panel,'Some segments could not be translated — the rest stay in the original language.','info');
    }else{
      setStatus(panel,'Live translation ready — choose a format and download.','success');
    }
    if(runBtn) runBtn.innerHTML='<i class="fa-solid fa-rotate"></i> Translate again';
  }

  async function buildOutput(fmt,result,to){
    const rtl=/^(ar|ur|fa|he)$/.test(to);
    const paras=result.split(/\n{2,}/).map(s=>s.trim()).filter(Boolean);
    if(fmt==='txt'){
      offerDownload(panel,new Blob([result],{type:'text/plain;charset=utf-8'}),'translated.txt');
    }else if(fmt==='html'){
      const body=paras.map(p=>'<p>'+escapeHtml(p)+'</p>').join('\n');
      const html='<!DOCTYPE html><html lang="'+to+'" dir="'+(rtl?'rtl':'ltr')+'"><head><meta charset="utf-8"><title>Translated document</title><style>body{font-family:system-ui,sans-serif;max-width:760px;margin:40px auto;padding:0 20px;line-height:1.7}</style></head><body>'+body+'</body></html>';
      offerDownload(panel,new Blob([html],{type:'text/html;charset=utf-8'}),'translated.html');
    }else if(fmt==='docx'){
      await ensureLib('docx');
      const {Document,Packer,Paragraph,TextRun}=window.docx;
      const children=paras.map(p=>new Paragraph({bidirectional:rtl,children:[new TextRun({text:p,bidirectional:rtl})]}));
      const blob=await Packer.toBlob(new Document({sections:[{children}]}));
      offerDownload(panel,blob,'translated.docx');
    }else{
      const {PDFDocument,rgb}=PDFLib;
      const doc=await PDFDocument.create();
      const PW=595,PH=842;
      if(!unicodeFontKey(result)&&/[^\x00-\x7F]/.test(result))
        throw new Error('PDF output is not available for this language. Download as DOCX, HTML or TXT instead.');
      const font=await embedUnicodeFont(doc,result);
      const size=20, lineH=30;
      const wrap=(text,maxW)=>{
        const out=[]; let line='';
        for(const word of text.split(/\s+/)){
          const test=line?line+' '+word:word;
          if(font.widthOfTextAtSize(test,size)>maxW&&line){out.push(line);line=word;}
          else line=test;
        }
        if(line)out.push(line);
        return out;
      };
      let page=doc.addPage([PW,PH]);
      let y=PH-64;
      for(const para of paras){
        for(const line of wrap(para,PW-90)){
          if(y<64){ page=doc.addPage([PW,PH]); y=PH-64; }
          const w=font.widthOfTextAtSize(line,size);
          page.drawText(line,{x:rtl?PW-45-w:45,y,size,font,color:rgb(0,0,0)});
          y-=lineH;
        }
        y-=16;
      }
      offerDownload(panel,new Blob([await doc.save()],{type:'application/pdf'}),'translated.pdf');
    }
  }

  const consentNote=document.createElement('div'); consentNote.className='file-hint'; consentNote.hidden=!hasConsent();
  consentNote.textContent='Consent granted for this session — extracted text may be sent online when you translate.';
  panel.insertBefore(consentNote,panel.querySelector('.actions')||panel.querySelector('.status'));
  const actions=document.createElement('div'); actions.className='actions';
  const runBtn=document.createElement('button'); runBtn.className='btn btn-primary'; runBtn.innerHTML='<i class="fa-solid fa-language"></i> Translate text';
  runBtn.addEventListener('click',translateWithConsent);
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-download"></i> Download translation';
  btn.addEventListener('click',async()=>{
    const result=prev.querySelector('#trOut').value;
    if(!result){setStatus(panel,'Translate the text first.','error');return;}
    try{
      showProgress(panel,true);
      const fmt=panel.querySelector('#trFmt').value;
      const to=panel.querySelector('#trTo').value;
      await buildOutput(fmt,result,to);
      setStatus(panel,'Downloaded '+fmt.toUpperCase()+' translation.','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  const copyBtn=document.createElement('button'); copyBtn.className='btn btn-ghost'; copyBtn.innerHTML='<i class="fa-solid fa-copy"></i> Copy text';
  copyBtn.addEventListener('click',async()=>{
    const v=prev.querySelector('#trOut').value;
    if(!v){setStatus(panel,'Nothing to copy yet.','error');return;}
    try{await navigator.clipboard.writeText(v);toast('Translation copied','success');}
    catch(e){
      const ta=prev.querySelector('#trOut'); ta.focus(); ta.select();
      let ok=false; try{ ok=document.execCommand('copy'); }catch(err){}
      setStatus(panel,ok?'Translation copied.':'Clipboard blocked — text selected, press Ctrl+C.','info');
    }
  });
  const viewBtn=document.createElement('button'); viewBtn.className='btn btn-ghost'; viewBtn.innerHTML='<i class="fa-solid fa-columns"></i> Side-by-side';
  let sideShown=false;
  viewBtn.addEventListener('click',()=>{
    sideShown=!sideShown;
    prev.querySelector('#trSideWrap').style.display=sideShown?'':'none';
    const fields=prev.querySelectorAll(':scope > .field');
    fields[0].style.display=sideShown?'none':'';
    fields[1].style.display=sideShown?'none':'';
    viewBtn.innerHTML=sideShown?'<i class="fa-solid fa-columns"></i> Single view':'<i class="fa-solid fa-columns"></i> Side-by-side';
  });
  actions.appendChild(runBtn); actions.appendChild(btn); actions.appendChild(copyBtn); actions.appendChild(viewBtn);
  panel.insertBefore(actions,panel.querySelector('.status'));

  opts.querySelector('#trSwap').addEventListener('click',()=>{
    const a=panel.querySelector('#trFrom'),b=panel.querySelector('#trTo');
    if(a.value==='auto')a.value='en';
    const v=a.value; a.value=b.value; b.value=v;
    if(raw&&hasConsent())translateLive();
  });
  ['trFrom','trTo'].forEach(id=>panel.querySelector('#'+id).addEventListener('change',()=>{
    clearTimeout(changeTimer);
    changeTimer=setTimeout(()=>{if(raw&&hasConsent())translateLive();},250);
  }));
};

INITERS.metadata = function(panel){
  let files=[], doc=null;
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];load();rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML=`
    <div class="field"><label for="mdTitle">Title</label><input id="mdTitle" /></div>
    <div class="field"><label for="mdAuthor">Author</label><input id="mdAuthor" /></div>
    <div class="field"><label for="mdSubject">Subject</label><input id="mdSubject" /></div>
    <div class="field"><label for="mdKeywords">Keywords</label><input id="mdKeywords" placeholder="comma,separated" /></div>
    <div class="field"><label for="mdCreator">Creator</label><input id="mdCreator" /></div>`;
  panel.insertBefore(opts,panel.querySelector('.status'));
  async function load(){
    try{
      const {PDFDocument}=PDFLib;
      doc=await PDFDocument.load(new Uint8Array(await files[0].arrayBuffer()));
      opts.querySelector('#mdTitle').value=doc.getTitle()||'';
      opts.querySelector('#mdAuthor').value=doc.getAuthor()||'';
      opts.querySelector('#mdSubject').value=doc.getSubject()||'';
      opts.querySelector('#mdKeywords').value=(doc.getKeywords()||[]).join(', ');
      opts.querySelector('#mdCreator').value=doc.getCreator()||'';
      setStatus(panel,'Metadata loaded. Edit and apply.','success');
    }catch(e){friendlyError(panel,e);}
  }
  rerender();
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-tags"></i> Save metadata';
  btn.addEventListener('click',async()=>{
    if(!doc){setStatus(panel,'Select a PDF first.','error');return;}
    try{
      showProgress(panel,true);
      doc.setTitle(opts.querySelector('#mdTitle').value);
      doc.setAuthor(opts.querySelector('#mdAuthor').value);
      doc.setSubject(opts.querySelector('#mdSubject').value);
      doc.setKeywords(opts.querySelector('#mdKeywords').value.split(',').map(s=>s.trim()).filter(Boolean));
      doc.setCreator(opts.querySelector('#mdCreator').value);
      doc.setModificationDate(new Date());
      offerDownload(panel,new Blob([await doc.save()],{type:'application/pdf'}),'metadata.pdf');
      setStatus(panel,'Metadata saved!','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  const stripBtn=document.createElement('button'); stripBtn.className='btn btn-ghost'; stripBtn.innerHTML='<i class="fa-solid fa-eraser"></i> Strip all metadata';
  stripBtn.addEventListener('click',async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    try{
      showProgress(panel,true);
      const {PDFDocument,PDFName}=PDFLib;
      const clean=await PDFDocument.load(new Uint8Array(await files[0].arrayBuffer()),{ignoreEncryption:true});
      ['setTitle','setAuthor','setSubject','setCreator','setProducer'].forEach(m=>{try{clean[m]('');}catch(e){}});
      try{clean.setKeywords([]);}catch(e){}
      try{clean.catalog.remove(PDFName.of('Metadata'));}catch(e){}
      offerDownload(panel,new Blob([await clean.save()],{type:'application/pdf'}),'metadata-stripped.pdf');
      setStatus(panel,'Metadata stripped from a fresh copy of the original.','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(stripBtn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

INITERS.flatten = function(panel){
  let files=[];
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-clone"></i> Flatten PDF';
  btn.addEventListener('click',async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    try{
      showProgress(panel,true);
      const {PDFDocument}=PDFLib;
      const doc=await PDFDocument.load(new Uint8Array(await files[0].arrayBuffer()));
      try{ doc.getForm().flatten(); }catch(e){}
      offerDownload(panel,new Blob([await doc.save()],{type:'application/pdf'}),'flattened.pdf');
      setStatus(panel,'Flattened!','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

INITERS.grayscale = function(panel){
  let files=[];
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML='<div class="field"><label for="gsScale">Render quality (page size is preserved)</label><select id="gsScale"><option value="1.5">1.5x</option><option value="2" selected>2x</option><option value="3">3x</option></select></div>';
  panel.insertBefore(opts,panel.querySelector('.status'));
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-circle-half-stroke"></i> Convert to grayscale';
  btn.addEventListener('click',async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    try{
      showProgress(panel,true);
      const scale=parseFloat(panel.querySelector('#gsScale').value)||2;
      const {PDFDocument}=PDFLib;
      const pdf=await pdfjsLib.getDocument({data:new Uint8Array(await files[0].arrayBuffer()),useWorkerFetch:false,isEvalSupported:false}).promise;
      const doc=await PDFDocument.create();
      const cv=document.createElement('canvas');
      for(let n=1;n<=pdf.numPages;n++){
        const page=await pdf.getPage(n);
        const base=page.getViewport({scale:1});
        const vp=safeViewport(page,scale);
        cv.width=vp.width; cv.height=vp.height;
        const ctx=cv.getContext('2d');
        await page.render({canvasContext:ctx,viewport:vp}).promise;
        const d=ctx.getImageData(0,0,cv.width,cv.height);
        for(let i=0;i<d.data.length;i+=4){const g=Math.round(d.data[i]*0.299+d.data[i+1]*0.587+d.data[i+2]*0.114);d.data[i]=d.data[i+1]=d.data[i+2]=g;}
        ctx.putImageData(d,0,0);
        const blob=await new Promise(res=>cv.toBlob(res,'image/jpeg',0.9));
        const img=await doc.embedJpg(new Uint8Array(await blob.arrayBuffer()));
        const p=doc.addPage([base.width,base.height]);
        p.drawImage(img,{x:0,y:0,width:base.width,height:base.height});
        setProgress(panel,n/pdf.numPages*100);
      }
      offerDownload(panel,new Blob([await doc.save()],{type:'application/pdf'}),'grayscale.pdf');
      setStatus(panel,'Converted to grayscale!','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

INITERS['pdf-to-text'] = function(panel){
  let files=[];
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML='<div class="field"><label for="txtPages">Pages (blank = all)</label><input id="txtPages" placeholder="1,3,5-7" /></div>';
  panel.insertBefore(opts,panel.querySelector('.status'));
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-file-lines"></i> Extract text';
  btn.addEventListener('click',async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    try{
      showProgress(panel,true);
      const pdf=await pdfjsLib.getDocument({data:new Uint8Array(await files[0].arrayBuffer()),useWorkerFetch:false,isEvalSupported:false}).promise;
      const total=pdf.numPages;
      const raw=panel.querySelector('#txtPages').value.trim();
      const targets=raw?parseRanges(raw,total).flat().map(n=>n-1):[...Array(total).keys()];
      const out=[];
      for(const i of targets){
        const tc=await (await pdf.getPage(i+1)).getTextContent();
        out.push('--- Page '+(i+1)+' ---\n'+tc.items.map(it=>it.str).join(' ').replace(/\s+/g,' ').trim());
        setProgress(panel,(targets.indexOf(i)+1)/targets.length*100);
      }
      offerDownload(panel,new Blob([out.join('\n\n')],{type:'text/plain'}),'extracted.txt');
      setStatus(panel,'Extracted '+targets.length+' page(s)!','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

INITERS['pdf-to-csv'] = function(panel){
  let files=[];
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML='<div class="field"><label for="csvPages">Pages (blank = all)</label><input id="csvPages" placeholder="1,3,5-7" /></div><div class="field"><label for="csvGap">Column gap (px)</label><input id="csvGap" type="number" value="18" /></div>';
  panel.insertBefore(opts,panel.querySelector('.status'));
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-file-csv"></i> Convert to CSV';
  btn.addEventListener('click',async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    try{
      showProgress(panel,true);
      const pdf=await pdfjsLib.getDocument({data:new Uint8Array(await files[0].arrayBuffer()),useWorkerFetch:false,isEvalSupported:false}).promise;
      const total=pdf.numPages;
      const raw=panel.querySelector('#csvPages').value.trim();
      const targets=raw?parseRanges(raw,total).flat().map(n=>n-1):[...Array(total).keys()];
      const gap=parseInt(panel.querySelector('#csvGap').value)||18;
      const rows=[];
      for(const i of targets){
        const tc=await (await pdf.getPage(i+1)).getTextContent();
        const lines=[];
        for(const it of tc.items){
          if(!it.str.trim()) continue;
          const y=it.transform[5], x=it.transform[4];
          let line=lines.find(l=>Math.abs(l.y-y)<6);
          if(!line){line={y,items:[]};lines.push(line);}
          line.items.push({x,text:it.str.trim()});
        }
        lines.sort((a,b)=>b.y-a.y);
        for(const line of lines){
          line.items.sort((a,b)=>a.x-b.x);
          const cols=[];
          for(const it of line.items){
            if(cols.length && it.x-cols[cols.length-1].x>gap) cols.push(it);
            else if(!cols.length) cols.push(it);
            else cols[cols.length-1].text+=' '+it.text;
          }
          rows.push(cols.map(c=>'"'+c.text.replace(/"/g,'""')+'"').join(','));
        }
        setProgress(panel,(targets.indexOf(i)+1)/targets.length*100);
      }
      offerDownload(panel,new Blob([rows.join('\n')],{type:'text/csv'}),'extracted.csv');
      setStatus(panel,'Converted '+targets.length+' page(s) to CSV!','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

INITERS['add-blank'] = function(panel){
  let files=[];
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML=`
    <div class="field"><label for="abPos">Position</label><select id="abPos"><option value="end">End</option><option value="start">Start</option><option value="after">After page N</option><option value="before">Before page N</option></select></div>
    <div class="field"><label for="abN">Page number</label><input id="abN" type="number" value="1" min="1" /></div>
    <div class="field"><label for="abCount">How many</label><input id="abCount" type="number" value="1" min="1" max="50" /></div>
    <div class="field"><label for="abSize">Page size</label><select id="abSize"><option value="same">Same as document</option><option value="a4">A4</option><option value="letter">Letter</option></select></div>`;
  panel.insertBefore(opts,panel.querySelector('.status'));
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-file-circle-plus"></i> Add blank pages';
  btn.addEventListener('click',async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    try{
      showProgress(panel,true);
      const {PDFDocument}=PDFLib;
      const doc=await PDFDocument.load(new Uint8Array(await files[0].arrayBuffer()));
      const pos=panel.querySelector('#abPos').value;
      const n=parseInt(panel.querySelector('#abN').value)||1;
      const count=parseInt(panel.querySelector('#abCount').value)||1;
      const size=panel.querySelector('#abSize').value;
      const sizes={a4:[595.28,841.89],letter:[612,792]};
      let pw,ph;
      if(size==='same'){const p0=doc.getPage(0);pw=p0.getWidth();ph=p0.getHeight();}
      else [pw,ph]=sizes[size];
      const total=doc.getPageCount();
      let idx;
      if(pos==='start') idx=0;
      else if(pos==='end') idx=total;
      else if(pos==='after') idx=Math.min(n,total);
      else idx=Math.max(0,n-1);
      for(let i=0;i<count;i++) doc.insertPage(idx+i,[pw,ph]);
      offerDownload(panel,new Blob([await doc.save()],{type:'application/pdf'}),'blank-added.pdf');
      setStatus(panel,'Added '+count+' blank page(s).','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

INITERS['remove-blank'] = function(panel){
  let files=[];
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML='<div class="field"><label for="rbThresh">Threshold (0-255, higher = more sensitive)</label><input id="rbThresh" type="number" value="245" min="200" max="255" /></div><div class="field"><label for="rbMin">Min dark pixels to keep</label><input id="rbMin" type="number" value="50" min="0" /></div>';
  panel.insertBefore(opts,panel.querySelector('.status'));
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-file-circle-minus"></i> Remove blank pages';
  btn.addEventListener('click',async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    try{
      showProgress(panel,true);
      const pdf=await pdfjsLib.getDocument({data:new Uint8Array(await files[0].arrayBuffer()),useWorkerFetch:false,isEvalSupported:false}).promise;
      const thresh=parseInt(panel.querySelector('#rbThresh').value)||245;
      const minDark=parseInt(panel.querySelector('#rbMin').value)||50;
      const keep=[];
      const canvas=document.createElement('canvas');
      for(let n=1;n<=pdf.numPages;n++){
        const page=await pdf.getPage(n);
        const vp=page.getViewport({scale:0.5});
        canvas.width=vp.width; canvas.height=vp.height;
        const ctx=canvas.getContext('2d');
        await page.render({canvasContext:ctx,viewport:vp}).promise;
        const d=ctx.getImageData(0,0,canvas.width,canvas.height).data;
        let dark=0;
        for(let i=0;i<d.length;i+=4){ if(d[i]<thresh||d[i+1]<thresh||d[i+2]<thresh) dark++; }
        if(dark>minDark) keep.push(n-1);
        setProgress(panel,n/pdf.numPages*100);
      }
      const {PDFDocument}=PDFLib;
      const doc=await PDFDocument.load(new Uint8Array(await files[0].arrayBuffer()));
      const all=[...Array(doc.getPageCount()).keys()];
      const remove=all.filter(i=>!keep.includes(i)).sort((a,b)=>b-a);
      remove.forEach(i=>doc.removePage(i));
      offerDownload(panel,new Blob([await doc.save()],{type:'application/pdf'}),'blank-removed.pdf');
      setStatus(panel,'Removed '+remove.length+' blank page(s). Kept '+keep.length+'.','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

INITERS['resize-pages'] = function(panel){
  let files=[];
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML=`
    <div class="field"><label for="rpSize">Target size</label><select id="rpSize"><option value="a4">A4 (210×297mm)</option><option value="letter">Letter (8.5×11in)</option><option value="legal">Legal (8.5×14in)</option><option value="a3">A3 (297×420mm)</option></select></div>
    <div class="field"><label for="rpFit">Fit content</label><select id="rpFit"><option value="contain">Fit (keep aspect, centre)</option><option value="stretch">Stretch to fill</option></select></div>
    <div class="field"><label for="rpPages">Pages (blank = all)</label><input id="rpPages" placeholder="1,3,5-7" /></div>`;
  panel.insertBefore(opts,panel.querySelector('.status'));
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-expand"></i> Resize pages';
  btn.addEventListener('click',async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    const ctl=taskController(panel,btn); ctl.start();
    try{
      const {PDFDocument}=PDFLib;
      const src=await PDFDocument.load(new Uint8Array(await files[0].arrayBuffer()));
      const sizes={a4:[595.28,841.89],letter:[612,792],legal:[612,1008],a3:[841.89,1190.55]};
      const target=sizes[panel.querySelector('#rpSize').value];
      const fit=panel.querySelector('#rpFit').value;
      const pagesInput=panel.querySelector('#rpPages').value.trim();
      const total=src.getPageCount();
      const targets=pagesInput?new Set(parseRanges(pagesInput,total).flat().map(n=>n-1)):null;
      const out=await PDFDocument.create();
      for(let i=0;i<total;i++){
        ctl.check();
        const page=src.getPage(i);
        const pw=page.getWidth(), ph=page.getHeight();
        const [embedded]=await out.embedPages([page]);
        if(!targets||!targets.has(i)){
          const np=out.addPage([pw,ph]);
          np.drawPage(embedded,{x:0,y:0,width:pw,height:ph});
        } else {
          const [nw,nh]=target;
          const np=out.addPage([nw,nh]);
          if(fit==='stretch') np.drawPage(embedded,{x:0,y:0,width:nw,height:nh});
          else{
            const scale=Math.min(nw/pw,nh/ph), dw=pw*scale, dh=ph*scale;
            np.drawPage(embedded,{x:(nw-dw)/2,y:(nh-dh)/2,width:dw,height:dh});
          }
        }
        setProgress(panel,(i+1)/total*100);
      }
      offerDownload(panel,new Blob([await out.save()],{type:'application/pdf'}),'resized.pdf');
      const changed=targets?targets.size:total;
      setStatus(panel,'Resized '+changed+' page(s) to '+panel.querySelector('#rpSize').value.toUpperCase()+'.','success');
    }catch(e){friendlyError(panel,e);}
    finally{ctl.done();}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

INITERS['header-footer'] = function(panel){
  let files=[];
  const list=document.createElement('div'); list.className='file-list';
  createDropzone(panel,{accept:'application/pdf',multiple:false,onFiles:f=>{files=[f[0]];rerender();}});
  panel.insertBefore(list,panel.querySelector('.status'));
  function rerender(){ renderFileList(list,files,rerender); }
  rerender();
  const opts=document.createElement('div'); opts.className='options';
  opts.innerHTML=`
    <div class="field"><label for="hfH">Header text</label><input id="hfH" placeholder="Document title" /></div>
    <div class="field"><label for="hfF">Footer text</label><input id="hfF" placeholder="Page {n} of {total}" /></div>
    <div class="field"><label for="hfSize">Font size</label><input id="hfSize" type="number" value="10" /></div>
    <div class="field"><label for="hfColor">Color</label><select id="hfColor"><option value="0.3,0.3,0.3">Gray</option><option value="0,0,0">Black</option><option value="0.8,0,0">Red</option></select></div>
    <div class="field"><label for="hfPages">Pages (blank = all)</label><input id="hfPages" placeholder="1,3,5-7" /></div>
    <div class="field field--wide"><p class="file-hint">Use {n} for the page number and {total} for the page count.</p></div>`;
  panel.insertBefore(opts,panel.querySelector('.status'));
  const actions=document.createElement('div'); actions.className='actions';
  const btn=document.createElement('button'); btn.className='btn btn-primary'; btn.innerHTML='<i class="fa-solid fa-align-center"></i> Add header & footer';
  btn.addEventListener('click',async()=>{
    if(!files.length){setStatus(panel,'Select a PDF first.','error');return;}
    const header0=panel.querySelector('#hfH').value.trim(), footer0=panel.querySelector('#hfF').value.trim();
    if(!header0&&!footer0){setStatus(panel,'Enter header or footer text.','error');return;}
    try{
      showProgress(panel,true);
      const {PDFDocument,StandardFonts,rgb}=PDFLib;
      const doc=await PDFDocument.load(new Uint8Array(await files[0].arrayBuffer()));
      const header=panel.querySelector('#hfH').value;
      const footer=panel.querySelector('#hfF').value;
      const font=await embedUnicodeFont(doc,header+' '+footer);
      const size=parseInt(panel.querySelector('#hfSize').value)||10;
      const col=panel.querySelector('#hfColor').value.split(',').map(Number);
      const pagesInput=panel.querySelector('#hfPages').value.trim();
      const total=doc.getPageCount();
      const targets=pagesInput?parseRanges(pagesInput,total).flat().map(n=>n-1):[...Array(total).keys()];
      for(const [k,i] of targets.entries()){
        const page=doc.getPage(i);
        const {width,height}=page.getSize();
        const txtH=header.replace('{n}',String(i+1)).replace('{total}',String(total));
        const txtF=footer.replace('{n}',String(i+1)).replace('{total}',String(total));
        if(txtH) page.drawText(txtH,{x:(width-font.widthOfTextAtSize(txtH,size))/2,y:height-24,size,font,color:rgb(col[0],col[1],col[2])});
        if(txtF) page.drawText(txtF,{x:(width-font.widthOfTextAtSize(txtF,size))/2,y:12,size,font,color:rgb(col[0],col[1],col[2])});
        setProgress(panel,(k+1)/targets.length*100);
      }
      offerDownload(panel,new Blob([await doc.save()],{type:'application/pdf'}),'header-footer.pdf');
      setStatus(panel,'Done!','success');
    }catch(e){friendlyError(panel,e);}
    finally{showProgress(panel,false);}
  });
  actions.appendChild(btn);
  panel.insertBefore(actions,panel.querySelector('.status'));
};

window.__OC_SPA__=(function(){var p=location.pathname.replace(/\/+$/,'');var b=(document.baseURI||location.href).replace(location.origin,'').replace(/\/+$/,'');return p===b;})();
/* ---------- router (clean URLs, no /#/) ---------- */
function siteBase(){
  if(typeof window.__BASE_PATH__==='string') return window.__BASE_PATH__;
  return location.pathname.indexOf('/online-converter/')===0?'/online-converter/':'/';
}
function hashFromPath(pathname){
  const p=(pathname||location.pathname).replace(/\/+$/,'');
  const parts=p.split('/').filter(Boolean);
  const base=siteBase().replace(/\/+$/,'');
  if(base && p.indexOf(base)===0) parts.shift();
  const seg=parts[parts.length-1]||'';
  if(seg && TOOLS.some(t=>t.id===seg)) return '#/tool/'+seg;
  if(seg==='studio') return '#/studio';
  if(seg==='tools') return '#/tools';
  if(INFO[seg]) return '#/'+seg;
  return '#/';
}
function cleanUrlFromHash(h){
  const base=siteBase().replace(/\/$/,'');
  h=h||'#/';
  if(h==='#/'||h==='#') return base+'/';
  if(h==='#/tools') return base+'/tools/';
  if(h==='#/studio'||h.startsWith('#/studio/')) return base+'/studio/';
  if(h.startsWith('#/tool/')) return base+'/tools/'+h.split('/')[2].split('?')[0]+'/';
  const k=h.replace('#/','');
  if(INFO[k]) return base+'/'+k+'/';
  return base+'/';
}
function currentHash(){
  if(history.state && history.state.ocHash) return history.state.ocHash;
  if(location.hash) return location.hash;
  return hashFromPath(location.pathname);
}
function navigate(hash,replace){
  hash=hash||'#/';
  try{
    history[replace?'replaceState':'pushState']({ocHash:hash},'',cleanUrlFromHash(hash));
  }catch(e){ location.hash=hash; return; }
  route();
}
function syncNavActive(){
  const m=(currentHash()||'').match(/^#\/tool\/([^/?#]+)/);
  const id=m?m[1]:'';
  document.querySelectorAll('.nav-link--direct').forEach(a=>{
    if(id&&(a.getAttribute('href')||'').indexOf('tools/'+id+'/')===0) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
}
function ocMeta(key,val,content){
  let el=document.querySelector('meta['+key+'="'+val+'"]');
  if(!el){ el=document.createElement('meta'); el.setAttribute(key,val); document.head.appendChild(el); }
  el.setAttribute('content',content);
}
function setCanonical(url){
  let el=document.querySelector('link[rel="canonical"]');
  if(!el){ el=document.createElement('link'); el.setAttribute('rel','canonical'); document.head.appendChild(el); }
  el.setAttribute('href',url);
}
function setJsonLd(data){
  let el=document.getElementById('oc-jsonld');
  if(data===null){ if(el) el.remove(); return; }
  if(!el){ el=document.createElement('script'); el.type='application/ld+json'; el.id='oc-jsonld'; document.head.appendChild(el); }
  el.textContent=JSON.stringify(data);
}
function syncMeta(hash,title){
  if(!window.__OC_SPA__) return;
  const base=location.href.split('#')[0];
  setCanonical(base);
  const m=(hash||'').match(/^#\/tool\/([^/?#]+)/);
  if(m){
    const tool=TOOLS.find(x=>x.id===m[1]);
    if(tool){
      const nm=t('tool_'+tool.id+'_name');
      setJsonLd({'@context':'https://schema.org','@graph':[
        {'@type':'BreadcrumbList','itemListElement':[
          {'@type':'ListItem','position':1,'name':t('footer_home'),'item':base},
          {'@type':'ListItem','position':2,'name':t('all_tools'),'item':base+'tools/'},
          {'@type':'ListItem','position':3,'name':nm,'item':base+'tools/'+tool.id+'/'}
        ]},
        {'@type':'FAQPage','mainEntity':[
          {'@type':'Question','name':nm+' — '+t('faq_free_q'),'acceptedAnswer':{'@type':'Answer','text':t('faq_free_a')}},
          {'@type':'Question','name':t('faq_upload_q'),'acceptedAnswer':{'@type':'Answer','text':t('faq_upload_a')}}
        ]}
      ]});
    }
  } else setJsonLd(null);
  let desc='';
  if(m){ const tool=TOOLS.find(x=>x.id===m[1]); if(tool) desc=t('tool_'+tool.id+'_name')+': '+t('tool_'+tool.id+'_desc')+' '+t('meta_suffix'); }
  else if(hash==='#/tools') desc=t('meta_tools_desc');
  else if(hash==='#/studio'||(hash||'').startsWith('#/studio/')) desc=t('meta_studio_desc');
  if(!desc) return;
  ocMeta('name','description',desc);
  ocMeta('property','og:title',title);
  ocMeta('property','og:description',desc);
  ocMeta('property','og:url',base);
  ocMeta('name','twitter:title',title);
  ocMeta('name','twitter:description',desc);
}
function syncTitle(hash){
  const base='Online Converter — Free PDF Toolkit';
  const m=(hash||'').match(/^#\/tool\/([^/?#]+)/);
  const key=(hash||'').replace('#/','');
  let name='', suffix='';
  if(m){ const tool=TOOLS.find(x=>x.id===m[1]); if(tool){ name=t('tool_'+tool.id+'_name'); suffix=' — '+t('meta_free_tool'); } }
  else if(hash==='#/tools') name=t('all_tools');
  else if(hash==='#/studio'||(hash||'').startsWith('#/studio/')) name='Image Studio — Free Online Photo Editor';
  else if(INFO[key]) name=INFO[key].title;
  const full=name?name+suffix+' | Online Converter':base;
  document.title=full;
  syncMeta(hash,full);
}
function route(){
  const hash=currentHash();
  const app=document.getElementById('app');
  if(!app) return;
  document.querySelectorAll('.nav-has-dropdown.open').forEach(x=>x.classList.remove('open'));
  const menuEl=document.querySelector('.menu'); if(menuEl) menuEl.classList.remove('open');
  if(hash==='#/'||hash==='#') renderHome(app);
  else if(hash==='#/tools') renderTools(app);
  else if(hash==='#/studio'||hash.startsWith('#/studio/')){
    const sid=hash.startsWith('#/studio/')?hash.split('/')[2].split('?')[0]:'';
    if(window.OCSTUDIO){ window.OCSTUDIO.render(app,sid); }
    else{
      app.innerHTML='<div class="studio-loading"><span class="studio-loading__spin" aria-hidden="true"></span><p>Opening Image Studio…</p></div>';
      ensureLocalScript(siteBase()+'js/image-studio.js')
        .then(()=>{ if(window.OCSTUDIO) window.OCSTUDIO.render(app,sid); })
        .catch(()=>{ app.innerHTML='<div class="container" style="padding:60px 20px">Image Studio could not be loaded. Please refresh the page.</div>'; });
    }
  }
  else if(hash.startsWith('#/tool/')){ ensureCoreLibs(); renderTool(app,hash.split('/')[2].split('?')[0]); }
  else if(hash==='#/about') renderAbout(app);
  else if(INFO[hash.replace('#/','')]) renderInfo(app,hash.replace('#/',''));
  else renderHome(app);
  syncNavActive();
  syncTitle(hash);
  window.scrollTo(0,0);
  const heading=app.querySelector('h1');
  if(heading){
    if(!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex','-1');
    try{ heading.focus({preventScroll:true}); }catch(e){ heading.focus(); }
  }
}
function onReady(fn){
  // Deferred scripts are still executing while readyState is "interactive" —
  // wait for DOMContentLoaded so every tool initer is registered first.
  if(document.readyState==='loading'||document.readyState==='interactive') document.addEventListener('DOMContentLoaded',fn);
  else fn();
}
window.addEventListener('pagehide',()=>{
  document.querySelectorAll('a[href^="blob:"]').forEach(a=>{ try{ URL.revokeObjectURL(a.href); }catch(e){} });
});
window.addEventListener('hashchange',()=>{
  const h=location.hash||'#/';
  try{ history.replaceState({ocHash:h},'',cleanUrlFromHash(h)); }catch(e){}
  route();
});
window.addEventListener('popstate',()=>{ route(); });
document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const el=e.target instanceof Element?e.target:(e.target&&e.target.parentElement);
  const a=el&&el.closest?el.closest('a[href^="#/"],a[href^="tools/"],a[href^="studio/"]'):null;
  if(!a||a.target==='_blank'||a.hasAttribute('download'))return;
  const href=a.getAttribute('href')||'';
  e.preventDefault();
  if(href.startsWith('#/')) navigate(href);
  else {
    const m=href.match(/^tools\/([\w-]+)\/$/);
    navigate(m?'#/tool/'+m[1]:(href==='tools/'?'#/tools':'#/studio'));
  }
});
onReady(()=>{
  // Old bookmarks with #/… are migrated to a clean URL without a second hashchange.
  if(location.hash){
    try{ history.replaceState({ocHash:location.hash},'',cleanUrlFromHash(location.hash)); }catch(e){}
  }
  route();
  // Initial clean URL: record the derived hash in history state without changing the path.
  if(!history.state || !history.state.ocHash){
    try{ history.replaceState({ocHash:currentHash()},'',location.pathname); }catch(e){}
  }
});


/* menu */
onReady(()=>{
  const menuBtn=document.getElementById('menuBtn');
  const menu=document.querySelector('.menu');
  if(menuBtn&&menu){
    menuBtn.addEventListener('click',e=>{
      e.stopPropagation();
      menu.classList.toggle('open');
    });
  }
  const closeDropdowns=()=>document.querySelectorAll('.nav-has-dropdown.open').forEach(x=>{
    x.classList.remove('open');
    const b=x.querySelector('.nav-link, .more-btn');
    if(b) b.setAttribute('aria-expanded','false');
  });
  const dropdownLinks=parent=>[...parent.querySelectorAll('.nav-dropdown a')].filter(a=>a.offsetParent!==null);
  const triggerOf=parent=>parent?parent.querySelector('.nav-link, .more-btn'):null;
  const toggleDropdown=(btn,focusFirst)=>{
    const parent=btn.closest('.nav-has-dropdown');
    if(!parent) return;
    const wasOpen=parent.classList.contains('open');
    closeDropdowns();
    if(!wasOpen){
      parent.classList.add('open');
      btn.setAttribute('aria-expanded','true');
      if(focusFirst){ const first=dropdownLinks(parent)[0]; if(first) first.focus(); }
    }
  };
  document.querySelectorAll('.nav-has-dropdown > .nav-link, .more-btn').forEach(btn=>{
    btn.setAttribute('aria-haspopup','true');
    btn.setAttribute('aria-expanded','false');
    btn.addEventListener('click',e=>{
      e.preventDefault(); e.stopPropagation();
      toggleDropdown(btn,false);
    });
    btn.addEventListener('keydown',e=>{
      if(e.key==='ArrowDown'||e.key==='Enter'||e.key===' '){
        e.preventDefault(); e.stopPropagation();
        toggleDropdown(btn,true);
      }else if(e.key==='Escape'){
        closeDropdowns();
      }
    });
  });
  document.querySelectorAll('.nav-dropdown a').forEach(a=>{
    a.addEventListener('keydown',e=>{
      const parent=a.closest('.nav-has-dropdown');
      const links=parent?dropdownLinks(parent):[];
      const i=links.indexOf(a);
      if(e.key==='ArrowDown'){ e.preventDefault(); if(links[i+1]) links[i+1].focus(); }
      else if(e.key==='ArrowUp'){ e.preventDefault(); if(links[i-1]) links[i-1].focus(); else { const tr=triggerOf(parent); if(tr) tr.focus(); } }
      else if(e.key==='Escape'){
        e.preventDefault();
        closeDropdowns();
        const tr=triggerOf(parent); if(tr) tr.focus();
      }
    });
  });
  document.querySelectorAll('.nav-link--direct').forEach(a=>{
    a.addEventListener('click',()=>{
      document.querySelectorAll('.nav-has-dropdown.open').forEach(x=>x.classList.remove('open'));
      if(menu) menu.classList.remove('open');
    });
  });
  document.addEventListener('click',()=>{
    document.querySelectorAll('.nav-has-dropdown.open').forEach(x=>x.classList.remove('open'));
    if(menu) menu.classList.remove('open');
  });
  document.querySelectorAll('.nav-dropdown a').forEach(a=>{
    a.addEventListener('click',()=>{
      const parent=a.closest('.nav-has-dropdown');
      if(parent) parent.classList.add('suppress');
      document.querySelectorAll('.nav-has-dropdown.open').forEach(x=>x.classList.remove('open'));
      if(menu) menu.classList.remove('open');
    });
  });
  document.querySelectorAll('.nav-has-dropdown').forEach(n=>{
    n.addEventListener('mouseleave',()=>n.classList.remove('suppress'));
  });
  const appsSearch=document.getElementById('appsSearch');
  const appsEmpty=document.getElementById('appsEmpty');
  if(appsSearch){
    appsSearch.addEventListener('input',()=>{
      const phrase=normSearch(appsSearch.value.trim());
      const tokens=phrase?phrase.split(/\s+/).filter(Boolean):[];
      let shown=0;
      document.querySelectorAll('.apps-menu .app-tile').forEach(tile=>{
        const id=tile.dataset.toolId||((tile.getAttribute('href')||'').match(/([^/]+)\/?$/)||[])[1]||'';
        const entry=SEARCH_INDEX_BY_ID[id];
        const score=(entry&&tokens.length)?scoreTool(entry,tokens,phrase):1;
        const visible=!tokens.length||score>0;
        tile.style.display=visible?'':'none';
        if(visible) shown++;
      });
      if(appsEmpty) appsEmpty.hidden=!tokens.length||shown>0;
    });
  }
});

/* advanced UX boot */
let deferredInstallPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();
  deferredInstallPrompt=e;
  const b=document.getElementById('installBtn');
  if(b) b.style.display='inline-flex';
});
onReady(()=>{
  initTheme();
  initToTop();
  initHeaderScroll();
  const skipLink=document.getElementById('skipLink');
  if(skipLink) skipLink.addEventListener('click',()=>{
    const app=document.getElementById('app');
    if(app){ app.focus(); app.scrollIntoView({block:'start',behavior:'smooth'}); }
  });
  document.addEventListener('click',e=>{
    if(e.target.closest && e.target.closest('a[href="#"]')) e.preventDefault();
  });
  initShortcuts();
  initAccessibility();
  initFeedback();
  initHomeDrop();
  const langSel=document.getElementById('langSelect');
  if(langSel){
    langSel.value=I18N.lang;
    langSel.addEventListener('change',e=>{ setLang(e.target.value); toast(t('footer_language')+': '+e.target.value,'success',1600); });
  }
  const installBtn=document.getElementById('installBtn');
  if(installBtn){
    installBtn.addEventListener('click',async()=>{
      if(!deferredInstallPrompt){
        toast('Open your browser menu and choose “Install app” to add Online Converter.','info',5200);
        return;
      }
      try{
        deferredInstallPrompt.prompt();
        const choice=await deferredInstallPrompt.userChoice;
        deferredInstallPrompt=null;
        installBtn.style.display='none';
        toast(choice && choice.outcome==='accepted'?'Installing Online Converter…':'Install dismissed',choice && choice.outcome==='accepted'?'success':'info');
      }catch(e){ toast('Could not start installation.','error'); }
    });
  }
  const appsGrid=document.querySelector('.apps-grid');
  if(appsGrid){
    const colors=['blue','purple','green','red','orange','yellow','teal','dark','indigo'];
    appsGrid.innerHTML=TOOLS.map((t,i)=>'<a href="tools/'+t.id+'/" class="app-tile" data-tool-id="'+t.id+'"><span class="app-icon"><i class="fa-solid '+t.icon+'"></i></span><span>'+escapeHtml(window.t('tool_'+t.id+'_name'))+'</span></a>').join('');
    appsGrid.querySelectorAll('.app-tile').forEach(tile=>{
      const id=(tile.getAttribute('href')||'').split('/').filter(Boolean).pop();
      const t=TOOLS.find(x=>x.id===id);
      if(t) paintIcon(tile.querySelector('.app-icon'),t.id,t.cat);
    });
  }
  if(!window.__BASE_PATH__) window.__BASE_PATH__='';
  if('serviceWorker' in navigator && (location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
    window.addEventListener('load',()=>{
      navigator.serviceWorker.register((window.__BASE_PATH__||'')+'sw.js').catch(()=>{});
    });
  }
  // Warm the Image Studio chunk during idle time so the first click is instant.
  if(!window.OCSTUDIO){
    const warm=()=>{ ensureLocalScript((window.__BASE_PATH__||'')+'js/image-studio.js').catch(()=>{}); };
    if('requestIdleCallback' in window) requestIdleCallback(warm,{timeout:4000});
    else setTimeout(warm,2500);
  }
});
