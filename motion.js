import { bindingBorder, emblem, icon, motif, appBadge } from './art.js';

const ease = 'cubic-bezier(.2,.7,.25,1)';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

export function motionEnabled(preferences) {
  return preferences.motion && !reducedMotion.matches &&
    typeof Element.prototype.animate === 'function' &&
    CSS.supports('transform-style', 'preserve-3d');
}

function binding(book, content = '') {
  return `<span class="binding${book.appIcon ? ' binding--app' : ''}">${bindingBorder()}${book.appIcon ? appBadge(book, 'cover-bookplate') : emblem(book.theme) + motif(book.theme)}${content}</span>`;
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

function placeFlight(dialog, element, rect) {
  Object.assign(element.style, {
    left: '0',
    top: '0',
    width: `${rect.width}px`,
    height: `${rect.height}px`,
  });
  dialog.append(element);
  // The top layer can place its fixed origin inside a reserved scrollbar gutter.
  const origin = element.getBoundingClientRect();
  element.style.left = `${rect.left - origin.left}px`;
  element.style.top = `${rect.top - origin.top}px`;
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

export async function flyBook(dialog, book, { spine, cover, source }, returning, signal) {
  const target = cover.getBoundingClientRect();
  if (!source.width || !target.width) return;

  const movingSpine = document.createElement('div');
  movingSpine.className = `flight spine-art theme-${book.theme}`;
  movingSpine.setAttribute('aria-hidden', 'true');
  const spineFace = document.createElement('span');
  spineFace.className = 'flight-spine';
  spineFace.append(...Array.from(spine.childNodes, node => node.cloneNode(true)));
  movingSpine.append(spineFace);
  placeFlight(dialog, movingSpine, source);

  // Animate the actual cover in its final layout, so its title never changes elements.
  const front = cover.querySelector('.standing-book');
  const direction = returning ? 'reverse' : 'normal';
  const duration = returning ? 395 : 490;
  const dx = target.left + target.width / 2 - source.left - source.width / 2;
  const dy = target.top + target.height / 2 - source.top - source.height / 2;
  const coverScale = Math.min(1, source.height / target.height);
  try {
    await Promise.all([
      animate(movingSpine, [
        { transform: 'none' },
        { transform: `translate(${dx}px,${dy}px)` },
      ], { duration, direction }, signal),
      animate(spineFace, [
        { opacity: 1, transform: 'none' },
        { opacity: 1, transform: 'rotateY(-13deg)', offset: .22 },
        { opacity: 0, transform: 'rotateY(-82deg)', offset: .56 },
        { opacity: 0, transform: 'rotateY(-90deg)' },
      ], { duration, direction, easing: 'linear' }, signal),
      animate(cover, [
        { transform: `translate(${-dx}px,${-dy}px)` },
        { transform: 'none' },
      ], { duration, direction, fill: 'backwards' }, signal),
      animate(cover, [
        { opacity: 0 },
        { opacity: 0, offset: .19 },
        { opacity: 1, offset: .58 },
        { opacity: 1 },
      ], { duration, direction, fill: 'backwards', easing: 'linear' }, signal),
      animate(front, [
        { transform: `rotateY(84deg) scale(${coverScale})` },
        { transform: `rotateY(79deg) scale(${coverScale})`, offset: .19 },
        { transform: 'rotateY(34deg) scale(1)', offset: .58 },
        { transform: 'rotateY(-6deg)' },
      ], { duration, direction, fill: 'backwards', easing: 'linear' }, signal),
    ]);
  } finally {
    movingSpine.remove();
  }
}

export async function openBook(dialog, book, cover, signal) {
  const source = cover.getBoundingClientRect();
  const width = Math.min(innerWidth * .44, 238, innerHeight * .56 * .69);
  const height = width / .69;
  const target = { width, height, left: innerWidth * .5, top: (innerHeight - height) * .47 };
  const flying = document.createElement('div');
  flying.className = `flight theme-${book.theme}`;
  flying.setAttribute('aria-hidden', 'true');
  flying.style.transformOrigin = 'top left';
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
  placeFlight(dialog, flying, target);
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
