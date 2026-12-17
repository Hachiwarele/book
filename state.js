import { books, categories } from './books.js';

const ids = new Set(books.map(book => book.id));
const storageKey = 'my-library.shelf.v1';
const viewKey = 'my-library.view.v1';
const sorts = ['custom', 'title', 'recent'];

function read(key, session = false) {
  try {
    const value = (session ? sessionStorage : localStorage).getItem(key);
    return JSON.parse(value) ?? {};
  } catch {
    return {};
  }
}

function write(key, value, session = false) {
  try {
    (session ? sessionStorage : localStorage).setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function knownIds(values) {
  return Array.isArray(values) ? [...new Set(values.filter(id => ids.has(id)))] : [];
}

export function loadPreferences() {
  const saved = read(storageKey);
  const order = knownIds(saved.order);
  return {
    order: [...order, ...books.map(book => book.id).filter(id => !order.includes(id))],
    favorites: knownIds(saved.favorites),
    recent: knownIds(saved.recent),
    sort: sorts.includes(saved.sort) ? saved.sort : 'custom',
    category: categories.includes(saved.category) ? saved.category : 'all',
    motion: saved.motion !== false,
    sound: saved.sound === true,
  };
}

export function loadView(defaultCategory) {
  const saved = read(viewKey, true);
  return {
    tab: ['all', 'favorites', 'recent'].includes(saved.tab) ? saved.tab : 'all',
    category: saved.category === 'all' || categories.includes(saved.category) ? saved.category : defaultCategory,
    query: typeof saved.query === 'string' ? saved.query.slice(0, 120) : '',
    search: saved.search === true,
  };
}

export const savePreferences = value => write(storageKey, value);
export const saveView = value => write(viewKey, value, true);

export function normalizeSearch(value) {
  return value.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, char => String.fromCharCode(char.charCodeAt(0) - 0x60));
}
