(() => {
  const FEEDS = [
    ["3DNews", "https://3dnews.ru/news/rss/"]
  ];

  const STORAGE_KEY = "watt_az_news_v1";
  const MAX_ITEMS = 24;

  const esc = (s = "") =>
    String(s).replace(/[&<>"']/g, (c) => ({
      "&": "\u0026amp;",
      "<": "\u0026lt;",
      ">": "\u0026gt;",
      '"': "\u0026quot;",
      "'": "\u0026#39;"
    }[c]));

  function stripHtml(html = "") {
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    tmp.querySelectorAll("script,style,iframe,noscript").forEach((el) => el.remove());
    return (tmp.textContent || tmp.innerText || "").replace(/\s+/g, " ").trim();
  }

  function extractImage(item) {
    if (item.thumbnail && /^https?:\/\//i.test(item.thumbnail)) return item.thumbnail;
    if (item.enclosure?.link && /^https?:\/\//i.test(item.enclosure.link)) return item.enclosure.link;
    const match = (item.description || item.content || "").match(/<img[^>]+src=["']([^"']+)["']/i);
    return match ? match[1] : "";
  }

  async function translateRuToAz(text) {
    const clean = (text || "").trim();
    if (!clean) return "";
    const slice = clean.slice(0, 480);
    const cacheKey = "watt_tr_" + btoa(unescape(encodeURIComponent(slice))).slice(0, 40);
    const cached = localStorage.getItem(cacheKey);
    if (cached) return cached;

    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(slice)}&langpair=ru|az`;
      const res = await fetch(url);
      const data = await res.json();
      const translated = data?.responseData?.translatedText;
      if (translated && !/MYMEMORY WARNING/i.test(translated)) {
        localStorage.setItem(cacheKey, translated);
        return translated;
      }
    } catch (_) {}
    return clean;
  }

  function ensureReaderModal() {
    if (document.getElementById("watt-reader-modal")) return;

    const style = document.createElement("style");
    style.textContent = `
      #watt-reader-modal{position:fixed;inset:0;background:rgba(0,0,0,.65);display:none;align-items:center;justify-content:center;padding:16px;z-index:9999}
      #watt-reader-modal.open{display:flex}
      .watt-reader-box{background:#fff;color:#111;max-width:720px;width:100%;max-height:88vh;overflow:auto;border-radius:14px;padding:20px;box-shadow:0 20px 50px rgba(0,0,0,.35);font-family:system-ui,-apple-system,sans-serif}
      .watt-reader-top{display:flex;justify-content:space-between;gap:12px;align-items:center;margin-bottom:12px;font-size:13px;color:#555}
      .watt-reader-close{border:0;background:#111;color:#fff;border-radius:8px;padding:6px 12px;cursor:pointer;font-size:14px}
      .watt-reader-title{margin:0 0 12px;font-size:22px;line-height:1.3}
      .watt-reader-img{width:100%;max-height:360px;object-fit:cover;border-radius:10px;margin-bottom:14px}
      .watt-reader-body{font-size:16px;line-height:1.65;white-space:pre-line}
      .watt-reader-foot{margin-top:18px;padding-top:12px;border-top:1px solid #e5e7eb;display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;font-size:13px}
    `;
    document.head.appendChild(style);

    const modal = document.createElement("div");
    modal.id = "watt-reader-modal";
    modal.innerHTML = `
      <div class="watt-reader-box" role="dialog" aria-modal="true">
        <div class="watt-reader-top">
          <span id="watt-r-meta"></span>
          <button type="button" class="watt-reader-close" id="watt-r-close">Bağla ✕</button>
        </div>
        <h2 class="watt-reader-title" id="watt-r-title"></h2>
        <img class="watt-reader-img" id="watt-r-img" alt="" style="display:none" />
        <div class="watt-reader-body" id="watt-r-body"></div>
        <div class="watt-reader-foot">
          <span>Məzmun watt.az daxilində açılır</span>
          <a id="watt-r-source" href="#" target="_blank" rel="noopener noreferrer">Orijinal mənbə</a>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const close = () => modal.classList.remove("open");
    modal.addEventListener("click", (e) => {
      if (e.target === modal) close();
    });
    document.getElementById("watt-r-close").addEventListener("click", close);
  }

  function openArticle(article) {
    ensureReaderModal();
    document.getElementById("watt-r-meta").textContent = `${article.source} · ${article.pubDate || ""}`;
    document.getElementById("watt-r-title").textContent = article.titleAz || article.titleRu;

    const imgEl = document.getElementById("watt-r-img");
    if (article.image) {
      imgEl.src = article.image;
      imgEl.style.display = "block";
    } else {
      imgEl.removeAttribute("src");
      imgEl.style.display = "none";
    }

    document.getElementById("watt-r-body").textContent =
      article.bodyAz || article.bodyRu || "Bu lentdə yalnız qısa xülasə təqdim olunub.";

    const srcLink = document.getElementById("watt-r-source");
    srcLink.href = article.link || "#";
    srcLink.style.display = article.link ? "inline" : "none";

    document.getElementById("watt-reader-modal").classList.add("open");
  }

  function renderList(container, articles) {
    container.innerHTML = "";
    articles.forEach((art) => {
      const card = document.createElement("article");
      card.className = "watt-news-card";
      card.style.cssText = "border:1px solid #e5e7eb;border-radius:12px;padding:14px;margin-bottom:14px;cursor:pointer;background:#fff";

      card.innerHTML = `
        ${art.image ? `<img src="${esc(art.image)}" alt="" style="width:100%;max-height:220px;object-fit:cover;border-radius:8px;margin-bottom:10px" loading="lazy" />` : ""}
        <h3 style="margin:0 0 8px;font-size:18px;line-height:1.35">${esc(art.titleAz || art.titleRu)}</h3>
        <p style="margin:0 0 10px;color:#4b5563;font-size:14px;line-height:1.5">${esc((art.bodyAz || art.bodyRu || "").slice(0, 180))}${(art.bodyAz || art.bodyRu || "").length > 180 ? "..." : ""}</p>
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#6b7280">
          <span>Mənbə: ${esc(art.source)} · ${esc(art.pubDate || "")}</span>
          <strong style="color:#0f766e">Saytda oxu →</strong>
        </div>
      `;

      card.addEventListener("click", () => openArticle(art));
      container.appendChild(card);
    });
  }

  async function loadNews() {
    const container = document.getElementById("watt-news-list") ||(()=>{const d=document.createElement("div");d.id="watt-news-list";document.body.insertBefore(d,document.querySelector("footer"));return d})();
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length) renderList(container, parsed);
      } catch (_) {}
    }

    const collected = [];
    for (const [source, feedUrl] of FEEDS) {
      try {
        const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feedUrl)}`);
        const data = await res.json();
        const items = (data.items || []).slice(0, 6);

        for (const item of items) {
          const titleRu = stripHtml(item.title || "");
          const bodyRu = stripHtml(item.content || item.description || "");
          if (!titleRu) continue;

          const [titleAz, bodyAz] = await Promise.all([
            translateRuToAz(titleRu),
            translateRuToAz(bodyRu.slice(0, 480))
          ]);

          collected.push({
            id: btoa(unescape(encodeURIComponent(item.link || titleRu))).slice(0, 24),
            source,
            pubDate: (item.pubDate || "").slice(0, 16),
            link: item.link || "",
            image: extractImage(item),
            titleRu,
            bodyRu,
            titleAz,
            bodyAz
          });
        }
      } catch (_) {}
    }

    if (collected.length) {
      const finalList = collected.slice(0, MAX_ITEMS);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(finalList));
      renderList(container, finalList);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadNews);
  } else {
    loadNews();
  }
})();
