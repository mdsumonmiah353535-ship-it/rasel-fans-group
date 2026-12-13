// RASELJOY BD Community Hub with free shared Firestore points.
import { collection, doc, getDocs, query, runTransaction, serverTimestamp, where } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
const quizzes = [
["বাংলাদেশের জাতীয় ফুল কী?","শাপলা",["গোলাপ","শাপলা","জবা","বেলি"]],
["বাংলাদেশের রাজধানী কী?","ঢাকা",["খুলনা","ঢাকা","সিলেট","রাজশাহী"]],
["বাংলাদেশের স্বাধীনতা দিবস কবে?","২৬ মার্চ",["২১ ফেব্রুয়ারি","২৬ মার্চ","১৬ ডিসেম্বর","১৪ এপ্রিল"]],
["বাংলাদেশের বিজয় দিবস কবে?","১৬ ডিসেম্বর",["২৬ মার্চ","১ মে","১৬ ডিসেম্বর","২১ ফেব্রুয়ারি"]],
["বাংলাদেশের জাতীয় ফল কী?","কাঁঠাল",["আম","কাঁঠাল","লিচু","জাম"]],
["বাংলাদেশের জাতীয় মাছ কী?","ইলিশ",["রুই","কাতলা","ইলিশ","পাঙ্গাস"]],
["বাংলাদেশের জাতীয় পাখি কী?","দোয়েল",["ময়ূর","দোয়েল","শালিক","কাক"]],
["বাংলাদেশের জাতীয় পশু কী?","রয়েল বেঙ্গল টাইগার",["হাতি","হরিণ","রয়েল বেঙ্গল টাইগার","সিংহ"]],
["এক সপ্তাহে কয় দিন?","৭",["৫","৬","৭","৮"]],
["এক ঘণ্টায় কয় মিনিট?","৬০",["৩০","৪৫","৬০","৯০"]],
["এক ডজনে কয়টি?","১২",["১০","১২","১৪","১৬"]],
["ইংরেজি বর্ণমালায় কয়টি অক্ষর?","২৬",["২৪","২৫","২৬","২৮"]],
["পানির রাসায়নিক সংকেত কী?","H₂O",["CO₂","O₂","H₂O","NaCl"]],
["কোন গ্রহকে লাল গ্রহ বলা হয়?","মঙ্গল",["শুক্র","মঙ্গল","শনি","বুধ"]],
["পৃথিবীর প্রাকৃতিক উপগ্রহ কী?","চাঁদ",["সূর্য","চাঁদ","মঙ্গল","শুক্র"]],
["সূর্য কোন দিক থেকে ওঠে?","পূর্ব",["পশ্চিম","উত্তর","পূর্ব","দক্ষিণ"]],
["রংধনুতে কয়টি রং?","৭",["৫","৬","৭","৮"]],
["গাছ খাদ্য তৈরি করে কীভাবে?","সালোকসংশ্লেষণ",["শ্বসন","সালোকসংশ্লেষণ","পরিপাক","বাষ্পীভবন"]],
["মানবদেহে রক্ত পাম্প করে কোন অঙ্গ?","হৃদপিণ্ড",["ফুসফুস","হৃদপিণ্ড","কিডনি","যকৃত"]],
["মাছ শ্বাস নেয় কী দিয়ে?","ফুলকা",["ফুসফুস","ফুলকা","নাক","ত্বক"]],
["পৃথিবীর বৃহত্তম মহাসাগর কোনটি?","প্রশান্ত মহাসাগর",["আটলান্টিক","ভারত","প্রশান্ত মহাসাগর","আর্কটিক"]],
["বিশ্বের সর্বোচ্চ পর্বতশৃঙ্গ কী?","এভারেস্ট",["K2","এভারেস্ট","মাকালু","লোৎসে"]],
["বিশ্ব পরিবেশ দিবস কবে?","৫ জুন",["১ মে","৫ জুন","২১ জুন","১৬ ডিসেম্বর"]],
["বাংলা নববর্ষের প্রথম দিন কী?","পহেলা বৈশাখ",["পহেলা ফাল্গুন","পহেলা বৈশাখ","চৈত্র সংক্রান্তি","আশ্বিন"]],
["বাংলাদেশের মুদ্রার নাম কী?","টাকা",["রুপি","টাকা","রিয়াল","দিনার"]],
["কম্পিউটারের মস্তিষ্ক বলা হয় কাকে?","CPU",["মনিটর","মাউস","CPU","কিবোর্ড"]],
["কোনটি নবায়নযোগ্য শক্তি?","সৌরশক্তি",["কয়লা","পেট্রোল","সৌরশক্তি","গ্যাস"]],
["বরফের গলনাঙ্ক কত °C?","০",["০","১০","৫০","১০০"]],
["ত্রিভুজের বাহু কয়টি?","৩",["২","৩","৪","৫"]],
["পৃথিবী সূর্যকে ঘুরতে প্রায় কত দিন নেয়?","৩৬৫ দিন",["৩০ দিন","১৮০ দিন","৩৬৫ দিন","৭৩০ দিন"]],
["সবচেয়ে কাছের নক্ষত্র কোনটি?","সূর্য",["সিরিয়াস","সূর্য","ধ্রুবতারা","ভেগা"]],
["মৌমাছি কী তৈরি করে?","মধু",["দুধ","মধু","রেশম","লবণ"]],
["মানুষ শ্বাস নিতে কোন গ্যাস ব্যবহার করে?","অক্সিজেন",["নাইট্রোজেন","অক্সিজেন","হিলিয়াম","হাইড্রোজেন"]],
["আলোর গতি শব্দের গতির তুলনায় কেমন?","অনেক বেশি",["কম","সমান","অনেক বেশি","একই"]],
["বাংলাদেশের জাতীয় সংগীতের রচয়িতা কে?","রবীন্দ্রনাথ ঠাকুর",["কাজী নজরুল","রবীন্দ্রনাথ ঠাকুর","জসীমউদ্দীন","জীবনানন্দ"]],
["এক বছরে কয় মাস?","১২",["১০","১১","১২","১৩"]],
["পৃথিবীর সবচেয়ে বড় স্থলচর প্রাণী কোনটি?","আফ্রিকান হাতি",["জিরাফ","গণ্ডার","আফ্রিকান হাতি","সিংহ"]],
["দিন-রাত হয় কেন?","পৃথিবীর আবর্তনের কারণে",["চাঁদের কারণে","পৃথিবীর আবর্তনের কারণে","বৃষ্টির কারণে","ঋতুর কারণে"]],
["শূন্য দিয়ে কোনো সংখ্যাকে গুণ করলে ফল কী?","০",["১","০","সংখ্যাটি","১০"]],
["মানবদেহের সবচেয়ে বড় অঙ্গ কোনটি?","ত্বক",["হৃদপিণ্ড","ত্বক","যকৃত","মস্তিষ্ক"]]
];
const riddles = [
["যত কাটবে তত বড় হবে—কী?","গর্ত"],["মুখ আছে কথা বলে না, হাত আছে কাজ করে না—কী?","ঘড়ি"],["দাঁত আছে কিন্তু কামড়ায় না—কী?","চিরুনি"],["পা নেই তবু চলে—কী?","নদী"],["দিনে লুকায় রাতে জ্বলে—কী?","তারা"],["ভাঙলে তবেই ব্যবহার করা যায়—কী?","ডিম"],["নিজে ভিজে অন্যকে শুকায়—কী?","তোয়ালে"],["এক ঘরে দুই ভাই, দেখা হয় না—কী?","চোখ"],["মাথা আছে লেজ আছে, শরীর নেই—কী?","মুদ্রা"],["সাদা মাঠে কালো বীজ—কী?","কাগজে লেখা অক্ষর"],["জল খায় না, তবু বড় হয়—কী?","আগুন"],["চাবি আছে, তালা খোলে না—কী?","কীবোর্ড"],["যত পরিষ্কার করো তত কালো হয়—কী?","ব্ল্যাকবোর্ড"],["কান আছে শোনে না—কী?","কলসি"],["পানিতে জন্ম, পানিতেই মরে—কী?","লবণ"],["উড়ে কিন্তু পাখি নয়—কী?","মেঘ"],["যার গলা আছে কিন্তু মাথা নেই—কী?","বোতল"],["একবার বললে ভেঙে যায়—কী?","নীরবতা"],["যার পাতা আছে কিন্তু গাছ নয়—কী?","বই"],["যার চোখ আছে কিন্তু দেখে না—কী?","সুঁই"],["কোন জিনিস উপরে ওঠে, নামে না?","বয়স"],["কোন জিনিস দৌড়ায় কিন্তু পা নেই?","সময়"],["হাত নেই তবু দরজা খোলে—কী?","চাবি"],["যত বাড়ে তত কম দেখা যায়—কী?","অন্ধকার"],["নিজে চলে না, সবাইকে চালায়—কী?","রাস্তা"],["এক পায়ে দাঁড়িয়ে মাথায় ছাতা—কী?","ছাতা"],["ঘর ভরা মানুষ, দরজা-জানালা নেই—কী?","তরমুজ"],["যার পিঠ আছে, পেট নেই—কী?","বই"],["কোন জিনিস ভরলে হালকা হয়?","বেলুন"],["সবাই ব্যবহার করে, কিন্তু দেখা যায় না—কী?","সময়"],["যত ভাগ করো তত বাড়ে—কী?","জ্ঞান"],["একটি গাছ, বারোটি ডাল—কী?","বছর"],["মাথায় মুকুট, গায়ে কাঁটা—কী?","আনারস"],["সারা ঘর ঘোরে, জায়গা ছাড়ে না—কী?","দরজার কবজা"],["আলোতে থাকে, অন্ধকারে হারায়—কী?","ছায়া"],["এক পায়ে চলে, থামলে সময় জানায়—কী?","ঘড়ির কাঁটা"],["নিজে কালো, আলো দেয়—কী?","কয়লা"],["কোন ফলের নামের মধ্যে দেশের নাম আছে?","জাম"],["জন্মে লম্বা, বয়সে ছোট—কী?","মোমবাতি"],["যার অনেক পৃষ্ঠা, তবু গাছ নয়—কী?","খাতা"]
];
const lessons = ["অপরিচিত কাউকে OTP বা পাসওয়ার্ড দেবেন না।","শক্তিশালী পাসওয়ার্ডে অক্ষর, সংখ্যা ও চিহ্ন রাখুন।","খবর শেয়ার করার আগে নির্ভরযোগ্য উৎস যাচাই করুন।","পানি অপচয় না করে প্রয়োজনমতো ব্যবহার করুন।","প্রতিদিন কিছু সময় বই পড়ুন।","গুরুত্বপূর্ণ ফাইলের ব্যাকআপ রাখুন।","অজানা লিংকে ক্লিকের আগে ঠিকানা যাচাই করুন।","ভিন্নমত হলেও সম্মান দিয়ে কথা বলুন।","ব্যক্তিগত ছবি শেয়ারের আগে ভেবে নিন।","নিয়মিত বিরতি নিয়ে চোখকে বিশ্রাম দিন।","গাছ লাগান ও পরিচর্যা করুন।","সন্দেহজনক পুরস্কারের বার্তা বিশ্বাস করবেন না।","ভুল হলে স্বীকার করে সংশোধন করুন।","প্লাস্টিকের ব্যবহার কমানোর চেষ্টা করুন।","নতুন দক্ষতা শেখার জন্য প্রতিদিন সময় দিন।","অনলাইনে কারও ব্যক্তিগত তথ্য অনুমতি ছাড়া প্রকাশ করবেন না।","সবার সঙ্গে ভদ্র ভাষায় কথা বলুন।","সময়মতো ঘুম ও বিশ্রাম জরুরি।","দুই ধাপের নিরাপত্তা চালু রাখুন।","কোনো তথ্য নিশ্চিত না হয়ে ছড়িয়ে দেবেন না।"];
const jokes = ["বন্ধু: পড়াশোনা কেমন? আমি: বইয়ের সঙ্গে সম্পর্ক ভালো, খুললেই ঝগড়া!","শিক্ষক: দ্রুত কী চলে? ছাত্র: ছুটির ঘণ্টা!","মা: ফোন রাখো। আমি: চার্জে রাখলাম!","শিক্ষক: হোমওয়ার্ক কোথায়? ছাত্র: বাড়িতেই তো করার কথা!","বই কেন চুপ থাকে? সব কথা পাতায় লেখা!","ঘড়ি কখন খুশি? সময় ভালো গেলে!","বন্ধু: এত শান্ত কেন? আমি: ডেটা শেষ!","চা কফিকে বলল: তোমার মেজাজ বেশ গরম!","বন্ধু: ভবিষ্যৎ জানো? আমি: কালও আজকের মতো ব্যস্ত থাকব!","গণিতের বই মন খারাপ কেন? অনেক সমস্যা!"];
const tasks = ["একজন বন্ধুকে ধন্যবাদ জানান","আজ নতুন একটি তথ্য শিখুন","একটি ধাঁধার উত্তর দিন","একটি ভালো কাজ করুন","একটি সুন্দর স্মৃতি লিখুন","৫ মিনিট বই পড়ুন","একটি মজার কৌতুক বলুন","পরিবারের কাউকে সাহায্য করুন"];
const escapeHTML = v => String(v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function rjWeekKey(date=new Date()){
 const d=new Date(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate()));
 const day=d.getUTCDay()||7; d.setUTCDate(d.getUTCDate()+4-day);
 const year=d.getUTCFullYear(), start=new Date(Date.UTC(year,0,1));
 return year+"-W"+String(Math.ceil((((d-start)/86400000)+1)/7)).padStart(2,"0");
}
export function openCommunityHub(showPanel, user, db) {
 const storageKey = "raseljoy-community-progress-v1:" + (user?.uid || "guest");
 let data; try { data = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch { data = {}; }
 data.points = Number(data.points)||0; data.done = Array.isArray(data.done)?data.done:[]; data.badges = Array.isArray(data.badges)?data.badges:[];
 data.votes = data.votes||{}; data.ideas = Array.isArray(data.ideas)?data.ideas:[]; const now=new Date(); const localWeekKey=now.getFullYear()+"-W"+Math.ceil((((now-new Date(now.getFullYear(),0,1))/86400000)+new Date(now.getFullYear(),0,1).getDay()+1)/7); if(data.week!==localWeekKey){data.week=localWeekKey;data.weekDone=0;} data.weekDone=Number(data.weekDone)||0;
 const save = () => localStorage.setItem(storageKey, JSON.stringify(data));
 const level = () => Math.floor(data.points/25)+1;
 const award = (id, amount=5) => { if(data.done.includes(id)) return 0; data.done.push(id); data.points+=amount; data.weekDone++; const earned=[]; [[20,"কুইজপ্রেমী"],[50,"জ্ঞানসন্ধানী"],[100,"Raseljoy Star"],[200,"কমিউনিটি চ্যাম্পিয়ন"]].forEach(([p,b])=>{if(data.points>=p&&!data.badges.includes(b)){data.badges.push(b);earned.push(b);}});save();return amount; };
 let tab="home", qIndex=0, rIndex=0;
 const weekKey=rjWeekKey(); let leaderboard=[], totalLeaderboard=[];
 let boardStatus="সাপ্তাহিক তালিকা লোড হচ্ছে…";
 async function awardOnline(eventId){
  if(!user?.uid||!db)return "অনলাইন পয়েন্টের জন্য Google লগইন করুন।";
  const uid=user.uid, scopedEventId=eventId+"-"+weekKey, eventRef=doc(db,"communityEvents",uid+"_"+scopedEventId);
  const totalRef=doc(db,"communityScores",uid), weekRef=doc(db,"weeklyScores",weekKey+"_"+uid);
  try{
   const awarded=await runTransaction(db,async tx=>{
    const [ev,total,week]=await Promise.all([tx.get(eventRef),tx.get(totalRef),tx.get(weekRef)]);
    if(ev.exists())return false;
    const displayName=String(user.displayName||user.email||"সদস্য").slice(0,80);
    tx.set(eventRef,{uid,eventId:scopedEventId,points:5,weekKey,createdAt:serverTimestamp()});
    tx.set(totalRef,{uid,displayName,totalPoints:Number(total.data()?.totalPoints||0)+5,lastEventId:scopedEventId,updatedAt:serverTimestamp()});
    tx.set(weekRef,{uid,displayName,weekKey,points:Number(week.data()?.points||0)+5,lastEventId:eventId,updatedAt:serverTimestamp()});
    return true;
   });
   return awarded?"+৫ অনলাইন পয়েন্ট যোগ হয়েছে।":"এই কাজের অনলাইন পয়েন্ট আগেই নেওয়া হয়েছে।";
  }catch(e){console.error(e);return "অনলাইন পয়েন্ট সংরক্ষণ হয়নি: "+(e.code||e.message);}
 }
 async function refreshBoard(){
  try{
   const [weeklySnap,totalSnap]=await Promise.all([
    getDocs(query(collection(db,"weeklyScores"),where("weekKey","==",weekKey))),
    getDocs(collection(db,"communityScores"))
   ]);
   leaderboard=weeklySnap.docs.map(d=>d.data()).sort((x,y)=>(Number(y.points)||0)-(Number(x.points)||0));
   totalLeaderboard=totalSnap.docs.map(d=>d.data()).sort((x,y)=>(Number(y.totalPoints)||0)-(Number(x.totalPoints)||0));
   boardStatus=leaderboard.length?"এই সপ্তাহের সদস্যদের পয়েন্ট":"এই সপ্তাহে এখনো পয়েন্ট জমা হয়নি।";
  }catch(e){boardStatus="তালিকা লোড হয়নি: "+(e.code||e.message);}
 }
 const render = () => {
  let html = '<div class="rj-hub"><div class="rj-score"><b>⭐ '+data.points+' পয়েন্ট</b><span>লেভেল '+level()+'</span><small>'+(data.badges.length?data.badges.map(escapeHTML).join(" • "):"প্রথম ব্যাজ অর্জনের পথে")+'</small><div class="rj-progress"><i style="width:'+(data.points%25/25*100)+'%"></i></div></div><div class="rj-tabs">'+[["home","হাব"],["quiz","কুইজ"],["riddle","ধাঁধা"],["fun","মজা"],["community","কমিউনিটি"]].map(([k,t])=>'<button data-tab="'+k+'" class="'+(tab===k?"active":"")+'">'+t+'</button>').join("")+'</div>';
  if(tab==="home") html+='<h3>আজকের বন্ধুত্বের আড্ডা</h3><div class="rj-grid"><button data-tab="quiz">🧠 কুইজ</button><button data-tab="riddle">🔎 ধাঁধা</button><button data-tab="fun">🎡 মজার চাকা</button><button data-tab="community">🎂 শুভেচ্ছা কার্ড</button></div><div class="rj-card"><b>💡 আজকের শেখা</b><p>'+escapeHTML(lessons[new Date().getDate()%lessons.length])+'</p></div><div class="rj-card"><b>😄 আজকের হাসি</b><p>'+escapeHTML(jokes[new Date().getDate()%jokes.length])+'</p></div><div class="rj-card"><b>🏆 সাপ্তাহিক চ্যালেঞ্জ</b><p>এই ডিভাইসে চলতি সপ্তাহে '+data.weekDone+'টি কাজ সম্পন্ন হয়েছে।</p><small>এটি ব্যক্তিগত ডিভাইসের হিসাব; সবার যৌথ বিজয়ী তালিকা নয়।</small></div>';
  if(tab==="quiz"){const x=quizzes[qIndex%quizzes.length];html+='<div class="rj-card"><small>সাধারণ জ্ঞান · '+(qIndex+1)+'/'+quizzes.length+'</small><h3>'+escapeHTML(x[0])+'</h3>'+x[2].map((a,i)=>'<button class="rj-answer" data-choice="'+i+'">'+String.fromCharCode(65+i)+'. '+escapeHTML(a)+'</button>').join("")+'<p id="rj-feedback"></p><button data-next="quiz">পরের প্রশ্ন →</button></div>';}
  if(tab==="riddle"){const x=riddles[rIndex%riddles.length];html+='<div class="rj-card"><small>বুদ্ধির ধাঁধা · '+(rIndex+1)+'/'+riddles.length+'</small><h3>'+escapeHTML(x[0])+'</h3><input id="rj-riddle-answer" placeholder="উত্তর লিখুন"><button data-check-riddle>উত্তর যাচাই</button><p id="rj-feedback"></p><button data-next="riddle">পরের ধাঁধা →</button></div>';}
  if(tab==="fun")html+='<h3>🎡 Random Fun Wheel</h3><div class="rj-card rj-wheel"><div id="rj-wheel-result">চাকা ঘুরিয়ে একটি মজার কাজ নিন!</div><button data-spin>চাকা ঘোরান</button></div><div class="rj-card"><b>আজকের চ্যালেঞ্জ</b><p>'+escapeHTML(tasks[new Date().getDate()%tasks.length])+'</p></div>';
  if(tab==="community")html+='<h3>🏆 সাপ্তাহিক বিজয়ী তালিকা</h3><div class="rj-card"><p>'+escapeHTML(boardStatus)+'</p>'+(leaderboard.length?leaderboard.slice(0,20).map((m,i)=>'<p><b>'+(i+1)+'. '+escapeHTML(m.displayName||"সদস্য")+'</b> — '+Number(m.points||0)+' পয়েন্ট '+(Number(m.points||0)===Number(leaderboard[0]?.points||-1)?'🏆':'')+'</p>').join(""):"")+'<small>সপ্তাহ: '+weekKey+' · সর্বোচ্চ পয়েন্টধারী বিজয়ী; সমান হলে যৌথ বিজয়ী।</small><button data-refresh-board>তালিকা রিফ্রেশ</button></div><h3>⭐ সব সময়ের মোট পয়েন্ট</h3><div class="rj-card">'+(totalLeaderboard.length?totalLeaderboard.slice(0,20).map((m,i)=>'<p><b>'+(i+1)+'. '+escapeHTML(m.displayName||"সদস্য")+'</b> — '+Number(m.totalPoints||0)+' পয়েন্ট</p>').join(""):"এখনো কোনো পয়েন্ট নেই।")+'</div><h3>কমিউনিটি কর্নার</h3><div class="rj-card"><b>🎂 শুভেচ্ছা কার্ডের বার্তা</b><input id="rj-card-name" placeholder="বন্ধুর নাম"><select id="rj-card-type"><option>জন্মদিনের শুভেচ্ছা</option><option>অভিনন্দন</option><option>বন্ধুত্বের শুভেচ্ছা</option></select><button data-card>বার্তা তৈরি ও কপি</button><p id="rj-card-result"></p></div><div class="rj-card"><b>💡 আইডিয়া বক্স</b><textarea id="rj-idea" placeholder="আপনার পরামর্শ লিখুন"></textarea><button data-idea>এই ডিভাইসে সংরক্ষণ</button><small>আইডিয়া অ্যাডমিনের কাছে পাঠানো হয় না।</small></div><div class="rj-card"><b>🏅 অর্জন</b><p>'+(data.badges.length?data.badges.map(escapeHTML).join(" • "):"এখনো কোনো ব্যাজ নেই")+'</p><p>সম্পন্ন কাজ: '+data.done.length+'</p></div>';
  html+='</div>'; showPanel("বন্ধুদের আড্ডা",html);
  const body=document.getElementById("panelBody");
  body.querySelectorAll("[data-tab]").forEach(b=>b.onclick=async()=>{tab=b.dataset.tab;if(tab==="community")await refreshBoard();render();});
  body.querySelector("[data-refresh-board]")?.addEventListener("click",async()=>{boardStatus="তালিকা আপডেট হচ্ছে…";render();await refreshBoard();render();});
  body.querySelectorAll("[data-choice]").forEach(b=>b.onclick=()=>{const x=quizzes[qIndex%quizzes.length],ok=x[2][Number(b.dataset.choice)]===x[1],id="quiz-"+(qIndex%quizzes.length),n=ok?award(id+"-"+weekKey):0;body.querySelectorAll("[data-choice]").forEach(v=>v.disabled=true);body.querySelector("#rj-feedback").textContent=ok?"সঠিক উত্তর! "+(n?"+"+n+" স্থানীয় পয়েন্ট":"আগেই পয়েন্ট পেয়েছেন"):"সঠিক উত্তর: "+x[1];if(ok)awardOnline(id).then(msg=>{const f=body.querySelector("#rj-feedback");if(f)f.textContent+=" · "+msg;});});
  body.querySelector("[data-next=quiz]")?.addEventListener("click",()=>{qIndex++;render();});
  body.querySelector("[data-check-riddle]")?.addEventListener("click",()=>{const x=riddles[rIndex%riddles.length],v=body.querySelector("#rj-riddle-answer").value.trim().toLowerCase(),ok=v===x[1].toLowerCase(),id="riddle-"+(rIndex%riddles.length),n=ok?award(id+"-"+weekKey):0;body.querySelector("#rj-feedback").textContent=ok?"দারুণ! "+(n?"+"+n+" স্থানীয় পয়েন্ট":"আগেই স্থানীয় পয়েন্ট পেয়েছেন"):"আবার চেষ্টা করুন। উত্তর: "+x[1];if(ok)awardOnline(id).then(msg=>{const f=body.querySelector("#rj-feedback");if(f)f.textContent+=" · "+msg;});});
  body.querySelector("[data-next=riddle]")?.addEventListener("click",()=>{rIndex++;render();});
  body.querySelector("[data-spin]")?.addEventListener("click",()=>{body.querySelector("#rj-wheel-result").textContent=tasks[Math.floor(Math.random()*tasks.length)];});
  body.querySelector("[data-card]")?.addEventListener("click",async()=>{const name=body.querySelector("#rj-card-name").value.trim()||"প্রিয় বন্ধু",type=body.querySelector("#rj-card-type").value,msg=name+", "+type+"! তোমার দিনটি আনন্দ, ভালোবাসা ও সুন্দর মুহূর্তে ভরে উঠুক। — RASELJOY BD";body.querySelector("#rj-card-result").textContent=msg;try{await navigator.clipboard.writeText(msg);}catch{}});
  body.querySelector("[data-idea]")?.addEventListener("click",()=>{const v=body.querySelector("#rj-idea").value.trim();if(!v)return alert("আপনার আইডিয়া লিখুন।");data.ideas.push({text:v,at:Date.now()});save();body.querySelector("#rj-idea").value="";alert("এই ডিভাইসে আইডিয়া সংরক্ষিত হয়েছে।");});
 };
 render();
}
