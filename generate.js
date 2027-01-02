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
function normDate(s){
 s=String(s||'').trim();
 let m=s.match(/^(\d{2})\.(\d{2})\.(\d{4})(?:\s+(\d{2}:\d{2}))?/);
 if(m)return m[3]+'-'+m[2]+'-'+m[1]+' '+(m[4]||'00:00');
 m=s.match(/^(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2}))?/);
 if(m)return m[1]+' '+(m[2]||'00:00');
 return '';
}
function stripTitle(text,a){
 let t=String(text||'').trim();
 [a.titleAz,a.titleRu].forEach(tt=>{
  if(!tt)return;
  if(t.startsWith('**'+tt+'**'))t=t.slice(tt.length+4).trim();
  else if(t.startsWith(tt))t=t.slice(tt.length).trim();
 });
 return t;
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
let urls=['https://watt.az/','https://watt.az/haqqimizda.html','https://watt.az/elaqe.html','https://watt.az/mexfilik.html','https://watt.az/test.html','https://watt.az/kalkulyator.html','https://watt.az/telefon.html','https://watt.az/isiq.html','https://watt.az/qaz.html','https://watt.az/suret.html','https://watt.az/valyuta.html','https://watt.az/ai.html'].map(u=>[u,'']);
for(const a of (data.xeberler||[])){
 const img=a.image?(a.image.startsWith('http')?a.image:'https://watt.az/'+a.image):'https://watt.az/Logo.jpg';
 const nd=normDate(a.pubDate);
 const date=nd?nd.replace(' ','T')+':00+04:00':'';
 const base=slug(a);
 const variants=[
  {lang:'az',suffix:'',title:a.titleAz||a.titleRu||'WATT.AZ',body:stripTitle(a.bodyAz||a.bodyRu||'',a),back:'← Bütün xəbərlər'},
  {lang:'ru',suffix:'-ru',title:a.titleRu||a.titleAz||'WATT.AZ',body:stripTitle(a.bodyRu||a.bodyAz||'',a),back:'← Все новости'}
 ];
  for(const v of variants){
  const title=v.title;
  const desc=plain(v.body).slice(0,155);
  const url='https://watt.az/xeber/'+base+v.suffix+'.html';
  urls.push([url,nd.slice(0,10)]);
  const schema={"@context":"https://schema.org","@type":"NewsArticle","headline":title,"description":desc,"image":[img],"datePublished":date,"dateModified":date,"inLanguage":v.lang,"author":{"@type":"Organization","name":"WATT.AZ","url":"https://watt.az/"},"publisher":{"@type":"Organization","name":"WATT.AZ","logo":{"@type":"ImageObject","url":"https://watt.az/Logo.jpg"}},"mainEntityOfPage":url};
  const html=`<!DOCTYPE html>
<html lang="${v.lang}"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | WATT.AZ</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="az" href="https://watt.az/xeber/${base}.html">
<link rel="alternate" hreflang="ru" href="https://watt.az/xeber/${base}-ru.html">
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
<style>body{font-family:Arial,sans-serif;margin:0;background:#f7f9f7;color:#111}main{max-width:760px;margin:auto;background:#fff;padding:18px;line-height:1.65}h1{line-height:1.25;font-size:28px}img.hero{width:100%;border-radius:12px}.meta{color:#777;font-size:13px}a{color:#00a86b;font-weight:700;text-decoration:none}.top{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:#fff}.top img{width:180px;max-width:55%}.lang{font-weight:900;color:#888}.lang a{color:#888}.lang b{color:#00a86b}</style>
</head><body>
<div class="top"><a href="/?lang=${v.lang}"><img src="/Logo.jpg" alt="WATT.AZ"></a><div class="lang">${v.lang=='az'?'<b>AZ</b>':'<a href="'+base+'.html">AZ</a>'} | ${v.lang=='ru'?'<b>RU</b>':'<a href="'+base+'-ru.html">RU</a>'}</div></div>
<main>
<p class="meta">WATT.AZ · ${esc(a.pubDate||'')}</p>
<h1>${esc(title)}</h1>
<img class="hero" src="${esc(img)}" alt="${esc(title)}">
${bodyHtml(v.body)}
<p><a href="/?lang=${v.lang}">${v.back}</a></p>
</main>
<script>localStorage.setItem('lang','${v.lang}');<\/script>
</body></html>`;
  fs.writeFileSync('xeber/'+base+v.suffix+'.html',html);
 }
}
fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(x=>'<url><loc>'+x[0]+'</loc>'+(x[1]?'<lastmod>'+x[1]+'</lastmod>':'')+'</url>').join('\n')+'\n</urlset>\n');
console.log('Hazirdir:',urls.length);
