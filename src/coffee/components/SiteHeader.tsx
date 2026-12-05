import { memo, useEffect, useRef } from 'react';
import { setupBrew } from '../../shared/brew.ts';

/** The site's header, as on the homepage: the mark (home), where you are, and the milk/espresso switch. */
export const SiteHeader = memo(function SiteHeader() {
  const brew = useRef<HTMLButtonElement>(null);
  useEffect(() => setupBrew(brew.current!), []);
  return (
    <header className="site">
      <nav className="site__trail" aria-label="Site">
        <a className="mark" href={import.meta.env.BASE_URL}>
          Rohit Mehta<span className="mark__dot">.</span>
        </a>
        <span className="site__here" aria-current="page">
          One Sip
        </span>
      </nav>
      <button ref={brew} className="brew" type="button" aria-label="milk espresso: switch to espresso (dark theme)">
        <span className="brew__opt brew__opt--milk">milk</span>{' '}
        <span className="brew__opt brew__opt--espresso">espresso</span>
      </button>
    </header>
  );
});
