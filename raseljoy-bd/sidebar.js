// Muse-style sidebar navigation — sections only, nothing deleted.
(function(){
  var ITEMS=[
    {label:'TABS'},
    {id:'home',ico:'⌂',title:'Home',sub:'হোম স্ক্রিন'},
    {id:'members',ico:'♟',title:'Members',sub:'সদস্য ফোল্ডার'},
    {id:'gallery',ico:'▧',title:'Gallery',sub:'ছবি ও ভিডিও গ্যালারি'},
    {id:'posts',ico:'▶',title:'Posts',sub:'পোস্ট'},
    {id:'chat',ico:'💬',title:'Chat Room',sub:'সবার চ্যাট'},
    {label:'MORE'},
    {id:'gifters',ico:'🏆',title:'Gifters',sub:'গিফটার তালিকা ও র‍্যাংকিং'},
    {id:'pk',ico:'🔥',title:'PK Match',sub:'১৩ জানুয়ারি বিগ ম্যাচ'},
    {id:'features',ico:'✨',title:'New Page',sub:'সব ফিচার'},
    {id:'settings',ico:'⚙️',title:'Settings',sub:'অ্যাপ সেটিংস'},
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

    function open(v){
      side.classList.toggle('open',v);overlay.classList.toggle('open',v);
      document.body.classList.toggle('sidebar-lock',v);
    }
    btn.addEventListener('click',function(){open(true);});
    overlay.addEventListener('click',function(){open(false);});
    side.querySelector('#sidebarClose').addEventListener('click',function(){open(false);});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')open(false);});

    function tab(name){var b=document.querySelector('[data-tab="'+name+'"]');if(b)b.click();}
    function scrollToEl(sel){var el=document.querySelector(sel);if(el)setTimeout(function(){el.scrollIntoView({behavior:'smooth',block:'start'});},80);}
    function openNewPage(){var b=document.getElementById('openNewPageBtn');if(b)b.click();}
    function goHome(){var b=document.getElementById('backHomeBtn');var p=document.getElementById('newPage');if(b&&p&&!p.classList.contains('hidden'))b.click();tab('home');}

    side.querySelectorAll('[data-side]').forEach(function(item){
      item.addEventListener('click',function(){
        side.querySelectorAll('[data-side]').forEach(function(x){x.classList.remove('active');});
        item.classList.add('active');open(false);
        var id=item.getAttribute('data-side');
        if(id==='home'){goHome();window.scrollTo({top:0,behavior:'smooth'});}
        else if(id==='members'||id==='gallery'||id==='posts'||id==='more'){goHome();setTimeout(function(){tab(id);},60);}
        else if(id==='chat'){openNewPage();scrollToEl('#chatRoom');}
        else if(id==='features'){openNewPage();window.scrollTo({top:0,behavior:'smooth'});}
        else if(id==='gifters'){goHome();scrollToEl('.top-gifters');}
        else if(id==='pk'){goHome();scrollToEl('.pk-match');}
        else if(id==='settings'){openNewPage();setTimeout(function(){var s=document.getElementById('openAppSettings');if(s)s.click();scrollToEl('#megaFeatures');},120);}
      });
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();
