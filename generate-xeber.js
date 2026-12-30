const fs=require('fs');
const data=JSON.parse(fs.readFileSync('xeberler.json','utf8'));
const list=data.xeberler||[];
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=s=>String(s||'').split(/Не пропустите наши новости|Xəbərlərimizi qaçırmayın|Предыдущая статья|Əvvəlki yazı|Следующая статья|Növbəti yazı|\nКомментарии\s*\n/)[0];
function slug(a){
  const map={'ə':'e','ı':'i','ö':'o','ü':'u','ğ':'g','ş':'s','ç':'c','Ə':'e','İ':'i','I':'i','Ö':'o','Ü':'u','Ğ':'g','Ş':'s','Ç':'c'};
  let t=(a.titleAz||a.titleRu||'xeber').split('').map(c=>map[c]||c).join('').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60).replace(/-$/,'');
  let s=a.link||a.titleRu||t,h=0;
  for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;
  return t+'-'+h.toString(36);
}
fs.mkdirSync('xeber',{recursive:true});
for(const f of fs.readdirSync('xeber'))fs.unlinkSync('xeber/'+f);
for(const a of list){
  const title=a.titleAz||a.titleRu||'WATT.AZ';
  let desc=clean(a.bodyAz||a.bodyRu||'').replace(/\[IMG:[^\]]+\]/g,'').replace(/\[VIDEO:[^\]]+\]/g,'').replace(/\[C:[^\]]+\]|\[\/C\]|\*\*/g,'').replace(/\s+/g,' ').trim();
  if(desc.startsWith(title))desc=desc.slice(title.length).trim();
  desc=desc.slice(0,160);
  let img=a.image||'https://watt.az/Logo.jpg';
  if(!img.startsWith('http'))img='https://watt.az/'+img.replace(/^\//,'');
  const url='https://watt.az/xeber/'+slug(a)+'.html';
  const back='https://watt.az/?xeber='+encodeURIComponent(a.link||a.titleRu);
  const html=`<!DOCTYPE html>
<html lang="az"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} — WATT.AZ</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(img)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:type" content="article">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(img)}">
<meta http-equiv="refresh" content="0;url=${esc(back)}">
</head><body>
<h1>${esc(title)}</h1>
<img src="${esc(img)}" style="max-width:100%">
<p>${esc(desc)}</p>
<a href="${esc(back)}">Xəbəri oxu</a>
<script>location.replace(${JSON.stringify(back)})<\/script>
</body></html>`;
  fs.writeFileSync('xeber/'+slug(a)+'.html',html);
}
console.log(list.length+' xeber sehifesi yaradildi');
