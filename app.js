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
  m.src=src.startsWith('assets/')?src:'assets/projects/'+src;
  stage.replaceChildren(m);viewer.showModal();
  if(video)m.play().catch(()=>{});
}
viewer.onclose=()=>{stage.querySelector('video')?.pause();stage.replaceChildren()};
all('dialog:not(#project-dialog)').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})});
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-img]');
 if(button)show(button.dataset.img,button.querySelector('img').alt);
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-pos]');
 if(!b)return;
 const gallery=b.closest('.gallery');
 if(!gallery)return;
 gallery.querySelectorAll('video').forEach(v=>v.pause());
 gallery.querySelectorAll('figure').forEach((figure,i)=>{
   const selected=i===Number(b.dataset.pos);
   figure.hidden=!selected;
   const frame=figure.querySelector('iframe[data-src]');
   if(frame){
     if(selected && !frame.hasAttribute('src'))frame.src=frame.dataset.src;
     if(!selected)frame.removeAttribute('src');
   }
 });
 gallery.querySelectorAll('[data-pos]').forEach(a=>a.setAttribute('aria-pressed',a===b));
});
if($('.hero')){
 const filters=all('[data-filter]');
 function filter(selected){
  let val=typeof selected==='string'?selected:new URLSearchParams(location.search).get('work');
  if(!filters.some(b=>b.dataset.filter===val))val='featured';
  filters.forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===val));
  all('.card').forEach(a=>a.hidden=val!=='all'&&!a.dataset.tags.split(' ').includes(val));
  $('#seeall').textContent=val==='all'?'Show featured projects':'Show all 22 projects';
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
  let visible=false, frame=0, prev=0, lastSwap=0;
  const lanes=all('.lane').map((lane,n)=>({
    el:lane,n,tiles:[...lane.children],offset:n===0?-.53:-.02,
    direction:n===0?-1:1,stop:false
  }));
  const ready=()=>visible&&!paused&&!document.hidden&&!$('dialog[open]');
  const media=new Set();
  const play=v=>{v.muted=true;v.play().catch(()=>{})};
  function draw(dt){
    for(const strip of lanes){
      const len=strip.tiles.length;
      if(!strip.stop)strip.offset=(strip.offset+strip.direction*dt*(strip.n ? .095 : .112))%len;
      strip.tiles.forEach((tile,i)=>{
        const y=((i+strip.offset+1.35+len)%len)-1.35;
        tile.style.transform='translate3d(0,'+(y*100).toFixed(3)+'%,0)';
      });
    }
  }
  // Exchange tiles only when both are completely outside the visible gallery.
  function swapHiddenTiles(){
    if(lanes.length!==2 || lanes.some(l=>l.stop))return false;
    const bounds=panel.getBoundingClientRect();
    const hidden=lanes.map(l=>l.tiles.map((tile,i)=>({tile,i})).filter(({tile})=>{
      const r=tile.getBoundingClientRect();
      return r.bottom<bounds.top-8 || r.top>bounds.bottom+8;
    }));
    if(!hidden[0].length || !hidden[1].length)return false;
    const a=hidden[0][Math.floor(Math.random()*hidden[0].length)];
    const b=hidden[1][Math.floor(Math.random()*hidden[1].length)];
    lanes[0].tiles[a.i]=b.tile;lanes[1].tiles[b.i]=a.tile;
    lanes[0].el.append(b.tile);lanes[1].el.append(a.tile);
    return true;
  }
  function run(time){
    if(prev)draw(Math.min(.07,(time-prev)/1000));
    prev=time;
    if(time-lastSwap>8000 && swapHiddenTiles()){lastSwap=time;draw(0)}
    frame=requestAnimationFrame(run);
  }
  const watchMedia=new IntersectionObserver(entries=>{
    entries.forEach(({target:v,isIntersecting})=>{
      if(isIntersecting){media.add(v);if(ready())play(v)}
      else{media.delete(v);v.pause()}
    });
  },{root:panel});
  panel.querySelectorAll('video').forEach(v=>watchMedia.observe(v));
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
  [$('#viewer'),$('#project-dialog')].filter(Boolean).forEach(dialog=>
    new MutationObserver(update).observe(dialog,{attributes:true,attributeFilter:['open']}));
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting && entry.intersectionRatio>.025;update();
  },{rootMargin:'-82px 0px 0px',threshold:[0,.026]}).observe(panel);
  update();

  const modes=all('.modes button');
  const phoneLayout=matchMedia('(max-width: 640px)');
  function setDefaultLayout(){
    const list=phoneLayout.matches;
    $('.cards').classList.toggle('list',list);
    modes.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===(list?1:0))));
  }
  setDefaultLayout();
  phoneLayout.addEventListener('change',setDefaultLayout);
  modes.forEach((button,i)=>button.onclick=()=>{
    modes.forEach(b=>b.setAttribute('aria-pressed',b===button));
    $('.cards').classList.toggle('list',i===1);
    $('#projects').scrollIntoView({block:'start',behavior:'instant'});
    $('.cards').classList.remove('refined');
    requestAnimationFrame(()=>requestAnimationFrame(()=>$('.cards').classList.add('refined')));
  });
  // Silent project previews load on demand. Keep all original covers as fallbacks.
  for(const [id,src] of Object.entries({0:'bench-lapse',3:'robotic-arm',9:'audio-cnn-demo',12:'ble-car',15:'drill-press'})){
    const card=$('.item'+id),photo=card.querySelector('.photo');
    let video,wanted=false;
    function start(){
      if(reduced.matches || paused || $('.cards').classList.contains('list'))return;
      wanted=true;
      if(!video){
        video=document.createElement('video');
        video.muted=video.loop=video.playsInline=true;
        video.setAttribute('aria-hidden','true');
        video.src=({"ble-car": "assets/projects/bluetooth-vehicle/ble-car.mp4", "calsol-battery-box": "assets/projects/calsol-vehicle/calsol-battery-box.mp4", "robotic-arm": "assets/projects/extendable/robotic-arm.mp4", "drill-press": "assets/projects/hydratrack/drill-press.mp4", "audio-cnn-demo": "assets/projects/audio-cnn/audio-cnn-demo.mp4", "soldering-esp32": "assets/projects/esp32/soldering-esp32.mp4", "calsol-drive": "assets/projects/calsol-vehicle/calsol-drive.mp4"})[src] || 'assets/projects/esp32/'+src+'.mp4';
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


// Open project details in a dialog on the homepage.
const projectDialog=$('#project-dialog');
if(projectDialog){
 const cases=new Map(all('template[data-case]').map(t=>[t.dataset.case,t]));
 let opener=null;
 document.addEventListener('click',e=>{
   const link=e.target.closest('a[href]');
   if(!link || e.defaultPrevented || e.button!==0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey ||
      link.closest('#project-dialog') || link.target==='_blank')return;
   const href=link.getAttribute('href');
   if(!cases.has(href))return;
   e.preventDefault();
   opener=link.closest('dialog')?null:link;
   const content=projectDialog.querySelector('.project-dialog-content');
   content.replaceChildren(cases.get(href).content.cloneNode(true));
   content.querySelectorAll('.gallery').forEach(gallery=>{
     let choices=gallery.querySelector('.choices');
     if(!choices){
       choices=document.createElement('div');
       choices.className='choices';
       gallery.append(choices);
     }
     content.querySelectorAll('.resource-links a').forEach(link=>{
       const url=new URL(link.href,location.href);
       const pdf=url.pathname.toLowerCase().endsWith('.pdf');
       const youtube=['www.youtube.com','youtube.com','youtu.be'].includes(url.hostname);
       if(!pdf && !youtube)return;
       const id=youtube?(url.hostname==='youtu.be'?url.pathname.slice(1):url.searchParams.get('v')):null;
       if(youtube && !id)return;
       const figure=document.createElement('figure');
       figure.hidden=true;
       const label=link.textContent.trim();
       const frame=document.createElement('iframe');
       frame.title=label;
       frame.className='resource-frame';
       frame.dataset.src=pdf?url.href:'https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id);
       frame.allowFullscreen=true;
       if(youtube)frame.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
       if(youtube){
         figure.dataset.thumb='https://img.youtube.com/vi/'+encodeURIComponent(id)+'/hqdefault.jpg';
       }else{
         const name=url.pathname.split('/').pop().replace(/\.pdf$/i,'');
         const thumbs=['bluetooth-vehicle-writeup','guitar-treble-writeup','hydratrack-poster','eagle-workbook','eagle-drawings-materials','eagle-photos'];
         if(thumbs.includes(name)){
           const base=url.pathname.slice(0,url.pathname.lastIndexOf('/')+1);
           figure.dataset.thumb=base+name+'.jpg';
         }
         figure.dataset.kind='pdf';
       }
       const caption=document.createElement('figcaption');
       caption.textContent=label;
       figure.append(frame,caption);
       gallery.insertBefore(figure,choices);
     });
     const figures=[...gallery.querySelectorAll('figure')];
     if(figures.length<2)return;
     figures.forEach((figure,i)=>{
       if(choices.querySelector('[data-pos="'+i+'"]'))return;
       const button=document.createElement('button');
       button.type='button';
       button.dataset.pos=i;
       button.setAttribute('aria-pressed',String(i===0));
       choices.append(button);
     });
     choices.classList.add('gallery-thumbnails');
     choices.setAttribute('aria-label','Project media');
     figures.forEach((figure,i)=>{
       const button=choices.querySelector('[data-pos="'+i+'"]');
       if(!button)return;
       const media=figure.querySelector('img,video');
       const src=figure.dataset.thumb||media?.getAttribute('poster')||media?.getAttribute('src');
       const label=figure.querySelector('figcaption')?.textContent||'Media '+(i+1);
       button.replaceChildren();
       button.setAttribute('aria-label',label);
       if(src && (figure.dataset.thumb || media?.tagName==='IMG'||media?.hasAttribute('poster'))){
         const image=document.createElement('img');
         image.src=src;
         image.alt='';
         button.append(image);
       }else{
         const icon=document.createElement('span');
         icon.className='thumbnail-play';
         icon.textContent=figure.dataset.kind==='pdf'?'PDF':'▶';
         icon.setAttribute('aria-hidden','true');
         button.append(icon);
       }
       const caption=document.createElement('span');
       caption.className='thumbnail-label';
       caption.textContent=label;
       button.append(caption);
     });
   });
   const title=content.querySelector('.case-title');
   if(title){title.id='project-dialog-title';projectDialog.setAttribute('aria-labelledby',title.id)}
   const parent=link.closest('dialog[open]');
   if(parent)parent.close();
   projectDialog.showModal();
   projectDialog.scrollTop=0;
 });
 projectDialog.querySelector('.project-close').onclick=()=>projectDialog.close();
 projectDialog.addEventListener('click',e=>{
   if(e.target!==projectDialog)return;
   const r=projectDialog.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)projectDialog.close();
 });
 projectDialog.addEventListener('close',()=>{
   projectDialog.querySelectorAll('video').forEach(v=>v.pause());
   projectDialog.querySelector('.project-dialog-content').replaceChildren();
   opener?.focus({preventScroll:true});
   opener=null;
 });
}

const scrollTrack=$('.scroll-track');
if(scrollTrack){
  const handle=scrollTrack.querySelector('.scroll-handle');
  let dragging=false;
  function seek(fraction){
    const max=Math.max(0,document.documentElement.scrollHeight-innerHeight);
    window.scrollTo({top:Math.max(0,Math.min(1,fraction))*max,behavior:'instant'});
    scheduleScrollTrack();
  }
  function seekPointer(e){
    const rect=scrollTrack.getBoundingClientRect();
    const width=handle.offsetWidth;
    seek((e.clientX-rect.left-width/2)/Math.max(1,rect.width-width));
  }
  handle?.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    dragging=true;
    handle.setPointerCapture(e.pointerId);
    handle.classList.add('dragging');
    e.preventDefault();
  });
  handle?.addEventListener('pointermove',e=>{if(dragging)seekPointer(e)});
  function stopDragging(){
    dragging=false;
    handle.classList.remove('dragging');
  }
  handle?.addEventListener('pointerup',stopDragging);
  handle?.addEventListener('pointercancel',stopDragging);
  handle?.addEventListener('lostpointercapture',stopDragging);
  handle?.addEventListener('keydown',e=>{
    const current=Number(handle.getAttribute('aria-valuenow'))/100;
    const steps={ArrowLeft:-.02,ArrowDown:.02,ArrowRight:.02,ArrowUp:-.02,PageDown:.1,PageUp:-.1};
    if(e.key==='Home'||e.key==='End'){e.preventDefault();seek(e.key==='Home'?0:1)}
    else if(e.key in steps){e.preventDefault();seek(current+steps[e.key])}
  });
  let pending=false;
  function updateScrollTrack(){
    const available=document.documentElement.scrollHeight-window.innerHeight;
    const progress=available>0?Math.min(1,Math.max(0,window.scrollY/available)):0;
    scrollTrack.style.setProperty('--progress',progress);
    handle?.setAttribute('aria-valuenow',String(Math.round(progress*100)));
    pending=false;
  }
  function scheduleScrollTrack(){
    if(!pending){pending=true;requestAnimationFrame(updateScrollTrack)}
  }
  window.addEventListener('scroll',scheduleScrollTrack,{passive:true});
  window.addEventListener('resize',scheduleScrollTrack);
  window.addEventListener('load',scheduleScrollTrack);
  new ResizeObserver(scheduleScrollTrack).observe(document.body);
  updateScrollTrack();
}

