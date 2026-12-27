import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Brand } from '@/components/layout/Brand';
import { ThemeSwitcher } from '@/components/ThemeSwitcher';
import { hasPermission } from '@/lib/store/auth-store';

export function SettingsHeader({ premium = false }: { premium?: boolean }) {
  const router = useRouter();
  const home = premium ? '/premium' : '/';
  return (
    <header className="settings-header">
      <div className="flex items-center justify-between">
        <Link href={home} title="返回首页"><Brand /></Link>
        <ThemeSwitcher />
      </div>
      <div className="section-heading">
        <button className="glass-orb" aria-label="返回上一页" title="返回上一页"
          onClick={() => premium || window.history.length <= 1 ? router.push(home) : router.back()}>
          <ArrowLeft size={20} />
        </button>
        <h1>{premium ? '高级模式设置' : '设置'}</h1>
      </div>
      {!premium && (
        <nav className="settings-index scrollbar-hide" aria-label="设置分区">
          {hasPermission('player_settings') && <a className="glass-pill" href="#player">播放器</a>}
          <a className="glass-pill" href="#display">显示</a>
          <a className="glass-pill" href="#sources">视频源</a>
          <a className="glass-pill" href="#danmaku">弹幕</a>
          {hasPermission('data_management') && <a className="glass-pill" href="#data">数据</a>}
        </nav>
      )}
    </header>
  );
}
