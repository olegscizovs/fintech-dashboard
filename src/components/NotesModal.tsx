'use client';

import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Edit3, ShieldAlert, Lock, Unlock, Eye, EyeOff } from 'lucide-react';
import { useLocalization } from '../hooks/useLocalization';
import { useUIState } from '../context/UIContext';
import { encryptAES, decryptAES } from '../lib/crypto';

interface NoteItem { id: string; title: string; content: string; createdAt: string; }

export default function NotesModal() {
  const { t, formatDate } = useLocalization();
  const { isNotesOpen, setIsNotesOpen } = useUIState();
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [status, setStatus] = useState('');

  const [unlocked, setUnlocked] = useState(false);
  const [passphrase, setPassphrase] = useState('');
  const [passInput, setPassInput] = useState('');
  const [confirmInput, setConfirmInput] = useState('');
  const [passError, setPassError] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [isInitialized, setIsInitialized] = useState<boolean | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [encryptedPayload, setEncryptedPayload] = useState<string | null>(null);

  const checkInitialization = async () => {
    try {
      const res = await fetch('/api/notes');
      if (!res.ok) {
        setIsInitialized(false);
        setEncryptedPayload(null);
        return;
      }
      const data = await res.json();
      const payload = data.text || '';
      setEncryptedPayload(payload);
      setIsInitialized(!!payload);
    } catch (_) {
      setIsInitialized(false);
      setEncryptedPayload(null);
    }
  };

  const loadNotes = async (key: string) => {
    try {
      let payload = encryptedPayload;
      if (payload === null) {
        const res = await fetch('/api/notes');
        if (!res.ok) return false;
        const data = await res.json();
        payload = data.text || '';
        setEncryptedPayload(payload);
      }
      if (payload) {
        try {
          const decrypted = await decryptAES(payload, key);
          setNotes(JSON.parse(decrypted));
          return true;
        } catch (_) {
          return false;
        }
      } else {
        // Vault is empty / uninitialized
        setNotes([]);
        return true;
      }
    } catch (_) {
      return false;
    }
  };

  useEffect(() => {
    if (isNotesOpen) {
      if (passphrase) {
        setUnlocked(true);
        loadNotes(passphrase);
      } else {
        setUnlocked(false);
        setPassInput('');
        setConfirmInput('');
        setPassError('');
        setConfirmReset(false);
        setEncryptedPayload(null);
        checkInitialization();
      }
    }
  }, [isNotesOpen, passphrase]);

  const saveNotesToAPI = async (updatedList: NoteItem[], key = passphrase) => {
    setStatus(t('saving'));
    try {
      const encrypted = await encryptAES(JSON.stringify(updatedList), key);
      const res = await fetch('/api/notes', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: encrypted }),
      });
      if (res.ok) {
        setNotes(updatedList);
        setEncryptedPayload(encrypted);
        setStatus(t('saved'));
        setTimeout(() => setStatus(''), 2000);
      }
    } catch (_) { setStatus(t('errorSaving')); }
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passInput) {
      setPassError(t('passwordRequired'));
      return;
    }

    if (isInitialized === false) {
      if (passInput !== confirmInput) {
        setPassError(t('passwordsMismatch'));
        return;
      }
      setPassphrase(passInput);
      setUnlocked(true);
      setIsInitialized(true);
      setPassError('');

      // Save empty notes now with the new key
      await saveNotesToAPI([], passInput);
    } else {
      const success = await loadNotes(passInput);
      if (success) {
        setPassphrase(passInput);
        setUnlocked(true);
        setPassError('');
      } else {
        setPassError(t('invalidPass'));
      }
    }
  };

  const handleLock = () => {
    setPassphrase('');
    setPassInput('');
    setConfirmInput('');
    setUnlocked(false);
    setNotes([]);
    setConfirmReset(false);
    setEncryptedPayload(null);
    checkInitialization();
  };

  const executeReset = () => {
    setIsInitialized(false);
    setConfirmReset(false);
    setPassInput('');
    setConfirmInput('');
    setPassError('');
    setEncryptedPayload(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    let updated: NoteItem[];
    if (editingId) {
      updated = notes.map(n => n.id === editingId ? { ...n, title, content } : n);
      setEditingId(null);
    } else {
      const newId = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9);
      updated = [...notes, { id: newId, title, content, createdAt: new Date().toISOString() }];
    }
    setTitle(''); setContent('');
    await saveNotesToAPI(updated);
  };

  const handleEdit = (n: NoteItem) => { setEditingId(n.id); setTitle(n.title); setContent(n.content); };
  const handleDelete = async (id: string) => { await saveNotesToAPI(notes.filter(n => n.id !== id)); };

  if (!isNotesOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-zinc-950/75 p-4 transition-all">
      <div className="glass-panel w-full max-w-2xl rounded-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-5 border-b border-white/5">
          <div className="flex items-center gap-2 text-[var(--accent-gold)]">
            <ShieldAlert className="h-5 w-5" />
            <h3 className="font-bold text-lg font-mono">{t('noteTitle')}</h3>
          </div>
          <div className="flex items-center gap-2">
            {unlocked && (
              <button
                onClick={handleLock}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 hover:border-red-500/30 hover:bg-red-500/10 text-xs text-zinc-400 hover:text-red-400 transition-all cursor-pointer font-mono"
              >
                <Lock className="h-3 w-3" />
                {t('lock')}
              </button>
            )}
            <button onClick={() => setIsNotesOpen(false)} className="p-1 rounded-lg hover:bg-white/5 text-zinc-400 hover:text-white transition-colors">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {!unlocked ? (
          <div className="p-8 flex flex-col items-center justify-center text-center space-y-6">
            <div className="h-14 w-14 rounded-2xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-[var(--accent-gold)] animate-pulse">
              <Lock className="h-6 w-6" />
            </div>

            {isInitialized === null ? (
              <div className="h-20 flex items-center justify-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[var(--accent-gold)]" />
              </div>
            ) : (
              <>
                <div className="space-y-2 max-w-sm">
                  <h4 className="text-zinc-200 font-bold text-base font-mono">
                    {isInitialized ? t('unlockVault') : t('noteTitle')}
                  </h4>
                  <p className="text-xs text-zinc-400">
                    {isInitialized 
                      ? t('enterMasterPass') 
                      : t('initVaultPass')}
                  </p>
                </div>

                {!confirmReset ? (
                  <form onSubmit={handleUnlock} className="w-full max-w-sm space-y-3">
                    <div className="relative">
                      <input
                        type={showPass ? 'text' : 'password'}
                        value={passInput}
                        onChange={e => setPassInput(e.target.value)}
                        placeholder={isInitialized ? t('enterPassPlaceholder') : t('confirmPassPlaceholder')}
                        className="w-full bg-zinc-900 border border-white/10 rounded-xl pl-4 pr-10 py-2.5 text-sm focus:border-[var(--accent-gold)] outline-none text-zinc-200 font-mono"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass(!showPass)}
                        className="absolute right-3 top-3 text-zinc-500 hover:text-zinc-300"
                      >
                        {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>

                    {!isInitialized && (
                      <div className="relative">
                        <input
                          type={showPass ? 'text' : 'password'}
                          value={confirmInput}
                          onChange={e => setConfirmInput(e.target.value)}
                          placeholder={t('confirmPassPlaceholder')}
                          className="w-full bg-zinc-900 border border-white/10 rounded-xl pl-4 pr-10 py-2.5 text-sm focus:border-[var(--accent-gold)] outline-none text-zinc-200 font-mono"
                        />
                      </div>
                    )}

                    {passError && (
                      <p className="text-xs text-red-400 font-mono text-left">{passError}</p>
                    )}
                    <button
                      type="submit"
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[var(--accent-gold)] text-black font-bold text-sm hover:bg-yellow-500 transition-colors cursor-pointer"
                    >
                      <Unlock className="h-4 w-4" />
                      {isInitialized ? t('unlockVault') : t('noteTitle')}
                    </button>
                  </form>
                ) : (
                  <div className="space-y-3 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-left w-full max-w-sm">
                    <p className="text-xs text-red-200">
                      {t('resetPrompt')}
                    </p>
                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 cursor-pointer"
                      >
                        {t('cancel')}
                      </button>
                      <button
                        type="button"
                        onClick={executeReset}
                        className="px-3 py-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-xs text-white font-bold cursor-pointer"
                      >
                        {t('resetConfirmBtn')}
                      </button>
                    </div>
                  </div>
                )}

                {isInitialized && !confirmReset && (
                  <div className="pt-4 border-t border-white/5 w-full max-w-sm text-center">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="text-xs text-zinc-500 hover:text-zinc-300 underline cursor-pointer"
                    >
                      {t('resetVaultBtn')}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          <div className="p-6 overflow-y-auto space-y-6 flex-1">
            <form onSubmit={handleSubmit} className="space-y-4 bg-white/5 p-4 rounded-xl border border-white/5">
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('theme')} className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-2 text-sm focus:border-[var(--accent-gold)] outline-none text-zinc-200" required />
              <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder={t('desc')} rows={3} className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-2 text-sm focus:border-[var(--accent-gold)] outline-none resize-none text-zinc-200" required />
              <div className="flex justify-between items-center">
                <span className="text-[11px] text-zinc-400">{status}</span>
                <button type="submit" className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--accent-gold)] text-black font-semibold text-xs cursor-pointer hover:bg-yellow-500 transition-colors">
                  <Plus className="h-4 w-4" /> {editingId ? t('saveNote') : t('create')}
                </button>
              </div>
            </form>
            <div className="space-y-3">
              {notes.map(n => (
                <div key={n.id} className="p-4 rounded-xl border border-white/5 bg-zinc-900/40 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h4 className="font-bold text-sm text-zinc-200 truncate">{n.title}</h4>
                    <p className="text-xs text-zinc-400 mt-1 whitespace-pre-wrap">{n.content}</p>
                    <span className="text-[9px] text-zinc-500 font-mono block mt-2">{formatDate(n.createdAt)}</span>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => handleEdit(n)} className="p-1.5 rounded hover:bg-white/5 text-zinc-400 hover:text-[var(--accent-gold)]"><Edit3 className="h-3.5 w-3.5" /></button>
                    <button onClick={() => handleDelete(n.id)} className="p-1.5 rounded hover:bg-white/5 text-zinc-400 hover:text-[var(--accent-red)]"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
