'use strict';
const $=id=>document.getElementById(id),video=$('camera');
let stream=null,facing='user',busy=false,shots=[],file=null,photoURL='',session=0;
// Keep the supplied artwork intact; remove sample scenery only inside the windows at runtime.
const WINDOWS=[{x:62,y:253,w:475,h:304},{x:63,y:632,w:475,h:304},{x:63,y:1011,w:475,h:304}];
let frameOverlay=null,frameError=null;
const frameReady=new Promise((resolve,reject)=>{
 const image=new Image();
 image.onload=()=>{try{
  if(image.naturalWidth!==600||image.naturalHeight!==1800)throw Error('Frame must be 600 × 1800 pixels.');
  const overlay=document.createElement('canvas');overlay.width=600;overlay.height=1800;
  const c=overlay.getContext('2d',{willReadFrequently:true});c.drawImage(image,0,0);
  for(const r of WINDOWS){const pixels=c.getImageData(r.x,r.y,r.w,r.h),d=pixels.data;
   for(let i=0;i<d.length;i+=4){const red=d[i],green=d[i+1],blue=d[i+2];
    // Preserve burgundy decorative strokes crossing the image openings.
    if(!(red>90&&red>green*1.35&&red>blue*1.35))d[i+3]=0;
   }c.putImageData(pixels,r.x,r.y);
  }frameOverlay=overlay;resolve();
 }catch(e){reject(e);}};
 image.onerror=()=>reject(Error('Frame could not load. Upload photostrip-frame.png beside index.html.'));
 image.src='photostrip-frame.png?v=custom-1';
}).catch(e=>{frameError=e;});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function stop(){if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;}
function controls(){for(const id of ['start','switch','shoot','retake','save','print','paper'])$(id).disabled=busy;$('start').hidden=!!stream;$('switch').hidden=!stream;$('shoot').hidden=!stream;}
function crop(c,source,x,y,w,h,mirror=false){const sw=source.videoWidth||source.width,sh=source.videoHeight||source.height;if(!sw||!sh)throw Error('Camera is not ready. Try again.');const scale=Math.max(w/sw,h/sh),cw=w/scale,ch=h/scale;c.save();c.translate(x+(mirror?w:0),y);if(mirror)c.scale(-1,1);c.drawImage(source,(sw-cw)/2,(sh-ch)/2,cw,ch,0,0,w,h);c.restore();}
async function openCamera(){if(busy)return;busy=true;controls();stop();try{if(!navigator.mediaDevices?.getUserMedia)throw Error('Open this site over HTTPS to use the camera.');stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:facing},width:{ideal:1600},height:{ideal:1200},aspectRatio:{ideal:4/3}}});video.srcObject=stream;await video.play();video.style.transform=facing==='user'?'scaleX(-1)':'none';$('placeholder').hidden=true;$('status').textContent='Camera ready. Tap Start when everyone is in position.';}catch(e){stop();$('placeholder').hidden=false;$('status').textContent=e.name==='NotAllowedError'?'Allow camera access in Safari settings, then try again.':e.message;}finally{busy=false;controls();}}
function valid(token){if(token!==session||document.hidden||!stream?.active||!video.videoWidth)throw Error('Session paused. Keep this page open and try again.');}
async function capture(){if(busy||!stream)return;busy=true;controls();await frameReady;if(frameError){$('status').textContent=frameError.message;busy=false;controls();return;}const token=++session;shots=[];$('thumbnails').replaceChildren();$('status').textContent='';try{for(let i=0;i<3;i++){$('progress').textContent=`Photo ${i+1} of 3 · Get ready!`;for(let n=3;n>0;n--){valid(token);$('countdown').textContent=n;$('countdown').hidden=false;await sleep(1000);}valid(token);$('countdown').hidden=true;const raw=document.createElement('canvas');raw.width=1200;raw.height=900;crop(raw.getContext('2d'),video,0,0,1200,900,facing==='user');shots.push(raw);const thumb=new Image();thumb.src=raw.toDataURL('image/jpeg',.8);thumb.alt=`Photo ${i+1} captured`;$('thumbnails').append(thumb);await sleep(650);}makeStrip();$('capturePanel').hidden=true;$('reviewPanel').hidden=false;stop();$('status').textContent='Your strip is ready.';}catch(e){shots=[];$('thumbnails').replaceChildren();$('status').textContent=e.message;$('progress').textContent='Tap Start to take a fresh set of three photos.';}finally{$('countdown').hidden=true;busy=false;controls();}}
function makeStrip(){
 if(!frameOverlay||shots.length!==3)throw Error('Frame or photos are not ready.');
 const canvas=document.createElement('canvas');canvas.width=600;canvas.height=1800;
 const c=canvas.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,600,1800);
 WINDOWS.forEach((r,i)=>crop(c,shots[i],r.x,r.y,r.w,r.h));
 c.drawImage(frameOverlay,0,0);
 photoURL=canvas.toDataURL('image/jpeg',.95);$('result').src=photoURL;
 const bytes=Uint8Array.from(atob(photoURL.split(',')[1]),x=>x.charCodeAt(0));
 file=new File([bytes],`hafiy-aina-strip-${Date.now()}.jpg`,{type:'image/jpeg'});
}
async function save(){if(!file||busy)return;busy=true;controls();try{if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:'Hafiy & Aina · Photo strip'});}else{const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}$('saveNote').hidden=false;}catch(e){if(e.name!=='AbortError'){$('saveNote').hidden=false;$('status').textContent='Press and hold the strip to save the image.';}}finally{busy=false;controls();}}
function printStrip(){if(!file)return;const pair=$('paper').value==='pair';document.body.classList.toggle('pair',pair);let style=$('printSize');if(!style){style=document.createElement('style');style.id='printSize';document.head.append(style);}style.textContent=`@page {size:${pair?'4in':'2in'} 6in;margin:0}`;const sheet=$('printSheet');sheet.replaceChildren();for(let i=0;i<(pair?2:1);i++){const img=new Image();img.src=photoURL;img.alt='Photo strip';sheet.append(img);}Promise.all([...sheet.querySelectorAll('img')].map(img=>img.decode())).then(()=>window.print()).catch(()=>{$('status').textContent='Could not prepare print. Try again.';});}
$('start').onclick=openCamera;$('shoot').onclick=capture;$('switch').onclick=()=>{facing=facing==='user'?'environment':'user';openCamera();};$('save').onclick=save;$('print').onclick=printStrip;$('retake').onclick=()=>{shots=[];file=null;photoURL='';$('result').removeAttribute('src');$('printSheet').replaceChildren();$('thumbnails').replaceChildren();$('saveNote').hidden=true;$('reviewPanel').hidden=true;$('capturePanel').hidden=false;$('progress').textContent='A fresh set of three happy moments.';openCamera();};
window.addEventListener('pagehide',()=>{session++;stop();});document.addEventListener('visibilitychange',()=>{if(document.hidden){session++;stop();}else{controls();$('placeholder').hidden=!!stream;}});controls();
