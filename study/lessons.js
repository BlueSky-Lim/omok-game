// =============================================================
//  오늘의 공부 - 수업 내용
//  여기만 고치면 날짜별 내용이 바뀌어요.
//
//  단계(step) 종류
//   trace : 따라 쓰기          {t:'trace', ch:'Aa', say:'A'}
//   quiz  : 보고/듣고 고르기    {t:'quiz', q:'질문', say:'읽어 줄 말', pic:'그림 HTML', opts:[...], ans:정답, hint:'힌트'}
//   speak : 듣고 따라 말하기    {t:'speak', word:'apple', emoji:'🍎', ko:'사과'}
// =============================================================

(function(){
  const shuffle = a => { a=a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };

  // ---------- 산수 그림 도우미 ----------
  const items = (n,e,goneFrom=99) => Array.from({length:n},(_,i)=>`<span class="it${i>=goneFrom?' gone':''}">${e}</span>`).join('');
  const grp = (html,cls='') => `<div class="grp ${cls}">${html}</div>`;
  const KNUM = ['영','하나','둘','셋','넷','다섯','여섯','일곱','여덟','아홉','열'];
  const near = (ans,lo,hi) => {           // 정답 + 가까운 오답 2개 (3지선다)
    const c = shuffle([ans-1,ans+1,ans-2,ans+2].filter(v=>v>=lo&&v<=hi));
    return shuffle([ans, c[0], c[1]]);
  };
  const M = {
    count:(e,n)=>({t:'quiz', q:'몇 개일까요?', say:'몇 개일까요?', pic:grp(items(n,e)), opts:near(n,1,10), ans:n,
                   hint:'손가락으로 하나씩 짚으면서 "하나, 둘, 셋…" 세어 봐요!'}),
    more:(e,a,b,which)=>{       // which: 'more' | 'less'
      const A=items(a,e), B=items(b,e), ans = which==='more' ? (a>b?'왼쪽':'오른쪽') : (a<b?'왼쪽':'오른쪽');
      return {t:'quiz', q: which==='more'?'어느 쪽이 더 많을까요?':'어느 쪽이 더 적을까요?',
        say: which==='more'?'어느 쪽이 더 많을까요?':'어느 쪽이 더 적을까요?',
        pic: grp(A,'a')+'<span class="sign">vs</span>'+grp(B,'b'), opts:['왼쪽','오른쪽'], ans,
        hint:'두 쪽을 하나씩 짝지어 봐요. 짝이 없이 남는 쪽이 더 많아요!'};
    },
    add:(e,a,b)=>({t:'quiz', q:`${a} + ${b} = ?`, say:`${KNUM[a]} 더하기 ${KNUM[b]}는?`,
      pic: grp(items(a,e),'a')+'<span class="sign">+</span>'+grp(items(b,e),'b'), opts:near(a+b,1,10), ans:a+b,
      hint:'두 묶음을 합쳐서 모두 세어 봐요!'}),
    sub:(e,a,b)=>({t:'quiz', q:`${a} - ${b} = ?`, say:`${KNUM[a]} 빼기 ${KNUM[b]}는?`,
      pic: grp(items(a,e,a-b)), opts:near(a-b,0,10), ans:a-b,
      hint:'줄이 그어진 건 없어진 거예요. 남은 것만 세어 봐요!'}),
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

  // ---------- 한글 도우미 ----------
  const JAMO = {'ㄱ':'기역','ㄴ':'니은','ㄷ':'디귿','ㄹ':'리을','ㅁ':'미음','ㅂ':'비읍','ㅅ':'시옷','ㅇ':'이응','ㅈ':'지읒',
    'ㅊ':'치읓','ㅋ':'키읔','ㅌ':'티읕','ㅍ':'피읖','ㅎ':'히읗','ㅏ':'아','ㅑ':'야','ㅓ':'어','ㅕ':'여','ㅗ':'오','ㅛ':'요',
    'ㅜ':'우','ㅠ':'유','ㅡ':'으','ㅣ':'이'};
  const KO = {
    tr:(c)=>({t:'trace', ch:c, say:JAMO[c]||c, lang:'ko-KR'}),
    syl:(s,others)=>({t:'quiz', q:'🔊 잘 듣고 글자를 골라요', say:s, lang:'ko-KR', listen:true,
      opts:shuffle([s,...others]), ans:s, big:true, hint:'🔊 버튼을 눌러 한 번 더 들어 봐요!'}),
    make:(a,b,s,others)=>({t:'quiz', q:`${a} + ${b} = ?`, say:`${JAMO[a]}에 ${JAMO[b]}를 더하면?`, lang:'ko-KR',
      opts:shuffle([s,...others]), ans:s, big:true, hint:`${JAMO[a]} 소리와 ${JAMO[b]} 소리를 빨리 붙여서 읽어 봐요!`}),
    word:(w,e)=>({t:'speak', word:w, emoji:e, lang:'ko-KR'}),
    pick:(w,e,others)=>({t:'quiz', q:'🔊 잘 듣고 그림을 골라요', say:w, lang:'ko-KR', listen:true,
      opts:shuffle([e,...others]), ans:e, emoji:true, hint:'🔊 버튼을 눌러 한 번 더 들어 봐요!'}),
  };

  window.LESSONS = {
    math: { name:'산수', icon:'🔢', color:'#ffe08a', dark:'#f2b632', days:[
      { title:'하나 둘 셋 세기', steps:[ M.count('🍎',2), M.count('🐥',3), M.count('⭐',1), M.count('🍓',4),
          M.count('🎈',3), M.count('🐟',5), M.count('🍪',4), M.count('🌷',5) ]},
      { title:'열까지 세기', steps:[ M.count('🍎',6), M.count('🐥',5), M.count('⭐',7), M.count('🍓',8),
          M.count('🎈',6), M.count('🐟',9), M.count('🍪',10), M.count('🌷',7) ]},
      { title:'어느 쪽이 많을까?', steps:[ M.more('🍎',3,1,'more'), M.more('🐥',2,4,'more'), M.more('⭐',5,2,'more'),
          M.more('🍓',1,3,'less'), M.more('🎈',4,3,'more'), M.more('🐟',2,5,'less'), M.more('🍪',6,4,'more'), M.more('🌷',3,5,'less') ]},
      { title:'하나 더하기', steps:[ M.add('🍎',1,1), M.add('🐥',2,1), M.add('⭐',3,1), M.add('🍓',1,2),
          M.add('🎈',4,1), M.add('🐟',1,3), M.add('🍪',5,1), M.add('🌷',1,4) ]},
      { title:'모으기 (더하기)', steps:[ M.add('🍎',2,2), M.add('🐥',3,2), M.add('⭐',2,3), M.add('🍓',1,3),
          M.add('🎈',4,1), M.add('🐟',3,3), M.add('🍪',2,4), M.add('🌷',5,1) ]},
      { title:'덜어내기 (빼기)', steps:[ M.sub('🍎',2,1), M.sub('🐥',3,1), M.sub('⭐',4,2), M.sub('🍓',3,2),
          M.sub('🎈',5,1), M.sub('🐟',4,1), M.sub('🍪',5,3), M.sub('🌷',5,2) ]},
      { title:'복습 놀이', steps:[ M.count('🍎',7), M.add('🐥',2,3), M.sub('⭐',4,1), M.more('🍓',3,6,'more'),
          M.add('🎈',3,3), M.sub('🐟',5,2), M.add('🍪',4,2), M.sub('🌷',6,3) ]},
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

    kor: { name:'한글', icon:'가', color:'#ffc4d4', dark:'#f27a9b', days:[
      { title:'ㄱ ㄴ ㄷ ㄹ', steps:[ KO.tr('ㄱ'), KO.tr('ㄴ'), KO.tr('ㄷ'), KO.tr('ㄹ'),
          KO.syl('가',['나','다']), KO.syl('라',['다','가']),
          KO.word('가방','🎒'), KO.word('나무','🌳'), KO.word('도토리','🌰'), KO.word('라면','🍜'),
          KO.pick('나무','🌳',['🎒','🍜']), KO.pick('라면','🍜',['🌰','🌳']) ]},
      { title:'ㅁ ㅂ ㅅ ㅇ', steps:[ KO.tr('ㅁ'), KO.tr('ㅂ'), KO.tr('ㅅ'), KO.tr('ㅇ'),
          KO.syl('마',['바','사']), KO.syl('아',['마','바']),
          KO.word('모자','🧢'), KO.word('바나나','🍌'), KO.word('사과','🍎'), KO.word('오리','🦆'),
          KO.pick('사과','🍎',['🍌','🦆']), KO.pick('오리','🦆',['🧢','🍎']) ]},
      { title:'ㅈ ㅊ ㅋ ㅌ', steps:[ KO.tr('ㅈ'), KO.tr('ㅊ'), KO.tr('ㅋ'), KO.tr('ㅌ'),
          KO.syl('자',['차','카']), KO.syl('타',['카','자']),
          KO.word('자동차','🚗'), KO.word('치즈','🧀'), KO.word('코끼리','🐘'), KO.word('토끼','🐰'),
          KO.pick('토끼','🐰',['🐘','🚗']), KO.pick('치즈','🧀',['🐰','🍎']) ]},
      { title:'ㅍ ㅎ 그리고 ㅏ ㅑ', steps:[ KO.tr('ㅍ'), KO.tr('ㅎ'), KO.tr('ㅏ'), KO.tr('ㅑ'),
          KO.syl('파',['하','타']), KO.syl('야',['아','하']),
          KO.word('포도','🍇'), KO.word('피자','🍕'), KO.word('하마','🦛'), KO.word('호랑이','🐯'),
          KO.pick('호랑이','🐯',['🦛','🍇']), KO.pick('피자','🍕',['🍇','🐯']) ]},
      { title:'ㅓ ㅗ ㅜ ㅣ', steps:[ KO.tr('ㅓ'), KO.tr('ㅗ'), KO.tr('ㅜ'), KO.tr('ㅣ'),
          KO.syl('오',['우','어']), KO.syl('이',['어','오']),
          KO.word('우유','🥛'), KO.word('오이','🥒'), KO.word('아이','👧'), KO.word('이','🦷'),
          KO.pick('우유','🥛',['🥒','🦷']), KO.pick('오이','🥒',['🥛','👧']) ]},
      { title:'글자 만들기', steps:[ KO.tr('가'), KO.tr('나'), KO.tr('고'), KO.tr('무'),
          KO.make('ㄱ','ㅏ','가',['나','고']), KO.make('ㅁ','ㅜ','무',['모','누']), KO.make('ㅂ','ㅣ','비',['바','디']),
          KO.word('기차','🚂'), KO.word('거미','🕷️'), KO.word('구두','👞'), KO.word('바지','👖'),
          KO.pick('기차','🚂',['👖','🕷️']) ]},
      { title:'짧은 문장 말하기', steps:[
          KO.word('안녕하세요','👋'), KO.word('고마워요','🙏'), KO.word('사랑해요','❤️'),
          KO.word('사과가 좋아요','🍎'), KO.word('토끼가 뛰어요','🐰'),
          KO.pick('사랑해요','❤️',['👋','🍎']), KO.pick('토끼가 뛰어요','🐰',['🍎','🙏']), KO.pick('안녕하세요','👋',['❤️','🐰']) ]},
    ]},
  };
})();
