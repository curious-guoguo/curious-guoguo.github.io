// 同一个对话框中的两种模式。切换时保留本轮上下文，离开时释放模型、清空聊天。
window.GuideChat = (() => {
  if(!window.Cabin)return;
  const {tr,button,icon}=Cabin;
  const copy={
    mode:['回答方式','回答方式','Reply mode','回答モード','응답 모드','Mode de réponse'],
    guide:['站内向导','站內導覽','Site guide','サイト案内','사이트 안내','Guide'],
    ai:['本地 AI','本機 AI','Local AI','ローカル AI','로컬 AI','IA locale'],
    reset:['新对话','新對話','New chat','新しい会話','새 대화','Nouveau chat'],
    manage:['管理模型','管理模型','Manage model','モデルを管理','모델 관리','Gérer le modèle'],
    heading:['在这台设备上和小 G 聊天','在這部裝置上和小 G 聊天','Chat with G on this device','この端末で G と話す','이 기기에서 G와 대화하기','Discute avec G sur cet appareil'],
    privacy:['模型在浏览器里运行。只在下载模型时访问魔搭，对话不会上传。','模型在瀏覽器中執行。只有下載模型時才連線至魔搭，對話不會上傳。','Runs in this browser. Only model downloads contact ModelScope. Chats stay here.','ブラウザーで実行します。ModelScope への接続はダウンロード時のみ。会話は送信されません。','브라우저에서 실행돼요. 모델 다운로드에만 ModelScope를 사용하고 대화는 전송하지 않아요.','Le modèle tourne ici. Seul le téléchargement contacte ModelScope. Les échanges restent sur cet appareil.'],
    size:['首次下载约 491 MB，建议使用 Wi-Fi。可随时暂停或删除。','首次下載約 491 MB，建議使用 Wi-Fi。可隨時暫停或刪除。','About 491 MB. Wi-Fi recommended. Pause or delete at any time.','約 491 MB。Wi-Fi を推奨。いつでも一時停止、削除できます。','약 491 MB예요. Wi-Fi를 권장해요. 일시 중지하거나 삭제할 수 있어요.','Environ 491 Mo. Wi-Fi conseillé. Pause et suppression possibles.'],
    download:['下载并启用','下載並啟用','Download & start','ダウンロードして起動','다운로드 및 실행','Télécharger et activer'],
    resume:['继续下载','繼續下載','Resume download','ダウンロードを再開','다운로드 재개','Reprendre'],
    choose:['导入模型','匯入模型','Import file','モデルを選択','파일 가져오기','Importer'],
    source:['获取对应文件','取得對應檔案','Get matching file','対応ファイルを入手','모델 파일 다운로드','Obtenir le fichier'],
    license:['许可','授權','Licenses','ライセンス','라이선스','Licences'],
    load:['加载本机模型','載入本機模型','Load saved model','保存済みモデルを起動','저장된 모델 불러오기','Charger le modèle'],
    back:['返回对话','返回對話','Back to chat','会話に戻る','대화로 돌아가기','Retour au chat'],
    cached:['已保存在这台设备，可离线使用。','已儲存在這部裝置，可離線使用。','Saved on this device. Works offline.','この端末に保存済み。オフラインで使えます。','기기에 저장됐어요. 오프라인 사용이 가능해요.','Enregistré sur cet appareil et disponible hors ligne.'],
    partial:['已保存，可从上次进度继续。','已儲存，可從上次進度繼續。','Saved so far. Resume where you left off.','続きから再開できます。','중단한 곳부터 이어받을 수 있어요.','Reprise possible à partir du dernier bloc.'],
    checking:['正在校验文件','正在驗證檔案','Checking file','ファイルを確認中','파일 확인 중','Vérification'],
    downloading:['正在下载模型','正在下載模型','Downloading model','ダウンロード中','다운로드 중','Téléchargement'],
    loading:['正在启动模型','正在啟動模型','Starting model','起動中','모델 시작 중','Démarrage'],
    preparing:['正在准备','正在準備','Preparing','準備中','준비 중','Préparation'],
    pause:['暂停下载','暫停下載','Pause download','一時停止','일시 중지','Pause'],
    cancel:['取消','取消','Cancel','キャンセル','취소','Annuler'],
    remove:['删除模型','刪除模型','Delete model','モデルを削除','모델 삭제','Supprimer le modèle'],
    confirm:['删除本机模型和分片？下次需要重新下载或导入。','刪除本機模型和分片？下次須重新下載或匯入。','Delete local model files? You will need to download or import them again.','端末のモデルを削除しますか？次回は再取得が必要です。','기기에서 모델을 삭제할까요? 다음에 다시 받아야 해요.','Supprimer le modèle local ? Il faudra le télécharger ou l’importer à nouveau.'],
    cleared:['本机模型已删除。','本機模型已刪除。','Local model removed.','削除しました。','모델을 삭제했어요.','Modèle local supprimé.'],
    busy:['另一页正在处理这个模型，请稍后重试。','另一頁正在處理這個模型，請稍後再試。','Model in use in another tab. Try again later.','別のタブで作業中です。後で再試行してください。','다른 탭에서 작업 중이에요. 잠시 후 다시 시도하세요.','Le modèle est utilisé dans un autre onglet. Réessaie plus tard.'],
    network:['下载中断。可以续传，或从本机导入模型。','下載中斷。可以續傳，或從本機匯入模型。','Download interrupted. Resume or import the file.','中断しました。再開するかファイルを選んでください。','다운로드가 중단됐어요. 이어받거나 파일을 가져오세요.','Téléchargement interrompu. Reprends ou importe le fichier.'],
    storage:['浏览器存储不足或不可用。可导入本机文件，仅本次使用。','瀏覽器儲存空間不足或無法使用。可匯入本機檔案，僅本次使用。','Browser storage unavailable or full. Import a file for this session.','空き容量が不足、または保存できません。ファイルを選んで今回のみ使えます。','저장 공간이 부족하거나 이용할 수 없어요. 이번에는 파일을 가져오세요.','Stockage indisponible ou plein. Importe un fichier pour cette session.'],
    unsupported:['此浏览器暂时无法运行模型。请换用新版浏览器，或继续使用站内向导。','此瀏覽器無法執行模型。請更新瀏覽器，或繼續使用站內導覽。','Model unavailable here. Try a recent browser or use the site guide.','新しいブラウザーかサイト案内をご利用ください。','최신 브라우저나 사이트 안내를 사용해 주세요.','Essaie un navigateur récent ou utilise le guide.'],
    damaged:['模型不完整。可继续下载或重新导入。','模型不完整。可繼續下載或重新匯入。','Incomplete model. Resume download or import again.','モデルが不完全です。再開または再選択してください。','모델 파일을 다시 받거나 가져오세요.','Modèle incomplet. Reprends ou réimporte le fichier.'],
    wrongFile:['文件不匹配，请选择下方对应的 GGUF 文件。','檔案不符，請選取下方對應的 GGUF 檔案。','Select the exact GGUF file shown below.','下記の GGUF ファイルを選んでください。','아래 표시된 GGUF 파일을 선택하세요.','Choisis le fichier GGUF indiqué ci-dessous.'],
    engine:['无法启动模型。请检查可用内存和网络，或使用站内向导。','無法啟動模型。請檢查可用記憶體和網路，或使用站內導覽。','Could not start the model. Check memory and connection, or use the site guide.','モデルを起動できません。メモリや通信を確認するか、サイト案内をご利用ください。','모델을 시작할 수 없어요. 메모리와 연결을 확인하거나 사이트 안내를 사용해 주세요.','Démarrage impossible. Vérifie la mémoire et la connexion ou utilise le guide.'],
    welcome:['你好，我是小 G','你好，我是小 G','Hi, I’m G','こんにちは、G です','안녕, 난 G야','Salut, moi c’est G'],
    intro:['我会记住这次聊天的上文。试着告诉我你的昵称，再问我还记不记得。','我會記得這次對話的上下文。告訴我暱稱，再問我還記不記得。','I can follow our conversation. Tell me your nickname and ask me to recall it.','会話の流れを覚えます。ニックネームを教えて、あとで聞いてみてね。','대화 맥락을 기억해요. 별명을 알려 주고 다시 물어보세요.','Je peux suivre notre conversation. Donne-moi ton surnom, puis demande-le-moi.'],
    nickname:['取个太空昵称','取個太空暱稱','A space nickname','宇宙のあだ名','우주 별명','Un surnom spatial'],
    story:['一起编个故事','一起編個故事','Start a story','物語を作る','이야기 시작','Commencer un récit'],
    nicknameAsk:['给我取一个和星星有关的昵称。','幫我取一個和星星有關的暱稱。','Suggest one star-inspired nickname for me.','星にちなんだあだ名を一つ考えて。','별과 관련된 별명 하나를 지어 줘.','Trouve-moi un surnom inspiré des étoiles.'],
    storyAsk:['用两句话开头，讲一个机器人去月球的故事。','用兩句話開頭，講一個機器人去月球的故事。','Start a story about a robot visiting the moon in two sentences.','月に行くロボットの物語の冒頭を二文で書いて。','달에 가는 로봇 이야기의 시작을 두 문장으로 써 줘.','Commence en deux phrases un récit sur un robot qui visite la lune.'],
    input:['和小 G 说点什么…','和小 G 說點什麼…','Chat with G…','G に話しかける…','G에게 말하기…','Parle à G…'],
    aiHint:['本机生成，可能有误 · 退出即清空','本機生成，可能有誤 · 離開即清空','Generated locally · May be wrong · Cleared on exit','端末で生成・誤りの可能性あり・退出時に消去','기기에서 생성 · 오류 가능 · 종료 시 삭제','Réponse locale et faillible · Effacée à la fermeture'],
    thinking:['小 G 正在想…','小 G 正在想…','G is thinking…','考え中…','생각 중…','G réfléchit…'],
    stop:['停止生成','停止產生','Stop generating','生成を停止','생성 중지','Arrêter'],
    stopped:['已停止','已停止','Stopped','停止しました','중지됨','Arrêté'],
    long:['问题太长了，请缩短后重试。','問題太長，請縮短後重試。','Please shorten your message.','質問を短くしてください。','질문을 줄여 주세요.','Raccourcis ton message.'],
    empty:['这次没能回答，换个问法试试。','這次沒能回答，換個問法試試。','Try rephrasing your question.','別の言い方で試してください。','다르게 질문해 보세요.','Essaie de reformuler.'],
    cut:['已达到单次回复长度','已達單次回覆長度','Reply limit reached','返信の長さの上限です','응답 길이 제한에 도달했어요','Limite de réponse atteinte'],
    model:['当前模型','目前模型','Model','モデル','모델','Modèle']
  };
  const say=k=>tr(copy[k]);
  const paths={
    guide:'M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20ZM16 8l-2.5 5.5L8 16l2.5-5.5L16 8Z',
    ai:'M10 4l1.3 5.1a3.5 3.5 0 0 0 2.6 2.6L19 13l-5.1 1.3a3.5 3.5 0 0 0-2.6 2.6L10 22l-1.3-5.1a3.5 3.5 0 0 0-2.6-2.6L1 13l5.1-1.3a3.5 3.5 0 0 0 2.6-2.6L10 4Zm9-3v6m-3-3h6',
    reset:'M19 13v5a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3h5m-2 7 9-9a2 2 0 0 1 3 3l-9 9-4 1 1-4Z',
    manage:'M3 7h10m4 0h4M3 17h4m4 0h10M13 5h4v4h-4zM7 15h4v4H7z',
    download:'M12 3v12m-5-5 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4',
    choose:'M3 7V5a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm0 3h18',
    load:'M6 4l13 8-13 8z',stop:'M6 5h12q1 0 1 1v12q0 1-1 1H6q-1 0-1-1V6q0-1 1-1z',
    send:'M12 20V4m-7 7 7-7 7 7',back:'M20 12H4m7 7-7-7 7-7'
  };
  function attach({box,log,greeting,starters,form,field,send,hint,ask,addTurn,reset,fromGuide,defaultHint,sendName,inputName}) {
    const model=window.GuideModel;
    if(!model)return;
    let live=true,mode='guide',ready=false,setupOpen=false;
    let job=null,worker=null,source=null,reading=0,request=null;
    const site=window.SiteKnowledge;
    let directory=null,previous=null;
    const drafts={guide:'',ai:''};
    const toolbar=element('div','guide-toolbar');
    const modes=element('div','guide-modes');
    modes.setAttribute('role','group');
    modes.setAttribute('aria-label',say('mode'));
    function control(key,callback,style='',iconOnly=false) {
      const name=say(key);
      const el=button('',callback,style||'cabin-action');
      el.dataset.chat=key;
      if(paths[key])el.append(icon(paths[key]));
      if(!iconOnly)el.append(element('span','',name));
      else {el.dataset.hint=name;el.setAttribute('aria-label',name)}
      return el;
    }
    const local=control('guide',()=>switchTo('guide'),'guide-mode');
    const ai=control('ai',()=>switchTo('ai'),'guide-mode');
    const manage=control('manage',()=>showSetup(!setupOpen),'guide-tool',true);
    const fresh=control('reset',clearChat,'guide-tool guide-new');
    modes.append(local,ai);
    toolbar.append(modes,manage,fresh);
    const setup=element('section','guide-setup');
    setup.id='guideSetup';
    manage.setAttribute('aria-controls',setup.id);
    const head=element('div','model-heading');
    const badge=element('div','model-icon');badge.append(icon(paths.ai));
    const title=element('div');
    title.append(element('h3','',say('heading')),element('p','','Qwen2.5 · 0.5B Instruct · Q4_K_M'));
    head.append(badge,title);
    const info=element('p','model-summary',say('privacy'));
    const meter=element('div','model-meter');
    const stats=element('div','model-stats');
    const state=element('span');state.setAttribute('role','status');
    const bytes=element('span');
    stats.append(state,bytes);
    const progress=element('progress');progress.max=model.size;
    progress.setAttribute('aria-label',say('downloading'));
    meter.append(stats,progress);
    const note=element('p','model-help');
    const warning=element('p','model-warning');warning.setAttribute('role','alert');
    const buttons=element('div','model-actions');
    const erase=element('div','model-erase');
    const refs=element('div','model-refs');
    const download=externalLink('model-file',model.url);
    download.rel='noopener noreferrer';
    download.referrerPolicy='no-referrer';
    download.textContent=say('source')+' ↗';
    download.dataset.hint=model.file;
    const license=externalLink('model-file','assets/ai/LICENCE.txt');
    license.rel='noopener noreferrer';
    license.textContent=say('license')+' ↗';
    const filename=element('code','model-filename',model.file);
    refs.append(filename,download,license);
    const file=element('input');
    file.type='file';file.accept='.gguf';file.hidden=true;
    file.addEventListener('change',()=>{
      const choice=file.files?.[0];
      file.value='';
      if(choice&&setupOpen&&!job)start(choice);
    });
    setup.append(head,info,meter,note,warning,buttons,erase,refs,file);
    box.prepend(toolbar,setup);
    const aiGreeting=greeting.cloneNode(true);
    aiGreeting.querySelector('strong').textContent=say('welcome');
    aiGreeting.querySelector('p').textContent=site?.say('intro')||say('intro');
    const aiStarters=element('div','guide-starters');
    if(site){
      for(const key of ['about','image']){
        const opt=button(site.say(key),()=>ask(site.say(key+'Ask')),'guide-choice');
        opt.dataset.chat=key;
        opt.prepend(icon(key==='about'?paths.guide:'M3 4h18v16H3zM3 15l6-6 6 6 3-3 3 3M15 8h.1'));
        aiStarters.append(opt);
      }
    }
    for(const key of ['nickname','story']){
      const opt=control(key,()=>ask(say(key+'Ask')),'guide-choice');
      opt.prepend(icon(key==='story'?paths.reset:paths.ai));
      aiStarters.append(opt);
    }
    function sync(){
      const generating=!!request;
      local.setAttribute('aria-pressed',String(mode==='guide'));
      ai.setAttribute('aria-pressed',String(mode==='ai'));
      modes.dataset.mode=mode;
      manage.hidden=mode!=='ai'||!ready;
      manage.setAttribute('aria-expanded',String(setupOpen));
      fresh.disabled=setupOpen||(!log.querySelector('.guide-turn')&&!field.value&&!drafts[mode]);
      fresh.hidden=setupOpen;
      setup.hidden=!setupOpen;
      log.hidden=form.hidden=hint.hidden=setupOpen;
      field.maxLength=mode==='ai'?512:160;
      field.placeholder=mode==='ai'?say('input'):inputName;
      field.setAttribute('aria-label',field.placeholder);
      field.readOnly=generating;
      send.disabled=generating?false:!field.value.trim();
      send.dataset.hint=generating?say('stop'):sendName;
      send.setAttribute('aria-label',send.dataset.hint);
      if(send.classList.contains('guide-stop')!==generating){
        send.classList.toggle('guide-stop',generating);
        send.replaceChildren(icon(generating?paths.stop:paths.send));
      }
      hint.textContent=mode==='ai'?say('aiHint'):defaultHint;
      if(log.firstChild!==(mode==='ai'?aiGreeting:greeting)){
        log.children[0].replaceWith(mode==='ai'?aiGreeting:greeting);
        log.children[1].replaceWith(mode==='ai'?aiStarters:starters);
      }
    }
    function focus(){
      if(!setupOpen&&(matchMedia('(pointer:fine)').matches||document.documentElement.dataset.input==='keyboard'))field.focus({preventScroll:true});
    }
    function showSetup(open){
      if(request)stop();
      setupOpen=open;
      sync();
      if(open){
        setup.scrollTop=0;refreshSetup();
        Motion.reveal(setup,1);
      }else{reading++;focus();Motion.reveal(log,-1)}
    }
    function switchTo(kind){
      if(mode===kind){
        if(kind==='ai'&&ready&&setupOpen)showSetup(false);
        return;
      }
      if(request)stop();
      if(job)cancelLoad();
      drafts[mode]=field.value;
      mode=kind;
      field.value=drafts[kind];
      showSetup(kind==='ai'&&!ready);
    }
    const formatSize=n=>(n/1e6).toFixed(n&&n<10000000?1:0);
    function setMeter(key,n){
      state.textContent=say(key);
      bytes.textContent=formatSize(n)+' / '+formatSize(model.size)+' MB';
      progress.value=n;
    }
    function whenIdle(el){
      if(!live||!setupOpen||job||document.documentElement.dataset.input!=='keyboard')return;
      if(!document.activeElement?.isConnected||document.activeElement===document.body||buttons.contains(document.activeElement))el?.focus({preventScroll:true});
    }
    async function refreshSetup(error='',cleared=false){
      const now=++reading;
      buttons.replaceChildren();erase.replaceChildren();
      state.textContent=say('preparing');
      warning.textContent=note.textContent='';
      bytes.textContent='';progress.value=0;
      const status=await model.status();
      if(!live||!setupOpen||now!==reading||job)return;
      const complete=status.bytes===model.size;
      const persisted=status.bytes>0;
      const label=complete?'load':persisted?'resume':'download';
      const thumb=control(ready?'back':label,()=>ready?showSetup(false):start(complete?'cached':'download'),'cabin-action cabin-primary');
      const fallback=control('choose',()=>file.click());
      if(ready||status.supported&&status.storage)buttons.append(thumb);
      if(status.supported&&!ready)buttons.append(fallback);
      if(!status.supported)buttons.append(control('guide',()=>switchTo('guide'),'cabin-action cabin-primary'));
      const msg=error||(!status.supported?'unsupported':!status.storage||ready&&source instanceof Blob?'storage':'');
      warning.textContent=msg?say(copy[msg]?msg:'engine'):'';
      note.textContent=cleared?say('cleared'):complete?say('cached'):persisted?say('partial'):status.supported?say('size'):'';
      meter.hidden=!status.supported;
      refs.hidden=false;
      setMeter(complete?'cached':persisted?'partial':'model',status.bytes);
      state.textContent=complete?'Qwen2.5 · 0.5B':persisted?say('resume'):say('model');
      if(persisted){
        const remove=control('remove',()=>{
          const question=element('p','',say('confirm'));
          const no=control('cancel',()=>{erase.replaceChildren(remove);remove.focus()});
          const yes=control('remove',async()=>{
            if(job)return;
            release();source=null;ready=false;
            no.disabled=yes.disabled=true;
            const turn=++reading;
            try{
              await model.clear();
              if(live&&turn===reading){sync();refreshSetup('',true)}
            }catch(err){if(live&&turn===reading){sync();refreshSetup(err.codeName||'storage')}}
          },'cabin-action model-danger');
          erase.replaceChildren(question,no,yes);
          no.focus();
        },'model-remove');
        erase.append(remove);
      }
      whenIdle(buttons.firstElementChild);
    }
    function release(){worker?.dispose();worker=null}
    function cancelLoad(){
      if(!job)return;
      const old=job;job=null;
      old.abort();release();
      if(live&&setupOpen)refreshSetup();
    }
    async function start(input){
      if(job||request||!setupOpen||!live)return;
      const ctl=new AbortController();
      job=ctl;reading++;
      release();worker=model.session();
      ready=false;source=null;
      warning.textContent='';
      note.textContent=input==='download'?say('size'):'';
      meter.hidden=false;
      setMeter('preparing',0);
      const pause=control(input==='download'?'pause':'cancel',cancelLoad);
      buttons.replaceChildren(pause);erase.replaceChildren();refs.hidden=true;
      if(document.documentElement.dataset.input==='keyboard')pause.focus();
      try{
        const saved=await worker.start(input,ctl.signal,(phase,n)=>{
          if(live&&job===ctl)setMeter(phase,n);
        });
        if(!live||job!==ctl)return;
        job=null;source=saved?'cached':input;ready=true;
        showSetup(false);
      }catch(err){
        if(!live||job!==ctl)return;
        job=null;release();refreshSetup(err.codeName||'engine');
      }
    }
    function clearChat(){
      if(request)stop();
      release();
      previous=null;
      for(const item of log.querySelectorAll('.guide-turn'))item.remove();
      field.value=drafts.ai=drafts.guide='';
      reset();sync();focus();
      log.scrollTop=0;
      Motion.reveal(log);
    }
    function stop(){
      const current=request;
      if(!current)return;
      request=null;
      current.ctl.abort();
      release();
      current.end('stopped');
      sync();
    }
    function lastMessages(){
      const messages=[];
      for(const turn of [...log.querySelectorAll('.guide-turn')].slice(-7)){
        if(turn.dataset.skip)continue;
        messages.push({role:'user',content:turn.querySelector('.guide-question').textContent},
          {role:'assistant',content:turn.querySelector(turn.dataset.model?'.guide-reply > p':'.guide-reply').innerText.slice(0,650)});
      }
      return messages;
    }
    function findSources(text){
      if(!site)return;
      try{
        directory??=site.create();
        const last=log.querySelector('.guide-turn:last-child');
        if(last?.dataset.model&&previous?.facts.length&&!previous.unknown&&
          /^(?:详细说说|详细一点|详细介绍|继续说|再说说|具体点|解释一下|展开说说|再讲讲|再说一点|tell me more|explain|詳しく|자세히|en savoir plus)[。！？?!]*$/iu.test(text)){
          return {...previous,direct:null,focused:true};
        }
        return directory.lookup(text,last?.dataset.model?previous?.cursor:fromGuide?.());
      }catch{
        // 资料不可用时，普通本地对话仍然可用。不要记录用户的问题。
        return;
      }
    }
    function showSources(reply,match){
      if(!match?.refs.length)return;
      const sources=element('aside','guide-sources');
      const caption=element('div','guide-source-title');
      caption.append(icon(paths.guide),element('strong','',site.say('source')));
      if(match.headline&&!match.direct?.includes(match.headline)&&!match.refs.some(d=>d.title===match.headline)){
        caption.append(element('span','',match.headline));
      }
      sources.append(caption);
      if(match.excerpt)sources.append(element('div','guide-source-excerpt',match.excerpt));
      for(const ref of match.refs){
        // 链接仅由站内目录生成。模型生成的文字不会变成地址、按钮或指令。
        const shared=ref.parent&&match.refs.some(d=>d.id!==ref.id&&d.title===ref.title);
        const link=button(shared?ref.parent+' · '+ref.title:ref.title,()=>{
          if(!live)return;
          if(ref.id==='model'){showSetup(true);return}
          if(!ref.id.startsWith('cabin')&&ref.id!=='guide')Cabin.panel.close();
          ref.visit();
        },'guide-choice guide-reference');
        link.dataset.siteSource=ref.id;
        link.append(icon('M9 5l7 7-7 7'));
        sources.append(link);
      }
      const group=match.cursor;
      if(group&&!group.all&&group.index===-1&&group.ids.length>3&&window.GuideContext){
        const label=GuideContext.say(group.offset+3>=group.ids.length?'first':'more');
        const batch=button(label,()=>{
          if(!live||request||mode!=='ai'||setupOpen)return;
          generate(label,directory.lookup(label,group));
        },'guide-choice guide-batch');
        batch.prepend(icon(paths.reset));
        sources.append(batch);
      }
      if(match.direct&&!match.unknown){
        const more=button(site.say('elaborate'),()=>{
          if(!live||request||mode!=='ai'||setupOpen)return;
          const question=reply.closest('.guide-turn').querySelector('.guide-question').textContent;
          generate(site.say('detail')+' · '+question,{...match,direct:null,focused:true});
        },'guide-choice guide-elaborate');
        more.prepend(icon(paths.ai));
        sources.append(more);
      }
      const pinned=log.scrollHeight-log.scrollTop-log.clientHeight<54;
      reply.append(sources);
      if(pinned){
        if(reply.offsetHeight>log.clientHeight)reply.scrollIntoView({block:'start'});
        else log.scrollTop=log.scrollHeight;
      }
    }
    async function generate(text,match=findSources(text)){
      // 固定事实由目录原样展示并明确标注来源。解释、比较和开放式问题交给模型。
      if(match?.direct){
        const {turn,content}=addTurn(text,match.direct,[]);
        turn.dataset.model='site';
        previous=match;
        showSources(content.parentNode,match);
        sync();
        return;
      }
      const messages=lastMessages();
      messages.push({role:'user',content:text});
      const {turn,content}=addTurn(text,say('thinking'),[]);
      turn.dataset.model='qwen';
      turn.setAttribute('aria-busy','true');
      content.classList.add('is-thinking');
      showSources(content.parentNode,match);
      const ctl=new AbortController();
      let partial='';
      const render=output=>{
        const follow=log.scrollHeight-log.scrollTop-log.clientHeight<54;
        if(output)partial=output;
        content.classList.remove('is-thinking');
        content.textContent=partial;
        if(follow)log.scrollTop=log.scrollHeight;
      };
      function end(key){
        const pinned=log.scrollHeight-log.scrollTop-log.clientHeight<54;
        turn.removeAttribute('aria-busy');
        content.classList.remove('is-thinking');
        if(key&&key!=='cut')turn.dataset.skip='1';
        if(!partial&&key)content.textContent=say(key);
        else if(key)content.append(element('small','model-interrupt',say(key)));
        // 生成结束会恢复早先消息的操作按钮。只在仍跟随回答时保持最新来源可见。
        if(pinned)log.scrollTop=log.scrollHeight;
      }
      request={ctl,end};
      sync();
      try{
        if(!worker){
          worker=model.session();
          await worker.start(source,ctl.signal,()=>{});
        }
        if(!live||request?.ctl!==ctl)return;
        const language={zh:'简体中文','zh-TW':'繁體中文',en:'English',ja:'Japanese',ko:'Korean',fr:'French'}[currentLang];
        const output=await worker.respond(messages,language,ctl.signal,value=>{
          // 站名、版本和数量要核对完整回答，避免先显示随后会被丢弃的错误信息。
          if(value&&live&&request?.ctl===ctl&&!match?.required&&!match?.pick&&(!match?.quote||site.supported(match,value)))render(value);
        },match);
        if(!live||request?.ctl!==ctl)return;
        previous=match;
        const choice=match?.pick&&site.chosenCard(match,output.answer);
        if(choice){
          previous=directory.lookup(choice.title);
          content.parentNode.querySelector('.guide-sources')?.remove();
          render(site.say('pick')+' '+choice.title);
          showSources(content.parentNode,{...previous,direct:null,excerpt:choice.summary});
          end();
          return;
        }
        if(match?.quote&&(match.pick||!site.supported(match,output.answer)||output.cut)){
          turn.dataset.model='site';
          const sourceTitle=turn.querySelector('.guide-source-title strong');
          if(sourceTitle)sourceTitle.textContent=site.say('original');
          render(match.quote);
          end();
          return;
        }
        render(output.answer);
        end(output.cut?'cut':'');
      }catch(err){
        if(!live||request?.ctl!==ctl)return;
        const key=copy[err.codeName]?err.codeName:'engine';
        end(key);
        if(!['long','empty'].includes(key)){
          release();source=null;ready=false;
          const open=control('manage',()=>mode==='guide'?switchTo('ai'):showSetup(true),'guide-choice');
          content.parentNode.append(open,control('guide',()=>switchTo('guide'),'guide-choice'));
        }
      }finally{
        if(request?.ctl===ctl){
          request=null;sync();
          if(document.activeElement===send)focus();
        }
      }
    }
    function submit(text){
      drafts[mode]='';
      if(request){stop();return true}
      if(mode==='guide')return false;
      if(!ready){showSetup(true);return true}
      if(!setupOpen&&text.trim())generate(text.trim().slice(0,512));
      return true;
    }
    field.addEventListener('input',sync);
    function shutdown(){
      live=false;reading++;
      cancelLoad();
      request?.ctl.abort();
      request=null;source=null;directory=previous=null;drafts.ai=drafts.guide='';
      release();
      window.removeEventListener('pagehide',onPageHide);
    }
    function onPageHide(){
      if(live)Cabin.panel.close();
      shutdown();
    }
    window.addEventListener('pagehide',onPageHide);
    sync();
    return {sync,submit,shutdown,showAI:()=>switchTo('ai'),showGuide:()=>switchTo('guide')};
  }
  return {attach,aiTitle:()=>say('ai')};
})();
