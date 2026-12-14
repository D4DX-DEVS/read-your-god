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
    <div className="flex flex-wrap items-start gap-7">
      <div className="flex flex-[1_1_360px] flex-col overflow-hidden rounded-[22px] bg-plum text-blush">
        <div className="h-[200px]">
          <Art id="e" />
        </div>
        <div className="flex flex-col gap-4 p-[26px]">
          <div className="text-xs font-bold tracking-[1.5px] text-rose">{heading}</div>
          <div dir={track.dir} className={`font-head text-[22px] leading-[1.6] font-bold ${track.font}`}>
            {track.title}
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
          <div dir="ltr" className="h-1.5 rounded-[3px] bg-white/20">
            <div className="h-1.5 rounded-[3px] bg-line" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
          <div dir="ltr" className="flex items-center justify-center gap-[18px]">
            <button
              type="button"
              aria-label="Previous"
              onClick={() => pick(Math.max(0, cur - 1))}
              className="flex size-12 items-center justify-center rounded-full border border-white/40"
            >
              <Icon name="arrow" size={20} className="-scale-x-100" />
            </button>
            <button
              type="button"
              aria-label={playing ? 'Pause' : 'Play'}
              onClick={() => setPlaying(!playing)}
              className="flex size-[68px] items-center justify-center rounded-full bg-line text-ink"
            >
              <Icon name={playing ? 'pause' : 'play'} size={28} fill="currentColor" />
            </button>
            <button
              type="button"
              aria-label="Next"
              onClick={() => pick(Math.min(tracks.length - 1, cur + 1))}
              className="flex size-12 items-center justify-center rounded-full border border-white/40"
            >
              <Icon name="arrow" size={20} />
            </button>
          </div>
          <div dir="ltr" className="flex flex-wrap justify-center gap-1.5">
            {SPEEDS.map((x) => (
              <button
                key={x}
                type="button"
                aria-pressed={speed === x}
                onClick={() => setSpeed(x)}
                className={`flex min-h-9 items-center rounded-[18px] px-3 text-[13px] font-bold ${speed === x ? 'bg-rose text-ink' : 'bg-white/14 text-blush'}`}
              >
                {x}x
              </button>
            ))}
          </div>
        </div>
      </div>

      <ol className="flex flex-[2_1_420px] flex-col gap-2.5">
        {tracks.map((t, i) => (
          <li key={t.slug}>
            <button
              type="button"
              aria-current={i === cur ? 'true' : undefined}
              onClick={() => pick(i)}
              className={`flex min-h-[62px] w-full items-center gap-3.5 rounded-[14px] border px-[18px] text-start text-base text-ink ${
                i === cur ? 'border-plum bg-[#F6E8E2]' : 'border-line bg-white'
              } ${t.font}`}
            >
              <span className="flex size-[38px] flex-none items-center justify-center rounded-full bg-plum text-white">
                <Icon name={i === cur && playing ? 'pause' : 'play'} />
              </span>
              <span dir={t.dir} className="flex-1 font-bold">
                {t.title}
              </span>
              <span dir="ltr" className="font-en text-[13px] text-muted">
                --:--
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
