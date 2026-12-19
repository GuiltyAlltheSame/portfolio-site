import { randomScrambleGlyph } from '../ui/text-scramble.js';

const aliasWidth = 14;
const aliases = [
  'cutiekitty41',
  'xXacidfrogXx',
  'glitchbabygirl',
  'voidpigeon99',
  'ratprincess',
  'laggyferret',
  'toaster_404',
  'soggywaffle',
  'babyxenomorph',
  'wormlord69',
  'crtgremlin',
  'sugarroach',
  'bezos.exe',
  'zuck_2004',
  'bill.bat',
  'jobs.command',
  'woz_6502',
  'linus_root',
  'guido.py',
  'ritchie.c',
  'ken.sh',
  'carmack.cfg',
  'timbl.www',
  'hopper_debug',
  'ada_loop',
  'apollo_mh'
].filter(alias => alias.length <= aliasWidth);

export function initTerminalLogin(startup) {
  const button = startup.querySelector('.terminal-startup-login');
  const value = startup.querySelector('.terminal-login-value');
  const defaultLabel = button.getAttribute('aria-label');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  value.style.setProperty('--terminal-login-cells', aliasWidth);
  let alias = '';
  let visibleLetters = 0;
  let revealed = false;
  let hovering = false;
  let visible = false;
  let timer;

  function createGlyph(character) {
    const glyph = document.createElement('span');
    glyph.className = 'terminal-login-glyph';
    glyph.textContent = character;
    return glyph;
  }

  function replaceGlyphs(text) {
    value.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    value.replaceChildren(...Array.from(text, createGlyph));
  }

  function glowIn(glyph, duration) {
    if (reducedMotion.matches) return;

    glyph.animate([
      { opacity: 0, textShadow: '0 0 0 transparent' },
      { opacity: 0.8, textShadow: '0 0 6px rgba(var(--theme-accent-rgb), 0.45)', offset: 0.55 },
      { opacity: 1, textShadow: '0 0 0 transparent' }
    ], { duration, easing: 'ease-out' });
  }

  function advanceNoise() {
    const glyph = value.children[Math.floor(Math.random() * aliasWidth)];
    const next = randomScrambleGlyph();
    if (next === glyph.textContent) return;

    const fade = glyph.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 90,
      easing: 'ease-in',
      fill: 'forwards'
    });
    fade.onfinish = () => {
      fade.cancel();
      glyph.textContent = next;
      glowIn(glyph, 165);
    };
  }

  function revealNextLetter() {
    if (reducedMotion.matches) {
      replaceGlyphs(alias);
      visibleLetters = alias.length;
    } else {
      const glyph = createGlyph(alias[visibleLetters]);
      value.append(glyph);
      visibleLetters += 1;
      glowIn(glyph, 240);
    }

    if (visibleLetters === alias.length) {
      clearInterval(timer);
      button.setAttribute('aria-label', `Login as: ${alias}. Hide alias`);
    }
  }

  function syncAnimation() {
    clearInterval(timer);
    if (!visible || document.hidden) return;

    if (revealed && visibleLetters < alias.length) {
      if (reducedMotion.matches) {
        revealNextLetter();
      } else {
        timer = setInterval(revealNextLetter, 135);
      }
    } else if (!revealed && !reducedMotion.matches) {
      timer = setInterval(advanceNoise, 280);
    }
  }

  function setRevealed(next) {
    if (revealed === next) return;
    revealed = next;
    clearInterval(timer);
    button.classList.toggle('is-revealed', revealed);

    if (revealed) {
      const choices = aliases.filter(name => name !== alias);
      alias = choices[Math.floor(Math.random() * choices.length)];
      visibleLetters = 0;
      replaceGlyphs('');
      revealNextLetter();
    } else {
      replaceGlyphs(Array.from({ length: aliasWidth }, randomScrambleGlyph).join(''));
      button.setAttribute('aria-label', defaultLabel);
    }

    syncAnimation();
  }

  button.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hovering = true;
    setRevealed(true);
  });

  button.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse') return;
    hovering = false;
    setRevealed(false);
  });

  button.addEventListener('click', () => {
    if (!hovering) setRevealed(!revealed);
  });

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) {
      hovering = false;
      setRevealed(false);
    }
    syncAnimation();
  });

  replaceGlyphs(value.textContent);
  observer.observe(button);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) replaceGlyphs(value.textContent);
    syncAnimation();
  });
  document.addEventListener('visibilitychange', syncAnimation);
}
