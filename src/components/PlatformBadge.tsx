import { Platform } from '../types/omnichat';

interface PlatformBadgeProps {
  platform: Platform;
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

const PLATFORM_CONFIG: Record<
  Platform,
  { label: string; bg: string; text: string; border: string }
> = {
  facebook: {
    label: 'Facebook',
    bg: 'bg-[#EFF6FF]',
    text: 'text-[#1D4ED8]',
    border: 'border-[#BFDBFE]',
  },
  instagram: {
    label: 'Instagram',
    bg: 'bg-[#FAF5FF]',
    text: 'text-[#7E22CE]',
    border: 'border-[#E9D5FF]',
  },
  tiktok: {
    label: 'TikTok',
    bg: 'bg-[#F1F5F9]',
    text: 'text-[#0F172A]',
    border: 'border-[#CBD5E1]',
  },
};

export function PlatformIcon({
  platform,
  className = 'w-4 h-4',
}: {
  platform: Platform;
  className?: string;
}) {
  if (platform === 'facebook') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className={`${className} text-[#1877F2]`}
        aria-hidden="true"
      >
        <path d="M12 2C6.477 2 2 6.145 2 11.259c0 2.915 1.454 5.515 3.727 7.213V22l3.405-1.868c.91.252 1.874.387 2.868.387 5.523 0 10-4.145 10-9.26C22 6.145 17.523 2 12 2zm1.06 12.466l-2.548-2.717-4.97 2.717 5.467-5.803 2.61 2.717 4.908-2.717-5.467 5.803z" />
      </svg>
    );
  }

  if (platform === 'instagram') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`${className} text-[#9333EA]`}
        aria-hidden="true"
      >
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={`${className} text-[#0F172A]`}
      aria-hidden="true"
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.16 8.16 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.3z" />
    </svg>
  );
}

export function PlatformBadge({
  platform,
  showLabel = true,
  size = 'sm',
}: PlatformBadgeProps) {
  const cfg = PLATFORM_CONFIG[platform];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border font-medium ${cfg.bg} ${cfg.text} ${cfg.border} ${
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <PlatformIcon platform={platform} className="w-3.5 h-3.5 shrink-0" />
      {showLabel && <span>{cfg.label}</span>}
    </span>
  );
}
