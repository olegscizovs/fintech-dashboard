'use client';

import React, { useEffect } from 'react';
import { ShieldAlert, RefreshCw } from 'lucide-react';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorBoundary({ error, reset }: ErrorProps) {
  const [strings, setStrings] = React.useState({
    title: 'Application Error',
    defaultMessage: 'An unexpected runtime error occurred within the dashboard.',
    recoverBtn: 'Recover Session'
  });

  useEffect(() => {
    console.error('Unhandled Application Error:', error);
  }, [error]);

  useEffect(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('fintech-localization') : null;
    if (saved) {
      try {
        const { locale } = JSON.parse(saved);
        if (locale === 'de-DE') {
          setStrings({
            title: 'Anwendungsfehler',
            defaultMessage: 'Ein unerwarteter Laufzeitfehler ist im Dashboard aufgetreten.',
            recoverBtn: 'Sitzung wiederherstellen'
          });
        } else if (locale === 'es-ES') {
          setStrings({
            title: 'Error de aplicación',
            defaultMessage: 'Ocurrió un error inesperado de tiempo de ejecución en el panel.',
            recoverBtn: 'Recuperar sesión'
          });
        } else if (locale === 'ru-RU') {
          setStrings({
            title: 'Ошибка приложения',
            defaultMessage: 'В панели управления произошла непредвиденная ошибка времени выполнения.',
            recoverBtn: 'Восстановить сессию'
          });
        }
      } catch (_) {}
    }
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
      <div className="glass-panel max-w-md w-full p-8 rounded-2xl border-[var(--accent-red)]/20 bg-[var(--accent-red)]/5 flex flex-col items-center space-y-6">
        <div className="h-14 w-14 rounded-2xl bg-[var(--accent-red)]/10 border border-[var(--accent-red)]/20 flex items-center justify-center text-[var(--accent-red)] animate-pulse">
          <ShieldAlert className="h-6 w-6" />
        </div>

        <div className="space-y-2">
          <h2 className="text-lg font-bold text-zinc-100 font-mono tracking-wide uppercase">
            {strings.title}
          </h2>
          <p className="text-xs text-zinc-400 font-mono max-w-xs mx-auto">
            {error.message || strings.defaultMessage}
          </p>
        </div>

        <button
          onClick={reset}
          className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[var(--accent-gold)] to-yellow-600 hover:from-yellow-600 hover:to-[var(--accent-gold)] text-black font-semibold text-sm transition-all shadow-lg shadow-yellow-600/10 cursor-pointer font-mono"
        >
          <RefreshCw className="h-4 w-4" />
          {strings.recoverBtn}
        </button>
      </div>
    </div>
  );
}
