// Muse-style sidebar — every feature has its own named option/folder.
// Rule (owner, 2026-12-29): updates keep existing options; each NEW feature
// gets its own separate named option here. Nothing is removed.
(function(){
  var ITEMS=[
    {label:'TABS'},
    {id:'home',ico:'⌂',title:'Home',sub:'হোম স্ক্রিন'},
    {id:'members',ico:'♟',title:'Members',sub:'সদস্য ফোল্ডার'},
    {id:'gallery',ico:'▧',title:'Gallery',sub:'ছবি ও ভিডিও গ্যালারি'},
    {id:'posts',ico:'▶',title:'Posts',sub:'পোস্ট'},
    {id:'chat',ico:'💬',title:'Chat Room',sub:'সবার চ্যাট',page:'new',sel:'#chatRoom'},
    {label:'MORE'},
    {id:'gifters',ico:'🏆',title:'Gifters',sub:'গিফটার তালিকা ও র‍্যাংকিং',page:'home',sel:'.top-gifters'},
    {id:'pk',ico:'🔥',title:'PK Match',sub:'১৩ জানুয়ারি বিগ ম্যাচ',page:'home',sel:'.pk-match'},
    {id:'features',ico:'✨',title:'New Page',sub:'সব ফিচার একসাথে',page:'new',sel:'#newPagePlus'},
    {label:'FEATURES · প্রত্যেক ফিচার আলাদা'},
    {id:'pkscore',ico:'🔥',title:'PK লাইভ স্কোর',sub:'Raseljoy VS Ravi স্কোর',page:'new',sel:'.np-pk'},
    {id:'best',ico:'🌟',title:'সপ্তাহের সেরা সদস্য',sub:'টপ গিফটার #১-এর ছবি',page:'new',sel:'.np-best'},
    {id:'luckydraw',ico:'🎡',title:'দৈনিক লাকি ড্র',sub:'প্রতিদিন পয়েন্ট জিতুন',page:'new',sel:'.np-draw'},
    {id:'birthday',ico:'🎂',title:'জন্মদিনের শুভেচ্ছা',sub:'জন্মদিন সেভ ও শুভেচ্ছা',page:'new',sel:'.np-birthday'},
    {id:'dailyquiz',ico:'🏆',title:'দৈনিক কুইজ চ্যাম্পিয়ন',sub:'প্রতিদিন নতুন প্রশ্ন',page:'new',sel:'.np-quiz'},
    {id:'giftcalc',ico:'🎁',title:'গিফট ক্যালকুলেটর',sub:'কয়েন থেকে ডলার হিসাব',page:'new',sel:'.np-giftcalc'},
    {id:'membersearch',ico:'🔍',title:'সদস্য খুঁজুন',sub:'নাম দিয়ে সদস্য/গিফটার',page:'new',sel:'.np-membersearch'},
    {id:'favorites',ico:'⭐',title:'ফেভারিট ভিডিও',sub:'আমার সেভ করা ভিডিও',page:'new',sel:'.np-favs'},
    {id:'sharecard',ico:'🖼️',title:'শেয়ার কার্ড',sub:'নিজের নামে সোনালি কার্ড',page:'new',sel:'.np-sharecard'},
    {id:'videolike',ico:'🎬',title:'ভিডিও লাইক ও কমেন্ট',sub:'সাম্প্রতিক ভিডিও',page:'new',sel:'.np-videos'},
    {id:'profile',ico:'👤',title:'আমার প্রোফাইল',sub:'নাম, জিমেইল ও কুইজ র‍্যাংকিং',page:'new',sel:'#profileCard,.profile-card'},
    {id:'notifications',ico:'🔔',title:'নোটিফিকেশন',sub:'নতুন সদস্য/গিফটার/পোস্ট',page:'new',sel:'#notifyCard'},
    {id:'videogallery',ico:'🎬',title:'ভিডিও গ্যালারি',sub:'Facebook · YouTube · TikTok কার্ড',page:'new',sel:'.video-gallery'},
    {id:'slideshow',ico:'🖼️',title:'স্লাইডশো',sub:'ছবি নিজে নিজে বদলাবে',page:'home',sel:'.royal-slideshow,#bannerArea'},
    {id:'theme',ico:'🎨',title:'থিম বদল',sub:'সোনালি/নীল/সবুজ/লাইট',page:'home',sel:'.royal-theme-row,.theme-row'},
    {id:'settings',ico:'⚙️',title:'Settings',sub:'অ্যাপ সেটিংস',page:'new',sel:'#megaFeatures'},
    {id:'more',ico:'▦',title:'More',sub:'আরো অপশন'}
  ];
  function build(){
    if(document.getElementById('appSidebar'))return;
    var brand=document.querySelector('header.top .brand');
    if(!brand)return;
    var btn=document.createElement('button');
    btn.id='menuBtn';btn.className='menu-btn';btn.type='button';
    btn.setAttribute('aria-label','মেনু খুলুন');btn.textContent='☰';
    brand.insertBefore(btn,brand.firstChild);
    var overlay=document.createElement('div');
    overlay.id='sidebarOverlay';overlay.className='sidebar-overlay';
    var side=document.createElement('aside');
    side.id='appSidebar';side.className='app-sidebar';side.setAttribute('aria-label','অ্যাপ মেনু');
    var html='<div class="sidebar-brand"><img src="group-logo.jpg" alt=""><div><b>♛ Raseljoy BD</b><small>Rasel Fan\'s Group ❤️</small></div><button class="sidebar-close" id="sidebarClose" aria-label="মেনু বন্ধ করুন">✕</button></div>';
    ITEMS.forEach(function(it){
      if(it.label){html+='<div class="sidebar-label">'+it.label+'</div>';return;}
      html+='<button class="sidebar-item'+(it.id==='home'?' active':'')+'" data-side="'+it.id+'" type="button"><span class="sb-ico">'+it.ico+'</span><span>'+it.title+'<small>'+it.sub+'</small></span></button>';
    });
    html+='<div class="sidebar-foot">সবার ভালোবাসা ও সাপোর্ট চাই 🥰</div>';
    side.innerHTML=html;
    document.body.appendChild(overlay);document.body.appendChild(side);
    function open(v){side.classList.toggle('open',v);overlay.classList.toggle('open',v);document.body.classList.toggle('sidebar-lock',v);}
    btn.addEventListener('click',function(){open(true);});
    overlay.addEventListener('click',function(){open(false);});
    side.querySelector('#sidebarClose').addEventListener('click',function(){open(false);});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')open(false);});
    function tab(name){var b=document.querySelector('[data-tab="'+name+'"]');if(b)b.click();}
    function flash(el){el.classList.add('sb-flash');setTimeout(function(){el.classList.remove('sb-flash');},1800);}
    function scrollToEl(sel,tries){
      var el=document.querySelector(sel);
      if(el){el.scrollIntoView({behavior:'smooth',block:'start'});flash(el);return;}
      if((tries||0)<8)setTimeout(function(){scrollToEl(sel,(tries||0)+1);},250);
    }
    function openNewPage(){var p=document.getElementById('newPage');if(p&&p.classList.contains('hidden')){var b=document.getElementById('openNewPageBtn');if(b)b.click();}}
    function goHome(){var b=document.getElementById('backHomeBtn');var p=document.getElementById('newPage');if(b&&p&&!p.classList.contains('hidden'))b.click();tab('home');}
    var byId={};ITEMS.forEach(function(it){if(it.id)byId[it.id]=it;});
    side.querySelectorAll('[data-side]').forEach(function(item){
      item.addEventListener('click',function(){
        side.querySelectorAll('[data-side]').forEach(function(x){x.classList.remove('active');});
        item.classList.add('active');open(false);
        var id=item.getAttribute('data-side');var it=byId[id]||{};
        if(id==='home'){goHome();window.scrollTo({top:0,behavior:'smooth'});return;}
        if(id==='members'||id==='gallery'||id==='posts'||id==='more'){goHome();setTimeout(function(){tab(id);},60);return;}
        if(it.page==='new'){openNewPage();setTimeout(function(){scrollToEl(it.sel);},150);return;}
        if(it.page==='home'){goHome();setTimeout(function(){scrollToEl(it.sel);},120);return;}
      });
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();
