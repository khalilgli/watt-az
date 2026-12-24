(async()=>{
const feeds=[
["3DNews","https://3dnews.ru/news/rss/"],
["iXBT","https://www.ixbt.com/export/news.rss"],
["Habr","https://habr.com/ru/rss/news/?fl=ru"]
];
const esc=s=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function tr(t){
  const k="tr:"+t, c=localStorage.getItem(k);
  if(c) return c;
  try{
    const r=await fetch("https://api.mymemory.translated.net/get?q="+encodeURIComponent(t.slice(0,450))+"&langpair=ru|az");
    const j=await r.json(), v=j.responseData.translatedText||t;
    localStorage.setItem(k,v); return v;
  }catch(e){return t}
}
let items=[];
for(const [name,url] of feeds){
  try{
    const r=await fetch("https://api.rss2json.com/v1/api.json?rss_url="+encodeURIComponent(url));
    const j=await r.json();
    (j.items||[]).forEach(i=>items.push({name,title:i.title,link:i.link,date:new Date(i.pubDate)}));
  }catch(e){}
}
items=[...new Map(items.map(i=>[i.link,i])).values()]
  .sort((a,b)=>b.date-a.date).slice(0,20);
if(!items.length) return;
const box=document.createElement("section");
box.style.cssText="max-width:1100px;margin:20px auto;padding:0 12px;font-family:Arial,sans-serif";
box.innerHTML='<h2 style="background:#078a3d;color:#fff;padding:12px 16px;border-radius:10px;font-size:22px">Texnologiya xəbərləri</h2><div id="wattXeber"></div>';
const footer=document.querySelector("footer");
footer?footer.before(box):document.body.appendChild(box);
const list=box.querySelector("#wattXeber");
for(const i of items){
  const title=await tr(i.title);
  const text=encodeURIComponent(title+" "+i.link);
  const d=i.date.toLocaleString("az-AZ",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});
  list.insertAdjacentHTML("beforeend",`
  <article style="background:#fff;border:1px solid #e5e5e5;border-radius:12px;padding:16px;margin:12px 0">
    <a href="${esc(i.link)}" target="_blank" rel="noopener" style="color:#111;text-decoration:none;font-size:19px;font-weight:700;line-height:1.35">${esc(title)}</a>
    <div style="color:#777;margin:8px 0">Mənbə: ${i.name} · ${d}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <a target="_blank" href="https://wa.me/?text=${text}" style="background:#25D366;color:#fff;padding:8px 12px;border-radius:8px;text-decoration:none">WhatsApp</a>
      <a target="_blank" href="https://t.me/share/url?url=${encodeURIComponent(i.link)}&text=${encodeURIComponent(title)}" style="background:#229ED9;color:#fff;padding:8px 12px;border-radius:8px;text-decoration:none">Telegram</a>
      <a target="_blank" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(i.link)}" style="background:#1877F2;color:#fff;padding:8px 12px;border-radius:8px;text-decoration:none">Facebook</a>
    </div>
  </article>`);
}
})();
