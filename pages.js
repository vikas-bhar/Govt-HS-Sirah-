(() => {
  const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const renderPages=()=>{
  const d=window.SirahSite.load();
  const text=(id,value)=>{const el=document.getElementById(id);if(el)el.textContent=value||'';};
  const about=d.about||{};
  text('magazine-theme',about.motto);
  if(document.getElementById('contact-school-name')){
    text('contact-school-name',d.settings.schoolName);
    text('contact-location',[d.cover.location.replace(/,\s*J&K$/,' · Jammu and Kashmir'),'District Udhampur'].filter(Boolean).join(' · '));
    text('contact-intro',about.intro);
    const row=(label,value,type='text')=>{const v=String(value||'').trim();let content='Not provided yet.';if(v){if(type==='email'&&/^\S+@\S+\.\S+$/.test(v))content=`<a href="mailto:${encodeURIComponent(v)}">${escapeHtml(v)}</a>`;else if(type==='phone'){const tel=v.replace(/[^0-9+]/g,'');content=tel?`<a href="tel:${escapeHtml(tel)}">${escapeHtml(v)}</a>`:escapeHtml(v);}else content=escapeHtml(v);}return `<div><dt>${escapeHtml(label)}</dt><dd>${content}</dd></div>`;};
    const schoolList=document.getElementById('school-contact-list');if(schoolList)schoolList.innerHTML=[row('Email',about.email,'email'),row('Phone number',about.phone,'phone'),row('Address',about.address),row('School hours',about.schoolHours)].join('');
    const facebook=document.getElementById('contact-facebook');if(facebook){try{const u=new URL(String(d.settings.facebookUrl||''),document.baseURI);facebook.href=['http:','https:'].includes(u.protocol)?u.href:'#';}catch(_){facebook.href='#';}}
    const developerButton=document.getElementById('developer-contact-button');if(developerButton){const email=String(d.settings.developerEmail||'').trim(),phone=String(d.settings.developerPhone||'').trim(),tel=phone.replace(/[^0-9+]/g,'');if(email&&/^\S+@\S+\.\S+$/.test(email)){developerButton.disabled=false;developerButton.removeAttribute('title');developerButton.onclick=()=>{window.location.href=`mailto:${encodeURIComponent(email)}`;};}else if(tel){developerButton.disabled=false;developerButton.removeAttribute('title');developerButton.onclick=()=>{window.location.href=`tel:${encodeURIComponent(tel)}`;};}}
  }
  if(document.getElementById('about-name')){
    text('about-name',d.settings.schoolName);
    text('fact-name',d.settings.schoolName);
    text('fact-location',d.cover.location.replace(/,\s*J&K$/,' · Jammu and Kashmir'));
    text('fact-type','High School');
    text('about-intro',about.intro);
    const hist=document.getElementById('about-history'); if(hist){hist.textContent=about.history||'School staff can add confirmed details about the school’s history here.';}
    const motto=document.getElementById('about-motto'); if(motto&&about.motto){motto.hidden=false;motto.querySelector('span').textContent='“'+about.motto+'”';}
    const details=[['Head teacher',about.headTeacher],['Year established',about.founded],['Address',about.address],['Phone',about.phone],['Email',about.email],['School hours',about.schoolHours],['Classes offered',about.classes],['Facilities',about.facilities]];
    const list=document.getElementById('detail-list'); if(list){const available=details.filter(([,v])=>String(v||'').trim());list.innerHTML=available.length?available.map(([k,v])=>`<div class="detail-row"><b>${escapeHtml(k)}</b><span>${escapeHtml(v)}</span></div>`).join(''):'<p class="hint">Additional school details can be added by staff in the site editor.</p>';}
  }
  const board=document.getElementById('notices');
  if(board){const today=new Date();today.setHours(0,0,0,0);const items=(d.notices||[]).filter(n=>{if(!n.expires)return true;const end=new Date(n.expires+'T23:59:59');return isNaN(end)||end>=today;}).sort((a,b)=>Number(!!b.important)-Number(!!a.important)||(new Date(b.date||'1970-01-01')-new Date(a.date||'1970-01-01')));
    if(!items.length){board.innerHTML='<div class="empty-notices">No notices right now.<br><span style="font:12px Arial,sans-serif">Please check back later.</span></div>';}
    else board.innerHTML=items.map(n=>`<article class="notice-card ${n.important?'important':''}"><div class="notice-meta">${n.important?'Important · ':''}${escapeHtml(n.category||'School notice')}${n.date?' · '+escapeHtml(n.date):''}</div><h2>${escapeHtml(n.title)}</h2><p>${escapeHtml(n.body)}</p>${n.expires?`<div class="hint" style="margin-top:12px">Valid until ${escapeHtml(n.expires)}</div>`:''}</article>`).join('');
  }
  };
  renderPages();
  window.addEventListener('sirah:content-updated',renderPages);
})();
