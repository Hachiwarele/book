import { books, categories } from './books.js';
import { icon, spineMotif, appBadge } from './art.js';
import { flyBook, motionEnabled, openBook, standingBook } from './motion.js';
import { loadPreferences, loadView, normalizeSearch, savePreferences, saveView } from './state.js';
import { playPaper } from './sound.js';

const byId = new Map(books.map(book => [book.id, book]));
const settingsLabels = { custom: '自分の並び順', title: 'タイトル順', recent: '最近開いた順' };
const $ = id => document.getElementById(id);
const shelves = $('shelves');
const details = $('details');
const settings = $('settings');
const preview = $('preview');
const preferences = loadPreferences();
const view = loadView(preferences.category);
let selected = null;
let operation = null;
let phase = 'shelf';
let editing = false;
let pointer = null;
let ignoreClicksUntil = 0;

function announce(message) {
  $('announcement').textContent = message;
}

function keepPreferences() {
  document.documentElement.dataset.motion = preferences.motion ? 'on' : 'off';
  if (!savePreferences(preferences)) announce('このブラウザでは設定を保存できません。');
}

function toolButton(id, symbol, label) {
  return `<button id="${id}" class="icon-button" type="button" aria-label="${label}">${icon(symbol)}</button>`;
}

function renderTabs() {
  const tabs = [
    ['all', 'すべて', '', books.length],
    ['favorites', 'お気に入り', 'bookmark', preferences.favorites.length],
    ['recent', '最近使った', 'clock', preferences.recent.length],
  ];
  $('tabs').innerHTML = tabs.map(([key, label, symbol, count]) => `
    <button class="tab" type="button" data-tab="${key}" aria-pressed="${view.tab === key}">
      ${symbol ? icon(symbol) : ''}${label}<span class="tab-count">${count}</span>
    </button>`).join('');
}

function orderedBooks() {
  const order = view.tab === 'recent' ? preferences.recent : preferences.order;
  let list = order.map(id => byId.get(id));
  if (view.tab === 'favorites') list = list.filter(book => preferences.favorites.includes(book.id));
  if (view.tab !== 'recent') {
    if (preferences.sort === 'title') {
      const collator = new Intl.Collator('ja');
      list.sort((a, b) => collator.compare(a.title, b.title));
    }
    if (preferences.sort === 'recent') {
      const rank = id => {
        const index = preferences.recent.indexOf(id);
        return index === -1 ? Infinity : index;
      };
      list.sort((a, b) => (rank(a.id) - rank(b.id)) || 0);
    }
  }
  return list;
}

function visibleBooks() {
  const terms = normalizeSearch(view.query).trim().split(/\s+/).filter(Boolean);
  return orderedBooks().filter(book => {
    if (view.category !== 'all' && view.category !== book.category) return false;
    const text = normalizeSearch([book.title, book.repo, book.description, book.category, book.keywords, ...book.features].join(' '));
    return terms.every(term => text.includes(term));
  });
}

function spineTitle(book) {
  return `<span class="spine-title">${book.spine.map(line => `<span>${line}</span>`).join('')}</span>`;
}

function spineSlot(book, index, count) {
  return `<div class="book-slot theme-${book.theme}" data-slot="${book.id}">
    <button type="button" class="spine spine-art" data-book="${book.id}" aria-label="${book.title}" aria-haspopup="dialog" data-selected="${selected?.id === book.id}">
      <span class="binding${book.appIcon ? ' binding--app' : ''}"><i class="binding-line" aria-hidden="true"></i>${spineTitle(book)}${appBadge(book, 'spine-bookplate') || spineMotif(book.theme)}</span>
      ${preferences.favorites.includes(book.id) ? '<i class="bookmark" aria-hidden="true"></i>' : ''}
    </button>
    ${editing ? `<div class="reorder-tools">
      <button type="button" data-move="-1" aria-label="${book.title}を前へ" ${index === 0 ? 'disabled' : ''}>${icon('up')}</button>
      <button type="button" data-move="1" aria-label="${book.title}を後ろへ" ${index === count - 1 ? 'disabled' : ''}>${icon('down')}</button>
    </div>` : ''}
  </div>`;
}

