import React, { useEffect, useRef, useState } from 'react';
import {
  BookMarked,
  FolderLock,
  Image as ImageIcon,
  Search,
} from 'lucide-react';
import { ActionModals, ModalState } from './components/ActionModals';
import { DestinationPickerModal } from './components/DestinationPickerModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FilesTab, SettingsTab } from './components/ExplorerViews';
import { GalleryPhotosView } from './components/GalleryPhotosView';
import { LibraryView } from './components/LibraryView';
import { SafeVaultView } from './components/SafeVaultView';
import { SearchView } from './components/SearchView';
import { SharingCloudView } from './components/SharingCloudView';
import { Sidebar } from './components/Sidebar';
import { SpotlightOnboarding } from './components/SpotlightOnboarding';
import { SubPageHost } from './components/SubPageHost';
import { TopBar } from './components/TopBar';
import { OfflineIndicator } from './components/PwaControls';
import { ViewerOverlay } from './components/ViewerOverlay';
import { NexoraProvider, useNexora } from './state/NexoraContext';
import { loadCustomWallpaper } from './utils/nexoraStorage';

const NexoraShell: React.FC = () => {
  const {
    tab,
    setTab,
    subPage,
    closeAllPages,
    settings,
    setTopFilterCollapsed,
    registerBackHandler,
    toast,
    viewerItem,
  } = useNexora();

  const [modal, setModal] = useState<ModalState>({ type: 'none' });
  const [customWallpaperUrl, setCustomWallpaperUrl] = useState<string | null>(null);
  const lastScrollTopRef = useRef(0);

  useEffect(() => {
    return registerBackHandler('app_action_modal', 100, () => {
      if (modal.type !== 'none') {
        setModal({ type: 'none' });
        return true;
      }
      return false;
    });
  }, [registerBackHandler, modal.type]);

  useEffect(() => {
    let active = true;
    let currentObjUrl: string | null = null;
    if (settings.wallpaperPreset !== 'custom') {
      setCustomWallpaperUrl(null);
      return;
    }
    loadCustomWallpaper()
      .then((blob) => {
        if (!active || !blob) {
          if (active) setCustomWallpaperUrl(null);
          return;
        }
        currentObjUrl = URL.createObjectURL(blob);
        setCustomWallpaperUrl(currentObjUrl);
      })
      .catch(() => {
        if (active) setCustomWallpaperUrl(null);
      });
    return () => {
      active = false;
      if (currentObjUrl) URL.revokeObjectURL(currentObjUrl);
    };
  }, [settings.wallpaperPreset, settings.customWallpaperVersion]);

  const handleMainScroll = (e: React.UIEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const currentTop = el.scrollTop;
    const prevTop = lastScrollTopRef.current;

    if (tab === 'photos' && !subPage) {
      if (settings.topFilterVisible && settings.topFilterAutoHide) {
        if (currentTop > 48 && currentTop - prevTop > 10) {
          setTopFilterCollapsed(true);
        } else if (currentTop <= 16 || prevTop - currentTop > 8) {
          setTopFilterCollapsed(false);
        }
      } else {
        setTopFilterCollapsed(false);
      }

      window.dispatchEvent(
        new CustomEvent('nexora:gallery-scroll', {
          detail: {
            scrollTop: currentTop,
            scrollHeight: el.scrollHeight,
            clientHeight: el.clientHeight,
          },
        })
      );
    }
    lastScrollTopRef.current = currentTop;
  };

  const isPhotos = tab === 'photos';
  const isAman = tab === 'aman';
  const isAlbum = tab === 'album' || tab === 'library';
  const isCari = tab === 'cari' || tab === 'search';

  const hasWallpaper =
    settings.wallpaperPreset !== 'none' &&
    (settings.wallpaperPreset !== 'custom' || Boolean(customWallpaperUrl));

  const presetBackground =
    settings.wallpaperPreset === 'lavender_mist'
      ? settings.isDark
        ? 'radial-gradient(circle at 15% 20%, #4c1d95 0%, #1e1b4b 55%, #110f18 100%)'
        : 'radial-gradient(circle at 15% 20%, #ddd6fe 0%, #ede9fe 48%, #faf8fe 100%)'
      : settings.wallpaperPreset === 'aurora_soft'
        ? settings.isDark
          ? 'linear-gradient(135deg, #0f172a 0%, #3b0764 52%, #134e4a 100%)'
          : 'linear-gradient(135deg, #cffafe 0%, #e9d5ff 50%, #fce7f3 100%)'
        : settings.wallpaperPreset === 'twilight_mesh'
          ? 'linear-gradient(135deg, #1e1b4b 0%, #6d28d9 48%, #be185d 100%)'
          : undefined;

  return (
    <div className="nx-app-shell relative h-screen w-screen overflow-hidden flex bg-[var(--nx-bg)] text-[var(--nx-text)]">
      {/* Latar mesh cair beranimasi (tema Liquid) - disembunyikan bila wallpaper aktif */}
      {!hasWallpaper && (
        <div aria-hidden="true" className="nx-mesh">
          <div className="nx-blob b1" />
          <div className="nx-blob b2" />
          <div className="nx-blob b3" />
          <div className="nx-blob b4" />
        </div>
      )}

      {/* GPU-composited Custom Transparent Wallpaper Layer */}
      {hasWallpaper && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
        >
          <div
            className="w-full h-full scale-105 bg-cover bg-center will-change-transform"
            style={{
              opacity: Math.max(0.1, Math.min(1, settings.wallpaperOpacity / 100)),
              filter: settings.wallpaperBlur > 0 ? `blur(${settings.wallpaperBlur}px)` : undefined,
              backgroundImage:
                settings.wallpaperPreset === 'custom' && customWallpaperUrl
                  ? `url("${customWallpaperUrl}")`
                  : presetBackground,
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              backgroundColor: settings.isDark
                ? 'rgba(17, 15, 24, 0.25)'
                : 'rgba(250, 248, 254, 0.22)',
            }}
          />
        </div>
      )}

      <div className="nx-app-frame relative z-10 flex w-full h-full min-w-0">
        <Sidebar />

        <div className="flex-1 min-w-0 flex flex-col h-full">
          <TopBar />

          <main
            onScroll={handleMainScroll}
            className={`nx-main-content flex-1 overflow-y-auto px-3 sm:px-4 lg:px-6 py-3.5 ${settings.bottomNavVisible && tab !== 'settings' && !subPage ? 'pb-[calc(96px+env(safe-area-inset-bottom))] lg:pb-3.5' : ''}`}
          >
            <ErrorBoundary label="Gagal memuat tampilan Nexora Cloud">
              <div key={`${subPage ?? 'tab'}:${tab}`} className="nx-page-enter">
              {subPage ? (
                <SubPageHost />
              ) : isPhotos ? (
                <GalleryPhotosView
                  onOpenMenu={(item) => setModal({ type: 'menu', item })}
                  onMoveCopy={(targets, copy) => setModal({ type: 'movecopy', targets, copy })}
                  onDelete={(targets) => setModal({ type: 'delete', targets })}
                />
              ) : isAman ? (
                <SafeVaultView />
              ) : isAlbum ? (
                <LibraryView />
              ) : isCari ? (
                <SearchView />
              ) : tab === 'sharing' ? (
                <SharingCloudView />
              ) : tab === 'files' ? (
                <FilesTab
                  onOpenMenu={(item) => setModal({ type: 'menu', item })}
                  onCreateDialog={(isFolder) => setModal({ type: 'create', isFolder })}
                  onMoveCopy={(targets, copy) => setModal({ type: 'movecopy', targets, copy })}
                  onDelete={(targets) => setModal({ type: 'delete', targets })}
                />
              ) : (
                <SettingsTab />
              )}
              </div>
            </ErrorBoundary>
          </main>
        </div>
      </div>

      {/* Navigasi bawah: kapsul kaca cair dengan indikator geser (spring) */}
      {!subPage && !viewerItem && tab !== 'settings' && settings.bottomNavVisible && (() => {
        const navItems = [
          ['photos', 'Foto', ImageIcon, isPhotos],
          ['aman', 'Aman', FolderLock, isAman],
          ['album', 'Album', BookMarked, isAlbum],
          ['cari', 'Cari', Search, isCari],
        ] as const;
        const activeIdx = navItems.findIndex((n) => n[3]);
        return (
          <nav aria-label="Navigasi utama" className="nx-nav nx-glass-bar lg:hidden">
            <span
              aria-hidden="true"
              className="nx-nav-indicator"
              style={{
                transform: `translateX(${Math.max(0, activeIdx) * 100}%)`,
                opacity: activeIdx >= 0 ? 1 : 0,
              }}
            />
            {navItems.map(([key, label, Icon, active]) => (
              <button
                key={key}
                type="button"
                data-active={active}
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  closeAllPages();
                  setTab(key);
                }}
                className={`nx-nav-item flex flex-col items-center justify-center gap-0.5 min-h-[44px] rounded-full whitespace-nowrap ${
                  active
                    ? 'text-[var(--nx-primary)] font-bold'
                    : 'text-[var(--nx-muted)] hover:text-[var(--nx-text)]'
                }`}
              >
                <Icon className="w-[22px] h-[22px]" strokeWidth={active ? 2.4 : 1.9} />
                {settings.navLabels && <span className="text-[11px] leading-none">{label}</span>}
              </button>
            ))}
          </nav>
        );
      })()}

      {/* Destination Picker Bottom Sheet */}
      <DestinationPickerModal />

      {/* Fullscreen Viewer */}
      <ErrorBoundary label="Terjadi kesalahan di Pratinjau Media">
        <ViewerOverlay
          onDelete={(targets) => setModal({ type: 'delete', targets })}
          onShowInfo={(item) => setModal({ type: 'info', item })}
        />
      </ErrorBoundary>

      {/* Context Sheets & Dialogs */}
      <ActionModals modal={modal} setModal={setModal} />

      {/* 3-Step Interactive Spotlight Onboarding */}
      <SpotlightOnboarding />

      {/* Offline Status Indicator */}
      <OfflineIndicator />

      {/* Toast Host */}
      {toast && (
        <div
          role="status"
          className={`nx-toast-in fixed left-1/2 z-50 px-4 py-2.5 rounded-full bg-[#1E192B]/90 backdrop-blur-xl text-white text-xs font-medium shadow-xl border border-white/10 max-w-[90vw] text-center ${
            settings.bottomNavVisible ? 'bottom-28 lg:bottom-6' : 'bottom-6'
          }`}
        >
          {toast}
        </div>
      )}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ErrorBoundary label="Aplikasi mengalami kendala tak terduga">
      <NexoraProvider>
        <NexoraShell />
      </NexoraProvider>
    </ErrorBoundary>
  );
};

export default App;
