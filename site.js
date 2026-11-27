(() => {
  const KEY = 'sirah-school-content-v1';
  const DEFAULT_SITE = {
    settings: {
      masthead: 'PM Shri High School Sirah', subtitle: 'Sirah · Udhampur', schoolName: 'PM Shri High School Sirah',
      facebookUrl: 'https://www.facebook.com/people/Govt-Hs-School-Sirah/61559165432233/',
      developerEmail: '', developerPhone: ''
    },
    cover: {
      kicker: 'A school in Sirah · District Udhampur', title: 'Welcome|to our school.',
      dek: 'Welcome to PM Shri High School Sirah. Find school information, notices, photos and our school magazine here.',
      note: 'School information, photos and updates', location: 'Sirah, J&K',
      image: {src:'assets/sirah-school-front.webp', alt:'Students and staff gathered outside the PM Shri High School Sirah entrance', caption:'Students and staff outside the school.'}
    },
    feature: {
      main: {tag:'School life', title:'A school gathering', body:'Students and staff gathered outside PM Shri High School Sirah.', image:{src:'assets/school-community.webp',alt:'School staff and community members gathered outside the school building',caption:'A school community gathering'}},
      side: {tag:'At school', title:'Students gathered', body:'Students gathered outside PM Shri High School Sirah.', quote:'', image:{src:'assets/students-gathering-outside.webp',alt:'Students gathered outside the school building during a school gathering',caption:'Students gathered at school'}}
    },
    stories: [
      {tag:'Together',title:'A school gathering',body:'Students and staff gathered for a school event.',caption:'A gathering at the school · shared on Facebook',image:{src:'assets/community-celebration.webp',alt:'A school community celebration with staff and guests'}},
      {tag:'Around the table',title:'Time together',body:'A group sits together outside the classroom.',caption:'A community meal · shared on Facebook',image:{src:'assets/community-table.webp',alt:'School community sharing a meal together'}},
      {tag:'In the room',title:'A school meeting',body:'Teachers and visitors gathered indoors at the school.',caption:'A school gathering · shared on Facebook',image:{src:'assets/classroom-moment.webp',alt:'School staff and community at an indoor gathering'}},
      {tag:'In class',title:'A look inside the classroom',body:'A classroom snapshot from the school’s Facebook photos page: a teacher at the board and students following along.',caption:'Classroom moment · from the supplied Facebook HTML',image:{src:'assets/classroom-lesson.webp',alt:'Teacher at a whiteboard facing students in a classroom'}}
    ],
    gallery: [
      {caption:'Campus, Sirah',image:{src:'assets/sirah-campus.webp',alt:'A view of the school grounds and campus'}},
      {caption:'School moments',image:{src:'assets/school-assemblies.webp',alt:'School assembly and community photographs'}},
      {caption:'Our school community',image:{src:'assets/sirah-school-front.webp',alt:'Students gathered outside the school entrance'}},
      {caption:'Students gathered at school',image:{src:'assets/students-gathering-outside.webp',alt:'Students seated outside the school building during a gathering'}},
      {caption:'A classroom lesson',image:{src:'assets/classroom-lesson.webp',alt:'Teacher at a whiteboard facing students in a classroom'}},
      {caption:'Classroom presentation',image:{src:'assets/classroom-presentation.webp',alt:'Students watching a classroom presentation on a screen'}}
    ],
    social:{title:'School updates',copy:'Visit the school’s Facebook page for its latest posts. Photos and information on this site come from the school materials supplied for this project.'},
    about:{intro:'Contact details currently available for PM Shri High School Sirah are listed below. Please ask the school administration if a detail is missing.',history:'',motto:'Learn with purpose. Grow together.',headTeacher:'',founded:'',address:'',phone:'',email:'',schoolHours:'',classes:'',facilities:''},
    notices:[],
    migrations:{facebookHtmlPhotosImported:false}
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safeHttpUrl = (value,fallback='') => { try { const u=new URL(String(value||''),document.baseURI); return ['http:','https:'].includes(u.protocol)?u.href:fallback; } catch (_) { return fallback; } };
  const optimizedAssets = new Set(['teachers-outdoors','sirah-school-front','classroom-moment','community-celebration','sirah-campus','classroom-lesson','community-table','magazine-page-5','students-gathering-outside','school-assemblies','magazine-page-2','magazine-page-1','classroom-presentation','school-community','magazine-page-4','magazine-page-3']);
  function upgradeImagePaths(value){if(Array.isArray(value)){for(let i=0;i<value.length;i++)value[i]=upgradeImagePaths(value[i]);return value;}if(value&&typeof value==='object'){for(const key of Object.keys(value))value[key]=upgradeImagePaths(value[key]);return value;}if(typeof value==='string'&&value.startsWith('assets/')){const match=value.match(/^assets\/([A-Za-z0-9_-]+)\.jpg$/);if(match&&optimizedAssets.has(match[1]))return value.replace(/\.jpg$/i,'.webp');}return value;}
  function migrateTeacherFeature(d){const src=d.feature?.side?.image?.src;if(['assets/teachers-outdoors.jpg','assets/teachers-outdoors.webp'].includes(src))d.feature.side=structuredClone(DEFAULT_SITE.feature.side);return d;}
  let remoteContent=null;
  function load(){if(remoteContent)return migrateTeacherFeature(merge(DEFAULT_SITE,remoteContent));try { const saved=localStorage.getItem(KEY); const d=saved ? merge(DEFAULT_SITE, JSON.parse(saved)) : structuredClone(DEFAULT_SITE); if(d.settings?.masthead==='The Sirah School Journal') d.settings.masthead='PM Shri High School Sirah'; if(d.settings?.schoolName==='Government High School Sirah') d.settings.schoolName='PM Shri High School Sirah'; if(d.settings?.subtitle==='Government High School · Udhampur' || d.settings?.subtitle==='School Journal · District Udhampur') d.settings.subtitle='Sirah · Udhampur'; if(d.cover?.dek==='A small window into the people, gatherings and everyday moments of Government High School Sirah—told in the spirit of a school magazine.' || d.cover?.dek==='A small window into the people, gatherings and everyday moments of PM Shri High School Sirah—told in the spirit of a school magazine.') d.cover.dek=DEFAULT_SITE.cover.dek; if(d.cover?.title==='A place|to begin.') d.cover.title=DEFAULT_SITE.cover.title; if(d.cover?.image?.alt==='Students and staff gathered outside the Government High School Sirah entrance') d.cover.image.alt=DEFAULT_SITE.cover.image.alt; if(d.about?.intro==='Government High School Sirah is a government high school in Sirah, District Udhampur. This page shares the school details available in the supplied public Facebook profile and can be completed by school staff with verified information.') d.about.intro=DEFAULT_SITE.about.intro; if(d.cover?.image?.caption==='The school community at the Sirah campus.' || d.cover?.image?.caption==='“The best school stories are made by everyone.”') d.cover.image.caption='Students and staff outside the school.'; if(['The best school stories are made by everyone.','Every learner, teacher, and family is part of our school story.','A shared moment with the teachers of Government High School Sirah.','A shared moment with the teachers of PM Shri High School Sirah.'].includes(d.feature?.side?.quote)) d.feature.side.quote=''; if(d.feature?.side?.title==='Learning to lead, together.') d.feature.side.title='Teachers outdoors'; if(d.feature?.side?.body==='Among the school’s shared moments are posts tagged #BalSansad—a glimpse of student voice and participation in school life.') d.feature.side.body='This photo shows teachers of PM Shri High School Sirah outdoors.'; if(d.feature?.side?.image?.alt==='Teachers of Government High School Sirah gathered outdoors') d.feature.side.image.alt='Teachers of PM Shri High School Sirah gathered outdoors'; if(d.feature?.side?.image?.caption==='Teachers of Government High School Sirah outdoors') d.feature.side.image.caption='Teachers of PM Shri High School Sirah outdoors'; if(d.feature?.side?.image?.alt==='School community members sharing an outdoor moment') d.feature.side.image.alt='Teachers of PM Shri High School Sirah gathered outdoors'; if(d.feature?.side?.image?.caption==='A moment outdoors') d.feature.side.image.caption='Teachers of PM Shri High School Sirah outdoors'; if(d.about?.intro==='PM Shri High School Sirah is located in Sirah, District Udhampur. This page shares the school details available in the supplied public Facebook profile and can be completed by school staff with verified information.' || d.about?.intro==='PM Shri High School Sirah is in Sirah, District Udhampur. This page shares the school details currently available. School staff can add more confirmed information using the site editor.') d.about.intro=DEFAULT_SITE.about.intro; if(!d.about?.motto) d.about.motto='Learn with purpose. Grow together.'; if(d.feature?.main?.title==='More than a school day') d.feature.main.title='A school gathering'; if(d.feature?.main?.tag==='The people who make a school') d.feature.main.tag='School life'; if(d.feature?.main?.body==='Teachers, students and neighbours share the same frame. These photographs celebrate the friendships and shared effort that make school life feel like a community.') d.feature.main.body='Students and staff gathered outside PM Shri High School Sirah.'; if(d.feature?.side?.tag==='A note from the feed') d.feature.side.tag='Teachers'; if(d.social?.copy==='See the latest photos and updates on the school’s Facebook profile. This site uses the supplied Facebook PDF as its source for the page name, themes and photographs.') d.social.copy=DEFAULT_SITE.social.copy; const simpleStories={'A day worth remembering':['A school gathering','Students and staff gathered for a school event.'],'Good company, good memories':['Time together','A group sits together outside the classroom.'],'Many hands, one school':['A school meeting','Teachers and visitors gathered indoors at the school.']}; for(const story of d.stories||[]) if(simpleStories[story.title]){const oldTitle=story.title;story.title=simpleStories[oldTitle][0];if(story.body==='Shared celebrations bring students, staff and the wider community together—one of the many memories appearing in the school’s photo posts.'||story.body==='School life also happens in the in-between moments: sitting together, catching up and making a memory outside the classroom.'||story.body==='From formal gatherings to everyday conversations, the people around a school help shape the place it becomes.') story.body=simpleStories[oldTitle][1];} if(!d.migrations?.facebookHtmlPhotosImported){const newPhotos=DEFAULT_SITE.gallery.filter(g=>['assets/students-gathering-outside.webp','assets/classroom-lesson.webp','assets/classroom-presentation.webp'].includes(g.image.src)); for(const photo of newPhotos) if(!d.gallery.some(g=>g.image?.src===photo.image.src)) d.gallery.push(structuredClone(photo)); const newStory=DEFAULT_SITE.stories.find(s=>s.title==='A look inside the classroom'); if(newStory&&!d.stories.some(s=>s.title===newStory.title)) d.stories.push(structuredClone(newStory)); d.migrations.facebookHtmlPhotosImported=true;} migrateTeacherFeature(d); upgradeImagePaths(d); return d; } catch(e){ return structuredClone(DEFAULT_SITE); }}
  function merge(base, value){ if(Array.isArray(base)) return Array.isArray(value)?value:base; if(base && typeof base==='object'){const out={...base}; for(const k of Object.keys(base)) if(value && Object.prototype.hasOwnProperty.call(value,k)) out[k]=merge(base[k],value[k]); return out;} return value ?? base; }
  function imageMarkup(im, extra=''){return `<img ${extra} src="${esc(im?.src || '')}" alt="${esc(im?.alt || '')}" loading="lazy" decoding="async">`;}
  let carouselTimer=null;
  function renderHomeNotice(d){
    const box=document.getElementById('home-notice-preview'); if(!box) return;
    const today=new Date(); today.setHours(0,0,0,0);
    const items=(d.notices||[]).filter(n=>{if(!n.expires)return true;const end=new Date(n.expires+'T23:59:59');return isNaN(end)||end>=today;}).sort((a,b)=>Number(!!b.important)-Number(!!a.important)||(new Date(b.date||'1970-01-01')-new Date(a.date||'1970-01-01')));
    const n=items[0];
    if(!n){box.innerHTML='<p>School announcements and important updates for students and families will appear here. Visit the Notice Board for current information.</p>';return;}
    const meta=[n.important?'Important':'',n.category||'School notice',n.date||''].filter(Boolean).join(' · ');
    box.innerHTML=`${meta?`<div class="home-notice-meta">${esc(meta)}</div>`:''}<h3>${esc(n.title||'School notice')}</h3><p>${esc(n.body||'')}</p>`;
  }
  function renderHomeContact(d){
    const email=document.getElementById('home-contact-email'), phone=document.getElementById('home-contact-phone');
    if(email){const value=String(d.about?.email||'').trim();email.innerHTML=value&&/^\S+@\S+\.\S+$/.test(value)?`Email: <a href="mailto:${encodeURIComponent(value)}">${esc(value)}</a>`:'Email: Not provided yet';}
    if(phone){const value=String(d.about?.phone||'').trim(),tel=value.replace(/[^0-9+]/g,'');phone.innerHTML=tel?`Phone: <a href="tel:${esc(tel)}">${esc(value)}</a>`:'Phone: Not provided yet';}
  }
  function setupCarousel(d){
    const image=document.getElementById('cover-image'), caption=document.getElementById('cover-caption'), controls=document.getElementById('carousel-controls');
    if(carouselTimer){clearInterval(carouselTimer);carouselTimer=null;}
    if(!image||!caption||!controls) return;
    const slides=[{src:d.cover.image.src,alt:d.cover.image.alt,caption:d.cover.image.caption},...(d.gallery||[]).map(g=>({src:g.image?.src,alt:g.image?.alt,caption:g.caption}))].filter((s,i,a)=>s.src&&a.findIndex(x=>x.src===s.src)===i).slice(0,6);
    if(slides.length<2){controls.hidden=true;return;}
    controls.hidden=false;
    const count=document.getElementById('carousel-count'), pauseButton=document.getElementById('carousel-pause');
    const prev=document.getElementById('carousel-prev'), next=document.getElementById('carousel-next');
    let index=0, paused=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const show=i=>{index=(i+slides.length)%slides.length;image.src=slides[index].src;image.alt=slides[index].alt||'';caption.textContent=slides[index].caption||'';if(count)count.textContent=`${index+1} / ${slides.length}`;};
    const start=()=>{if(carouselTimer)clearInterval(carouselTimer);carouselTimer=null;if(!paused)carouselTimer=setInterval(()=>{if(!document.hidden)show(index+1);},5500);};
    if(prev)prev.onclick=()=>show(index-1);
    if(next)next.onclick=()=>show(index+1);
    if(pauseButton){pauseButton.textContent=paused?'Play':'Pause';pauseButton.setAttribute('aria-pressed',String(paused));pauseButton.onclick=()=>{paused=!paused;pauseButton.textContent=paused?'Play':'Pause';pauseButton.setAttribute('aria-pressed',String(paused));start();};}
    show(0); start();
  }
  function render(){
    const d=load();
    renderHomeNotice(d);
    renderHomeContact(d);
    setupCarousel(d);
    const set=(id,v)=>{const el=document.getElementById(id); if(el) el.textContent=v ?? '';};
    set('brand-name-label',d.settings.masthead);
    const brand=document.getElementById('brand-name'); if(brand) brand.firstChild.nodeValue=d.settings.masthead;
    set('brand-subtitle',d.settings.subtitle);
    set('cover-kicker',d.cover.kicker); set('cover-dek',d.cover.dek); set('cover-note',d.cover.note); set('cover-location',d.cover.location); set('homepage-theme',d.about.motto);
    const title=document.getElementById('cover-title'); if(title){const bits=String(d.cover.title||'').split('|');title.innerHTML=bits.length>1?`${esc(bits[0])}<br><em>${esc(bits.slice(1).join(' '))}</em>`:esc(bits[0]);}
    const ci=document.getElementById('cover-image'); if(ci){ci.src=d.cover.image.src;ci.alt=d.cover.image.alt;} set('cover-caption',d.cover.image.caption);
    const feature=document.getElementById('feature-grid'); if(feature){const a=d.feature.main,b=d.feature.side;feature.innerHTML=`<article class="feature-main">${imageMarkup(a.image)}<div class="copy"><div class="storytag">${esc(a.tag)}</div><h3>${esc(a.title)}</h3><p>${esc(a.body)}</p></div></article><article class="feature-side"><div><div class="storytag">${esc(b.tag)}</div><h3>${esc(b.title)}</h3><p>${esc(b.body)}</p>${b.quote?`<p class="feature-caption">${esc(b.quote)}</p>`:''}</div>${imageMarkup(b.image)}</article>`;}
    const cards=document.getElementById('story-cards'); if(cards) cards.innerHTML=(d.stories||[]).map(s=>`<article class="story">${imageMarkup(s.image)}<div class="storytag">${esc(s.tag)}</div><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p><div class="caption">${esc(s.caption)}</div></article>`).join('');
    const gallery=document.getElementById('photo-gallery'); if(gallery) gallery.innerHTML=(d.gallery||[]).map(g=>`<figure>${imageMarkup(g.image)}<figcaption>${esc(g.caption)}</figcaption></figure>`).join('');
    set('social-title',d.social.title);set('social-copy',d.social.copy);
    const facebookUrl=safeHttpUrl(d.settings.facebookUrl,DEFAULT_SITE.settings.facebookUrl);
    const fb=document.getElementById('facebook-link');if(fb)fb.href=facebookUrl;
    const footfb=document.getElementById('footer-facebook');if(footfb)footfb.href=facebookUrl;
    set('footer-school',`${d.settings.schoolName} · ${d.cover.location}`);
  }
  window.SirahSite={KEY,DEFAULT_SITE,load,render,setRemoteContent(data){remoteContent=data;},async save(data){if(window.SirahBackend?.configured){await window.SirahBackend.saveContent(data);remoteContent=data;try{localStorage.setItem(KEY,JSON.stringify(data));}catch(_){}}else localStorage.setItem(KEY,JSON.stringify(data));render();}};
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',render); else render();
  if(window.SirahBackend?.configured) window.SirahBackend.loadContent().then(remote=>{if(!remote)return;remoteContent=remote;try{localStorage.setItem(KEY,JSON.stringify(remote));}catch(_){}render();window.dispatchEvent(new CustomEvent('sirah:content-updated',{detail:remote}));}).catch(error=>console.error('Public school content sync failed:',error));
})();