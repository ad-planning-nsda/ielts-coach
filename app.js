const $ = s => document.querySelector(s);
const views = ["homeView","sessionView","resultView","resourcesView"];
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const synth = window.speechSynthesis;

const questionBank = {
  work: {
    p1:["Do you work or are you a student?","What do you enjoy most about your work or studies?","What is one thing you would like to change about your workplace or study environment?","Do you prefer working in a team or by yourself?"],
    p3:["How important is job satisfaction compared with salary?","What skills will workers need most in the future?","Should governments or employers have greater responsibility for workforce training?","How is remote working changing traditional office culture?"]
  },
  hometown: {
    p1:["Where is your hometown?","What do you like most about your hometown?","Has your hometown changed much in recent years?","Would you like to live there in the future?"],
    p3:["Why do some people prefer living in large cities?","How can smaller cities attract more young professionals?","What problems can rapid urbanisation create?","Should governments limit the growth of big cities?"]
  },
  technology: {
    p1:["How often do you use technology in your daily life?","Which piece of technology is most useful to you?","Is there any technology you find difficult to use?","Did you use much technology as a child?"],
    p3:["How has technology changed the way people communicate?","Do you think artificial intelligence will create more jobs or remove more jobs?","Should children have limits on their use of digital devices?","What are the risks of relying too heavily on technology?"]
  },
  education: {
    p1:["What subject did you enjoy most at school?","Do you prefer studying alone or with others?","What skill would you like to learn in the future?","Was there a teacher who influenced you a lot?"],
    p3:["What should schools teach besides academic subjects?","Is online learning as effective as classroom learning?","How can education systems prepare students for changing labour markets?","Should university education be free for everyone?"]
  },
  environment: {
    p1:["Do you spend much time outdoors?","What environmental issue is noticeable where you live?","Do you personally do anything to reduce waste?","Do you think your country values the environment?"],
    p3:["Who should take more responsibility for environmental protection: individuals, businesses, or governments?","How can cities become more environmentally friendly?","Why is it difficult to persuade people to change environmental habits?","Should flying and driving be taxed more to protect the environment?"]
  },
  society: {
    p1:["Do you often spend time with your neighbours?","What kind of community activities are common where you live?","Do you think people are less social than in the past?","How do people in your country usually relax?"],
    p3:["Why is trust important in a society?","How can communities support elderly people more effectively?","Do modern lifestyles make people more independent or more isolated?","Is social media strengthening or weakening real communities?"]
  },
  family: {
    p1:["How many people are in your family?","Who are you closest to in your family?","What activities do you enjoy doing with your family?","Has your relationship with your family changed as you've grown older?"],
    p3:["How are family structures changing in modern society?","Should adult children be responsible for supporting their elderly parents?","What are the advantages and disadvantages of large families?","How does family influence a person's values?"]
  },
  food: {
    p1:["What kind of food do you like?","Do you prefer cooking at home or eating out?","Did you learn to cook from anyone in particular?","Has your diet changed in recent years?"],
    p3:["How have eating habits changed in your country over the last few decades?","Should governments regulate unhealthy food advertising?","What are the environmental impacts of food production and transport?","Why do food trends spread so quickly nowadays?"]
  },
  travel: {
    p1:["Do you enjoy travelling?","What was the last place you visited?","Do you prefer travelling alone or with others?","What kind of holiday do you like best?"],
    p3:["How has tourism changed local communities in popular destinations?","What are the benefits and drawbacks of mass tourism?","Do you think space or long-distance travel will become common in the future?","How can tourism be made more sustainable?"]
  },
  health: {
    p1:["What do you do to stay healthy?","Do you get enough sleep most nights?","How do you usually deal with stress?","Did you do much exercise as a child?"],
    p3:["Whose responsibility is it to keep the population healthy?","How can workplaces do more to protect employee wellbeing?","Why has mental health become a bigger topic of public discussion?","Should healthy lifestyles be encouraged through taxation or law?"]
  },
  sports: {
    p1:["Do you play or watch any sports?","What sport did you enjoy as a child?","Do you prefer team sports or individual sports?","Is sport a popular topic of conversation among your friends?"],
    p3:["Why do some countries invest heavily in professional sports?","Should schools give more time to physical education?","How has technology changed the way people watch sports?","Do professional athletes deserve their high salaries?"]
  },
  media: {
    p1:["How do you usually get your news?","Do you spend much time on social media?","What kind of TV shows or films do you enjoy?","Do you trust the information you see online?"],
    p3:["How has social media changed the way people form opinions?","Should there be stricter regulation of online content?","What responsibility do media companies have for misinformation?","How might news consumption change in the next decade?"]
  },
  shopping: {
    p1:["Do you enjoy shopping?","Do you prefer shopping online or in physical stores?","How often do you buy new clothes?","Do you plan purchases in advance or buy on impulse?"],
    p3:["How has online shopping changed local businesses?","Should advertising aimed at children be restricted?","What drives consumer culture in modern societies?","Is it possible to shop in a more environmentally responsible way?"]
  },
  nature: {
    p1:["Do you enjoy spending time in nature?","Is there much green space near where you live?","Did you learn about nature or animals as a child?","Would you like to live somewhere closer to nature?"],
    p3:["Why is biodiversity important for the planet?","Should wild areas be protected even if it limits economic development?","How can cities better integrate green spaces?","What role should individuals play in protecting natural habitats?"]
  }
};