function canReorder() {
  return view.tab === 'all' && view.category === 'all' && !view.query.trim() && preferences.sort === 'custom';
}

function renderShelves() {
  const list = visibleBooks();
  shelves.dataset.reordering = editing;
  const top = '<div class="board board--top" aria-hidden="true"></div>';
  if (!list.length) {
    const empty = view.query.trim() || view.category !== 'all' ? '見つかりませんでした。' :
      view.tab === 'favorites' ? 'お気に入りの本に、しおりを挟めます。' : 'アプリを開くと、ここに本が並びます。';
    shelves.innerHTML = `${top}<p class="empty">${empty}</p><div class="board" aria-hidden="true"></div>`;
    return;
  }

  const isOriginalOrder = canReorder() && preferences.order.every((id, index) => books[index].id === id);
  const label = view.category !== 'all' ? view.category
    : view.tab === 'favorites' ? 'しおりを挟んだ本'
    : view.tab === 'recent' ? '最近開いた本'
    : view.query.trim() ? '検索結果' : '蔵書';
  const rows = [];
  for (let index = 0; index < list.length; index += 5) {
    const title = isOriginalOrder ? (['暮らしと学び', '遊びとコレクション'][index / 5] ?? label) : label;
    rows.push(`<section class="shelf-set" aria-label="${title}">
      <div class="shelf-plaque" aria-hidden="true">${icon('leaf')}${title}${icon('leaf')}</div>
      <div class="shelf-bay"><div class="books">${list.slice(index, index + 5).map((book, slot) => spineSlot(book, index + slot, list.length)).join('')}</div></div>
      <div class="board" aria-hidden="true"></div>
    </section>`);
  }
  shelves.innerHTML = top + rows.join('');
}

function updateFooter() {
  $('footer-hint').textContent = editing ? 'ドラッグまたは矢印で本を移動できます。' : '背表紙を選ぶと、本を手に取れます。';
  $('footer-settings').textContent = editing ? '完了' : '本棚の設定';
  $('footer-settings').setAttribute('aria-label', editing ? '並び替えを完了' : '本棚の設定');
}

function applyView() {
  if (!canReorder()) editing = false;
  saveView(view);
  renderTabs();
  renderShelves();
  updateFooter();
}

function renderSearch() {
  $('query').value = view.query;
  $('search-panel').hidden = !view.search;
  $('top-search').setAttribute('aria-expanded', String(view.search));
  $('top-search').setAttribute('aria-controls', 'search-panel');
}

function renderSettings() {
  settings.innerHTML = `
    <header class="modal-heading"><h2 id="settings-title">本棚の設定</h2>${toolButton('close-settings', 'close', '設定を閉じる')}</header>
    <div class="settings-list">
      <label>カテゴリ <select id="category"><option value="all">すべて</option>${categories.map(category => `<option>${category}</option>`).join('')}</select></label>
      <label>並び順 <select id="sort">${Object.entries(settingsLabels).map(([key, label]) => `<option value="${key}">${label}</option>`).join('')}</select></label>
      <label>アニメーション <input id="motion" type="checkbox"></label>
      <label>操作音 <input id="sound" type="checkbox"></label>
      <button class="launch-button" id="edit-order" type="button">本を移動する ${icon('arrow')}</button>
      <p>本を長押しして移動できます。並び順と設定は、この端末に保存されます。</p>
    </div>`;
  $('category').value = view.category;
  $('sort').value = preferences.sort;
  $('motion').checked = preferences.motion;
  $('sound').checked = preferences.sound;
}

function showSettings() {
  renderSettings();
  settings.showModal();
}

function screenshots(book) {
  return [[book.id, book.screen], ...(book.extraScreens ?? [])];
}

