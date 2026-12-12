/* =========================================================
   extra-3510.js —— 3.5.10 增量层
   1) 修两个图标地址：CloudConvert 的 favicon.ico 是 0 字节，
      suziyue1227 的 favicon.ico 是 404，换成各自站点的可用图标；
   2) 补 14 个站点（游乐场 7 + 百宝箱 7，六语文案齐），
      不动 data.js / extra.js / extra-355.js / extra-356.js /
      extra-357.js / extra-358.js；
   3) 写入 3.5.10 的全局版本号，交给 extra-355.js 的版本戳同步读取。
   加载顺序：… → extra-357.js → extra-358.js → 本文件 → core.js → app.js。
   3.5.10 · extra-3510.js · 2026-12-13
   ========================================================= */

window.__SITE_VERSION = '3.5.10';
window.__SITE_VERSION_DATE = '2026-12-13';

(function applyExtra3510Cards() {
  var D = window.SITE_DATA;
  if (!D || !D.cards) return;

  var titleOf = function (c) {
    if (typeof c.title === 'string') return c.title;
    return (c.title && c.title.zh) || '';
  };
  var all = ['arcade', 'tools', 'links'];
  var find = function (title) {
    for (var i = 0; i < all.length; i++) {
      var list = D.cards[all[i]] || [];
      for (var j = 0; j < list.length; j++) {
        if (titleOf(list[j]) === title) return list[j];
      }
    }
    return null;
  };

  // 3.5.9 体检：CloudConvert 的 /favicon.ico 返回 0 字节；
  // suziyue1227 的 /favicon.ico 返回 404，站点自己在 <link rel="icon"> 里用了 Luogu 图床。
  var cloudconvert = find('CloudConvert');
  if (cloudconvert) {
    cloudconvert.icon = 'https://static.cloudconvert.com/build/assets/favicon-144-Cew_0rgK.png';
  }
  var suziyue = find('suziyue1227');
  if (suziyue) {
    suziyue.icon = 'https://cdn.luogu.com.cn/upload/image_hosting/uoba4bc0.webp';
  }

  var ARCADE = [
    { title: 'Drawasaurus',
      desc: {
        zh: '开个房间轮流画词，其他人抢答，画得越离谱越好笑，支持自定义词库',
        'zh-TW': '開個房間輪流畫詞，其他人搶答，畫得越離譜越好笑，支援自訂詞庫',
        en: 'Take turns drawing a word while everyone else guesses — the messier the drawing, the better',
        ja: '順番に言葉を絵にして、みんなが当てる。ヘタな絵ほど笑える、部屋を立てて遊ぶタイプ',
        ko: '돌아가며 단어를 그리고 다른 사람이 맞히는 게임. 그림이 엉망일수록 더 웃기고 방을 만들어 즐길 수 있어요',
        fr: 'Dessinez un mot chacun votre tour pendant que les autres devinent : plus le dessin est raté, plus on rit'
      },
      url: 'https://www.drawasaurus.org/', icon: 'https://www.drawasaurus.org/favicon.ico', iconFallback: '🎨' },
    { title: 'Broken Picturephone',
      desc: {
        zh: '一人画一句、下一人照画再传下去，最后看整串画和句子歪成什么样',
        'zh-TW': '一人畫一句、下一人照畫再傳下去，最後看整串畫和句子歪成什麼樣',
        en: 'A drawing-and-writing telephone: each person redraws what they see and the story drifts hilariously',
        ja: 'お絵かき伝言ゲーム。前の人の絵を次の人が描き直し、最後には話がどんどん変わる',
        ko: '그림과 글을 이어가는 전화 게임. 앞사람의 그림을 다음 사람이 다시 그리면서 이야기가 점점 이상해져요',
        fr: 'Un téléphone dessiné : chacun redessine ce qu’il voit et l’histoire dérive joyeusement'
      },
      url: 'https://www.brokenpicturephone.com/', icon: 'https://www.brokenpicturephone.com/favicon.ico', iconFallback: '📞' },
    { title: 'Seterra',
      desc: {
        zh: '国家、首都、旗帜、河流都能拿来测验，点地图答题，错题会当场标出来',
        'zh-TW': '國家、首都、旗幟、河流都能拿來測驗，點地圖答題，錯題會當場標出來',
        en: 'Quiz yourself on countries, capitals, flags and rivers by clicking the map; mistakes show up right away',
        ja: '国名、首都、国旗、河川を地図クリックで覚えるクイズ。間違えるとその場で表示される',
        ko: '국가, 수도, 국기, 강을 지도에서 클릭해 맞히는 퀴즈. 틀리면 바로 표시됩니다',
        fr: 'Quiz sur pays, capitales, drapeaux et fleuves en cliquant sur la carte ; les erreurs s’affichent aussitôt'
      },
      url: 'https://www.seterra.com/', icon: 'https://www.seterra.com/_next/static/media/favicon-seterra.32cc6618.png', iconFallback: '🌐' },
    { title: 'TimeGuessr',
      desc: {
        zh: '看一张老照片，同时猜拍摄地点和年代，两个都越准分越高',
        'zh-TW': '看一張老照片，同時猜拍攝地點和年代，兩個都越準分越高',
        en: 'Study an old photo and guess both where and when it was taken — the closer both are, the higher you score',
        ja: '古い写真を見て、撮影場所と年代を同時に当てる。どちらも近いほど高得点',
        ko: '옛 사진을 보고 촬영 장소와 연도를 함께 맞히세요. 둘 다 가까울수록 점수가 높아요',
        fr: 'Observez une vieille photo et devinez le lieu et l’année : plus les deux sont proches, plus vous marquez'
      },
      url: 'https://timeguessr.com/', icon: 'https://timeguessr.com/favicon-32x32.png', iconFallback: '🕰️' },
    { title: 'Contexto',
      desc: {
        zh: '输入一个词，AI 会告诉你离答案有多近，靠排名一步步逼近那个隐藏词',
        'zh-TW': '輸入一個詞，AI 會告訴你離答案有多近，靠排名一步步逼近那個隱藏詞',
        en: 'Type a word and the AI ranks how close you are, then keep narrowing in on the hidden word',
        ja: '単語を入力するとAIが答えとの近さを順位で教えてくれる。隠れた単語に少しずつ近づこう',
        ko: '단어를 입력하면 AI가 정답과 얼마나 가까운지 순위로 알려 줍니다. 숨은 단어에 조금씩 다가가세요',
        fr: 'Tapez un mot et l’IA vous classe selon sa proximité avec la réponse, puis affinez jusqu’au mot caché'
      },
      url: 'https://contexto.me/', icon: 'https://contexto.me/logo192.png', iconFallback: '🔤' },
    { title: 'Waffle',
      desc: {
        zh: '每天一局华夫饼字谜，把字母块换位置，横竖都要拼成单词',
        'zh-TW': '每天一局華夫餅字謎，把字母塊換位置，橫豎都要拼成單詞',
        en: 'A daily waffle-shaped word puzzle: swap letters until every row and column makes a word',
        ja: '毎日ひとつ、ワッフル型の文字パズル。タイルを入れ替えて、縦横すべてを単語に',
        ko: '매일 하나씩 나오는 와플 모양 단어 퍼즐. 타일을 바꿔 가로세로 모두 단어로 만드세요',
        fr: 'Un puzzle de mots en forme de gaufre chaque jour : échangez les lettres pour compléter toutes les lignes et colonnes'
      },
      url: 'https://wafflegame.net/', icon: 'https://wafflegame.net/favicon.ico', iconFallback: '🧇' },
    { title: 'MapCrunch',
      desc: {
        zh: '随机丢到世界某个街角，只能看街景，靠路牌、车牌和建筑猜自己在哪',
        'zh-TW': '隨機丟到世界某個街角，只能看街景，靠路牌、車牌和建築猜自己在哪',
        en: 'Drop into a random Street View corner and work out where you are from signs, plates and buildings',
        ja: '世界のどこかの街角にランダムに降り立つ。標識やナンバー、建物を手がかりに場所を当てる',
        ko: '세계 어딘가의 거리로 순간이동해 거리 풍경만 보고 표지판, 번호판, 건물로 위치를 맞히세요',
        fr: 'Débarquez à un coin de rue aléatoire et devinez où vous êtes grâce aux panneaux, plaques et bâtiments'
      },
      url: 'https://www.mapcrunch.com/', icon: 'https://www.mapcrunch.com/favicon.ico', iconFallback: '🌍' }
  ];

  var TOOLS = [
    { title: 'JSFiddle',
      desc: {
        zh: '左边写 HTML/CSS/JS，右边立刻看结果，调一小段效果不用在本机建项目',
        'zh-TW': '左邊寫 HTML/CSS/JS，右邊立刻看結果，調一小段效果不用在本機建專案',
        en: 'Write HTML, CSS and JS on one side and see the result instantly — no local project needed for a quick test',
        ja: 'HTML/CSS/JSを書いてその場で結果を確認。ちょっとした動作テストに、ローカル環境は不要',
        ko: 'HTML, CSS, JS를 쓰고 바로 결과를 확인하세요. 짧은 테스트를 위해 로컬 프로젝트를 만들 필요가 없습니다',
        fr: 'Écrivez HTML, CSS et JS et voyez le résultat immédiatement, sans créer de projet local pour un test rapide'
      },
      url: 'https://jsfiddle.net/', icon: 'https://jsfiddle.net/img/favicon.png', iconFallback: '🧪' },
    { title: 'Diffchecker',
      desc: {
        zh: '两段文字或两个文件贴进去，逐行标出增删改，改稿前后差在哪一眼就看到',
        'zh-TW': '兩段文字或兩個檔案貼進去，逐行標出增刪改，改稿前後差在哪一眼就看到',
        en: 'Paste two texts or files and see added, removed and changed lines highlighted side by side',
        ja: '2つのテキストやファイルを貼るだけで、追加・削除・変更を一行ずつ色分けして表示',
        ko: '두 텍스트나 파일을 붙여 넣으면 추가, 삭제, 변경된 줄을 나란히 표시해 줍니다',
        fr: 'Collez deux textes ou fichiers et voyez les lignes ajoutées, supprimées et modifiées côte à côte'
      },
      url: 'https://www.diffchecker.com/', icon: 'https://www.diffchecker.com/favicon.ico', iconFallback: '🔍' },
    { title: 'TableConvert',
      desc: {
        zh: '把 Excel、CSV、Markdown、HTML、JSON 表格互相转换，粘进去就能复制另一种格式',
        'zh-TW': '把 Excel、CSV、Markdown、HTML、JSON 表格互相轉換，貼進去就能複製另一種格式',
        en: 'Convert tables between Excel, CSV, Markdown, HTML and JSON — paste one format and copy another',
        ja: 'Excel、CSV、Markdown、HTML、JSONの表を相互変換。貼り付けて別形式をコピーするだけ',
        ko: 'Excel, CSV, Markdown, HTML, JSON 표를 서로 변환. 붙여 넣고 다른 형식을 복사하세요',
        fr: 'Convertissez des tableaux entre Excel, CSV, Markdown, HTML et JSON : collez un format, copiez l’autre'
      },
      url: 'https://tableconvert.com/', icon: 'https://tableconvert.com/icons/icon-96x96.png', iconFallback: '📊' },
    { title: 'Easings.net',
      desc: {
        zh: '把 CSS 的缓动曲线画成图和代码，点一下就能比较 ease、spring 这些手感',
        'zh-TW': '把 CSS 的緩動曲線畫成圖和程式碼，點一下就能比較 ease、spring 這些手感',
        en: 'See CSS easing curves as graphs and code, and compare how ease, spring and friends actually feel',
        ja: 'CSSイージング曲線をグラフとコードで確認。easeやspringの動きを比べられる',
        ko: 'CSS 이징 곡선을 그래프와 코드로 보고 ease, spring 등의 움직임을 비교하세요',
        fr: 'Visualisez les courbes d’easing CSS en graphiques et en code, et comparez le ressenti de ease, spring, etc.'
      },
      url: 'https://easings.net/', icon: 'https://easings.net/96.8aa68ac4.png', iconFallback: '🎞️' },
    { title: 'Fontpair',
      desc: {
        zh: '直接看标题字体和正文字体的搭配样张，找组合比一页页翻字体库快',
        'zh-TW': '直接看標題字體和正文字體的搭配樣張，找組合比一頁頁翻字體庫快',
        en: 'Browse ready-made heading-and-body font pairings — faster than flipping through a whole font library',
        ja: '見出しと本文のフォント組み合わせをサンプルで比較。フォント集を1つずつ見るより早い',
        ko: '제목과 본문 폰트 조합 샘플을 바로 비교하세요. 폰트 라이브러리를 하나씩 뒤지는 것보다 빠릅니다',
        fr: 'Parcourez des associations de polices titre-texte déjà prêtes, plus rapide que feuilleter toute une bibliothèque'
      },
      url: 'https://www.fontpair.co/', icon: 'https://www.fontpair.co/favicon.png', iconFallback: '🔠' },
    { title: 'WebAIM Contrast',
      desc: {
        zh: '输入前景色和背景色，立刻算对比度，并标出正文、按钮文字是否达到 WCAG 标准',
        'zh-TW': '輸入前景色和背景色，立刻算對比度，並標出正文、按鈕文字是否達到 WCAG 標準',
        en: 'Enter foreground and background colours to get the contrast ratio and see whether text and buttons pass WCAG',
        ja: '文字色と背景色を入れるとコントラスト比を計算し、本文やボタンがWCAG基準を満たすか表示',
        ko: '전경색과 배경색을 입력하면 대비율을 계산하고 본문과 버튼이 WCAG 기준을 통과하는지 보여 줍니다',
        fr: 'Entrez les couleurs de texte et de fond pour obtenir le contraste et voir si textes et boutons passent WCAG'
      },
      url: 'https://webaim.org/resources/contrastchecker/', icon: 'https://webaim.org/media/favicon.ico', iconFallback: '♿' },
    { title: 'Haikei',
      desc: {
        zh: '调几种形状、颜色和模糊，生成可下载的 SVG 背景，做页面头图很省事',
        'zh-TW': '調幾種形狀、顏色和模糊，生成可下載的 SVG 背景，做頁面頭圖很省事',
        en: 'Tweak shapes, colours and blur to generate downloadable SVG backgrounds — handy for page headers',
        ja: '形、色、ぼかしを調整してSVG背景を生成。ページのヘッダー画像作りに便利',
        ko: '도형, 색상, 흐림을 조절해 내려받을 수 있는 SVG 배경을 만드세요. 페이지 헤더에 쓰기 좋습니다',
        fr: 'Réglez formes, couleurs et flou pour générer des fonds SVG à télécharger, pratique pour les en-têtes de page'
      },
      url: 'https://haikei.app/', icon: 'https://haikei.app/favicon.ico', iconFallback: '🌄' }
  ];

  if (D.cards.arcade) D.cards.arcade = D.cards.arcade.concat(ARCADE);
  if (D.cards.tools) D.cards.tools = D.cards.tools.concat(TOOLS);
})();
