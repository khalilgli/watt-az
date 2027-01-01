(function(){
let lang=new URLSearchParams(location.search).get('lang')||localStorage.getItem('lang')||'az';
if(lang!='ru')lang='az';
let x=(a,b)=>lang=='az'?a:b;
let ic='width:27px;height:27px;display:block;margin:0 auto 2px';
let a='flex:1;text-align:center;color:#333;text-decoration:none;font-size:12px;font-weight:800;line-height:1.3;white-space:nowrap';
document.body.style.paddingBottom='100px';
document.body.insertAdjacentHTML('beforeend',`
<nav style="position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:1px solid #e5e5e5;box-shadow:0 -4px 16px rgba(0,0,0,.10);display:flex;align-items:flex-end;z-index:9999;padding:8px 4px 10px;font-family:Arial">
<a href="/?lang=${lang}" style="${a}"><svg style="${ic}" viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/></svg>${x('Ana səhifə','Главная')}</a>
<a href="/?menu=1&lang=${lang}" style="${a}"><svg style="${ic}" viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="2"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>${x('Bölmələr','Разделы')}</a>
<button onclick="window.scrollTo({top:0,behavior:'smooth'})" style="flex:0 0 58px;width:58px;height:58px;margin-top:-26px;border:4px solid #fff;border-radius:50%;background:linear-gradient(180deg,#2fe66a,#00a86b);cursor:pointer;box-shadow:0 5px 16px rgba(0,168,107,.45)"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>
<a href="/?send=1&lang=${lang}" style="${a}"><svg style="${ic}" viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3l4 4L8 20l-5 1 1-5L17 3z"/><path d="M14.5 5.5l4 4"/></svg>${x('Xəbər göndər','Новость+')}</a>
<a href="/ai.html?lang=${lang}" style="${a}"><svg style="${ic}" viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="2" stroke-linecap="round"><path d="M12 3v3"/><circle cx="12" cy="3" r="1" fill="#333"/><rect x="4" y="7" width="16" height="12" rx="3"/><circle cx="9" cy="13" r="1" fill="#333"/><circle cx="15" cy="13" r="1" fill="#333"/><path d="M9.5 16.5h5"/></svg>${x('AI məsləhətçi','AI советник')}</a>
</nav>`);
window.navLang=()=>location.reload();
})();