const cueCards = [
  {topic:"skill",title:"Describe a useful skill you learned.",points:["what the skill was","when and how you learned it","how you use it","why it has been useful to you"]},
  {topic:"person",title:"Describe a person who has influenced you positively.",points:["who the person is","how you know them","what qualities they have","how they influenced you"]},
  {topic:"place",title:"Describe a place you enjoy visiting.",points:["where it is","when you usually go there","what you do there","why you enjoy visiting it"]},
  {topic:"challenge",title:"Describe a difficult task you completed successfully.",points:["what the task was","why it was difficult","what you did","how you felt after completing it"]},
  {topic:"event",title:"Describe a memorable event you attended.",points:["what the event was","when and where it happened","who you were with","why it was memorable"]},
  {topic:"object",title:"Describe an object you use often.",points:["what the object is","where you got it","how you use it","why it is important to you"]},
  {topic:"media",title:"Describe a book, film, or show you enjoyed.",points:["what it was about","when you first saw or read it","why you liked it","who you would recommend it to"]},
  {topic:"journey",title:"Describe a journey that did not go as planned.",points:["where you were going","what happened during the journey","how you dealt with it","how you felt afterwards"]},
  {topic:"achievement",title:"Describe an achievement you are proud of.",points:["what you achieved","how you achieved it","how long it took","why you are proud of it"]},
  {topic:"decision",title:"Describe an important decision you made.",points:["what the decision was","what the alternatives were","why you chose this option","whether you would decide the same way again"]}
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
  $("#progressBadge").textContent=`Question 1 of ${state.questions.length}`;
  $("#progressFill").style.width="0%";
}

