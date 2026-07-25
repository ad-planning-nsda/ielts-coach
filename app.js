const $ = s => document.querySelector(s);
const views = ["homeView","sessionView","resultView"];
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const synth = window.speechSynthesis;

const questionBank = {
  work: {
    p1:["Do you work or are you a student?","What do you enjoy most about your work or studies?","What is one thing you would like to change about your workplace or study environment?"],
    p3:["How important is job satisfaction compared with salary?","What skills will workers need most in the future?","Should governments or employers have greater responsibility for workforce training?"]
  },
  hometown: {
    p1:["Where is your hometown?","What do you like most about your hometown?","Has your hometown changed much in recent years?"],
    p3:["Why do some people prefer living in large cities?","How can smaller cities attract more young professionals?","What problems can rapid urbanisation create?"]
  },
  technology: {
    p1:["How often do you use technology in your daily life?","Which piece of technology is most useful to you?","Is there any technology you find difficult to use?"],
    p3:["How has technology changed the way people communicate?","Do you think artificial intelligence will create more jobs or remove more jobs?","Should children have limits on their use of digital devices?"]
  },
  education: {
    p1:["What subject did you enjoy most at school?","Do you prefer studying alone or with others?","What skill would you like to learn in the future?"],
    p3:["What should schools teach besides academic subjects?","Is online learning as effective as classroom learning?","How can education systems prepare students for changing labour markets?"]
  },
  environment: {
    p1:["Do you spend much time outdoors?","What environmental issue is noticeable where you live?","Do you personally do anything to reduce waste?"],
    p3:["Who should take more responsibility for environmental protection: individuals, businesses, or governments?","How can cities become more environmentally friendly?","Why is it difficult to persuade people to change environmental habits?"]
  },
  society: {
    p1:["Do you often spend time with your neighbours?","What kind of community activities are common where you live?","Do you think people are less social than in the past?"],
    p3:["Why is trust important in a society?","How can communities support elderly people more effectively?","Do modern lifestyles make people more independent or more isolated?"]
  }
};

const cueCards = [
  {topic:"skill",title:"Describe a useful skill you learned.",points:["what the skill was","when and how you learned it","how you use it","why it has been useful to you"]},
  {topic:"person",title:"Describe a person who has influenced you positively.",points:["who the person is","how you know them","what qualities they have","how they influenced you"]},
  {topic:"place",title:"Describe a place you enjoy visiting.",points:["where it is","when you usually go there","what you do there","why you enjoy visiting it"]},
  {topic:"challenge",title:"Describe a difficult task you completed successfully.",points:["what the task was","why it was difficult","what you did","how you felt after completing it"]}
];

const mixedTopics = Object.keys(questionBank);
let state = {
  mode:null, topic:"mixed", part:"1", strict:true, questions:[], index:0, answers:[],
  currentTranscript:"", recognition:null, timerId:null, seconds:0, timingMode:null,
  currentQuestion:"", retryQuestion:null, sessionStart:null
};

function showView(id){views.forEach(v=>$("#"+v).classList.toggle("active",v===id));}
function fmt(sec){const m=Math.floor(sec/60).toString().padStart(2,"0");const s=(sec%60).toString().padStart(2,"0");return `${m}:${s}`;}
function random(arr){return arr[Math.floor(Math.random()*arr.length)]}
function topicKey(){return state.topic==="mixed"?random(mixedTopics):state.topic}
function speak(text){
  if(!synth) return;
  synth.cancel();
  const u=new SpeechSynthesisUtterance(text.replace(/\n/g," "));
  u.rate=.96;u.pitch=1;u.volume=1;
  const voices=synth.getVoices(); const preferred=voices.find(v=>/en-GB/i.test(v.lang))||voices.find(v=>/^en/i.test(v.lang));
  if(preferred) u.voice=preferred;
  synth.speak(u);
}
function setStatus(text, cls="idle"){const el=$("#statusPill");el.textContent=text;el.className=`status ${cls}`;}
function setTimer(sec=0){state.seconds=sec;$("#timer").textContent=fmt(Math.max(0,sec));}
function clearTimer(){clearInterval(state.timerId);state.timerId=null;}
function runCountdown(sec,onDone){
  clearTimer();setTimer(sec);
  state.timerId=setInterval(()=>{state.seconds--;$("#timer").textContent=fmt(Math.max(0,state.seconds));if(state.seconds<=0){clearTimer();onDone?.();}},1000);
}
function runCountup(){
  clearTimer();state.seconds=0;setTimer(0);
  state.timerId=setInterval(()=>{state.seconds++;$("#timer").textContent=fmt(state.seconds);},1000);
}

