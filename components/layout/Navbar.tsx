'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Heart, History, House, LogOut, Settings, TvMinimalPlay } from 'lucide-react';
import { ThemeSwitcher } from '@/components/ThemeSwitcher';
import { FavoritesSidebar } from '@/components/favorites/FavoritesSidebar';
import { WatchHistorySidebar } from '@/components/history/WatchHistorySidebar';
import { getSession, clearSession, hasPermission } from '@/lib/store/auth-store';
import { Brand } from './Brand';

interface NavbarProps {
  onReset?: () => void;
  isPremiumMode?: boolean;
  page?: 'home' | 'player' | 'live';
}

export function Navbar({ onReset, isPremiumMode = false, page = 'home' }: NavbarProps) {
  const [panel, setPanel] = useState<'favorites' | 'history' | null>(null);
  const router = useRouter();
  const session = getSession();
  const home = isPremiumMode ? '/premium' : '/';
  function goHome() {
    onReset?.();
    window.scrollTo({ top: 0 });
  }

  return (
    <>
      <header className="site-header site-width" data-page={page}>
        <div className="site-identity">
          {page === 'player' && (
            <button className="glass-orb" onClick={() => router.back()} aria-label="返回" data-focusable>
              <ArrowLeft size={21} />
            </button>
          )}
          <Link href={home} onClick={goHome} title="返回首页" data-focusable><Brand /></Link>
        </div>

        <nav className="site-dock" aria-label="主导航">
          <Link href={home} onClick={goHome} aria-current={page === 'home' ? 'page' : undefined} data-focusable>
            <House /><span>首页</span>
          </Link>
          {hasPermission('iptv_access') && (
            <Link href="/iptv" aria-current={page === 'live' ? 'page' : undefined} data-focusable>
              <TvMinimalPlay /><span>直播</span>
            </Link>
          )}
          <button aria-haspopup="dialog" onClick={() => setPanel('favorites')} data-focusable>
            <Heart /><span>收藏</span>
          </button>
          <button aria-haspopup="dialog" onClick={() => setPanel('history')} data-focusable>
            <History /><span>历史</span>
          </button>
        </nav>

        <div className="site-tools">
          {session && (
            <button className="glass-orb user-exit" onClick={() => { clearSession(); window.location.assign('/'); }}
              aria-label={session.name + '，退出登录'} title={session.name + ' · 退出登录'} data-focusable>
              <span className="truncate">{session.name}</span><LogOut size={18} />
            </button>
          )}
          <ThemeSwitcher />
          <Link href={isPremiumMode ? '/premium/settings' : '/settings'} className="glass-orb" aria-label="设置" title="设置" data-focusable>
            <Settings size={20} />
          </Link>
        </div>
      </header>
      {panel === 'favorites' && <FavoritesSidebar isPremium={isPremiumMode} onClose={() => setPanel(null)} />}
      {panel === 'history' && <WatchHistorySidebar isPremium={isPremiumMode} onClose={() => setPanel(null)} />}
    </>
  );
}
