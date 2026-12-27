'use client';

import { AddSourceModal } from '@/components/settings/AddSourceModal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { PremiumSourceSettings } from '@/components/settings/PremiumSourceSettings';
import { DisplaySettings } from '@/components/settings/DisplaySettings';
import { PlayerSettings } from '@/components/settings/PlayerSettings';
import { AdminGate } from '@/components/AdminGate';
import { usePremiumSettingsPage } from './hooks/usePremiumSettingsPage';
import { SettingsHeader } from '@/components/settings/SettingsHeader';

export default function PremiumSettingsPage() {
    const {
        premiumSources,
        isAddModalOpen,
        isRestoreDefaultsDialogOpen,
        setIsAddModalOpen,
        setIsRestoreDefaultsDialogOpen,
        handleSourcesChange,
        handleAddSource,
        handleRestoreDefaults,
        editingSource,
        handleEditSource,
        setEditingSource,
        // Display settings
        realtimeLatency,
        searchDisplayMode,
        fullscreenType,
        proxyMode,
        rememberScrollPosition,
        handleRealtimeLatencyChange,
        handleSearchDisplayModeChange,
        handleFullscreenTypeChange,
        handleProxyModeChange,
        handleRememberScrollPositionChange,
        locale,
        handleLocaleChange,
        // Danmaku settings
        danmakuApiUrl,
        handleDanmakuApiUrlChange,
        danmakuOpacity,
        handleDanmakuOpacityChange,
        danmakuFontSize,
        handleDanmakuFontSizeChange,
        danmakuDisplayArea,
        handleDanmakuDisplayAreaChange,
        blockedCategories,
        handleBlockedCategoriesChange,
    } = usePremiumSettingsPage();

    return (
        <AdminGate>
        <div className="min-h-screen">
            <div className="settings-content">
                <SettingsHeader premium />

                {/* Player Settings */}
                <PlayerSettings
                    fullscreenType={fullscreenType}
                    onFullscreenTypeChange={handleFullscreenTypeChange}
                    proxyMode={proxyMode}
                    onProxyModeChange={handleProxyModeChange}
                    danmakuApiUrl={danmakuApiUrl}
                    onDanmakuApiUrlChange={handleDanmakuApiUrlChange}
                    danmakuOpacity={danmakuOpacity}
                    onDanmakuOpacityChange={handleDanmakuOpacityChange}
                    danmakuFontSize={danmakuFontSize}
                    onDanmakuFontSizeChange={handleDanmakuFontSizeChange}
                    danmakuDisplayArea={danmakuDisplayArea}
                    onDanmakuDisplayAreaChange={handleDanmakuDisplayAreaChange}
                />

                {/* Display Settings */}
                <DisplaySettings
                    realtimeLatency={realtimeLatency}
                    searchDisplayMode={searchDisplayMode}
                    rememberScrollPosition={rememberScrollPosition}
                    onRealtimeLatencyChange={handleRealtimeLatencyChange}
                    onSearchDisplayModeChange={handleSearchDisplayModeChange}
                    onRememberScrollPositionChange={handleRememberScrollPositionChange}
                    locale={locale}
                    onLocaleChange={handleLocaleChange}
                    blockedCategories={blockedCategories}
                    onBlockedCategoriesChange={handleBlockedCategoriesChange}
                />

                {/* Premium Source Management */}
                <PremiumSourceSettings
                    sources={premiumSources}
                    onSourcesChange={handleSourcesChange}
                    onRestoreDefaults={() => setIsRestoreDefaultsDialogOpen(true)}
                    onAddSource={() => {
                        setEditingSource(null);
                        setIsAddModalOpen(true);
                    }}
                    onEditSource={handleEditSource}
                />
            </div>

            {/* Modals */}
            <AddSourceModal
                isOpen={isAddModalOpen}
                onClose={() => {
                    setIsAddModalOpen(false);
                    setEditingSource(null);
                }}
                onAdd={handleAddSource}
                existingIds={premiumSources.map(s => s.id)}
                initialValues={editingSource}
            />

            <ConfirmDialog
                isOpen={isRestoreDefaultsDialogOpen}
                title="恢复默认高级源"
                message="这将重置所有高级源为默认配置。自定义源将被删除。是否继续？"
                confirmText="恢复"
                cancelText="取消"
                onConfirm={handleRestoreDefaults}
                onCancel={() => setIsRestoreDefaultsDialogOpen(false)}
            />
        </div>
        </AdminGate>
    );
}
