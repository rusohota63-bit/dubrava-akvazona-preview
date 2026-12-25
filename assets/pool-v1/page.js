const dialog=document.querySelector("dialog"), large=dialog.querySelector("img"), caption=dialog.querySelector("span");
let photos=[],pos=0,nameOfPlace="",startX;
function show(i){
 pos=(i+photos.length)%photos.length;
 large.alt=(photos[pos].querySelector("img")||{}).alt||nameOfPlace+". Фото "+(pos+1);
 large.src=photos[pos].href;
 caption.textContent=nameOfPlace+" · "+(pos+1)+" / "+photos.length;
}
const [closePhoto,prevPhoto,nextPhoto]=dialog.querySelectorAll("button");
closePhoto.onclick=()=>dialog.close();
prevPhoto.onclick=()=>show(pos-1);
nextPhoto.onclick=()=>show(pos+1);
dialog.addEventListener("keydown",e=>{
 if(e.key==="ArrowLeft") show(pos-1);
 if(e.key==="ArrowRight") show(pos+1);
});
large.addEventListener("touchstart",e=>{startX=e.touches.length===1?e.touches[0].clientX:null},{passive:true});
large.addEventListener("touchend",e=>{
 if(startX===null)return;
 const diff=e.changedTouches[0].clientX-startX;
 if(Math.abs(diff)>50)show(pos-Math.sign(diff));
 startX=null;
});
document.querySelectorAll(".album").forEach(album=>{
 const rail=album.querySelector(".rail"),step=album.querySelector(".steps");
 const [back,next]=step.querySelectorAll("button");
 const update=()=>{
  const end=rail.scrollWidth-rail.clientWidth;
  step.hidden=end<2;back.disabled=rail.scrollLeft<2;next.disabled=rail.scrollLeft>end-2;
 };
 [back,next].forEach((b,i)=>b.onclick=()=>rail.scrollBy({left:(i?1:-1)*rail.clientWidth,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"}));
 new ResizeObserver(update).observe(rail);rail.addEventListener("scroll",update);update();
 const all=[...album.querySelectorAll(".feature,.rail a")];
 all.forEach((link,i)=>link.onclick=e=>{
  if(e.ctrlKey||e.metaKey||!dialog.showModal)return;
  e.preventDefault();photos=all;nameOfPlace=album.dataset.name;
  document.querySelectorAll('video').forEach(v=>v.pause());show(i);dialog.showModal();
 });
});