function buildQuestions(){
  const key=topicKey(), bank=questionBank[key];
  if(state.mode==="targeted"){
    if(state.part==="1") return bank.p1.map(q=>({part:1,q}));
    if(state.part==="3") return bank.p3.map(q=>({part:3,q}));
    const c=random(cueCards); return [{part:2,q:c.title,cue:c}];
  }
  if(state.mode==="interactive") return bank.p1.slice(0,2).map(q=>({part:1,q}));
  const c=random(cueCards);
  return [...bank.p1.slice(0,3).map(q=>({part:1,q})),{part:2,q:c.title,cue:c},...bank.p3.slice(0,3).map(q=>({part:3,q}))];
}

function startSession(mode, retryQuestion=null){
  state.mode=mode;state.topic=$("#topicSelect").value;state.part=$("#partSelect").value;state.strict=$("#strictMode").checked;
  state.answers=[];state.index=0;state.sessionStart=Date.now();state.retryQuestion=retryQuestion;
  state.questions=retryQuestion?[retryQuestion]:buildQuestions();
  showView("sessionView");
  $("#startBtn").disabled=false;$("#startBtn").textContent="Start";$("#speakBtn").disabled=true;$("#finishBtn").disabled=true;$("#replayBtn").disabled=true;
  $("#transcript").textContent="Your speech will appear here.";$("#transcript").classList.add("muted");
  $("#notesBox").value="";$("#notesBox").disabled=true;$("#cueCard").classList.add("hidden");
  $("#questionText").textContent=retryQuestion?"Press Start to retry the question.":"Press Start to begin.";
  $("#sessionTitle").textContent=retryQuestion?"Retry Practice":mode==="mock"?"Full Mock Test":mode==="interactive"?"Interactive Practice":"Targeted Practice";
  setStatus("Ready");setTimer(0);
}

function presentQuestion(){
  const item=state.questions[state.index]; if(!item){finishSession();return;}
  state.currentQuestion=item.q;state.currentTranscript="";
  $("#partBadge").textContent=`Part ${item.part}`;$("#questionText").textContent=item.q;$("#replayBtn").disabled=false;
  $("#transcript").textContent="Your speech will appear here.";$("#transcript").classList.add("muted");
  $("#cueCard").classList.add("hidden");$("#notesBox").disabled=true;$("#notesBox").value="";
  if(item.part===2){
    $("#cueCard").textContent=`${item.cue.title}\n\nYou should say:\n• ${item.cue.points.join("\n• ")}`;
    $("#cueCard").classList.remove("hidden");$("#notesBox").disabled=false;
    setStatus("Preparation: 1 minute","preparing");$("#speakBtn").disabled=true;$("#finishBtn").disabled=true;
    speak(`${item.q} You have one minute to prepare. You can make notes if you wish.`);
    runCountdown(60,()=>{setStatus("Speak now","idle");$("#speakBtn").disabled=false;speak("Please begin speaking now.");});
  } else {
    setStatus("Question asked","idle");$("#speakBtn").disabled=false;$("#finishBtn").disabled=true;
    speak(item.q);
  }
}

function makeRecognition(){
  if(!SR){alert("Speech recognition is not supported in this browser. Use Chrome or Edge.");return null;}
  const r=new SR();r.lang="en-GB";r.continuous=true;r.interimResults=true;
  let finalText="";
  r.onresult=e=>{
    let interim="";
    for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal)finalText+=t+" ";else interim+=t;}
    state.currentTranscript=(finalText+interim).trim();
    const box=$("#transcript");
    box.textContent=$("#hideTranscript").checked&&setStatus? "Transcript hidden while speaking." : (state.currentTranscript||"Listening...");
    box.classList.remove("muted");
  };
  r.onerror=e=>{setStatus(`Mic error: ${e.error}`,"idle");};
  r.onend=()=>{if($("#statusPill").classList.contains("listening")){try{r.start()}catch{}}};
  return r;
}

