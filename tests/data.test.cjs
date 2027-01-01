// node --test tests/data.test.cjs，无需安装依赖。
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const html = read('index.html');
const context = { window: {} };
vm.runInNewContext(['data/sites.js', 'data/content.js', 'data/notes.js', 'data/releases.js'].map(read).join('\n'), context);
const { cards, categories, i18n, festivals, notes } = context.window.SITE_DATA;
const langs = ['zh', 'zh-TW', 'en', 'ja', 'ko', 'fr'];

test('版本目录、说明和站点地图与关于页数据一致', () => {
  const { version, updated } = context.window.SITE_DATA;
  const directory = path.basename(path.resolve(__dirname, '..'));
  const semver = /^\d+\.\d+\.\d+$/;
  assert.match(version, semver);
  // _stage 和站点根目录可以使用非版本号名称。
  if (semver.test(directory)) assert.equal(directory, version);
  const readme = read('README.md');
  assert.equal(readme.match(/\*\*(\d+\.\d+\.\d+)\*\*/)?.[1], version);
  assert.ok(readme.includes('| ' + version + ' |'), '缺少本版更新日志');
  assert.match(updated, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(read('sitemap.xml').match(/<lastmod>([^<]+)<\/lastmod>/)?.[1], updated);
});

function checkText(text, field) {
  if (typeof text === 'string') return assert.ok(text.trim(), field);
  for (const lang of langs) assert.ok(text?.[lang]?.trim(), field + ' / ' + lang);
}

test('脚本顺序、静态文件和语法', () => {
  const localPath = url => url.split('?')[0];
  const scripts = [...html.matchAll(/<link rel="preload" as="script" href="(.+?)" data-site-script/g)]
    .map(match => localPath(match[1]));
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  assert.deepEqual(scripts.slice(0, 2), ['data/sites.js', 'data/content.js']);
  assert.equal(scripts.at(-1), 'js/app.js');
  assert.equal(scripts.length, new Set(scripts).size);
  new vm.Script([...inline, ...scripts.map(read)].join('\n'), { filename: 'index.html' });
  const exists = file => assert.ok(fs.statSync(path.join(__dirname, '..', file)).size > 0, file);
  for (const [, file] of html.matchAll(/<img [^>]*src="(?!https?:)([^"]+)"/g)) exists(file);
  for (const [, href] of html.matchAll(/<link rel="(?:stylesheet|icon)" href="(.+?)"/g)) {
    const file = localPath(href);
    exists(file);
    if (!file.endsWith('.css')) continue;
    for (const [, asset] of read(file).matchAll(/url\(["']?([.][.][^"')]+)["']?\)/g)) {
      exists(path.join(path.dirname(file), localPath(asset)));
    }
  }
});

test('六语文案、分类名和快捷键齐全', () => {
  assert.deepEqual(Object.keys(i18n).sort(), [...langs].sort());
  const keys = [...html.matchAll(/data-i18n(?:-html|-alt)?="(.+?)"/g)].map(m => m[1]);
  for (const lang of langs) {
    const dict = i18n[lang];
    for (const key of keys) assert.ok(dict[key], lang + ' / ' + key);
    for (const key of [...categories.arcade, ...categories.tools]) assert.ok(dict.category[key], key);
    for (const key of Object.keys(i18n.zh.search)) assert.ok(dict.search[key], key);
    for (const key of Object.keys(i18n.zh.home)) assert.ok(dict.home[key], key);
    assert.deepEqual(Object.keys(dict.letters),Object.keys(i18n.zh.letters));
    for (const value of Object.values(dict.letters)) assert.ok(value.trim());
    assert.deepEqual(dict.shortcuts.rows.map(row => row[0]), i18n.zh.shortcuts.rows.map(row => row[0]));
  }
});

test('神秘文章的正文与操作都有六种语言，作品和搜索示例对应原有卡片', () => {
  const ids = new Set(notes.map(note => note.id));
  assert.equal(ids.size, notes.length);
  assert.deepEqual([...ids], ['draw', 'greeting', 'theme', 'flight', 'orbit', 'search']);
  for (const lang of langs) {
    for (const key of ['journal_guides', 'journal_notes', 'journal_scope', 'journal_all', 'journal_more']) {
      assert.ok(i18n[lang][key].trim(), lang + ' / ' + key);
    }
  }
  for (const id of ids) assert.ok(html.includes('data-note="' + id + '"'), id);
  for (const [, id] of html.matchAll(/data-note="([^"]+)"/g)) assert.ok(ids.has(id), id);
  for (const note of notes) {
    for (const lang of langs) {
      const text = note.text[lang];
      assert.ok(text.title.trim() && text.caption.trim(), note.id + ' / ' + lang);
      assert.ok(text.paragraphs.length && text.paragraphs.every(p => p.trim()));
    }
  }
  assert.ok(cards.arcade.some(c => c.url?.endsWith('/flightsim2/')));
  const photopea = cards.tools.find(c => c.title === 'Photopea');
  for (const lang of langs) assert.match(photopea.desc[lang], /PSD/i);
});

test('每张卡有唯一的标题、有效的入口和对应板块的分类', () => {
  for (const section of ['arcade', 'tools', 'links']) {
    const seen = new Set();
    for (const card of cards[section]) {
      const title = card.title.zh || card.title;
      assert.ok(!seen.has(title), '重复卡片 ' + title);
      seen.add(title);
      checkText(card.title, title);
      checkText(card.desc, title);
      if (categories[section]) assert.ok(categories[section].includes(card.category), title);
      if (card.type === 'split') {
        assert.ok(card.items.length, title);
        for (const item of card.items) {
          checkText(item.label, title);
          assert.ok(item.url || ['bloxd', 'poki'].includes(item.action), title);
        }
      } else {
        assert.ok(card.url || card.copy || card.action === 'boardgames', title);
      }
    }
  }
});

test('有说明的精选游戏提供六种语言', () => {
  const {bloxdGames,pokiGames} = context.window.SITE_DATA;
  for (const game of [...bloxdGames,...pokiGames]) {
    assert.ok(game.desc && typeof game.desc === 'object',game.name);
    checkText(game.desc,game.name);
  }
});

test('首屏和分享摘要的数字与实际站点数一致', () => {
  const counts = [cards.arcade.length, cards.tools.length, cards.links.length];
  const total = counts.reduce((sum, n) => sum + n);
  const labels = [...html.matchAll(/<strong data-i18n="(nav_\w+)">([^<]+)<\/strong><span class="quantity">(\d+) /g)];
  assert.deepEqual(labels.map(m => Number(m[3])), counts);
  for (const [, key, label] of labels) assert.equal(label, i18n.zh[key]);
  assert.equal(Number(html.match(/class="collection-total">合计 (\d+)/)[1]), total);
  for (const [, name, text] of html.matchAll(/<meta (?:name|property)="((?:og:|twitter:)?description)" content="([^"]+)"/g)) {
    const expected = name === 'twitter:description' ? counts.slice(0, 2) : counts;
    assert.deepEqual(text.match(/\d+/g).map(Number), [...expected, total], name);
  }
});

