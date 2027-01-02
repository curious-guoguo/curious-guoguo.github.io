// 在设置和小 G 的面板中共用主题、壁纸和画质。外观只保存到当前浏览器。
(() => {
  if (!window.Cabin) return;
  const {tr,button,toggle,icon}=Cabin;
  const root=document.documentElement;
  const words={
    title:['玻璃细调','玻璃微調','Glass details','ガラスの調整','유리 세부 설정','Réglages du verre'],
    subtitle:['色调、折射、模糊与融合','色調、折射、模糊與融合','Tint, refraction, blur and merging','色、屈折、ぼかし、結合','색상, 굴절, 흐림, 결합','Teinte, réfraction, flou et fusion'],
    tint:['玻璃色调','玻璃色調','Glass tint','ガラスの色','유리 색상','Teinte du verre'],
    ice:['透明','透明','Clear','クリア','투명','Neutre'],
    aqua:['浅海','淺海','Sea','海','바다','Océan'],
    iris:['鸢尾','鳶尾','Iris','アイリス','붓꽃','Iris'],
    rose:['玫瑰','玫瑰','Rose','ローズ','장미','Rose'],
    mint:['薄荷','薄荷','Mint','ミント','민트','Menthe'],
    bend:['边缘折射','邊緣折射','Edge refraction','縁の屈折','가장자리 굴절','Réfraction des bords'],
    fog:['背后模糊','背景模糊','Background blur','背景のぼかし','배경 흐리기','Flou du fond'],
    join:['相邻按钮融合','相鄰按鈕融合','Merge nearby buttons','ボタンをつなぐ','버튼 연결 효과','Fusion des boutons'],
    calm:['暂停环境动画','暫停環境動畫','Pause ambient motion','背景の動きを止める','배경 모션 멈추기','Suspendre les animations de fond'],
    reset:['还原玻璃设置','還原玻璃設定','Reset glass','ガラスをリセット','유리 설정 초기화','Réinitialiser le verre'],
    done:['玻璃设置已还原','玻璃設定已還原','Glass settings reset','ガラス設定をリセットしました','유리 설정을 초기화했어요','Réglages du verre réinitialisés'],
    tip:['在相邻按钮间移动指针或轻按边缘。轻量档保留玻璃底，恢复流畅后再显示折射和融合。','在相鄰按鈕間移動指標或輕按邊緣。輕量模式保留玻璃底，恢復流暢後再顯示折射和融合。','Move between buttons or tap an edge. Lite mode keeps glass surfaces and pauses refraction and merging.','ボタンの間にポインターを動かすか、縁をタップ。軽量モードではガラスを残し、屈折と融合を休止します。','버튼 사이를 움직이거나 가장자리를 눌러 보세요. 가벼운 모드에서는 굴절과 연결 효과가 쉬어요.','Passez entre deux boutons ou touchez un bord. Le mode léger garde le verre et suspend la réfraction et la fusion.'],
    system:['系统的辅助显示偏好优先。','系統的輔助顯示偏好優先。','System accessibility settings take priority.','端末の表示設定が優先されます。','시스템 접근성 설정이 우선해요.','Les réglages d’accessibilité du système sont prioritaires.']
  };
  const say=k=>tr(words[k]);
  const key='site_glass_look_v1';
  const tones=['ice','aqua','iris','rose','mint'];
  const base={tone:'ice',bend:100,fog:100,join:true,calm:false};
  let config, draw;
  function restore(){
    let saved;
    try{saved=JSON.parse(safeGet(key))}catch{}
    config={...base};
    if(tones.includes(saved?.tone))config.tone=saved.tone;
    for(const name of ['join','calm'])if(typeof saved?.[name]==='boolean')config[name]=saved[name];
    for(const [name,low,high] of [['bend',0,150],['fog',50,175]]){
      if(Number.isFinite(saved?.[name]))config[name]=Math.max(low,Math.min(high,Math.round(saved[name]/5)*5));
    }
  }
  function apply(){
    if(config.tone==='ice')delete root.dataset.tint;
    else root.dataset.tint=config.tone;
    root.toggleAttribute('data-still',config.calm);
    root.toggleAttribute('data-no-merge',!config.join);
    root.style.setProperty('--glass-blur',config.fog/100);
    window.setLensStrength?.(config.bend/100);
    draw?.();
  }
  function change(name,value){
    config[name]=value;
    apply();safeSet(key,JSON.stringify(config));
  }
  window.GlassMotion={
    toggle() {
      const item=toggle(say('calm'),config.calm,on=>change('calm',on));
      item.id='tune-calm';
      return item;
    }
  };
  restore();apply();
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null){restore();apply()}});
  const sliders='M4 7h6m4 0h6M4 17h10m4 0h2M10 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0m4 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0';

  function build(box){
    const readings=[];
    const choicesPanel=element('div','tune-modes');
    const effects=element('div','tune-effects');
    const layout=element('div','tune-layout');
    layout.append(choicesPanel,effects);
    box.append(layout);
    function group(title,items,read,write,name) {
      const block=element('div','tune-group');
      block.dataset.tune=name;
      const choices=element('div','tune-choices');
      choices.setAttribute('role','group');choices.setAttribute('aria-label',title);
      for(const [value,label] of items){
        const opt=button(label,()=>{write(value);draw?.()},'tune-option');
        opt.dataset.value=value;
        if(name==='tone')opt.prepend(element('span','tune-dot'));
        readings.push(()=>opt.setAttribute('aria-pressed',String(read()===value)));
        choices.append(opt);
      }
      block.append(element('h3','',title),choices);choicesPanel.append(block);
      return block;
    }
    const setting=(prop,value)=>document.querySelector('#settingsMenu button[data-'+prop+'="'+value+'"]')?.click();
    const status=element('p','glass-effective');
    status.setAttribute('role','status');
    if(window.glassQuality){
      const glass=group(t('settings_glass'),['auto','full','lite'].map(v=>[v,t('glass_'+v)]),
        ()=>glassQuality.preference,v=>setting('glass-mode',v),'quality');
      glass.append(status);
    }else choicesPanel.append(status);
    group(say('tint'),tones.map(v=>[v,say(v)]),()=>config.tone,v=>change('tone',v),'tone');
    const form=element('div','tune-sliders');
    for(const [name,min,max] of [['bend',0,150],['fog',50,175]]){
      const row=element('label','tune-scale');
      const value=element('span');
      const range=element('input');
      range.type='range';range.min=min;range.max=max;range.step=5;range.id='tune-'+name;
      range.setAttribute('aria-label',say(name));
      range.oninput=()=>change(name,Number(range.value));
      range.onchange=()=>window.checkGlass?.();
      readings.push(()=>{
        range.value=config[name];value.textContent=config[name]+'%';
        range.setAttribute('aria-valuetext',value.textContent);
        range.style.setProperty('--fill',100*(config[name]-min)/(max-min)+'%');
        range.disabled=!root.dataset.glass || (name==='bend'&&(!window.setLensStrength||root.dataset.glass==='lite'));
      });
      row.append(element('span','',say(name)),range,value);form.append(row);
    }
    effects.append(form);
    const join=toggle(say('join'),config.join,on=>change('join',on));
    join.id='tune-join';
    readings.push(()=>join.setAttribute('aria-checked',String(config.join)));
    effects.append(join);
    const tip=element('p','cabin-hint tune-tip');
    const feedback=element('span','cabin-hint');feedback.setAttribute('role','status');
    const reset=button('',()=>{
      config={...base,calm:config.calm};
      setting('glass-mode','auto');apply();
      if(config.calm) safeSet(key,JSON.stringify(config));
      else try{localStorage.removeItem(key)}catch{}
      feedback.textContent=say('done');
    },'cabin-action tune-reset');
    reset.id='tuneReset';
    reset.setAttribute('aria-label',say('reset'));
    reset.append(icon('M3.5 4v5h5M4 9a8.5 8.5 0 1 1 .35 6.6'),element('span','',say('reset')));
    document.getElementById('cabinClose').before(reset);
    effects.append(tip,feedback);
    draw=()=>{
      feedback.textContent='';
      readings.forEach(f=>f());
      updateGlassStatus();
      tip.textContent=say(root.dataset.glass?'tip':'system');
    };
    draw();
    const dispose=[...choicesPanel.querySelectorAll('.tune-choices')].map(initChoiceGroup);
    const observer=new MutationObserver(draw);
    observer.observe(root,{attributes:true,attributeFilter:['data-glass','data-ambient','data-refraction','data-theme','data-wallpaper']});
    return ()=>{
      observer.disconnect();
      dispose.forEach(remove=>remove());
      reset.remove();
      draw=null;
    };
  }
  Cabin.add('controls',{title:()=>say('title'),detail:()=>say('subtitle'),icon:sliders,color:'#3361b9',
    aliases:['外观','控制中心','折射','透明度','融合','色调','模糊','effects','control center','glass tint'],build});
})();

