// Pro features (additive only — deletes nothing)
(function(){
  // 1) Golden splash screen
  var splash=document.getElementById('splashScreen');
  if(splash){setTimeout(function(){splash.classList.add('hide');setTimeout(function(){splash.remove();},700);},1600);}

  // 2) Live notification banner (dismiss for session)
  var banner=document.getElementById('liveBanner');
  if(banner){
    if(sessionStorage.getItem('liveBannerClosed'))banner.remove();
    var close=banner.querySelector('.live-close');
    if(close)close.onclick=function(){sessionStorage.setItem('liveBannerClosed','1');banner.remove();};
  }

  // 3) PK reminder button (calendar .ics download) + 4) Share button
  var remind=document.getElementById('pkReminderBtn');
  if(remind)remind.onclick=function(){
    var ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Raseljoy BD//PK//BN','BEGIN:VEVENT',
      'UID:pk-jan13-2027@raseljoy-bd','DTSTAMP:20261229T160000Z',
      'DTSTART:20270113T180000Z','DTEND:20270113T200000Z',
      'SUMMARY:🔥 বিগ PK ম্যাচ — Raseljoy বনাম Rovi Chand Takuri (10 Lion)',
      'DESCRIPTION:বাংলাদেশ ১৪ জানুয়ারি রাত ১২টা · ওমান ১৩ জানুয়ারি রাত ১০টা · দুবাই ১৩ জানুয়ারি রাত ১০টা · সৌদি ১৩ জানুয়ারি রাত ৯টা। লাইভ: https://www.tiktok.com/@raseljoy_3',
      'BEGIN:VALARM','TRIGGER:-PT30M','ACTION:DISPLAY','DESCRIPTION:PK ম্যাচ ৩০ মিনিট পর!','END:VALARM',
      'END:VEVENT','END:VCALENDAR'].join('\r\n');
    var a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));
    a.download='raseljoy-pk-match.ics';document.body.appendChild(a);a.click();a.remove();
    remind.textContent='✅ রিমাইন্ডার সেভ হয়েছে';
  };
  var share=document.getElementById('shareAppBtn');
  if(share)share.onclick=function(){
    var data={title:'Raseljoy BD',text:'♛ Raseljoy BD — বাংলাদেশ ১৪ জানুয়ারি রাত ১২টা · ওমান/দুবাই ১৩ জানুয়ারি রাত ১০টা · সৌদি রাত ৯টা বিগ PK ম্যাচ! Raseljoy বনাম Rovi Chand Takuri 🔥 সবাই আসুন ❤️',url:location.href};
    if(navigator.share)navigator.share(data).catch(function(){});
    else if(navigator.clipboard)navigator.clipboard.writeText(data.text+' '+data.url).then(function(){share.textContent='✅ লিংক কপি হয়েছে';});
  };

  // 5) Member level badges (based on existing role text; adds badge only)
  function badgeFor(text){
    if(/লিডার|সভাপতি/.test(text))return['👑 লিডার','lv-leader'];
    if(/এডিটর/.test(text))return['✂️ এডিটর','lv-editor'];
    if(/সহকারী/.test(text))return['⭐ সহকারী',''];
    return['❤️ সদস্য',''];
  }
  function addBadges(root){
    (root||document).querySelectorAll('.fan-member:not([data-badge])').forEach(function(card){
      card.setAttribute('data-badge','1');
      var info=card.querySelector('.fan-info');if(!info)return;
      var b=badgeFor(info.textContent||'');
      var s=document.createElement('span');s.className='level-badge '+b[1];s.textContent=b[0];
      info.appendChild(document.createElement('br'));info.appendChild(s);
    });
  }
  addBadges(document);
  new MutationObserver(function(){addBadges(document);}).observe(document.body,{childList:true,subtree:true});

  // 6) Top gifter ranking (reads existing gifters collection, top 3 podium)
  var box=document.getElementById('topGiftersList');
  if(box){
    fetch('https://firestore.googleapis.com/v1/projects/raseljoy-bd-47180/databases/(default)/documents/gifters?pageSize=50')
      .then(function(r){return r.json();})
      .then(function(j){
        var docs=(j.documents||[]).map(function(d){var f=d.fields||{};
          return{name:(f.name||{}).stringValue||'গিফটার',photo:(f.photoUrl||{}).stringValue||'group-logo.jpg',
                 tiktok:(f.tiktokUrl||{}).stringValue||'#',level:Number((f.level||{}).integerValue||0),
                 rank:Number((f.rank||{}).integerValue||0)};});
        // Admin-set rank wins (#1 = biggest/top); unranked keep legacy order after ranked.
        // With no ranks at all, legacy order reversed so biggest is #1 (level, if set, wins).
        var legacy=docs.slice().reverse();
        if(docs.some(function(g){return g.rank>0;}))
          docs.sort(function(a,b){return ((a.rank>0?a.rank:1e9)-(b.rank>0?b.rank:1e9))||(legacy.indexOf(a)-legacy.indexOf(b));});
        else if(docs.some(function(g){return g.level>0;}))docs.sort(function(a,b){return b.level-a.level;});
        else docs.reverse();
        if(!docs.length){box.innerHTML='<p>গিফটার তালিকা শীঘ্রই আসছে ❤️</p>';return;}
        var medals=['🥇','🥈','🥉'];
        box.innerHTML='<div class="podium">'+docs.slice(0,3).map(function(g,i){
          var safe=function(s){return String(s).replace(/[<>"']/g,'');};
          return '<a class="podium-card rank'+(i+1)+'" href="'+safe(g.tiktok)+'" target="_blank" rel="noopener noreferrer">'
            +'<span class="medal">'+medals[i]+'</span><img src="'+safe(g.photo)+'" alt="'+safe(g.name)+'" onerror="this.src=\'group-logo.jpg\'">'
            +'<b>'+safe(g.name)+'</b><small>টপ গিফটার #'+(i+1)+'</small></a>';}).join('')+'</div>';
      })
      .catch(function(){box.innerHTML='<p>গিফটার তালিকা লোড হয়নি, পরে আবার দেখুন।</p>';});
  }
})();
