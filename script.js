/* script.js - multi-page blog logic with animations */
const STORAGE="mp_blog_posts_v1", NEWS="mp_blog_newsletter_v1", THEME="mp_blog_theme_v1";
function getPosts(){try{return JSON.parse(localStorage.getItem(STORAGE)||"[]")}catch(e){return[]}}
function savePosts(p){localStorage.setItem(STORAGE,JSON.stringify(p))}
function getById(id){return getPosts().find(x=>String(x.id)===String(id))}
function slugify(t){return t.toString().toLowerCase().trim().replace(/[^a-z0-9\s-]/g,'').replace(/\s+/g,'-').replace(/-+/g,'-')}

// page detection
const path = location.pathname.split('/').pop();
const isIndex = path==='' || path==='index.html';
const isBlog = path==='blog.html';
const isCategories = path==='categories.html';
const isAbout = path==='about.html';
const isContact = path==='contact.html';
const isCreate = path==='create.html';
const isPost = path==='post.html';

// theme init & toggles
function initTheme(){
  const stored = localStorage.getItem(THEME);
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const mode = stored || (prefersDark ? 'dark' : 'light');
  if(mode==='light') document.documentElement.classList.add('light'); else document.documentElement.classList.remove('light');
  const toggles = document.querySelectorAll('[id^=themeToggle]');
  toggles.forEach(btn=>{btn.textContent = (mode==='light')?'☀️':'🌙'; btn.onclick = ()=>{ const isLight = document.documentElement.classList.toggle('light'); localStorage.setItem(THEME,isLight?'light':'dark'); toggles.forEach(b=>b.textContent = isLight?'☀️':'🌙'); } });
}

// preloader (index)
function initPreloader(){
  const pre = document.getElementById('preloader');
  if(!pre) return animateIn();
  gsap.timeline().fromTo('.preloader-text',{opacity:0,y:10,scale:0.97},{opacity:1,y:0,scale:1,duration:0.9}).to('.preloader-text',{y:-18,opacity:0,duration:0.5,delay:0.7}).to(pre,{opacity:0,duration:0.5,onComplete:()=>{pre.style.display='none';animateIn();}});
}

// entrance animation for header + main
function animateIn(){
  const header=document.getElementById('header'); const main=document.getElementById('main');
  if(header) gsap.to(header,{opacity:1,y:0,duration:0.6}); if(main) gsap.to(main,{opacity:1,y:0,duration:0.8,delay:0.12, onComplete: ()=>{ const cards=document.querySelectorAll('.card'); if(cards.length) gsap.fromTo(cards,{opacity:0,y:18,scale:0.99},{opacity:1,y:0,scale:1,duration:0.6,stagger:0.12}); } });
}

// render functions
function renderIndex(){
  const grid=document.getElementById('postsGrid'); if(!grid) return;
  const posts=getPosts().slice().reverse(); if(!posts.length){grid.innerHTML='<div class="card">No posts yet — create one!</div>'; return;}
  grid.innerHTML=''; posts.forEach(p=>{ const el=document.createElement('div'); el.className='card'; el.setAttribute('data-aos','fade-up'); el.innerHTML=`<div><h3 class="post-title">${p.title}</h3><p class="post-excerpt">${(p.excerpt||p.content.substring(0,120))}...</p></div><div style="margin-top:10px"><span class="tag">${p.category||'General'}</span> <button class="btn" onclick="viewPost(${p.id});event.stopPropagation()">Read</button></div>`; el.onclick=()=>{ localStorage.setItem('currentPostId',p.id); location.href='post.html'; }; grid.appendChild(el); }); if(window.AOS) AOS.refresh(); }

function renderAllPosts(){
  const grid=document.getElementById('allPostsGrid'); if(!grid) return;
  const posts=getPosts().slice().reverse();
  grid.innerHTML=''; posts.forEach(p=>{ const el=document.createElement('div'); el.className='card'; el.setAttribute('data-aos','fade-up'); el.innerHTML=`<h3>${p.title}</h3><p style="color:var(--muted)">${(p.excerpt||p.content.substring(0,120))}...</p><div style="margin-top:8px"><span class="tag">${p.category||'General'}</span><button class="btn" onclick="viewPost(${p.id});event.stopPropagation()">Open</button></div>`; grid.appendChild(el); }); if(window.AOS) AOS.refresh(); populateCategoryFilter(); }