function presentQuestion(){
  const item=state.questions[state.index]; if(!item){finishSession();return;}
  state.currentQuestion=item.q;state.currentTranscript="";
  $("#partBadge").textContent=`Part ${item.part}`;$("#questionText").textContent=item.q;
  $("#replayBtn").disabled=state.strict;
  $("#replayBtn").title=state.strict?"Disabled in strict examiner mode — real examiners do not repeat questions.":"";
  $("#progressBadge").textContent=`Question ${state.index+1} of ${state.questions.length}`;
  $("#progressFill").style.width=`${Math.round(((state.index)/state.questions.length)*100)}%`;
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
  const part=state.questions[state.index]?.part;
  if(part===2){
    runCountdown(120,()=>{setStatus("Time's up — wrapping up","idle");finishAnswer();});
  } else {
    runCountup();
  }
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
  const part=state.questions[state.index]?.part;
  const duration=part===2?(120-Math.max(0,state.seconds)):state.seconds;
  clearTimer();stopRecognition();
  const raw=state.currentTranscript.trim();
  const spoken=tokenize(raw).length>=2; // require at least a couple of real words to count as an attempt
  const answer=raw||"(No transcript captured)";
  state.answers.push({question:state.currentQuestion,answer,spoken,duration,part:state.questions[state.index].part});
  setStatus("Answer saved","idle");$("#finishBtn").disabled=true;
  if(state.mode==="interactive" && state.questions.length<5 && !state.retryQuestion){
    state.questions.push({part:state.questions[state.index].part===1?3:3,q:adaptiveFollowup(answer)});
  }
  state.index++;
  if(state.index>=state.questions.length){finishSession();}else{setTimeout(presentQuestion,400);}
}
function tokenize(t){return (t.toLowerCase().match(/[a-z']+/g)||[])}
function clamp(n,lo,hi){return Math.max(lo,Math.min(hi,n))}
function analyse(){
  const answers=state.answers;
  const emptyCount=answers.filter(a=>!a.spoken).length;
  const emptyRatio=answers.length?emptyCount/answers.length:1;
  const spokenAnswers=answers.filter(a=>a.spoken);
  const joined=spokenAnswers.map(a=>a.answer).join(" "); // placeholder text for silent answers is never included here
  const words=tokenize(joined), total=words.length;
  const spokenSecs=spokenAnswers.reduce((s,a)=>s+a.duration,0);
  const wpm=(total&&spokenSecs)?Math.round(total/(spokenSecs/60)):0;

  if(spokenAnswers.length===0){
    return {total:0,wpm:0,fillers:0,grammarFlags:0,fluency:0,lexical:0,grammar:0,pronunciation:0,overall:0,noSpeech:true,
      obs:["No speech was captured for any answer in this session, so a band score cannot be estimated.",
           "Check that microphone access is allowed for this site, speak clearly after pressing \"Start Answer\", and confirm the transcript box is showing your words before finishing an answer.",
           "A real examiner would record this as a non-attempt, which scores at the very bottom of the scale — try the session again with the microphone active."]};
  }

  const fillerWords=["um","uh","actually","basically","like","you know","i mean"];
  let fillers=0;const lower=joined.toLowerCase();fillerWords.forEach(f=>{fillers+=(lower.match(new RegExp(`\\b${f.replace(" ","\\s+")}\\b`,"g"))||[]).length});
  const fillerRatio=total?fillers/total:0;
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
  const flagsPer100=total?grammarFlags/(total/100):0;
  const avgWordsPerAnswer=spokenAnswers.length?total/spokenAnswers.length:0;

  // Each criterion starts from a neutral midpoint and moves up or down on real evidence.
  // Short/empty answers and thin evidence pull scores toward the bottom, not a hidden floor —
  // and answers with no genuine speech now correctly count toward emptyRatio.
  let fluency=5
    + (wpm>=110&&wpm<=170?1:wpm>=90&&wpm<190?0:-1.5)
    - (fillerRatio>0.08?1.5:fillerRatio>0.04?0.5:0)
    - (avgWordsPerAnswer<12?2.5:avgWordsPerAnswer<25?1:0)
    - emptyRatio*6;
  let lexical=5
    + (ttr>0.6?1.5:ttr>0.45?0.5:-0.5)
    + (total>250?1:total>120?0.5:total<30?-1.5:0)
    - emptyRatio*6;
  let grammar=5
    + (connectors>=4?1:connectors>=2?0.5:0)
    - (flagsPer100>=6?1.5:flagsPer100>=2?0.5:0)
    - (avgWordsPerAnswer<12?1.5:0)
    - emptyRatio*6;
  // Pronunciation can't be judged from a transcript; keep it a flat, honest placeholder
  // that still collapses toward zero when there's essentially nothing to listen to.
  let pronunciation=6.5-emptyRatio*6;

  fluency=clamp(fluency,0,9);lexical=clamp(lexical,0,9);grammar=clamp(grammar,0,9);pronunciation=clamp(pronunciation,0,9);
  const overall=Math.round(((fluency+lexical+grammar+pronunciation)/4)*2)/2;

  const obs=[];
  if(emptyCount>0)obs.push(`${emptyCount} of ${answers.length} question${answers.length===1?"":"s"} had no captured speech at all. In a real test, silence on a question lowers your score sharply — this pulls every criterion down here too.`);
  if(avgWordsPerAnswer<12&&emptyCount<answers.length)obs.push("Your answers were quite short on average. Aim to extend responses with a reason or example rather than a one-line answer.");
  if(wpm && wpm<90)obs.push("Your speaking rate was quite slow. Practise extending answers without long pauses.");
  else if(wpm>180)obs.push("Your speaking rate was very fast. Slow slightly so ideas remain clear.");
  else if(wpm)obs.push("Your speaking rate was within a generally workable conversational range.");
  if(fillers>5)obs.push(`You used ${fillers} filler expressions. Replace some fillers with a brief silent pause.`);
  else if(total>20)obs.push("Filler use was relatively controlled in the captured transcript.");
  if(total>20){
    if(ttr<.45)obs.push("Vocabulary repetition appears relatively high. Rephrase key ideas instead of repeating the same words.");
    else obs.push("Vocabulary variety was reasonably broad for this sample.");
  }
  if(grammarNotes.length)obs.push(grammarNotes.join(" "));
  else if(total>20)obs.push("No common rule-based grammar pattern was strongly flagged in the transcript.");
  obs.push("Pronunciation is not directly band-scored here because browser speech recognition does not reliably measure IELTS pronunciation features.");
  return {total,wpm,fillers,grammarFlags,fluency,lexical,grammar,pronunciation,overall,noSpeech:false,obs};
}
function finishSession(){
  clearTimer();stopRecognition();synth?.cancel();
  $("#progressFill").style.width="100%";
  const result=analyse();
  $("#overallBand").textContent=result.noSpeech?"N/A":result.overall.toFixed(1);$("#wpm").textContent=result.wpm;$("#fillers").textContent=result.fillers;$("#grammarFlags").textContent=result.grammarFlags;
  const scores=[["Fluency & Coherence",result.fluency],["Lexical Resource",result.lexical],["Grammar",result.grammar],["Pronunciation*",result.pronunciation]];
  $("#criterionScores").innerHTML=scores.map(([n,s])=>`<div class="score-row"><div><strong>${n}</strong><div class="bar"><span style="width:${s/9*100}%"></span></div></div><strong>${result.noSpeech?"—":s.toFixed(1)}</strong></div>`).join("");
  $("#observations").innerHTML=result.obs.map(x=>`<div class="feedback-item">${escapeHtml(x)}</div>`).join("");
  $("#answerReview").innerHTML=state.answers.map((a,i)=>`<div class="review-item"><div class="q">${i+1}. ${escapeHtml(a.question)}</div><div class="a">${escapeHtml(a.answer)}</div><small>${fmt(a.duration)} · Part ${a.part}</small></div>`).join("");
  const last=state.answers[state.answers.length-1];
  $("#retryBtn").disabled=!last;
  $("#retryBtn").onclick=()=>startSession("targeted",{part:last.part,q:last.question});
  const modeLabel=state.retryQuestion?"Retry Practice":state.mode==="mock"?"Full Mock Test":state.mode==="interactive"?"Interactive Practice":"Targeted Practice";
  $("#printMeta").textContent=`${modeLabel} · ${state.topic==="mixed"?"Mixed topics":titleCase(state.topic)} · ${new Date().toLocaleString()}`;
  saveSession(result);renderHistory();showView("resultView");
}
function saveSession(result){
  if(state.retryQuestion||result.noSpeech)return;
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

const languageGroups=[
  {name:"Giving an opinion",items:["In my view, …","As far as I'm concerned, …","I'd say that …","Personally, I lean towards …"]},
  {name:"Adding a reason or example",items:["This is mainly because …","For instance, …","A good example of this is …","One reason for this is …"]},
  {name:"Contrasting ideas",items:["On the other hand, …","Having said that, …","Although … , …","Unlike in the past, …"]},
  {name:"Buying thinking time",items:["That's an interesting question — let me think.","I've never really thought about that, but …","Well, it depends on the situation, but …"]},
  {name:"Sequencing a story (Part 2)",items:["It all started when …","At first, …","Eventually, …","Looking back, …"]}
];
const vocabByTopic={
  work:["career progression","work–life balance","a demanding role","hands-on experience","meet a deadline"],
  hometown:["a close-knit community","undergone rapid development","on the outskirts of","a change of scenery"],
  technology:["cutting-edge","streamline everyday tasks","become reliant on","a digital detox"],
  education:["a steep learning curve","hands-on learning","broaden your horizons","rote learning"],
  environment:["carbon footprint","single-use plastics","renewable energy","raise awareness"],
  society:["a sense of belonging","social cohesion","generational gap","give back to the community"],
  family:["a close bond","extended family","generational differences","lead by example"],
  food:["an acquired taste","home-cooked meal","a balanced diet","comfort food"],
  travel:["off the beaten track","broaden your perspective","a whirlwind trip","culture shock"],
  health:["a sedentary lifestyle","unwind after work","preventive care","burnout"],
  sports:["stay in shape","a competitive edge","team spirit","push your limits"],
  media:["go viral","filter bubble","fact-check","binge-watch"],
  shopping:["an impulse buy","window shopping","a bargain","conscious consumer"],
  nature:["untouched wilderness","in harmony with nature","a breath of fresh air","biodiversity"]
};
const bandGuide=[
  ["Band 8–9","Speaks fluently with only very occasional hesitation, uses a wide and precise vocabulary, and produces accurate, varied grammar almost naturally."],
  ["Band 6–7","Speaks with some hesitation but keeps going, uses a reasonably wide vocabulary with occasional imprecise word choices, and mixes simple and complex sentences with some errors."],
  ["Band 4–5","Speaks with noticeable pauses and limited range, relies on basic vocabulary and repetition, and makes frequent grammar errors that sometimes affect clarity."],
  ["Below Band 4","Struggles to sustain speech, has a very limited vocabulary, and grammar errors often make meaning difficult to follow."]
];
const externalLinks=[
  {title:"IELTS Official Site",domain:"ielts.org",url:"https://www.ielts.org/",desc:"The organisation jointly run by the British Council, IDP, and Cambridge — test dates, format, and official guidance."},
  {title:"Free IELTS Speaking Practice Test",domain:"takeielts.britishcouncil.org",url:"https://takeielts.britishcouncil.org/take-ielts/prepare/free-ielts-english-practice-tests/speaking",desc:"Official British Council sample Speaking test with example audio for all three parts."},
  {title:"British Council LearnEnglish — IELTS Preparation",domain:"learnenglish.britishcouncil.org",url:"https://learnenglish.britishcouncil.org/ielts-preparation",desc:"Free structured lessons and practice activities across all four IELTS skills."},
  {title:"IDP IELTS Prepare Hub",domain:"ielts.idp.com",url:"https://ielts.idp.com/prepare",desc:"Articles, videos, and practice tests from one of the official IELTS test partners."}
];
function renderResources(){
  $("#languageGroups").innerHTML=languageGroups.map(g=>`<div class="res-card"><strong>${escapeHtml(g.name)}</strong><ul>${g.items.map(i=>`<li>${escapeHtml(i)}</li>`).join("")}</ul></div>`).join("");
  const topics=Object.keys(vocabByTopic);
  $("#vocabGrid").innerHTML=`<div class="vocab-topics" id="vocabTopics">${topics.map((t,i)=>`<button type="button" class="vocab-topic-btn${i===0?" active":""}" data-topic="${t}">${titleCase(t)}</button>`).join("")}</div><div class="res-card" id="vocabWords"><ul>${vocabByTopic[topics[0]].map(w=>`<li>${escapeHtml(w)}</li>`).join("")}</ul></div>`;
  $("#vocabTopics").addEventListener("click",e=>{
    const btn=e.target.closest(".vocab-topic-btn"); if(!btn)return;
    $("#vocabTopics").querySelectorAll(".vocab-topic-btn").forEach(b=>b.classList.toggle("active",b===btn));
    $("#vocabWords").innerHTML=`<ul>${vocabByTopic[btn.dataset.topic].map(w=>`<li>${escapeHtml(w)}</li>`).join("")}</ul>`;
  });
  $("#bandGuide").innerHTML=bandGuide.map(([n,d])=>`<div class="feedback-item"><strong>${n}</strong> — ${escapeHtml(d)}</div>`).join("");
  $("#linksGrid").innerHTML=externalLinks.map(l=>`<a class="link-card" href="${l.url}" target="_blank" rel="noopener"><strong>${escapeHtml(l.title)}</strong><small>${escapeHtml(l.domain)}</small><p>${escapeHtml(l.desc)}</p></a>`).join("");
}
renderResources();

$("#navHome").addEventListener("click",()=>{showView("homeView");renderHistory();$("#navHome").classList.add("active");$("#navResources").classList.remove("active");});
$("#navResources").addEventListener("click",()=>{showView("resourcesView");$("#navResources").classList.add("active");$("#navHome").classList.remove("active");});
$("#resourceTabs").addEventListener("click",e=>{
  const btn=e.target.closest(".tab"); if(!btn)return;
  $("#resourceTabs").querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b===btn));
  document.querySelectorAll(".res-panel").forEach(p=>p.classList.toggle("hidden",p.dataset.panel!==btn.dataset.tab));
});
$("#printBtn").addEventListener("click",()=>window.print());

document.querySelectorAll(".mode-card").forEach(b=>b.addEventListener("click",()=>startSession(b.dataset.mode)));
$("#startBtn").addEventListener("click",()=>{$("#startBtn").disabled=true;presentQuestion();});
$("#speakBtn").addEventListener("click",startAnswer);
$("#finishBtn").addEventListener("click",finishAnswer);
$("#replayBtn").addEventListener("click",()=>speak(state.currentQuestion));
function goHome(){showView("homeView");renderHistory();$("#navHome").classList.add("active");$("#navResources").classList.remove("active");}
$("#exitBtn").addEventListener("click",()=>{clearTimer();stopRecognition();synth?.cancel();goHome();});
$("#homeBtn").addEventListener("click",goHome);
$("#newSessionBtn").addEventListener("click",goHome);
$("#clearHistory").addEventListener("click",()=>{if(confirm("Clear all saved practice history?")){localStorage.removeItem("ieltsSessions");renderHistory();}});
$("#themeBtn").addEventListener("click",()=>document.body.classList.toggle("dark"));
$("#hideTranscript").addEventListener("change",()=>{if(!$("#hideTranscript").checked && state.currentTranscript)$("#transcript").textContent=state.currentTranscript;});

renderHistory();