// Replay achievement counts when the stats re-enter the viewport.
const stats=$('.about-stats');
if(stats && 'IntersectionObserver' in window){
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const values=[...stats.querySelectorAll('strong')].map(el=>{
    const original=el.textContent.trim();
    const match=original.match(/^(\d+(?:\.\d+)?)(.*)$/);
    if(!match)return null;
    const visual=document.createElement('span');
    visual.setAttribute('aria-hidden','true');
    visual.textContent=original;
    const accessible=document.createElement('span');
    accessible.className='stat-accessible';
    accessible.textContent=original;
    el.replaceChildren(visual,accessible);
    return {visual,original,target:Number(match[1]),suffix:match[2],
      decimals:(match[1].split('.')[1]||'').length};
  });
  let generation=0;
  let visible=false;
  function reset(){
    generation++;
    stats.classList.remove('stats-visible');
    values.forEach(item=>{if(item)item.visual.textContent=item.original});
  }
  const observer=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting){
      visible=false;
      reset();
      return;
    }
    if(visible)return;
    visible=true;
    if(motion.matches)return;
    const run=++generation;
    stats.classList.add('stats-visible');
    values.forEach((item,index)=>{
      if(!item)return;
      let start;
      function tick(time){
        if(run!==generation)return;
        if(motion.matches){item.visual.textContent=item.original;return}
        if(start===undefined)start=time;
        const progress=Math.min(1,(time-start)/1100);
        const eased=1-Math.pow(1-progress,3);
        const value=item.decimals?(item.target*eased).toFixed(item.decimals):String(Math.round(item.target*eased));
        item.visual.textContent=value+item.suffix;
        if(progress<1)requestAnimationFrame(tick);
        else item.visual.textContent=item.original;
      }
      setTimeout(()=>requestAnimationFrame(tick),index*90);
    });
  },{threshold:.15});
  observer.observe(stats);
  motion.addEventListener('change',()=>{if(motion.matches)reset()});
}