// 两个相邻圆角之间用同一对切线构造连接面。只绘制间隙，字、图标和命中区始终独立。
(() => {
  const root=document.documentElement;
  const low=motionQuery;
  const ns='http://www.w3.org/2000/svg';
  function svgNode(type,attrs={}) {
    const el=document.createElementNS(ns,type);
    for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));
    return el;
  }
  const join=svgNode('svg',{'aria-hidden':true,class:'lens-join'});
  const fill=svgNode('path',{class:'join-body'}), rim=svgNode('path',{class:'join-edge'});
  join.append(fill,rim);
  const groups='.hero-actions,.journal-tools,.tune-choices';
  let frame=0, release, target, lastX, lastY;
  const allow=()=>root.dataset.glass==='full'&&!root.hasAttribute('data-no-merge')&&!root.hasAttribute('data-still')&&!low.matches;
  function clear() {
    clearTimeout(release);cancelAnimationFrame(frame);frame=0;
    target=null;join.remove();
  }
  function drop(){
    if(!target)return;
    cancelAnimationFrame(frame);frame=0;
    join.classList.remove('joining');
    clearTimeout(release);release=setTimeout(clear,172);
  }
  function render(){
    frame=0;
    if(!target?.isConnected||!allow())return clear();
    const box=target.getBoundingClientRect();
    const list=[...target.querySelectorAll(':scope > button, :scope > details > summary')]
      .filter(e=>!e.hidden&&e.offsetWidth).map(el=>el.getBoundingClientRect()).sort((a,b)=>a.left-b.left);
    let best=0, center, spread, mid, height;
    for(let i=1;i<list.length;i++) {
      const a=list[i-1],b=list[i],gap=b.left-a.right;
      const size=Math.min(a.height,b.height,a.width,b.width);
      if(gap< -3||gap>26||size<20||Math.abs(a.top-b.top)>8)continue;
      const x=(a.right+b.left)/2,y=(a.top+b.top+a.bottom+b.bottom)/4;
      const dist=Math.hypot((x-lastX)/(size*.95+gap/2),(y-lastY)/size);
      if(1-dist>best){
        best=1-dist;center=x;mid=y;spread=gap;height=size;
      }
    }
    if(best<.035)return drop();
    clearTimeout(release);
    const r=height/2, k=Math.min(1,best*1.4);
    const rise=r*(.45+.35*k);
    const overlap=Math.max(3,r-Math.sqrt(r*r-rise*rise)+1.5);
    const w=Math.max(4,spread+overlap*2), c=w*.32;
    const depth=Math.min(r*.82,r*(1-.54*k));
    const top=r-rise,bottom=r+rise;
    const upper='M0 '+top+' C'+c+' '+depth+' '+(w-c)+' '+depth+' '+w+' '+top;
    const lower='M'+w+' '+bottom+' C'+(w-c)+' '+(height-depth)+' '+c+' '+(height-depth)+' 0 '+bottom;
    const path=upper+' L'+lower.slice(1)+' Z';
    fill.setAttribute('d',path);
    rim.setAttribute('d',upper+' '+lower);
    join.style.cssText='left:'+(center-box.left-w/2)+'px;top:'+(mid-box.top-r)+'px;width:'+w+'px;height:'+height+'px;--pull:'+k;
    if(join.parentNode!==target)target.append(join);
    join.classList.add('joining');
  }
  function track(e){
    if(!allow()||!e.isPrimary||!(e.target instanceof Element))return;
    const host=e.target.closest(groups);
    if(!host||e.target.closest('.settings-options'))return drop();
    if(target!==host){clear();target=host;}
    lastX=e.clientX;lastY=e.clientY;
    if(!frame)frame=requestAnimationFrame(render);
  }
  document.addEventListener('pointermove',track,{passive:true});
  document.addEventListener('pointerdown',track,{passive:true});
  document.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')drop()},{passive:true});
  document.addEventListener('close',clear,true);
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget)drop()});
  for(const event of ['pointercancel','scroll','visibilitychange'])document.addEventListener(event,clear,{capture:true,passive:true});
  window.addEventListener('blur',clear);
  window.addEventListener('resize',clear,{passive:true});
  low.addEventListener('change',clear);
  new MutationObserver(clear).observe(root,{attributes:true,attributeFilter:['data-glass','data-no-merge','data-still','lang']});
})();
