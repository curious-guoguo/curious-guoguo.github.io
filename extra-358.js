/* =========================================================
   extra-358.js —— 3.5.9 增量层
   1) 去掉 3.5.7 里与 Little Alchemy 合集项重复的 Little Alchemy 2 卡
      （同一地址 littlealchemy2.com 已经在「Little Alchemy」合集里）；
   2) 把已经超时的 tafang123.com 原地换成 Kingdom Rush，张数与位置不变；
   3) 补 13 个站点（游乐场 7 + 百宝箱 6，六语文案齐），
      不动 data.js / extra.js / extra-355.js / extra-356.js / extra-357.js；
      回退时删掉 index.html 里这一行即可。
   4) 写入 3.5.9 的全局版本号，交给 extra-355.js 的版本戳同步读取。
   加载顺序：data.js → extra.js → extra-355.js → extra-356.js → extra-357.js
            → 本文件 → core.js → app.js。
   3.5.9 · extra-358.js · 2026-12-13
   ========================================================= */

window.__SITE_VERSION = '3.5.9';
window.__SITE_VERSION_DATE = '2026-12-13';

(function applyExtra358Cards() {
  var D = window.SITE_DATA;
  if (!D || !D.cards) return;

  var titleOf = function (c) {
    if (typeof c.title === 'string') return c.title;
    return (c.title && c.title.zh) || '';
  };

  // 3.5.7 的 Little Alchemy 2 与 data.js 里 Little Alchemy 合集的
  // 「二代（推荐）」指向同一个网址，去掉重复卡，保留原有合集。
  if (D.cards.arcade) {
    D.cards.arcade = D.cards.arcade.filter(function (c) {
      return !(titleOf(c) === 'Little Alchemy 2' && c.url === 'https://littlealchemy2.com/');
    });
    // 3.5.9 体检：tafang123.com 已连续超时，原地换成同类的 Kingdom Rush。
    D.cards.arcade.forEach(function (c) {
      if (c && c.url === 'https://tafang123.com/') {
        c.url = 'https://www.kingdomrush.com/';
        c.icon = 'https://www.kingdomrush.com/images/favicons/favicon-32x32.png';
        c.iconFallback = '🏰';
      }
    });
  }

  var ARCADE = [
    { title: 'Townscaper',
      desc: {
        zh: '在水面上随手点房子，街道和拱桥自己长出来，没有任务，适合发呆搭一座小城',
        'zh-TW': '在水面上隨手點房子，街道和拱橋自己長出來，沒有任務，適合發呆搭一座小城',
        en: 'Click houses onto the water and let streets and arches grow themselves — no goals, just a quiet little town',
        ja: '水面に家をぽんぽん置くと、通りやアーチが自然に伸びていく。目的はなく、ぼんやり小さな街を作るだけ',
        ko: '물 위에 집을 찍찍 놓으면 거리와 아치가 알아서 자랍니다. 목표 없이 멍하니 작은 마을을 짓기 좋아요',
        fr: 'Posez des maisons sur l’eau et laissez rues et arches pousser toutes seules : aucun objectif, juste une petite ville tranquille'
      },
      url: 'https://oskarstalberg.com/Townscaper/', icon: 'https://oskarstalberg.com/Townscaper/TemplateData/favicon.ico', iconFallback: '🏘️' },
    { title: 'Hole.io',
      desc: {
        zh: '控制一个黑洞在城里横冲直撞，吞掉长椅、汽车和楼房，越吃越大',
        'zh-TW': '控制一個黑洞在城裡橫衝直撞，吞掉長椅、汽車和樓房，越吃越大',
        en: 'Steer a black hole through town, swallow benches, cars and buildings, and grow bigger with every bite',
        ja: '黒穴を操作して街を暴れ回り、ベンチ、車、建物を飲み込んでどんどん大きく',
        ko: '블랙홀을 조종해 도시를 누비며 벤치, 자동차, 건물을 삼켜 점점 커지는 게임',
        fr: 'Pilotez un trou noir en ville, avalez bancs, voitures et immeubles, et grossissez à chaque bouchée'
      },
      url: 'https://hole-io.com/', icon: 'https://framerusercontent.com/images/0bc42FVMQzvbtsSsoae01IEZWU.png', iconFallback: '🕳️' },
    { title: 'Paper.io 2',
      desc: {
        zh: '拖着小方块一路画地盘，绕回自己的线把区域圈起来，别被别人从中间截断',
        'zh-TW': '拖著小方塊一路畫地盤，繞回自己的線把區域圈起來，別被別人從中間截斷',
        en: 'Drag your square to paint territory, loop back to claim the area, and don’t let anyone cut your trail',
        ja: '四角を動かして陣地を塗り、自分の線まで戻って囲い込む。途中で切られないように',
        ko: '네모를 움직여 영역을 칠하고 자기 선으로 돌아와 땅을 차지하세요. 중간에 끊기면 안 됩니다',
        fr: 'Déplacez votre carré pour peindre le territoire, bouclez sur votre trace pour le conquérir, sans vous faire couper'
      },
      url: 'https://paper-io.com/', icon: 'https://framerusercontent.com/images/0bc42FVMQzvbtsSsoae01IEZWU.png', iconFallback: '🟦' },
    { title: 'Globle',
      desc: {
        zh: '每天随机一个国家，输入国名后看颜色深浅判断远近，越红表示越接近',
        'zh-TW': '每天隨機一個國家，輸入國名後看顏色深淺判斷遠近，越紅表示越接近',
        en: 'A random country each day: guess a name and read the colour heat to see how close you are — redder means nearer',
        ja: '毎日ランダムな国がお題。国名を入れると色の濃さで距離がわかり、赤いほど近い',
        ko: '매일 무작위 국가가 정답. 나라 이름을 입력하면 색 농도로 거리를 알려 주고, 빨갈수록 가깝습니다',
        fr: 'Un pays au hasard chaque jour : entrez un nom et lisez la couleur pour voir si vous vous rapprochez — plus c’est rouge, plus c’est proche'
      },
      url: 'https://globle-game.com/', icon: 'https://globle-game.com/favicon.ico', iconFallback: '🌍' },
    { title: 'Worldle',
      desc: {
        zh: '看一个国家的轮廓猜名字，猜完会给出距离和方向，像在地图上玩 Wordle',
        'zh-TW': '看一個國家的輪廓猜名字，猜完會給出距離和方向，像在地圖上玩 Wordle',
        en: 'Guess the country from its silhouette; each try gives distance and direction, like Wordle on a map',
        ja: '国のシルエットを見て名前を当てる。挑戦ごとに距離と方角がわかり、地図版Wordleのよう',
        ko: '나라의 실루엣만 보고 이름을 맞히는 게임. 시도할 때마다 거리와 방향을 알려 줘 지도 위 Wordle 같습니다',
        fr: 'Devinez le pays à partir de sa silhouette ; chaque essai donne distance et direction, un Wordle sur la carte'
      },
      url: 'https://worldle.teuteuf.fr/', icon: 'https://worldle.teuteuf.fr/favicon.ico', iconFallback: '🗺️' },
    { title: 'Narrow One',
      desc: {
        zh: '拿弓箭在城堡里对射，翻窗、绕后、占点，一局很短，输了马上能再来',
        'zh-TW': '拿弓箭在城堡裡對射，翻窗、繞後、佔點，一局很短，輸了馬上能再來',
        en: 'A bow-and-arrow castle shooter: vault windows, flank, hold the point; short rounds, instant rematches',
        ja: '弓矢で城を撃ち合う。窓を越え、回り込み、拠点を守る。1ラウンドが短く、すぐ再戦できる',
        ko: '활과 화살로 성에서 싸우는 슈터. 창문을 넘고 우회해 거점을 지키세요. 한 판이 짧아 바로 재대결 가능',
        fr: 'Un shooter à l’arc dans un château : sautez les fenêtres, contournez, tenez le point ; manches courtes et revanches immédiates'
      },
      url: 'https://narrow.one/', icon: 'https://narrow.one/static/favicon.svg', iconFallback: '🏹' },
    { title: 'Wormszone',
      desc: {
        zh: '贪吃蛇式竞技场，吃掉光点和更大的对手，身体越长为王，别撞到别人',
        'zh-TW': '貪吃蛇式競技場，吃掉光點和更大的對手，身體越長為王，別撞到別人',
        en: 'A snake-style arena: eat orbs and bigger rivals to grow, become the longest, and don’t crash into anyone',
        ja: '蛇型アリーナ。光る粒や大きな相手を食べて伸び、最長を目指す。ぶつからないように',
        ko: '뱀 스타일 아레나. 빛나는 알갱이와 큰 상대를 먹어 길어지고, 가장 길게 자라세요. 부딪히면 끝',
        fr: 'Une arène façon serpent : mangez des orbes et des rivaux plus gros pour grandir, devenez le plus long sans percuter personne'
      },
      url: 'https://wormszone.io/', icon: 'https://wormszone.io/img/icon-ajo89.webp', iconFallback: '🐍' }
  ];

  var TOOLS = [
    { title: 'Favicon.io',
      desc: {
        zh: '用文字、emoji 或一张图生成整套 favicon，下载后直接放进站点根目录',
        'zh-TW': '用文字、emoji 或一張圖生成整套 favicon，下載後直接放進站點根目錄',
        en: 'Generate a full favicon set from text, an emoji or an image, then drop the files into your site root',
        ja: '文字、絵文字、画像からfavicon一式を生成。ダウンロードしてサイト直下に置くだけ',
        ko: '텍스트, 이모지, 이미지로 favicon 세트를 만들고 내려받아 사이트 루트에 넣으세요',
        fr: 'Générez un jeu complet de favicons depuis un texte, un emoji ou une image, puis déposez-les à la racine du site'
      },
      url: 'https://favicon.io/', icon: 'https://favicon.io/favicon.ico', iconFallback: '🔖' },
    { title: 'Transform.tools',
      desc: {
        zh: 'JSON、YAML、XML、CSV、TypeScript 等格式互转，左边贴进去右边直接出结果',
        'zh-TW': 'JSON、YAML、XML、CSV、TypeScript 等格式互轉，左邊貼進去右邊直接出結果',
        en: 'Convert JSON, YAML, XML, CSV, TypeScript and more — paste on the left and copy the result on the right',
        ja: 'JSON、YAML、XML、CSV、TypeScriptなどを相互変換。左に貼れば右に結果が出る',
        ko: 'JSON, YAML, XML, CSV, TypeScript 등 형식을 상호 변환. 왼쪽에 붙이면 오른쪽에 결과가 나옵니다',
        fr: 'Convertissez JSON, YAML, XML, CSV, TypeScript et plus : collez à gauche, copiez le résultat à droite'
      },
      url: 'https://transform.tools/', icon: 'https://transform.tools/static/favicon.png', iconFallback: '🔁' },
    { title: 'SVGOMG',
      desc: {
        zh: '拖进 SVG 就能压缩，右边实时看效果，还能删掉编辑器留下的多余节点',
        'zh-TW': '拖進 SVG 就能壓縮，右邊即時看效果，還能刪掉編輯器留下的多餘節點',
        en: 'Drop in an SVG to shrink it, compare the result live on the right, and strip leftover editor nodes',
        ja: 'SVGをドロップするだけで圧縮。右側で結果をリアルタイム確認し、エディタの余分なノードも削除',
        ko: 'SVG를 끌어다 놓으면 압축되고 오른쪽에서 실시간 결과를 확인할 수 있습니다. 편집기에서 남은 불필요한 노드도 제거',
        fr: 'Déposez un SVG pour le compresser, comparez le résultat en direct à droite et supprimez les nœuds inutiles laissés par l’éditeur'
      },
      url: 'https://jakearchibald.github.io/svgomg/', icon: 'https://jakearchibald.github.io/svgomg/imgs/icon.png', iconFallback: '🧼' },
    { title: 'WordCounter',
      desc: {
        zh: '贴文章就数字数、词数、句数和阅读时间，写作业或简介时用来卡长度',
        'zh-TW': '貼文章就數字數、詞數、句數和閱讀時間，寫作業或簡介時用來卡長度',
        en: 'Paste an article to count characters, words and sentences, and estimate reading time — handy for length limits',
        ja: '文章を貼ると文字数、単語数、文数、読了時間を計算。課題や紹介文の長さ調整に',
        ko: '글을 붙여 넣으면 글자 수, 단어 수, 문장 수, 읽는 시간을 계산. 과제나 소개 글 길이 맞추기에 유용',
        fr: 'Collez un texte pour compter caractères, mots et phrases et estimer le temps de lecture — pratique pour les limites'
      },
      url: 'https://wordcounter.net/', icon: 'https://wordcounter.net/favicon.ico', iconFallback: '🔢' },
    { title: 'CSS Gradient',
      desc: {
        zh: '拖两个色标调渐变，角度和透明度都能改，满意后直接复制 CSS',
        'zh-TW': '拖兩個色標調漸變，角度和透明度都能改，滿意後直接複製 CSS',
        en: 'Drag two colour stops to build a gradient, tweak angle and opacity, then copy the CSS',
        ja: '2つの色停止点を動かしてグラデーションを作成。角度と透明度を調整し、CSSをコピー',
        ko: '두 색상 지점을 움직여 그라데이션을 만들고 각도와 투명도를 조절한 뒤 CSS를 복사하세요',
        fr: 'Déplacez deux arrêts de couleur pour créer un dégradé, réglez angle et opacité, puis copiez le CSS'
      },
      url: 'https://cssgradient.io/', icon: 'https://cssgradient.io/favicon.ico', iconFallback: '🌈' },
    { title: 'DevDocs',
      desc: {
        zh: '把几十种开发文档收在一个搜索框里，离线也能查，写代码时不用来回开官网',
        'zh-TW': '把幾十種開發文件收在一個搜尋框裡，離線也能查，寫程式時不用來回開官網',
        en: 'Dozens of API docs in one searchable place, available offline — no tab-hopping to official sites',
        ja: '数十種類の開発ドキュメントを1つの検索窓に。オフラインでも読めて、公式サイトを開き直さずに済む',
        ko: '수십 가지 개발 문서를 한 검색창에 모았습니다. 오프라인에서도 볼 수 있어 공식 사이트를 오갈 필요가 없습니다',
        fr: 'Des dizaines de docs API dans une seule recherche, disponibles hors ligne — plus besoin d’ouvrir les sites officiels'
      },
      url: 'https://devdocs.io/', icon: 'https://devdocs.io/favicon.ico', iconFallback: '📚' }
  ];

  if (D.cards.arcade) D.cards.arcade = D.cards.arcade.concat(ARCADE);
  if (D.cards.tools) D.cards.tools = D.cards.tools.concat(TOOLS);
})();
