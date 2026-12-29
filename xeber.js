(() => {
  const CATS = ['Xəbərlər','Süni intellekt','Telefonlar','Kompüter və noutbuklar','İnternet və rabitə','Proqram və tətbiqlər','Qadcetlər','Avtomobil texnologiyaları','Kiber təhlükəsizlik','Tikinti texnologiyaları'];
  let articles = [], currentCat = 0, shownCount = 20;
  let views = {};
  const keyOf = a => { let s=a.link||a.titleRu||'x',h=0; for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0; return 'w'+h.toString(36); };
  const viewCount = a => views[keyOf(a)]||0;
  const isRu = () => typeof lang !== "undefined" && lang === "ru";
  const esc = (s="") => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const fmtDate = (s="") => s.length>=16 ? `${s.slice(8,10)}.${s.slice(5,7)} ${s.slice(11,16)}` : s;
  const norm = (s="") => String(s).toLowerCase().replace(/ə/g,'e').replace(/ı/g,'i').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ğ/g,'g').replace(/ş/g,'s').replace(/ç/g,'c').replace(/i̇/g,'i');
  const fixCss=document.createElement("style");fixCss.textContent="html,body{overflow-x:hidden!important;max-width:100%}img{max-width:100%}.news,.head{overflow-wrap:anywhere;word-break:break-word}";document.head.appendChild(fixCss);
  function fixInputs(){
    const s=document.getElementById("search");
    if(s){s.type="search";s.name="watt-search";s.setAttribute("autocomplete","off");s.setAttribute("autocorrect","off");s.setAttribute("autocapitalize","none");s.setAttribute("spellcheck","false");s.setAttribute("enterkeyhint","search");}
    const em=document.getElementById("authEmail"); if(em){em.setAttribute("autocomplete","username");em.name="username";}
    const ps=document.getElementById("authPass"); if(ps){ps.setAttribute("autocomplete","current-password");ps.name="password";}
  }
  function navFix(){
    const left=document.querySelector(".left"),burger=document.querySelector(".burger");
    if(left&&burger)left.prepend(burger);
    const nav=document.querySelector("nav:not(#menu)"); if(!nav)return;
    const home=document.getElementById("navHome"),ai=document.getElementById("navAi"),send=document.getElementById("navSend"),menuBtn=document.getElementById("navMenu"),up=nav.querySelector("button");
    if(!home||!ai||!send||!menuBtn||!up)return;
    nav.append(home,menuBtn,up,send,ai);
    const ic=p=>`<svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:0 auto 2px">${p}</svg>`;
    const ru=isRu();
    home.innerHTML=ic('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>')+(ru?"Главная":"Ana səhifə");
    menuBtn.innerHTML=ic('<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>')+(ru?"Разделы":"Bölmələr");
    send.innerHTML=ic('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>')+(ru?"Отправить новость":"Xəbər göndər");
    ai.innerHTML=ic('<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4"/><circle cx="12" cy="3" r="1"/><circle cx="9" cy="14" r=".6" fill="#333"/><circle cx="15" cy="14" r=".6" fill="#333"/><path d="M9.5 17.5h5"/>')+(ru?"AI советник":"AI məsləhətçi");
    [home,menuBtn,send,ai].forEach(a=>{a.style.animation="none";a.style.fontSize="12px";});
  }
  async function getDb(){for(let i=0;i<50;i++){try{if(db)return db}catch(_){}await new Promise(r=>setTimeout(r,200))}return null}
  async function fetchCounts(){
    const d=await getDb(); if(!d)return;
    try{const s=await d.collection('views').get();s.forEach(doc=>views[doc.id]=doc.data().count||0)}catch(_){}
    renderList();
  }
  async function addView(a){
    const k=keyOf(a); views[k]=(views[k]||0)+1;
    const d=await getDb();
    if(d){try{
      const ref=d.collection('views').doc(k);
      await ref.set({count:firebase.firestore.FieldValue.increment(1)},{merge:true});
      const doc=await ref.get(); views[k]=doc.data().count||views[k];
    }catch(_){}}
    const m=document.getElementById("watt-r-meta");
    if(m) m.textContent=m.textContent.replace(/👁 \d+/,'👁 '+views[k]);
    renderTop();
  }
  function bodyHtml(text=""){
    text=String(text).split(/Не пропустите наши новости|Xəbərlərimizi qaçırmayın|Предыдущая статья|Əvvəlki yazı|Следующая статья|Növbəti yazı|\nКомментарии\s*\n/)[0];
    return esc(text)
      .replace(/\[IMG:\s*(https?:[^\]\s]+)\s*\]/g,'<img src="$1" loading="lazy" onerror="this.remove()" style="width:100%;border-radius:12px;margin:14px 0;display:block">')
      .replace(/\[C:(#[0-9a-fA-F]{6})\]([\s\S]*?)\[\/C\]/g,'<span style="color:$1;font-weight:700">$2</span>')
      .split(/\n+/).map(p=>p.trim()).filter(Boolean)
      .map(p=>p.startsWith('<img')?p:/^\*\*.+\*\*$/.test(p)?`<h3 style="margin:18px 0 8px;font-size:19px">${p.slice(2,-2)}</h3>`:`<p style="margin:0 0 14px">${p.replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>')}</p>`).join('');
  }
  async function loadCurrency(){let bar=document.getElementById("watt-currency");if(!bar){bar=document.createElement("div");bar.id="watt-currency";bar.style.cssText="background:#111;color:#fff;text-align:center;padding:7px 4px;font-size:11px;font-weight:bold;font-family:system-ui,sans-serif;white-space:nowrap;overflow:hidden";document.body.prepend(bar);}try{const r=await fetch("https://open.er-api.com/v6/latest/AZN");const d=await r.json();const v=c=>(1/d.rates[c]).toFixed(c==="RUB"||c==="TRY"?4:2);bar.textContent=`USD ${v("USD")} ₼ · EUR ${v("EUR")} ₼ · RUB ${v("RUB")} ₼ · TRY ${v("TRY")} ₼`;}catch(_){bar.textContent="USD 1.70 ₼";}}
    function renderTop(){const list=document.getElementById("list");if(!list||!articles.length)return;let box=document.getElementById("watt-top5");if(!box){box=document.createElement("div");box.id="watt-top5";list.parentNode.insertBefore(box,list);}const q=norm(document.getElementById("search")?.value||"").trim();if(currentCat!=0||q){box.innerHTML="";box.style.display="none";return;}box.style.display="block";const ru=isRu();const top=[...articles].sort((a,b)=>viewCount(b)-viewCount(a)).slice(0,3);box.style.cssText="background:#fff;margin:12px;padding:14px;border-radius:14px;font-family:system-ui,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.08);overflow:hidden";box.innerHTML=`<div style="font-weight:900;font-size:17px;margin-bottom:10px">🔥 ${ru?"Самые читаемые":"Ən çox oxunanlar"}</div>`;top.forEach((a,i)=>{const row=document.createElement("div");row.style.cssText="display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid #eee;cursor:pointer";row.innerHTML=`<b style="color:#00a86b;font-size:18px">${i+1}</b>${a.image?`<img src="${esc(a.image)}" loading="lazy" style="width:54px;height:40px;object-fit:cover;border-radius:8px">`:""}<div style="flex:1;font-size:14px;font-weight:bold;line-height:1.3;overflow-wrap:anywhere">${esc(ru?a.titleRu:(a.titleAz||a.titleRu))}</div><span style="font-size:12px;color:#888;white-space:nowrap">👁 ${viewCount(a)}</span>`;row.onclick=()=>openArticle(a);box.appendChild(row);});}
  function shareHtml(title,a){
    const url=encodeURIComponent('https://watt.az/xeber/'+(()=>{const map={'ə':'e','ı':'i','ö':'o','ü':'u','ğ':'g','ş':'s','ç':'c','Ə':'e','İ':'i','I':'i','Ö':'o','Ü':'u','Ğ':'g','Ş':'s','Ç':'c'};let t=(a.titleAz||a.titleRu||'xeber').split('').map(c=>map[c]||c).join('').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60).replace(/-$/,'');let s=a.link||a.titleRu||t,h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return t+'-'+h.toString(36)})()+'.html');
    const txt=encodeURIComponent(title);
    const btn=(href,bg,name)=>`<a href="${href}" target="_blank" rel="noopener" style="text-align:center;background:${bg};color:#fff;padding:9px 2px;border-radius:9px;text-decoration:none;font-weight:bold;font-size:11px;white-space:nowrap;overflow:hidden">${name}</a>`;
    return `<div style="font-weight:900;font-size:16px;margin:18px 0 10px">${isRu()?"Поделиться":"Paylaş"}</div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px">
      ${btn(`https://wa.me/?text=${txt}%20${url}`,"#25D366","WhatsApp")}
      ${btn(`https://t.me/share/url?url=${url}&text=${txt}`,"#229ED9","Telegram")}
      ${btn(`https://www.facebook.com/sharer/sharer.php?u=${url}&quote=${txt}`,"#1877F2","Facebook")}
      ${btn(`https://twitter.com/intent/tweet?text=${txt}&url=${url}`,"#000000","X")}
    </div>`;
  }
  function ensureModal(){if(document.getElementById("watt-reader-modal"))return;const s=document.createElement("style");s.textContent=`#watt-reader-modal{position:fixed;inset:0;background:rgba(0,0,0,.65);display:none;align-items:center;justify-content:center;padding:16px;z-index:9999}#watt-reader-modal.open{display:flex}.watt-reader-box{background:#fff;max-width:720px;width:100%;max-height:88vh;overflow:auto;border-radius:14px;padding:20px;font-family:system-ui,sans-serif;overflow-wrap:anywhere}.watt-reader-close{border:0;background:#111;color:#fff;border-radius:8px;padding:6px 12px;cursor:pointer;white-space:nowrap}`;document.head.appendChild(s);const m=document.createElement("div");m.id="watt-reader-modal";m.innerHTML=`<div class="watt-reader-box" id="watt-r-box"><div style="display:flex;justify-content:space-between;gap:10px;margin-bottom:12px"><span id="watt-r-meta" style="font-size:12px;color:#666"></span><button class="watt-reader-close" id="watt-r-close"></button></div><h2 id="watt-r-title"></h2><img id="watt-r-img" style="width:100%;border-radius:10px;margin-bottom:14px"><div id="watt-r-body" style="line-height:1.65"></div><div id="watt-r-share" style="margin-top:16px"></div><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin:16px 0 4px"><a id="watt-r-source" target="_blank" rel="noopener" style="color:#0066ff;font-weight:bold"></a><button class="watt-reader-close" id="watt-r-close2"></button></div><div id="watt-r-related"></div></div>`;document.body.appendChild(m);m.addEventListener("click",e=>{if(e.target===m)m.classList.remove("open")});document.getElementById("watt-r-close").onclick=()=>m.classList.remove("open");document.getElementById("watt-r-close2").onclick=()=>m.classList.remove("open");}
  function openArticle(a){ensureModal();const ru=isRu();document.getElementById("watt-r-meta").textContent=`${a.source} · ${CATS[a.cat||0]} · ${fmtDate(a.pubDate||"")} · 👁 ${viewCount(a)+1}`;addView(a);document.getElementById("watt-r-close").textContent=ru?"Закрыть ✕":"Bağla ✕";document.getElementById("watt-r-close2").textContent=ru?"Закрыть ✕":"Bağla ✕";const title=ru?a.titleRu:(a.titleAz||a.titleRu);const t=document.getElementById("watt-r-title");t.textContent=title;t.style.color=a.color||"#111";t.style.textAlign=a.talign||"left";const img=document.getElementById("watt-r-img");img.src=a.image||"";img.style.display=a.image?"block":"none";document.getElementById("watt-r-body").innerHTML=bodyHtml(ru?a.bodyRu:(a.bodyAz||a.bodyRu));document.getElementById("watt-r-share").innerHTML=shareHtml(title,a);const src=document.getElementById("watt-r-source");src.href=a.link&&a.link.startsWith("http")?a.link:"#";src.textContent=ru?"Оригинальный источник":"Orijinal mənbə";const rel=document.getElementById("watt-r-related");const similar=articles.filter(x=>x!==a&&(x.cat||0)===(a.cat||0)).slice(0,3);rel.innerHTML=similar.length?`<div style="font-weight:900;font-size:17px;margin:20px 0 8px;border-top:2px solid #00a86b;padding-top:14px">${ru?"Похожие новости":"Oxşar xəbərlər"}</div>`:"";similar.forEach(x=>{const row=document.createElement("div");row.style.cssText="display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid #eee;cursor:pointer";row.innerHTML=`${x.image?`<img src="${esc(x.image)}" loading="lazy" style="width:64px;height:46px;object-fit:cover;border-radius:8px">`:""}<div style="flex:1"><div style="font-size:14px;font-weight:bold;line-height:1.3">${esc(ru?x.titleRu:(x.titleAz||x.titleRu))}</div><div style="font-size:11px;color:#888;margin-top:3px">${esc(fmtDate(x.pubDate||""))} · 👁 ${viewCount(x)}</div></div>`;row.onclick=()=>{openArticle(x);document.getElementById("watt-r-box").scrollTop=0;};rel.appendChild(row);});document.getElementById("watt-reader-modal").classList.add("open");}
   const PAGES=[
    ['🧠 Günün texnologiya testi','/test.html','test sual викторина'],
    ['🏗️ Tikinti kalkulyatoru','/kalkulyator.html','tikinti beton sement kalkulyator строительство'],
    ['📱 Telefon müqayisəsi','/telefon.html','telefon smartfon muqayise сравнение'],
    ['⚡ İşıq pulu','/isiq.html','isiq elektrik pulu свет электричество'],
    ['🔥 Qaz pulu','/qaz.html','qaz pulu газ'],
    ['🚀 Sürət testi','/suret.html','suret internet speed скорость'],
    ['💱 Valyuta','/valyuta.html','valyuta dollar euro manat валюта'],
    ['🤖 AI məsləhətçi','/ai.html','ai suni intellekt meslehet'],
    ['ℹ️ Haqqımızda','/haqqimizda.html','haqqimizda о нас'],
    ['✉️ Əlaqə','/elaqe.html','elaqe kontakt контакт'],
    ['🔒 Məxfilik siyasəti','/mexfilik.html','mexfilik gizlilik конфиденциальность']
  ];
  function renderSearchPages(q){
    const list=document.getElementById("list"); if(!list)return;
    let box=document.getElementById("watt-search-pages");
    if(!box){box=document.createElement("div");box.id="watt-search-pages";list.parentNode.insertBefore(box,list);}
    if(!q){box.innerHTML="";box.style.display="none";return;}
    const found=PAGES.filter(p=>norm(p[0]+" "+p[2]).includes(q));
    const cats=CATS.map((c,i)=>[c,i]).filter(x=>x[0]&&norm(x[0]).includes(q));
    if(!found.length&&!cats.length){box.innerHTML="";box.style.display="none";return;}
    box.style.display="block";
    box.style.cssText="background:#fff;margin:12px;padding:8px 14px;border-radius:14px;font-family:system-ui,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.08)";
    box.innerHTML="";
    cats.forEach(x=>{
      const a=document.createElement("a");a.href="#";a.textContent="📰 Bölmə: "+x[0];
      a.style.cssText="display:block;padding:11px 0;border-bottom:1px solid #eee;color:#111;font-weight:800;text-decoration:none";
      a.onclick=e=>{e.preventDefault();currentCat=x[1];shownCount=20;document.getElementById("search").value="";renderList();window.scrollTo(0,0);};
      box.appendChild(a);
    });
    found.forEach(p=>{
      const a=document.createElement("a");a.href=p[1];a.textContent=p[0];
      a.style.cssText="display:block;padding:11px 0;border-bottom:1px solid #eee;color:#111;font-weight:800;text-decoration:none";
      box.appendChild(a);
    });
  }
  function renderList(){const box=document.getElementById("list");if(!box)return;const ru=isRu();const q=norm(document.getElementById("search")?.value||"").trim();renderTop();renderSearchPages(q);let shown=q?articles.filter(a=>norm((a.titleAz||"")+" "+(a.titleRu||"")+" "+(a.bodyAz||"")+" "+(a.bodyRu||"")+" "+(a.source||"")+" "+(CATS[a.cat||0]||"")).includes(q)):(currentCat==0?articles:articles.filter(a=>a.cat==currentCat));const total=shown.length;shown=shown.slice(0,shownCount);box.innerHTML=shown.length?"":`<p style="padding:20px;text-align:center;color:#888">${q?(ru?"Ничего не найдено":"Heç nə tapılmadı"):(ru?"В этом разделе пока нет новостей":"Bu bölmədə hələ xəbər yoxdur")}</p>`;shown.forEach(a=>{const title=ru?a.titleRu:(a.titleAz||a.titleRu);const card=document.createElement("article");card.className="news";card.style.cursor="pointer";card.innerHTML=`<div class="photo">${a.image?`<img src="${esc(a.image)}" loading="lazy">`:""}<span class="time" style="font-size:11px;padding:2px 6px">${esc(fmtDate(a.pubDate||""))}</span></div><div class="head" style="color:${esc(a.color||"#111")};text-align:${esc(a.talign||"left")}">${a.pin?'📌 ':''}${esc(title)}</div>`;card.onclick=()=>openArticle(a);box.appendChild(card);});if(total>shownCount){const b=document.createElement("button");b.textContent=ru?"Показать ещё":"Daha çox göstər";b.style.cssText="display:block;width:calc(100% - 24px);margin:16px 12px;padding:14px;border:0;border-radius:12px;background:linear-gradient(90deg,#35e065,#00a86b);color:#fff;font-size:16px;font-weight:bold;cursor:pointer";b.onclick=()=>{shownCount+=20;renderList();};box.appendChild(b);}}
  async function loadNews(){
    try{
      let r=await fetch("xeberler.json?t="+Date.now());
      let j=await r.json();
      articles=j.xeberler||[];
      articles.sort((a,b)=>(b.pin?1:0)-(a.pin?1:0));
    }catch(_){articles=[];}
    renderList(); fetchCounts();
    let xid=new URLSearchParams(location.search).get("xeber");
    if(xid){let xa=articles.find(x=>(x.link||x.titleRu)===xid);if(xa)openArticle(xa);}
  }
  document.addEventListener("click",e=>{const a=e.target.closest("#menu a");if(!a)return;e.preventDefault();currentCat=[...document.querySelectorAll("#menu a")].indexOf(a);shownCount=20;document.getElementById("menu").style.display="none";renderList();window.scrollTo(0,0);});
  document.getElementById("search")?.addEventListener("input",()=>{shownCount=20;renderList();});
  const origSetLang=window.setLang;if(origSetLang)window.setLang=l=>{origSetLang(l);navFix();renderList();};
  if(window.getWeather)setInterval(getWeather,600000);
  document.querySelector('.logo')?.addEventListener('click',()=>{currentCat=0;shownCount=20;renderList();window.scrollTo(0,0)});
  fixInputs();navFix();loadCurrency();loadNews();setInterval(()=>{if(window.newsCount)newsCount.textContent=articles.length},1000);
  const ov=document.createElement("div");
  ov.style.cssText="position:fixed;inset:0;background:#fff;z-index:10002;display:none;overflow:auto;font-family:Arial,sans-serif";
  ov.innerHTML=`<div style="background:linear-gradient(90deg,#2fe66a,#00a86b);padding:14px 12px;display:flex;gap:10px;align-items:center"><input type="search" name="watt-q" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" placeholder="🔍 Axtar" style="flex:1;padding:12px 14px;border:0;border-radius:10px;font-size:16px;outline:none"><span id="watt-ov-cancel" style="color:#fff;font-weight:800;cursor:pointer;white-space:nowrap">Ləğv et</span></div><div id="watt-ov-chips" style="padding:12px 12px 2px;display:flex;flex-wrap:wrap;gap:8px"></div><div id="watt-ov-list" style="padding:6px 16px 90px"></div>`;
  document.body.appendChild(ov);
  const ovInp=ov.querySelector("input"),ovList=ov.querySelector("#watt-ov-list"),ovChips=ov.querySelector("#watt-ov-chips"),mainSearch=document.getElementById("search");
  function ovRow(label,fn,href){
    const a=document.createElement("a");a.href=href||"#";
    a.style.cssText="display:flex;align-items:center;gap:12px;padding:14px 0;border-bottom:1px solid #f0f0f0;color:#111;font-size:16px;text-decoration:none";
    a.innerHTML=`<span style="color:#aaa">🔍</span><span style="flex:1">${esc(label)}</span><span style="color:#ccc;font-size:20px">›</span>`;
    if(fn)a.onclick=e=>{e.preventDefault();fn();};
    ovList.appendChild(a);
  }
  function ovClose(){ov.style.display="none";document.body.style.overflow="";}
  function sugg(){
    const q=norm(ovInp.value).trim();
    ovChips.innerHTML="";
    ["İşıq pulu","Qaz pulu","Telefon","Valyuta","Sürət testi","Tikinti"].forEach(t=>{
      const c=document.createElement("span");c.textContent=t;
      c.style.cssText="background:#f2f2f2;padding:8px 13px;border-radius:9px;font-size:14px;cursor:pointer";
      c.onclick=()=>{ovInp.value=t;ovInp.dispatchEvent(new Event("input"));ovInp.focus();};
      ovChips.appendChild(c);
    });
    ovList.innerHTML="";
    if(!q)return;
    PAGES.filter(p=>norm(p[0]+" "+p[2]).includes(q)).forEach(p=>ovRow(p[0].replace(/^\S+\s/,''),null,p[1]));
    CATS.map((c,i)=>[c,i]).filter(x=>norm(x[0]).includes(q)).forEach(x=>ovRow(x[0],()=>{currentCat=x[1];shownCount=20;mainSearch.value="";ovClose();renderList();window.scrollTo(0,0);}));
    articles.filter(a=>norm((a.titleAz||"")+" "+(a.titleRu||"")).includes(q)).slice(0,8).forEach(a=>ovRow(isRu()?a.titleRu:(a.titleAz||a.titleRu),()=>{ovClose();openArticle(a);}));
    if(!ovList.children.length)ovList.innerHTML=`<p style="padding:20px;text-align:center;color:#888">${isRu()?"Ничего не найдено":"Heç nə tapılmadı"}</p>`;
  }
  ovInp.addEventListener("input",()=>{mainSearch.value=ovInp.value;mainSearch.dispatchEvent(new Event("input"));sugg();});
  ov.querySelector("#watt-ov-cancel").onclick=()=>{ovInp.value="";mainSearch.value="";mainSearch.dispatchEvent(new Event("input"));ovClose();};
  mainSearch.addEventListener("focus",()=>{ov.style.display="block";document.body.style.overflow="hidden";ovInp.value=mainSearch.value;sugg();setTimeout(()=>ovInp.focus(),50);});
})();
