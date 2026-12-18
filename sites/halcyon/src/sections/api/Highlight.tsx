import { tokenize } from '../../lib/tokens.ts';
import type { Language } from '../../lib/tokens.ts';
import DecryptedText from '../../reactbits/DecryptedText.tsx';

interface HighlightProps {
  source: string;
  language: Language;
  /** When set, string and number values are revealed with a decrypt effect. */
  decrypt?: boolean;
}

export function Highlight({ source, language, decrypt = false }: HighlightProps) {
  const tokens = tokenize(source, language);
  return (
    <>
      {tokens.map((token, index) => {
        const className = `tk-${token.kind}`;
        if (decrypt && (token.kind === 'string' || token.kind === 'number')) {
          return (
            <DecryptedText
              key={index}
              text={token.text}
              animateOn="view"
              speed={34}
              maxIterations={9}
              sequential
              revealDirection="start"
              characters="0123456789abcdef"
              className={className}
              encryptedClassName="tk-punct"
              parentClassName="!inline whitespace-pre"
            />
          );
        }
        return (
          <span key={index} className={className}>
            {token.text}
          </span>
        );
      })}
    </>
  );
}
