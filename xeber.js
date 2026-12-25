(() => {
  const FEEDS = [["3DNews", "https://3dnews.ru/news/rss/"]];
  const STORAGE_KEY = "watt_az_news_v1";
  const CATS = ['Xəbərlər','Süni intellekt','Telefonlar','Kompüter və noutbuklar','İnternet və rabitə','Proqram və tətbiqlər','Qadcetlər','Avtomobil texnologiyaları','Kiber təhlükəsizlik','Tikinti texnologiyaları'];
  let articles = [];
  let currentCat = 0;
  const isRu = () => typeof lang !== "undefined" && lang === "ru";
  const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  function stripHtml(html = "") {
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    tmp.querySelectorAll("script,style,iframe,noscript").forEach(el => el.remove());
    return (tmp.textContent || "").replace(/\s+/g, " ").trim();
  }

  function extractImage(item) {
    if (item.thumbnail) return item.thumbnail;
    if (item.enclosure?.link) return item.enclosure.link;
    const m = (item.description || item.content || "").match(/<img[^>]+src=["']([^"']+)["']/i);
    return m ? m[1] : "";
  }

  async function translateRuToAz(text) {
    const clean = (text || "").trim().slice(0, 480);
    if (!clean) return "";
    const key = "watt_tr_" + btoa(unescape(encodeURIComponent(clean))).slice(0, 40);
    const cached = localStorage.getItem(key);
    if (cached) return cached;
    try {
      const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean)}&langpair=ru|az`);
      const data = await res.json();
      const tr = data?.responseData?.translatedText;
      if (tr && !/MYMEMORY WARNING/i.test(tr)) {
        localStorage.setItem(key, tr);
        return tr;
      }
    } catch (_) {}
    return clean;
  }

  function ensureModal() {
    if (document.getElementById("watt-reader-modal")) return;
    const style = document.createElement("style");
    style.textContent = `#watt-reader-modal{position:fixed;inset:0;background:rgba(0,0,0,.65);display:none;align-items:center;justify-content:center;padding:16px;z-index:9999}#watt-reader-modal.open{display:flex}.watt-reader-box{background:#fff;max-width:720px;width:100%;max-height:88vh;overflow:auto;border-radius:14px;padding:20px;font-family:system-ui,sans-serif}.watt-reader-close{border:0;background:#111;color:#fff;border-radius:8px;padding:6px 12px;cursor:pointer}`;
    document.head.appendChild(style);
    const modal = document.createElement("div");
    modal.id = "watt-reader-modal";
    modal.innerHTML = `<div class="watt-reader-box"><div style="display:flex;justify-content:space-between;margin-bottom:12px"><span id="watt-r-meta"></span><button class="watt-reader-close" id="watt-r-close"></button></div><h2 id="watt-r-title"></h2><img id="watt-r-img" style="width:100%;border-radius:10px;margin-bottom:14px"><div id="watt-r-body" style="line-height:1.65"></div><p><a id="watt-r-source" target="_blank" rel="noopener"></a></p></div>`;
    document.body.appendChild(modal);
    modal.addEventListener("click", e => { if (e.target === modal) modal.classList.remove("open"); });
    document.getElementById("watt-r-close").onclick = () => modal.classList.remove("open");
  }

  function openArticle(a) {
    ensureModal();
    const ru = isRu();
    document.getElementById("watt-r-meta").textContent = `${a.source} · ${CATS[a.cat || 0]} · ${a.pubDate || ""}`;
    document.getElementById("watt-r-close").textContent = ru ? "Закрыть ✕" : "Bağla ✕";
    const t = document.getElementById("watt-r-title");
    t.textContent = ru ? a.titleRu : (a.titleAz || a.titleRu);
    t.style.color = a.color || "#111";
    const img = document.getElementById("watt-r-img");
    img.src = a.image || "";
    img.style.display = a.image ? "block" : "none";
    document.getElementById("watt-r-body").textContent = ru ? a.bodyRu : (a.bodyAz || a.bodyRu);
    const src = document.getElementById("watt-r-source");
    src.href = a.link && a.link.startsWith("http") ? a.link : "#";
    src.textContent = ru ? "Оригинальный источник" : "Orijinal mənbə";
    document.getElementById("watt-reader-modal").classList.add("open");
  }

  function renderList() {
    const container = document.getElementById("list");
    if (!container || !articles.length) return;
    const ru = isRu();
    const q = (document.getElementById("search")?.value || "").toLowerCase();
    let shown = currentCat == 0 ? articles : articles.filter(a => a.cat == currentCat);
    if (q) shown = shown.filter(a => ((a.titleAz || "") + (a.titleRu || "")).toLowerCase().includes(q));
    container.innerHTML = shown.length ? "" : `<p style="padding:20px;text-align:center;color:#888">${ru ? "В этом разделе пока нет новостей" : "Bu bölmədə hələ xəbər yoxdur"}</p>`;
    shown.forEach(a => {
      const title = ru ? a.titleRu : (a.titleAz || a.titleRu);
      const body = ru ? a.bodyRu : (a.bodyAz || a.bodyRu || "");
      const card = document.createElement("article");
      card.className = "news";
      card.style.cursor = "pointer";
      card.innerHTML = `<div class="photo">${a.image ? `<img src="${esc(a.image)}" loading="lazy">` : ""}<span class="time">${esc((a.pubDate || "").slice(11, 16))}</span></div><div class="head" style="color:${esc(a.color || "#111")}">${esc(title)}</div><div style="background:#f1f1f1;padding:0 12px 12px;color:#444"><b style="color:#00a86b">${esc(CATS[a.cat || 0])}</b><br>${esc(body.slice(0, 160))}...</div>`;
      card.onclick = () => openArticle(a);
      container.appendChild(card);
    });
  }

  async function loadNews() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (saved.length) { articles = saved; renderList(); }
    } catch (_) {}
    const collected = [];
    for (const [source, feedUrl] of FEEDS) {
      try {
        const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feedUrl)}`);
        const data = await res.json();
        for (const item of (data.items || []).slice(0, 20)) {
          const titleRu = stripHtml(item.title || "");
          const bodyRu = stripHtml(item.content || item.description || "");
          if (!titleRu) continue;
          const [titleAz, bodyAz] = await Promise.all([translateRuToAz(titleRu), translateRuToAz(bodyRu)]);
          collected.push({source, pubDate: (item.pubDate || "").slice(0, 16), link: item.link || "", image: extractImage(item), cat: 0, color: "#111111", titleRu, bodyRu, titleAz, bodyAz});
        }
      } catch (_) {}
    }
    let manual = [], hidden = [];
    try {
      let r = await fetch("xeberler.json?t=" + Date.now());
      let j = await r.json();
      manual = j.xeberler || [];
      hidden = j.gizledilen || [];
    } catch (_) {}
    articles = [...manual, ...collected.filter(a => !hidden.includes(a.link))];
    articles.forEach(a=>{if(a.cat)return;let t=((a.titleRu||'')+' '+(a.titleAz||'')).toLowerCase();a.cat=/нейросет|искусственн|chatgpt|süni intellekt/.test(t)?1:/iphone|samsung|смартфон|телефон|android|smartfon/.test(t)?2:/ноутбук|компьютер|noutbuk|процессор|видеокарт/.test(t)?3:/интернет|5g|wi-fi/.test(t)?4:/приложени|tətbiq|windows/.test(t)?5:/автомобил|avtomobil|tesla|электромобил/.test(t)?7:/хакер|кибер|kiber|утечк/.test(t)?8:0});
    if (articles.length) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(articles));
      renderList();
    }
  }

  document.addEventListener("click", e => {
    const a = e.target.closest("#menu a");
    if (!a) return;
    e.preventDefault();
    currentCat = [...document.querySelectorAll("#menu a")].indexOf(a);
    document.getElementById("menu").style.display = "none";
    renderList();
    window.scrollTo(0, 0);
  });
  document.getElementById("search")?.addEventListener("input", renderList);

  const origSetLang = window.setLang;
  if (origSetLang) window.setLang = l => { origSetLang(l); renderList(); };
  if (window.getWeather) setInterval(getWeather, 600000);
  document.querySelector('.logo')?.addEventListener('click',()=>{currentCat=0;renderList();window.scrollTo(0,0)});
  loadNews();
  setInterval(()=>{if(articles.length)newsCount.textContent=articles.length},1000);
})();
