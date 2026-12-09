/*!
 * 월간코딩 오픽·AI면접 연습기 (https://www.codingmonthly.com)
 * 녹음과 분석은 모두 방문자 브라우저에서 이뤄집니다. 녹음 파일은 서버로 보내지 않습니다.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.MCInterview = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // =====================================================================
  // 질문 데이터 (월간코딩이 유형을 참고해 직접 만든 연습용 질문)
  // =====================================================================

  var OPIC_TOPICS = [
    { key: "home", label: "사는 곳(집)",
      describe: "Tell me about the place where you live. What does it look like, and how many rooms does it have? Describe it in as much detail as you can.",
      routine: "What do you usually do at home on weekdays and on weekends? Walk me through a typical day at your place.",
      past: "Tell me about a time something changed in your home. Maybe you moved, redecorated, or bought new furniture. What happened, and how did you feel about it?" },
    { key: "neighborhood", label: "동네",
      describe: "Describe your neighborhood. Where is it, and what kinds of places and people can I find there?",
      routine: "What do you usually do in your neighborhood? Tell me about the places you often go to and why.",
      past: "Tell me how your neighborhood has changed since you first moved there. Give me a specific example of something that is different now." },
    { key: "cafe", label: "카페 가기",
      describe: "You said you like going to cafes. Describe your favorite cafe. Where is it, what does it look like, and why do you like it?",
      routine: "When do you usually go to cafes, and who do you go with? What do you normally order and do there?",
      past: "Tell me about a memorable experience you had at a cafe. When was it, who were you with, and what happened?" },
    { key: "movies", label: "영화 보기",
      describe: "You indicated that you enjoy watching movies. What kinds of movies do you like, and who are some of your favorite actors?",
      routine: "Tell me about the last time you went to the movies. What do you usually do before and after watching a movie?",
      past: "Tell me about a movie that left a strong impression on you. What was the story, and why do you still remember it?" },
    { key: "music", label: "음악 감상",
      describe: "You said you enjoy listening to music. What kind of music do you like, and who are your favorite singers or musicians?",
      routine: "When and where do you usually listen to music? What devices do you use to listen to it?",
      past: "Tell me how your taste in music has changed over the years. What did you listen to when you were younger, and what do you listen to now?" },
    { key: "park", label: "공원 가기",
      describe: "Describe a park you often go to. Where is it, and what does it look like?",
      routine: "What do you usually do when you go to the park? Who do you go with, and how often do you go?",
      past: "Tell me about a special or unexpected thing that happened while you were at a park. Give me as many details as possible." },
    { key: "travel", label: "해외여행",
      describe: "You indicated that you like traveling abroad. Tell me about a country you have visited. What is it like, and what are the people like?",
      routine: "What do you usually do to get ready before you go on an overseas trip? Tell me about your preparation step by step.",
      past: "Tell me about a memorable trip abroad. Where did you go, who did you go with, and what happened that made it so special?" },
    { key: "domestic", label: "국내여행",
      describe: "Tell me about a place in your country that you like to visit. Where is it, and what is special about it?",
      routine: "When you take a trip within your country, what do you usually do? Where do you stay and what do you eat?",
      past: "Tell me about your first domestic trip that you can remember. Where did you go, and what did you do there?" },
    { key: "walking", label: "걷기·조깅",
      describe: "You said you go walking or jogging. Where do you usually go, and what is that place like?",
      routine: "Tell me about your walking or jogging routine. When do you do it, how long, and what do you do before and after?",
      past: "Tell me about a time something memorable or unexpected happened while you were walking or jogging." },
    { key: "cooking", label: "요리하기",
      describe: "You said you like cooking. What dishes are you good at making, and what ingredients do you usually use?",
      routine: "Tell me how you usually make one of your favorite dishes. Explain the steps from start to finish.",
      past: "Tell me about a time when your cooking did not go as planned. What went wrong, and how did you deal with it?" },
    { key: "shopping", label: "쇼핑",
      describe: "Describe a store or shopping area you often visit. What does it look like, and what can you buy there?",
      routine: "How do you usually shop? Do you prefer shopping online or in person, and why?",
      past: "Tell me about a time you bought something and had a problem with it. What happened, and how was it resolved?" },
  ];

  // 돌발: 서베이에서 고르지 않은 주제
  var OPIC_UNEXPECTED = [
    { topic: "기술", q: "Tell me about a piece of technology that you use every day. How does it help you, and how has it changed over the past few years?" },
    { topic: "재활용", q: "Tell me about how people recycle in your country. What items do they separate, and what is the process like?" },
    { topic: "은행", q: "Describe a bank you usually go to. What does it look like inside, and what do you usually do there?" },
    { topic: "날씨·계절", q: "Describe the weather in your country. How is it different from season to season, and which season do you like best?" },
    { topic: "교통", q: "How do you usually get around your city? Tell me about the public transportation you use and what you think of it." },
    { topic: "명절", q: "Tell me about a holiday that people in your country celebrate. What do people usually do on that day?" },
    { topic: "건강", q: "What do people in your country do to stay healthy? Tell me about some of the things you do for your health." },
    { topic: "가전제품", q: "Tell me about the home appliances you use often. Which one is the most useful, and why?" },
    { topic: "식당", q: "Describe a restaurant you like. Tell me about the food, the atmosphere, and why you like going there." },
    { topic: "호텔", q: "Describe hotels in your country. What are they like, and what do people usually look for when they choose one?" },
    { topic: "가구", q: "Tell me about the furniture in your home. Which piece do you like the most, and why?" },
    { topic: "산업", q: "Tell me about an industry that is growing in your country. Why do you think it is growing, and what do people think of it?" },
  ];

  // 롤플레이 세트: 정보 묻기 → 문제 해결 → 관련 경험
  var OPIC_ROLEPLAYS = [
    { key: "movie-ticket", label: "영화표 예매",
      ask: "I'd like to give you a situation and ask you to act it out. You want to see a movie with a friend this weekend. Call the theater and ask three or four questions to get the information you need.",
      solve: "I'm sorry, but there is a problem I need you to resolve. When you arrive at the theater, you find out the tickets you booked are for the wrong day. Explain the situation to the staff and suggest two or three alternatives.",
      exp: "That's the end of the situation. Have you ever had a problem with a reservation or an appointment? Tell me what happened and how you handled it." },
    { key: "hotel", label: "호텔 예약",
      ask: "I'd like to give you a situation and ask you to act it out. You are planning a trip and want to stay at a hotel. Call the hotel and ask three or four questions about the room and the facilities.",
      solve: "I'm sorry, but there is a problem. When you check in, the hotel says your reservation does not exist, and they are almost fully booked. Explain the situation and offer some solutions.",
      exp: "That's the end of the situation. Tell me about a time you had a problem while traveling. What happened, and how did you solve it?" },
    { key: "meet-friend", label: "친구와 약속",
      ask: "I'd like to give you a situation and ask you to act it out. A friend wants to meet you this weekend. Call your friend and ask three or four questions to make plans.",
      solve: "I'm sorry, but there is a problem. Something urgent came up and you cannot meet your friend as planned. Call your friend, explain the situation, and suggest two or three alternatives.",
      exp: "That's the end of the situation. Have you ever had to cancel or change plans with someone? Tell me about it in detail." },
    { key: "phone", label: "새 휴대폰 구입",
      ask: "I'd like to give you a situation and ask you to act it out. You want to buy a new smartphone. Go to a store and ask the clerk three or four questions about the phone you are interested in.",
      solve: "I'm sorry, but there is a problem. The phone you bought yesterday stopped working. Call the store, explain the problem, and ask for two or three possible solutions.",
      exp: "That's the end of the situation. Tell me about a time when something you bought broke or did not work well. What did you do about it?" },
    { key: "gym", label: "헬스장 등록",
      ask: "I'd like to give you a situation and ask you to act it out. You want to join a gym near your home. Call the gym and ask three or four questions about its programs and prices.",
      solve: "I'm sorry, but there is a problem. You signed up for a membership, but you got hurt and cannot work out for two months. Call the gym, explain the situation, and suggest some options.",
      exp: "That's the end of the situation. Tell me about a time you had to change your exercise plans. What happened, and what did you do?" },
    { key: "ask-ava", label: "면접관에게 질문하기",
      ask: "I also like to travel. Ask me three or four questions about the places I like to visit.",
      solve: "I'm sorry, but there is a problem. You borrowed a friend's camera for a trip, but you lost it on the last day. Call your friend, explain what happened, and suggest two or three ways to make up for it.",
      exp: "That's the end of the situation. Tell me about a time you lost something important. What was it, and what did you do?" },
  ];

  var OPIC_SELF = "Let's start the interview now. Tell me a little bit about yourself.";

  var OPIC_TYPES = {
    self: { label: "자기소개", min: 45, max: 90,
      guide: ["이름보다 지금 하는 일(학생·직장인)과 사는 곳부터", "취미 1~2개를 이유와 함께", "성격이나 요즘 관심사로 마무리"],
      tip: "자기소개는 채점에 크게 반영되지 않는다고 알려져 있습니다. 1분 안팎으로 자연스럽게 말하고 다음 문제에 힘을 아끼세요." },
    describe: { label: "묘사", min: 60, max: 120,
      guide: ["전체 소개: 무엇이고 어디에 있는지", "세부 묘사: 모양·크기·분위기·특징 2~3가지", "느낌 마무리: 왜 좋아하는지, 어떤 기분이 드는지"],
      tip: "현재형으로 말하고, There is/There are, It looks like 같은 표현으로 그림 그리듯 설명하세요." },
    routine: { label: "습관·루틴", min: 60, max: 120,
      guide: ["언제·얼마나 자주 하는지", "순서대로 설명: First → Then → After that → Finally", "이유나 느낌으로 마무리"],
      tip: "usually, often, every weekend처럼 빈도 표현을 넣고 순서 연결어를 분명하게 쓰세요." },
    past: { label: "과거 경험", min: 70, max: 150,
      guide: ["배경: 언제·어디서·누구와", "사건: 무슨 일이 있었는지 순서대로", "결과와 느낀 점: 그래서 어떻게 됐고 무엇을 배웠는지"],
      tip: "과거형을 꾸준히 지키는 것이 핵심입니다. 이야기 중간에 현재형으로 돌아가지 않게 주의하세요." },
    ask: { label: "롤플레이: 질문하기", min: 45, max: 100,
      guide: ["인사와 상황 설명: Hi, I'm calling because…", "질문 3~4개: 시간·가격·위치·조건 등", "감사 인사로 마무리"],
      tip: "Could you tell me…?, I was wondering if…처럼 질문 형태를 다양하게 바꿔 보세요." },
    solve: { label: "롤플레이: 문제 해결", min: 60, max: 120,
      guide: ["상황 설명과 사과 또는 문제 제기", "대안 2~3개 제시: Would it be possible to…?", "상대 선택을 묻고 정중하게 마무리"],
      tip: "대안을 2개 이상 구체적으로 내놓는 것이 중요합니다." },
    exp: { label: "롤플레이: 관련 경험", min: 70, max: 150,
      guide: ["비슷한 경험의 배경", "어떤 문제가 있었고 어떻게 해결했는지", "결과와 느낀 점"],
      tip: "과거 경험 문제와 같은 구조로, 과거형을 지키며 말하세요." },
    unexpected: { label: "돌발", min: 60, max: 120,
      guide: ["질문을 짧게 되받아 시간 벌기: Well, about …", "아는 것 2~3가지를 예시와 함께", "내 의견이나 경험으로 마무리"],
      tip: "모르는 주제라도 멈추지 말고 비슷한 경험에 연결해서 끝까지 말하는 연습을 하세요." },
  };

  var AI_CATEGORIES = [
    { key: "basic", label: "기본 질문", qs: [
      "1분 동안 자기소개를 해 주세요.",
      "우리 회사에 지원한 이유를 말씀해 주세요.",
      "이 직무를 선택한 이유는 무엇인가요?",
      "입사 후 5년 뒤 어떤 모습이 되고 싶은지 말씀해 주세요.",
      "본인을 한 단어로 표현한다면 무엇이고, 그 이유는 무엇인가요?",
      "지원한 직무에 필요한 역량은 무엇이며, 본인은 그 역량을 어떻게 갖췄나요?" ] },
    { key: "value", label: "성격·가치관", qs: [
      "본인의 장점과 단점을 하나씩 말씀해 주세요.",
      "스트레스를 받을 때 어떻게 해소하나요?",
      "일할 때 가장 중요하게 생각하는 가치는 무엇인가요?",
      "주변 사람들은 본인을 어떤 사람이라고 말하나요?",
      "실패한 경험과 그 경험에서 배운 점을 말씀해 주세요.",
      "혼자 일하는 것과 함께 일하는 것 중 어느 쪽을 선호하나요? 이유도 함께 말씀해 주세요." ] },
    { key: "situation", label: "상황 대처", qs: [
      "팀 프로젝트에서 한 팀원이 맡은 일을 계속 미루고 있습니다. 어떻게 하시겠습니까?",
      "상사가 본인이 보기에 비효율적인 방식으로 일을 지시했습니다. 어떻게 하시겠습니까?",
      "마감 하루 전에 본인이 만든 결과물에서 큰 실수를 발견했습니다. 어떻게 하시겠습니까?",
      "고객이 무리한 요구를 하며 화를 내고 있습니다. 어떻게 대응하시겠습니까?",
      "동료가 회사 규정을 어기는 것을 봤습니다. 어떻게 하시겠습니까?",
      "동시에 급한 업무 두 개가 주어졌고 둘 다 오늘까지입니다. 어떻게 처리하시겠습니까?" ] },
    { key: "experience", label: "경험 질문", qs: [
      "어려운 목표를 세우고 끝까지 이뤄낸 경험을 말씀해 주세요.",
      "다른 사람과 갈등이 생겼을 때 해결한 경험을 말씀해 주세요.",
      "팀에서 리더 역할을 맡아 성과를 낸 경험이 있나요?",
      "기존 방식을 바꿔서 더 좋은 결과를 만든 경험을 말씀해 주세요.",
      "다른 사람을 도와 함께 성과를 낸 경험을 말씀해 주세요.",
      "예상하지 못한 문제를 빠르게 해결한 경험을 말씀해 주세요." ] },
    { key: "pressure", label: "압박·돌발", qs: [
      "다른 지원자가 아니라 본인을 뽑아야 하는 이유를 말씀해 주세요.",
      "다른 회사에도 합격한다면 어디로 가시겠습니까?",
      "본인의 단점이 이 직무에 치명적이라면 어떻게 하시겠습니까?",
      "원하지 않는 부서에 배치된다면 어떻게 하시겠습니까?",
      "지금까지 답변 중에 아쉬운 부분이 있다면 다시 말씀해 주세요.",
      "마지막으로 하고 싶은 말이 있다면 해 주세요." ] },
  ];

  var AI_GUIDES = {
    basic: ["결론 먼저: 한 문장으로 핵심 답", "근거: 경험이나 숫자로 뒷받침", "연결: 지원 직무·회사와 이어서 마무리"],
    value: ["결론 먼저: 장점·가치를 한 단어로", "근거: 그걸 보여 준 짧은 경험", "단점이라면 고치려는 노력까지 함께"],
    situation: ["판단 기준 먼저: 무엇을 가장 우선하는지", "행동 순서: 확인 → 소통 → 해결", "결과와 재발 방지까지 언급"],
    experience: ["S·T 상황과 과제: 언제, 어떤 문제였는지", "A 행동: 내가 직접 한 일 중심으로", "R 결과: 숫자나 변화로 마무리"],
    pressure: ["당황하지 말고 짧게 인정하거나 정리", "근거 하나로 침착하게 설명", "긍정적인 각오로 마무리"],
  };

  // =====================================================================
  // 분석 (DOM 없이 동작: 테스트 가능)
  // =====================================================================

  var EN_FILLERS = ["um", "umm", "uh", "uhh", "er", "erm", "hmm", "you know", "i mean", "kind of", "sort of"];
  var EN_CONNECTORS = ["first", "firstly", "then", "after that", "next", "also", "because", "so", "but",
    "however", "actually", "anyway", "for example", "for instance", "finally", "in addition", "besides",
    "on the other hand", "when", "while", "since", "although", "though", "in the end", "to be honest"];
  var EN_IRREGULAR_PAST = ("was were went had did saw got made took came thought felt said told bought ate met " +
    "left found gave knew became began brought built caught chose drank drove fell forgot heard kept lost " +
    "paid put ran read sat sent slept spent spoke stood swam taught understood woke won wrote").split(" ");
  var KO_FILLERS = ["음", "음음", "어", "어어", "아", "뭐", "약간", "이제", "막", "그니까", "그러니까", "뭐랄까", "뭔가"];

  function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  function countPhrases(lower, phrases) {
    var out = {}, total = 0;
    phrases.forEach(function (p) {
      var m = lower.match(new RegExp("(^|[^a-z'])" + escapeRe(p) + "(?=$|[^a-z'])", "g"));
      if (m) { out[p] = m.length; total += m.length; }
    });
    return { byWord: out, total: total };
  }

  function rateLevel(value, slow, fast) {
    if (!value) return "none";
    return value < slow ? "slow" : value > fast ? "fast" : "good";
  }

  /** 영어 답변 분석. seconds는 실제 말한 시간(초) */
  function analyzeEnglish(text, seconds) {
    var lower = (text || "").toLowerCase();
    var words = lower.match(/[a-z]+(?:'[a-z]+)?/g) || [];
    var unique = {};
    words.forEach(function (w) { unique[w] = 1; });
    var past = words.filter(function (w) {
      return EN_IRREGULAR_PAST.indexOf(w) >= 0 || (/^[a-z]{3,}ed$/.test(w) && w !== "need" && w !== "indeed");
    }).length;
    var connectors = countPhrases(lower, EN_CONNECTORS);
    var wpm = seconds > 3 ? Math.round(words.length / (seconds / 60)) : 0;
    return {
      lang: "en",
      words: words.length,
      uniqueWords: Object.keys(unique).length,
      variety: words.length ? Math.round(Object.keys(unique).length / words.length * 100) : 0,
      rate: wpm,
      rateUnit: "단어/분",
      rateLevel: rateLevel(wpm, 80, 180),
      fillers: countPhrases(lower, EN_FILLERS),
      connectors: Object.keys(connectors.byWord),
      pastVerbs: past,
    };
  }

  /** 한국어 답변 분석 */
  function analyzeKorean(text, seconds) {
    var t = text || "";
    var syl = (t.match(/[가-힣]/g) || []).length;
    var tokens = t.split(/[\s.,?!~…]+/).filter(Boolean);
    var fillers = { byWord: {}, total: 0 };
    tokens.forEach(function (tok) {
      if (KO_FILLERS.indexOf(tok) >= 0) {
        fillers.byWord[tok] = (fillers.byWord[tok] || 0) + 1;
        fillers.total++;
      }
    });
    var formal = (t.match(/[가-힣](니다|니까)(?=[\s.,?!]|$)/g) || []).length;
    var polite = (t.match(/[가-힣]요(?=[\s.,?!]|$)/g) || []).length;
    var spm = seconds > 3 ? Math.round(syl / (seconds / 60)) : 0;
    return {
      lang: "ko",
      syllables: syl,
      words: tokens.length,
      rate: spm,
      rateUnit: "음절/분",
      rateLevel: rateLevel(spm, 200, 360),
      fillers: fillers,
      formalEndings: formal,
      politeEndings: polite,
    };
  }

  /**
   * 음량 기록(rms, 일정 간격)으로 침묵 분석.
   * 반환: 첫 말까지 걸린 시간, 말한 구간 길이, 2초 이상 멈춘 횟수, 가장 긴 멈춤
   */
  function analyzePauses(levels, stepSec, minPause) {
    minPause = minPause || 2;
    var n = levels.length;
    var empty = { heard: false, firstSpeech: 0, speakingSec: 0, pauses: 0, longestPause: 0 };
    if (n < 5) return empty;
    var sorted = levels.slice().sort(function (a, b) { return a - b; });
    var noise = sorted[Math.floor(n * 0.1)];
    var peak = sorted[Math.floor(n * 0.95)];
    if (peak - noise < 0.004) return empty;
    var thr = noise + (peak - noise) * 0.18;
    var voiced = levels.map(function (v) { return v > thr; });
    // 짧은 튐(0.2초 이하)은 무시
    var first = -1, last = -1;
    for (var i = 0; i < n; i++) if (voiced[i] && voiced[i + 1]) { first = i; break; }
    for (var j = n - 1; j >= 0; j--) if (voiced[j] && voiced[j - 1]) { last = j; break; }
    if (first < 0 || last <= first) return empty;
    var pauses = 0, longest = 0, run = 0;
    for (var k = first; k <= last; k++) {
      if (!voiced[k]) run++;
      else {
        var sec = run * stepSec;
        if (sec >= minPause) { pauses++; if (sec > longest) longest = sec; }
        run = 0;
      }
    }
    return {
      heard: true,
      firstSpeech: +(first * stepSec).toFixed(1),
      speakingSec: +((last - first + 1) * stepSec).toFixed(1),
      pauses: pauses,
      longestPause: +longest.toFixed(1),
    };
  }

  /** 분석 결과를 사람이 읽을 피드백 목록으로 */
  function feedback(kind, type, a, p, dur, limits) {
    var good = [], fix = [];
    var len = p.heard ? p.speakingSec : dur;
    if (!p.heard) fix.push("목소리가 거의 녹음되지 않았어요. 마이크 연결과 브라우저의 마이크 권한을 확인해 주세요.");
    else {
      if (len < limits.min) fix.push("답변이 " + Math.round(len) + "초로 짧아요. " + limits.min + "초 이상을 목표로 내용을 하나 더 붙여 보세요.");
      else if (len > limits.max) fix.push("답변이 " + Math.round(len) + "초로 길어요. " + limits.max + "초 안쪽으로 핵심만 정리해 보세요.");
      else good.push("답변 길이가 적당해요 (" + Math.round(len) + "초).");
      if (p.firstSpeech >= 5) fix.push("말을 시작하기까지 " + p.firstSpeech + "초가 걸렸어요. 첫 문장을 미리 정해 두면 바로 시작할 수 있어요.");
      if (p.pauses >= 3 || p.longestPause >= 5) fix.push("2초 넘게 멈춘 곳이 " + p.pauses + "번, 가장 길게 멈춘 시간은 " + p.longestPause + "초예요. 생각할 때는 " + (kind === "opic" ? "Well, let me think… 같은 말로" : "'그 부분은'처럼 짧은 말로") + " 흐름을 이어 보세요.");
      else if (len >= limits.min * 0.5) good.push(p.pauses ? "2초 넘게 멈춘 곳이 " + p.pauses + "번뿐이라 흐름이 괜찮아요." : "멈춤 없이 흐름이 자연스러워요.");
    }
    if (a) {
      if (a.rateLevel === "slow") fix.push("말 속도가 " + a.rate + " " + a.rateUnit + "로 조금 느려요.");
      else if (a.rateLevel === "fast") fix.push("말 속도가 " + a.rate + " " + a.rateUnit + "로 빨라요. 한 문장 끝마다 짧게 쉬어 보세요.");
      else if (a.rateLevel === "good") good.push("말 속도가 적당해요 (" + a.rate + " " + a.rateUnit + ").");
      if (a.fillers.total >= 5) fix.push("습관어가 " + a.fillers.total + "번 들렸어요: " + Object.keys(a.fillers.byWord).join(", ") + ".");
      if (kind === "opic") {
        if (a.connectors.length >= 4) good.push("연결어를 다양하게 썼어요: " + a.connectors.slice(0, 6).join(", ") + ".");
        else if (a.words) fix.push("연결어가 적어요 (" + (a.connectors.join(", ") || "없음") + "). because, after that, for example 같은 말로 문장을 이어 보세요.");
        if ((type === "past" || type === "exp") && a.words >= 30) {
          if (a.pastVerbs < 4) fix.push("과거 경험 질문인데 과거형 동사가 " + a.pastVerbs + "개만 들렸어요. went, saw, was처럼 과거형을 지켜 보세요.");
          else good.push("과거형 동사를 " + a.pastVerbs + "개 썼어요.");
        }
        if (a.words >= 40 && a.variety < 40) fix.push("같은 단어를 자주 반복했어요. 비슷한 뜻의 다른 표현을 써 보세요.");
      } else {
        var endings = a.formalEndings + a.politeEndings;
        if (endings >= 3) {
          if (a.formalEndings / endings >= 0.5) good.push("'-습니다' 말투를 중심으로 답했어요.");
          else fix.push("'-요'로 끝난 문장이 많아요. 면접에서는 '-습니다' 말투를 섞으면 더 단정하게 들려요.");
        }
      }
    }
    return { good: good, fix: fix };
  }

  // =====================================================================
  // 질문 큐 만들기
  // =====================================================================

  function pick(arr, rnd) { return arr[Math.floor((rnd || Math.random)() * arr.length)]; }

  function opicQuestion(type, topicKey, rnd) {
    if (type === "self") return { type: "self", topic: "자기소개", text: OPIC_SELF };
    if (type === "unexpected") { var u = pick(OPIC_UNEXPECTED, rnd); return { type: type, topic: "돌발 · " + u.topic, text: u.q }; }
    if (type === "ask" || type === "solve" || type === "exp") {
      var r = pick(OPIC_ROLEPLAYS, rnd);
      return { type: type, topic: "롤플레이 · " + r.label, text: r[type] };
    }
    var t = topicKey && topicKey !== "any" ? OPIC_TOPICS.filter(function (x) { return x.key === topicKey; })[0] : pick(OPIC_TOPICS, rnd);
    return { type: type, topic: t.label, text: t[type] };
  }

  function buildOpicQueue(mode, type, topicKey, rnd) {
    rnd = rnd || Math.random;
    if (mode === "combo") {
      var t = topicKey && topicKey !== "any" ? topicKey : pick(OPIC_TOPICS, rnd).key;
      return ["describe", "routine", "past"].map(function (ty) { return opicQuestion(ty, t, rnd); });
    }
    if (mode === "mock") {
      var topic = pick(OPIC_TOPICS, rnd).key;
      var rp = pick(OPIC_ROLEPLAYS, rnd);
      var q = [opicQuestion("self")];
      ["describe", "routine", "past"].forEach(function (ty) { q.push(opicQuestion(ty, topic, rnd)); });
      ["ask", "solve", "exp"].forEach(function (ty) { q.push({ type: ty, topic: "롤플레이 · " + rp.label, text: rp[ty] }); });
      return q;
    }
    if (mode === "roleplay") {
      var r = topicKey && topicKey !== "any" ? OPIC_ROLEPLAYS.filter(function (x) { return x.key === topicKey; })[0] : pick(OPIC_ROLEPLAYS, rnd);
      return ["ask", "solve", "exp"].map(function (ty) { return { type: ty, topic: "롤플레이 · " + r.label, text: r[ty] }; });
    }
    var ty1 = type === "any" ? pick(["describe", "routine", "past", "unexpected", "ask", "solve"], rnd) : type;
    return [opicQuestion(ty1, topicKey, rnd)];
  }

  function buildAiQueue(mode, cat, rnd) {
    rnd = rnd || Math.random;
    function q(c) { return { type: c.key, topic: c.label, text: pick(c.qs, rnd) }; }
    if (mode === "set") return AI_CATEGORIES.map(q);
    var c = cat === "any" ? pick(AI_CATEGORIES, rnd) : AI_CATEGORIES.filter(function (x) { return x.key === cat; })[0];
    return [q(c)];
  }

  // =====================================================================
  // 브라우저 기능
  // =====================================================================

  var HISTORY_KEY = "mc-interview-history-v1";

  function loadHistory() {
    try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; } catch (e) { return []; }
  }
  function saveHistory(list) {
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(-50))); } catch (e) { /* 저장 불가 무시 */ }
  }

  // ---------- 질문 목소리 ----------
  // 맥에는 장난용 목소리(Albert, Bad News, Zarvox 등)가 영어 목소리로 섞여 있어 빼고 고름
  var NOVELTY = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|wobble|fred|good news|grandma|grandpa|jester|junior|kathy|organ|superstar|ralph|trinoids|whisper|zarvox|rocko|deranged|hysterical|pipe organ)\b/i;
  var PREFERRED = {
    "en": ["google us english", "microsoft ava", "microsoft jenny", "microsoft aria", "microsoft emma", "microsoft andrew", "microsoft brian",
      "microsoft guy", "samantha", "ava", "allison", "susan", "zoe", "evan", "nathan", "tom", "alex", "nicky", "microsoft zira", "microsoft david"],
    "ko": ["google 한국", "microsoft sunhi", "microsoft injoon", "microsoft hyunsu", "yuna", "유나", "sora", "jian", "suhyun", "minsu", "microsoft heami"],
  };
  var VOICE_KEY = "mc-interview-voice-v1";

  function voiceLang(v) { return (v.lang || "").replace("_", "-").toLowerCase(); }

  /** 높을수록 좋은 목소리. 장난용이거나 다른 언어면 -1 */
  function voiceScore(v, lang) {
    var vl = voiceLang(v), want = lang.toLowerCase(), base = want.split("-")[0];
    if (vl.indexOf(base) !== 0) return -1;
    var name = (v.name || "").toLowerCase();
    if (NOVELTY.test(name)) return -1;
    var score = 10;
    if (vl === want) score += 20;
    var pref = PREFERRED[base] || [];
    for (var i = 0; i < pref.length; i++) if (name.indexOf(pref[i]) >= 0) { score += 100 - i * 3; break; }
    if (/natural|neural|online|premium|enhanced|향상|고품질/.test(name)) score += 40;
    if (/^(eddy|flo|reed|sandy|shelley)\b/.test(name)) score -= 25; // 기계음에 가까운 목소리
    if (v.localService === false) score += 5;
    return score;
  }

  function rankVoices(voices, lang) {
    return (voices || []).map(function (v) { return { v: v, s: voiceScore(v, lang) }; })
      .filter(function (x) { return x.s >= 0; })
      .sort(function (a, b) { return b.s - a.s; })
      .map(function (x) { return x.v; });
  }

  function savedVoices() { try { return JSON.parse(localStorage.getItem(VOICE_KEY)) || {}; } catch (e) { return {}; } }

  function chooseVoice(lang) {
    if (typeof speechSynthesis === "undefined") return null;
    var ranked = rankVoices(speechSynthesis.getVoices(), lang);
    var want = savedVoices()[lang];
    if (want) for (var i = 0; i < ranked.length; i++) if (ranked[i].voiceURI === want) return ranked[i];
    return ranked[0] || null;
  }

  function speak(text, lang) {
    return new Promise(function (resolve) {
      var ss = typeof speechSynthesis !== "undefined" ? speechSynthesis : null;
      if (!ss || typeof SpeechSynthesisUtterance === "undefined") return resolve(false);
      ss.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.rate = lang === "en-US" ? 0.95 : 1;
      var v = chooseVoice(lang);
      if (v) { u.voice = v; u.lang = v.lang; }
      var done = false;
      function finish(ok) { if (!done) { done = true; resolve(ok); } }
      u.onend = function () { finish(true); };
      u.onerror = function () { finish(false); };
      // 일부 브라우저는 onend를 보내지 않음: 글자 수로 넉넉히 계산
      setTimeout(function () { finish(true); }, 2000 + text.length * 110);
      ss.speak(u);
    });
  }

  function Recognizer(lang, onText) {
    var SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
    this.supported = !!SR;
    if (!SR) return;
    var self = this, finals = "";
    this.active = false;
    this.error = "";
    var rec = new SR();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = function (e) {
      var interim = "";
      for (var i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) finals += e.results[i][0].transcript.trim() + " ";
        else interim += e.results[i][0].transcript;
      }
      self.text = finals.trim();
      onText(finals + interim);
    };
    rec.onerror = function (e) {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") { self.error = "blocked"; self.active = false; }
      else if (e.error === "network") self.error = "network";
    };
    rec.onend = function () { if (self.active) { try { rec.start(); } catch (err) { self.active = false; } } };
    this.text = "";
    this.start = function () { finals = ""; self.text = ""; self.active = true; try { rec.start(); } catch (err) { /* 이미 실행 중 */ } };
    this.stop = function () { self.active = false; try { rec.stop(); } catch (err) { /* 무시 */ } };
  }

  function pickMime(video) {
    if (typeof MediaRecorder === "undefined") return null;
    var list = video
      ? ["video/webm;codecs=vp8,opus", "video/webm", "video/mp4"]
      : ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"];
    for (var i = 0; i < list.length; i++) if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(list[i])) return list[i];
    return "";
  }

  function fmt(sec) {
    sec = Math.max(0, Math.round(sec));
    return Math.floor(sec / 60) + ":" + ("0" + (sec % 60)).slice(-2);
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // =====================================================================
  // 화면
  // =====================================================================

  function mount(root) {
    var $ = function (sel, el) { return (el || root).querySelector(sel); };
    var $$ = function (sel, el) { return Array.prototype.slice.call((el || root).querySelectorAll(sel)); };

    // 선택지 채우기
    var opicTopic = $("[data-opic-topic]");
    OPIC_TOPICS.forEach(function (t) { opicTopic.insertAdjacentHTML("beforeend", '<option value="' + t.key + '">' + esc(t.label) + "</option>"); });
    var aiCat = $("[data-ai-cat]");
    AI_CATEGORIES.forEach(function (c) { aiCat.insertAdjacentHTML("beforeend", '<option value="' + c.key + '">' + esc(c.label) + "</option>"); });

    // 롤플레이 모드일 때 주제 목록을 롤플레이로 바꿈
    var opicMode = $("[data-opic-mode]"), opicType = $("[data-opic-type]");
    function syncOpicControls() {
      var m = opicMode.value;
      opicType.disabled = m !== "single";
      var wantRp = m === "roleplay";
      var cur = opicTopic.getAttribute("data-kind");
      if ((wantRp ? "rp" : "topic") !== cur) {
        opicTopic.innerHTML = '<option value="any">랜덤</option>';
        (wantRp ? OPIC_ROLEPLAYS : OPIC_TOPICS).forEach(function (t) { opicTopic.insertAdjacentHTML("beforeend", '<option value="' + t.key + '">' + esc(t.label) + "</option>"); });
        opicTopic.setAttribute("data-kind", wantRp ? "rp" : "topic");
      }
      var tv = opicType.value;
      opicTopic.disabled = m === "mock" || (m === "single" && ["self", "unexpected", "ask", "solve", "exp"].indexOf(tv) >= 0);
    }
    opicMode.addEventListener("change", syncOpicControls);
    opicType.addEventListener("change", syncOpicControls);
    opicTopic.setAttribute("data-kind", "topic");
    syncOpicControls();

    // 탭
    $$("[data-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (btn.classList.contains("on")) return;
        if (session) { session.destroy(); session = null; }
        $$("[data-stage]").forEach(function (st) { st.innerHTML = ""; });
        $$("[data-tab]").forEach(function (b) { b.classList.toggle("on", b === btn); b.setAttribute("aria-selected", b === btn); });
        $$("[data-panel]").forEach(function (p) { p.hidden = p.getAttribute("data-panel") !== btn.getAttribute("data-tab"); });
      });
    });

    // 기능 지원 안내
    var notes = [];
    if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices) notes.push("이 브라우저는 녹음을 지원하지 않아요. 크롬·엣지·사파리 최신 버전에서 열어 주세요.");
    if (!(window.SpeechRecognition || window.webkitSpeechRecognition)) notes.push("이 브라우저는 받아쓰기(음성인식)를 지원하지 않아요. 녹음과 시간·멈춤 분석은 그대로 쓸 수 있고, 말 속도와 표현 분석은 크롬에서 할 수 있어요.");
    if (notes.length) $("[data-support]").innerHTML = notes.map(function (n) { return "<p>" + esc(n) + "</p>"; }).join("");

    var session = null;

    $("[data-opic-start]").addEventListener("click", function () {
      var queue = buildOpicQueue(opicMode.value, opicType.value, opicTopic.value);
      start("opic", queue, {
        lang: "en-US", prep: 0, limit: 240,
        showText: $("[data-opic-text]").checked,
        dictate: $("[data-opic-dictate]").checked,
        video: false,
      });
    });
    $("[data-ai-start]").addEventListener("click", function () {
      var queue = buildAiQueue($("[data-ai-mode]").value, aiCat.value);
      start("ai", queue, {
        lang: "ko-KR", prep: +$("[data-ai-prep]").value, limit: +$("[data-ai-limit]").value,
        showText: true,
        dictate: $("[data-ai-dictate]").checked,
        video: $("[data-ai-video]").checked,
      });
    });

    function start(kind, queue, opt) {
      if (session) session.destroy();
      $$("[data-stage]").forEach(function (st) { st.innerHTML = ""; });
      var stage = $('[data-panel="' + kind + '"] [data-stage]');
      session = new Session(kind, queue, opt, stage, renderHistory);
      session.begin();
    }

    // 기록
    function renderHistory() {
      var list = loadHistory().slice().reverse();
      var box = $("[data-history]");
      if (!list.length) { box.innerHTML = '<p class="note">아직 기록이 없어요. 답변을 마치면 여기에 결과가 쌓입니다.</p>'; return; }
      box.innerHTML = '<div class="tbl"><table><thead><tr><th>날짜</th><th>구분</th><th>질문 유형</th><th>답변 시간</th><th>말 속도</th><th>긴 멈춤</th></tr></thead><tbody>' +
        list.slice(0, 20).map(function (h) {
          var d = new Date(h.t);
          return "<tr><td>" + (d.getMonth() + 1) + "/" + d.getDate() + " " + ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2) +
            "</td><td>" + (h.kind === "opic" ? "오픽" : "AI면접") + "</td><td>" + esc(h.label) + "</td><td>" + fmt(h.dur) +
            "</td><td>" + (h.rate ? h.rate + " " + esc(h.unit) : "-") + "</td><td>" + (h.pauses == null ? "-" : h.pauses + "번") + "</td></tr>";
        }).join("") + "</tbody></table></div>";
    }
    $("[data-clear]").addEventListener("click", function () {
      if (!loadHistory().length) return;
      saveHistory([]);
      try { localStorage.removeItem(HISTORY_KEY); } catch (e) { /* 무시 */ }
      renderHistory();
    });
    renderHistory();

    // 목소리 선택: 목록은 늦게 로드되는 경우가 있어 voiceschanged 때 다시 채움
    function fillVoices() {
      $$("[data-voice]").forEach(function (sel) {
        var lang = sel.getAttribute("data-voice");
        var ranked = rankVoices(speechSynthesis.getVoices(), lang);
        var cur = chooseVoice(lang);
        if (!ranked.length) { sel.innerHTML = '<option value="">기본 목소리</option>'; return; }
        sel.innerHTML = ranked.slice(0, 12).map(function (v) {
          return '<option value="' + esc(v.voiceURI) + '"' + (cur && cur.voiceURI === v.voiceURI ? " selected" : "") + ">" +
            esc(v.name.replace(/^(Microsoft|Google)\s+/, "$1 ").replace(/\s*\(.*?\)\s*$/, "").replace(/ Online$/, "")) + "</option>";
        }).join("");
      });
    }
    if (typeof speechSynthesis !== "undefined") {
      fillVoices();
      if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", fillVoices);
      else speechSynthesis.onvoiceschanged = fillVoices;
      $$("[data-voice]").forEach(function (sel) {
        sel.addEventListener("change", function () {
          var all = savedVoices();
          all[sel.getAttribute("data-voice")] = sel.value;
          try { localStorage.setItem(VOICE_KEY, JSON.stringify(all)); } catch (e) { /* 무시 */ }
        });
      });
      $$("[data-voice-test]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var lang = btn.getAttribute("data-voice-test");
          speak(lang === "en-US" ? "Hi, nice to meet you. Let's start the interview now. Tell me a little bit about yourself." : "안녕하세요. 지금부터 면접을 시작하겠습니다. 간단하게 자기소개를 해 주세요.", lang);
        });
      });
    } else {
      $$("[data-voice-row]").forEach(function (r) { r.hidden = true; });
    }
  }

  function Session(kind, queue, opt, stage, onSaved) {
    var self = this;
    var idx = 0, state = "idle", timers = [], stream = null, recorder = null, chunks = [];
    var audioCtx = null, analyser = null, levels = [], levelTimer = null, recog = null;
    var startedAt = 0, mediaUrl = null, transcript = "";
    var replays = 0;
    var current = null;
    var dead = false;

    function clearTimers() { timers.forEach(clearInterval); timers.forEach(clearTimeout); timers = []; }

    function header() {
      var q = queue[idx];
      var typeLabel = kind === "opic" ? OPIC_TYPES[q.type].label : q.topic;
      return '<div class="q-head"><span class="q-no">Q' + (idx + 1) + (queue.length > 1 ? " / " + queue.length : "") + "</span>" +
        '<span class="q-type">' + esc(typeLabel) + "</span>" + (kind === "opic" ? '<span class="q-topic">' + esc(q.topic) + "</span>" : "") + "</div>";
    }

    function questionBox(forceShow) {
      var q = queue[idx];
      var show = opt.showText || forceShow;
      return '<div class="q-text' + (show ? "" : " hidden-q") + '" data-qtext>' + (show ? esc(q.text) : "질문은 소리로만 들려 드려요. 아래 버튼으로 글자를 볼 수 있어요.") + "</div>";
    }

    function render(html) { if (dead) return; stage.innerHTML = html; stage.scrollIntoView({ behavior: "smooth", block: "nearest" }); }

    this.begin = function () {
      // 마이크를 먼저 받아 둠 (첫 질문 전에 권한 창)
      render('<div class="card"><p>마이크' + (opt.video ? "와 카메라" : "") + " 권한을 확인하는 중이에요…</p></div>");
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
        render('<div class="card err"><p>이 브라우저에서는 녹음을 할 수 없어요. 크롬·엣지·사파리 최신 버전을 써 주세요.</p></div>');
        return;
      }
      // 오디오 분석기는 클릭 직후에 만들어야 브라우저가 멈춰 두지 않음
      if (!audioCtx) {
        try { var AC = window.AudioContext || window.webkitAudioContext; audioCtx = new AC(); audioCtx.resume(); } catch (e) { audioCtx = null; }
      }
      navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true }, video: opt.video ? { width: 640, height: 480, facingMode: "user" } : false })
        .then(function (s) {
          if (dead) { s.getTracks().forEach(function (tr) { tr.stop(); }); return; }
          stream = s;
          try {
            var src = audioCtx.createMediaStreamSource(s);
            analyser = audioCtx.createAnalyser();
            analyser.fftSize = 2048;
            src.connect(analyser);
          } catch (e) { analyser = null; }
          ask();
        }, function (err) {
          if (dead) return;
          var msg = err && err.name === "NotAllowedError"
            ? "마이크" + (opt.video ? "·카메라" : "") + " 권한이 막혀 있어요. 주소창 왼쪽의 자물쇠 아이콘을 눌러 권한을 '허용'으로 바꾼 뒤 다시 시작해 주세요."
            : err && err.name === "NotFoundError" ? "연결된 마이크" + (opt.video ? "나 카메라" : "") + "를 찾지 못했어요."
            : "마이크를 열지 못했어요 (" + esc(err && err.name || "오류") + ").";
          render('<div class="card err"><p>' + msg + "</p></div>");
        });
    };

    function ask() {
      clearTimers();
      state = "asking";
      replays = 0;
      current = queue[idx];
      render('<div class="card">' + header() + questionBox() +
        '<div class="row"><span class="status">질문을 읽어 드리는 중…</span></div></div>');
      speak(current.text, opt.lang).then(afterAsk);
    }

    function afterAsk(spoke) {
      if (state !== "asking") return;
      state = "ready";
      var canReplay = spoke && kind === "opic" && replays < 1;
      var forceShow = !spoke;
      if (kind === "ai" && opt.prep > 0) return prep(forceShow);
      render('<div class="card">' + header() + questionBox(forceShow) +
        (spoke ? "" : '<p class="note">이 브라우저에서는 질문 읽어 주기가 되지 않아 글자로 보여 드려요.</p>') +
        '<div class="row">' +
        '<button type="button" class="run" data-go>답변 시작</button>' +
        (canReplay ? '<button type="button" class="ghost" data-replay>한 번 더 듣기</button>' : "") +
        (!opt.showText && !forceShow ? '<button type="button" class="ghost" data-show>질문 글자 보기</button>' : "") +
        "</div>" + (kind === "opic" ? '<p class="note">실제 시험처럼 질문은 두 번까지 들을 수 있어요. 준비 시간 없이 바로 답하는 연습을 해 보세요.</p>' : "") + "</div>");
      on("[data-go]", answer);
      on("[data-replay]", function () { replays++; state = "asking"; $(".row .run").disabled = true; speak(current.text, opt.lang).then(afterAsk); });
      on("[data-show]", function () { var el = stage.querySelector("[data-qtext]"); el.textContent = current.text; el.classList.remove("hidden-q"); this.remove(); });
    }
    function $(sel) { return stage.querySelector(sel); }
    function on(sel, fn) { var el = $(sel); if (el) el.addEventListener("click", fn); }

    function prep(forceShow) {
      state = "prep";
      var left = opt.prep;
      render('<div class="card">' + header() + questionBox(forceShow) +
        '<div class="timer prep"><span class="tlabel">답변 준비</span><span class="tnum" data-t>' + fmt(left) + "</span></div>" +
        '<div class="bar"><i data-bar style="width:100%"></i></div>' +
        '<div class="row"><button type="button" class="run" data-go>바로 답변 시작</button></div>' +
        '<p class="note">준비 시간이 끝나면 자동으로 녹화가 시작돼요. 결론 한 문장을 먼저 떠올려 보세요.</p></div>');
      on("[data-go]", answer);
      var t = setInterval(function () {
        left--;
        var el = $("[data-t]"), bar = $("[data-bar]");
        if (el) el.textContent = fmt(left);
        if (bar) bar.style.width = (left / opt.prep * 100) + "%";
        if (left <= 0) answer();
      }, 1000);
      timers.push(t);
    }

    function answer() {
      if (state === "answer") return;
      clearTimers();
      if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
      state = "answer";
      var limits = kind === "opic" ? OPIC_TYPES[current.type] : { min: Math.round(opt.limit * 0.5), max: opt.limit };
      render('<div class="card">' + header() + questionBox(kind === "ai") +
        (opt.video ? '<video class="cam" data-cam muted playsinline autoplay></video>' : "") +
        '<div class="timer rec"><span class="dot"></span><span class="tlabel">녹음 중</span><span class="tnum" data-t>0:00</span>' +
        '<span class="tgoal">' + (kind === "opic" ? "목표 " + fmt(limits.min) + "~" + fmt(limits.max) : "최대 " + fmt(opt.limit)) + "</span></div>" +
        '<div class="bar"><i data-bar style="width:0"></i></div>' +
        '<div class="meter"><i data-level></i></div>' +
        (opt.dictate ? '<div class="live" data-live><span class="note">말하면 여기에 받아쓴 글자가 나타나요…</span></div>' : "") +
        '<div class="row"><button type="button" class="run" data-stop>답변 끝내기</button><button type="button" class="ghost" data-cancel>그만두기</button></div></div>');
      if (opt.video) { var cam = $("[data-cam]"); cam.srcObject = stream; }
      on("[data-stop]", finish);
      on("[data-cancel]", function () { stopMedia(false); state = "idle"; render('<div class="card"><p>연습을 멈췄어요. 위에서 다시 시작할 수 있어요.</p></div>'); });

      // 녹음
      chunks = [];
      var mime = pickMime(opt.video);
      var recStream = opt.video ? stream : new MediaStream(stream.getAudioTracks());
      try { recorder = mime ? new MediaRecorder(recStream, { mimeType: mime }) : new MediaRecorder(recStream); }
      catch (e) { recorder = new MediaRecorder(recStream); }
      recorder.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      recorder.start(1000);

      // 음량 기록
      levels = [];
      if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
      if (analyser) {
        var buf = new Float32Array(analyser.fftSize);
        levelTimer = setInterval(function () {
          if (analyser.getFloatTimeDomainData) analyser.getFloatTimeDomainData(buf);
          else { var b8 = new Uint8Array(analyser.fftSize); analyser.getByteTimeDomainData(b8); for (var k = 0; k < b8.length; k++) buf[k] = (b8[k] - 128) / 128; }
          var sum = 0;
          for (var i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
          var rms = Math.sqrt(sum / buf.length);
          levels.push(rms);
          var lv = $("[data-level]");
          if (lv) lv.style.width = Math.min(100, rms * 600) + "%";
        }, 100);
      }

      // 받아쓰기
      transcript = "";
      recog = null;
      if (opt.dictate) {
        recog = new Recognizer(opt.lang, function (txt) {
          transcript = txt;
          var live = $("[data-live]");
          if (live) live.textContent = txt;
        });
        if (recog.supported) recog.start();
        else { recog = null; var lv2 = $("[data-live]"); if (lv2) lv2.innerHTML = '<span class="note">이 브라우저는 받아쓰기를 지원하지 않아요. 녹음과 시간 분석만 진행해요.</span>'; }
      }

      startedAt = Date.now();
      var hardLimit = opt.limit;
      var t = setInterval(function () {
        var sec = (Date.now() - startedAt) / 1000;
        var el = $("[data-t]"), bar = $("[data-bar]");
        if (el) el.textContent = fmt(sec);
        if (bar) {
          bar.style.width = Math.min(100, sec / (kind === "opic" ? limits.max : hardLimit) * 100) + "%";
          bar.className = kind === "opic" ? (sec < limits.min ? "" : sec <= limits.max ? "ok" : "over") : (hardLimit - sec <= 10 ? "over" : "");
        }
        if (sec >= hardLimit) finish();
      }, 250);
      timers.push(t);
    }

    function stopMedia(keepStream) {
      clearTimers();
      if (levelTimer) { clearInterval(levelTimer); levelTimer = null; }
      if (recog) recog.stop();
      if (recorder && recorder.state !== "inactive") { try { recorder.stop(); } catch (e) { /* 무시 */ } }
      if (!keepStream) {
        if (stream) stream.getTracks().forEach(function (tr) { tr.stop(); });
        stream = null;
        if (audioCtx) { try { audioCtx.close(); } catch (e) { /* 무시 */ } audioCtx = null; }
      }
    }

    function finish() {
      if (state !== "answer") return;
      state = "review";
      var dur = (Date.now() - startedAt) / 1000;
      var rec = recorder;
      var last = idx === queue.length - 1;
      var called = false;
      var done = function () {
        if (called) return;
        called = true;
        // 받아쓰기는 끝난 뒤 조금 늦게 확정되므로 잠깐 기다림
        setTimeout(function () { review(dur, rec); }, recog ? 700 : 0);
      };
      var waiting = rec && rec.state !== "inactive";
      if (waiting) { rec.onstop = done; setTimeout(done, 3000); }
      stopMedia(!last);
      if (!waiting) done();
    }

    function review(dur, rec) {
      if (dead) return;
      var text = (recog && recog.text) || transcript || "";
      if (recog && !recog.text && transcript) text = transcript;
      var limits = kind === "opic" ? OPIC_TYPES[current.type] : { min: Math.round(opt.limit * 0.5), max: opt.limit };
      var p = analyzePauses(levels, 0.1, 2);
      var talk = p.heard ? p.speakingSec : dur;
      var a = text.trim() ? (kind === "opic" ? analyzeEnglish(text, talk) : analyzeKorean(text, talk)) : null;
      var fb = feedback(kind, current.type, a, p, dur, limits);

      if (mediaUrl) URL.revokeObjectURL(mediaUrl);
      var type = (rec && rec.mimeType) || (opt.video ? "video/webm" : "audio/webm");
      var blob = new Blob(chunks, { type: type });
      mediaUrl = URL.createObjectURL(blob);
      var ext = type.indexOf("mp4") >= 0 ? (opt.video ? "mp4" : "m4a") : type.indexOf("ogg") >= 0 ? "ogg" : "webm";

      var list = loadHistory();
      list.push({ t: Date.now(), kind: kind, label: kind === "opic" ? OPIC_TYPES[current.type].label : current.topic,
        dur: Math.round(dur), rate: a ? a.rate : 0, unit: a ? a.rateUnit : "", pauses: p.heard ? p.pauses : null });
      saveHistory(list);
      onSaved();

      var guide = kind === "opic" ? OPIC_TYPES[current.type].guide : AI_GUIDES[current.type];
      var tip = kind === "opic" ? OPIC_TYPES[current.type].tip : "";
      var last = idx === queue.length - 1;

      var stats = [
        ["답변 시간", fmt(dur)],
        ["말한 시간", p.heard ? fmt(p.speakingSec) : "-"],
        ["2초 넘는 멈춤", p.heard ? p.pauses + "번" : "-"],
        ["말 속도", a && a.rate ? a.rate + "<small> " + a.rateUnit + "</small>" : "-"],
      ];
      if (a && kind === "opic") stats.push(["단어 수", a.words + "<small> (서로 다른 단어 " + a.uniqueWords + ")</small>"]);
      if (a && kind === "ai") stats.push(["말한 글자", a.syllables + "<small> 음절</small>"]);
      if (a) stats.push(["습관어", a.fillers.total + "번"]);

      render('<div class="card">' + header() + '<div class="q-text">' + esc(current.text) + "</div>" +
        '<div class="eyebrow" style="margin-top:18px">MY ANSWER</div>' +
        (opt.video ? '<video class="cam play" controls playsinline src="' + mediaUrl + '"></video>' : '<audio controls src="' + mediaUrl + '"></audio>') +
        '<div class="row"><a class="ghost" download="' + (kind === "opic" ? "opic" : "ai-interview") + "-answer-" + (idx + 1) + "." + ext + '" href="' + mediaUrl + '">녹음 파일 저장</a></div>' +
        '<div class="stats">' + stats.map(function (s) { return '<div class="stat"><span>' + s[0] + "</span><b>" + s[1] + "</b></div>"; }).join("") + "</div>" +
        (fb.good.length ? '<h3>잘한 점</h3><ul class="good">' + fb.good.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : "") +
        (fb.fix.length ? '<h3>다음에 고쳐 볼 점</h3><ul class="fix">' + fb.fix.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : "") +
        (opt.dictate ? '<h3>받아쓴 내 답변</h3><div class="transcript">' + (text.trim() ? esc(text) : '<span class="note">받아쓴 내용이 없어요.' + (recog && recog.error === "network" ? " 받아쓰기 서버에 연결하지 못했어요." : recog && recog.error === "blocked" ? " 받아쓰기 권한이 막혀 있어요." : "") + "</span>") + "</div>" +
          '<p class="note">받아쓰기는 브라우저 음성인식 결과라 실제 발음과 다를 수 있고, "음·어" 같은 습관어는 빠지는 경우가 많아요. 녹음을 직접 들어 보는 게 가장 정확해요.</p>' : "") +
        '<h3>이런 구조로 말해 보세요</h3><ol class="guide">' + guide.map(function (g) { return "<li>" + esc(g) + "</li>"; }).join("") + "</ol>" +
        (tip ? '<p class="tip">' + esc(tip) + "</p>" : "") +
        '<div class="row">' + (last ? "" : '<button type="button" class="run" data-next>다음 질문 (' + (idx + 2) + "/" + queue.length + ")</button>") +
        '<button type="button" class="' + (last ? "run" : "ghost") + '" data-retry>같은 질문 다시 답하기</button></div>' +
        (last && queue.length > 1 ? '<p class="note">' + queue.length + "문항을 모두 마쳤어요. 수고하셨어요! 위에서 새 연습을 시작할 수 있어요.</p>" : "") +
        "</div>");
      // 크롬 webm 녹음은 길이가 Infinity로 나와 재생 막대가 멈춤: 끝으로 한 번 이동해 길이를 계산
      var player = stage.querySelector("audio, video.play");
      if (player) player.addEventListener("loadedmetadata", function fixDur() {
        player.removeEventListener("loadedmetadata", fixDur);
        if (player.duration !== Infinity) return;
        player.addEventListener("timeupdate", function back() { player.removeEventListener("timeupdate", back); player.currentTime = 0; });
        player.currentTime = 1e7;
      });
      on("[data-next]", function () { idx++; ask(); });
      on("[data-retry]", function () {
        if (stream) return ask();
        self.begin();
      });
    }

    this.destroy = function () {
      dead = true;
      state = "idle";
      if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
      stopMedia(false);
      if (mediaUrl) URL.revokeObjectURL(mediaUrl);
    };
  }

  if (typeof document !== "undefined") {
    var boot = function () {
      var nodes = document.querySelectorAll("[data-mc-interview]");
      for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
    else boot();
  }

  return {
    OPIC_TOPICS: OPIC_TOPICS, OPIC_UNEXPECTED: OPIC_UNEXPECTED, OPIC_ROLEPLAYS: OPIC_ROLEPLAYS, OPIC_TYPES: OPIC_TYPES,
    AI_CATEGORIES: AI_CATEGORIES, AI_GUIDES: AI_GUIDES,
    voiceScore: voiceScore, rankVoices: rankVoices,
    analyzeEnglish: analyzeEnglish, analyzeKorean: analyzeKorean, analyzePauses: analyzePauses, feedback: feedback,
    buildOpicQueue: buildOpicQueue, buildAiQueue: buildAiQueue,
  };
});
