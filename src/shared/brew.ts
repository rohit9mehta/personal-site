// Milk (the light theme) or espresso (the dark one), on every page that has
// the switch. Follows the system setting until the switch is used; the choice
// is remembered in this browser only, so it carries from page to page. The new
// one pours in from the switch, where view transitions exist.

export type Brew = 'milk' | 'espresso';

const PAPER: Record<Brew, string> = { milk: '#f6f5f1', espresso: '#0e0d0c' };
const dark = matchMedia('(prefers-color-scheme: dark)');

/** The theme in effect: the switch's choice, else the system setting. */
export function currentBrew(): Brew {
  const chosen = document.documentElement.dataset.brew;
  if (chosen === 'milk' || chosen === 'espresso') return chosen;
  return dark.matches ? 'espresso' : 'milk';
}

function label(button: HTMLButtonElement) {
  const brew = currentBrew();
  button.dataset.brew = brew;
  button.setAttribute(
    'aria-label',
    // Starts with the words on the switch, so voice control users can say what they see.
    brew === 'milk' ? 'milk espresso: switch to espresso (dark theme)' : 'milk espresso: switch to milk (light theme)',
  );
}

function apply(brew: Brew) {
  document.documentElement.dataset.brew = brew;
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
    meta.content = PAPER[brew];
  }
  try {
    localStorage.setItem('brew', brew);
  } catch {
    // Private windows can refuse storage; the switch still works for this visit.
  }
}

/** Wires up the switch; returns a function that unwires it. */
export function setupBrew(button: HTMLButtonElement): () => void {
  const relabel = () => label(button);
  relabel();
  dark.addEventListener('change', relabel);
  if (document.documentElement.dataset.brew) apply(currentBrew());

  const onClick = () => {
    const next: Brew = currentBrew() === 'milk' ? 'espresso' : 'milk';
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still || !document.startViewTransition) {
      apply(next);
      label(button);
      return;
    }
    const box = button.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const transition = document.startViewTransition(() => {
      apply(next);
      label(button);
    });
    void transition.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 750, easing: 'cubic-bezier(0.6, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
      );
    });
  };
  button.addEventListener('click', onClick);
  return () => {
    button.removeEventListener('click', onClick);
    dark.removeEventListener('change', relabel);
  };
}
