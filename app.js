const DEFAULT_GAMES = [
 {id:"g1",name:"Sky Legends",category:"Game Android",platform:"Android",version:"v2.4",description:"Petualangan fantasi dengan dunia luas, tantangan seru, dan eksplorasi.",image:"",link:""},
 {id:"g2",name:"Urban Racer",category:"Game Android",platform:"Android",version:"v1.8",description:"Game balap jalanan dengan koleksi kendaraan dan trek yang beragam.",image:"",link:""},
 {id:"g3",name:"Bully: Anniversary Edition",category:"Game Port",platform:"Android",version:"v1.0",description:"Petualangan aksi dengan cerita kehidupan sekolah dan dunia terbuka.",image:"",link:""},
 {id:"g4",name:"PES 2017",category:"Game Port",platform:"Android",version:"v4.0",description:"Game sepak bola klasik dengan mode pertandingan dan tim favorit.",image:"",link:""},
 {id:"g5",name:"Retro Quest",category:"Emulator",platform:"Android",version:"v1.2",description:"Koleksi pengalaman retro untuk bernostalgia dengan game klasik.",image:"",link:""},
 {id:"g6",name:"Pixel Kingdom",category:"PC Games",platform:"PC",version:"v1.5",description:"Bangun kerajaan, jelajahi area baru, dan selesaikan berbagai misi.",image:"",link:""}
];
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
let games = load("mariomod_games", DEFAULT_GAMES);
let posts = load("mariomod_posts", [{id:"p1",text:"Selamat datang di MarioMod Community! Share rekomendasi game kamu di sini.",date:new Date().toLocaleDateString("id-ID")}]);
let activeCategory = "Semua";
let adminLoggedIn = false;
function load(key,fallback){try{const x=localStorage.getItem(key);return x?JSON.parse(x):fallback}catch{return fallback}}
function save(){localStorage.setItem("mariomod_games",JSON.stringify(games));localStorage.setItem("mariomod_posts",JSON.stringify(posts))}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300)}
function categories(){return ["Semua",...new Set(games.map(g=>g.category))]}
function renderCategories(){ $("#categoryRow").innerHTML=categories().map(c=>`<button class="category-pill ${c===activeCategory?"active":""}" data-category="${esc(c)}">${esc(c)}</button>`).join("");}
function renderGames(){const q=$("#searchInput").value.toLowerCase().trim();const list=games.filter(g=>(activeCategory==="Semua"||g.category===activeCategory)&&[g.name,g.category,g.platform,g.description].join(" ").toLowerCase().includes(q));$("#gameGrid").innerHTML=list.map(g=>`<article class="game-card" data-detail="${g.id}"><div class="game-cover">${g.image?`<img src="${esc(g.image)}" alt="${esc(g.name)}" onerror="this.remove()">`:`<div class="cover-fallback">${esc(g.name.slice(0,1).toUpperCase())}</div>`}<div class="cover-shade"></div><span class="game-tag">${esc(g.category.toUpperCase())}</span></div><div class="game-info"><h3>${esc(g.name)}</h3><p>${esc(g.description)}</p><div class="game-meta"><span>${esc(g.platform)} · ${esc(g.version||"Versi belum diisi")}</span><span class="view-link">DETAIL ↗</span></div></div></article>`).join("");$("#resultCount").textContent=list.length;$("#gameCountHero").textContent=String(games.length).padStart(2,"0");$("#emptyState").classList.toggle("hidden",list.length!==0)}
function renderPosts(){$("#postList").innerHTML=posts.slice().reverse().map(p=>`<article class="post"><div class="post-head"><span>● PLAYER / COMMUNITY</span><span>${esc(p.date)}</span></div><p>${esc(p.text)}</p></article>`).join("")}
function openDetail(id){const g=games.find(x=>x.id===id);if(!g)return;$("#detailContent").innerHTML=`<div class="detail-cover">${g.image?`<img src="${esc(g.image)}" alt="${esc(g.name)}" onerror="this.remove()">`:""}<span>${esc(g.category.toUpperCase())}</span></div><div class="eyebrow">GAME DETAILS</div><h2>${esc(g.name)}</h2><p>${esc(g.description)}</p><div class="detail-facts"><span>Platform: ${esc(g.platform)}</span><span>Versi: ${esc(g.version||"Belum tersedia")}</span><span>${esc(g.category)}</span></div>${g.link?`<a class="primary-btn" href="${esc(g.link)}" target="_blank" rel="noopener noreferrer">Buka sumber ↗</a>`:`<p class="tiny-note">Link sumber belum ditambahkan oleh admin.</p>`}`;$("#detailModal").classList.remove("hidden")}
function openAdmin(){ $("#adminModal").classList.remove("hidden");$("#adminLogin").classList.toggle("hidden",adminLoggedIn);$("#adminDashboard").classList.toggle("hidden",!adminLoggedIn);if(adminLoggedIn)renderAdminList()}
function renderAdminList(){$("#adminGameList").innerHTML=games.map(g=>`<div class="admin-item"><div><b>${esc(g.name)}</b><small>${esc(g.category)} · ${esc(g.platform)}</small></div><div><button data-edit="${g.id}">Edit</button><button class="delete" data-delete="${g.id}">Hapus</button></div></div>`).join("")}
function resetForm(){$("#gameForm").reset();$("#editId").value="";$("#saveGame").textContent="Simpan game ↗";$("#cancelEdit").classList.add("hidden")}
$("#categoryRow").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;activeCategory=b.dataset.category;renderCategories();renderGames()});
$("#searchInput").addEventListener("input",renderGames);
$("#gameGrid").addEventListener("click",e=>{const c=e.target.closest("[data-detail]");if(c)openDetail(c.dataset.detail)});
$("#openSearch").addEventListener("click",()=>{$("#searchInput").focus();$("#library").scrollIntoView({behavior:"smooth"})});
$("#filterToggle").addEventListener("click",()=>$("#categoryRow").classList.toggle("show"));
$("#adminOpen").addEventListener("click",openAdmin);
$("#loginBtn").addEventListener("click",()=>{if($("#adminPassword").value==="mariomod2026"){adminLoggedIn=true;$("#adminPassword").value="";openAdmin()}else toast("Password admin salah.")});
$("#logoutBtn").addEventListener("click",()=>{adminLoggedIn=false;$("#adminModal").classList.add("hidden");toast("Berhasil keluar.")});
$("#gameForm").addEventListener("submit",e=>{e.preventDefault();const id=$("#editId").value||"g"+Date.now();const g={id,name:$("#gameName").value.trim(),category:$("#gameCategory").value,platform:$("#gamePlatform").value.trim(),version:$("#gameVersion").value.trim(),description:$("#gameDescription").value.trim(),image:$("#gameImage").value.trim(),link:$("#gameLink").value.trim()};const idx=games.findIndex(x=>x.id===id);if(idx>=0)games[idx]=g;else games.unshift(g);save();resetForm();activeCategory="Semua";renderAll();renderAdminList();toast(idx>=0?"Game berhasil diperbarui.":"Game berhasil ditambahkan.")});
$("#adminGameList").addEventListener("click",e=>{const edit=e.target.closest("[data-edit]");const del=e.target.closest("[data-delete]");if(edit){const g=games.find(x=>x.id===edit.dataset.edit);if(!g)return;$("#editId").value=g.id;$("#gameName").value=g.name;$("#gameCategory").value=g.category;$("#gamePlatform").value=g.platform;$("#gameVersion").value=g.version;$("#gameDescription").value=g.description;$("#gameImage").value=g.image;$("#gameLink").value=g.link;$("#saveGame").textContent="Update game ↗";$("#cancelEdit").classList.remove("hidden");$("#gameName").focus()}if(del){if(confirm("Hapus "+games.find(x=>x.id===del.dataset.delete)?.name+" dari katalog?")){games=games.filter(g=>g.id!==del.dataset.delete);save();renderAll();renderAdminList();toast("Game dihapus.")}}});
$("#cancelEdit").addEventListener("click",resetForm);
$("#postBtn").addEventListener("click",()=>{const v=$("#postInput").value.trim();if(!v){toast("Tulis pesan terlebih dahulu.");return}posts.push({id:"p"+Date.now(),text:v,date:new Date().toLocaleDateString("id-ID")});$("#postInput").value="";save();renderPosts();toast("Postingan ditambahkan.")});
$$("[data-close]").forEach(b=>b.addEventListener("click",()=>$("#"+b.dataset.close).classList.add("hidden")));
$$(".modal-backdrop").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)m.classList.add("hidden")}));
$("#menuBtn").addEventListener("click",()=>$(".desktop-nav").classList.toggle("open"));
$$(".desktop-nav a").forEach(a=>a.addEventListener("click",()=>$(".desktop-nav").classList.remove("open")));
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();$("#searchInput").focus();$("#library").scrollIntoView({behavior:"smooth"})}if(e.key==="Escape")$$(".modal-backdrop").forEach(m=>m.classList.add("hidden"))});
function renderAll(){renderCategories();renderGames();renderPosts()}
$("#year").textContent=new Date().getFullYear();renderAll();