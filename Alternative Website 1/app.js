const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
function menu(open){
  $('.menu').setAttribute('aria-expanded',open);
  $('nav').classList.toggle('open',open);
}
$('.menu').onclick=()=>menu(!$('nav').classList.contains('open'));
$('nav').onclick=()=>menu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('open')){menu(false);$('.menu').focus()}});
document.addEventListener('click',e=>{if(!e.target.closest('header'))menu(false)});
const viewer=$('#viewer'),stage=$('#stage');
function show(src,description,video=false){
  const m=document.createElement(video?'video':'img');
  if(video){m.controls=true;m.playsInline=true;m.setAttribute('aria-label',description)}
  else m.alt=description;
  m.src='media/'+src;
  stage.replaceChildren(m);viewer.showModal();
  if(video)m.play().catch(()=>{});
}
viewer.onclose=()=>{stage.querySelector('video')?.pause();stage.replaceChildren()};
all('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})});
all('[data-img]').forEach(b=>b.onclick=()=>show(b.dataset.img,b.querySelector('img').alt));
all('[data-pos]').forEach(b=>b.onclick=()=>{
 all('.gallery video').forEach(v=>v.pause());
 all('figure').forEach((f,i)=>f.hidden=i!==Number(b.dataset.pos));
 all('[data-pos]').forEach(a=>a.setAttribute('aria-pressed',a===b))
});
$('.copy').onclick=async()=>{
 const address=$('.email a').textContent;
 try{await navigator.clipboard.writeText(address);$('.email span').textContent='Copied'}
 catch{const range=document.createRange();range.selectNodeContents($('.email a'));getSelection().removeAllRanges();getSelection().addRange(range);$('.email span').textContent='Email selected'}
 setTimeout(()=>$('.email span').textContent='',2200);
};
if($('.hero')){
 $('.reel').onclick=()=>show('ahmed-reel.mp4','Engineering highlights, silent with captions',true);
 const notes=[
 ['Solar array','Excalibur carries solar cells across its upper surface. On the power distribution project, I worked on precharge for the solar and motor circuits, as well as conversion to the 24 V supply.','Power distribution board','power-distribution'],
 ['Driver controls','I raced Excalibur at the American Solar Challenge. On the electrical team, I’ve also worked on steering electronics, sensors and lights. I now help lead development for the next car.','CalSol vehicle electronics','calsol'],
 ['CAN network','CAN is the shared communication bus between vehicle subsystems. I designed a common ESP32 board for that network and built a Raspberry Pi test bench for flashing and monitoring boards.','ESP32 development board','esp32']
 ];
 all('.pin').forEach(b=>b.onclick=()=>{
 const [name,detail,label,link]=notes[b.dataset.detail];
 $('#system h2').textContent=name;$('#system p').textContent=detail;$('#system a').textContent=label;$('#system a').href=link+'.html';$('#system').showModal()
 });
 const filters=all('[data-filter]');
 function filter(selected){
  let val=typeof selected==='string'?selected:new URLSearchParams(location.search).get('work');
  if(!filters.some(b=>b.dataset.filter===val))val='featured';
  filters.forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===val));
  all('.card').forEach(a=>a.hidden=val!=='all'&&!a.dataset.tags.split(' ').includes(val));
  $('#seeall').textContent=val==='all'?'Show featured projects':'Show all 23 projects';
  $('#projects .sectionhead h2').firstChild.textContent=val==='all'?'All projects':'Projects';
 }
 function choose(val){
  const url=new URL(location.href);
  if(val==='featured')url.searchParams.delete('work');else url.searchParams.set('work',val);
  url.hash='projects';
  if(location.protocol!=='file:')history.pushState({},'',url);
  $('.cards').classList.remove('refined');
  filter(val);
  requestAnimationFrame(()=>requestAnimationFrame(()=>$('.cards').classList.add('refined')));
 }
 filters.forEach(b=>b.onclick=()=>{
   choose(b.dataset.filter);
   $('#projects').scrollIntoView({block:'start',behavior:'instant'});
 });
 $('#seeall').onclick=()=>{choose($('[data-filter="all"]').getAttribute('aria-pressed')==='true'?'featured':'all');$('#projects').scrollIntoView();$('.choices [aria-pressed=true]').focus({preventScroll:true})};
 addEventListener('popstate',filter);filter();
}

