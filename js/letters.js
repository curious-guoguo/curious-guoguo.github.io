// 读者来稿和站长文章各自独立。这里只向 GitHub 请求公开数据。
// 投稿由读者本人在 GitHub 上确认。草稿不会进入站点地址、搜索或公开列表。
const ReaderMail = (() => {
  const repo = 'curious-guoguo/curious-guoguo.github.io';
  const issues = 'https://github.com/' + repo + '/issues';
  const api = 'https://api.github.com/repos/' + repo + '/issues';
  const prefix = '[读者来稿] ';
  const publicList = issues + '?q=' + encodeURIComponent('is:issue is:open in:title "读者来稿" sort:created-desc');
  const pageSize = 30;
  // 投稿上限只用于本站的提交步骤。输入框不设 maxlength，粘贴不能悄悄丢掉尾部。
  const titleLimit = 100, bodyLimit = 60000;
  function limitMessage() {
    const messages=[];
    if (editing.title.trim().length > titleLimit) messages.push(word('titleLimit').replace('{n}',titleLimit));
    if (cleanText(editing.body).length > bodyLimit) messages.push(word('bodyLimit').replace('{n}',bodyLimit));
    return messages.join(' ');
  }
  const heading = document.getElementById('readerHeading');
  const reader = document.querySelector('.reader');
  const desk = document.getElementById('mailDesk');
  const back = document.getElementById('mailBack');
  const shuffle = document.getElementById('refreshMail');
  const copy = document.getElementById('readerCopy');
  const pen = document.getElementById('readLetters');
  const write = document.getElementById('writeLetter');
  const word = k => t('letters')[k];
  const idFor = path => /^letter\/([1-9]\d{0,9})$/.exec(path)?.[1];
  const matches = path => path === 'letters' || path === 'write' || !!idFor(path);
  let screen, generation = 0, activeRequest, blockedUntil = 0;
  let posts = [], page = 0, more = false, loadedAt = 0;
  let highlighted = 0, listPosition = 0;
  let editing, stage, selection, submitted;
  const cleanText = s => s.replace(/\r\n?/g,'\n').trim();

  function button(label, action, type = '') {
    const el = element('button', 'mail-button ' + type, label);
    el.type = 'button';
    el.addEventListener('click', action);
    return el;
  }
  function outbound(label, href, type = '') {
    const link = externalLink('mail-link ' + type, href);
    link.textContent = label;
    link.rel = 'noopener noreferrer';
    link.referrerPolicy = 'no-referrer';
    return link;
  }
  function tools(...children) {
    const row = element('div','mail-tools');
    row.append(...children);
    return row;
  }
  function feedback() {
    const el = element('p','mail-feedback');
    el.setAttribute('role','status');
    return el;
  }
  function iconButton(el, label) {
    el.title = label;
    el.setAttribute('aria-label',label);
  }
  function localize() {
    iconButton(pen, word('title'));
    pen.querySelector('span').textContent = word('title');
    pen.querySelector('small').textContent = word('short');
    write.querySelector('span').textContent = word('write');
    iconButton(write, word('write'));
    iconButton(back, word('back'));
    iconButton(shuffle, word('reload'));
  }

  // 使用已知仓库和编号构建链接。来自 Issue 的文本不交给 HTML 或 Markdown 解析器。
  function asPost(raw) {
    if (!raw || raw.state !== 'open' || raw.pull_request || typeof raw.title !== 'string' ||
        !raw.title.startsWith(prefix.trim()) || typeof raw.body !== 'string' ||
        !Number.isSafeInteger(raw.number) || !idFor('letter/'+raw.number) ||
        typeof raw.user?.login !== 'string' || !raw.user.login ||
        !Number.isFinite(Date.parse(raw.created_at))) return null;
    if (raw.html_url && raw.html_url !== issues+'/'+raw.number) return null;
    // 即使修改了标题，BUG 反馈和功能建议也不属于读者来稿。
    if (Array.isArray(raw.labels) && raw.labels.some(label => ['bug','enhancement'].includes(label?.name ?? label))) return null;
    const title = raw.title.slice(prefix.trim().length).trim();
    const text = cleanText(raw.body);
    if (!title || !text) return null;
    return { number: raw.number, title, text, by: raw.user.login, time: Date.parse(raw.created_at) };
  }

  function cancel() {
    generation++;
    activeRequest?.abort();
    activeRequest = null;
    desk.removeAttribute('aria-busy');
    shuffle.disabled = false;
  }
  async function get(path) {
    if (Date.now() < blockedUntil) throw Error('limited');
    const control = new AbortController();
    activeRequest = control;
    const timer = setTimeout(() => control.abort(), 14000);
    try {
      const res = await fetch(api + path, {
        method: 'GET', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer', cache: 'no-store',
        headers: { Accept: 'application/vnd.github+json' }, signal: control.signal
      });
      if (res.status === 429 || res.status === 403) {
        const retry = Number(res.headers.get('retry-after'));
        const reset = Number(res.headers.get('x-ratelimit-reset')) * 1000;
        blockedUntil = Math.max(Date.now() + (retry || 60) * 1000,
          res.headers.get('x-ratelimit-remaining') === '0' ? reset || 0 : 0);
        throw Error('limited');
      }
      if (res.status === 404 || res.status === 410) throw Error('missing');
      if (!res.ok) throw Error('failed');
      return await res.json();
    } finally {
      clearTimeout(timer);
      if (activeRequest === control) activeRequest = null;
    }
  }
  function errorText(error, detail = false) {
    if (error.message === 'limited') return word('limited') + (Number.isFinite(blockedUntil) ?
      ' (' + new Date(blockedUntil).toLocaleTimeString(document.documentElement.lang, {hour:'2-digit',minute:'2-digit',second:'2-digit'}) + ')' : '');
    return word(detail && error.message === 'missing' ? 'missing' : 'failed');
  }
  function byline(post) {
    const when = new Date(post.time).toLocaleDateString(document.documentElement.lang,
      { year: 'numeric', month: 'short', day: 'numeric' });
    return '@' + post.by + ' · ' + when;
  }
  function openPost(post) {
    listPosition = desk.scrollTop;
    highlighted = post.number;
    Journal.openMail('letter/' + post.number);
  }
  function renderPost(post) {
    const title = element('h2', 'letter-heading', post.title);
    const by = element('p', 'mail-by', byline(post));
    const text = element('div', 'letter-text', post.text);
    const source = outbound(word('original') + ' ↗', issues + '/' + post.number);
    desk.replaceChildren(title, by, text, source);
    desk.scrollTop = 0;
    copy.hidden = false;
    document.title = post.title + ' | ' + word('title') + ' | curious-guoguo';
  }
  async function detail(n) {
    const known = posts.find(post => post.number === n);
    if (known && loadedAt + 45000 > Date.now()) return renderPost(known);
    const view = generation;
    const info = feedback();
    info.textContent = word('load');
    desk.replaceChildren(info);
    try {
      const post = asPost(await get('/' + n));
      if (view !== generation) return;
      if (!post || post.number !== n) throw Error('missing');
      renderPost(post);
    } catch (error) {
      if (view !== generation) return;
      info.textContent = errorText(error,true);
      desk.append(tools(button(word('retry'),()=>detail(n)),outbound(word('all')+' ↗',publicList)));
    }
  }

  // 一篇草稿一个本机键，互不覆盖。存储不可用时在本页保留副本并提供文本导出。
  const draftPrefix = 'site_letter_v1_';
  const drafts = new Map();
  function newDraft() {
    const id = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
    return {id, title:'', body:'', modified:Date.now(), stored:false};
  }
  function readDrafts() {
    const found = new Map();
    try {
      for (let i=0;i<localStorage.length;i++) {
        const key=localStorage.key(i);
        if (!key?.startsWith(draftPrefix)) continue;
        const id=key.slice(draftPrefix.length);
        if (!/^[a-z0-9]+-[a-z0-9]+$/.test(id)) continue;
        try {
          const raw = localStorage.getItem(key);
          const item = JSON.parse(raw);
          if (typeof item?.title !== 'string' || typeof item.body !== 'string' ||
              !Number.isFinite(item.modified)) continue;
          found.set(id,{id, title:item.title, body:item.body, modified:item.modified, stored:true, raw});
        } catch { /* 损坏的草稿不影响其他文章 */ }
      }
      for (const [id,draft] of drafts) if (!draft.stored) found.set(id,draft);
      drafts.clear();
      for (const [id,draft] of found) drafts.set(id,draft);
    } catch { /* 浏览器不允许读取存储 */ }
    return [...drafts.values()].sort((a,b)=>b.modified-a.modified);
  }
  function persist() {
    const item = editing;
    item.modified=Date.now();
    try {
      // 另一标签页已修改同一份草稿时，另存一份而不覆盖对方。
      const onDisk=localStorage.getItem(draftPrefix+item.id);
      if (onDisk !== (item.raw ?? null)) {
        drafts.delete(item.id);
        item.id=newDraft().id;
        item.raw=undefined;
      }
      const raw = JSON.stringify({title:item.title,body:item.body,modified:item.modified});
      localStorage.setItem(draftPrefix+item.id,raw);
      item.raw=raw;
      item.stored=true;
    } catch { item.stored=false; }
    drafts.set(item.id,item);
  }
  function discard(error) {
    try {
      if (editing.raw != null) {
        if (localStorage.getItem(draftPrefix+editing.id)!==editing.raw) throw Error('changed');
        localStorage.removeItem(draftPrefix+editing.id);
      }
    } catch {
      error.textContent=word('removeFailed');
      return;
    }
    drafts.delete(editing.id);
    editing = null;
    Journal.openMail('letters');
  }
  function exportDraft() {
    const file = new Blob([editing.title+'\n\n'+editing.body],{type:'text/plain;charset=utf-8'});
    const link = element('a');
    link.href=URL.createObjectURL(file);
    link.download='article-'+editing.id+'.txt';
    desk.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  }

  function row(title, detail, action) {
    const entry = button('',action,'mail-row');
    const text = element('span','mail-caption');
    text.append(element('strong','',title),element('span','mail-by',detail));
    const arrow = element('span','directory-arrow','›');
    arrow.setAttribute('aria-hidden','true');
    entry.append(text,arrow);
    return entry;
  }
  function showDrafts(parent) {
    const list = readDrafts();
    if (!list.length) return;
    const folder = element('details','mail-drafts');
    folder.append(element('summary','',word('drafts')+' · '+list.length));
    for (const draft of list) {
      const when = new Date(draft.modified).toLocaleString(document.documentElement.lang,
        {dateStyle:'short',timeStyle:'short'});
      const label = draft.stored ? when : word('unsaved');
      folder.append(row(draft.title.trim() || word('untitled'),label,
        ()=>Journal.openMail('write',{draft})));
    }
    parent.append(folder);
  }

  function inbox(options = {}) {
    const top = element('div','mail-intro');
    const launch=button(word('write'),()=>Journal.openMail('write',{fresh:true}),'primary');
    launch.id='newLetter';
    launch.prepend(document.querySelector('#homeWrite svg').cloneNode(true));
    top.append(element('p','',word('subline')),launch);
    const info = feedback();
    const list = element('div','mail-list');
    const bottom = element('div','mail-bottom');
    desk.replaceChildren(top);
    showDrafts(desk);
    desk.append(info,list,bottom);

    function paint() {
      list.replaceChildren();
      bottom.replaceChildren();
      for (const post of posts) {
        const entry=row(post.title,byline(post),()=>openPost(post));
        entry.dataset.number=String(post.number);
        list.append(entry);
      }
      if (more) bottom.append(button(word('more'),()=>load(page+1),'load-more'));
      bottom.append(outbound(word('all')+' ↗',publicList));
      if (!posts.length && !more && page) {
        const empty=element('div','mail-empty');
        empty.append(pen.querySelector('svg').cloneNode(true),element('h2','',word('empty')),element('p','',word('invite')));
        list.append(empty);
      }
    }
    async function load(next) {
      if (shuffle.disabled) return;
      const view=generation;
      const prev=posts.length;
      const restoreFocus=desk.contains(document.activeElement);
      shuffle.disabled=true;
      desk.setAttribute('aria-busy','true');
      info.textContent=word('load');
      bottom.querySelectorAll('button').forEach(el=>el.disabled=true);
      try {
        const data=await get('?state=open&sort=created&direction=desc&per_page='+pageSize+'&page='+next);
        if (view!==generation) return;
        if (!Array.isArray(data)) throw Error('failed');
        const unique = new Map(next===1 ? [] : posts.map(p=>[p.number,p]));
        for (const item of data) {
          const post=asPost(item);
          if (post) unique.set(post.number,post);
        }
        posts=[...unique.values()];
        page=next;
        more=data.length===pageSize;
        if (page===1) loadedAt=Date.now();
        info.textContent='';
        paint();
        if (next===1) desk.scrollTop=0;
        if (restoreFocus && !reader.contains(document.activeElement)) {
          (list.children[next===1?0:prev]?.matches('button') ? list.children[next===1?0:prev] :
            bottom.querySelector('button, a'))?.focus();
        }
      } catch (error) {
        if (view!==generation) return;
        paint();
        list.querySelector('.mail-empty')?.remove();
        info.textContent=errorText(error)+(posts.length?' '+word('stale'):'');
        if (!more || next===1) bottom.prepend(button(word('retry'),()=>load(next)));
        if (next>1) info.scrollIntoView({block:'nearest'});
      } finally {
        if (view===generation) {
          shuffle.disabled=false;
          desk.removeAttribute('aria-busy');
        }
      }
    }
    shuffle.onclick=()=>load(1);
    paint();
    if (options.returning) {
      desk.scrollTop=listPosition;
      list.querySelector('[data-number="'+highlighted+'"]')?.focus({preventScroll:true});
    }
    if (options.reload || !page || Date.now()-loadedAt>=45000) load(1);
  }

  function editor(resume=false) {
    cancel();
    stage='edit';
    submitted=null;
    const title=element('input','letter-title-input');
    title.type='text';
    title.id='letterTitle';
    title.placeholder=word('headline');
    title.setAttribute('aria-label',word('headline'));
    title.autocomplete='off';
    title.value=editing.title;
    const body=element('textarea','letter-body-input');
    body.id='letterBody';
    body.rows=8;
    body.placeholder=word('prompt');
    body.setAttribute('aria-label',word('body'));
    body.value=editing.body;
    const sheet=element('div','letter-paper');
    const count=element('span','mail-count');
    const titleCount=element('span','mail-count');
    const titleLine=element('div','letter-title-line');
    titleCount.id='titleCount';
    count.id='bodyCount';
    title.setAttribute('aria-describedby','titleCount');
    body.setAttribute('aria-describedby','bodyCount');
    titleLine.append(title,titleCount);
    const saved=feedback();
    const warning=feedback();
    const note=element('p','mail-hint',word('private'));
    const status=element('div','draft-line');
    status.append(saved,count);
    sheet.append(titleLine, body, status);
    function reflect() {
      count.textContent=body.value.length+' / '+bodyLimit;
      titleCount.textContent=title.value.length+' / '+titleLimit;
      titleCount.classList.toggle('over',title.value.trim().length>titleLimit);
      count.classList.toggle('over',cleanText(body.value).length>bodyLimit);
      saved.textContent=editing.modified && drafts.has(editing.id) ? word(editing.stored ? 'saved' : 'unsaved') : '';
      saved.classList.toggle('warning',!!saved.textContent && !editing.stored);
      warning.textContent=limitMessage();
      for (const field of [title,body]) field.removeAttribute('aria-invalid');
      remove.hidden=!drafts.has(editing.id);
      create.hidden=!drafts.has(editing.id);
      download.disabled=!(title.value || body.value);
    }
    function save() {
      confirmRemove.hidden=true;
      remove.setAttribute('aria-expanded','false');
      if (editing.title!==title.value || editing.body!==body.value) {
        editing.title=title.value;
        editing.body=body.value;
        persist();
      }
      reflect();
    }
    function preview() {
      save();
      const missing=[title,body].find(el=>!el.value.trim());
      if (!missing && !drafts.has(editing.id)) persist();
      if (missing) {
        warning.textContent=word('required');
        missing.setAttribute('aria-invalid','true');
        missing.focus();
        return;
      }
      selection={start:body.selectionStart,end:body.selectionEnd,top:body.scrollTop};
      previewDraft();
    }
    title.addEventListener('input',save);
    body.addEventListener('input',save);
    const confirmRemove=element('section','mail-confirm draft-remove');
    confirmRemove.id='draftRemove';
    confirmRemove.hidden=true;
    const remove=button(word('remove'),()=>{
      confirmRemove.hidden=false;
      remove.setAttribute('aria-expanded','true');
      confirmRemove.scrollIntoView({block:'nearest'});
      keep.focus({preventScroll:true});
    },'quiet danger');
    remove.id='discardDraft';
    remove.setAttribute('aria-controls',confirmRemove.id);
    remove.setAttribute('aria-expanded','false');
    const keep=button(word('edit'),()=>{
      confirmRemove.hidden=true;
      remove.setAttribute('aria-expanded','false');
      remove.focus();
    },'quiet');
    const erase=button(word('remove'),()=>discard(warning),'danger');
    const question=element('p','',word('confirm'));
    question.id='deleteQuestion';
    confirmRemove.setAttribute('aria-labelledby',question.id);
    keep.setAttribute('aria-describedby',question.id);
    confirmRemove.append(question,tools(keep,erase));
    confirmRemove.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&!e.isComposing){e.preventDefault(); e.stopPropagation(); keep.click();}
    });
    const download=button(word('download'),exportDraft,'quiet');
    const next=button(word('preview'),preview,'primary');
    next.id='previewLetter';
    const extras=tools(download,remove);
    const create=button(word('newDraft'),()=>Journal.openMail('write',{fresh:true}),'quiet');
    const nav=tools(create,next);
    desk.replaceChildren(sheet,warning,nav,note,extras,confirmRemove);
    reflect();
    desk.scrollTop=0;
    if (resume && selection) {
      Motion.reveal(desk,-1);
      body.setSelectionRange(selection.start,selection.end);
      body.scrollTop=selection.top;
      body.focus({preventScroll:true});
    } else if (!InputMode.touch) title.focus({preventScroll:true});
  }
  function previewDraft() {
    cancel();
    stage='preview';
    submitted=null;
    const title=element('h2','letter-heading',editing.title.trim());
    const text=element('div','letter-text',cleanText(editing.body));
    text.tabIndex=0;
    const edit=button(word('edit'),()=>editor(true));
    const publish=button(word('submit'),prepare,'primary');
    publish.id='submitLetter';
    const message=limitMessage();
    publish.disabled=!!message;
    const hint=element('p','mail-hint',message || word('private'));
    if (message) hint.classList.add('over');
    const actions=tools(edit,publish);
    actions.classList.add('mail-preview-actions');
    desk.replaceChildren(element('p','mail-kicker',word('preview')),title,text,actions,hint);
    if (message) title.after(hint);
    desk.scrollTop=0;
    Motion.reveal(desk,1);
    edit.focus({preventScroll:true});
  }
  function prepare() {
    if (limitMessage()) return previewDraft();
    cancel();
    stage='confirm';
    const view=generation;
    const text=cleanText(editing.body);
    const url=new URL(issues+'/new');
    url.searchParams.set('title',prefix+editing.title.trim());
    // 长文避免构造超长地址。登录跳转还会再次编码短链接。
    if (text.length<=1800) url.searchParams.set('body',text);
    const manual=text.length>1800 || encodeURIComponent(url.href).length>1800;
    if (manual) url.searchParams.delete('body');
    const open=outbound(word('open')+' ↗',url.href,'mail-button primary');
    open.id='openGitHub';
    const info=feedback();
    const area=element('textarea','mail-copy');
    area.readOnly=true;
    area.hidden=true;
    area.value=text;
    area.setAttribute('aria-label',word('manual'));
    area.addEventListener('click',()=>area.select());
    const copied=feedback();
    const copyBody=button(word('copy'),async()=>{
      const ok=await copyText(text,reader);
      if (view!==generation) return;
      copied.textContent=word(ok?'copied':'manual');
      area.hidden=ok;
      if (!ok) {area.focus();area.select();}
    });
    copyBody.id='copyLetter';
    const check=button(word('check'),()=>Journal.openMail('letters',{reload:true}));
    check.id='checkMail';
    check.hidden=true;
    const edit=button(word('edit'),()=>editor(true),'quiet');
    const choices=tools(edit,copyBody,open);
    const wrap=element('div','mail-confirm');
    wrap.append(element('h2','',word('review')),element('strong','mail-issued',prefix+editing.title.trim()),
      element('p','',word('disclose')),element('p','',word(manual?'paste':'prefill')));
    desk.replaceChildren(wrap,choices,copied,area,info,check,outbound(word('all')+' ↗',publicList));
    desk.scrollTop=0;
    Motion.reveal(desk,1);
    (manual?copyBody:edit).focus({preventScroll:true});
    open.addEventListener('click',()=>{
      info.textContent=word('pending');
      check.hidden=false;
      submitted={view,info,check,title:editing.title.trim(),text};
      loadedAt=0;
    });
  }

  // 只在读者明确打开投稿页并切回本站时检查一次，不在后台轮询或代发。
  async function returned() {
    if (document.hidden || !submitted || submitted.view!==generation || !reader.open) return;
    const attempt=submitted;
    submitted=null;
    try {
      const batch=await get('?state=open&sort=created&direction=desc&per_page='+pageSize+'&page=1');
      if (generation!==attempt.view || !Array.isArray(batch)) return;
      const match=batch.map(asPost).find(p=>p && p.title===attempt.title && p.text===attempt.text);
      if (!match) return;
      posts=batch.map(asPost).filter(Boolean);
      more=batch.length===pageSize;
      page=1;
      loadedAt=Date.now();
      attempt.info.replaceChildren(button(word('matched'),()=>openPost(match),'primary'));
    } catch (error) {
      if (generation===attempt.view) attempt.info.textContent=errorText(error);
    }
  }
  window.addEventListener('focus',returned);
  document.addEventListener('visibilitychange',returned);

  function hide() {
    cancel();
    shuffle.onclick=null;
    submitted=null;
    back.hidden=shuffle.hidden=desk.hidden=true;
    screen=null;
    desk.replaceChildren();
  }
  function show(path, options={}) {
    hide();
    const isList=path==='letters';
    screen=path;
    desk.hidden=false;
    desk.dataset.view=path.split('/')[0];
    back.hidden=isList;
    shuffle.hidden=!isList;
    write.hidden=true;
    copy.hidden=true;
    heading.textContent=word(path==='write'?'write':'title');
    if (isList) {
      inbox(options);
      if (!options.returning) document.getElementById('newLetter').focus({preventScroll:true});
    } else if (path==='write') {
      editing=options.draft || (options.fresh?null:readDrafts()[0]) || newDraft();
      selection=null;
      editor();
    } else {
      desk.scrollTop=0;
      back.focus({preventScroll:true});
      detail(Number(idFor(path)));
    }
  }
  function refresh() {
    localize();
    if (screen==='write') {
      const oldStage=stage;
      heading.textContent=word('write');
      if (oldStage==='confirm') prepare();
      else if (oldStage==='preview') previewDraft();
      else editor();
    } else if (screen) show(screen);
  }
  pen.addEventListener('click',()=>Journal.openMail('letters'));
  write.addEventListener('click',()=>Journal.openMail('write'));
  back.addEventListener('click',()=>Journal.openMail('letters',{returning:!!idFor(screen)}));
  reader.addEventListener('close',()=>{if(!reader.open && screen)hide();});
  return {matches,show,hide,refresh,get active(){return screen;}};
})();
