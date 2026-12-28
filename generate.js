const fs=require('fs');
const data=JSON.parse(fs.readFileSync('xeberler.json','utf8'));
const esc=s=>String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function slug(a){
 const map={'ə':'e','ı':'i','ö':'o','ü':'u','ğ':'g','ş':'s','ç':'c','Ə':'e','İ':'i','I':'i','Ö':'o','Ü':'u','Ğ':'g','Ş':'s','Ç':'c'};
 let t=(a.titleAz||a.titleRu||'xeber').split('').map(c=>map[c]||c).join('').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60).replace(/-$/,'');
 let s=a.link||a.titleRu||t,h=0;
 for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;
 return t+'-'+h.toString(36);
}
function plain(t){return String(t||'').replace(/\[IMG:[^\]]+\]/g,' ').replace(/\[C:#[0-9a-fA-F]{6}\]/g,'').replace(/\[\/C\]/g,'').replace(/\*\*/g,'').replace(/\s+/g,' ').trim()}
function bodyHtml(text){
 return esc(text)
  .replace(/\[IMG:\s*(https?:[^\]\s]+)\s*\]/g,'<img src="$1" loading="lazy" style="width:100%;border-radius:12px;margin:14px 0;display:block">')
  .replace(/\[C:(#[0-9a-fA-F]{6})\]([\s\S]*?)\[\/C\]/g,'<span style="color:$1;font-weight:700">$2</span>')
  .split(/\n+/).map(p=>p.trim()).filter(Boolean)
  .map(p=>p.startsWith('<img')?p:/^\*\*.+\*\*$/.test(p)?'<h2>'+p.slice(2,-2)+'</h2>':'<p>'+p.replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>')+'</p>').join('\n');
}
fs.mkdirSync('xeber',{recursive:true});
let urls=['https://watt.az/','https://watt.az/haqqimizda.html','https://watt.az/elaqe.html','https://watt.az/mexfilik.html','https://watt.az/test.html','https://watt.az/kalkulyator.html','https://watt.az/telefon.html','https://watt.az/isiq.html','https://watt.az/qaz.html','https://watt.az/suret.html','https://watt.az/valyuta.html','https://watt.az/ai.html'];
for(const a of (data.xeberler||[])){
 const title=a.titleAz||a.titleRu||'WATT.AZ';
 const desc=plain(a.bodyAz||a.bodyRu).slice(0,155);
 const img=a.image?(a.image.startsWith('http')?a.image:'https://watt.az/'+a.image):'https://watt.az/Logo.jpg';
 const url='https://watt.az/xeber/'+slug(a)+'.html';
 const date=(a.pubDate||'').replace(' ','T')+':00+04:00';
 urls.push(url);
 const schema={"@context":"https://schema.org","@type":"NewsArticle","headline":title,"description":desc,"image":[img],"datePublished":date,"dateModified":date,"author":{"@type":"Organization","name":"WATT.AZ","url":"https://watt.az/"},"publisher":{"@type":"Organization","name":"WATT.AZ","logo":{"@type":"ImageObject","url":"https://watt.az/Logo.jpg"}},"mainEntityOfPage":url};
 const html=`<!DOCTYPE html>
<html lang="az"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | WATT.AZ</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(img)}">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(img)}">
<script type="application/ld+json">${JSON.stringify(schema)}<\/script>
<style>body{font-family:Arial,sans-serif;margin:0;background:#f7f9f7;color:#111}main{max-width:760px;margin:auto;background:#fff;padding:18px;line-height:1.65}h1{line-height:1.25;font-size:28px}img.hero{width:100%;border-radius:12px}.meta{color:#777;font-size:13px}a{color:#00a86b;font-weight:700;text-decoration:none}.top{text-align:center;padding:14px;background:#fff}.top img{width:220px;max-width:70%}</style>
</head><body>
<div class="top"><a href="/"><img src="/Logo.jpg" alt="WATT.AZ"></a></div>
<main>
<p class="meta">WATT.AZ · ${esc(a.pubDate||'')}</p>
<h1>${esc(title)}</h1>
<img class="hero" src="${esc(img)}" alt="${esc(title)}">
${bodyHtml(a.bodyAz||a.bodyRu||'')}
<p><a href="/">← Bütün xəbərlər</a></p>
</main></body></html>`;
 fs.writeFileSync('xeber/'+slug(a)+'.html',html);
}
fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>'<url><loc>'+u+'</loc></url>').join('\n')+'\n</urlset>\n');
console.log('Hazirdir:',urls.length);
