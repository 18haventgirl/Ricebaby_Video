'use client';

import { useState } from 'react';
import { useFavorites } from '@/lib/store/favorites-store';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { FavoritesHeader } from './FavoritesHeader';
import { FavoritesList } from './FavoritesList';
import { FavoritesFooter } from './FavoritesFooter';
import { LibraryDrawer } from '@/components/layout/LibraryDrawer';

export function FavoritesSidebar({ isPremium = false, onClose }: { isPremium?: boolean; onClose: () => void }) {
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    videoId?: string;
    source?: string;
    isClearAll?: boolean;
  }>({ isOpen: false });
  const { favorites, removeFavorite, clearFavorites } = useFavorites(isPremium);

  const handleDeleteItem = (videoId: string | number, source: string) => {
    setDeleteConfirm({ isOpen: true, videoId: String(videoId), source });
  };

  const handleClearAll = () => {
    setDeleteConfirm({ isOpen: true, isClearAll: true });
  };

  const confirmDelete = () => {
    if (deleteConfirm.isClearAll) {
      clearFavorites();
    } else if (deleteConfirm.videoId && deleteConfirm.source) {
      removeFavorite(deleteConfirm.videoId, deleteConfirm.source);
    }
    setDeleteConfirm({ isOpen: false });
  };

  const cancelDelete = () => {
    setDeleteConfirm({ isOpen: false });
  };

  return (
    <LibraryDrawer titleId="favorites-sidebar-title" onClose={onClose}>
      <FavoritesHeader onClose={onClose} />

      <FavoritesList
        favorites={favorites}
        onRemove={handleDeleteItem}
        isPremium={isPremium}
      />

      <FavoritesFooter
        hasFavorites={favorites.length > 0}
        onClearAll={handleClearAll}
      />

      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        title={deleteConfirm.isClearAll ? '清空收藏夹' : '取消收藏'}
        message={
          deleteConfirm.isClearAll
            ? '确定要清空所有收藏吗？此操作无法撤销。'
            : '确定要取消收藏这个视频吗？'
        }
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
        confirmText="确定"
        cancelText="取消"
        variant="danger"
      />
    </LibraryDrawer>
  );
}
