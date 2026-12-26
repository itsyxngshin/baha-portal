export function BahaLogo({ size = 'desktop' }: { size?: 'desktop' | 'mobile' }) {
  const px = size === 'mobile' ? 32 : 42;
  return (
    <img src="/images/logo.png" alt="" width={px} height={px} className="shrink-0 object-contain" />
  );
}
