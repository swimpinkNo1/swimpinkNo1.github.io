const records=await fetch('./commercial-cases.json',{cache:'no-store'}).then(r=>r.json());
const id=new URLSearchParams(location.search).get('case'),p=records[id];
if(!p){document.querySelector('#title').textContent='Case file unavailable';document.querySelector('.case-meta').hidden=true;}else{
 document.title=p.title+' — Invisiblepalmistry';
 for(const [key,value] of Object.entries({title:p.title,category:p.category,period:p.year||'From the 2010–2023 portfolio',role:p.role}))document.getElementById(key).textContent=value;
 const gallery=document.querySelector('#gallery');if(p.playbackNote){const note=document.createElement('p');note.className='source-note';note.textContent=p.playbackNote;gallery.before(note);}
 p.gallery.forEach((src,i)=>{const figure=document.createElement('figure'),link=document.createElement('a'),image=document.createElement('img'),caption=document.createElement('figcaption');image.src=src;image.alt=p.title+' — complete original artwork';image.width=1920;image.height=1080;image.loading=i?'lazy':'eager';link.href=src;link.target='_blank';link.rel='noopener';link.title='View full-size original';link.append(image);caption.textContent='View full-size original ↗ · 1920 × 1080';figure.append(link,caption);gallery.append(figure);});
 const notes=document.createElement('section');notes.className='case-notes';notes.setAttribute('aria-label','Original case description');
 for(const block of p.notes||[]){const paragraph=document.createElement('p');paragraph.textContent=block.text;notes.append(paragraph);}gallery.after(notes);
 if(p.videos?.length){
  const films=document.createElement('section');films.className='case-films';films.setAttribute('aria-label','Project films');
  const eyebrow=document.createElement('p');eyebrow.className='label';eyebrow.textContent='THE FILMS / '+String(p.videos.length).padStart(2,'0');films.append(eyebrow);
  const filmsGrid=document.createElement('div');filmsGrid.className='case-films-grid';films.append(filmsGrid);
  if(p.videos.length===1)filmsGrid.classList.add('case-films-grid--single');
  const isMp4=video=>video.type==='mp4'||/\.mp4($|\?)/i.test(video.src||'');
  p.videos.forEach((video,i)=>{
   const figure=document.createElement('figure'),heading=document.createElement('h2'),caption=document.createElement('figcaption'),link=document.createElement('a');
   heading.textContent=String(i+1).padStart(2,'0')+' / '+video.title;
   let media;
   if(isMp4(video)){
    media=document.createElement('video');
    media.controls=true;media.playsInline=true;media.setAttribute('playsinline','');media.preload='metadata';
    media.src=video.src;if(video.poster)media.poster=video.poster;
    media.setAttribute('aria-label',video.title);
   }else{
    const createEmbed=()=>{
     const frame=document.createElement('iframe');
     frame.title=video.title;frame.loading='lazy';frame.allow='fullscreen';frame.allowFullscreen=true;frame.setAttribute('allowfullscreen','');
     return frame;
    };
    if(video.poster){
     media=document.createElement('button');media.type='button';media.className='film-facade';media.setAttribute('aria-label','Play '+video.title);
     const poster=document.createElement('img');poster.src=video.poster;poster.alt=video.title;poster.loading='lazy';
     const play=document.createElement('span');play.className='film-play';if(id==='pulmicort')play.classList.add('film-play--table');play.setAttribute('aria-hidden','true');
     media.append(poster,play);
     media.addEventListener('click',()=>{
      const frame=createEmbed();
      const url=new URL(video.src,location.href);
      let src=video.src;
      if(!url.searchParams.has('autoplay')){
       const hashIndex=src.indexOf('#');
       const base=hashIndex<0?src:src.slice(0,hashIndex),hash=hashIndex<0?'':src.slice(hashIndex);
       src=base+(base.includes('?')?(base.endsWith('?')||base.endsWith('&')?'':'&'):'?')+'autoplay=1'+hash;
      }
      frame.loading='eager';frame.allow='fullscreen; autoplay';frame.allowFullscreen=true;
      frame.src=src;
      media.replaceWith(frame);
      frame.focus({preventScroll:true});
     },{once:true});
    }else{
     media=createEmbed();media.src=video.src;
    }
   }
   link.href=video.link||video.src;link.target='_blank';link.rel='noopener';link.textContent='Open video in a new tab ↗';caption.append(link);
   figure.append(heading,media);
   if(video.description){const desc=document.createElement('p');desc.className='film-desc';desc.textContent=video.description;figure.append(desc);}
   figure.append(caption);filmsGrid.append(figure);
  });gallery.after(films);
  const hasLocal=p.videos.some(isMp4),hasEmbed=p.videos.some(video=>!isMp4(video));
  document.querySelector('main > .source-note').textContent=hasLocal&&hasEmbed
   ?'Original artwork and case descriptions from YH’s previous portfolio. Project films include archived commercial footage and Xinpianchang embeds.'
   :hasLocal
    ?'Original artwork and case descriptions from YH’s previous portfolio. Project films include archived commercial footage.'
    :'Original artwork and case descriptions from YH’s previous portfolio. Films are embedded from Xinpianchang.';
 }
}
