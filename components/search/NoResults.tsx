import Link from 'next/link';
import { SearchX, Unplug } from 'lucide-react';
import { isAdmin } from '@/lib/store/auth-store';

interface NoResultsProps {
  onReset?: () => void;
  noSources?: boolean;
  isPremium?: boolean;
}

export function NoResults({ onReset, noSources, isPremium }: NoResultsProps) {
  const Icon = noSources ? Unplug : SearchX;
  const canConfigure = !isPremium || isAdmin();
  const hint = canConfigure ? '在设置中添加或启用视频源，就可以按片名搜索。' : '请联系管理员启用高级视频源。';
  return (
    <section className="empty-search" role="status">
      <Icon size={38} strokeWidth={1.6} />
      <h2>{noSources ? '还没有启用视频源' : '未找到相关内容'}</h2>
      <p>{noSources ? hint : '试试其他关键词，或检查视频源是否可用。'}</p>
      <div className="flex gap-3 justify-center">
        {onReset && (
          <button className={noSources && canConfigure ? 'glass-pill' : 'glass-pill lens'} onClick={onReset}>
            返回首页
          </button>
        )}
        {canConfigure && (
          <Link href={isPremium ? '/premium/settings#sources' : '/settings#sources'}
            className={noSources ? 'glass-pill lens' : 'glass-pill'}>设置视频源</Link>
        )}
      </div>
    </section>
  );
}