function screenPath(name) {
  return `./assets/screens/${name}.webp`;
}

function screenGallery(book) {
  const images = screenshots(book);
  return `<div class="screen-gallery" data-count="${images.length}">
    ${images.map(([name, label], index) => `
      <figure>
        <button class="screen-thumb" data-screen="${index}" type="button" aria-label="${label}を拡大">
          <img src="${screenPath(name)}" alt="" decoding="async">
          <span>${icon('expand')}</span>
        </button>
        <figcaption>${label}</figcaption>
      </figure>`).join('')}
  </div>`;
}

function renderDetails(book) {
  const favorite = preferences.favorites.includes(book.id);
  const latin = /^[A-Za-z]/.test(book.title) ? ' class="latin"' : '';
  details.innerHTML = `
    <div class="detail-scroller">
      <article class="detail-panel">
        <header class="detail-nav">
          ${toolButton('return-book', 'back', '本棚に戻る')}
          ${toolButton('favorite-book', 'bookmark', favorite ? 'お気に入りから外す' : 'お気に入りに登録')}
        </header>
        <div class="detail-hero">
          <button id="cover" type="button" class="cover-button" aria-label="${book.title}を開く">${standingBook(book)}</button>
          <div class="detail-copy">
            <h2 id="detail-title"${latin}>${book.title}</h2>
            <div class="detail-rule" aria-hidden="true"></div>
            <p>${book.description}</p>
            ${book.notice ? `<p class="book-notice">${book.notice}</p>` : ''}
            <ul class="features" aria-label="主な機能">${book.features.map(feature => `<li>${feature}</li>`).join('')}</ul>
          </div>
        </div>
        <div class="detail-lip" aria-hidden="true"></div>
        <section class="detail-preview">
          <h3>画面</h3>
          ${screenGallery(book)}
          ${book.sampleScreens ? '<p class="screen-note">サンプルデータで撮影</p>' : ''}
        </section>
        <button id="launch-book" class="launch-button" type="button">${icon('book')} 本を開く</button>
        <p class="launch-hint" id="launch-hint" hidden></p>
      </article>
    </div>`;
  $('favorite-book').setAttribute('aria-pressed', String(favorite));
  updateConnection();
}

function currentBook() {
  return byId.get(new URLSearchParams(location.hash.slice(1)).get('book')) ?? null;
}

function spineFor(book) {
  return shelves.querySelector(`[data-book="${book.id}"]`);
}

function cancelOperation() {
  operation?.abort();
  operation = null;
}

function activateDetails() {
  phase = 'detail';
  details.querySelector('.detail-panel')?.classList.remove('is-shifting', 'is-opening');
  details.querySelector('.paper-screen')?.remove();
}

async function showBook(book, animate = false) {
  if (selected?.id === book.id && details.open) return;
  cancelOperation();
  if (preview.open) preview.close();
  if (selected) spineFor(selected)?.setAttribute('data-selected', 'false');
  selected = book;
  const spine = spineFor(book);
  const source = spine?.getBoundingClientRect();
  spine?.setAttribute('data-selected', 'true');
  renderDetails(book);
  if (!details.open) details.showModal();
  $('return-book').focus({ preventScroll: true });
  activateDetails();
  if (!animate || !spine || !motionEnabled(preferences)) return;

  const task = operation = new AbortController();
  phase = 'taking';
  details.querySelector('.detail-panel').classList.add('is-shifting');
  try {
    await flyBook(details, book, { spine, cover: $('cover'), source }, false, task.signal);
  } catch {
    // The cover remains available if the animation is interrupted.
  } finally {
    if (operation === task) {
      operation = null;
      activateDetails();
    }
  }
}

