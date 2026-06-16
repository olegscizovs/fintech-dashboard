'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ReceiptText, FileDown, Settings, Menu, X, Landmark, ShieldAlert, Database, Trash2, Loader2 } from 'lucide-react';
import { clsx } from 'clsx';
import { useLocalization } from '../hooks/useLocalization';
import { useUIState } from '../context/UIContext';

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const { t } = useLocalization();
  const { setIsNotesOpen } = useUIState();
  const [mounted, setMounted] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const menuItems = useMemo(() => [
    { name: t('summary'), path: '/', icon: LayoutDashboard, key: 'summary' },
    { name: t('txTitle'), path: '/transactions', icon: ReceiptText, key: 'txTitle' },
    { name: t('pdfExport'), path: '/export', icon: FileDown, key: 'pdfExport' },
    { name: t('settings'), path: '/settings', icon: Settings, key: 'settings' },
  ], [t]);

  const handleAddTestData = async () => {
    if (isAdding || isDeleting) return;
    setIsAdding(true);
    try {
      const res = await fetch('/api/test-data', { method: 'POST' });
      if (!res.ok) throw new Error('Failed to generate test data');
      window.dispatchEvent(new CustomEvent('fintech-tx-mutated'));
    } catch (error) {
      console.error(error);
      setErrorMsg(t('exportFailure'));
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteTestData = () => {
    if (isAdding || isDeleting) return;
    setShowConfirm(true);
  };

  const executeDeleteTestData = async () => {
    setShowConfirm(false);
    setIsDeleting(true);
    try {
      const res = await fetch('/api/test-data', { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete test data');
      window.dispatchEvent(new CustomEvent('fintech-tx-mutated'));
    } catch (error) {
      console.error(error);
      setErrorMsg(t('exportFailure'));
    } finally {
      setIsDeleting(false);
    }
  };

  if (!mounted) {
    return (
      <aside
        className={clsx(
          "sticky top-0 h-screen bg-zinc-950/80 backdrop-blur-md border-r border-white/5 flex flex-col justify-between transition-all duration-300 ease-in-out z-30 shrink-0",
          collapsed ? "w-20" : "w-64"
        )}
      />
    );
  }

  return (
    <aside
      className={clsx(
        "sticky top-0 h-screen bg-zinc-950/80 backdrop-blur-md border-r border-white/5 flex flex-col justify-between transition-all duration-300 ease-in-out z-30 shrink-0",
        collapsed ? "w-20" : "w-64"
      )}
    >
      <div>
        <div className="flex items-center justify-between p-5 border-b border-white/5">
          <div className="flex items-center gap-3 overflow-hidden">
            <Landmark className="h-8 w-8 text-[#e5c158] shrink-0 animate-pulse" />
            {!collapsed && (
              <span className="font-bold text-lg tracking-wider text-[#e5c158] truncate">
                {t('sidebarTitle')}
              </span>
            )}
          </div>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg hover:bg-white/5 text-zinc-400 hover:text-[#e5c158] transition-colors"
            aria-label="Toggle Sidebar"
          >
            {collapsed ? <Menu className="h-5 w-5" /> : <X className="h-5 w-5" />}
          </button>
        </div>

        <nav className="p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path;
            const displayName = t(item.key);
            return (
              <Link
                key={item.path}
                href={item.path}
                className={clsx(
                  "flex items-center gap-4 px-3.5 py-3 rounded-xl transition-all duration-200 group relative",
                  isActive
                    ? "bg-[#e5c158]/10 text-[#e5c158] border-l-4 border-[#e5c158] font-semibold"
                    : "text-zinc-400 hover:text-zinc-100 hover:bg-white/5"
                )}
              >
                <Icon className={clsx("h-5 w-5 shrink-0 transition-transform group-hover:scale-110", isActive && "text-[#e5c158]")} />
                {!collapsed && <span className="truncate">{displayName}</span>}
                {collapsed && (
                  <div className="absolute left-full ml-4 px-2 py-1 rounded bg-zinc-900 border border-white/10 text-xs text-zinc-100 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                    {displayName}
                  </div>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-4 space-y-4">
        <button
          onClick={handleAddTestData}
          disabled={isAdding || isDeleting}
          className={clsx(
            "w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 hover:bg-emerald-500/10 text-emerald-400 text-xs font-bold transition-all cursor-pointer disabled:opacity-50",
            collapsed && "px-0"
          )}
          title={t('addTestData')}
        >
          {isAdding ? (
            <Loader2 className="h-4.5 w-4.5 shrink-0 animate-spin" />
          ) : (
            <Database className="h-4.5 w-4.5 shrink-0" />
          )}
          {!collapsed && <span className="truncate">{isAdding ? t('saving') : t('addTestData')}</span>}
        </button>

        <button
          onClick={handleDeleteTestData}
          disabled={isAdding || isDeleting}
          className={clsx(
            "w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-rose-500/30 bg-rose-500/5 hover:bg-rose-500/10 text-rose-400 text-xs font-bold transition-all cursor-pointer disabled:opacity-50",
            collapsed && "px-0"
          )}
          title={t('deleteTestData')}
        >
          {isDeleting ? (
            <Loader2 className="h-4.5 w-4.5 shrink-0 animate-spin" />
          ) : (
            <Trash2 className="h-4.5 w-4.5 shrink-0" />
          )}
          {!collapsed && <span className="truncate">{isDeleting ? t('saving') : t('deleteTestData')}</span>}
        </button>

        <button
          onClick={() => setIsNotesOpen(true)}
          className={clsx(
            "w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-[#e5c158]/30 bg-[#e5c158]/5 hover:bg-[#e5c158]/10 text-[#e5c158] text-xs font-bold transition-all cursor-pointer",
            collapsed && "px-0"
          )}
          title={t('noteBtn')}
        >
          <ShieldAlert className="h-4.5 w-4.5 shrink-0" />
          {!collapsed && <span className="truncate">{t('noteBtn')}</span>}
        </button>

        {!collapsed && (
          <div className="border-t border-white/5 pt-4 text-center">
            <p className="text-[10px] text-zinc-500 font-medium">{t('sidebarStatus')}</p>
            <p className="text-[9px] text-emerald-500/80 font-mono tracking-widest mt-1">● {t('sidebarOnline')}</p>
          </div>
        )}
      </div>

      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 transition-all duration-300">
          <div className="bg-zinc-950/85 border border-[#e5c158]/20 rounded-2xl max-w-sm w-full p-6 space-y-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 border-b border-white/5 pb-3">
              <div className="h-10 w-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500">
                <Trash2 className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-zinc-200 font-bold text-base font-mono">{t('deleteConfirmTitle')}</h4>
              </div>
            </div>
            <p className="text-xs text-zinc-400 font-mono leading-relaxed">
              {t('deleteConfirmDesc')}
            </p>
            <div className="flex gap-3 justify-end pt-2">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-zinc-300 font-semibold cursor-pointer transition-colors"
              >
                {t('cancel')}
              </button>
              <button
                onClick={executeDeleteTestData}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs text-white font-bold cursor-pointer transition-colors"
              >
                {t('confirm')}
              </button>
            </div>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 transition-all duration-300">
          <div className="bg-zinc-950/85 border border-red-500/20 rounded-2xl max-w-sm w-full p-6 space-y-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 border-b border-white/5 pb-3">
              <div className="h-10 w-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-zinc-200 font-bold text-base font-mono">{t('errorTitle')}</h4>
              </div>
            </div>
            <p className="text-xs text-zinc-400 font-mono leading-relaxed">
              {errorMsg}
            </p>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setErrorMsg(null)}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-zinc-300 font-semibold cursor-pointer transition-colors"
              >
                {t('close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
