import {capturePassage} from './html-edit.js'
import {fileAddress,fileUrl,createFileAdapter} from './sdk-files.js'
import {parse,serialize} from 'parse5'

const POLICY = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; media-src data:; font-src data:; form-action 'none'; base-uri 'none'"
export function readerHtml(source) {
  const doc = parse(source)
  const html = doc.childNodes.find(n=>n.tagName==='html')
  const head = html.childNodes.find(n=>n.tagName==='head')
  function prune(node) {
    if (!node.childNodes) return
    // Preserve element positions so passage paths still match the original source.
    if(node.tagName==='base')node.attrs=node.attrs.filter(a=>!['href','target'].includes(a.name))
    if(node.tagName==='meta' && node.attrs?.some(a=>a.name==='http-equiv' && a.value.toLowerCase()==='refresh'))node.attrs=node.attrs.filter(a=>!['http-equiv','content'].includes(a.name))
    node.childNodes.forEach(prune)
  }
  prune(doc)
  // Use a parsed meta node: no raw markup is ever evaluated in the app document.
  const metaDoc = parse('<meta http-equiv="Content-Security-Policy">')
  const meta = metaDoc.childNodes.find(n=>n.tagName==='html').childNodes.find(n=>n.tagName==='head').childNodes[0]
  meta.attrs.push({name:'content',value:POLICY}); meta.parentNode=head
  head.childNodes.unshift(meta)
  return serialize(doc)
}
function element(tag,text) { const e=document.createElement(tag); if(text) e.textContent=text; return e }
function ensureReaderStyle() {
  if (document.getElementById('word-peek-reader-style')) return
  const s=element('style'); s.id='word-peek-reader-style'; s.dataset.hermesPlugin='word-peek'
  s.textContent=[
    '#word-peek-reader{position:fixed;inset:32px;z-index:2147483645;background:var(--portal-surface-elevated,var(--ui-bg-elevated,Canvas));color:var(--ui-text-primary,CanvasText);border:1px solid var(--portal-stroke-floating,var(--ui-stroke-secondary,currentColor));border-radius:var(--portal-radius-floating,12px);box-shadow:var(--portal-shadow-floating,0 8px 24px color-mix(in srgb,CanvasText 20%,transparent));padding:16px;display:flex;flex-direction:column;gap:12px;font:14px/1.5 system-ui,sans-serif}',
    '#word-peek-reader *{box-sizing:border-box}',
    '#word-peek-reader .wr-bar{display:flex;gap:12px;align-items:center;padding-bottom:10px;border-bottom:1px solid var(--portal-stroke-hairline,var(--ui-stroke-tertiary,var(--ui-stroke-secondary)))}',
    '#word-peek-reader .wr-title{flex:1;font-weight:600;color:var(--ui-text-primary,inherit)}',
    '#word-peek-reader .wr-hint{font-size:12px;color:var(--ui-text-secondary)}',
    '#word-peek-reader .wr-list{overflow:auto;display:flex;flex-direction:column;gap:6px}',
    '#word-peek-reader button{font:500 12px/1.4 system-ui,sans-serif;border:1px solid var(--portal-stroke-control,var(--ui-stroke-secondary));border-radius:var(--portal-radius-control,6px);background:var(--portal-surface-control,var(--portal-surface-stage,var(--ui-editor-surface-background,var(--ui-bg-editor))));color:var(--ui-text-primary,inherit);padding:7px 11px;cursor:pointer;text-align:left}',
    '#word-peek-reader button:hover{background:var(--portal-surface-control-hover,var(--portal-surface-card,var(--ui-bg-card)))}',
    '#word-peek-reader button:focus-visible{outline:var(--portal-focus-ring-width,2px) solid var(--portal-focus-ring-color,var(--ui-accent));outline-offset:var(--portal-focus-ring-outset,2px)}',
    '#word-peek-reader iframe{flex:1;min-height:0;width:100%;background:white;border:1px solid var(--portal-stroke-hairline,var(--ui-stroke-tertiary,transparent));border-radius:var(--portal-radius-card,4px)}'
  ].join('\n')
  document.head.append(s)
}
export function createReader(ctx,onSelection) {
  const files=ctx.files
  const adapter=createFileAdapter(files)
  let dialog=null, frame=null, currentAddress=null, generation=0, disposed=false
  const frameDisposers=[]
  function listenNode(target,type,handler,capture=false) {
    if (typeof ctx?.addEventListener==='function') {
      const off=ctx.addEventListener(target,type,handler,capture)
      if (typeof off==='function') { frameDisposers.push(off); return off }
    }
    target.addEventListener(type,handler,capture)
    const off=()=>target.removeEventListener(type,handler,capture)
    frameDisposers.push(off)
    return off
  }
  function close() {
    generation++
    frameDisposers.splice(0).forEach(off=>{ try { off() } catch {} })
    dialog?.remove(); dialog=null; frame=null; currentAddress=null
  }
  function shell() {
    close()
    ensureReaderStyle()
    dialog=element('section'); dialog.id='word-peek-reader'; dialog.setAttribute('role','dialog'); dialog.setAttribute('aria-label','Word Peek document')
    const bar=element('div'); bar.className='wr-bar'
    const title=element('strong','Word Peek'); title.className='wr-title'
    const dismiss=element('button','Close'); dismiss.type='button'; dismiss.onclick=close
    bar.append(title,dismiss); dialog.append(bar)
    const hint=element('div','Choose an HTML file, then select text and right-click. Scripts and external resources are disabled in this reader.'); hint.className='wr-hint'
    dialog.append(hint); document.body.append(dialog)
    return {title,hint}
  }
  async function display(folder,path) {
    if(disposed)return
    const {title,hint}=shell(); const token=generation
    currentAddress=fileUrl(folder,path)
    title.textContent=path
    const source=await adapter.readHtml(decodeURIComponent(fileAddress(folder,path)))
    if(token!==generation)return
    frame=element('iframe'); frame.title=path; frame.setAttribute('sandbox','allow-same-origin')
    const ownFrame=frame
    listenNode(ownFrame,'load',()=>{
      if(token!==generation)return
      listenNode(ownFrame.contentDocument,'click',ev=>{if(ev.target.closest?.('a'))ev.preventDefault()},true)
      listenNode(ownFrame.contentDocument,'contextmenu',ev=>{
        const selection=String(ownFrame.contentWindow.getSelection()||'').trim()
        if(!selection)return
        ev.preventDefault();ev.stopPropagation()
        try {
          const passage=capturePassage(ownFrame.contentWindow); passage.url=fileUrl(folder,path)
          const explicitUrls=new Set(Array.from(ownFrame.contentDocument.querySelectorAll('a[href]')).filter(a=>/^https?:\/\//i.test(a.getAttribute('href'))).map(a=>a.href))
          passage.sources=passage.sources.filter(source=>explicitUrls.has(source.url))
          const rect=ownFrame.getBoundingClientRect()
          onSelection(passage,{get isConnected(){return currentAddress===fileUrl(folder,path)&&Boolean(frame?.isConnected)},getURL:()=>fileUrl(folder,path),reload:()=>display(folder,path)},rect.left+ev.clientX,rect.top+ev.clientY)
        } catch(error) { hint.textContent=error.message }
      },true)
    })
    ownFrame.srcdoc=readerHtml(source); dialog.append(ownFrame)
  }
  async function browse(folder,path='') {
    if(disposed)return
    const {title,hint}=shell(); const token=generation
    title.textContent='Open HTML - '+(path||folder.name)
    const result=await files.list(folder.id,path)
    if(token!==generation)return
    if(!result?.ok)throw new Error(result?.message||'Cannot list this folder.')
    const list=element('div'); list.className='wr-list'
    if(path) {const up=element('button','Parent folder');up.type='button';up.onclick=()=>browse(folder,path.split('/').slice(0,-1).join('/')).catch(e=>hint.textContent=e.message);list.append(up)}
    for(const entry of result.entries.filter(e=>e.isDirectory||/\.html?$/i.test(e.name))) {
      const button=element('button',entry.isDirectory?'Folder: '+entry.name:entry.name)
      button.type='button'
      button.onclick=()=> (entry.isDirectory?browse(folder,entry.path):display(folder.id,entry.path)).catch(e=>hint.textContent=e.message)
      list.append(button)
    }
    if(!list.childNodes.length)list.append(element('p','No HTML files in this folder.'))
    if(result.truncated)list.append(element('p','This folder listing is truncated. Choose a smaller folder.'))
    dialog.append(list)
  }
  async function open() {
    if(disposed)return
    const token=generation
    if(!files?.requestFolder)throw new Error('Folder access is unavailable in this Hermes build.')
    const folders=await files.folders()
    if(disposed||token!==generation)return
    if(folders.length) {
      const {hint}=shell()
      for(const folder of folders) {const button=element('button',folder.name);button.type='button';button.onclick=()=>browse(folder).catch(e=>hint.textContent=e.message);dialog.append(button)}
      const choose=element('button','Choose another folder');choose.type='button';choose.onclick=()=>grant().catch(e=>hint.textContent=e.message);dialog.append(choose)
    } else await grant()
  }
  async function grant() {
    if(disposed)return
    const token=generation
    const result=await files.requestFolder()
    if(disposed||token!==generation)return
    if(!result?.ok)throw new Error(result?.message||'Folder access was refused.')
    if(result.folder)await browse(result.folder)
  }
  return {open,close,adapter,dispose(){disposed=true;close();document.getElementById('word-peek-reader-style')?.remove()}}
}
