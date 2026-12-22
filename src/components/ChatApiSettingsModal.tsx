import React, { useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Languages,
  Lock,
  MessageCircle,
  Save,
  ShieldCheck,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { useI18n } from '../i18n';
import { apiFetch } from '../lib/api';
import type { ApiKeysStatus, UserProfile } from '../types/jivlaw';

export type ApiConnectionHealth = 'active' | 'failed' | 'disconnected';

interface ChatApiSettingsModalProps {
  open: boolean;
  onClose: () => void;
  currentUser: UserProfile | null;
  onRequireAuth: () => void;
  apiStatus: ApiKeysStatus | null;
  fonnteHealth: ApiConnectionHealth;
  translatorHealth: ApiConnectionHealth;
  onStatusUpdated: (next: ApiKeysStatus) => void;
  onFonnteHealthChange: (next: ApiConnectionHealth) => void;
  onTranslatorHealthChange: (next: ApiConnectionHealth) => void;
}

export const ChatApiSettingsModal: React.FC<ChatApiSettingsModalProps> = ({
  open,
  onClose,
  currentUser,
  onRequireAuth,
  apiStatus,
  fonnteHealth,
  translatorHealth,
  onStatusUpdated,
  onFonnteHealthChange,
  onTranslatorHealthChange,
}) => {
  const { t, fmt, translateError } = useI18n();

  const [fonnteInput, setFonnteInput] = useState('');
  const [translatorInput, setTranslatorInput] = useState('');
  const [showFonnte, setShowFonnte] = useState(false);
  const [showTranslator, setShowTranslator] = useState(false);

  const [savingFonnte, setSavingFonnte] = useState(false);
  const [deletingFonnte, setDeletingFonnte] = useState(false);
  const [testingFonnte, setTestingFonnte] = useState(false);
  const [fonnteFeedback, setFonnteFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [savingTranslator, setSavingTranslator] = useState(false);
  const [deletingTranslator, setDeletingTranslator] = useState(false);
  const [testingTranslator, setTestingTranslator] = useState(false);
  const [translatorFeedback, setTranslatorFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!open) {
      setFonnteInput('');
      setTranslatorInput('');
      setShowFonnte(false);
      setShowTranslator(false);
      setFonnteFeedback(null);
      setTranslatorFeedback(null);
    }
  }, [open]);

  if (!open || !currentUser?.isAdmin) return null;

  const renderHealthBadge = (health: ApiConnectionHealth) => {
    if (health === 'active') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-200 border border-emerald-400/35">
          <CheckCircle2 className="w-3.5 h-3.5" />
          {t.inboxApi.statusActive}
        </span>
      );
    }
    if (health === 'failed') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-500/20 text-rose-200 border border-rose-400/35">
          <XCircle className="w-3.5 h-3.5" />
          {t.inboxApi.statusFailed}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-500/20 text-slate-300 border border-white/15">
        <Activity className="w-3.5 h-3.5 opacity-75" />
        {t.inboxApi.statusDisconnected}
      </span>
    );
  };

  const handleSaveFonnte = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = fonnteInput.trim();
    if (!cleaned) {
      setFonnteFeedback({ type: 'error', text: t.inboxApi.emptyTokenError });
      return;
    }
    const wasConfigured = Boolean(apiStatus?.fonnteConfigured);
    setSavingFonnte(true);
    setFonnteFeedback(null);
    try {
      const res = await apiFetch<{ ok: boolean; message?: string; apiKeys: ApiKeysStatus }>(
        '/api/settings/api-keys',
        {
          method: 'PATCH',
          body: JSON.stringify({ fonnteToken: cleaned }),
        }
      );
      onStatusUpdated(res.apiKeys);
      onFonnteHealthChange('active');
      setFonnteInput('');
      setShowFonnte(false);
      setFonnteFeedback({
        type: 'success',
        text: res.message ? translateError(res.message) : wasConfigured ? t.inboxApi.updatedSuccess : t.inboxApi.savedSuccess,
      });
    } catch (err) {
      onFonnteHealthChange('failed');
      setFonnteFeedback({
        type: 'error',
        text: err instanceof Error ? translateError(err.message) : t.inboxApi.testFailedFallback,
      });
    } finally {
      setSavingFonnte(false);
    }
  };

  const handleDeleteFonnte = async () => {
    setDeletingFonnte(true);
    setFonnteFeedback(null);
    try {
      const res = await apiFetch<{ ok: boolean; apiKeys: ApiKeysStatus }>(
        '/api/settings/api-keys?target=fonnte',
        { method: 'DELETE' }
      );
      onStatusUpdated(res.apiKeys);
      onFonnteHealthChange(res.apiKeys.fonnteConfigured ? 'active' : 'disconnected');
      setFonnteInput('');
      setShowFonnte(false);
      setFonnteFeedback({ type: 'success', text: t.inboxApi.deletedSuccess });
    } catch (err) {
      setFonnteFeedback({
        type: 'error',
        text: err instanceof Error ? translateError(err.message) : t.inboxApi.testFailedFallback,
      });
    } finally {
      setDeletingFonnte(false);
    }
  };

  const handleTestFonnte = async () => {
    setTestingFonnte(true);
    setFonnteFeedback(null);
    try {
      const entered = fonnteInput.trim();
      const res = await apiFetch<{ ok: boolean; connected?: boolean; message?: string }>(
        '/api/integrations/fonnte/test',
        {
          method: 'POST',
          body: JSON.stringify(entered ? { token: entered } : {}),
        }
      );
      onFonnteHealthChange('active');
      setFonnteFeedback({
        type: 'success',
        text: res.message ? translateError(res.message) : t.inboxApi.testSuccessFallback,
      });
    } catch (err) {
      onFonnteHealthChange('failed');
      setFonnteFeedback({
        type: 'error',
        text: err instanceof Error ? translateError(err.message) : t.inboxApi.testFailedFallback,
      });
    } finally {
      setTestingFonnte(false);
    }
  };

  const handleSaveTranslator = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = translatorInput.trim();
    if (!cleaned) {
      setTranslatorFeedback({ type: 'error', text: t.inboxApi.emptyKeyError });
      return;
    }
    const wasConfigured = Boolean(apiStatus?.translatorConfigured);
    setSavingTranslator(true);
    setTranslatorFeedback(null);
    try {
      const res = await apiFetch<{ ok: boolean; apiKeys: ApiKeysStatus }>('/api/settings/api-keys', {
        method: 'PATCH',
        body: JSON.stringify({ translatorApiKey: cleaned }),
      });
      onStatusUpdated(res.apiKeys);
      onTranslatorHealthChange('active');
      setTranslatorInput('');
      setShowTranslator(false);
      setTranslatorFeedback({
        type: 'success',
        text: wasConfigured ? t.inboxApi.updatedSuccess : t.inboxApi.savedSuccess,
      });
    } catch (err) {
      setTranslatorFeedback({
        type: 'error',
        text: err instanceof Error ? translateError(err.message) : t.inboxApi.testFailedFallback,
      });
    } finally {
      setSavingTranslator(false);
    }
  };

  const handleDeleteTranslator = async () => {
    setDeletingTranslator(true);
    setTranslatorFeedback(null);
    try {
      const res = await apiFetch<{ ok: boolean; apiKeys: ApiKeysStatus }>(
        '/api/settings/api-keys?target=translator',
        { method: 'DELETE' }
      );
      onStatusUpdated(res.apiKeys);
      onTranslatorHealthChange(res.apiKeys.translatorConfigured ? 'active' : 'disconnected');
      setTranslatorInput('');
      setShowTranslator(false);
      setTranslatorFeedback({ type: 'success', text: t.inboxApi.deletedSuccess });
    } catch (err) {
      setTranslatorFeedback({
        type: 'error',
        text: err instanceof Error ? translateError(err.message) : t.inboxApi.testFailedFallback,
      });
    } finally {
      setDeletingTranslator(false);
    }
  };

  const handleTestTranslator = async () => {
    setTestingTranslator(true);
    setTranslatorFeedback(null);
    try {
      const entered = translatorInput.trim();
      const res = await apiFetch<{ ok: boolean; connected?: boolean; message?: string }>(
        '/api/integrations/translate/test',
        {
          method: 'POST',
          body: JSON.stringify(entered ? { apiKey: entered } : {}),
        }
      );
      onTranslatorHealthChange('active');
      setTranslatorFeedback({
        type: 'success',
        text: res.message ? translateError(res.message) : t.inboxApi.testSuccessFallback,
      });
    } catch (err) {
      onTranslatorHealthChange('failed');
      setTranslatorFeedback({
        type: 'error',
        text: err instanceof Error ? translateError(err.message) : t.inboxApi.testFailedFallback,
      });
    } finally {
      setTestingTranslator(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-end sm:items-center justify-center p-2 sm:p-4 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={t.inboxApi.modalTitle}
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[calc(var(--jivlaw-vvh,100dvh)-1rem)] sm:max-h-[min(88dvh,calc(var(--jivlaw-vvh,100dvh)-2rem))] rounded-3xl holo-glass holo-border flex flex-col overflow-hidden text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Pinned Header */}
        <div className="shrink-0 flex items-start justify-between gap-3 px-5 pt-5 pb-3 sm:px-6 sm:pt-6 border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-2xl crystal-btn text-slate-950 flex items-center justify-center shrink-0">
              <KeyRound className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-lg font-bold text-white truncate">
                {t.inboxApi.modalTitle}
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">{t.inboxApi.modalSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.inboxApi.closeAria}
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Modal Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y px-5 py-4 pb-8 sm:px-6 space-y-4">

        {/* Security Notice */}
        <div className="rounded-2xl bg-cyan-500/10 border border-cyan-400/25 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-cyan-100">
          <ShieldCheck className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
          <p className="leading-relaxed">{t.inboxApi.securityNote}</p>
        </div>

        {!currentUser ? (
          <div className="rounded-2xl bg-white/5 border border-white/10 p-5 text-center space-y-3">
            <Lock className="w-8 h-8 text-cyan-300 mx-auto" />
            <p className="text-xs text-slate-200 leading-relaxed">{t.inboxApi.loginRequiredDesc}</p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onRequireAuth();
              }}
              className="min-h-[44px] px-5 rounded-xl crystal-btn text-xs font-bold text-slate-950"
            >
              {t.inboxApi.loginRequiredBtn}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Section 1: Fonnte WhatsApp API */}
            <form
              onSubmit={handleSaveFonnte}
              className="rounded-2xl bg-white/5 border border-white/12 p-4 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                    <MessageCircle className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-white">{t.inboxApi.fonnteTitle}</h4>
                    <p className="text-[11px] text-slate-300 mt-0.5">{t.inboxApi.fonnteDesc}</p>
                  </div>
                </div>
                {renderHealthBadge(fonnteHealth)}
              </div>

              {apiStatus?.fonnteConfigured && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-950/45 border border-white/10 px-3 py-2 text-[11px] text-slate-200">
                  <span className="font-mono">
                    {fmt(t.inboxApi.maskedLabel, { masked: apiStatus.fonnteMasked })}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-cyan-200">
                    {apiStatus.fonnteSource === 'saved'
                      ? t.inboxApi.sourceSavedBadge
                      : t.inboxApi.sourceEnvBadge}
                  </span>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-medium text-slate-300 mb-1.5">
                  {t.inboxApi.fonnteInputLabel}
                </label>
                <div className="relative">
                  <input
                    type={showFonnte ? 'text' : 'password'}
                    autoComplete="off"
                    spellCheck={false}
                    value={fonnteInput}
                    onChange={(e) => setFonnteInput(e.target.value)}
                    placeholder={t.inboxApi.fonntePlaceholder}
                    className="w-full min-h-[44px] rounded-xl bg-slate-950/55 border border-white/15 px-3.5 pe-11 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-300/60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowFonnte((s) => !s)}
                    aria-label={showFonnte ? t.inboxApi.hideAria : t.inboxApi.showAria}
                    className="absolute inset-y-0 end-0 px-3 text-slate-300 hover:text-white flex items-center"
                  >
                    {showFonnte ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <button
                  type="submit"
                  disabled={savingFonnte || deletingFonnte}
                  className="min-h-[40px] px-4 rounded-xl crystal-btn text-xs font-bold text-slate-950 inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" />
                  {savingFonnte
                    ? t.inboxApi.savingBtn
                    : apiStatus?.fonnteConfigured
                      ? t.inboxApi.updateBtn
                      : t.inboxApi.saveBtn}
                </button>

                <button
                  type="button"
                  onClick={handleTestFonnte}
                  disabled={testingFonnte}
                  className="min-h-[40px] px-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  <Activity className="w-3.5 h-3.5 text-emerald-300" />
                  {testingFonnte ? t.inboxApi.testingBtn : t.inboxApi.testFonnteBtn}
                </button>

                {apiStatus?.fonnteSource === 'saved' && (
                  <button
                    type="button"
                    onClick={handleDeleteFonnte}
                    disabled={deletingFonnte || savingFonnte}
                    className="min-h-[40px] px-3.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/30 text-xs font-semibold text-rose-200 inline-flex items-center gap-1.5 disabled:opacity-60"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {deletingFonnte ? t.inboxApi.deletingBtn : t.inboxApi.deleteBtn}
                  </button>
                )}
              </div>

              {fonnteFeedback && (
                <p
                  className={`rounded-xl px-3 py-2 text-xs font-medium ${
                    fonnteFeedback.type === 'success'
                      ? 'bg-emerald-500/15 border border-emerald-400/30 text-emerald-200'
                      : 'bg-rose-500/15 border border-rose-400/30 text-rose-200'
                  }`}
                >
                  {fonnteFeedback.text}
                </p>
              )}
            </form>

            {/* Section 2: Google Translator / Translation API */}
            <form
              onSubmit={handleSaveTranslator}
              className="rounded-2xl bg-white/5 border border-white/12 p-4 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-cyan-500/20 text-cyan-300 flex items-center justify-center shrink-0">
                    <Languages className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-white">
                      {t.inboxApi.translatorTitle}
                    </h4>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      {t.inboxApi.translatorDesc}
                    </p>
                  </div>
                </div>
                {renderHealthBadge(translatorHealth)}
              </div>

              {apiStatus?.translatorConfigured && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-950/45 border border-white/10 px-3 py-2 text-[11px] text-slate-200">
                  <span className="font-mono">
                    {fmt(t.inboxApi.maskedLabel, { masked: apiStatus.translatorMasked })}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-cyan-200">
                    {apiStatus.translatorSource === 'saved'
                      ? t.inboxApi.sourceSavedBadge
                      : t.inboxApi.sourceEnvBadge}
                  </span>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-medium text-slate-300 mb-1.5">
                  {t.inboxApi.translatorInputLabel}
                </label>
                <div className="relative">
                  <input
                    type={showTranslator ? 'text' : 'password'}
                    autoComplete="off"
                    spellCheck={false}
                    value={translatorInput}
                    onChange={(e) => setTranslatorInput(e.target.value)}
                    placeholder={t.inboxApi.translatorPlaceholder}
                    className="w-full min-h-[44px] rounded-xl bg-slate-950/55 border border-white/15 px-3.5 pe-11 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-300/60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowTranslator((s) => !s)}
                    aria-label={showTranslator ? t.inboxApi.hideAria : t.inboxApi.showAria}
                    className="absolute inset-y-0 end-0 px-3 text-slate-300 hover:text-white flex items-center"
                  >
                    {showTranslator ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <button
                  type="submit"
                  disabled={savingTranslator || deletingTranslator}
                  className="min-h-[40px] px-4 rounded-xl crystal-btn text-xs font-bold text-slate-950 inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" />
                  {savingTranslator
                    ? t.inboxApi.savingBtn
                    : apiStatus?.translatorConfigured
                      ? t.inboxApi.updateBtn
                      : t.inboxApi.saveBtn}
                </button>

                <button
                  type="button"
                  onClick={handleTestTranslator}
                  disabled={testingTranslator}
                  className="min-h-[40px] px-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  <Activity className="w-3.5 h-3.5 text-cyan-300" />
                  {testingTranslator ? t.inboxApi.testingBtn : t.inboxApi.testTranslatorBtn}
                </button>

                {apiStatus?.translatorConfigured && apiStatus.translatorSource === 'saved' && (
                  <button
                    type="button"
                    onClick={handleDeleteTranslator}
                    disabled={deletingTranslator || savingTranslator}
                    className="min-h-[40px] px-3.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/30 text-xs font-semibold text-rose-200 inline-flex items-center gap-1.5 disabled:opacity-60"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {deletingTranslator ? t.inboxApi.deletingBtn : t.inboxApi.deleteBtn}
                  </button>
                )}
              </div>

              {translatorFeedback && (
                <p
                  className={`rounded-xl px-3 py-2 text-xs font-medium ${
                    translatorFeedback.type === 'success'
                      ? 'bg-emerald-500/15 border border-emerald-400/30 text-emerald-200'
                      : 'bg-rose-500/15 border border-rose-400/30 text-rose-200'
                  }`}
                >
                  {translatorFeedback.text}
                </p>
              )}
            </form>
          </div>
        )}
        </div>
      </div>
    </div>
  );
};