if ($('.collage')) {
  const panel=$('.collage'), toggle=$('.motion'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let paused=reduced.matches || Boolean(navigator.connection?.saveData);
  let visible=false, frame=0, prev=0;
  const lanes=all('.lane').map((lane,n)=>({
    el:lane, n, tiles:[...lane.children], offset:n===0?-.53:-.02,
    direction:n===0?-1:1, stop:false
  }));
  const ready=()=>visible&&!paused&&!document.hidden&&!$('dialog[open]');
  const media=new Set();
  const play=v=>{v.muted=true;v.play().catch(()=>{})};
  // Wrap the real frames at the ends, so no duplicate links or duplicate video downloads.
  function draw(dt){
    for(const strip of lanes){
      const len=strip.tiles.length;
      if(!strip.stop) strip.offset=(strip.offset+strip.direction*dt*(strip.n ? .095 : .112))%len;
      strip.tiles.forEach((tile,i)=>{
        const y=((i+strip.offset+1.35+len)%len)-1.35;
        tile.style.transform='translate3d(0,'+(y*100).toFixed(3)+'%,0)';
      });
    }
  }
  function run(t){
    draw(prev?Math.min(.07,(t-prev)/1000):0);prev=t;
    frame=requestAnimationFrame(run);
  }
  const watchMedia=new IntersectionObserver(entries=>{
    entries.forEach(({target:v,isIntersecting})=>{
      if(isIntersecting){media.add(v);if(ready())play(v)}
      else{media.delete(v);v.pause()}
    })
  },{root:panel});
  all('.tile video').forEach(v=>watchMedia.observe(v));
  function update(){
    cancelAnimationFrame(frame);prev=0;
    toggle.setAttribute('aria-label',paused?'Play collage':'Pause collage');
    toggle.title=toggle.getAttribute('aria-label');
    toggle.classList.toggle('stopped',paused);
    $('.hero').classList.toggle('still',paused);
    media.forEach(v=>ready()?play(v):v.pause());
    if(ready())frame=requestAnimationFrame(run);
  }
  lanes.forEach(strip=>{
    strip.el.addEventListener('pointerenter',e=>{strip.stop=e.pointerType==='mouse'});
    strip.el.addEventListener('pointerleave',()=>strip.stop=false);
    strip.el.addEventListener('pointerdown',()=>strip.stop=true);
    strip.el.addEventListener('pointercancel',()=>strip.stop=false);
  });
  draw(0);
  toggle.onclick=()=>{paused=!paused;update()};
  document.addEventListener('visibilitychange',update);
  reduced.addEventListener('change',()=>{paused=reduced.matches;update()});
  new MutationObserver(update).observe(viewer,{attributes:true,attributeFilter:['open']});
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting && entry.intersectionRatio>.025;update();
  },{rootMargin:'-82px 0px 0px',threshold:[0,.026]}).observe(panel);
  new IntersectionObserver(([entry])=>{
    $('.vehicle').classList.toggle('on',entry.isIntersecting);
  },{threshold:.3}).observe($('.vehicle'));
  update();

  const modes=all('.modes button');
  modes.forEach((button,i)=>button.onclick=()=>{
    modes.forEach(b=>b.setAttribute('aria-pressed',b===button));
    $('.cards').classList.toggle('list',i===1);
    $('#projects').scrollIntoView({block:'start',behavior:'instant'});
    $('.cards').classList.remove('refined');
    requestAnimationFrame(()=>requestAnimationFrame(()=>$('.cards').classList.add('refined')));
  });
  // Silent project previews load on demand. Keep all original covers as fallbacks.
  for(const [id,src] of Object.entries({0:'bench-lapse',3:'robotic-arm',22:'track',9:'audio-cnn-demo',12:'ble-car',15:'drill-press'})){
    const card=$('.item'+id),photo=card.querySelector('.photo');
    let video,wanted=false;
    function start(){
      if(reduced.matches || paused || $('.cards').classList.contains('list'))return;
      wanted=true;
      if(!video){
        video=document.createElement('video');
        video.muted=video.loop=video.playsInline=true;
        video.setAttribute('aria-hidden','true');
        video.src='media/'+src+'.mp4';
        photo.append(video);
        video.onplaying=()=>{if(wanted)video.classList.add('running')};
      }
      play(video);
    }
    function stop(){
      wanted=false;
      if(video){video.classList.remove('running');video.pause()}
    }
    card.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')start()});
    card.addEventListener('pointerleave',stop);
    card.addEventListener('focus',start);
    card.addEventListener('blur',stop);
    new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)stop()}).observe(card);
  }
}
if ($('.formal')) {
  new IntersectionObserver(([entry])=>{
    $('header').classList.toggle('with-photo',!entry.isIntersecting);
  },{rootMargin:'-78px 0px 0px'}).observe($('.formal'));
}
