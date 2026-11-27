(() => {
  async function initEditor(){
  const api=window.SirahSite; let data=api.load(); let dirty=false;
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  if(!window.SirahBackend?.configured){const note=document.createElement('div');note.className='hint';note.textContent='Local preview mode: saved changes stay in this browser and are not published. Configure Supabase before launch.';$('#view-home').prepend(note);}
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const get=p=>p.split('.').reduce((v,k)=>v?.[k],data);
  const put=(p,v)=>{const a=p.split('.'),last=a.pop(),o=a.reduce((x,k)=>x[k],data);o[last]=v;};
  const field=(label,path,type='text',help='')=>`<div class="field"><label>${esc(label)}</label>${type==='textarea'?`<textarea data-path="${esc(path)}"></textarea>`:`<input data-path="${esc(path)}" type="${type}">`}${help?`<small>${esc(help)}</small>`:''}</div>`;
  function photo(path,captionPath){const im=get(path)||{};return `<div class="picture"><img src="${esc(im.src||'')}" alt="Photo preview" data-preview="${esc(path)}"><div><div class="field"><label>Choose a photo</label><input type="file" accept="image/*" data-upload="${esc(path)}"><small>JPG, PNG or WebP. Large photos are resized.</small></div><div class="field"><label>Image web address (optional)</label><input type="url" data-src="${esc(path)}" placeholder="https://…" value="${im.src&&!im.src.startsWith('data:')?esc(im.src):''}"></div></div></div>${field('Photo description',path+'.alt','text','Briefly describe what is in the picture.')}${captionPath?field('Caption shown under the photo',captionPath):''}`;}
  function status(text,kind=''){const el=$('#status');el.textContent=text;el.className=kind;}
  function bindFields(){ $$('[data-path]').forEach(el=>{const v=get(el.dataset.path);if(v!==undefined){if(el.type==='checkbox')el.checked=!!v;else el.value=v;}}); }
  function renderNotices(){const box=$('#notice-editors');box.innerHTML=data.notices.length?data.notices.map((n,i)=>`<div class="listitem"><button class="btn red remove" data-remove-notice="${i}">Remove</button><h3>Notice ${i+1}</h3><div class="field"><label>Notice title</label><input data-path="notices.${i}.title" placeholder="For example: School reopens Monday"></div><div class="field"><label>Message</label><textarea data-path="notices.${i}.body" placeholder="Write the details families need to know"></textarea></div><div class="grid">${field('Type of notice',`notices.${i}.category`)}${field('Date',`notices.${i}.date`,'date')}${field('Hide after (optional)',`notices.${i}.expires`,'date')}</div><label class="checkbox"><input type="checkbox" data-path="notices.${i}.important"> Show as important</label></div>`).join(''):'<div class="empty">There are no notices yet. Press “Add a notice” to write one.</div>';}
  function renderStories(){
    const featured=$('#feature-editor');featured.innerHTML=['main','side'].map((key,i)=>{const p='feature.'+key;return `<div class="listitem"><h3>${i?'Second feature':'Main feature'}</h3><div class="grid">${field('Small label',p+'.tag')}${field('Headline',p+'.title')}</div>${field('Story text',p+'.body','textarea')}${key==='side'?field('Photo note (optional)',p+'.quote'):''}${photo(p+'.image',p+'.image.caption')}</div>`;}).join('');
    const stories=$('#story-editors');stories.innerHTML=data.stories.length?data.stories.map((s,i)=>`<div class="listitem"><button class="btn red remove" data-remove-story="${i}">Remove</button><h3>Story ${i+1}</h3><div class="grid">${field('Small label',`stories.${i}.tag`)}${field('Headline',`stories.${i}.title`)}</div>${field('Story text',`stories.${i}.body`,'textarea')}${field('Caption',`stories.${i}.caption`)}${photo(`stories.${i}.image`)}</div>`).join(''):'<div class="empty">No stories yet. Press “Add a story” to create one.</div>';
    const gallery=$('#gallery-editors');gallery.innerHTML=data.gallery.length?data.gallery.map((g,i)=>`<div class="listitem"><button class="btn red remove" data-remove-photo="${i}">Remove</button><h3>Gallery photo ${i+1}</h3>${field('Caption',`gallery.${i}.caption`)}${photo(`gallery.${i}.image`)}</div>`).join(''):'<div class="empty">No gallery photos yet. Press “Add a photo” to start the gallery.</div>';
  }
  function show(id){$$('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+id));$$('.nav [data-open]').forEach(b=>b.classList.toggle('active',b.dataset.open===id));const theme=$('#admin-theme');if(theme)theme.textContent=data.about.motto?'Suggested school theme: “'+data.about.motto+'”':'';if(id==='notices')renderNotices();if(id==='stories')renderStories();if(id==='homepage')$('#cover-image-editor').innerHTML=photo('cover.image','cover.image.caption');bindFields();window.scrollTo({top:0,behavior:'smooth'});}
  async function save(){try{await api.save(data);dirty=false;status(window.SirahBackend?.configured?'Published. The site now uses the saved update.':'Saved on this browser only. Configure the secure backend before publishing.','ok');}catch(e){status(e.message||'Could not save. Try fewer or smaller photos, or download a backup first.','error');}}
  document.addEventListener('click',async e=>{
    if(e.target.closest('#admin-logout')){if(window.SirahBackend?.configured){await window.SirahBackend.signOut();location.replace('login.html');}else status('Local preview has no signed-in account.');return;}
    if(e.target.closest('#editor-menu-toggle')){const btn=$('#editor-menu-toggle'),nav=$('#editor-nav'),open=btn.getAttribute('aria-expanded')!=='true';btn.setAttribute('aria-expanded',String(open));btn.setAttribute('aria-label',open?'Close editor menu':'Open editor menu');nav.classList.toggle('open',open);return;}
    const open=e.target.closest('[data-open]');if(open){show(open.dataset.open);$('#editor-nav').classList.remove('open');$('#editor-menu-toggle').setAttribute('aria-expanded','false');return;}
    if(e.target.closest('#save-bottom')){save();return;}
    if(e.target.closest('#add-notice')){data.notices.push({title:'',body:'',category:'School notice',date:'',expires:'',important:false});dirty=true;renderNotices();bindFields();status('Notice added. Fill it in, then press Save changes.');return;}
    if(e.target.closest('#add-story')){data.stories.push({tag:'New story',title:'',body:'',caption:'',image:{src:'assets/sirah-school-front.webp',alt:''}});dirty=true;renderStories();bindFields();status('Story added. Fill it in, then press Save changes.');return;}
    if(e.target.closest('#add-photo')){data.gallery.push({caption:'',image:{src:'assets/sirah-school-front.webp',alt:''}});dirty=true;renderStories();bindFields();status('Photo added. Choose a photo, then press Save changes.');return;}
    const rn=e.target.closest('[data-remove-notice]'),rs=e.target.closest('[data-remove-story]'),rp=e.target.closest('[data-remove-photo]');
    if(rn){if(confirm('Remove this notice?')){data.notices.splice(+rn.dataset.removeNotice,1);dirty=true;renderNotices();bindFields();status('Notice removed. Press Save to finish.');}return;}
    if(rs){if(confirm('Remove this story?')){data.stories.splice(+rs.dataset.removeStory,1);dirty=true;renderStories();bindFields();status('Story removed. Press Save to finish.');}return;}
    if(rp){if(confirm('Remove this photo?')){data.gallery.splice(+rp.dataset.removePhoto,1);dirty=true;renderStories();bindFields();status('Photo removed. Press Save to finish.');}return;}
    if(e.target.closest('#export')){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='sirah-school-site-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);return;}
    if(e.target.closest('#reset')&&confirm('Restore the original starter content? Your saved changes will be replaced.')){data=structuredClone(api.DEFAULT_SITE);save();show('home');status('Starter content restored.','ok');}
  });
  document.addEventListener('input',e=>{const el=e.target;if(el.dataset.path&&el.type!=='checkbox'){put(el.dataset.path,el.value);dirty=true;status('Not saved yet — press Save changes when you are ready.');}});
  document.addEventListener('change',async e=>{const el=e.target;
    if(el.dataset.path&&el.type==='checkbox'){put(el.dataset.path,el.checked);dirty=true;status('Not saved yet — press Save changes when you are ready.');}
    if(el.dataset.src&&el.value.trim()){put(el.dataset.src+'.src',el.value.trim());const img=$(`[data-preview="${CSS.escape(el.dataset.src)}"]`);if(img)img.src=el.value.trim();dirty=true;status('Not saved yet — press Save changes when you are ready.');}
    if(el.dataset.upload&&el.files?.[0]){const file=el.files[0],path=el.dataset.upload;if(!file.type.startsWith('image/')||file.size>15*1024*1024){status('Choose an image file smaller than 15 MB.','error');return;}try{status('Preparing photo…');let src=await resize(file);if(window.SirahBackend?.configured){const blob=await(await fetch(src)).blob();src=await window.SirahBackend.uploadImage(blob,file.name);}put(path+'.src',src);const img=$(`[data-preview="${CSS.escape(path)}"]`);if(img)img.src=src;dirty=true;status('Photo ready. Add a description, then press Save changes.');}catch(_){status('Could not open that photo. Try another image.','error');}}
  });
  function resize(file){return new Promise((resolve,reject)=>{const im=new Image(),url=URL.createObjectURL(file);im.onload=()=>{const scale=Math.min(1,1450/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*scale));c.height=Math.max(1,Math.round(im.height*scale));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);resolve(c.toDataURL('image/jpeg',.72));};im.onerror=()=>{URL.revokeObjectURL(url);reject(Error());};im.src=url;});}
  $('#import-file').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{const parsed=JSON.parse(await file.text());const merge=(base,val)=>Array.isArray(base)?(Array.isArray(val)?val:base):base&&typeof base==='object'?Object.fromEntries(Object.keys(base).map(k=>[k,val&&k in val?merge(base[k],val[k]):base[k]])):val??base;data=merge(api.DEFAULT_SITE,parsed);dirty=true;show('home');status('Backup loaded. Press Save to apply it.');}catch(_){status('That file is not a valid backup.','error');}e.target.value='';});
  window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
  show('home');status('Choose what you want to update.');
  }
  const backend=window.SirahBackend;
  async function start(){
    if(backend?.configured||backend?.misconfigured){
      try{
        const allowed=await backend.requireAdmin();
        if(!allowed){location.replace('login.html');return;}
        const remote=await backend.loadContent();
        if(remote)window.SirahSite.setRemoteContent(remote);
        document.documentElement.classList.remove('admin-guard');
        await initEditor();
      }catch(error){console.error('Admin access verification failed:',error);location.replace('login.html?error=service');}
      return;
    }
    document.documentElement.classList.remove('admin-guard');
    await initEditor();
  }
  start();
})();
