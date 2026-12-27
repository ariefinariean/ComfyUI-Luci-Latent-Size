import {template} from './template.mjs?v=0.1.1';
import {readState,fit,snap,gcd} from './state.mjs?v=0.1.1';
import {drawCurves} from './curves.mjs?v=0.1.1';
export function mountUI(host,{state,save,resize}){
 const shadow=host.attachShadow({mode:'open'});shadow.innerHTML=template;
 const $=id=>shadow.getElementById(id),content=shadow.querySelector('.content');
 let s=readState(state),target=null,drag=null,dead=false;
 const pairs=[[1,1],[4,5],[3,4],[2,3],[5,8],[9,16],[4,7],[1,2],[9,21]];
 const ratioLabel=()=>{let d=gcd(s.width,s.height);return `${s.width/d}:${s.height/d}`};
 const notice=text=>{$('notice').textContent=text};
 const commit=()=>{save({...s});render();resize()};
 function apply(fn,message){const before={...s};try{fn();notice(message||`Actual size: ${s.width} × ${s.height} · ${(s.width*s.height/1e6).toFixed(3)} MP after alignment.`);commit()}catch(e){s=before;notice(e.message);render();resize()}}
 function sized(params){if(s.locked||params.mp!==undefined)return fit(s.ratioA,s.ratioB,s.alignment,params);return {width:snap(params.width??s.width,s.alignment),height:snap(params.height??s.height,s.alignment)}}
 function syncRatio(){let d=gcd(s.width,s.height);s.ratioA=s.width/d;s.ratioB=s.height/d;s.portrait=s.width<=s.height}
 function render(){
  $('width').value=s.width;$('height').value=s.height;$('width').step=s.alignment;$('height').step=s.alignment;$('batch').value=s.batch;$('alignment').value=s.alignment;
  $('mp').value=target??(s.width*s.height/1e6).toFixed(2);$('dimensions').textContent=`${s.width} × ${s.height}`;$('stageMP').textContent=`${(s.width*s.height/1e6).toFixed(2)} MP actual`;
  let scale=Math.min(Math.max(60,$('stage').clientWidth-90)/s.width,165/s.height);drawCurves($,scale);$('rect').style.width=s.width*scale+'px';$('rect').style.height=s.height*scale+'px';
  $('ratioText').textContent=ratioLabel();$('handle').setAttribute('aria-valuenow',s.width);$('handle').setAttribute('aria-valuemax','8192');
  $('presetRatio').textContent=`${ratioLabel()} · ${s.alignment} px alignment`;$('summary').textContent=`${s.width} × ${s.height} · ${(s.width*s.height/1e6).toFixed(2)} MP per image · Batch ${s.batch}`;
  $('lock').textContent=s.locked?'Ratio locked':'Ratio unlocked';$('lock').classList.toggle('active',s.locked);$('lock').setAttribute('aria-pressed',s.locked);
  shadow.querySelectorAll('[data-o]').forEach(b=>{let active=(b.dataset.o==='portrait')===s.portrait;b.classList.toggle('active',active);b.setAttribute('aria-pressed',active)});
  $('ratios').replaceChildren();pairs.forEach(([a,b])=>{if(!s.portrait)[a,b]=[b,a];let btn=document.createElement('button');btn.className='ratio';let active=s.width*b===s.height*a;btn.classList.toggle('active',active);btn.setAttribute('aria-pressed',active);let glyph=document.createElement('span');glyph.className='glyph';glyph.style.aspectRatio=`${a}/${b}`;glyph.style.height='auto';btn.append(glyph,document.createTextNode(`${a}:${b}`));btn.onclick=()=>apply(()=>{let mp=s.width*s.height/1e6;s.ratioA=a;s.ratioB=b;s.locked=true;Object.assign(s,fit(a,b,s.alignment,{mp}));target=null});$('ratios').append(btn)});
  let custom=document.createElement('button');custom.className='ratio';custom.textContent='Custom';custom.onclick=()=>{$('custom').hidden=!$('custom').hidden;resize()};$('ratios').append(custom);
  $('presets').replaceChildren();let seen=new Set();for(const mp of [.5,.75,1,1.5,2,3]){let size;try{size=fit(s.ratioA,s.ratioB,s.alignment,{mp})}catch{continue}let key=`${size.width} × ${size.height}`;if(seen.has(key))continue;seen.add(key);let b=document.createElement('button');b.textContent=key;b.classList.toggle('active',size.width===s.width&&size.height===s.height);b.onclick=()=>apply(()=>{Object.assign(s,size);target=null},'Preset applied. Dimensions and latent size agree.');$('presets').append(b)}
 }
 for(const key of ['width','height'])$(key).onchange=()=>apply(()=>{let n=Number($(key).value);if(!Number.isFinite(n)||n<64||n>8192)throw Error('Enter a dimension from 64 to 8192 px.');Object.assign(s,sized({[key]:n}));if(!s.locked)syncRatio();target=null});
 $('mp').onchange=()=>apply(()=>{let mp=Number($('mp').value);if(!Number.isFinite(mp)||mp<.1||mp>16)throw Error('Enter a target from 0.1 to 16 MP.');Object.assign(s,sized({mp}));target=mp;notice(`Target ${mp} MP → actual ${(s.width*s.height/1e6).toFixed(3)} MP after alignment.`)},'');
 // Preserve the MP explanation after apply's normal success message.
 $('mp').addEventListener('change',()=>{if(target!==null)notice(`Target ${target} MP → actual ${(s.width*s.height/1e6).toFixed(3)} MP after alignment.`)});
 $('batch').onchange=()=>apply(()=>{let n=Number($('batch').value);if(!Number.isInteger(n)||n<1||n>64)throw Error('Batch size must be an integer from 1 to 64.');s.batch=n},'Batch size updated.');
 $('swap').onclick=()=>apply(()=>{[s.width,s.height]=[s.height,s.width];[s.ratioA,s.ratioB]=[s.ratioB,s.ratioA];s.portrait=!s.portrait;target=null});
 $('orient').onclick=e=>{if(e.target.dataset.o&&((e.target.dataset.o==='portrait')!==s.portrait))$('swap').click()};
 $('lock').onclick=()=>apply(()=>{s.locked=!s.locked;syncRatio()},'Ratio lock updated.');
 $('apply').onclick=()=>apply(()=>{let a=Number($('rw').value),b=Number($('rh').value);if(!Number.isInteger(a)||!Number.isInteger(b)||a<1||b<1||a>100||b>100)throw Error('Use whole ratio values from 1 to 100.');let mp=s.width*s.height/1e6;Object.assign(s,fit(a,b,s.alignment,{mp}));s.ratioA=a;s.ratioB=b;s.portrait=a<=b;s.locked=true;target=null});
 $('alignment').onchange=()=>apply(()=>{s.alignment=Number($('alignment').value);Object.assign(s,sized({width:s.width}));if(!s.locked)syncRatio();target=null});
 function endDrag(){if(!drag)return;const d=drag;drag=null;try{$('handle').releasePointerCapture(d.pointer)}catch{}commit()}
 $('handle').onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();drag={pointer:e.pointerId,x:e.clientX,width:s.width};$('handle').setPointerCapture(e.pointerId)};
 $('handle').onpointermove=e=>{if(!drag||drag.pointer!==e.pointerId)return;try{let zoom=$('stage').getBoundingClientRect().width/$('stage').clientWidth;Object.assign(s,sized({width:Math.max(64,Math.min(8192,drag.width+(e.clientX-drag.x)*5/zoom))}));if(!s.locked)syncRatio();target=null;render()}catch(e){notice(e.message)}};
 $('handle').onpointerup=endDrag;$('handle').onpointercancel=endDrag;$('handle').onlostpointercapture=endDrag;
 $('handle').onkeydown=e=>{if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();apply(()=>{let direction=['ArrowRight','ArrowUp'].includes(e.key)?1:-1;let size=sized({width:s.width+direction*s.alignment});if(s.locked&&size.width===s.width){let d=gcd(s.ratioA,s.ratioB),jump=s.ratioA/d*s.alignment;size=sized({width:s.width+direction*jump})}Object.assign(s,size);if(!s.locked)syncRatio();target=null})}};
 const observer=new ResizeObserver(()=>{if(!dead){render();resize()}});observer.observe(content);render();
 return {content,restore(raw){s=readState(raw);target=null;render();resize()},destroy(){dead=true;drag=null;observer.disconnect()}};
}
