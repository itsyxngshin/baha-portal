import { useId } from 'react';

export function BahaLogo({ size = 'desktop' }: { size?: 'desktop' | 'mobile' }) {
  const gradId = useId();
  const dims = size === 'mobile' ? { w: 28, h: 33 } : { w: 36, h: 42 };

  return (
    <svg
      width={dims.w}
      height={dims.h}
      viewBox="0 0 72 84"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id={gradId} x1="36" y1="0" x2="36" y2="84" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#40429C" />
          <stop offset="55%" stopColor="#1B4FA0" />
          <stop offset="100%" stopColor="#01B7D4" />
        </linearGradient>
      </defs>
      <path d="M8 6C8 2.68629 10.6863 0 14 0H42C56.3594 0 68 11.6406 68 26C68 33.7654 64.5955 40.7351 59.1932 45.4992C65.7299 49.9465 70 57.4501 70 66C70 75.9411 61.9411 84 52 84H14C10.6863 84 8 81.3137 8 78V6Z" fill={`url(#${gradId})`} />
      <path d="M22 14C22 11.7909 23.7909 10 26 10H40C48.8366 10 56 17.1634 56 26C56 32.5 52 38 45 41C52 44 57 50.5 57 58H22V14Z" fill="#FFFFFF" fillOpacity="0.92" />
      <path d="M39 41C32 44 27 50.5 27 58H51C51 50.5 46 44 39 41Z" fill="#1EA9E3" />
      <path d="M8 58C18 53 28 63 39 58C50 53 60 62 70 57V78C70 81.3137 67.3137 84 64 84H14C10.6863 84 8 81.3137 8 78V58Z" fill="#3ABBF6" />
      <path d="M8 65C19 60 30 70 41 65C52 60 61 68 70 64" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M8 73C19 68 30 78 41 73C52 68 61 76 70 72" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="8" y1="14" x2="15" y2="14" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      <line x1="8" y1="22" x2="13" y2="22" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      <line x1="8" y1="30" x2="15" y2="30" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      <line x1="8" y1="38" x2="13" y2="38" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      <line x1="8" y1="46" x2="15" y2="46" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}