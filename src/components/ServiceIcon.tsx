/** Preproste črtne ikone storitev (24 × 24). */
const PATHS: Record<string, string> = {
  videonadzor: 'M3 8.5 14.5 5l1.6 5.4L4.6 14Zm13.1 1.9 4.4-1.4.9 3-4.4 1.4M8 13.2l-1 4.3H3.5',
  'alarmni-sistemi': 'M7 17v-5a5 5 0 0 1 10 0v5M5 17h14v2.5H5ZM12 4V2.5M4.5 7.5 3.4 6.4M19.5 7.5l1.1-1.1M10.5 13.5a1.5 1.5 0 0 1 1.5-1.5',
  svetovanje: 'M4 5h16v10.5h-8l-4.5 4v-4H4ZM8 9h8M8 12h5',
  montaza: 'm14.5 6.5 3-3 3 3-3 3M17.5 3.5l-11 11M6.5 14.5l3 3M5 16l-1.8 4.8L8 19M14 14l5.5 5.5',
  vzdrzevanje: 'M12 3 19.5 6v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6ZM8.8 12l2.2 2.2 4.4-4.4',
};

export default function ServiceIcon({ slug, className }: { slug: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={PATHS[slug] ?? PATHS.videonadzor} />
    </svg>
  );
}