function renderCategories(){ const grid=document.getElementById('categoriesGrid'); if(!grid) return; const posts=getPosts(); const cats={}; posts.forEach(p=>{ const c=(p.category||'General'); cats[c]= (cats[c]||0)+1 }); grid.innerHTML=''; Object.keys(cats).forEach(c=>{ const el=document.createElement('div'); el.className='card'; el.innerHTML=`<h3>${c}</h3><p style="color:var(--muted)">${cats[c]} posts</p><div style="margin-top:8px"><button class="btn" onclick="filterCategory('${c}')">View</button></div>`; grid.appendChild(el); }); if(!Object.keys(cats).length) grid.innerHTML='<div class="card">No categories yet.</div>' }

// create form handler
function initCreateForm(){ const form=document.getElementById('createForm'); if(!form) return; form.addEventListener('submit',e=>{ e.preventDefault(); const title=document.getElementById('title').value.trim(); const cover=document.getElementById('cover').value.trim(); const category=document.getElementById('category').value.trim(); const tags=(document.getElementById('tags').value||'').split(',').map(s=>s.trim()).filter(Boolean); const content=document.getElementById('content').value.trim(); if(!title||!content) return alert('Title and content required'); const id=Date.now(); const post={id,title,cover,category,tags,content,excerpt:content.substring(0,140),slug:slugify(title),createdAt:new Date().toISOString()}; const posts=getPosts(); posts.push(post); savePosts(posts); localStorage.setItem('currentPostId',id); location.href='post.html'; }); }

// view post
function viewPost(id){ localStorage.setItem('currentPostId',id); location.href='post.html'; }

// render single post & comments
function renderSinglePost(){ const out=document.getElementById('postArticle'); if(!out) return; const id=localStorage.getItem('currentPostId'); const post=getById(id); if(!post){ out.innerHTML='<p>Post not found.</p>'; gsap.to(out,{opacity:1,y:0,duration:0.6}); return;} out.innerHTML=`${post.cover?`<img src="${post.cover}" style="width:100%;height:320px;object-fit:cover;border-radius:10px;margin-bottom:12px">`:''}<h1 style="margin:0 0 6px 0;">${post.title}</h1><p style="color:var(--muted);margin:0 0 8px 0;">${new Date(post.createdAt).toLocaleString()}</p><div style="line-height:1.7">${post.content.replace(/\\n/g,'<br>')}</div>`; gsap.to(out,{opacity:1,y:0,duration:0.6}); renderComments(post.id); incrementViews(post.id); if(window.AOS) AOS.refresh(); }

// comments system (localStorage)
function getComments(){ try{return JSON.parse(localStorage.getItem(STORAGE+'_comments')||'{}')}catch(e){return{}} }
function saveComments(obj){ localStorage.setItem(STORAGE+'_comments', JSON.stringify(obj)) }
function renderComments(postId){ const list=document.getElementById('commentsList'); if(!list) return; const all=getComments(); const arr=all[postId]||[]; list.innerHTML=''; if(!arr.length) list.innerHTML='<p style="color:var(--muted)">No comments yet.</p>'; arr.forEach(c=>{ const el=document.createElement('div'); el.style.marginBottom='8px'; el.innerHTML=`<strong>${c.name}</strong><div style="color:var(--muted);font-size:0.9rem">${c.content}</div>`; list.appendChild(el); }); const form=document.getElementById('commentForm'); if(form){ form.onsubmit=(e)=>{ e.preventDefault(); const name=document.getElementById('cname').value.trim(); const content=document.getElementById('ccontent').value.trim(); if(!name||!content) return alert('Name & comment required'); const allc=getComments(); allc[postId]=allc[postId]||[]; allc[postId].push({name,content,at:new Date().toISOString()}); saveComments(allc); renderComments(postId); form.reset(); } } }

