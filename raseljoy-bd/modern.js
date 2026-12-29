/* Raseljoy BD modern free pack — everything local on device, no Firebase reads/writes.
   Rule: new features each get own sidebar option (see sidebar.js). Nothing removed. */
(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s)};
var store={get:function(k,d){try{var v=localStorage.getItem('mf_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set:function(k,v){try{localStorage.setItem('mf_'+k,JSON.stringify(v))}catch(e){}}};
var bn=function(n){return String(n).replace(/\d/g,function(d){return '০১২৩৪৫৬৭৮৯'[d]})};
function card(cls,icon,title,sub,inner){return '<section class="mf-card '+cls+'"><h3>'+icon+' '+title+'</h3><p>'+sub+'</p>'+inner+'</section>'}
function build(){
 if(document.getElementById('modernPack'))return;
 var host=document.getElementById('newPage')||document.querySelector('main.app')||document.body;
 var wrap=document.createElement('div');wrap.id='modernPack';
 var quotes=['ধৈর্য ধরুন, সফলতা আসবেই ইনশাআল্লাহ ❤️','আজকের ছোট চেষ্টা, আগামীর বড় সফলতা 🌟','হাসিমুখে থাকুন, ভালোবাসা ছড়িয়ে দিন 🥰','পরিশ্রম কখনো বৃথা যায় না 💪','সবার ভালোবাসাই আমাদের শক্তি 👑'];
 var dayQ=quotes[Math.floor(Date.now()/86400000)%quotes.length];
 wrap.innerHTML=
 '<div class="mf-head"><h2>🚀 আধুনিক ফিচার</h2><p>সব ফ্রি · সহজ · সাবলীল — যা চাইবেন, অ্যাপের ভিতরেই পাবেন ❤️</p></div>'+
 card('mf-3dlogo','🌀','3D লোগো','লোগো ঘূর্ণি আর সোনালি গ্লো — দেখলেই চোখ আটকে যাবে!',
   '<div class="mf-logo3d"><img src="group-logo.jpg" alt="Raseljoy BD 3D logo"></div><div class="mf-big">♛ Raseljoy BD</div>')+
 card('mf-particles','✨','সোনালি কণা বৃষ্টি','স্ক্রিনে সোনালি ঝলক — চালু/বন্ধ নিজের ইচ্ছায়, সেভ থাকবে।',
   '<div class="mf-row"><button class="mf-btn" id="mfPartBtn">✨ কণা বৃষ্টি চালু/বন্ধ</button></div>')+
 card('mf-voice','🔊','ভয়েস স্বাগতম','বাটনে চাপলেই অ্যাপ বাংলায় স্বাগতম জানাবে।',
   '<div class="mf-row"><button class="mf-btn" id="mfVoiceBtn">🔊 স্বাগতম শুনুন</button></div><p id="mfVoiceMsg"></p>')+
 card('mf-giftanim','🦁','গিফট অ্যানিমেশন','সিংহ, গোলাপ, মুকুট — চাপলেই গিফট বৃষ্টি! মোট গিফট এই ফোনে গণনা হবে।',
   '<div class="mf-row"><button class="mf-btn mf-gift-btn" data-g="🦁">🦁 Lion</button><button class="mf-btn mf-gift-btn" data-g="🌹">🌹 Rose</button><button class="mf-btn mf-gift-btn" data-g="👑">👑 Crown</button><button class="mf-btn mf-gift-btn" data-g="❤️">❤️ Love</button></div><div class="mf-big" id="mfGiftCount"></div>')+
 card('mf-quote','🌅','আজকের বার্তা','প্রতিদিন নতুন অনুপ্রেরণা।',
   '<div class="mf-big" style="font-size:1.25rem">'+dayQ+'</div><div class="mf-row"><button class="mf-btn ghost" id="mfQuoteShare">📤 শেয়ার করুন</button></div>')+
 card('mf-worldclock','🌍','বিশ্ব ঘড়ি','বাংলাদেশ, ওমান, দুবাই, সৌদি — একসাথে লাইভ সময়।',
   '<div class="mf-grid" id="mfClocks"></div>')+
 card('mf-tasbih','📿','ডিজিটাল তসবিহ','চাপ দিয়ে গণনা করুন, সংখ্যা সেভ থাকবে।',
   '<div class="mf-big" id="mfTasbihN"></div><div class="mf-row" style="justify-content:center"><button class="mf-btn" id="mfTasbihBtn" style="font-size:1.2rem;padding:16px 34px">📿 গণনা করুন</button><button class="mf-btn ghost" id="mfTasbihReset">রিসেট</button></div>')+
 card('mf-notes','📝','আমার নোট','নিজের নোট লিখে রাখুন — এই ফোনেই সেভ থাকবে।',
   '<textarea class="mf-ta" id="mfNote" placeholder="এখানে লিখুন…"></textarea><div class="mf-row"><button class="mf-btn" id="mfNoteSave">💾 সেভ করুন</button><span id="mfNoteMsg"></span></div>')+
 card('mf-todo','✅','কাজের তালিকা','আজকের কাজ যোগ করুন, শেষ হলে টিক দিন।',
   '<div class="mf-row"><input class="mf-in" id="mfTodoIn" placeholder="নতুন কাজ…" style="flex:1"><button class="mf-btn" id="mfTodoAdd">যোগ করুন</button></div><ul class="mf-list" id="mfTodoList"></ul>')+
 card('mf-frame','🖼️','ছবির সোনালি ফ্রেম','নিজের ছবিতে Raseljoy BD ফ্রেম বসিয়ে ডাউনলোড করুন।',
   '<div class="mf-row"><input type="file" accept="image/*" id="mfFrameFile" class="mf-in"></div><canvas class="mf-canvas" id="mfFrameCanvas" width="720" height="720"></canvas><div class="mf-row"><button class="mf-btn" id="mfFrameDl">⬇️ ছবি ডাউনলোড</button></div>')+
 card('mf-wheel','🎡','নাম ঘূর্ণি চাকা','নামগুলো কমা দিয়ে লিখুন, চাকা ঘুরিয়ে বিজয়ী বাছুন।',
   '<input class="mf-in" id="mfWheelNames" style="width:100%;box-sizing:border-box" placeholder="যেমন: রাসেল, সুমন, জাবেদ, রবিউল"><div class="mf-wheel" id="mfWheel">👑</div><div class="mf-row" style="justify-content:center"><button class="mf-btn" id="mfWheelBtn">🎡 ঘোরান</button></div><div class="mf-big" id="mfWheelOut"></div>')+
 card('mf-games','🎮','মিনি গেম','কয়েন, ছক্কা আর স্মৃতি গেম — বিনোদন এক ক্লিকে।',
   '<div class="mf-row"><button class="mf-btn" id="mfCoin">🪙 কয়েন টস</button><button class="mf-btn" id="mfDice">🎲 ছক্কা</button><button class="mf-btn ghost" id="mfMemoryStart">🧠 স্মৃতি গেম শুরু</button></div><div class="mf-big" id="mfGameOut"></div><div class="mf-game" id="mfMemory"></div>')+
 card('mf-calc','🧮','স্মার্ট ক্যালকুলেটর','বয়স, BMI আর একক রূপান্তর — দৈনন্দিন হিসাব সহজে।',
   '<p><b>বয়স:</b> <input type="date" class="mf-in" id="mfDob"> <button class="mf-btn" id="mfAgeBtn">হিসাব</button> <span id="mfAgeOut"></span></p>'+
   '<p><b>BMI:</b> ওজন(kg) <input type="number" class="mf-in" id="mfW" style="width:80px"> উচ্চতা(cm) <input type="number" class="mf-in" id="mfH" style="width:80px"> <button class="mf-btn" id="mfBmiBtn">হিসাব</button> <span id="mfBmiOut"></span></p>'+
   '<p><b>রূপান্তর:</b> <input type="number" class="mf-in" id="mfConvN" style="width:90px" value="1"> <select class="mf-sel" id="mfConvT"><option value="km">কিমি → মাইল</option><option value="kg">কেজি → পাউন্ড</option><option value="c">°C → °F</option></select> <button class="mf-btn" id="mfConvBtn">হিসাব</button> <span id="mfConvOut"></span></p>')+
 card('mf-timer','⏱️','টাইমার ও স্টপওয়াচ','রান্না, ব্যায়াম বা লাইভের জন্য সময় মাপুন।',
   '<div class="mf-big" id="mfTimerOut">০০:০০</div><div class="mf-row"><input type="number" class="mf-in" id="mfTimerMin" value="5" style="width:80px"> মিনিট <button class="mf-btn" id="mfTimerBtn">▶ টাইমার শুরু</button><button class="mf-btn ghost" id="mfStopBtn">⏱️ স্টপওয়াচ</button><button class="mf-btn ghost" id="mfTimerStop">⏹ বন্ধ</button></div>')+
 card('mf-breath','🧘','শ্বাস ব্যায়াম','মন শান্ত করতে ৪-৪-৪ শ্বাসের গাইড।',
   '<div class="mf-big" id="mfBreathOut">প্রস্তুত?</div><div class="mf-row" style="justify-content:center"><button class="mf-btn" id="mfBreathBtn">🧘 শুরু করুন</button></div>')+
 card('mf-device','📱','ফোনের অবস্থা','ব্যাটারি আর ইন্টারনেট — ফোন যা জানায় তাই দেখাবে, ভুয়া নয়।',
   '<div class="mf-grid"><div class="mf-tile"><b id="mfBattery">—</b>ব্যাটারি</div><div class="mf-tile"><b id="mfOnline">—</b>ইন্টারনেট</div></div>')+
 card('mf-flash','🔦','স্ক্রিন আলো','অন্ধকারে সাদা স্ক্রিন আলো — ট্যাপ করলেই বন্ধ।',
   '<div class="mf-row"><button class="mf-btn" id="mfFlashBtn">🔦 আলো জ্বালান</button></div>')+
 card('mf-shareapp','📤','অ্যাপ শেয়ার ও QR','বন্ধুদের Raseljoy BD পাঠান এক ক্লিকে।',
   '<div class="mf-row"><button class="mf-btn" id="mfShareBtn">📤 শেয়ার করুন</button><button class="mf-btn ghost" id="mfCopyBtn">🔗 লিংক কপি</button></div><p id="mfShareMsg"></p>');
 host.appendChild(wrap);
 init();
}
function init(){
 /* particles */
 var cv=null,raf=null,on=store.get('particles',true);
 function particles(v){on=v;store.set('particles',v);
  if(!v){if(cv)cv.remove();cv=null;if(raf)cancelAnimationFrame(raf);return;}
  if(cv)return;cv=document.createElement('canvas');cv.id='mfParticles';document.body.appendChild(cv);
  var ctx=cv.getContext('2d'),ps=[];
  function rs(){cv.width=innerWidth;cv.height=innerHeight}rs();addEventListener('resize',rs);
  for(var i=0;i<45;i++)ps.push({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:1+Math.random()*2.4,s:.25+Math.random()*.8,o:.35+Math.random()*.6});
  (function loop(){if(!cv)return;ctx.clearRect(0,0,cv.width,cv.height);ps.forEach(function(p){p.y-=p.s;if(p.y<-4){p.y=cv.height+4;p.x=Math.random()*cv.width}ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fillStyle='rgba(255,215,106,'+p.o+')';ctx.fill()});raf=requestAnimationFrame(loop)})();
 }
 particles(on);
 $('#mfPartBtn').onclick=function(){particles(!on)};
 /* voice */
 $('#mfVoiceBtn').onclick=function(){var m=$('#mfVoiceMsg');
  if(!('speechSynthesis' in window)){m.textContent='এই ফোনে ভয়েস সুবিধা নেই।';return;}
  var u=new SpeechSynthesisUtterance('আসসালামু আলাইকুম! রাসেলজয় বিডি অ্যাপে স্বাগতম। সবার ভালোবাসা ও সাপোর্ট চাই।');
  u.lang='bn-BD';var vs=speechSynthesis.getVoices().filter(function(v){return v.lang&&v.lang.indexOf('bn')===0});if(vs.length)u.voice=vs[0];
  speechSynthesis.cancel();speechSynthesis.speak(u);m.textContent='🔊 বাজছে…';};
 /* gifts */
 var gc=store.get('gifts',0);function showG(){$('#mfGiftCount').textContent='মোট গিফট: '+bn(gc)}showG();
 document.querySelectorAll('.mf-gift-btn').forEach(function(b){b.onclick=function(){gc++;store.set('gifts',gc);showG();
  for(var i=0;i<14;i++){var s=document.createElement('span');s.className='mf-gift';s.textContent=b.getAttribute('data-g');s.style.left=(Math.random()*92)+'vw';s.style.animationDuration=(2+Math.random()*2)+'s';document.body.appendChild(s);setTimeout(function(el){el.remove()},4200,s);}}});
 /* quote share */
 $('#mfQuoteShare').onclick=function(){var t='🌅 আজকের বার্তা — Raseljoy BD\n'+$('.mf-quote .mf-big').textContent+'\nhttps://mdsumonmiah353535-ship-it.github.io/rasel-fans-group/';
  if(navigator.share)navigator.share({text:t}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(t);};
 /* clocks */
 var zones=[['🇧🇩 বাংলাদেশ','Asia/Dhaka'],['🇴🇲 ওমান','Asia/Muscat'],['🇦🇪 দুবাই','Asia/Dubai'],['🇸🇦 সৌদি','Asia/Riyadh']];
 function clocks(){$('#mfClocks').innerHTML=zones.map(function(z){var t;try{t=new Date().toLocaleTimeString('bn-BD',{timeZone:z[1],hour:'2-digit',minute:'2-digit',second:'2-digit'})}catch(e){t='—'}return '<div class="mf-tile"><b>'+t+'</b>'+z[0]+'</div>'}).join('')}
 clocks();setInterval(clocks,1000);
 /* tasbih */
 var tn=store.get('tasbih',0);function showT(){$('#mfTasbihN').textContent=bn(tn)}showT();
 $('#mfTasbihBtn').onclick=function(){tn++;store.set('tasbih',tn);showT();if(navigator.vibrate&&tn%33===0)navigator.vibrate(80)};
 $('#mfTasbihReset').onclick=function(){tn=0;store.set('tasbih',tn);showT()};
 /* notes */
 $('#mfNote').value=store.get('note','');
 $('#mfNoteSave').onclick=function(){store.set('note',$('#mfNote').value);$('#mfNoteMsg').textContent='✅ সেভ হয়েছে'};
 /* todo */
 var todos=store.get('todos',[]);
 function showTodos(){$('#mfTodoList').innerHTML=todos.map(function(t,i){return '<li><label><input type="checkbox" data-i="'+i+'" '+(t.done?'checked':'')+'> <span style="'+(t.done?'text-decoration:line-through;opacity:.6':'')+'">'+t.text.replace(/</g,'&lt;')+'</span></label> <button class="mf-del" data-del="'+i+'">✕</button></li>'}).join('')||'<li>কোনো কাজ নেই 🎉</li>';
  document.querySelectorAll('#mfTodoList input').forEach(function(c){c.onchange=function(){todos[+c.getAttribute('data-i')].done=c.checked;store.set('todos',todos);showTodos()}});
  document.querySelectorAll('#mfTodoList [data-del]').forEach(function(c){c.onclick=function(){todos.splice(+c.getAttribute('data-del'),1);store.set('todos',todos);showTodos()}});}
 showTodos();
 $('#mfTodoAdd').onclick=function(){var v=$('#mfTodoIn').value.trim();if(!v)return;todos.push({text:v,done:false});store.set('todos',todos);$('#mfTodoIn').value='';showTodos()};
 /* photo frame */
 var fc=$('#mfFrameCanvas'),fx=fc.getContext('2d');
 function drawFrame(img){fx.fillStyle='#120d02';fx.fillRect(0,0,720,720);
  if(img){var s=Math.max(640/img.width,640/img.height),w=img.width*s,h=img.height*s;fx.drawImage(img,(720-w)/2,30+(640-h)/2,w,h);}
  fx.strokeStyle='#ffd76a';fx.lineWidth=14;fx.strokeRect(14,14,692,692);fx.lineWidth=3;fx.strokeRect(36,36,648,648);
  fx.fillStyle='rgba(0,0,0,.72)';fx.fillRect(36,612,648,72);fx.fillStyle='#ffd76a';fx.font='bold 40px sans-serif';fx.textAlign='center';fx.fillText('♛ Raseljoy BD',360,660);}
 drawFrame(null);
 $('#mfFrameFile').onchange=function(e){var f=e.target.files[0];if(!f)return;var img=new Image();img.onload=function(){drawFrame(img)};img.src=URL.createObjectURL(f)};
 $('#mfFrameDl').onclick=function(){var a=document.createElement('a');a.download='raseljoy-bd-frame.png';a.href=fc.toDataURL('image/png');a.click()};
 /* wheel */
 var rot=0;$('#mfWheelBtn').onclick=function(){var names=$('#mfWheelNames').value.split(',').map(function(s){return s.trim()}).filter(Boolean);
  if(names.length<2){$('#mfWheelOut').textContent='অন্তত ২টা নাম লিখুন';return;}
  rot+=1440+Math.random()*720;$('#mfWheel').style.transform='rotate('+rot+'deg)';
  setTimeout(function(){$('#mfWheelOut').textContent='🏆 বিজয়ী: '+names[Math.floor(Math.random()*names.length)]},4100);};
 /* games */
 $('#mfCoin').onclick=function(){$('#mfGameOut').textContent=Math.random()<.5?'🪙 হেড!':'🪙 টেল!'};
 $('#mfDice').onclick=function(){$('#mfGameOut').textContent='🎲 '+bn(1+Math.floor(Math.random()*6))};
 $('#mfMemoryStart').onclick=function(){var icons=['🦁','🌹','👑','❤️','🦁','🌹','👑','❤️'].sort(function(){return Math.random()-.5});
  var open=[],matched=0,lock=false;var box=$('#mfMemory');box.innerHTML='';
  icons.forEach(function(ic){var b=document.createElement('button');b.textContent='❓';b.onclick=function(){if(lock||b.textContent!=='❓')return;b.textContent=ic;open.push(b);
   if(open.length===2){lock=true;setTimeout(function(){if(open[0].textContent===open[1].textContent){matched+=2;if(matched===8)$('#mfGameOut').textContent='🎉 অভিনন্দন! সব মিলেছে!'}else{open[0].textContent='❓';open[1].textContent='❓'}open=[];lock=false},650);}};
   box.appendChild(b);});$('#mfGameOut').textContent='জোড়া মেলান 🧠';};
 /* calc */
 $('#mfAgeBtn').onclick=function(){var v=$('#mfDob').value;if(!v)return;var d=new Date(v),n=new Date(),y=n.getFullYear()-d.getFullYear(),m=n.getMonth()-d.getMonth();if(n.getDate()<d.getDate())m--;if(m<0){y--;m+=12}$('#mfAgeOut').textContent='বয়স: '+bn(y)+' বছর '+bn(m)+' মাস'};
 $('#mfBmiBtn').onclick=function(){var w=+$('#mfW').value,h=+$('#mfH').value/100;if(!w||!h)return;var bmi=w/(h*h);$('#mfBmiOut').textContent='BMI: '+bn(bmi.toFixed(1))+(bmi<18.5?' (কম)':bmi<25?' (স্বাভাবিক ✅)':bmi<30?' (বেশি)':' (অনেক বেশি)')};
 $('#mfConvBtn').onclick=function(){var n=+$('#mfConvN').value,t=$('#mfConvT').value,r=t==='km'?n*0.621371:t==='kg'?n*2.20462:n*9/5+32;$('#mfConvOut').textContent='= '+bn(r.toFixed(2))};
 /* timer */
 var tint=null,tsec=0;
 function fmt(s){return bn(String(Math.floor(s/60)).padStart(2,'0'))+':'+bn(String(s%60).padStart(2,'0'))}
 $('#mfTimerBtn').onclick=function(){clearInterval(tint);tsec=Math.max(1,+$('#mfTimerMin').value||5)*60;$('#mfTimerOut').textContent=fmt(tsec);
  tint=setInterval(function(){tsec--;$('#mfTimerOut').textContent=fmt(Math.max(0,tsec));if(tsec<=0){clearInterval(tint);$('#mfTimerOut').textContent='⏰ সময় শেষ!';if(navigator.vibrate)navigator.vibrate([200,100,200])}},1000);};
 $('#mfStopBtn').onclick=function(){clearInterval(tint);tsec=0;tint=setInterval(function(){tsec++;$('#mfTimerOut').textContent=fmt(tsec)},1000)};
 $('#mfTimerStop').onclick=function(){clearInterval(tint)};
 /* breath */
 $('#mfBreathBtn').onclick=function(){var steps=['🌬️ শ্বাস নিন… ৪','✋ ধরে রাখুন… ৪','😮‍💨 ছাড়ুন… ৪','❤️ আবার…'],i=0,o=$('#mfBreathOut');
  o.textContent=steps[0];var iv=setInterval(function(){i++;if(i>=8){clearInterval(iv);o.textContent='✅ মন শান্ত হলো তো? 🥰';return}o.textContent=steps[i%4]},4000);};
 /* device */
 function online(){$('#mfOnline').textContent=navigator.onLine?'🟢 অনলাইন':'🔴 অফলাইন'}online();addEventListener('online',online);addEventListener('offline',online);
 if(navigator.getBattery)navigator.getBattery().then(function(b){function u(){$('#mfBattery').textContent=bn(Math.round(b.level*100))+'%'+(b.charging?' ⚡':'')}u();b.onlevelchange=u;b.onchargingchange=u}).catch(function(){$('#mfBattery').textContent='জানা যায়নি'});
 else $('#mfBattery').textContent='জানা যায়নি';
 /* flash */
 $('#mfFlashBtn').onclick=function(){if(document.getElementById('mfFlashOverlay'))return;var d=document.createElement('div');d.id='mfFlashOverlay';d.className='mf-flash-overlay';d.innerHTML='<button class="mf-btn" type="button">বন্ধ করুন ✕</button>';d.onclick=function(){d.remove()};document.body.appendChild(d)};
 /* share */
 var url='https://mdsumonmiah353535-ship-it.github.io/rasel-fans-group/';
 $('#mfShareBtn').onclick=function(){if(navigator.share)navigator.share({title:'Raseljoy BD',text:'♛ Raseljoy BD — Rasel Fan\'s Group অ্যাপ ❤️',url:url}).catch(function(){});else $('#mfShareMsg').textContent=url};
 $('#mfCopyBtn').onclick=function(){if(navigator.clipboard)navigator.clipboard.writeText(url).then(function(){$('#mfShareMsg').textContent='✅ লিংক কপি হয়েছে'})};
}
var tries=0;(function wait(){if(document.getElementById('newPage')||tries>20){build();return}tries++;setTimeout(wait,300)})();
})();
