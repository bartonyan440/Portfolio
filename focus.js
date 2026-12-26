const scene=document.querySelector('#scene'), toggle=document.querySelector('button');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
toggle.hidden=false;
toggle.onclick=()=>{
 const full=scene.classList.toggle('full');
 toggle.setAttribute('aria-pressed',String(full));
 toggle.textContent=full?'Show lens':'Full focus';
};
function place(x,y){
 scene.style.setProperty('--x',x+'%');
 scene.style.setProperty('--y',y+'%');
}
scene.addEventListener('pointermove',e=>{
 if(reduce.matches||e.pointerType==='touch')return;
 const b=scene.getBoundingClientRect();
 place(Math.max(16,Math.min(84,100*(e.clientX-b.left)/b.width)),Math.max(18,Math.min(82,100*(e.clientY-b.top)/b.height)));
});
scene.addEventListener('pointerleave',()=>{scene.style.removeProperty('--x');scene.style.removeProperty('--y')});
window.ScrollCraft?.mount(document);

const video = scene.querySelector('video'), play = document.querySelector('#play');
let wanted = !reduce.matches && !navigator.connection?.saveData;
let visible = false;
play.hidden=false;
function sync(){
 if(wanted && visible && !document.hidden){
   if(!video.hasAttribute('src'))video.src='assets/quay.mp4';
   video.play().catch(()=>{if(video.paused)play.textContent='Play video'});
 }else video.pause();
}
video.onplaying=()=>play.textContent='Pause video';
video.onpause=()=>play.textContent='Play video';
play.onclick=()=>{wanted=video.paused;sync()};
reduce.addEventListener('change',()=>{if(reduce.matches){wanted=false;sync()}});
document.addEventListener('visibilitychange',sync);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(scene);

// Match the focus ring to the film clock so pausing also freezes the lens.
// The gull enters from the right just after 5.4 seconds.
function ease(t){
 const u=Math.min(1,Math.max(0,t));
 return u*u*(3-2*u);
}
function drawLens(){
 const t=video.currentTime;
 const open=reduce.matches || !video.readyState ? 0 :
   1-ease(t/1.65)+ease((t-3.45)/1.85);
 scene.style.setProperty('--scale',1+open*3.25);
 scene.style.setProperty('--rim',1-ease(open*2.8));
}
function animateLens(){
 drawLens();
 if(!video.paused && !reduce.matches) requestAnimationFrame(animateLens);
}
video.addEventListener('playing',animateLens);
video.addEventListener('seeked',drawLens);
reduce.addEventListener('change',drawLens);

// Topic links also work when opened from a bookmark.
function showQuestion(){
 const item=document.getElementById(location.hash.slice(1));
 if(item?.tagName==='DETAILS') item.open=true;
}
document.querySelectorAll('.paths a').forEach(link=>link.addEventListener('click',()=>{
 const item=document.getElementById(link.hash.slice(1));
 if(item?.tagName==='DETAILS')item.open=true;
}));
window.addEventListener('hashchange',showQuestion);
showQuestion();
