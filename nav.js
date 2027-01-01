(function(){
let lang=new URLSearchParams(location.search).get('lang')||localStorage.getItem('lang')||'az';
let x=(a,b)=>lang=='az'?a:b;
let q='?lang='+lang;
document.body.style.paddingBottom='100px';
let ic=(p)=>`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#008a57" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:0 auto 2px">${p}</svg>`;
let home=ic('<path d="M3 11 12 3l9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>');
let menu=ic('<path d="M4 6h16M4 12h16M4 18h16"/>');
let send=ic('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>');
let ai=ic('<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M8 4h8"/><circle cx="9" cy="14" r=".5" fill="#008a57"/><circle cx="15" cy="14" r=".5" fill="#008a57"/>');
let s='flex:1;text-align:center;color:#555;text-decoration:none;font-size:12px;font-weight:800;line-height:1.3';
document.body.insertAdjacentHTML('beforeend',`
<nav style="position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:1px solid #e5e5e5;box-shadow:0 -4px 16px rgba(0,0,0,.10);display:flex;align-items:flex-end;z-index:9999;padding:8px 4px 10px;font-family:Arial">
<a href="/${q}" style="${s}">${home}${x('Ana səhifə','Главная')}</a>
<a href="/${q}" style="${s}">${menu}${x('Bölmələr','Разделы')}</a>
<button onclick="window.scrollTo({top:0,behavior:'smooth'})" style="flex:0 0 58px;width:58px;height:58px;margin-top:-26px;border:4px solid #fff;border-radius:50%;background:linear-gradient(180deg,#2fe66a,#00a86b);cursor:pointer;box-shadow:0 5px 16px rgba(0,168,107,.45)"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>
<a href="https://wa.me/994709022404?text=Salam%20WATT.AZ!%20X%C9%99b%C9%99r%20g%C3%B6nd%C9%99rm%C9%99k%20ist%C9%99yir%C9%99m%3A%0A%0ABa%C5%9Fl%C4%B1q%3A%20%0AM%C9%99tn%3A%20" style="${s}">${send}${x('Xəbər göndər','Прислать новость')}</a>
<a href="/ai.html${q}" style="${s}">${ai}${x('AI məsləhətçi','AI советник')}</a>
</nav>`);
window.navLang=()=>location.reload();
})();