async function hideBook(animate = true) {
  if (!selected || phase === 'returning') return;
  const book = selected;
  const spine = spineFor(book);
  cancelOperation();
  preview.open && preview.close();
  const task = operation = new AbortController();
  phase = 'returning';
  details.querySelector('.detail-panel')?.classList.add('is-shifting');
  details.querySelector('.paper-screen')?.remove();
  try {
    if (animate && spine && motionEnabled(preferences)) {
      await flyBook(details, book, { spine, cover: $('cover'), source: spine.getBoundingClientRect() }, true, task.signal);
    }
  } catch {
    // A new navigation may select another book.
  } finally {
    if (operation === task) {
      operation = null;
      selected = null;
      phase = 'shelf';
      details.close();
      spine?.setAttribute('data-selected', 'false');
      (spine ?? $('tabs').querySelector('[aria-pressed="true"]'))?.focus({ preventScroll: true });
    }
  }
}

function requestReturn() {
  if (!selected || phase === 'returning') return;
  if (preferences.sound) playPaper('return');
  if (history.state?.libraryBook) {
    // Lock repeated button presses while the history traversal is queued.
    if (history.state.returnPending) return;
    history.replaceState({ ...history.state, returnPending: true }, '');
    history.back();
  } else {
    history.replaceState(null, '', location.pathname + location.search);
    void hideBook();
  }
}

function syncDetails() {
  const book = currentBook();
  if (book) {
    if (history.state?.returnPending) history.replaceState({ libraryBook: true }, '');
    if (phase === 'returning' && selected?.id === book.id) {
      cancelOperation();
      activateDetails();
    } else {
      void showBook(book);
    }
  } else {
    void hideBook();
  }
}

function setRecent(book) {
  preferences.recent = [book.id, ...preferences.recent.filter(id => id !== book.id)];
  keepPreferences();
  renderTabs();
  renderShelves();
}

function updateConnection() {
  if (!details.open && !$('launch-book')) return;
  $('launch-book').disabled = !navigator.onLine;
  $('cover').setAttribute('aria-disabled', String(!navigator.onLine));
  $('launch-hint').hidden = navigator.onLine;
  $('launch-hint').textContent = 'アプリを開くにはインターネット接続が必要です。';
}

async function launchSelected() {
  if (phase !== 'detail' || !selected || !navigator.onLine || history.state?.returnPending) return;
  const book = selected;
  phase = 'opening';
  const task = operation = new AbortController();
  details.querySelector('.detail-panel').classList.add('is-opening');
  if (preferences.sound) playPaper('open');
  try {
    if (motionEnabled(preferences)) await openBook(details, book, $('cover'), task.signal);
    if (task.signal.aborted || history.state?.returnPending || currentBook()?.id !== book.id) return;
    if (!navigator.onLine) {
      activateDetails();
      updateConnection();
      return;
    }
    setRecent(book);
    location.assign(book.url);
  } catch {
    if (!task.signal.aborted) {
      activateDetails();
      announce('開けませんでした。もう一度お試しください。');
    }
  } finally {
    if (operation === task) operation = null;
  }
}

function showScreenshot(book, index) {
  const [name, label] = screenshots(book)[index];
  preview.innerHTML = `
    <header class="modal-heading"><h2 id="preview-title">${book.title}</h2>${toolButton('close-preview', 'close', '実画面を閉じる')}</header>
    <figure><img src="${screenPath(name)}" alt="${label}"><figcaption>${label}</figcaption></figure>`;
  preview.showModal();
}

function moveBook(id, index, direction = 0) {
  const from = preferences.order.indexOf(id);
  if (from < 0 || index < 0 || index >= preferences.order.length || from === index) return;
  preferences.order.splice(from, 1);
  preferences.order.splice(index, 0, id);
  keepPreferences();
  renderShelves();
  const slot = shelves.querySelector(`[data-slot="${id}"]`);
  const arrow = direction && slot?.querySelector(`[data-move="${direction}"]:not(:disabled)`);
  (arrow || slot?.querySelector('.spine'))?.focus({ preventScroll: true });
  announce(`${byId.get(id).title}を${index + 1}冊目に移動しました。`);
}