test('节日日期函数可正常运行', () => {
  const ids = new Set();
  for (const festival of festivals) {
    assert.ok(!ids.has(festival.id));
    ids.add(festival.id);
    assert.equal(typeof festival.check(new Date(2026, 0, 1)), 'boolean');
  }
});

test('更新日志日期、版本和六语内容一致', () => {
  const { releases, releaseLabels, version, updated } = context.window.SITE_DATA;
  assert.equal(releases[0].version, version);
  assert.equal(releases[0].date, updated);
  assert.equal(releases.length, new Set(releases.map(r => r.version)).size);
  checkText(releaseLabels, '更新日志入口');
  releases.forEach((release, i) => {
    assert.match(release.date, /^\d{4}-\d{2}-\d{2}$/);
    if (i) assert.ok(release.date <= releases[i-1].date);
    for (const lang of langs) {
      const entry = release.text[lang];
      assert.ok(entry.title.trim() && entry.items.length > 0);
      assert.ok(entry.items.every(s => s.trim()));
    }
  });
});

test('小站历程的各个版本都有独立的六语说明', () => {
  const keys = [...html.matchAll(/<li><strong>[\d.]+<\/strong><span data-i18n="(history_[a-z_]+)"/g)].map(m=>m[1]);
  assert.ok(keys.length>0);
  assert.equal(new Set(keys).size,keys.length);
  for (const lang of langs) {
    assert.equal(new Set(keys.map(key=>i18n[lang][key])).size, keys.length,lang);
  }
});

test('BUG 反馈与站点版本一致，禁用脚本时仍有入口', () => {
  const form = read('.github/ISSUE_TEMPLATE/bug_report.yml');
  assert.match(form, /^name: "BUG 反馈"/m);
  assert.match(form, /^title: "\[BUG\] "/m);
  assert.match(form, /^labels: \["bug"\]/m);
  assert.match(form, /^\s+id: version$/m);
  const links = [...html.matchAll(/<a class="bug-report"[^>]*href="([^"]+)"[^>]*>/g)];
  assert.equal(links.length, 3);
  assert.match(html, /<noscript>[\s\S]*?class="bug-report"[\s\S]*?<\/noscript>/);
  for (const [tag, href] of links) {
    const expected = 'https://github.com/curious-guoguo/curious-guoguo.github.io/issues/new?template=bug_report.yml&amp;version=';
    assert.equal(href, expected + context.window.SITE_DATA.version);
    assert.ok(tag.includes('rel="noopener noreferrer"'));
  }
});

test('离线版本、资源入口、启动页和安装图标保持一致', () => {
  const {version}=context.window.SITE_DATA;
  const worker=read('sw.js');
  new vm.Script(worker);
  assert.equal(/^const VERSION='([^']+)'/m.exec(worker)?.[1],version);
  assert.ok(html.includes('data/content.js?v='+version+'"'));
  assert.ok(html.includes('rel="manifest" href="manifest.webmanifest"'));
  const manifest=JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.start_url,'./#home');
  assert.equal(manifest.scope,'./');
  assert.equal(manifest.display,'standalone');
  const assets=manifest.icons.map(({src,sizes})=>{
    assert.match(src,/^assets\/icon-\d+\.png$/);
    const bytes=fs.readFileSync(path.join(__dirname,'..',src));
    assert.equal(bytes.readUInt32BE(0),0x89504e47);
    assert.equal(sizes,bytes.readUInt32BE(16)+'x'+bytes.readUInt32BE(20));
    return sizes;
  });
  assert.deepEqual(assets,['192x192','512x512']);
});
test('时光机的时间轴有序、版号唯一，每一版都能找到对应的图片', () => {
  const rows=JSON.parse(/const shots = (\[[\s\S]*?\]);/.exec(read('js/machine.js'))[1]);
  const versions=rows.map(([v])=>v);
  assert.equal(versions[0],'1.0.0');
  assert.equal(new Set(versions).size,versions.length);
  assert.deepEqual(versions,[...versions].sort((a,b)=>a.localeCompare(b,'en',{numeric:true})));
  for (const [v,file] of rows) {
    assert.match(v,/^\d+\.\d+\.\d+$/);
    assert.ok(versions.includes(file));
    assert.ok(fs.statSync(path.join(__dirname,'../assets/archive',file+'.webp')).isFile());
  }
});
