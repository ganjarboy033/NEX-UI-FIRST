import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowUpDown,
  BookMarked,
  CheckSquare,
  ChevronDown,
  Cloud,
  FolderLock,
  FolderPlus,
  Image as ImageIcon,
  LayoutGrid,
  Menu,
  Moon,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  Sun,
  UploadCloud,
  X,
} from 'lucide-react';
import { useNexora } from '../state/NexoraContext';
import { GalleryScope, MainTab, StatusFilterMode, SubPageId } from '../types/nexora';
import { NexoraMonogramSvg } from './BrandLogos';
import { PWAInstallButton } from './PwaControls';

const PAGE_TITLES: Record<SubPageId, string> = {
  transfer: 'Transfer Manager & Antrean',
  duplicates: 'Pusat Deteksi Duplikat',
  trash: 'Sampah (Trash)',
  activity: 'Riwayat Aktivitas & Ekspor CSV',
  storage: 'Storage & Analytics',
  channels: 'Channel & Indeks Penyimpanan',
  backup: 'Backup, Ekspor & Impor (.nexora)',
  customize: 'Kustomisasi Tata Letak & Sync',
  tgconfig: 'Telegram App Configuration & Bot',
  google: 'Akun Google & Drive Direct API',
  multicloud: 'Multi-Cloud Provider Registry',
  link: 'Tautan & Telegram Bot Direct',
  config: 'Backend Opsional & Toggles',
  account: 'Akun, Perangkat & Enkripsi',
  personalization: 'Personalisasi Tema & Bahasa',
  debug: 'Panel Debug & State Inspector',
  upload: 'Upload Berkas ke Cloud / Lokal',
  detail: 'Detail Berkas & SHA-256',
  login: 'Login Akun Telegram (TDLib)',
  cache: 'Cache Sesi Offline',
};

