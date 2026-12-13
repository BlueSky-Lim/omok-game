// =============================================================
//  오늘의 공부 - 수업 내용
//  여기만 고치면 날짜별 내용이 바뀌어요.
//
//  단계(step) 종류
//   trace : 따라 쓰기          {t:'trace', ch:'Aa', say:'A'}
//   quiz  : 보고/듣고 고르기    {t:'quiz', q:'질문', say:'읽어 줄 말', pic:'그림 HTML', opts:[...], ans:정답, hint:'힌트'}
//   speak : 듣고 따라 말하기    {t:'speak', word:'apple', emoji:'🍎', ko:'사과'}
//   과목의 ver 를 올리면 그 과목의 스티커 기록이 새로 시작돼요 (내용을 크게 바꿨을 때)
//   (quiz 옵션) read:true 는 소리를 자동으로 읽어 주지 않아요(스스로 읽기), hintPic 은 힌트 때 보이는 그림
// =============================================================

(function(){
  const shuffle = a => { a=a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };

  // ---------- 산수 도우미 ----------
  const items = (n,e,goneFrom=99) => Array.from({length:n},(_,i)=>`<span class="it${i>=goneFrom?' gone':''}">${e}</span>`).join('');
  const grp = (html,cls='') => `<div class="grp ${cls}">${html}</div>`;
  const eul = n => n + ([0,1,3,6,7,8].includes(n%10) ? '을' : '를');   // 숫자 뒤 을/를
  const near4 = (ans, step=1) => {       // 정답 + 가까운 오답 3개 (4지선다). step=10 이면 10씩 차이 나는 보기
    const ds = step===1 ? [1,-1,2,-2,3,-3,10,-10] : [step,-step,2*step,-2*step,3*step,-3*step];
    const c = shuffle(ds.map(d=>ans+d).filter(v=>v>=0&&(ans>20||v<=20)))
      .sort((x,y)=>Math.abs(x-ans)-Math.abs(y-ans)).slice(0,4);
    return shuffle([ans, ...shuffle(c).slice(0,3)]);
  };
  const EMO = ['🍎','🐥','⭐','🍓','🎈','🐟','🍪','🌷','🍩','🦋'];
  let ei = 0; const nextE = () => EMO[(ei++)%EMO.length];
  const addPic = (a,b,e) => grp(items(a,e),'a') + '<span class="sign">+</span>' + grp(items(b,e),'b');
  const subPic = (a,b,e) => grp(items(a,e,a-b));
  function addHint(a,b){
    if(a+b>10 && a<10 && b<10){ const big=Math.max(a,b), small=Math.min(a,b), need=10-big;
      return `${big}에 ${eul(need)} 먼저 더하면 딱 10! 남은 ${eul(small-need)} 더하면 10 + ${small-need} = ?`; }
    if(a>=10) return `10은 그대로 두고 ${a-10} + ${b}부터 해 봐요. 그다음 10을 붙여요!`;
    return `큰 수 ${Math.max(a,b)}에서 시작해서 ${Math.min(a,b)}만큼 손가락으로 더 세어 봐요!`;
  }
  function subHint(a,b){
    if(a>10 && b>a-10) return `${a}에서 ${eul(a-10)} 먼저 빼면 10! 10에서 ${eul(b-(a-10))} 더 빼요.`;
    if(a>10) return `10은 그대로 두고 ${a-10} - ${b}부터 해 봐요. 그다음 10을 붙여요!`;
    return `${a}개 중에서 ${b}개를 지우면 몇 개가 남을까요? 그림에서 남은 것만 세어 봐요!`;
  }
  const M = {
    add:(a,b)=>{ const e=nextE(); return {t:'quiz', q:`${a} + ${b} = ?`, say:`${a} 더하기 ${b}는?`, opts:near4(a+b), ans:a+b,
      hint:addHint(a,b), hintPic:addPic(a,b,e)}; },
    sub:(a,b)=>{ const e=nextE(); return {t:'quiz', q:`${a} - ${b} = ?`, say:`${a} 빼기 ${b}는?`, opts:near4(a-b), ans:a-b,
      hint:subHint(a,b), hintPic:subPic(a,b,e)}; },
    // 빈칸: 'a + □ = c' / '□ + b = c' / 'a - □ = c' / '□ - b = c'
    blank:(expr)=>{
      const e=nextE(), m=expr.match(/^(□|\d+) ([+-]) (□|\d+) = (\d+)$/), [_,x,op,y,c]=m, C=+c;
      let ans, hint, pic;
      if(op==='+'){ const k = x==='□' ? +y : +x; ans = C-k;
        hint = `${k}에서 ${C}까지 몇 개 더 있어야 할까요? ${k} 다음부터 ${C}까지 손가락으로 세어 봐요!`;
        pic = grp(Array.from({length:C},(_,i)=> i<k ? `<span class="it">${e}</span>` : `<span class="it empty"></span>`).join(''));
      } else if(x!=='□'){ const a=+x; ans = a-C;
        hint = `${a}개에서 몇 개를 지워야 ${C}개가 남을까요? 지운 개수를 세어 봐요!`; pic = subPic(a,ans,e);
      } else { const b=+y; ans = C+b;
        hint = `처음에 몇 개였을까요? 남은 ${C}개에 없어진 ${b}개를 다시 더해 봐요!`; pic = addPic(C,b,e); }
      return {t:'quiz', q:expr.replace('□','<span class="box">?</span>'), say:expr.replace('□','네모').replace('+','더하기').replace('-','빼기').replace('=','는'),
        opts:near4(ans), ans, hint, hintPic:pic};
    },
    three:(a,op1,b,op2,c)=>{ const ab = op1==='+'?a+b:a-b, ans = op2==='+'?ab+c:ab-c;
      return {t:'quiz', q:`${a} ${op1} ${b} ${op2} ${c} = ?`, say:`${a} ${op1==='+'?'더하기':'빼기'} ${b} ${op2==='+'?'더하기':'빼기'} ${c}는?`,
        opts:near4(ans), ans, hint:`앞에서부터 차례로! 먼저 ${a} ${op1} ${b} = ${ab}, 그다음 ${ab} ${op2} ${c}를 해요.`}; },
    story:(text,ans,e,expr,pic)=>({t:'quiz', q:text, story:true, say:text, opts:near4(ans), ans,
      hint:`식으로 바꾸면 ${expr} 예요!`, hintPic:pic}),
  };

  // ---------- 영어 도우미 ----------
  const EN = {
    tr:(L)=>({t:'trace', ch:L+L.toLowerCase(), say:L, lang:'en-US'}),
    letter:(L,others)=>({t:'quiz', q:'🔊 잘 듣고 알파벳을 골라요', say:L, lang:'en-US', listen:true,
      opts:shuffle([L,...others]), ans:L, big:true, hint:'🔊 버튼을 눌러 한 번 더 들어 봐요!'}),
    word:(w,e,ko)=>({t:'speak', word:w, emoji:e, ko, lang:'en-US'}),
    pick:(w,e,others)=>({t:'quiz', q:'🔊 잘 듣고 그림을 골라요', say:w, lang:'en-US', listen:true,
      opts:shuffle([e,...others]), ans:e, emoji:true, hint:'🔊 버튼을 눌러 한 번 더 들어 봐요!'}),
  };

  // ---------- 한글 도우미 (읽을 줄 아는 아이용) ----------
  const KO = {
    tr:(w)=>({t:'trace', ch:w, say:w, lang:'ko-KR'}),
    listen:(w,others)=>({t:'quiz', q:'🔊 잘 듣고 맞는 글자를 골라요', say:w, lang:'ko-KR', listen:true,
      opts:shuffle([w,...others]), ans:w, big:true, hint:'🔊 다시 듣기를 누르고, 끝소리(받침)를 잘 들어 봐요!'}),
    read:(w,e,others)=>({t:'quiz', q:w, read:true, say:w, lang:'ko-KR',
      opts:shuffle([e,...others]), ans:e, emoji:true, hint:'소리 내어 천천히 읽어 보고 그림을 골라요!'}),
    sent:(text,e,others)=>({t:'quiz', q:text, read:true, story:true, say:text, lang:'ko-KR',
      opts:shuffle([e,...others]), ans:e, emoji:true, hint:'문장을 소리 내어 읽고, 누가 나오는지 찾아봐요!'}),
    story:(text,question,ans,others,emoji)=>({t:'quiz', q:`${text}<div class="qq">❓ ${question}</div>`, read:true, story:true,
      say:`${text} ${question}`, lang:'ko-KR', opts:shuffle([ans,...others]), ans, emoji:!!emoji, hint:'이야기를 한 번 더 천천히 읽어 봐요. 답이 이야기 속에 숨어 있어요!'}),
    word:(w,e)=>({t:'speak', word:w, emoji:e, lang:'ko-KR'}),
  };

  // 8일차부터(lessons-more.js)도 같은 도우미를 쓸 수 있게 열어 둬요
  window.LESSON_KIT = { shuffle, items, grp, eul, near4, nextE, addPic, subPic, M, EN, KO };

  window.LESSONS = {
    math: { ver:2, name:'산수', icon:'🔢', color:'#ffe08a', dark:'#f2b632', days:[
      { title:'10까지 더하기', steps:[ M.add(2,3), M.add(4,1), M.add(3,3), M.add(5,2), M.add(1,6),
          M.add(4,4), M.add(6,3), M.add(2,7), M.add(5,5), M.add(3,6) ]},
      { title:'10까지 빼기', steps:[ M.sub(5,2), M.sub(7,3), M.sub(6,1), M.sub(8,4), M.sub(9,2),
          M.sub(10,3), M.sub(7,5), M.sub(9,6), M.sub(8,8), M.sub(10,7) ]},
      { title:'빈칸 채우기', steps:[ M.blank('3 + □ = 10'), M.blank('□ + 6 = 10'), M.blank('8 + □ = 10'), M.blank('4 + □ = 7'),
          M.blank('□ + 2 = 9'), M.blank('6 - □ = 4'), M.blank('9 - □ = 5'), M.blank('1 + □ = 10'), M.blank('□ - 3 = 5'), M.blank('□ + 5 = 10') ]},
      { title:'십몇 계산', steps:[ M.add(12,5), M.add(14,3), M.add(11,7), M.add(13,6), M.add(15,4),
          M.sub(16,3), M.sub(18,5), M.sub(19,7), M.sub(17,2), M.sub(15,5) ]},
      { title:'10을 넘는 더하기', steps:[ M.add(9,2), M.add(8,3), M.add(9,4), M.add(7,4), M.add(8,5),
          M.add(6,6), M.add(9,6), M.add(7,6), M.add(8,7), M.add(5,8) ]},
      { title:'10을 빌려 오는 빼기', steps:[ M.sub(11,2), M.sub(12,3), M.sub(13,4), M.sub(11,5), M.sub(14,6),
          M.sub(12,7), M.sub(15,7), M.sub(13,8), M.sub(16,9), M.sub(14,8) ]},
      { title:'이야기 문제 · 세 수', steps:[ M.three(2,'+',3,'+',4), M.three(5,'+',1,'+',3), M.three(9,'-',4,'-',1), M.three(4,'+',4,'+',2),
          M.story('사탕이 8개 있어요. 친구가 5개를 더 줬어요. 사탕은 모두 몇 개일까요?',13,'🍬','8 + 5', addPic(8,5,'🍬')),
          M.story('버스에 12명이 타고 있었는데 4명이 내렸어요. 버스에 남은 사람은 몇 명일까요?',8,'🚌','12 - 4', subPic(12,4,'🧑')),
          M.story('닭 한 마리의 다리는 2개예요. 닭 3마리의 다리는 모두 몇 개일까요?',6,'🐔','2 + 2 + 2', grp(items(2,'🦵'))+grp(items(2,'🦵'))+grp(items(2,'🦵'))),
          M.story('빨간 풍선이 7개, 파란 풍선이 6개 있어요. 풍선은 모두 몇 개일까요?',13,'🎈','7 + 6', addPic(7,6,'🎈')),
          M.story('쿠키 15개 중에서 9개를 먹었어요. 남은 쿠키는 몇 개일까요?',6,'🍪','15 - 9', subPic(15,9,'🍪')),
          M.story('연필이 10자루 있어요. 동생에게 3자루, 친구에게 2자루를 줬어요. 남은 연필은 몇 자루일까요?',5,'✏️','10 - 3 - 2', subPic(10,5,'✏️')) ]},
    ]},

    eng: { name:'영어', icon:'🔤', color:'#bfe2ff', dark:'#5aa9e6', days:[
      { title:'A B C D', steps:[ EN.tr('A'), EN.tr('B'), EN.tr('C'), EN.tr('D'),
          EN.letter('A',['C','D']), EN.letter('B',['D','A']),
          EN.word('apple','🍎','사과'), EN.word('ball','⚽','공'), EN.word('cat','🐱','고양이'), EN.word('dog','🐶','강아지'),
          EN.pick('cat','🐱',['🐶','🍎']), EN.pick('ball','⚽',['🐱','🍎']) ]},
      { title:'E F G H', steps:[ EN.tr('E'), EN.tr('F'), EN.tr('G'), EN.tr('H'),
          EN.letter('E',['F','H']), EN.letter('G',['E','F']),
          EN.word('egg','🥚','달걀'), EN.word('fish','🐟','물고기'), EN.word('grape','🍇','포도'), EN.word('hat','🎩','모자'),
          EN.pick('fish','🐟',['🥚','🎩']), EN.pick('egg','🥚',['🍇','🐶']) ]},
      { title:'I J K L M', steps:[ EN.tr('I'), EN.tr('J'), EN.tr('K'), EN.tr('L'), EN.tr('M'),
          EN.letter('K',['L','M']), EN.letter('J',['I','L']),
          EN.word('ice cream','🍦','아이스크림'), EN.word('kite','🪁','연'), EN.word('lion','🦁','사자'), EN.word('moon','🌙','달'),
          EN.pick('lion','🦁',['🌙','🪁']), EN.pick('moon','🌙',['🍦','🐱']) ]},
      { title:'N O P Q R', steps:[ EN.tr('N'), EN.tr('O'), EN.tr('P'), EN.tr('Q'), EN.tr('R'),
          EN.letter('P',['Q','R']), EN.letter('N',['O','M']),
          EN.word('nose','👃','코'), EN.word('orange','🍊','오렌지'), EN.word('pig','🐷','돼지'), EN.word('rabbit','🐰','토끼'),
          EN.pick('pig','🐷',['🐰','🍊']), EN.pick('orange','🍊',['👃','🦁']) ]},
      { title:'S T U V', steps:[ EN.tr('S'), EN.tr('T'), EN.tr('U'), EN.tr('V'),
          EN.letter('S',['U','V']), EN.letter('T',['V','S']),
          EN.word('sun','☀️','해'), EN.word('tree','🌳','나무'), EN.word('umbrella','☂️','우산'), EN.word('van','🚐','승합차'),
          EN.pick('tree','🌳',['☀️','🚐']), EN.pick('sun','☀️',['☂️','🐷']) ]},
      { title:'W X Y Z', steps:[ EN.tr('W'), EN.tr('X'), EN.tr('Y'), EN.tr('Z'),
          EN.letter('Z',['X','Y']), EN.letter('W',['Y','X']),
          EN.word('water','💧','물'), EN.word('fox','🦊','여우'), EN.word('yo-yo','🪀','요요'), EN.word('zebra','🦓','얼룩말'),
          EN.pick('zebra','🦓',['🦊','💧']), EN.pick('fox','🦊',['🦓','🐶']) ]},
      { title:'짧은 문장 말하기', steps:[
          EN.word('Hello!','👋','안녕!'), EN.word('I am happy.','😊','나는 행복해요.'),
          EN.word('I like apples.','🍎','나는 사과를 좋아해요.'), EN.word('It is a cat.','🐱','그건 고양이예요.'),
          EN.word('Thank you!','🙏','고마워요!'),
          EN.pick('I am happy.','😊',['🐱','🍎']), EN.pick('It is a cat.','🐱',['🐶','👋']), EN.pick('Hello!','👋',['🙏','😊']) ]},
    ]},

    kor: { ver:2, name:'한글', icon:'가', color:'#ffc4d4', dark:'#f27a9b', days:[
      { title:'받침 ㄱ ㄴ ㅁ ㅇ', steps:[ KO.tr('곰'), KO.tr('산'), KO.tr('강'),
          KO.listen('곰',['공','곡']), KO.listen('산',['삼','상']),
          KO.read('사슴','🦌',['🐻','🐰']), KO.read('수박','🍉',['🍎','🍌']), KO.read('종','🔔',['⚽','🎈']),
          KO.word('곰이 잠을 자요.','🐻'), KO.word('공을 굴려요.','⚽') ]},
      { title:'받침 ㄹ ㅂ ㅅ', steps:[ KO.tr('달'), KO.tr('밥'), KO.tr('옷'),
          KO.listen('달',['답','닷']), KO.listen('밥',['박','반']),
          KO.read('물','💧',['🔥','🌳']), KO.read('별','⭐',['🌙','☀️']), KO.read('연필','✏️',['📚','🎒']),
          KO.word('달이 밝아요.','🌙'), KO.word('옷을 입어요.','👕') ]},
      { title:'쌍자음 ㄲ ㄸ ㅃ ㅆ ㅉ', steps:[ KO.tr('꿀'), KO.tr('빵'), KO.tr('딸기'),
          KO.listen('뿔',['불','풀']), KO.listen('딸',['달','탈']),
          KO.read('딸기','🍓',['🍇','🍒']), KO.read('꽃','🌸',['🌳','🍀']), KO.read('짝꿍','🧑‍🤝‍🧑',['👶','🐶']),
          KO.word('빵이 맛있어요.','🍞'), KO.word('꽃이 예뻐요.','🌸') ]},
      { title:'헷갈리는 모음 ㅐ ㅔ ㅚ ㅟ', steps:[ KO.tr('새'), KO.tr('게'), KO.tr('귀'),
          KO.listen('귀',['기','구']), KO.listen('해',['허','하']),
          KO.read('새','🐦',['🐶','🦀']), KO.read('게','🦀',['🐦','🐶']), KO.read('개','🐶',['🦀','🐦']), KO.read('열쇠','🔑',['🔒','🚪']),
          KO.word('개가 멍멍 짖어요.','🐶'), KO.word('새가 노래해요.','🐦') ]},
      { title:'겹모음 ㅘ ㅝ ㅢ', steps:[ KO.tr('왕'), KO.tr('과자'), KO.tr('의자'),
          KO.listen('과자',['가자','고자']), KO.listen('의자',['이자','으자']),
          KO.read('사과','🍎',['🍐','🍑']), KO.read('왕관','👑',['🎩','🧢']), KO.read('병원','🏥',['🏫','🏠']),
          KO.word('사과를 먹어요.','🍎'), KO.word('의자에 앉아요.','🪑') ]},
      { title:'문장 읽기', steps:[ KO.tr('바다'),
          KO.sent('고양이가 공을 가지고 놀아요.','🐱',['🐶','🐰']), KO.sent('하늘에 무지개가 떴어요.','🌈',['⛄','☂️']),
          KO.sent('눈사람을 만들었어요.','⛄',['🌈','🏖️']), KO.sent('비가 와서 우산을 써요.','☂️',['☀️','⛄']),
          KO.sent('생일 케이크에 초를 꽂아요.','🎂',['🍕','🍦']),
          KO.word('하늘이 파래요.','🌤️'), KO.word('우리 같이 놀자!','🤗'), KO.word('오늘도 즐거웠어요.','😊') ]},
      { title:'이야기 읽고 답하기', steps:[
          KO.story('토끼가 당근 세 개를 가지고 있었어요. 친구 다람쥐에게 한 개를 주었어요.','토끼에게 남은 당근은 몇 개일까요?','두 개',['한 개','세 개']),
          KO.story('민지는 아침에 일어나서 세수를 했어요. 그리고 맛있는 우유를 마셨어요.','민지가 마신 것은 무엇일까요?','🥛',['🧃','🍵'],true),
          KO.story('비가 주룩주룩 내렸어요. 하준이는 노란 우산을 쓰고 학교에 갔어요.','하준이의 우산은 무슨 색일까요?','노란색',['빨간색','파란색']),
          KO.story('강아지 콩이는 공놀이를 좋아해요. 콩이는 공을 물고 신나게 달렸어요.','콩이가 좋아하는 놀이는 무엇일까요?','⚽',['🪁','🧩'],true),
          KO.word('토끼가 다람쥐에게 당근을 주었어요.','🥕'), KO.word('나는 책 읽기가 좋아요.','📚') ]},
    ]},
  };
})();
