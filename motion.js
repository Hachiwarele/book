import { bindingBorder, emblem, icon, motif } from './art.js';

const ease = 'cubic-bezier(.2,.7,.25,1)';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

export function motionEnabled(preferences) {
  return preferences.motion && !reducedMotion.matches &&
    typeof Element.prototype.animate === 'function' &&
    CSS.supports('transform-style', 'preserve-3d');
}

export function binding(book, content = '') {
  return `<span class="binding">${bindingBorder()}${emblem(book.theme)}${motif(book.theme)}${content}</span>`;
}

export function coverTitle(book) {
  const latin = /^[A-Za-z]/.test(book.title) ? ' cover-title--latin' : '';
  return `<span class="cover-title${latin}">${book.title}</span>`;
}

function face(book) {
  return `<span class="cover-face theme-${book.theme}">${binding(book, coverTitle(book))}</span>`;
}

function back(book) {
  return `<span class="cover-back theme-${book.theme}">${binding(book)}</span><span class="cover-spine"></span><span class="cover-pages"></span>`;
}

export function standingBook(book) {
  return `<span class="standing-book theme-${book.theme}" aria-hidden="true">${back(book)}${face(book)}</span>`;
}

function geometry(element, rect) {
  Object.assign(element.style, {
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
  });
}

function transformBetween(source, target) {
  return `translate(${source.left - target.left}px,${source.top - target.top}px) scale(${source.width / target.width},${source.height / target.height})`;
}

function animate(element, keyframes, options, signal) {
  if (signal.aborted) return Promise.reject(signal.reason);
  const animation = element.animate(keyframes, { fill: 'both', easing: ease, ...options });
  const stop = () => animation.cancel();
  signal.addEventListener('abort', stop, { once: true });
  return animation.finished.finally(() => signal.removeEventListener('abort', stop));
}

export async function flyBook(dialog, book, spine, cover, returning, signal) {
  const source = spine.getBoundingClientRect();
  const target = cover.getBoundingClientRect();
  if (!source.width || !target.width) return;

  const flying = document.createElement('div');
  flying.className = `flight theme-${book.theme}`;
  flying.setAttribute('aria-hidden', 'true');
  flying.style.transformOrigin = 'top left';
  geometry(flying, target);
  flying.innerHTML = [
    `<span class="flight-body">${back(book)}${face(book)}</span>`,
    `<span class="flight-spine">${spine.innerHTML}</span>`,
  ].join('');
  dialog.append(flying);
  cover.setAttribute('aria-busy', 'true');
  const direction = returning ? 'reverse' : 'normal';
  const duration = returning ? 395 : 490;
  try {
    await Promise.all([
      animate(flying, [
        { transform: transformBetween(source, target) },
        { transform: 'translate(0,0) scale(1)', offset: 1 },
      ], { duration, direction }, signal),
      animate(flying.querySelector('.flight-spine'), [
        { opacity: 1, transform: 'rotateY(0deg)' },
        { opacity: 1, transform: 'rotateY(-18deg)', offset: .26 },
        { opacity: 0, transform: 'rotateY(-80deg)', offset: .66 },
        { opacity: 0, transform: 'rotateY(-90deg)' },
      ], { duration, direction, easing: 'linear' }, signal),
      animate(flying.querySelector('.flight-body'), [
        { opacity: 0, transform: 'rotateY(83deg)' },
        { opacity: 0, transform: 'rotateY(73deg)', offset: .18 },
        { opacity: 1, transform: 'rotateY(25deg)', offset: .55 },
        { opacity: 1, transform: 'rotateY(-6deg)' },
      ], { duration, direction }, signal),
    ]);
  } finally {
    flying.remove();
    cover.removeAttribute('aria-busy');
  }
}

export async function openBook(dialog, book, cover, signal) {
  const source = cover.getBoundingClientRect();
  const width = Math.min(innerWidth * .44, 238);
  const height = Math.min(width / .69, innerHeight * .56);
  const target = { width, height, left: innerWidth * .5, top: (innerHeight - height) * .47 };
  const flying = document.createElement('div');
  flying.className = `flight theme-${book.theme}`;
  flying.setAttribute('aria-hidden', 'true');
  flying.style.transformOrigin = 'top left';
  geometry(flying, target);
  const pageContent = `<span>${icon('book')}${book.title}</span>`;
  flying.innerHTML = `
    <div class="flight-body">
      ${back(book)}
      <div class="paper-block">
        <div class="paper-top">${pageContent}</div>
        <div class="page-turn"><div class="page-tip"></div></div>
      </div>
      <div class="hinge">${face(book)}<div class="cover-lining"></div></div>
    </div>`;
  dialog.append(flying);
  cover.setAttribute('aria-busy', 'true');
  let veil;
  try {
    await Promise.all([
      animate(flying, [
        { transform: transformBetween(source, target) },
        { transform: 'translateX(-24%) scale(1.02)', offset: .35 },
        { transform: 'translateX(0) scale(1)' },
      ], { duration: 565 }, signal),
      animate(flying.querySelector('.hinge'), [
        { transform: 'rotateY(0deg)', offset: 0 },
        { transform: 'rotateY(-5deg)', offset: .22 },
        { transform: 'rotateY(-148deg)' },
      ], { duration: 535, easing: 'cubic-bezier(.36,.04,.28,1)' }, signal),
      animate(flying.querySelector('.page-turn'), [
        { transform: 'rotateY(0deg)', offset: 0 },
        { transform: 'rotateY(0deg)', offset: .47 },
        { transform: 'rotateY(-96deg)', offset: .79 },
        { transform: 'rotateY(-151deg)' },
      ], { duration: 700 }, signal),
      animate(flying.querySelector('.page-tip'), [
        { transform: 'rotateY(0deg)', offset: 0 },
        { transform: 'rotateY(0deg)', offset: .46 },
        { transform: 'rotateY(-32deg)', offset: .75 },
        { transform: 'rotateY(0deg)' },
      ], { duration: 700 }, signal),
    ]);
    veil = document.createElement('div');
    veil.className = 'paper-screen';
    veil.setAttribute('aria-hidden', 'true');
    veil.innerHTML = pageContent;
    dialog.append(veil);
    const zoom = Math.max(innerWidth / width, innerHeight / height) * 1.1;
    await Promise.all([
      animate(flying, [
        { transformOrigin: '39% 50%', transform: 'translateX(0) scale(1)' },
        { transformOrigin: '39% 50%', transform: `translateX(-35vw) scale(${zoom})` },
      ], { duration: 172 }, signal),
      animate(veil, [{ opacity: 0 }, { opacity: 0, offset: .36 }, { opacity: 1 }], { duration: 172 }, signal),
    ]);
  } finally {
    flying.remove();
    cover.removeAttribute('aria-busy');
    if (signal.aborted) veil?.remove();
  }
}
