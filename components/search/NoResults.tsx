import Link from 'next/link';
import { SearchX, Unplug } from 'lucide-react';
import { isAdmin } from '@/lib/store/auth-store';
import type { SearchIssue } from '@/lib/hooks/useSearchState';

interface NoResultsProps {
  onReset?: () => void;
  noSources?: boolean;
  issue?: SearchIssue;
  isPremium?: boolean;
}

export function NoResults({ onReset, noSources, issue, isPremium }: NoResultsProps) {
  const Icon = noSources ? Unplug : SearchX;
  const canConfigure = !isPremium || isAdmin();
  let title = '未找到相关内容';
  let hint = '试试其他关键词，或检查视频源是否可用。';
  if (noSources) {
    title = '还没有启用视频源';
    hint = canConfigure ? '在设置中添加或启用视频源，就可以按片名搜索。' : '请联系管理员启用高级视频源。';
  } else if (issue) {
    title = issue === 'cancelled' ? '搜索已取消' : '搜索连接中断';
    hint = '已保留关键词，点击搜索可以重试。';
  }
  return (
    <section className="empty-search" role="status">
      <Icon size={38} strokeWidth={1.6} />
      <h2>{title}</h2>
      <p>{hint}</p>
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