function startAnswer(){
  state.recognition=makeRecognition(); if(!state.recognition)return;
  state.currentTranscript="";
  try{state.recognition.start()}catch{}
  setStatus("Listening","listening");$("#speakBtn").disabled=true;$("#finishBtn").disabled=false;
  runCountup();
}
function stopRecognition(){if(state.recognition){try{state.recognition.onend=null;state.recognition.stop()}catch{} state.recognition=null;}}
function adaptiveFollowup(answer){
  const t=answer.toLowerCase();
  if(/work|job|office|career/.test(t)) return "You mentioned work or career. What do you think makes a workplace genuinely satisfying?";
  if(/technology|ai|computer|internet/.test(t)) return "You mentioned technology. Do you think people depend on technology too much nowadays?";
  if(/family|parent|friend|people/.test(t)) return "You mentioned other people. How important are personal relationships in shaping our decisions?";
  if(/learn|study|education|school|university/.test(t)) return "You mentioned learning or education. What changes would improve the way people learn today?";
  if(/city|village|hometown|place/.test(t)) return "You mentioned a place. Why do people become emotionally attached to certain places?";
  return "Could you explain why this matters to you and give a specific example?";
}
function finishAnswer(){
  const duration=state.seconds;clearTimer();stopRecognition();
  const answer=state.currentTranscript.trim()||"(No transcript captured)";
  state.answers.push({question:state.currentQuestion,answer,duration,part:state.questions[state.index].part});
  setStatus("Answer saved","idle");$("#finishBtn").disabled=true;
  if(state.mode==="interactive" && state.questions.length<5 && !state.retryQuestion){
    state.questions.push({part:state.questions[state.index].part===1?3:3,q:adaptiveFollowup(answer)});
  }
  state.index++;
  if(state.index>=state.questions.length){finishSession();}else{setTimeout(presentQuestion,400);}
}
function tokenize(t){return (t.toLowerCase().match(/[a-z']+/g)||[])}
function analyse(){
  const joined=state.answers.map(a=>a.answer).join(" ");
  const words=tokenize(joined), total=words.length, secs=state.answers.reduce((s,a)=>s+a.duration,0)||1, wpm=Math.round(total/(secs/60));
  const fillerWords=["um","uh","actually","basically","like","you know","i mean"];
  let fillers=0;const lower=joined.toLowerCase();fillerWords.forEach(f=>{fillers+=(lower.match(new RegExp(`\\b${f.replace(" ","\\s+")}\\b`,"g"))||[]).length});
  const unique=new Set(words).size;const ttr=total?unique/total:0;
  const connectors=(lower.match(/\b(because|however|although|therefore|for example|for instance|while|whereas|so that|in addition|on the other hand)\b/g)||[]).length;
  const grammarPatterns=[
    [/\bhe go\b|\bshe go\b|\bit go\b/g,"Check third-person -s."],
    [/\bpeople is\b/g,"Use “people are”."],
    [/\bshould provides\b|\bcan provides\b|\bmust provides\b/g,"Use base verb after modal verbs."],
    [/\bmore better\b|\bmore easier\b/g,"Avoid double comparatives."],
    [/\bi am agree\b/g,"Say “I agree”."]
  ];
  let grammarFlags=0;const grammarNotes=[];grammarPatterns.forEach(([re,msg])=>{const m=lower.match(re);if(m){grammarFlags+=m.length;grammarNotes.push(msg)}});
  const fluency = Math.max(5, Math.min(8, 6.5 + (wpm>=105&&wpm<=165?.5:0) - (fillers>Math.max(4,total/35)?.5:0)));
  const lexical = Math.max(5, Math.min(8, 6 + (ttr>.55?.5:0)+(total>180?.5:0)));
  const grammar = Math.max(5, Math.min(8, 6.5 + (connectors>=4?.5:0) - (grammarFlags>=3?.5:0)));
  const pronunciation = 6.5; // browser transcript cannot truly score pronunciation reliably
  const overall=Math.round(((fluency+lexical+grammar+pronunciation)/4)*2)/2;
  const obs=[];
  if(wpm<90)obs.push("Your speaking rate was quite slow. Practise extending answers without long pauses.");
  else if(wpm>180)obs.push("Your speaking rate was very fast. Slow slightly so ideas remain clear.");
  else obs.push("Your speaking rate was within a generally workable conversational range.");
  if(fillers>5)obs.push(`You used ${fillers} filler expressions. Replace some fillers with a brief silent pause.`);
  else obs.push("Filler use was relatively controlled in the captured transcript.");
  if(ttr<.45)obs.push("Vocabulary repetition appears relatively high. Rephrase key ideas instead of repeating the same words.");
  else obs.push("Vocabulary variety was reasonably broad for this sample.");
  if(grammarNotes.length)obs.push(grammarNotes.join(" "));
  else obs.push("No common rule-based grammar pattern was strongly flagged in the transcript.");
  obs.push("Pronunciation is not directly band-scored here because browser speech recognition does not reliably measure IELTS pronunciation features.");
  return {total,wpm,fillers,grammarFlags,fluency,lexical,grammar,pronunciation,overall,obs};
}
function finishSession(){
  clearTimer();stopRecognition();synth?.cancel();
  const result=analyse();
  $("#overallBand").textContent=result.overall.toFixed(1);$("#wpm").textContent=result.wpm;$("#fillers").textContent=result.fillers;$("#grammarFlags").textContent=result.grammarFlags;
  const scores=[["Fluency & Coherence",result.fluency],["Lexical Resource",result.lexical],["Grammar",result.grammar],["Pronunciation*",result.pronunciation]];
  $("#criterionScores").innerHTML=scores.map(([n,s])=>`<div class="score-row"><div><strong>${n}</strong><div class="bar"><span style="width:${s/9*100}%"></span></div></div><strong>${s.toFixed(1)}</strong></div>`).join("");
  $("#observations").innerHTML=result.obs.map(x=>`<div class="feedback-item">${escapeHtml(x)}</div>`).join("");
  $("#answerReview").innerHTML=state.answers.map((a,i)=>`<div class="review-item"><div class="q">${i+1}. ${escapeHtml(a.question)}</div><div class="a">${escapeHtml(a.answer)}</div><small>${fmt(a.duration)} · Part ${a.part}</small></div>`).join("");
  const last=state.answers[state.answers.length-1];
  $("#retryBtn").disabled=!last;
  $("#retryBtn").onclick=()=>startSession("targeted",{part:last.part,q:last.question});
  saveSession(result);renderHistory();showView("resultView");
}
function saveSession(result){
  if(state.retryQuestion)return;
  const history=JSON.parse(localStorage.getItem("ieltsSessions")||"[]");
  history.unshift({date:new Date().toISOString(),mode:state.mode,topic:state.topic,band:result.overall,answers:state.answers.length,wpm:result.wpm});
  localStorage.setItem("ieltsSessions",JSON.stringify(history.slice(0,30)));
}
function renderHistory(){
  const h=JSON.parse(localStorage.getItem("ieltsSessions")||"[]");
  $("#sessionCount").textContent=h.length;
  $("#bestBand").textContent=h.length?Math.max(...h.map(x=>x.band)).toFixed(1):"—";
  $("#lastPractice").textContent=h.length?new Date(h[0].date).toLocaleDateString():"—";
  $("#historyList").classList.toggle("empty",!h.length);
  $("#historyList").innerHTML=h.length?h.slice(0,8).map(x=>`<div class="history-item"><div><strong>${titleCase(x.mode)} · ${x.topic==="mixed"?"Mixed":titleCase(x.topic)}</strong><small>${new Date(x.date).toLocaleString()} · ${x.answers} answers · ${x.wpm} WPM</small></div><span class="badge">${x.band.toFixed(1)}</span></div>`).join(""):"No sessions yet.";
}
function titleCase(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]))}

document.querySelectorAll(".mode-card").forEach(b=>b.addEventListener("click",()=>startSession(b.dataset.mode)));
$("#startBtn").addEventListener("click",()=>{$("#startBtn").disabled=true;presentQuestion();});
$("#speakBtn").addEventListener("click",startAnswer);
$("#finishBtn").addEventListener("click",finishAnswer);
$("#replayBtn").addEventListener("click",()=>speak(state.currentQuestion));
$("#exitBtn").addEventListener("click",()=>{clearTimer();stopRecognition();synth?.cancel();showView("homeView");renderHistory();});
$("#homeBtn").addEventListener("click",()=>{showView("homeView");renderHistory();});
$("#newSessionBtn").addEventListener("click",()=>{showView("homeView");renderHistory();});
$("#clearHistory").addEventListener("click",()=>{if(confirm("Clear all saved practice history?")){localStorage.removeItem("ieltsSessions");renderHistory();}});
$("#themeBtn").addEventListener("click",()=>document.body.classList.toggle("dark"));
$("#hideTranscript").addEventListener("change",()=>{if(!$("#hideTranscript").checked && state.currentTranscript)$("#transcript").textContent=state.currentTranscript;});

renderHistory();
