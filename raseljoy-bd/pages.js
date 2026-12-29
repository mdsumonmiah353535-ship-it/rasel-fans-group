// Home / New Page reorganization — moves secondary sections into a new page.
// Nothing is deleted; sections are relocated in the DOM only.
(function(){
  var MOVE = ['.community','.feedback-card','.quick-tools','.video-channel-card','.video-gallery','#megaFeatures','#chatRoom','#notifyCard'];
  function build(){
    var main = document.querySelector('main.app');
    if(!main || document.getElementById('newPage')) return;
    var page = document.createElement('section');
    page.id = 'newPage'; page.className = 'new-page hidden';
    page.setAttribute('aria-label','নতুন পেজ');
    page.innerHTML = '<div class="new-page-head"><h2>✨ নতুন পেজ</h2><button id="backHomeBtn" type="button">⬅ হোমে ফিরুন</button></div><p class="new-page-sub">ভিডিও, চ্যাট, সেটিংস ও সব ফিচার এখানে ❤️</p><div id="newPageBody"></div>';
    var nav = main.querySelector('.bottom-nav');
    if(nav) main.insertBefore(page, nav); else main.appendChild(page);

    var btn = document.createElement('button');
    btn.id = 'openNewPageBtn'; btn.type = 'button'; btn.className = 'new-page-btn';
    btn.innerHTML = '<span>✨</span><span><b>নতুন পেজ</b><small>ভিডিও গ্যালারি, চ্যাট রুম, সেটিংস ও সব ফিচার</small></span><span class="arrow">›</span>';
    var anchor = main.querySelector('.top-gifters');
    if(anchor && anchor.nextSibling) main.insertBefore(btn, anchor.nextSibling);
    else if(nav) main.insertBefore(btn, nav); else main.appendChild(btn);

    function show(open){
      page.classList.toggle('hidden', !open);
      main.querySelectorAll(':scope > *:not(.bottom-nav):not(#newPage):not(header)').forEach(function(el){
        if(el.id === 'contentPanel' || el.id === 'adminPanel') return; // keep own hidden logic
        el.classList.toggle('page-hidden', open);
      });
      var homeBtn = main.querySelector('[data-tab="home"]');
      if(homeBtn) homeBtn.classList.toggle('active', !open);
      window.scrollTo({top:0, behavior:'smooth'});
    }
    btn.addEventListener('click', function(){ show(true); });
    page.querySelector('#backHomeBtn').addEventListener('click', function(){ show(false); });
    var homeBtn = main.querySelector('[data-tab="home"]');
    if(homeBtn) homeBtn.addEventListener('click', function(){ show(false); });

    var body = page.querySelector('#newPageBody');
    function moveAll(){
      MOVE.forEach(function(sel){
        document.querySelectorAll(sel).forEach(function(el){
          if(!body.contains(el)) body.appendChild(el);
        });
      });
    }
    moveAll();
    new MutationObserver(moveAll).observe(main, {childList:true});
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
