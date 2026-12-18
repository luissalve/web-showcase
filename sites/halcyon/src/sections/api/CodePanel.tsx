import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { clockFace, fieldNow } from '../../components/clock.ts';
import { StatusBadge, formatRisk } from '../../components/Status.tsx';
import { fieldAt, statusOf } from '../../lib/field.ts';
import { hourlySeries } from '../../lib/forecast.ts';
import { LANGUAGE_LABELS, SAMPLE_SITE, SAMPLES, buildRequest, buildResponse } from '../../lib/samples.ts';
import type { ResponseValues } from '../../lib/samples.ts';
import { WATCHED_SITE } from '../../lib/sites.ts';
import { Highlight } from './Highlight.tsx';

type RequestLanguage = keyof typeof LANGUAGE_LABELS;
const TABS = Object.keys(LANGUAGE_LABELS) as RequestLanguage[];
const WAIT_MS = 520;
const COPIED_MS = 2200;
/** The invented calendar day the field clock runs on; only the time of day comes from the field. */
const FIELD_DAY = '2026-12-17';

interface Reply {
  id: number;
  latency: number;
  body: string;
  summary: string;
  status: ReturnType<typeof statusOf>;
}

function composeReply(id: number): Reply {
  const t = fieldNow();
  const { fx, fy } = WATCHED_SITE;
  const score = fieldAt(fx, fy, t);
  const hours = hourlySeries(fx, fy, t, 48);
  const values: ResponseValues = {
    site: SAMPLE_SITE,
    score,
    status: statusOf(score),
    next: hourlySeries(fx, fy, t, 7).slice(1),
    peak: Math.max(...hours),
    issued: `${FIELD_DAY}T${clockFace(t)}:00Z`,
  };
  // Simulated: the wait grows a little with the score, as a busier cell takes longer to grid.
  const latency = 78 + Math.round(fieldAt(0.5, 0.5, t) * 44);
  return {
    id,
    latency,
    body: buildResponse(values),
    status: statusOf(score),
    summary: `Reply in ${latency} milliseconds. North depot is ${statusOf(score)}, score ${formatRisk(score)}.`,
  };
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

export function CodePanel() {
  const [tab, setTab] = useState<RequestLanguage>('curl');
  const [phase, setPhase] = useState<'idle' | 'waiting' | 'done'>('idle');
  const [reply, setReply] = useState<Reply | null>(null);
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState('');
  const counter = useRef(0);
  const timers = useRef<number[]>([]);
  const copiedTimer = useRef(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(
    () => () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
      window.clearTimeout(copiedTimer.current);
    },
    [],
  );

  /** Sets the live message. The same message twice in a row gets an invisible mark, so it is read out again. */
  const announce = (message: string) => setNote((previous) => (previous === message ? `${message}\u200B` : message));

  const source = buildRequest(tab, SAMPLE_SITE);

  const send = () => {
    if (phase === 'waiting') return;
    setPhase('waiting');
    setNote('Sending a simulated request.');
    timers.current.push(
      window.setTimeout(() => {
        counter.current += 1;
        const next = composeReply(counter.current);
        setReply(next);
        setPhase('done');
        setNote(next.summary);
      }, WAIT_MS),
    );
  };

  const copy = async () => {
    const ok = await copyText(source);
    setCopied(ok);
    announce(ok ? `${LANGUAGE_LABELS[tab]} sample copied to the clipboard.` : 'Copy was blocked by the browser.');
    // One timer for the label: a second press starts the count again instead of inheriting what is left of the first.
    window.clearTimeout(copiedTimer.current);
    copiedTimer.current = window.setTimeout(() => setCopied(false), COPIED_MS);
  };

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    const nextIndex = (index + step + TABS.length) % TABS.length;
    setTab(TABS[nextIndex]);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-lifted">
      <div className="flex items-center justify-between gap-2 border-b border-line pr-2">
        <div role="tablist" aria-label="Request language" className="flex">
          {TABS.map((id, index) => (
            <button
              key={id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              role="tab"
              type="button"
              id={`tab-${id}`}
              aria-selected={tab === id}
              aria-controls="code-panel"
              tabIndex={tab === id ? 0 : -1}
              onClick={() => setTab(id)}
              onKeyDown={(event) => onTabKey(event, index)}
              className={`relative min-h-11 px-4 text-[13.5px] transition-colors ${tab === id ? 'text-ink' : 'text-muted hover:text-ink'}`}
            >
              {LANGUAGE_LABELS[id]}
              <span
                className="absolute inset-x-3 bottom-0 h-0.5 origin-left bg-accent transition-transform duration-300 ease-out"
                style={{ transform: tab === id ? 'scaleX(1)' : 'scaleX(0)' }}
              />
            </button>
          ))}
        </div>
        <button
          type="button"
          className={`mono flex min-h-11 min-w-[92px] items-center justify-center gap-2 px-3 transition-colors ${copied ? 'text-accent' : 'text-muted hover:text-ink'}`}
          onClick={copy}
        >
          {copied ? (
            <>
              <span aria-hidden="true">✓</span> Copied
            </>
          ) : (
            'Copy'
          )}
        </button>
      </div>

      <div id="code-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} tabIndex={0} className="overflow-x-auto px-5 py-5">
        <pre className="m-0 font-mono text-[12.5px] leading-[1.75]">
          <code>
            <Highlight source={source} language={tab} />
          </code>
        </pre>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line px-5 py-4">
        <button type="button" className="btn btn-amber !min-h-11" onClick={send} aria-busy={phase === 'waiting'}>
          {phase === 'waiting' ? 'Sending…' : 'Send request'}
        </button>
        <p className="mono text-muted" aria-hidden="true">
          {phase === 'done' && reply ? (
            <>
              200 OK · <span className="text-ink tabular-nums">{reply.latency} ms</span>
            </>
          ) : (
            'Simulated · nothing leaves your browser'
          )}
        </p>
      </div>

      <div className="min-h-[210px] flex-1 border-t border-line bg-night/60 px-5 py-5" role="group" aria-label="Response">
        {phase === 'done' && reply ? (
          <>
            <div className="mb-3 flex items-center justify-between">
              <span className="mono text-muted">Response · application/json</span>
              <StatusBadge status={reply.status} />
            </div>
            <pre key={reply.id} className="m-0 overflow-x-auto font-mono text-[12.5px] leading-[1.75]">
              <code>
                <Highlight source={reply.body} language="json" decrypt />
              </code>
            </pre>
          </>
        ) : (
          <>
            <div className="mb-3 flex items-center justify-between">
              <span className="mono text-muted">{phase === 'waiting' ? 'Gridding the site against the latest field…' : 'Example shape of the reply'}</span>
            </div>
            <pre className="m-0 overflow-x-auto font-mono text-[12.5px] leading-[1.75] opacity-55" aria-hidden="true">
              <code>
                <Highlight source={SAMPLES.json} language="json" />
              </code>
            </pre>
            <p className="mt-4 max-w-[380px] text-[13.5px] leading-relaxed text-muted">
              Send the request and the values are filled in from the field as it is right now.
            </p>
          </>
        )}
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {note}
      </p>
    </div>
  );
}
