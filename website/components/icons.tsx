import type { ArtId } from '@/lib/content';

export type IconName =
  | 'home' | 'book' | 'list' | 'help' | 'quran' | 'headphones' | 'download' | 'share' | 'chat' | 'globe'
  | 'search' | 'bookmark' | 'heart' | 'shield' | 'mail' | 'play' | 'pause' | 'print' | 'text' | 'arrow'
  | 'check' | 'offline' | 'star' | 'users' | 'info' | 'file' | 'up' | 'down' | 'phone' | 'sparkle'
  | 'pen' | 'pin' | 'link' | 'flag';

type IconProps = { name: IconName; size?: number; className?: string; fill?: string; stroke?: string };

/** Line icon from /public/sprite.svg. */
export function Icon({ name, size = 18, className, fill = 'none', stroke = 'currentColor' }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill}
      stroke={stroke}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <use href={`/sprite.svg#i-${name}`} />
    </svg>
  );
}

/** Decorative illustration from the sprite, cropped to fill its box. */
export function Art({ id, className }: { id: ArtId; className?: string }) {
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" aria-hidden="true" className={className}>
      <use href={`/sprite.svg#art-${id}`} width="400" height="240" />
    </svg>
  );
}
