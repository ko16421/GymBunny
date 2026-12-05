// Decode the supplied sprite cells once, preserving the bunny's white interior.
const sheets=new Map();
async function frames(kind){
 if(sheets.has(kind))return sheets.get(kind);
 const pending=(async()=>{const img=new Image();img.src=`bunny-${kind}-sheet.${kind==='hearts'?'png':'jpg'}`;await img.decode();const rows=['idle','hearts'].includes(kind)?3:2,out=[];
 for(let i=0;i<rows*4;i++){const w=Math.round(img.width/4),h=Math.round(img.height/rows),c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,(i%4)*img.width/4,Math.floor(i/4)*img.height/rows,img.width/4,img.height/rows,0,0,w,h);const data=ctx.getImageData(0,0,w,h),p=data.data,seen=new Uint8Array(w*h),queue=[];
 const add=n=>{if(n<0||n>=w*h||seen[n])return;seen[n]=1;const j=n*4;if(p[j]>225&&p[j+1]>225&&p[j+2]>225){p[j+3]=0;queue.push(n);}};
 for(let x=0;x<w;x++){add(x);add((h-1)*w+x);}for(let y=0;y<h;y++){add(y*w);add(y*w+w-1);}for(let q=0;q<queue.length;q++){const n=queue[q];if(n%w)add(n-1);if(n%w<w-1)add(n+1);add(n-w);add(n+w);}ctx.putImageData(data,0,0);out.push(c);
 }return out;})();sheets.set(kind,pending);return pending;
}
class AnimatedBunny extends HTMLElement{
 connectedCallback(){this.canvas=document.createElement('canvas');this.canvas.width=160;this.canvas.height=160;this.canvas.setAttribute('role','img');this.canvas.setAttribute('aria-label',this.getAttribute('kind')==='hearts'?'Happy bunny celebrating with hearts':this.getAttribute('kind')==='face'?'Your forward-facing bunny':'Bunny hopping left, sitting, then hopping right');this.append(this.canvas);this.startedAt=Date.now();this.run=true;this.animate();}
 disconnectedCallback(){this.run=false;cancelAnimationFrame(this.raf);}
 async animate(){const face=this.getAttribute('kind')==='face';const celebrate=this.getAttribute('kind')==='hearts';const all=await Promise.all((celebrate?['hearts']:face?['idle']:['left','idle','right']).map(async k=>[k,await frames(k)]));if(!this.run)return;const assets=Object.fromEntries(all),ctx=this.canvas.getContext('2d');ctx.imageSmoothingEnabled=false;let last=-1;
 const tick=now=>{if(!this.run)return;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,t=Math.max(0,(Date.now()-this.startedAt)/1000),phase=t%20,kind=celebrate?'hearts':face?'idle':reduced?'idle':phase<6?'left':phase<10?'idle':phase<16?'right':'idle',index=reduced||face?0:Math.floor(t*8),list=assets[kind],frame=list[index%list.length]||list[0];if(index!==last||reduced){ctx.clearRect(0,0,160,160);const scale=Math.min(160/frame.width,160/frame.height);if(face){ctx.drawImage(frame,frame.width*.18,frame.height*.02,frame.width*.65,frame.height*.7,0,0,160,160);}else ctx.drawImage(frame,(160-frame.width*scale)/2,160-frame.height*scale,frame.width*scale,frame.height*scale);last=index;}this.raf=requestAnimationFrame(tick);};tick(performance.now());
 }
}
customElements.define('animated-bunny',AnimatedBunny);
