'use client';

import { useEffect, useRef, useState } from 'react';
import { Art, Icon } from './icons';

export type Track = { slug: string; title: string; dir: 'ltr' | 'rtl'; font: string; src?: string };

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

/** Player card plus track list. Tracks without a `src` (no recording yet) only change the selection. */
export function AudioPlayer({ tracks, heading }: { tracks: Track[]; heading: string }) {
  const [cur, setCur] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [progress, setProgress] = useState(0);
  const audio = useRef<HTMLAudioElement>(null);
  const track = tracks[cur];

  useEffect(() => {
    const a = audio.current;
    if (!a || !track.src) return;
    a.playbackRate = speed;
    if (playing) a.play().catch(() => setPlaying(false));
    else a.pause();
  }, [playing, speed, track.src]);

  const pick = (i: number) => {
    setCur(i);
    setProgress(0);
    setPlaying(true);
  };

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-16">
      <div className="flex flex-col gap-7 rounded-[28px] bg-night p-8 text-paper sm:p-10 lg:sticky lg:top-24">
        <div className="aspect-[16/9] overflow-hidden rounded-2xl">
          <Art id="e" />
        </div>
        <div className="flex flex-col gap-2">
          <p className="m-0 flex items-center gap-2 text-sm text-rose">
            <Icon name="headphones" size={16} />
            {heading}
          </p>
          <p dir={track.dir} className={`display m-0 text-[26px] leading-snug ${track.font}`}>
            {track.title}
          </p>
        </div>
        {track.src && (
          <audio
            ref={audio}
            src={track.src}
            preload="metadata"
            onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime / (e.currentTarget.duration || 1))}
            onEnded={() => (cur < tracks.length - 1 ? pick(cur + 1) : setPlaying(false))}
          />
        )}
        <div dir="ltr" className="h-1 rounded-full bg-paper/15">
          <div className="h-1 rounded-full bg-rose" style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
        <div dir="ltr" className="flex items-center justify-center gap-5">
          <button
            type="button"
            aria-label="Previous"
            onClick={() => pick(Math.max(0, cur - 1))}
            className="flex size-12 items-center justify-center rounded-full text-paper/80 hover:bg-paper/10 hover:text-paper"
          >
            <Icon name="arrow" size={20} className="-scale-x-100" />
          </button>
          <button
            type="button"
            aria-label={playing ? 'Pause' : 'Play'}
            onClick={() => setPlaying(!playing)}
            className="flex size-16 items-center justify-center rounded-full bg-rose text-night transition-transform active:scale-95"
          >
            <Icon name={playing ? 'pause' : 'play'} size={26} fill="currentColor" />
          </button>
          <button
            type="button"
            aria-label="Next"
            onClick={() => pick(Math.min(tracks.length - 1, cur + 1))}
            className="flex size-12 items-center justify-center rounded-full text-paper/80 hover:bg-paper/10 hover:text-paper"
          >
            <Icon name="arrow" size={20} />
          </button>
        </div>
        <div dir="ltr" role="group" aria-label="Speed" className="flex flex-wrap justify-center gap-1">
          {SPEEDS.map((x) => (
            <button
              key={x}
              type="button"
              aria-pressed={speed === x}
              onClick={() => setSpeed(x)}
              className={`min-h-9 rounded-lg px-2.5 font-en text-[13px] font-semibold tabular-nums ${speed === x ? 'bg-paper text-night' : 'text-paper/70 hover:text-paper'}`}
            >
              {x}x
            </button>
          ))}
        </div>
      </div>

      <ol className="m-0 list-none border-t border-line p-0">
        {tracks.map((t, i) => {
          const on = i === cur;
          return (
            <li key={t.slug}>
              <button
                type="button"
                aria-current={on ? 'true' : undefined}
                onClick={() => pick(i)}
                className={`group flex min-h-16 w-full items-center gap-4 border-b border-line py-3 text-start ${t.font}`}
              >
                <span
                  className={`flex size-10 shrink-0 items-center justify-center rounded-full transition-colors ${
                    on ? 'bg-plum text-paper' : 'bg-mist text-ink group-hover:bg-plum group-hover:text-paper'
                  }`}
                >
                  <Icon name={on && playing ? 'pause' : 'play'} size={16} fill="currentColor" />
                </span>
                <span dir={t.dir} className={`flex-1 text-[17px] leading-snug ${on ? 'font-semibold text-plum' : 'font-medium text-ink'}`}>
                  {t.title}
                </span>
                <span dir="ltr" className="font-en text-sm text-muted tabular-nums">
                  --:--
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
