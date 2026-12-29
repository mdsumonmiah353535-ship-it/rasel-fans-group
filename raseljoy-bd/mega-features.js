
(function(){
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const store={get(k,d){try{return JSON.parse(localStorage.getItem('mega-'+k))??d}catch(e){return d}},set(k,v){localStorage.setItem('mega-'+k,JSON.stringify(v))}};
let set=Object.assign({theme:'dark',lang:'bn',notify:false,font:16,sound:true,particles:true},store.get('settings',{}));
let points=store.get('points',0), favs=store.get('favs',[]), vote=store.get('vote',''), rsvp=store.get('rsvp',''), comments=store.get('comments',[]), profile=store.get('profile',{name:'',photo:'',birthday:''});
const members=[['Hm Shamim','গ্রুপ লিডার'],['Jabed Hossain','সহকারী ও এডিটর'],['Sumon The Legend','গ্রুপ এডিটর'],['তালা চাবি','গ্রুপ সহকারী']];
const week=Math.floor(Date.now()/604800000), member=members[week%members.length];
const daysLeft=Math.max(0,Math.ceil((new Date('2027-01-12T22:00:00+04:00')-Date.now())/86400000));
let cal='';for(let d=1;d<=31;d++)cal+='<span class="'+(d===12||d===13?'pk':'')+'">'+d+'</span>';
const sec=document.createElement('section');sec.className='mega';sec.id='megaFeatures';
sec.innerHTML=`<h2>👑 প্রিমিয়াম ফিচার হাব</h2>
<div class="row"><input id="megaSearch" placeholder="🔍 খুঁজুন: ভিডিও, গ্রুপ, ফিচার..." style="flex:1"><button id="megaFavFilter">⭐ ফেভারিট (<span id="favCount">${favs.length}</span>)</button></div>
<div class="mega-grid">
<div class="mega-card"><b>⚙️ সেটিংস</b><label>থিম <select id="mTheme"><option value="dark">🌙 ডার্ক</option><option value="light">☀️ লাইট</option></select></label>
<label>ভাষা <select id="mLang"><option value="bn">বাংলা</option><option value="en">English</option></select></label>
<label>ফন্ট সাইজ <input id="mFont" type="range" min="14" max="20"></label>
<label><input type="checkbox" id="mNotify" style="width:auto"> নোটিফিকেশন</label>
<label><input type="checkbox" id="mSound" style="width:auto"> সাউন্ড ইফেক্ট</label>
<label><input type="checkbox" id="mParticles" style="width:auto"> গোল্ডেন পার্টিকল</label><p id="mLangNote"></p></div>
<div class="mega-card"><b>📊 লাইভ স্ট্যাটস</b><p>PK ম্যাচ বাকি: <b>${daysLeft} দিন</b></p><p>গ্রুপ ফোল্ডার: ৮টি</p><p>ভিডিও কার্ড: ${$$('.video-card').length}টি</p><p>আমার পয়েন্ট: <b id="mPoints">${points}</b> ⭐</p><p>ব্যাজ: <span id="mBadges"></span></p></div>
<div class="mega-card"><b>📅 লাইভ ক্যালেন্ডার — জানুয়ারি ২০২৭</b><div class="cal">${cal}</div><p>🟡 ১২ জানুয়ারি ওমান রাত ১০টা / ১৩ জানুয়ারি বাংলাদেশ রাত ১২টা — বিগ PK ম্যাচ</p></div>
<div class="mega-card"><b>🌟 সপ্তাহের সেরা সদস্য</b><h3>${member[0]}</h3><p>${member[1]}</p><p>প্রতি সপ্তাহে অটোমেটিক বদলায় ❤️</p></div>
<div class="mega-card"><b>🖼️ ছবি স্লাইডশো</b><img class="slide" id="mSlide" src="banner.jpg" alt="Raseljoy slideshow"><div class="row"><button id="mPrev">◀</button><button id="mNext">▶</button></div></div>
<div class="mega-card"><b>🗳️ PK ভোটিং</b><p>কে জিতবে? (এই ডিভাইসে সেভ হয়)</p><button data-vote="Raseljoy">Raseljoy 👑</button><button data-vote="Rovi">Rovi Chand</button><p id="mVoteResult"></p></div>
<div class="mega-card"><b>✅ PK RSVP</b><p>ম্যাচে আসবেন তো?</p><button data-rsvp="আসব ইনশাআল্লাহ">আসব ইনশাআল্লাহ</button><button data-rsvp="চেষ্টা করব">চেষ্টা করব</button><p id="mRsvp"></p></div>
<div class="mega-card"><b>🎁 গিফট ক্যালকুলেটর</b><label>গিফটের কয়েন <input id="mCoins" type="number" value="1000"></label><label>কয়টা <input id="mQty" type="number" value="1"></label><button id="mCalc">হিসাব করুন</button><p id="mCalcResult"></p><small>আনুমানিক হিসাব; আসল দাম দেশ/রিচার্জ অনুযায়ী বদলায়।</small></div>
<div class="mega-card"><b>🧠 কুইজ</b><p>বিগ PK ম্যাচে শাস্তি কী?</p><button data-quiz="0">৫ Lion</button><button data-quiz="1">10 Lion</button><button data-quiz="2">১০০ Lion</button><p id="mQuiz"></p><small>আরো কুইজ: গ্রুপ মেনুতে বন্ধুদের আড্ডা</small></div>
<div class="mega-card"><b>🎡 লাকি ড্র</b><textarea id="mNames" placeholder="প্রতি লাইনে একটা নাম"></textarea><button id="mDraw">ড্র করুন</button><p id="mDrawResult"></p></div>
<div class="mega-card"><b>👤 আমার প্রোফাইল</b><input id="mPName" placeholder="আপনার নাম" value="${profile.name||''}"><input id="mPPhoto" placeholder="ছবির URL (ঐচ্ছিক)" value="${profile.photo||''}"><label>জন্মদিন <input id="mPBirth" type="date" value="${profile.birthday||''}"></label><button id="mPSave">সেভ করুন</button><p id="mPResult"></p></div>
<div class="mega-card"><b>🎂 জন্মদিন রিমাইন্ডার</b><p id="mBirthday">প্রোফাইলে জন্মদিন সেভ করলে এখানে দিন গোনা দেখাবে।</p></div>
<div class="mega-card"><b>💬 কমেন্ট</b><input id="mCommentName" placeholder="আপনার নাম"><textarea id="mCommentText" placeholder="কমেন্ট লিখুন"></textarea><button id="mCommentAdd">কমেন্ট করুন</button><div id="mComments"></div><small>কমেন্ট এই ডিভাইসে সেভ হয়।</small></div>
</div>`;
const panel=$('#contentPanel'); if(panel)panel.before(sec); else document.body.appendChild(sec);
// particles + sound
let canvas;function particles(on){if(canvas)canvas.remove();if(!on)return;canvas=document.createElement('canvas');canvas.id='megaParticles';document.body.appendChild(canvas);const c=canvas.getContext('2d');canvas.width=innerWidth;canvas.height=innerHeight;let ps=Array.from({length:45},()=>({x:Math.random()*canvas.width,y:Math.random()*canvas.height,r:Math.random()*2+1,s:Math.random()*.6+.2}));(function anim(){if(!canvas.isConnected)return;c.clearRect(0,0,canvas.width,canvas.height);c.fillStyle='#ffd966';ps.forEach(p=>{p.y-=p.s;if(p.y<0)p.y=canvas.height;c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill()});requestAnimationFrame(anim)})()}
function beep(){if(!set.sound)return;try{const a=new(window.AudioContext||webkitAudioContext)(),o=a.createOscillator(),g=a.createGain();o.frequency.value=880;g.gain.value=.05;o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+.12)}catch(e){}}
document.addEventListener('click',e=>{if(e.target.closest('button,a'))beep()});
function badges(){$('#mBadges').textContent=points>=50?'🏆 চ্যাম্পিয়ন':points>=20?'⭐ স্টার':points>=5?'❤️ সাপোর্টার':'প্রথম পয়েন্টের পথে';$('#mPoints').textContent=points}
function apply(){document.body.classList.toggle('mega-light',set.theme==='light');document.documentElement.style.fontSize=set.font+'px';particles(set.particles);
$('#mTheme').value=set.theme;$('#mLang').value=set.lang;$('#mFont').value=set.font;$('#mNotify').checked=set.notify;$('#mSound').checked=set.sound;$('#mParticles').checked=set.particles;
$('#mLangNote').textContent=set.lang==='en'?'Language: English (main app stays Bengali)':'ভাষা: বাংলা';store.set('settings',set)}
['mTheme','mLang','mFont','mNotify','mSound','mParticles'].forEach(id=>$('#'+id).addEventListener('change',async e=>{
 set.theme=$('#mTheme').value;set.lang=$('#mLang').value;set.font=+$('#mFont').value;set.notify=$('#mNotify').checked;set.sound=$('#mSound').checked;set.particles=$('#mParticles').checked;
 if(set.notify&&'Notification'in window){const p=await Notification.requestPermission();if(p==='granted')new Notification('Raseljoy BD 👑',{body:'নোটিফিকেশন চালু হয়েছে! ১৩ জানুয়ারি বিগ PK ম্যাচ 🔥'})}
 apply()}));
// search + favorites
$('#megaSearch').addEventListener('input',e=>{const q=e.target.value.toLowerCase();$$('.mega-card,.video-card,.group-card').forEach(c=>c.style.display=c.textContent.toLowerCase().includes(q)?'':'none')});
$$('.video-card').forEach((c,i)=>{const b=document.createElement('button');b.className='fav-btn';b.textContent=favs.includes(i)?'⭐':'☆';b.title='ফেভারিট';b.onclick=e=>{e.preventDefault();favs=favs.includes(i)?favs.filter(x=>x!==i):[...favs,i];store.set('favs',favs);b.textContent=favs.includes(i)?'⭐':'☆';$('#favCount').textContent=favs.length};c.appendChild(b)});
let favOnly=false;$('#megaFavFilter').onclick=()=>{favOnly=!favOnly;$$('.video-card').forEach((c,i)=>c.style.display=!favOnly||favs.includes(i)?'':'none')};
// slideshow
const slides=['banner.jpg','group-logo.jpg','logo.jpg'];let si=0;const show=()=>$('#mSlide').src=slides[si=(si+slides.length)%slides.length];
$('#mNext').onclick=()=>{si++;show()};$('#mPrev').onclick=()=>{si--;show()};setInterval(()=>{si++;show()},4000);
// vote/rsvp
function voteShow(){$('#mVoteResult').innerHTML=vote?`আপনার ভোট: <b>${vote}</b> ❤️`:'এখনো ভোট দেননি'}
$$('[data-vote]').forEach(b=>b.onclick=()=>{vote=b.dataset.vote;store.set('vote',vote);voteShow()});voteShow();
function rsvpShow(){$('#mRsvp').textContent=rsvp?'আপনার উত্তর: '+rsvp+' ❤️':''}
$$('[data-rsvp]').forEach(b=>b.onclick=()=>{rsvp=b.dataset.rsvp;store.set('rsvp',rsvp);rsvpShow()});rsvpShow();
// calculator
$('#mCalc').onclick=()=>{const total=(+$('#mCoins').value||0)*(+$('#mQty').value||0);$('#mCalcResult').innerHTML=`মোট <b>${total.toLocaleString()}</b> কয়েন ≈ আনুমানিক <b>$${(total*0.01).toFixed(2)}</b>`};
// quiz + points
$$('[data-quiz]').forEach(b=>b.onclick=()=>{if(b.dataset.quiz==='1'){if(!store.get('quizDone',false)){points+=5;store.set('points',points);store.set('quizDone',true)}$('#mQuiz').textContent='সঠিক! 10 Lion 🦁 +৫ পয়েন্ট'}else $('#mQuiz').textContent='ভুল, আবার চেষ্টা করুন';badges()});
// lucky draw
$('#mDraw').onclick=()=>{const n=$('#mNames').value.split('\n').map(x=>x.trim()).filter(Boolean);$('#mDrawResult').innerHTML=n.length?'🏆 বিজয়ী: <b>'+n[Math.floor(Math.random()*n.length)]+'</b>':'আগে নাম লিখুন'};
// profile + birthday
function birthday(){if(!profile.birthday)return;const now=new Date(),b=new Date(profile.birthday);let next=new Date(now.getFullYear(),b.getMonth(),b.getDate());if(next<now)next.setFullYear(now.getFullYear()+1);const d=Math.ceil((next-now)/86400000);$('#mBirthday').textContent=d===0?'🎉 আজই জন্মদিন! শুভ জন্মদিন ❤️':'জন্মদিন আর '+d+' দিন পর 🎂'}
$('#mPSave').onclick=()=>{profile={name:$('#mPName').value.trim(),photo:$('#mPPhoto').value.trim(),birthday:$('#mPBirth').value};store.set('profile',profile);$('#mPResult').textContent='✅ প্রোফাইল সেভ হয়েছে'+(profile.name?', '+profile.name:'');birthday()};birthday();
// comments
function renderComments(){$('#mComments').innerHTML=comments.map((c,i)=>`<p><b>${c.name}</b>: ${c.text} <button data-del="${i}">✕</button></p>`).join('')||'<p>এখনো কমেন্ট নেই</p>';
 $$('#mComments [data-del]').forEach(b=>b.onclick=()=>{comments.splice(+b.dataset.del,1);store.set('comments',comments);renderComments()})}
$('#mCommentAdd').onclick=()=>{const t=$('#mCommentText').value.trim();if(!t)return;comments.unshift({name:$('#mCommentName').value.trim()||'সদস্য',text:t});store.set('comments',comments);$('#mCommentText').value='';renderComments()};renderComments();
// animated reveal
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('show')}));$$('.mega-card').forEach(c=>io.observe(c));
badges();apply();
})();