// Draw section accents as headings enter the viewport.
if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  const headings=all('main section h2').filter(el=>!el.closest('template, .vehicle-story') && !el.classList.contains('case-title'));
  const headingObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      entry.target.classList.toggle('heading-visible',entry.isIntersecting);
    });
  },{threshold:.25});
  const contactLabel=$('#contact .eyebrow');
  if(contactLabel){
    contactLabel.classList.add('contact-label-animated');
    headingObserver.observe(contactLabel);
  }
  headings.forEach(heading=>{
    heading.classList.add('animated-heading');
    headingObserver.observe(heading);
  });
}

const vehicleSystem=$('#system-card');
if(vehicleSystem){
  const systems=[
    ['Solar array','Feeds energy into the high-voltage system. The ','Power distribution board','power-distribution',' I designed precharges this circuit before connecting it.'],
    ['Driver controls',"I raced Excalibur at the American Solar Challenge. On the electrical team, I've worked extensively on the schematic, layout, and firmware for the steering, lights, and sensors PCBs"],
    ['CAN network','CAN is the shared communication bus for vehicle subsystems. I designed a common ','ESP32 development board','esp32',' for that network and built a Raspberry Pi test bench for flashing and monitoring boards.'],
    ['Motors','Drives the car from the high-voltage system. The ','Power distribution board','power-distribution',' I designed precharges this circuit before connecting it.'],
    ['Battery pack',"A 150V battery pack that stores the car's energy. The ",'Battery module sense PCB','battery-sensing',' I helped design monitor voltage and temperature across 18+ lithium-ion modules, with isolated isoSPI communication for the BMS.']
  ];
  const order=[0,4,2,3,1];
  const orderedSystems=order.map(id=>systems[id]);
  const systemPins=all('.pin[data-detail]');
  const viewport=vehicleSystem.querySelector('.system-gallery-window');
  const track=vehicleSystem.querySelector('.system-gallery-track');
  const dots=$('.system-dots');
  const prevEdge=vehicleSystem.querySelector('.gallery-edge-prev');
  const nextEdge=vehicleSystem.querySelector('.gallery-edge-next');
  let active=2;
  orderedSystems.forEach((system,index)=>{
    const slide=document.createElement('article');
    slide.className='system-slide';
    const heading=document.createElement('h3');
    heading.textContent=system[0];
    const paragraph=document.createElement('p');
    paragraph.append(document.createTextNode(system[1]));
    if(system[2]){
      const link=document.createElement('a');
      link.className='textlink';
      link.textContent=system[2];
      link.href='#project-'+system[3];
      paragraph.append(link,document.createTextNode(system[4]));
    }else paragraph.append('.');
    slide.append(heading,paragraph);
    track.append(slide);
    const dot=document.createElement('button');
    dot.type='button';
    dot.className='system-dot';
    dot.setAttribute('aria-label',system[0]);
    dot.addEventListener('click',()=>showSystem(index));
    dots.append(dot);
  });
  const slides=[...track.children];
  const before=slides.at(-1).cloneNode(true),after=slides[0].cloneNode(true);
  [before,after].forEach(slide=>{slide.inert=true;slide.setAttribute('aria-hidden','true')});
  track.prepend(before);
  track.append(after);
  let wrapTimer;
  function showSystem(index,instant=false){
    clearTimeout(wrapTimer);
    active=((index%systems.length)+systems.length)%systems.length;
    track.classList.toggle('instant',instant);
    track.style.transform='translateX('+(-(active+1)*100)+'%)';
    slides.forEach((slide,i)=>{
      slide.inert=i!==active;
      slide.setAttribute('aria-hidden',String(i!==active));
    });
    [...dots.children].forEach((dot,i)=>dot.setAttribute('aria-current',String(i===active)));
    systemPins.forEach(pin=>pin.setAttribute('aria-pressed',String(Number(pin.dataset.detail)===order[active])));
    vehicleSystem.hidden=false;
  }
  function step(direction){
    const target=active+direction;
    if(target>=0 && target<systems.length){showSystem(target);return}
    showSystem(target);
    track.style.transform='translateX('+ (target<0?0:-(systems.length+1)*100) +'%)';
    wrapTimer=setTimeout(()=>{
      wrapTimer=null;
      track.classList.add('instant');
      track.style.transform='translateX('+ (-(active+1)*100) +'%)';
      requestAnimationFrame(()=>requestAnimationFrame(()=>track.classList.remove('instant')));
    },720);
  }
  prevEdge.addEventListener('click',()=>step(-1));
  nextEdge.addEventListener('click',()=>step(1));
  systemPins.forEach(pin=>pin.addEventListener('click',()=>showSystem(order.indexOf(Number(pin.dataset.detail)))));
  function galleryKeys(event){
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
      event.preventDefault();step(event.key==='ArrowLeft'?-1:1);
      if(dots.contains(event.target))dots.children[active].focus();
    }
  }
  vehicleSystem.addEventListener('keydown',galleryKeys);
  dots.addEventListener('keydown',galleryKeys);
  let start=null,dragging=false;
  viewport.addEventListener('touchstart',event=>{
    if(wrapTimer){
      showSystem(active,true);wrapTimer=null;
      requestAnimationFrame(()=>track.classList.remove('instant'));
    }
    const t=event.touches[0];
    start=[t.clientX,t.clientY];dragging=false;
  },{passive:true});
  viewport.addEventListener('touchmove',event=>{
    if(!start)return;
    const t=event.touches[0],dx=t.clientX-start[0],dy=t.clientY-start[1];
    if(!dragging && Math.abs(dy)>Math.abs(dx) && Math.abs(dy)>10){start=null;return}
    if(Math.abs(dx)>8 || dragging){
      dragging=true;
      track.classList.add('dragging');
      track.style.transform='translateX(calc('+(-(active+1)*100)+'% + '+dx+'px))';
    }
  },{passive:true});
  function finishSwipe(event,cancel=false){
    if(!start)return;
    const dx=event.changedTouches[0].clientX-start[0];
    track.classList.remove('dragging');
    if(dragging && !cancel && Math.abs(dx)>Math.min(60,viewport.clientWidth*.18))step(dx<0?1:-1);
    else showSystem(active);
    start=null;dragging=false;
  }
  viewport.addEventListener('touchend',event=>finishSwipe(event),{passive:true});
  viewport.addEventListener('touchcancel',event=>finishSwipe(event,true),{passive:true});
  showSystem(2,true);
  requestAnimationFrame(()=>requestAnimationFrame(()=>track.classList.remove('instant')));
}

