import {app} from '../../scripts/app.js';
import {readState} from './state.mjs?v=0.1.1';
import {mountUI} from './ui.mjs?v=0.1.1';

function install(node){
 const backing=node.widgets?.find(w=>w.name==='size_settings');if(!backing)return;
 backing.hidden=true;backing.type='hidden';backing.draw=()=>{};backing.computeSize=()=>[0,-4];backing.computeLayoutSize=()=>({minWidth:0,minHeight:0,maxHeight:0});backing.getMinHeight=()=>0;backing.getMaxHeight=()=>0;
 let options={...backing.options,hidden:true};Object.defineProperty(backing,'options',{configurable:true,get:()=>options,set:v=>{options={...v,hidden:true};}});
 for(const e of new Set([backing.element,backing.inputEl].filter(Boolean))){e.classList.add('luci-latent-storage');Object.assign(e.style,{display:'none',pointerEvents:'none',height:'0px',minHeight:'0px',maxHeight:'0px'});}
 const root=document.createElement('div');root.className='luci-latent-host';root.style.pointerEvents='none';let height=790,last=backing.value,ui,removed=false,queued=false;
 const widget=node.addDOMWidget('luci_latent_ui','luci_latent_ui',root,{serialize:false,hideOnZoom:false,getMinHeight:()=>height,getMaxHeight:()=>height});widget.serialize=false;widget.computeLayoutSize=()=>({minWidth:460,minHeight:height,maxHeight:height});widget.computeSize=()=>[460,height];widget.getMinHeight=()=>height;widget.getMaxHeight=()=>height;
 const mark=()=>{root.closest('.dom-widget')?.classList.add('luci-latent-wrapper');for(const e of [backing.element,backing.inputEl])e?.closest('.dom-widget')?.classList.add('luci-latent-storage-wrapper');};
 function resize(){if(queued||removed)return;queued=true;requestAnimationFrame(()=>{queued=false;if(removed)return;mark();if(ui?.content?.isConnected){height=Math.ceil(ui.content.offsetHeight);root.style.height=height+'px';root.style.minHeight=height+'px';root.style.maxHeight=height+'px';const start=Number.isFinite(widget.y)&&widget.y>0?widget.y:90;const desired=start+height+12;if(Math.abs(node.size[1]-desired)>1)node.setSize([Math.max(460,node.size[0]),desired]);node.setDirtyCanvas(true,true);}});}
 ui=mountUI(root,{state:readState(backing.value),resize,save(state){backing.value=JSON.stringify(state);last=backing.value;node.graph?.change?.();node.setDirtyCanvas(true,true);}});
 Object.assign(root.style,{height:height+'px',minHeight:height+'px',maxHeight:height+'px'});node.color='#202321';node.bgcolor='#282828';node.size[0]=Math.max(460,node.size[0]);node.size[1]=height+110;
 const foreground=node.onDrawForeground;node.onDrawForeground=function(){mark();if(last!==backing.value){last=backing.value;ui.restore(readState(last));}return foreground?.apply(this,arguments);};
 const configured=node.onConfigure;node.onConfigure=function(){const result=configured?.apply(this,arguments);queueMicrotask(()=>{last=backing.value;ui.restore(readState(last));resize();});return result;};
 const onResize=node.onResize;node.onResize=function(size){size[0]=Math.max(460,size[0]);size[1]=Math.max(height+90,size[1]);const result=onResize?.apply(this,arguments);resize();return result;};
 const onRemoved=node.onRemoved;node.onRemoved=function(){removed=true;ui.destroy();return onRemoved?.apply(this,arguments);};
 for(const type of ['pointerdown','mousedown','dblclick','keydown'])root.addEventListener(type,e=>e.stopPropagation());resize();
}
const style=document.createElement('style');style.textContent='.dom-widget.luci-latent-wrapper{pointer-events:none!important}.luci-latent-storage,.dom-widget.luci-latent-storage-wrapper{display:none!important;pointer-events:none!important;height:0!important}';document.head.append(style);
app.registerExtension({name:'Luci.LatentSize',beforeRegisterNodeDef(type,data){if(data.name!=='LuciLatentSize')return;const created=type.prototype.onNodeCreated;type.prototype.onNodeCreated=function(){const result=created?.apply(this,arguments);install(this);return result;};}});
