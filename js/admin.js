/* Admin: builds an editor from the ENTIRE site data tree, so every text, colour, font, image, link, list item, animation value and section is editable. */
(()=>{
const KEY='suriyn-data',$=s=>document.querySelector(s),ed=$('#ed'),fr=$('#pv'),clone=o=>JSON.parse(JSON.stringify(o));let W,tm;
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.v===SITE_DEFAULT._v)W=s.d}catch(e){$('#st').textContent='Browser storage blocked: edits will not persist. Use Export.'}W=W||clone(SITE_DEFAULT);
const H=(t,a={},...c)=>{const e=document.createElement(t);for(const k in a)k.startsWith('on')?e[k]=a[k]:e.setAttribute(k,a[k]);c.flat().forEach(x=>e.append(x));return e};
function save(){clearTimeout(tm);tm=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify({v:SITE_DEFAULT._v,d:W}));$('#st').textContent='Saved '+new Date().toLocaleTimeString()}catch(e){$('#st').textContent='Browser storage full: use smaller images, then Export'}
try{fr.contentWindow.postMessage({t:'suriyn',d:W},'*')}catch(e){}if(location.protocol.startsWith('http'))fetch('/save',{method:'POST',body:JSON.stringify(W)}).catch(()=>{})},250)}
function img(file,cb){const r=new FileReader();r.onload=()=>{if(!file.type.startsWith('image/')||file.type==='image/svg+xml')return cb(r.result);const i=new Image();i.onload=()=>{const k=Math.min(1,1400/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);cb(c.toDataURL('image/webp',.85))};i.src=r.result};r.readAsDataURL(file)}
const nice=k=>String(k).replace(/([A-Z])/g,' $1').replace(/^./,c=>c.toUpperCase());
function name(v,i){if(Array.isArray(v)){const s=v.find(x=>typeof x==='string'&&x);return s?`${i+1}. ${s.slice(0,34)}`:'#'+(i+1)}if(v&&typeof v==='object'){const s=v.name||v.title||v.section||v.chip||v.id||v.q;return s?`${i+1}. ${String(s).slice(0,34)}`:'#'+(i+1)}return '#'+(i+1)}
function leaf(o,k,label,key){const v=o[k],set=x=>{o[k]=x;save()},c=H('div',{class:'c'});let inp,cp,th;
if(typeof v==='boolean'){inp=H('input',{type:'checkbox',onchange:e=>set(e.target.checked)});inp.checked=v;c.append(inp)}
else if(typeof v==='number'){c.append(H('input',{type:'number',value:v,step:'any',oninput:e=>set(+e.target.value)}))}
else{const isCol=/bg|fg|color|accent|panel|text(dark|light)/i.test(key)&&/^#[0-9a-f]{6}$/i.test(v),isImg=/img|image|src|cover|photo|video|slide|logo$|^logo/i.test(key)&&!/logoBg|logoFg|showLogo/.test(key)||/\.(webp|jpe?g|png|gif|mp4|webm|svg)(\?|$)/i.test(v)||/^data:/.test(v),long=v.length>60||v.includes('\n');
inp=H(long?'textarea':'input',{oninput:e=>{set(e.target.value);if(cp)cp.value=e.target.value;if(th)th.src=e.target.value}});inp.value=v.startsWith('data:')?v:v;
if(isCol){cp=H('input',{type:'color',value:v,oninput:e=>{inp.value=e.target.value;set(e.target.value)}});c.append(cp)}
if(isImg&&v&&!/\.(mp4|webm)|^data:video/.test(v)){th=H('img',{class:'th',src:v});c.append(th)}c.append(inp);
if(isImg)c.append(H('input',{type:'file',accept:'image/*,video/*',onchange:e=>{const f=e.target.files[0];if(f)img(f,d=>{inp.value=d;set(d);if(th)th.src=d;else{th=H('img',{class:'th',src:d});c.prepend(th)}})}}));
if(/Font$/.test(k))inp.setAttribute('list','fn')}
return H('div',{class:'f'},H('label',{},label),c)}
function build(o,key){const w=H('div'),arr=Array.isArray(o);Object.keys(o).forEach(k=>{if(k==='_v')return;const v=o[k],i=+k,label=arr?name(v,i):nice(k);let el;
if(v&&typeof v==='object'){const kids=Array.isArray(v);el=H('details',{},H('summary',{},label+(kids?` (${v.length})`:'')),build(v,arr?key:k));if(kids)el.append(H('button',{class:'b',onclick:()=>{v.push(clone(v[v.length-1]??''));redo()}},'+ Add item'))}else el=leaf(o,k,arr?'#'+(i+1):label,arr?key:k);
if(arr){const mv=d=>H('button',{class:'mv',title:d<0?'Move up':'Move down',onclick:()=>{const j=i+d;if(j<0||j>=o.length)return;[o[i],o[j]]=[o[j],o[i]];redo()}},d<0?'↑':'↓');w.append(H('div',{class:'ar'},el,mv(-1),mv(1),H('button',{class:'mv',title:'Duplicate',onclick:()=>{o.splice(i+1,0,clone(o[i]));redo()}},'⧉'),H('button',{class:'x',title:'Delete',onclick:()=>{if(confirm('Delete this item?')){o.splice(i,1);redo()}}},'×')))}else w.append(el)});return w}
function redo(){const open=[...ed.querySelectorAll('details')].map(d=>d.open),st=ed.scrollTop;ed.innerHTML='';ed.append(build(W,''));ed.querySelectorAll('details').forEach((d,i)=>d.open=!!open[i]);ed.scrollTop=st;save()}
ed.append(build(W,''));
$('#pg').onchange=e=>fr.src=e.target.value;fr.onload=()=>{try{fr.contentWindow.postMessage({t:'suriyn',d:W},'*')}catch(e){}};
$('#ex').onclick=()=>{const d=clone(W);d._v=Date.now();const a=H('a',{href:URL.createObjectURL(new Blob(['window.SITE_DEFAULT='+JSON.stringify(d,null,1)+';'],{type:'text/javascript'})),download:'site-data.js'});a.click();alert('Saved as site-data.js. Put it in the data/ folder (replace the old one) to make these edits permanent.')};
$('#im').onclick=()=>$('#imf').click();$('#imf').onchange=e=>{const r=new FileReader();r.onload=()=>{const t=r.result;try{W=JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1));redo()}catch(x){alert('Could not read that file')}};r.readAsText(e.target.files[0])};
$('#rs').onclick=()=>{if(confirm('Discard all edits made in this browser?')){localStorage.removeItem(KEY);location.reload()}};
$('#lo').onclick=()=>{try{sessionStorage.removeItem('sabu-auth')}catch(e){}location.href='login.html'};
})();
