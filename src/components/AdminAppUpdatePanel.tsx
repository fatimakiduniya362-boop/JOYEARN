import React, { useEffect, useState } from 'react';
import { Download, RefreshCw, Save, CheckCircle2, AlertTriangle, ExternalLink } from 'lucide-react';
import {
  APP_PACKAGE_ID,
  APP_VERSION,
  APP_VERSION_CODE,
  PLAY_STORE_UPDATE_URL,
} from '../config/appVersion';
import {
  AppUpdateConfig,
  checkForAppUpdate,
  openPlayStoreUpdate,
  resetDismissedUpdateVersion,
  saveAppUpdateConfig,
  UpdatePriority,
} from '../services/appUpdateService';
import { soundService } from '../services/soundService';

interface AdminAppUpdatePanelProps {
  adminEmail: string;
}

export const AdminAppUpdatePanel: React.FC<AdminAppUpdatePanelProps> = ({ adminEmail }) => {
  const [isActive, setIsActive] = useState(false);
  const [latestVersion, setLatestVersion] = useState(APP_VERSION);
  const [latestVersionCode, setLatestVersionCode] = useState(APP_VERSION_CODE);
  const [minimumSupportedVersion, setMinimumSupportedVersion] = useState('');
  const [updatePriority, setUpdatePriority] = useState<UpdatePriority>('optional');
  const [releaseTitle, setReleaseTitle] = useState('New JoyEarn Update Available!');
  const [releaseMessage, setReleaseMessage] = useState(
    'A newer version of JoyEarn is available on Google Play with reliability, wallet verification, and performance updates.'
  );
  const [changelogText, setChangelogText] = useState(
    'Improved AdMob ad recovery & reliability\nClear verified reward & withdrawal tracking\nBug fixes & performance enhancements'
  );
  const [releaseDate, setReleaseDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadCurrent = async () => {
    setLoading(true);
    setError(null);
    try {
      const evaluation = await checkForAppUpdate({ forceServer: true });
      if (evaluation.hasUpdate || evaluation.source === 'firestore') {
        setIsActive(evaluation.hasUpdate);
        setLatestVersion(evaluation.latestVersion);
        setLatestVersionCode(evaluation.latestVersionCode);
        setUpdatePriority(evaluation.updatePriority);
        if (evaluation.releaseTitle && evaluation.releaseTitle !== 'JoyEarn is Up to Date') {
          setReleaseTitle(evaluation.releaseTitle);
        }
        if (evaluation.releaseMessage) {
          setReleaseMessage(evaluation.releaseMessage);
        }
        if (evaluation.changelog.length > 0) {
          setChangelogText(evaluation.changelog.join('\n'));
        }
        if (evaluation.releaseDate) {
          setReleaseDate(evaluation.releaseDate);
        }
      }
    } catch (e: any) {
      setError(e?.message || 'Unable to fetch /config/app_update right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCurrent();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    setError(null);
    try {
      const changelog = changelogText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      const payload: AppUpdateConfig = {
        isActive,
        latestVersion: latestVersion.trim(),
        latestVersionCode: Math.max(1, Number(latestVersionCode) || APP_VERSION_CODE),
        minimumSupportedVersion: minimumSupportedVersion.trim() || undefined,
        updatePriority,
        releaseTitle: releaseTitle.trim() || 'New JoyEarn Update Available!',
        releaseMessage: releaseMessage.trim(),
        changelog,
        releaseDate: releaseDate.trim() || new Date().toISOString().slice(0, 10),
        playStoreUrl: PLAY_STORE_UPDATE_URL,
      };

      const saved = await saveAppUpdateConfig(payload, adminEmail);
      soundService.playFanfare();
      setNotice(
        saved.isActive
          ? `Published v${saved.latestVersion} (${saved.updatePriority}) update prompt to /config/app_update.`
          : 'Saved update config (banner disabled).'
      );
    } catch (err: any) {
      setError(err?.message || 'Failed to publish update metadata.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4 space-y-4 text-xs text-white">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-700">
        <div>
          <h4 className="font-black text-sm flex items-center gap-2">
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Play Store Update Notification Control</span>
          </h4>
          <p className="text-[11px] text-slate-400">
            Current client build: <strong className="text-emerald-300">v{APP_VERSION}</strong> (code {APP_VERSION_CODE}) • Package{' '}
            <code className="text-sky-300">{APP_PACKAGE_ID}</code>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openPlayStoreUpdate(PLAY_STORE_UPDATE_URL)}
            className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 font-bold text-[11px] flex items-center gap-1"
          >
            <span>Play Store</span>
            <ExternalLink className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => void loadCurrent()}
            disabled={loading}
            className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[11px] flex items-center gap-1"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
            <span>Reload</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="p-2.5 rounded-xl bg-emerald-950/70 border border-emerald-600 text-emerald-200 flex items-center gap-2 font-bold">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div className="p-2.5 rounded-xl bg-rose-950/70 border border-rose-600 text-rose-200 flex items-center gap-2 font-bold">
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-3 bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800">
        <div className="flex items-center justify-between">
          <div>
            <span className="font-black text-white block">Update Notification Active</span>
            <span className="text-[10px] text-slate-400">
              Prompts users on versions older than Latest Version via Firestore <code>/config/app_update</code>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsActive((v) => !v)}
            className={`px-3 py-1.5 rounded-xl font-black text-xs ${
              isActive ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400'
            }`}
          >
            {isActive ? 'ENABLED' : 'DISABLED'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Latest Version</label>
            <input
              type="text"
              value={latestVersion}
              onChange={(e) => setLatestVersion(e.target.value)}
              placeholder="1.2.2"
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono"
              required
            />
          </div>
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Latest Version Code</label>
            <input
              type="number"
              min={1}
              value={latestVersionCode}
              onChange={(e) => setLatestVersionCode(parseInt(e.target.value, 10) || 1)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono"
              required
            />
          </div>
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Priority</label>
            <select
              value={updatePriority}
              onChange={(e) => setUpdatePriority(e.target.value as UpdatePriority)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-bold"
            >
              <option value="optional">Optional (Dismissible)</option>
              <option value="critical">Critical (Mandatory)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
              Minimum Supported Version (Optional)
            </label>
            <input
              type="text"
              value={minimumSupportedVersion}
              onChange={(e) => setMinimumSupportedVersion(e.target.value)}
              placeholder="e.g. 1.2.0"
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Release Date</label>
            <input
              type="date"
              value={releaseDate}
              onChange={(e) => setReleaseDate(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono"
            />
          </div>
        </div>

        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Release Title</label>
          <input
            type="text"
            value={releaseTitle}
            onChange={(e) => setReleaseTitle(e.target.value)}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
          />
        </div>

        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Release Message</label>
          <textarea
            rows={2}
            value={releaseMessage}
            onChange={(e) => setReleaseMessage(e.target.value)}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
          />
        </div>

        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
            Changelog Highlights (One per line)
          </label>
          <textarea
            rows={3}
            value={changelogText}
            onChange={(e) => setChangelogText(e.target.value)}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              resetDismissedUpdateVersion();
              setNotice('Cleared local dismissed update cache on this device.');
            }}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-[11px]"
          >
            Reset Local Dismissal
          </button>

          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-xs flex items-center gap-1.5 tap-bounce"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Publishing...' : 'Publish Update Config'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
