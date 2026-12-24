let X=[];
const Təmiz=t=>{let d=document.createElement('div');d.innerHTML=t||'';return d.textContent.trim()};
async function Tərcümə(t){
 if(!t)return'';
 try{
  let r=await fetch('https://api.mymemory.translated.net/get?q='+encodeURIComponent(t.slice(0,450))+'&langpair=ru|az');
  let j=await r.json();
  return j.responseData.translatedText||t;
 }catch(e){return t}
}
async function Yüklə(){
 let f=['https://www.interfax.ru/rss.asp','https://ria.ru/export/rss2/index.xml'];
 let a=[];
 for(let u of f){
  try{
   let r=await fetch('https://api.allorigins.win/raw?url='+encodeURIComponent(u));
   let x=new DOMParser().parseFromString(await r.text(),'text/xml');
   x.querySelectorAll('item').forEach(i=>{
    let ş=i.querySelector('enclosure')?.getAttribute('url')||'';
    a.push({
     başRu:Təmiz(i.querySelector('title')?.textContent),
     mətnRu:Təmiz(i.querySelector('description')?.textContent),
     şəkil:ş,
     vaxt:new Date(i.querySelector('pubDate')?.textContent||Date.now())
    });
   });
  }catch(e){}
 }
 a=a.filter(v=>v.başRu).sort((p,q)=>q.vaxt-p.vaxt).slice(0,15);
 for(let v of a){
  v.başAz=await Tərcümə(v.başRu);
  v.mətnAz=await Tərcümə(v.mətnRu);
 }
 X=a;Çək();
}
const Qaç=t=>(t||'').replace(/</g,'&lt;');
function Çək(){
 if(!X.length)return;
 document.getElementById('list').innerHTML=X.map((v,i)=>`
 <article onclick="Aç(${i})" style="cursor:pointer">
  ${v.şəkil?`<img src="${v.şəkil}" style="width:100%;border-radius:12px">`:''}
  <div class="time">${v.vaxt.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</div>
  <h2>${Qaç(lang=='az'?v.başAz:v.başRu)}</h2>
 </article>`).join('');
}
let KöhnəRender=render;
render=function(){KöhnəRender();Çək();};
window.Aç=function(i){
 let v=X[i];
 let d=document.createElement('div');
 d.id='oxu';
 d.style='position:fixed;inset:0;background:#fff;overflow:auto;padding:20px;z-index:99';
 d.innerHTML=`
  <button onclick="document.getElementById('oxu').remove()" style="font-size:17px;padding:8px 14px">${lang=='az'?'← Geri':'← Назад'}</button>
  ${v.şəkil?`<img src="${v.şəkil}" style="width:100%;border-radius:12px;margin:16px 0">`:''}
  <h1 style="line-height:1.3">${Qaç(lang=='az'?v.başAz:v.başRu)}</h1>
  <p style="font-size:18px;line-height:1.7">${Qaç(lang=='az'?v.mətnAz:v.mətnRu)}</p>`;
 document.body.appendChild(d);
};
Yüklə();
