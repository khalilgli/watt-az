(function(){
let lang=localStorage.getItem('lang')||'az';
let T=lang=='ru'
?{home:'Главная',menu:'Разделы',send:'Отправить новость',ai:'AI советник'}
:{home:'Ana səhifə',menu:'Bölmələr',send:'Xəbər göndər',ai:'AI məsləhətçi'};
let ic=(p)=>'<svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:0 auto 2px">'+p+'</svg>';
let home=ic('<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>');
let grid=ic('<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>');
let pen=ic('<path d="M17 3l4 4L8 20l-5 1 1-5L17 3z"/><path d="M14.5 5.5l4 4"/>');
let bot=ic('<path d="M12 3v3"/><circle cx="12" cy="3" r="1" fill="#333"/><rect x="4" y="7" width="16" height="12" rx="3"/><circle cx="9" cy="13" r="1" fill="#333"/><circle cx="15" cy="13" r="1" fill="#333"/><path d="M9.5 16.5h5"/>');
let a='flex:1;text-align:center;color:#333;text-decoration:none;font-size:12px;font-weight:800;line-height:1.3;font-family:Arial';
let nav=document.createElement('nav');
nav.style.cssText='position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:1px solid #e5e5e5;box-shadow:0 -4px 16px rgba(0,0,0,.10);display:flex;align-items:flex-end;z-index:9999;padding:8px 4px 10px';
nav.innerHTML=
'<a href="/" style="'+a+'">'+home+T.home+'</a>'+
'<a href="#" id="wNavMenu" style="'+a+'">'+grid+T.menu+'</a>'+
'<button id="wNavTop" style="flex:0 0 58px;width:58px;height:58px;margin-top:-26px;border:4px solid #fff;border-radius:50%;background:linear-gradient(180deg,#2fe66a,#00a86b);cursor:pointer;box-shadow:0 5px 16px rgba(0,168,107,.45)"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>'+
'<a href="#" id="wNavSend" style="'+a+';flex:1.25;font-size:11px;white-space:nowrap">'+pen+T.send+'</a>'+
'<a href="/ai.html" style="'+a+'">'+bot+T.ai+'</a>';
document.body.appendChild(nav);
document.body.style.paddingBottom='76px';
document.getElementById('wNavTop').onclick=()=>window.scrollTo({top:0,behavior:'smooth'});
document.getElementById('wNavMenu').onclick=e=>{
e.preventDefault();
if(typeof menu=='function'){window.scrollTo({top:0,behavior:'smooth'});setTimeout(menu,400);}
else location.href='/?menu=1';
};
document.getElementById('wNavSend').onclick=e=>{
e.preventDefault();
if(typeof sendNews=='function')sendNews();
else location.href='/?send=1';
};
})();
