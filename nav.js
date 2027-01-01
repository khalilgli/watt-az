(function(){
let lang=new URLSearchParams(location.search).get('lang')||localStorage.getItem('lang')||'az';
let x=(a,b)=>lang=='az'?a:b;
let ic='width:24px;height:24px;display:block;margin:0 auto 3px';
document.body.style.paddingBottom='100px';
document.body.insertAdjacentHTML('beforeend',`
<nav style="position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:1px solid #eee;box-shadow:0 -4px 16px rgba(0,0,0,.08);display:flex;align-items:flex-end;z-index:9999;padding:8px 2px 10px;font-family:Arial">
<a href="/?lang=${lang}" style="flex:1;text-align:center;color:#333;text-decoration:none;font-size:12px;font-weight:700;white-space:nowrap"><svg style="${ic}" viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/></svg>${x('Ana səhifə','Главная')}</a>
<a href="/?lang=${lang}#bolmeler" style="flex:1;text-align:center;color:#333;text-decoration:none;font-size:12px;font-weight:700;white-space:nowrap"><svg style="${ic}" viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>${x('Bölmələr','Разделы')}</a>
<button onclick="window.scrollTo({top:0,behavior:'smooth'})" style="flex:0 0 58px;width:58px;height:58px;margin-top:-26px;border:4px solid #fff;border-radius:50%;background:linear-gradient(180deg,#2fe66a,#00a86b);cursor:pointer;box-shadow:0 5px 16px rgba(0,168,107,.45)"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>
<a href="https://wa.me/994709022404?text=Salam%20WATT.AZ!%20X%C9%99b%C9%99r%20g%C3%B6nd%C9%99rm%C9%99k%20ist%C9%99yir%C9%99m%3A%0A%0ABa%C5%9Fl%C4%B1q%3A%20%0AM%C9%99tn%3A%20" style="flex:1;text-align:center;color:#333;text-decoration:none;font-size:12px;letter-spacing:-.5px;font-weight:700;white-space:nowrap"><svg style="${ic}" viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>${x('Xəbər göndər','Новость+')}</a>
<a href="/ai.html?lang=${lang}" style="flex:1;text-align:center;color:#333;text-decoration:none;font-size:12px;font-weight:700;white-space:nowrap"><svg style="${ic}" viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M8 4h8"/><circle cx="9" cy="14" r=".5" fill="#333"/><circle cx="15" cy="14" r=".5" fill="#333"/></svg>${x('AI məsləhətçi','AI советник')}</a>
</nav>`);
window.navLang=()=>location.reload();
})();
