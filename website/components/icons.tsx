export type IconName =
  | 'home' | 'home-on' | 'contents' | 'contents-on' | 'search' | 'search-on' | 'bookmark' | 'bookmark-on' | 'saved' | 'menu'
  | 'book' | 'quran' | 'chapters' | 'qa' | 'history' | 'shelf' | 'help' | 'headphones' | 'download' | 'share'
  | 'chat' | 'globe' | 'heart' | 'shield' | 'mail' | 'play' | 'pause' | 'print' | 'truck' | 'text' | 'arrow'
  | 'check' | 'offline' | 'star' | 'users' | 'info' | 'file' | 'copy' | 'up' | 'down' | 'phone' | 'bolt' | 'pen'
  | 'pin' | 'link' | 'flag' | 'chevron' | 'more' | 'tune' | 'settings' | 'marker' | 'note' | 'note-on' | 'trash' | 'close' | 'grid';

/** Icon from /public/art/sprite.svg: Lucide (ISC), some with a soft fill added. Drawn a little smaller than `size`, except the smallest ones. */
export function Icon({ name, size = 20, className }: { name: IconName; size?: number; className?: string }) {
  const px = size > 16 ? Math.round(size * 0.88) : size;
  return (
    <svg width={px} height={px} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <use href={`/art/sprite.svg#i-${name}`} />
    </svg>
  );
}

/** Two-colour picture of a topic, from the same file. */
export type TopicName = 'mosque' | 'hands' | 'rehal' | 'pillars' | 'swords' | 'woman' | 'people' | 'burst' | 'faiths' | 'rings' | 'scales' | 'bowl';
export function TopicIcon({ name, className }: { name: TopicName; className: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true" className={`shrink-0 text-wine ${className}`}>
      <use href={`/art/sprite.svg#t-${name}`} />
    </svg>
  );
}

/** Decorative illustration from the sprite, cropped to fill its box. */
export function Art({ id, className }: { id: 'a' | 'b' | 'c' | 'd' | 'e' | 'f'; className?: string }) {
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" aria-hidden="true" className={className}>
      <use href={`/art/sprite.svg#art-${id}`} width="400" height="240" />
    </svg>
  );
}
