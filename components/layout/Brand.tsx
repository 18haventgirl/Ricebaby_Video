import Image from 'next/image';
import { siteConfig } from '@/lib/config/site-config';

export function Brand() {
  return (
    <span className="brand">
      <Image priority src="/icon.svg" width={44} height={44} alt="" />
      {siteConfig.name === 'RicebabyVideo' ? (
        <span className="brand-signature"><span className="sr-only">{siteConfig.name}</span></span>
      ) : (
        <span className="truncate">{siteConfig.name}</span>
      )}
    </span>
  );
}