function beginDrag(event) {
  const source = event.target.closest('.spine');
  if (!source || !canReorder() || !event.isPrimary || event.button !== 0 || pointer) return;
  pointer = { id: event.pointerId, source, x: event.clientX, y: event.clientY, touch: event.pointerType !== 'mouse' };
  if (pointer.touch) pointer.timer = setTimeout(() => lift(event), 385);
}

function lift(event) {
  if (!pointer || pointer.proxy) return;
  const { source } = pointer;
  const rect = source.getBoundingClientRect();
  const proxy = document.createElement('div');
  proxy.className = `drag-proxy spine-art ${source.closest('.book-slot').className.replace('book-slot ', '')}`;
  proxy.setAttribute('aria-hidden', 'true');
  proxy.style.setProperty('--proxy-width', `${rect.width}px`);
  proxy.style.setProperty('--proxy-height', `${rect.height}px`);
  proxy.innerHTML = source.innerHTML;
  document.body.append(proxy);
  pointer.proxy = proxy;
  pointer.offsetX = pointer.x - rect.left;
  pointer.offsetY = pointer.y - rect.top;
  source.classList.add('drag-active');
  try { source.setPointerCapture(pointer.id); } catch { /* Pointer listeners also live on the window. */ }
  positionDrag(event);
}

function positionDrag(event) {
  const { proxy, source, offsetX, offsetY } = pointer;
  proxy.style.transform = `translate(${event.clientX - offsetX}px,${event.clientY - offsetY - 8}px) rotate(-3deg)`;
  const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('.book-slot');
  pointer.target?.classList.remove('drop-target');
  pointer.target = target !== source.closest('.book-slot') ? target : null;
  pointer.target?.classList.add('drop-target');
  if (editing && event.clientY > innerHeight - 35) window.scrollBy(0, 11);
  if (editing && event.clientY < 35) window.scrollBy(0, -11);
}

function updateDrag(event) {
  if (!pointer || event.pointerId !== pointer.id) return;
  if (pointer.proxy) {
    positionDrag(event);
  } else if (Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) > 8) {
    if (pointer.touch && !editing) {
      finishDrag(event, false);
    } else {
      clearTimeout(pointer.timer);
      lift(event);
    }
  }
}

function finishDrag(event, commit) {
  if (!pointer || event.pointerId !== pointer.id) return;
  const { timer, proxy, source, target } = pointer;
  pointer = null;
  clearTimeout(timer);
  if (!proxy) return;
  proxy.remove();
  source.classList.remove('drag-active');
  target?.classList.remove('drop-target');
  ignoreClicksUntil = performance.now() + 380;
  if (commit && target) moveBook(source.dataset.book, preferences.order.indexOf(target.dataset.slot));
}

$('library-mark').innerHTML = icon('book');
$('tools').innerHTML = toolButton('top-search', 'search', '検索') + toolButton('top-settings', 'settings', '表示設定');
$('query').addEventListener('input', () => {
  view.query = $('query').value;
  applyView();
});
$('top-search').addEventListener('click', () => {
  view.search = !view.search;
  if (!view.search) view.query = '';
  renderSearch();
  applyView();
  if (view.search) $('query').focus();
});
$('query').addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    event.preventDefault();
    $('top-search').click();
    $('top-search').focus();
  }
});
$('top-settings').addEventListener('click', showSettings);
$('footer-settings').addEventListener('click', () => {
  if (editing) {
    editing = false;
    applyView();
  } else showSettings();
});
$('tabs').addEventListener('click', event => {
  const tab = event.target.closest('[data-tab]');
  if (!tab) return;
  view.tab = tab.dataset.tab;
  applyView();
  $('tabs').querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
});

