import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { DRINKS } from '../lib/drinks.ts';
import { checkEmail } from '../lib/email.ts';

const LINKS = [
  { label: 'The tray', href: '#top' },
  { label: 'The five', href: '#menu' },
  { label: 'Green to cup', href: '#roast' },
  { label: 'Beans by post', href: '#beans' },
  { label: 'Find the bar', href: '#find' },
  { label: 'Regulars say', href: '#regulars' },
] as const;

/** Letter colours walk through the five drink colours, so the wordmark ends the page the way the tray starts it. */
const MARK = Array.from('CREMA LAB').reduce<readonly { readonly letter: string; readonly colour: string | null }[]>(
  (letters, letter) => {
    const painted = letters.filter((item) => item.colour !== null).length;
    return [...letters, { letter, colour: letter === ' ' ? null : DRINKS[painted % DRINKS.length].bg }];
  },
  [],
);

function Wordmark() {
  return (
    <svg className="foot-wordmark" viewBox="0 0 1000 126" aria-hidden="true" preserveAspectRatio="xMidYMax meet">
      <text x="0" y="146" fontSize="150" textLength="1000" lengthAdjust="spacing">
        {MARK.map((item, i) => (
          // The letters never reorder, so the index is a stable key.
          <tspan key={i} fill={item.colour ?? undefined}>
            {item.letter}
          </tspan>
        ))}
      </text>
    </svg>
  );
}

export function Footer() {
  const [value, setValue] = useState('');
  const [message, setMessage] = useState('');
  const [valid, setValid] = useState(true);
  const fieldId = useId();
  const noteId = useId();

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = checkEmail(value);
    setValid(result.ok);
    setMessage(result.ok ? `Demo only, nothing is sent. ${result.address} was not saved anywhere.` : result.message);
    if (result.ok) setValue('');
  };

  return (
    <footer className="foot" id="footer">
      <div className="foot-top">
        <p className="foot-lede">
          Roasted on Tuesday.
          <br />
          Gone by the weekend.
        </p>

        <nav className="foot-links" aria-label="Footer">
          <ul>
            {LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <form className="foot-form" onSubmit={onSubmit} noValidate>
          <label htmlFor={fieldId}>The Tuesday note: what came off the roaster, once a week.</label>
          <div className="foot-field">
            <input
              id={fieldId}
              type="email"
              name="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={value}
              aria-invalid={!valid}
              aria-describedby={noteId}
              onChange={(event) => setValue(event.target.value)}
            />
            <button type="submit">Subscribe</button>
          </div>
          <p id={noteId} className="foot-note" data-error={!valid} role="status">
            {message || 'Demo only, nothing is sent.'}
          </p>
          <p className="foot-last">
            Last Tuesday: Sidama natural, 11 kg roasted, 9 minutes 40, tastes of plum jam. Gone by Saturday.
          </p>
        </form>
      </div>

      <div className="foot-legal">
        <p>Concept site. No real café, no real orders.</p>
        <p className="foot-credit">
          Template by{' '}
          <a href="https://motionsites.co" target="_blank" rel="noopener">
            motionsites.co
          </a>
        </p>
      </div>

      <div className="foot-mark">
        <Wordmark />
      </div>

    </footer>
  );
}