// Illustrative vehicle power-on sequence.
const powerButton=$('.power-toggle');
if(powerButton){
  const vehicle=$('.vehicle');
  all('.diagram-wires .wire-base').forEach(base=>{
    const glow=base.cloneNode();
    glow.classList.remove('wire-base');
    glow.classList.add('wire-glow');
    glow.setAttribute('pathLength','100');
    base.after(glow);
  });
  const status=$('.power-status');
  const pins=all('.vehicle .pin[data-detail]');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const fadeDuration=1000,prechargeDuration=5000;
  vehicle.style.setProperty('--system-fade-duration',fadeDuration+'ms');
  let powered=false,frame=0;
  const readouts=new Map();
  const svgNS='http://www.w3.org/2000/svg';
  const voltageLayer=document.createElementNS(svgNS,'g');
  voltageLayer.setAttribute('class','wire-voltages');
  voltageLayer.setAttribute('aria-hidden','true');
  $('.vehicle .car').append(voltageLayer);
  const tips=[[187,285,'start'],[883,294,'end'],[510,637,'start'],[910,614,'end'],[262,603,'start']];
  tips.forEach(([x,y,anchor],id)=>{
    const output=document.createElementNS(svgNS,'text');
    output.setAttribute('x',x);
    output.setAttribute('y',y+(id===0||id===1?19:-12));
    output.setAttribute('text-anchor',anchor);
    voltageLayer.append(output);
    readouts.set(id,output);
  });
  function voltage(id,value){
    const output=readouts.get(id);
    if(output)output.textContent=Math.round(value)+' V';
  }
  function setPin(id,state){
    const pin=pins.find(p=>p.dataset.detail===String(id));
    if(pin)pin.dataset.powerState=state;
    return pin;
  }
  powerButton.addEventListener('click',()=>{
    powered=!powered;
    cancelAnimationFrame(frame);
    vehicle.style.setProperty('--wire-charge','0');
    powerButton.setAttribute('aria-pressed',String(powered));
    powerButton.querySelector('span').textContent=powered?'Power off':'Power on';
    pins.forEach(pin=>{delete pin.dataset.powerState;pin.style.removeProperty('--charge')});
    if(!powered){
      readouts.forEach(output=>output.textContent='');
      status.textContent='Simulation off';return
    }
    [0,1,2,3,4].forEach(id=>voltage(id,0));
    [4,2,1].forEach(id=>setPin(id,'on'));
    const charging=[setPin(3,'charging'),setPin(0,'charging')].filter(Boolean);
    status.textContent='Precharging…';
    function complete(){
      [0,3,4].forEach(id=>voltage(id,150));
      [1,2].forEach(id=>voltage(id,24));
      charging.forEach(pin=>{pin.dataset.powerState='on';pin.style.removeProperty('--charge')});
      status.textContent='All systems on';
    }
    if(motion.matches){complete();return}
    let start;
    function tick(time){
      if(start===undefined)start=time;
      const progress=Math.min(1,(time-start)/prechargeDuration);
      const fadeProgress=Math.min(1,(time-start)/fadeDuration);
      vehicle.style.setProperty('--wire-charge',String(progress*100));
      [0,3].forEach(id=>voltage(id,150*progress));
      voltage(4,150*fadeProgress);
      [1,2].forEach(id=>voltage(id,24*fadeProgress));
      charging.forEach(pin=>pin.style.setProperty('--charge',(progress*100)+'%'));
      if(progress<1)frame=requestAnimationFrame(tick);
      else complete();
    }
    frame=requestAnimationFrame(tick);
  });
}