shelves.addEventListener('click', event => {
  const move = event.target.closest('[data-move]');
  if (move) {
    const id = move.closest('[data-slot]').dataset.slot;
    const direction = Number(move.dataset.move);
    moveBook(id, preferences.order.indexOf(id) + direction, direction);
    return;
  }
  const spine = event.target.closest('[data-book]');
  if (!spine || performance.now() < ignoreClicksUntil || selected || editing) return;
  const book = byId.get(spine.dataset.book);
  history.pushState({ libraryBook: true }, '', `#book=${book.id}`);
  if (preferences.sound) playPaper('take');
  void showBook(book, true);
});
shelves.addEventListener('pointerdown', beginDrag);
shelves.addEventListener('contextmenu', event => {
  if (event.target.closest('.spine') && canReorder()) event.preventDefault();
});
window.addEventListener('pointermove', updateDrag);
window.addEventListener('pointerup', event => finishDrag(event, true));
window.addEventListener('pointercancel', event => finishDrag(event, false));
window.addEventListener('touchmove', event => {
  if (pointer?.proxy && event.cancelable) event.preventDefault();
}, { passive: false });

details.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) {
    if (phase === 'detail' && event.target.classList.contains('detail-scroller')) requestReturn();
    return;
  }
  if (button.id === 'return-book') {
    requestReturn();
    return;
  }
  if (phase !== 'detail') return;
  if (button.id === 'cover' || button.id === 'launch-book') void launchSelected();
  if (button.dataset.screen !== undefined) showScreenshot(selected, Number(button.dataset.screen));
  if (button.id === 'favorite-book') {
    const id = selected.id;
    const favorite = !preferences.favorites.includes(id);
    preferences.favorites = favorite ? [...preferences.favorites, id] : preferences.favorites.filter(item => item !== id);
    keepPreferences();
    renderTabs();
    renderShelves();
    button.setAttribute('aria-pressed', String(favorite));
    button.setAttribute('aria-label', favorite ? 'お気に入りから外す' : 'お気に入りに登録');
    announce(favorite ? 'しおりを挟みました。' : 'しおりを外しました。');
  }
});
details.addEventListener('cancel', event => {
  event.preventDefault();
  requestReturn();
});

settings.addEventListener('change', ({ target }) => {
  if (target.id === 'category') preferences.category = view.category = target.value;
  if (target.id === 'sort') preferences.sort = target.value;
  if (target.id === 'motion') preferences.motion = target.checked;
  if (target.id === 'sound') {
    preferences.sound = target.checked;
    if (preferences.sound) playPaper('take');
  }
  keepPreferences();
  applyView();
});
settings.addEventListener('click', event => {
  if (event.target === settings || event.target.closest('#close-settings')) settings.close();
  if (!event.target.closest('#edit-order')) return;
  view.tab = 'all';
  preferences.category = view.category = 'all';
  view.query = '';
  view.search = false;
  preferences.sort = 'custom';
  editing = true;
  keepPreferences();
  renderSearch();
  applyView();
  settings.close();
  shelves.querySelector('[data-move]:not(:disabled)')?.focus({ preventScroll: true });
});
preview.addEventListener('click', event => {
  if (event.target === preview || event.target.closest('#close-preview')) preview.close();
});

window.addEventListener('popstate', syncDetails);
window.addEventListener('pageshow', event => {
  if (event.persisted && selected && (phase === 'opening' || phase === 'taking')) {
    cancelOperation();
    activateDetails();
  }
  syncDetails();
});
window.addEventListener('online', updateConnection);
window.addEventListener('offline', updateConnection);

keepPreferences();
renderSearch();
applyView();
syncDetails();

if ('serviceWorker' in navigator && window.isSecureContext) {
  const controlled = Boolean(navigator.serviceWorker.controller);
  let reloading = false;
  // A newly installed worker takes over only when its complete cache is ready.
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (controlled && !reloading && phase !== 'opening') {
      reloading = true;
      location.reload();
    }
  });
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
    .then(registration => {
      const check = () => registration.update().catch(() => {});
      check();
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') check();
      });
    }).catch(() => {});
}
