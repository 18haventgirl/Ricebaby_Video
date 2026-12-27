'use client';

/**
 * IPTV Page - Live TV channel viewer with M3U source management
 */

import { useState, useEffect, useRef } from 'react';
import { useIPTVStore } from '@/lib/store/iptv-store';
import { IPTVSourceManager } from '@/components/iptv/IPTVSourceManager';
import { IPTVChannelGrid } from '@/components/iptv/IPTVChannelGrid';
import { IPTVPlayer } from '@/components/iptv/IPTVPlayer';
import { Icons } from '@/components/ui/Icon';
import { hasPermission, getSession } from '@/lib/store/auth-store';
import Link from 'next/link';
import { EditorDialog } from '@/components/ui/EditorDialog';
import { Navbar } from '@/components/layout/Navbar';
import type { M3UChannel } from '@/lib/utils/m3u-parser';

export default function IPTVPage() {
  const { sources, cachedChannels, cachedGroups, cachedChannelsBySource, refreshSources, isLoading } = useIPTVStore();
  const [activeChannel, setActiveChannel] = useState<M3UChannel | null>(null);
  const [showManager, setShowManager] = useState(false);

  const canManageSources = hasPermission('source_management');
  const canAccessIPTV = hasPermission('iptv_access');

  const refreshed = useRef(false);
  // A failed or empty playlist should not trigger a request loop.
  useEffect(() => {
    if (!refreshed.current && canAccessIPTV && sources.length > 0 && cachedChannels.length === 0 && !isLoading) {
      refreshed.current = true;
      refreshSources();
    }
  }, [canAccessIPTV, sources.length, cachedChannels.length, isLoading, refreshSources]);

  // If auth is configured and user doesn't have iptv_access, show access denied
  if (!canAccessIPTV && getSession()) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-color)] bg-[image:var(--bg-image)]">
        <div className="text-center p-8">
          <Icons.TV size={48} className="mx-auto mb-4 text-[var(--text-color-secondary)] opacity-40" />
          <p className="text-[var(--text-color)] font-medium mb-2">无权访问 IPTV</p>
          <p className="text-sm text-[var(--text-color-secondary)] mb-4">请联系管理员开通权限</p>
          <Link href="/" className="text-sm text-[var(--accent-color)] hover:underline">返回首页</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar page="live" />
      <main className="site-width live-content">
        <div className="section-heading">
          <h1>直播{cachedChannels.length > 0 && <small>{cachedChannels.length} 个频道</small>}</h1>
          {canManageSources && sources.length > 0 && (
            <button className="glass-pill" aria-haspopup="dialog" aria-expanded={showManager} onClick={() => setShowManager(true)}>
              <Icons.Settings size={16} />管理源
            </button>
          )}
        </div>

        {showManager && (
          <EditorDialog className="source-editor" title="直播源管理" onClose={() => setShowManager(false)}>
            <IPTVSourceManager />
          </EditorDialog>
        )}

        {/* Loading State */}
        {isLoading && !cachedChannels.length && (
          <div className="text-center py-16">
            <div className="w-10 h-10 border-2 border-[var(--accent-color)]/30 border-t-[var(--accent-color)] rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm text-[var(--text-color-secondary)]">正在加载频道列表...</p>
          </div>
        )}

        {/* Channel Grid */}
        {!isLoading && !cachedChannels.length && (
          <section className="live-panel empty-search">
            <Icons.TV size={42} />
            <h2>{sources.length ? "暂无可用频道" : "还没有直播频道"}</h2>
            <p>{!canManageSources ? "请联系管理员检查直播源。" : sources.length
              ? "检查直播源地址，或刷新频道列表。"
              : "添加 M3U 或 JSON 播放列表，在这里浏览直播频道。"}</p>
            {canManageSources && !sources.length && (
              <button className="glass-pill lens" aria-haspopup="dialog" onClick={() => setShowManager(true)}>
                <Icons.Plus size={16} />添加直播源
              </button>
            )}
          </section>
        )}
        {cachedChannels.length > 0 && (
          <div className="live-panel">
            <IPTVChannelGrid
              channels={cachedChannels}
              groups={cachedGroups}
              onSelect={setActiveChannel}
              activeChannel={activeChannel}
              channelsBySource={cachedChannelsBySource}
              sources={sources}
            />
          </div>
        )}
      </main>

      {/* Player Overlay */}
      {activeChannel && (
        <IPTVPlayer
          channel={activeChannel}
          onClose={() => setActiveChannel(null)}
          channels={cachedChannels}
          onChannelChange={setActiveChannel}
          channelsBySource={cachedChannelsBySource}
          sources={sources}
        />
      )}
    </div>
  );
}