export const TopBar: React.FC = () => {
  const {
    tab,
    setTab,
    subPage,
    closePage,
    closeAllPages,
    setDrawerOpen,
    plusDropdownOpen,
    setPlusDropdownOpen,
    createAlbumDialogOpen,
    setCreateAlbumDialogOpen,
    createAlbum,
    openPage,
    refreshCatalog,
    loading,
    settings,
    updateSettings,
    toggleTheme,
    transfers,
    backupStats,
    items,
    openDestinationSheet,
    retryAllFailedUploads,
    galleryScope,
    setGalleryScope,
    galleryMediaTab,
    setGalleryMediaTab,
    otherCloudKind,
    setOtherCloudKind,
    startupPromptDismissed,
    dismissStartupPrompt,
    statusFilter,
    setStatusFilter,
    batchMode,
    setBatchMode,
    switchChannelIndex,
    activeChannelKey,
    channels,
    channelIndexes,
    nativeAndroid,
    scanDeviceMediaNow,
    isActionBusy,
    runGuarded,
  } = useNexora();

  const [newAlbumName, setNewAlbumName] = useState('');
  const [newAlbumDesc, setNewAlbumDesc] = useState('');
  const albumInputRef = useRef<HTMLInputElement | null>(null);
  const controlTouchStartYRef = useRef<number | null>(null);
  const controlSwipeHandledRef = useRef(false);
  const hubTouchStartYRef = useRef<number | null>(null);
  const controlHubRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (createAlbumDialogOpen) {
      setNewAlbumName('');
      setNewAlbumDesc('');
      const t = window.setTimeout(() => albumInputRef.current?.focus(), 60);
      return () => window.clearTimeout(t);
    }
  }, [createAlbumDialogOpen]);

  useEffect(() => {
    if (!plusDropdownOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPlusDropdownOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [plusDropdownOpen, setPlusDropdownOpen]);

  useEffect(() => {
    if (!plusDropdownOpen) return;
    const closeOnGalleryScroll = (event: Event) => {
      const detail = (event as CustomEvent<{ scrollTop?: number }>).detail;
      if ((detail?.scrollTop ?? 0) > 18) setPlusDropdownOpen(false);
    };
    window.addEventListener('nexora:gallery-scroll', closeOnGalleryScroll);
    return () => window.removeEventListener('nexora:gallery-scroll', closeOnGalleryScroll);
  }, [plusDropdownOpen, setPlusDropdownOpen]);

  const failedCount = transfers.filter((t) => t.status === 'Gagal').length + backupStats.failedCount;
  const localPending = useMemo(
    () => items.filter((i) => !i.isFolder && !i.backedUpAtMs && i.source === 'lokal' && !i.inSafeVault),
    [items]
  );

  const ringRadius = 15;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (Math.max(8, Math.min(100, backupStats.activeProgressPct)) / 100) * ringCircumference;

  const isPhotos = tab === 'photos';
  const isAman = tab === 'aman';
  const isAlbum = tab === 'album' || tab === 'library';
  const isCari = tab === 'cari' || tab === 'search';
  const currentPageTitle = subPage
    ? PAGE_TITLES[subPage]
    : isPhotos
      ? 'Foto'
      : isAman
        ? 'Aman'
        : isAlbum
          ? 'Album & Koleksi'
          : isCari
            ? 'Cari di Nexora Cloud'
            : tab === 'files'
              ? 'Explorer'
              : tab === 'sharing'
                ? 'Berbagi & Cloud'
                : 'Pengaturan';

  const handleQuickTab = (next: MainTab) => {
    closeAllPages();
    setTab(next);
    setPlusDropdownOpen(false);
  };

  const handleQuickScope = (scope: GalleryScope) => {
    setGalleryScope(scope);
    if (tab !== 'photos') {
      closeAllPages();
      setTab('photos');
    }
  };

  const handleQuickStatus = (mode: StatusFilterMode) => {
    setStatusFilter(mode);
    if (tab !== 'photos') {
      closeAllPages();
      setTab('photos');
    }
  };

  const handleQuickGrid = (cols: 2 | 3 | 4 | 5) => {
    updateSettings({ galleryColumns: cols, justifiedGrid: false });
    if (tab !== 'photos') {
      closeAllPages();
      setTab('photos');
    }
  };

  const handleQuickMediaTab = (next: 'all' | 'videos' | 'photos' | 'albums') => {
    setGalleryMediaTab(next);
    if (tab !== 'photos') {
      closeAllPages();
      setTab('photos');
    }
  };

  const handleQuickSync = () => {
    setPlusDropdownOpen(false);
    void runGuarded('topbar_quick_sync', async () => {
      switchChannelIndex(activeChannelKey);
      await refreshCatalog();
      if (nativeAndroid) {
        await scanDeviceMediaNow(false);
      }
    });
  };

  const portalHost = typeof document !== 'undefined' ? document.body : null;

  return (
    <>
      <header
        className={`nx-topbar relative border border-[var(--nx-border)] shrink-0 z-30 mx-2 sm:mx-3 mt-[max(8px,env(safe-area-inset-top))] rounded-[28px] ${
          settings.glassUi ? 'nx-glass-bar' : 'bg-[var(--nx-surface)]'
        }`}
      >
        {/* Main Row */}
        <div className="h-14 px-3 sm:px-4 lg:px-6 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left Zone: Back / Hamburger + Brand + Desktop Tabs */}
          <div className="flex items-center gap-2.5 min-w-0">
            {subPage ? (
              <button
                type="button"
                onClick={closePage}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[var(--nx-border)] text-xs font-medium text-[var(--nx-text)] hover:bg-[var(--nx-surface-variant)] whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Kembali
              </button>
            ) : (
              <button
                type="button"
                data-tour-target="drawer-toggle"
                onClick={() => {
                  setPlusDropdownOpen(false);
                  setDrawerOpen(true);
                }}
                className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[var(--nx-border)] text-[var(--nx-text)] hover:bg-[var(--nx-surface-variant)] shrink-0"
                aria-label="Buka navigasi"
              >
                <Menu className="w-4 h-4" />
              </button>
            )}

            {subPage ? (
              <h1 className="text-sm lg:text-base font-bold text-[var(--nx-text)] truncate">
                {PAGE_TITLES[subPage]}
              </h1>
            ) : (
              <>
                <div className="flex items-center gap-2 min-w-0 lg:hidden">
                  <NexoraMonogramSvg className="w-6 h-6 shrink-0" />
                  <span className="text-[15px] sm:text-[16px] font-extrabold tracking-tight text-[var(--nx-text)] truncate">
                    {currentPageTitle}
                  </span>
                </div>

                <div className="hidden lg:flex items-center gap-1 p-1 rounded-xl bg-[var(--nx-surface-variant)] shrink-0">
                  {(
                    [
                      ['photos', 'Galeri'],
                      ['aman', 'Aman'],
                      ['album', 'Album'],
                      ['cari', 'Cari'],
                      ['files', 'Explorer'],
                      ['sharing', 'Berbagi & Cloud'],
                      ['settings', 'Pengaturan'],
                    ] as const
                  ).map(([key, label]) => {
                    const isActive =
                      tab === key ||
                      (key === 'cari' && tab === 'search') ||
                      (key === 'album' && tab === 'library');
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          closeAllPages();
                          setTab(key);
                        }}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'bg-[var(--nx-surface)] text-[var(--nx-text)] shadow-xs'
                            : 'text-[var(--nx-muted)] hover:text-[var(--nx-text)]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* Right Zone: secondary desktop actions + universal control avatar */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <PWAInstallButton compact />

            <button
              type="button"
              onClick={() => openPage('transfer')}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[var(--nx-border)] bg-[var(--nx-surface)] text-xs font-medium text-[var(--nx-text)] hover:bg-[var(--nx-surface-variant)] whitespace-nowrap shrink-0"
              title="Antrean Transfer"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Transfer</span>
              {failedCount > 0 && (
                <span className="text-[var(--nx-danger)] font-bold tabular-nums">
                  ({failedCount})
                </span>
              )}
            </button>

            <button
              type="button"
              disabled={loading || isActionBusy('refresh_catalog')}
              onClick={() => void runGuarded('refresh_catalog', refreshCatalog)}
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[var(--nx-border)] bg-[var(--nx-surface)] text-xs font-medium text-[var(--nx-text)] hover:bg-[var(--nx-surface-variant)] disabled:opacity-50 whitespace-nowrap shrink-0"
              title="Segarkan Katalog"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  loading || isActionBusy('refresh_catalog') ? 'animate-spin' : ''
                }`}
              />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="hidden sm:flex p-2 rounded-xl hover:bg-[var(--nx-surface-variant)] text-[var(--nx-text)] shrink-0"
              title={settings.isDark ? 'Mode Terang Lavender' : 'Mode Gelap Lavender'}
              aria-label="Ubah tema"
            >
              {settings.isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {!subPage && (
              <button
                type="button"
                onClick={() => {
                  closeAllPages();
                  setTab('settings');
                }}
                className={`hidden sm:flex p-2 rounded-xl transition-colors shrink-0 min-h-[44px] min-w-[44px] items-center justify-center ${
                  tab === 'settings'
                    ? 'bg-[var(--nx-primary-container)] text-[var(--nx-primary)]'
                    : 'text-[var(--nx-text)] hover:bg-[var(--nx-surface-variant)]'
                }`}
                title="Pengaturan"
                aria-label="Buka Pengaturan"
              >
                <Settings className="w-4.5 h-4.5" />
              </button>
            )}

            {/* Universal pull-down control trigger: progress ring + Nexora monogram */}
            {!subPage && (
              <button
                type="button"
                data-tour-target="topbar-plus"
                onTouchStart={(event) => {
                  controlTouchStartYRef.current = event.touches[0]?.clientY ?? null;
                  controlSwipeHandledRef.current = false;
                }}
                onTouchEnd={(event) => {
                  const startY = controlTouchStartYRef.current;
                  const endY = event.changedTouches[0]?.clientY;
                  if (startY !== null && endY !== undefined && endY - startY > 24) {
                    controlSwipeHandledRef.current = true;
                    setPlusDropdownOpen(true);
                  }
                  controlTouchStartYRef.current = null;
                }}
                onClick={() => {
                  if (controlSwipeHandledRef.current) {
                    controlSwipeHandledRef.current = false;
                    return;
                  }
                  setPlusDropdownOpen((value) => !value);
                }}
                aria-expanded={plusDropdownOpen}
                aria-haspopup="menu"
                aria-controls="nexora-control-hub"
                className={`nx-control-trigger relative w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${
                  plusDropdownOpen ? 'is-open' : ''
                }`}
                title="Buka pusat kontrol Nexora"
                aria-label={plusDropdownOpen ? 'Tutup pusat kontrol' : 'Buka pusat kontrol'}
              >
                <svg viewBox="0 0 36 36" className="w-10 h-10 -rotate-90" aria-hidden="true">
                  <circle cx="18" cy="18" r={ringRadius} fill="none" stroke="var(--nx-border)" strokeWidth="2.5" />
                  <circle
                    cx="18" cy="18" r={ringRadius} fill="none"
                    stroke={backupStats.failedCount > 0 ? 'var(--nx-danger)' : 'var(--nx-primary)'}
                    strokeWidth="2.5" strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset} strokeLinecap="round"
                  />
                </svg>
                <span className="absolute inset-[7px] rounded-full bg-[var(--nx-primary-container)] text-[var(--nx-on-primary-container)] flex items-center justify-center text-[12px] font-black">
                  N
                </span>
                {(backupStats.failedCount > 0 || localPending.length > 0) && (
                  <span className="nx-control-dot" aria-hidden="true" />
                )}
                <ChevronDown className={`nx-control-chevron absolute -bottom-1 w-3.5 h-3.5 text-[var(--nx-primary)] ${plusDropdownOpen ? 'rotate-180' : ''}`} />
              </button>
            )}
          </div>
        </div>

      </header>

      {/* Universal Pull-Down Control Hub Portal (z-[80], solid tonal surface, 16dp radius, 150ms transition) */}
      {portalHost &&
        createPortal(
          <>
            {plusDropdownOpen && (
              <div
                aria-hidden="true"
                onClick={() => setPlusDropdownOpen(false)}
                className="fixed inset-0 z-[1000] bg-black/18"
              />
            )}
            <div
              ref={controlHubRef}
              onTouchStart={(event) => { hubTouchStartYRef.current = event.touches[0]?.clientY ?? null; }}
              onTouchEnd={(event) => {
                const startY = hubTouchStartYRef.current;
                const endY = event.changedTouches[0]?.clientY;
                if (startY !== null && endY !== undefined && startY - endY > 72 && (controlHubRef.current?.scrollTop ?? 0) <= 0) {
                  setPlusDropdownOpen(false);
                }
                hubTouchStartYRef.current = null;
              }}
              id="nexora-control-hub"
              role="menu"
              aria-label="Pusat Kontrol Terpadu"
              aria-hidden={!plusDropdownOpen}
              className={`nx-control-hub fixed right-2 sm:right-4 z-[1001] w-[calc(100vw-1rem)] max-w-[390px] overflow-y-auto nx-no-scrollbar rounded-[24px] border border-[var(--nx-border)] bg-[var(--nx-surface-1)] shadow-2xl p-3.5 space-y-3.5 origin-top-right transition-all duration-200 ${
                plusDropdownOpen
                  ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                  : 'opacity-0 scale-95 -translate-y-1.5 pointer-events-none'
              }`}
            >
              {/* Header */}
              <div className="flex items-center justify-between gap-2 pb-1 border-b border-[var(--nx-border)]">
                <div>
                  <div className="text-xs font-extrabold text-[var(--nx-text)]">Pusat Kontrol Nexora</div>
                  <div className="text-[10.5px] text-[var(--nx-muted)]">Sumber · Filter · Alat · Cadangan</div>
                </div>
                <button
                  type="button"
                  onClick={() => setPlusDropdownOpen(false)}
                  className="p-1.5 rounded-lg text-[var(--nx-muted)] hover:bg-[var(--nx-surface-variant)]"
                  aria-label="Tutup menu pusat kontrol"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Status backup dipindahkan dari permukaan header ke control hub */}
              <section className="space-y-2 rounded-2xl border border-[var(--nx-border)] bg-[var(--nx-surface-2)] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[var(--nx-text)]">Status Cadangan Otomatis</span>
                  <span className="text-[11px] font-extrabold text-[var(--nx-primary)] tabular-nums">{backupStats.activeProgressPct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--nx-surface-3)] overflow-hidden">
                  <div className="h-full rounded-full bg-[var(--nx-primary)] transition-[width] duration-200" style={{ width: `${backupStats.activeProgressPct}%` }} />
                </div>
                <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] tabular-nums">
                  <div className="rounded-xl bg-[var(--nx-surface-1)] p-1.5"><b className="block text-[var(--nx-text)]">{backupStats.backedUp}</b><span className="text-[var(--nx-muted)]">Tercadang</span></div>
                  <div className="rounded-xl bg-[var(--nx-surface-1)] p-1.5"><b className="block text-[var(--nx-text)]">{localPending.length}</b><span className="text-[var(--nx-muted)]">Lokal</span></div>
                  <div className="rounded-xl bg-[var(--nx-surface-1)] p-1.5"><b className="block text-[var(--nx-danger)]">{backupStats.failedCount}</b><span className="text-[var(--nx-muted)]">Gagal</span></div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {localPending.length > 0 && (
                    <button type="button" onClick={() => { setPlusDropdownOpen(false); openDestinationSheet('backup', localPending); dismissStartupPrompt(); }} className="flex-1 min-h-[38px] rounded-xl bg-[var(--nx-primary)] px-3 text-[11px] font-bold text-white inline-flex items-center justify-center gap-1.5">
                      <Cloud className="w-3.5 h-3.5" /> Cadangkan ({localPending.length})
                    </button>
                  )}
                  {backupStats.failedCount > 0 && (
                    <button type="button" onClick={() => { setPlusDropdownOpen(false); void retryAllFailedUploads(); }} className="flex-1 min-h-[38px] rounded-xl border border-[var(--nx-danger)]/30 bg-[var(--nx-danger-bg)] px-3 text-[11px] font-bold text-[var(--nx-danger)] inline-flex items-center justify-center gap-1.5">
                      <RotateCcw className="w-3.5 h-3.5" /> Ulangi Gagal
                    </button>
                  )}
                  {settings.startupBackupPrompt && !startupPromptDismissed && localPending.length > 0 && (
                    <button type="button" onClick={dismissStartupPrompt} className="min-h-[38px] rounded-xl px-2 text-[10px] font-semibold text-[var(--nx-muted)]">Sembunyikan pengingat</button>
                  )}
                </div>
              </section>

              {/* a. Upload & Buat */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-[var(--nx-muted)]">
                  Upload & Buat
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPlusDropdownOpen(false);
                      openDestinationSheet('upload');
                    }}
                    className="min-h-[44px] px-2.5 py-2 rounded-xl bg-[var(--nx-primary)] text-white text-[11px] font-bold flex items-center justify-center gap-1.5 hover:opacity-95 whitespace-nowrap"
                  >
                    <UploadCloud className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Upload Media / Berkas</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPlusDropdownOpen(false);
                      setCreateAlbumDialogOpen(true);
                    }}
                    className="min-h-[44px] px-3 py-2 rounded-xl bg-[var(--nx-primary-container)] text-[var(--nx-on-primary-container)] text-xs font-bold flex items-center justify-center gap-1.5 hover:opacity-90 whitespace-nowrap"
                  >
                    <FolderPlus className="w-4 h-4 shrink-0" />
                    <span className="truncate">Buat Album Baru</span>
                  </button>
                </div>
              </div>

              {/* b. Navigasi Utama */}
              <div className="space-y-1.5 pt-1 border-t border-[var(--nx-border)]">
                <div className="text-[11px] font-semibold text-[var(--nx-muted)]">
                  Navigasi Utama
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {(
                    [
                      ['photos', 'Foto', ImageIcon, isPhotos],
                      ['aman', 'Aman', FolderLock, isAman],
                      ['album', 'Album', BookMarked, isAlbum],
                      ['cari', 'Cari', Search, isCari],
                    ] as const
                  ).map(([key, label, Icon, active]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleQuickTab(key)}
                      className={`min-h-[44px] py-1.5 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold border transition-colors ${
                        active
                          ? 'bg-[var(--nx-primary-container)] border-[var(--nx-primary)] text-[var(--nx-on-primary-container)]'
                          : 'bg-[var(--nx-surface-variant)]/55 border-transparent text-[var(--nx-text)] hover:border-[var(--nx-border)]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="whitespace-nowrap">{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Filter jenis media */}
              <div className="space-y-1.5 pt-1 border-t border-[var(--nx-border)]">
                <div className="text-[11px] font-semibold text-[var(--nx-muted)]">Jenis Media</div>
                <div className="grid grid-cols-4 gap-1.5">
                  {([
                    ['all', 'Semua'], ['videos', 'Video'], ['photos', 'Foto'], ['albums', 'Album'],
                  ] as const).map(([key, label]) => (
                    <button key={key} type="button" onClick={() => { handleQuickMediaTab(key); setPlusDropdownOpen(false); }} className={`min-h-[38px] rounded-xl border px-1.5 text-[10.5px] font-semibold ${galleryMediaTab === key && isPhotos ? 'bg-[var(--nx-primary)] border-[var(--nx-primary)] text-white' : 'border-[var(--nx-border)] bg-[var(--nx-surface-2)] text-[var(--nx-text)]'}`}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* c. Filter Sumber & Status */}
              <div className="space-y-2 pt-1 border-t border-[var(--nx-border)]">
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-[var(--nx-muted)]">
                    Sumber Galeri
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(
                      [
                        ['local', 'Lokal'],
                        ['telegram', 'Telegram'],
                        ['other_clouds', 'Cloud Lain'],
                        ['all', 'Semua'],
                      ] as Array<[GalleryScope, string]>
                    ).map(([scopeId, label]) => {
                      const active = galleryScope === scopeId && isPhotos;
                      return (
                        <button
                          key={scopeId}
                          type="button"
                          onClick={() => handleQuickScope(scopeId)}
                          className={`min-h-[38px] px-2 py-1.5 rounded-xl text-[11px] font-semibold border transition-colors whitespace-nowrap truncate ${
                            active
                              ? 'bg-[var(--nx-primary)] text-white border-[var(--nx-primary)]'
                              : 'bg-[var(--nx-surface-variant)]/55 text-[var(--nx-text)] border-[var(--nx-border)] hover:border-[var(--nx-primary)]/50'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {galleryScope === 'telegram' && (
                  <div className="space-y-1">
                    <div className="text-[11px] font-semibold text-[var(--nx-muted)]">Channel Telegram</div>
                    <div className="flex gap-1.5 overflow-x-auto nx-no-scrollbar pb-1">
                      <button type="button" onClick={() => switchChannelIndex('all')} className={`min-h-[36px] shrink-0 rounded-xl border px-3 text-[10.5px] font-semibold ${activeChannelKey === 'all' ? 'border-[var(--nx-primary)] bg-[var(--nx-primary-container)] text-[var(--nx-on-primary-container)]' : 'border-[var(--nx-border)] bg-[var(--nx-surface-variant)]/60 text-[var(--nx-text)]'}`}>Semua Channel</button>
                      {channels.map((channel) => {
                        const key = `tdlib:${channel.chatId}`;
                        return <button key={key} type="button" onClick={() => switchChannelIndex(key)} className={`min-h-[36px] max-w-[170px] shrink-0 truncate rounded-xl border px-3 text-[10.5px] font-semibold ${activeChannelKey === key ? 'border-[var(--nx-primary)] bg-[var(--nx-primary-container)] text-[var(--nx-on-primary-container)]' : 'border-[var(--nx-border)] bg-[var(--nx-surface-variant)]/60 text-[var(--nx-text)]'}`}>{channel.title}</button>;
                      })}
                      {Object.values(channelIndexes).filter((index) => index.source === 'tdlib' && !channels.some((channel) => `tdlib:${channel.chatId}` === index.indexKey)).map((index) => (
                        <button key={index.indexKey} type="button" onClick={() => switchChannelIndex(index.indexKey)} className={`min-h-[36px] max-w-[170px] shrink-0 truncate rounded-xl border px-3 text-[10.5px] font-semibold ${activeChannelKey === index.indexKey ? 'border-[var(--nx-primary)] bg-[var(--nx-primary-container)] text-[var(--nx-on-primary-container)]' : 'border-[var(--nx-border)] bg-[var(--nx-surface-variant)]/60 text-[var(--nx-text)]'}`}>{index.title || index.indexKey}</button>
                      ))}
                    </div>
                  </div>
                )}

                {galleryScope === 'other_clouds' && (
                  <div className="grid grid-cols-3 gap-1.5">
                    {([
                      ['gphotos', 'Photos'], ['gdrive', 'Drive'], ['github', 'GitHub'],
                    ] as const).map(([key, label]) => (
                      <button key={key} type="button" onClick={() => setOtherCloudKind(key)} className={`min-h-[36px] rounded-xl border text-[10.5px] font-semibold ${otherCloudKind === key ? 'border-[var(--nx-primary)] bg-[var(--nx-primary-container)] text-[var(--nx-on-primary-container)]' : 'border-[var(--nx-border)] bg-[var(--nx-surface-variant)]/60 text-[var(--nx-text)]'}`}>
                        {label}
                      </button>
                    ))}
                  </div>
                )}

                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-[var(--nx-muted)]">
                    Filter Status
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        ['all', 'Semua'],
                        ['uploading', 'Sedang'],
                        ['failed', 'Gagal'],
                        ['local_only', 'Lokal saja'],
                        ['cloud_only', 'Cloud saja'],
                        ['both', 'Lokal + Cloud'],
                      ] as Array<[StatusFilterMode, string]>
                    ).map(([mode, label]) => {
                      const active = statusFilter === mode && isPhotos;
                      return (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => handleQuickStatus(mode)}
                          className={`min-h-[38px] px-2 py-1.5 rounded-xl text-[11px] font-semibold border transition-colors whitespace-nowrap truncate ${
                            active
                              ? 'bg-[var(--nx-text)] text-[var(--nx-surface)] border-[var(--nx-text)]'
                              : 'bg-[var(--nx-surface-variant)]/55 text-[var(--nx-text)] border-[var(--nx-border)] hover:border-[var(--nx-primary)]/50'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* d. Kontrol Galeri: Pilih Batch, Grid 2x/3x/4x, Sync */}
              <div className="space-y-1.5 pt-1 border-t border-[var(--nx-border)]">
                <div className="text-[11px] font-semibold text-[var(--nx-muted)]">
                  Kontrol Galeri
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (tab !== 'photos') {
                        closeAllPages();
                        setTab('photos');
                      }
                      setBatchMode(!batchMode);
                      setPlusDropdownOpen(false);
                    }}
                    className={`flex-1 min-h-[40px] px-2.5 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                      batchMode
                        ? 'bg-[var(--nx-primary)] text-white border-[var(--nx-primary)]'
                        : 'bg-[var(--nx-surface-variant)]/60 text-[var(--nx-text)] border-[var(--nx-border)] hover:border-[var(--nx-primary)]'
                    }`}
                  >
                    <CheckSquare className="w-3.5 h-3.5 shrink-0" />
                    {batchMode ? 'Tutup Batch' : 'Pilih Batch'}
                  </button>

                  <div className="inline-flex items-center p-0.5 rounded-xl border border-[var(--nx-border)] bg-[var(--nx-surface-variant)]/60 shrink-0">
                    <LayoutGrid className="w-3.5 h-3.5 text-[var(--nx-muted)] mx-1.5 shrink-0" />
                    {([2, 3, 4, 5] as const).map((cols) => {
                      const active = !settings.justifiedGrid && settings.galleryColumns === cols;
                      return (
                        <button
                          key={cols}
                          type="button"
                          onClick={() => handleQuickGrid(cols)}
                          className={`min-h-[34px] px-2 rounded-lg text-[11px] font-bold transition-colors tabular-nums ${
                            active
                              ? 'bg-[var(--nx-primary)] text-white shadow-xs'
                              : 'text-[var(--nx-text)] hover:bg-[var(--nx-surface)]'
                          }`}
                        >
                          {cols}x
                        </button>
                      );
                    })}
                  </div>

                  <button type="button" onClick={() => { updateSettings({ justifiedGrid: true }); if (tab !== 'photos') { closeAllPages(); setTab('photos'); } }} className={`min-h-[40px] px-2.5 rounded-xl border text-[11px] font-bold ${settings.justifiedGrid ? 'bg-[var(--nx-primary)] border-[var(--nx-primary)] text-white' : 'bg-[var(--nx-surface-2)] border-[var(--nx-border)] text-[var(--nx-text)]'}`}>Justified</button>

                  <button
                    type="button"
                    disabled={isActionBusy('topbar_quick_sync')}
                    onClick={handleQuickSync}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[var(--nx-border)] bg-[var(--nx-surface-variant)]/60 text-xs font-bold text-[var(--nx-text)] hover:border-[var(--nx-primary)] inline-flex items-center justify-center gap-1.5 disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isActionBusy('topbar_quick_sync') ? 'animate-spin' : ''
                      }`}
                    />
                    Pindai & Sync
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 border-t border-[var(--nx-border)] pt-2">
                <button type="button" onClick={() => { setPlusDropdownOpen(false); openPage('transfer'); }} className="min-h-[40px] rounded-xl border border-[var(--nx-border)] bg-[var(--nx-surface-2)] px-2 text-[11px] font-semibold text-[var(--nx-text)] inline-flex items-center justify-center gap-1.5"><ArrowUpDown className="w-3.5 h-3.5" /> Transfer</button>
                <button type="button" onClick={() => { setPlusDropdownOpen(false); openPage('duplicates'); }} className="min-h-[40px] rounded-xl border border-[var(--nx-border)] bg-[var(--nx-surface-2)] px-2 text-[11px] font-semibold text-[var(--nx-text)] inline-flex items-center justify-center gap-1.5"><CheckSquare className="w-3.5 h-3.5" /> Duplikat SHA-256</button>
                <button type="button" onClick={() => { setPlusDropdownOpen(false); openPage('tgconfig'); }} className="min-h-[40px] rounded-xl border border-[var(--nx-border)] bg-[var(--nx-surface-2)] px-2 text-[11px] font-semibold text-[var(--nx-text)] inline-flex items-center justify-center gap-1.5"><Settings className="w-3.5 h-3.5" /> Telegram API</button>
                <button type="button" onClick={() => { setPlusDropdownOpen(false); openPage('multicloud'); }} className="min-h-[40px] rounded-xl border border-[var(--nx-border)] bg-[var(--nx-surface-2)] px-2 text-[11px] font-semibold text-[var(--nx-text)] inline-flex items-center justify-center gap-1.5"><Cloud className="w-3.5 h-3.5" /> Cloud API</button>
                <button
                  type="button"
                  onClick={() => { closeAllPages(); setTab('settings'); setPlusDropdownOpen(false); }}
                  className="min-h-[40px] rounded-xl border border-[var(--nx-primary)]/40 bg-[var(--nx-primary-container)] px-2 text-[11px] font-bold text-[var(--nx-on-primary-container)] inline-flex items-center justify-center gap-1.5"
                >
                  <Settings className="w-3.5 h-3.5" /> Pengaturan
                </button>
              </div>
            </div>
          </>,
          portalHost
        )}

      {/* Quick "Buat Album Baru" Dialog (z-[100]) */}
      {portalHost &&
        createAlbumDialogOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-black/55 flex items-center justify-center p-4"
            onClick={() => setCreateAlbumDialogOpen(false)}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newAlbumName.trim()) return;
                createAlbum(newAlbumName, newAlbumDesc);
                setCreateAlbumDialogOpen(false);
                closeAllPages();
                setTab('photos');
                setGalleryMediaTab('albums');
              }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl bg-[var(--nx-surface)] border border-[var(--nx-border)] shadow-2xl p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[var(--nx-text)] flex items-center gap-2">
                  <FolderPlus className="w-4 h-4 text-[var(--nx-primary)]" />
                  Buat Album Baru
                </h3>
                <button
                  type="button"
                  onClick={() => setCreateAlbumDialogOpen(false)}
                  className="p-1.5 rounded-lg text-[var(--nx-muted)] hover:bg-[var(--nx-surface-variant)]"
                  aria-label="Tutup dialog buat album"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2.5 text-xs">
                <div>
                  <label className="block font-semibold text-[var(--nx-text)] mb-1">
                    Nama Album
                  </label>
                  <input
                    ref={albumInputRef}
                    type="text"
                    required
                    value={newAlbumName}
                    onChange={(e) => setNewAlbumName(e.target.value)}
                    placeholder="Mis. Liburan Keluarga, Proyek Kerja..."
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[var(--nx-border)] bg-[var(--nx-surface-variant)]/40 text-xs text-[var(--nx-text)] focus:outline-none focus:border-[var(--nx-primary)]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[var(--nx-text)] mb-1">
                    Deskripsi Singkat (opsional)
                  </label>
                  <input
                    type="text"
                    value={newAlbumDesc}
                    onChange={(e) => setNewAlbumDesc(e.target.value)}
                    placeholder="Catatan album..."
                    className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-[var(--nx-border)] bg-[var(--nx-surface-variant)]/40 text-xs text-[var(--nx-text)] focus:outline-none focus:border-[var(--nx-primary)]"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setCreateAlbumDialogOpen(false)}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-[var(--nx-border)] text-xs font-semibold text-[var(--nx-text)] hover:bg-[var(--nx-surface-variant)]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[var(--nx-primary)] text-white text-xs font-bold hover:opacity-95"
                >
                  Buat Album
                </button>
              </div>
            </form>
          </div>,
          portalHost
        )}
    </>
  );
};