// likes & views (local)
function incrementViews(postId){ const key=STORAGE+'_views'; const v=JSON.parse(localStorage.getItem(key)||'{}'); v[postId]=(v[postId]||0)+1; localStorage.setItem(key,JSON.stringify(v)); }

// search & filter
function initSearch(){ const sIn=document.getElementById('searchInput'); const sBtn=document.getElementById('searchBtn'); if(sBtn && sIn){ sBtn.onclick=()=>{ const q=sIn.value.trim().toLowerCase(); if(!q) return renderIndex(); const results=getPosts().filter(p=> (p.title+p.content+(p.tags||[]).join(' ')).toLowerCase().includes(q)); renderSearchResults(results); } } const searchAll=document.getElementById('searchAll'); const sAllBtn=document.getElementById('searchAllBtn'); if(sAllBtn && searchAll){ sAllBtn.onclick=()=>{ const q=searchAll.value.trim().toLowerCase(); const results=getPosts().filter(p=> (p.title+p.content+(p.tags||[]).join(' ')).toLowerCase().includes(q)); renderSearchResults(results); } } }

function renderSearchResults(results){ const grid=document.getElementById('postsGrid')||document.getElementById('allPostsGrid'); if(!grid) return; grid.innerHTML=''; if(!results.length){ grid.innerHTML='<div class="card">No results</div>'; return;} results.reverse().forEach(p=>{ const el=document.createElement('div'); el.className='card'; el.innerHTML=`<h3>${p.title}</h3><p style="color:var(--muted)">${(p.excerpt||p.content.substring(0,120))}...</p><div style="margin-top:8px"><span class="tag">${p.category||'General'}</span><button class="btn" onclick="viewPost(${p.id});event.stopPropagation()">Open</button></div>`; grid.appendChild(el); }); if(window.AOS) AOS.refresh(); }

// categories
function populateCategoryFilter(){ const sel=document.getElementById('categoryFilter'); if(!sel) return; const posts=getPosts(); const cats={}; posts.forEach(p=>{ const c=p.category||'General'; cats[c]=true }); sel.innerHTML='<option value=\"\">All categories</option>'; Object.keys(cats).forEach(c=>{ sel.innerHTML+=`<option value=\"${c}\">${c}</option>` }); sel.onchange=()=>{ const v=sel.value; if(!v) return renderAllPosts(); const results=getPosts().filter(p=> (p.category||'General')===v); renderSearchResults(results); } }

function filterCategory(cat){ const results=getPosts().filter(p=> (p.category||'General')===cat); localStorage.setItem('tmpFilterResults', JSON.stringify(results)); location.href='blog.html'; }

// newsletter subscribe
function initNewsletter(){ const btn=document.getElementById('subscribeBtn'); if(!btn) return; btn.onclick=()=>{ const email=document.getElementById('newsletterEmail').value.trim(); if(!email) return alert('Enter email'); const list=JSON.parse(localStorage.getItem(NEWS)||'[]'); list.push({email,at:new Date().toISOString()}); localStorage.setItem(NEWS,JSON.stringify(list)); alert('Subscribed — saved locally'); document.getElementById('newsletterEmail').value=''; } }

// contact form
function initContact(){ const f=document.getElementById('contactForm'); if(!f) return; f.onsubmit=(e)=>{ e.preventDefault(); alert('Message saved locally.'); f.reset(); } }

// init across pages
document.addEventListener('DOMContentLoaded',()=>{ initTheme(); initNewsletter(); initContact(); initSearch(); // attach create buttons
[...document.querySelectorAll('[id^=createBtn]')].forEach(b=>b.onclick=()=>location.href='create.html'); // render based on page
if(isIndex){ initPreloader(); renderIndex(); } else { animateIn(); }
if(isBlog){ renderAllPosts(); }
if(isCategories){ renderCategories(); }
if(isCreate){ initCreateForm(); }
if(isPost){ renderSinglePost(); }
// if redirected after filter with tmp results
const tmp=localStorage.getItem('tmpFilterResults'); if(tmp && (isBlog||isIndex)){ try{ const results=JSON.parse(tmp); localStorage.removeItem('tmpFilterResults'); renderSearchResults(results); }catch(e){} }
});