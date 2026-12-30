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
    {id:'membercard',ico:'🪪',title:'সদস্য কার্ড',sub:'নিজের নামে সোনালি কার্ড',page:'new',sel:'.mt-membercard'},
    {id:'videodownload',ico:'⬇️',title:'ভিডিও ডাউনলোড',sub:'Gallery ভিডিও ফোনে সেভ',page:'new',sel:'.mt-videodl'},
    {id:'namesticker',ico:'🏷️',title:'নিজের নামে স্টিকার',sub:'ছবি ও নামে স্টিকার',page:'new',sel:'.mt-sticker'},
    {id:'captionmaker',ico:'✍️',title:'ভিডিও ক্যাপশন তৈরি',sub:'ক্যাপশন বানিয়ে কপি',page:'new',sel:'.cb-caption'},
    {id:'hashtagmaker',ico:'#️⃣',title:'হ্যাশট্যাগ তৈরি',sub:'ভিউ বাড়ানোর হ্যাশট্যাগ',page:'new',sel:'.cb-hashtag'},
    {id:'bgchange',ico:'🌄',title:'ছবির ব্যাকগ্রাউন্ড বদল',sub:'নতুন ব্যাকগ্রাউন্ড বসান',page:'new',sel:'.cb-background'},
    {id:'profileframe',ico:'🖼️',title:'প্রোফাইল ছবি সাজানো',sub:'সোনালি ফ্রেমে DP',page:'new',sel:'.cb-profileframe'},
    {id:'welcomecard',ico:'🎉',title:'নতুন সদস্যকে স্বাগত',sub:'স্বাগত কার্ড বানান',page:'new',sel:'.cb-welcome'},
    {id:'thankscard',ico:'🙏',title:'ধন্যবাদ কার্ড',sub:'সাপোর্টারকে ধন্যবাদ',page:'new',sel:'.cb-thanks'},
    {id:'editorvote',ico:'🏆',title:'সেরা এডিটর ভোট',sub:'৫ স্টারে ভোট দিন',page:'new',sel:'.cb-editorvote'},
    {id:'groupphotos',ico:'📸',title:'গ্রুপের ছবি গ্যালারি',sub:'সবার ছবি এক জায়গায়',page:'new',sel:'.cb-groupphotos'},
    {id:'groupsongs',ico:'🎵',title:'গ্রুপের গান',sub:'Super Admin ও Admin আপলোড',page:'new',sel:'.cb-groupsongs'},
    {id:'groupcalendar',ico:'📅',title:'গ্রুপের ক্যালেন্ডার',sub:'PK ম্যাচ ও নিজের তারিখ',page:'new',sel:'.cb-calendar'},
    {id:'dpvote',ico:'⭐',title:'সেরা DP / পোস্টার ভোট',sub:'৫ স্টারে ভোট দিন',page:'new',sel:'.cb-dpvote'},
    {id:'videolike',ico:'🎬',title:'ভিডিও লাইক ও কমেন্ট',sub:'সাম্প্রতিক ভিডিও',page:'new',sel:'.np-videos'},
    {id:'profile',ico:'👤',title:'আমার প্রোফাইল',sub:'নাম, জিমেইল ও কুইজ র‍্যাংকিং',page:'new',sel:'#profileCard,.profile-card'},
    {id:'notifications',ico:'🔔',title:'নোটিফিকেশন',sub:'নতুন সদস্য/গিফটার/পোস্ট',page:'new',sel:'#notifyCard'},
    {id:'videogallery',ico:'🎬',title:'ভিডিও গ্যালারি',sub:'Facebook · YouTube · TikTok কার্ড',page:'new',sel:'.video-gallery'},
    {id:'slideshow',ico:'🖼️',title:'স্লাইডশো',sub:'ছবি নিজে নিজে বদলাবে',page:'home',sel:'.royal-slideshow,#bannerArea'},
    {id:'theme',ico:'🎨',title:'থিম বদল',sub:'সোনালি/নীল/সবুজ/লাইট',page:'home',sel:'.royal-theme-row,.theme-row'},
    {label:'EDITOR · এডিট করুন'},
    {id:'freeeditor',ico:'🎬',title:'ফটো ও ভিডিও এডিট করুন ফ্রীতে',sub:'ডুয়েট টেমপ্লেট ও DP বানান',page:'new',sel:'.fe-editor'},
    {label:'MODERN · আধুনিক ফিচার'},
    {id:'mf3d',ico:'🌀',title:'3D লোগো',sub:'ঘূর্ণি সোনালি লোগো',page:'new',sel:'.mf-3dlogo'},
    {id:'mfpart',ico:'✨',title:'সোনালি কণা বৃষ্টি',sub:'ঝলমলে স্ক্রিন',page:'new',sel:'.mf-particles'},
    {id:'mfvoice',ico:'🔊',title:'ভয়েস স্বাগতম',sub:'বাংলায় স্বাগতম',page:'new',sel:'.mf-voice'},
    {id:'mfgift',ico:'🦁',title:'গিফট অ্যানিমেশন',sub:'Lion · Rose · Crown',page:'new',sel:'.mf-giftanim'},
    {id:'mfquote',ico:'🌅',title:'আজকের বার্তা',sub:'দৈনিক অনুপ্রেরণা',page:'new',sel:'.mf-quote'},
    {id:'mfclock',ico:'🌍',title:'বিশ্ব ঘড়ি',sub:'BD · Oman · Dubai · Saudi',page:'new',sel:'.mf-worldclock'},
    {id:'mftasbih',ico:'📿',title:'ডিজিটাল তসবিহ',sub:'গণনা সেভ থাকবে',page:'new',sel:'.mf-tasbih'},
    {id:'mfnotes',ico:'📝',title:'আমার নোট',sub:'নিজের নোট',page:'new',sel:'.mf-notes'},
    {id:'mftodo',ico:'✅',title:'কাজের তালিকা',sub:'আজকের কাজ',page:'new',sel:'.mf-todo'},
    {id:'mfframe',ico:'🖼️',title:'ছবির সোনালি ফ্রেম',sub:'ছবিতে ফ্রেম বসান',page:'new',sel:'.mf-frame'},
    {id:'mfwheel',ico:'🎡',title:'নাম ঘূর্ণি চাকা',sub:'বিজয়ী বাছুন',page:'new',sel:'.mf-wheel'},
    {id:'mfgames',ico:'🎮',title:'মিনি গেম',sub:'কয়েন · ছক্কা · স্মৃতি',page:'new',sel:'.mf-games'},
    {id:'mfcalc',ico:'🧮',title:'স্মার্ট ক্যালকুলেটর',sub:'বয়স · BMI · রূপান্তর',page:'new',sel:'.mf-calc'},
    {id:'mftimer',ico:'⏱️',title:'টাইমার ও স্টপওয়াচ',sub:'সময় মাপুন',page:'new',sel:'.mf-timer'},
    {id:'mfbreath',ico:'🧘',title:'শ্বাস ব্যায়াম',sub:'মন শান্ত করুন',page:'new',sel:'.mf-breath'},
    {id:'mfdevice',ico:'📱',title:'ফোনের অবস্থা',sub:'ব্যাটারি · ইন্টারনেট',page:'new',sel:'.mf-device'},
    {id:'mfflash',ico:'🔦',title:'স্ক্রিন আলো',sub:'অন্ধকারে আলো',page:'new',sel:'.mf-flash'},
    {id:'mfshare',ico:'📤',title:'অ্যাপ শেয়ার',sub:'বন্ধুদের পাঠান',page:'new',sel:'.mf-shareapp'},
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
