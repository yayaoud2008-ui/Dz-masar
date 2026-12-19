import { ShieldCheck, ShieldOff } from 'lucide-react';
import { useState } from 'react';
import { api } from '../../lib/api.ts';
import type { AuditLog } from '../../types.ts';

interface AdminSecurityTabProps {
  totpEnabled: boolean;
  auditLogs: AuditLog[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function AdminSecurityTab({
  totpEnabled,
  auditLogs,
  onRefresh,
  onNotify,
}: AdminSecurityTabProps) {
  const [setupSecret, setSetupSecret] = useState<string | null>(null);
  const [otpauthUrl, setOtpauthUrl] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);

  const handleInitTotp = async () => {
    setBusy(true);
    try {
      const res = await api.initTotp();
      setSetupSecret(res.secret);
      setOtpauthUrl(res.otpauthUrl);
      onNotify('أضف المفتاح السري إلى تطبيق المصادقة ثم أدخل الرمز المكون من 6 أرقام.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'تعذر بدء إعداد 2FA.', true);
    } finally {
      setBusy(false);
    }
  };

  const handleEnableTotp = async () => {
    setBusy(true);
    try {
      await api.enableTotp(code.trim());
      setSetupSecret(null);
      setOtpauthUrl(null);
      setCode('');
      await onRefresh();
      onNotify('تم تفعيل المصادقة الثنائية بنجاح.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'الرمز غير صحيح.', true);
    } finally {
      setBusy(false);
    }
  };

  const handleDisableTotp = async () => {
    setBusy(true);
    try {
      await api.disableTotp();
      await onRefresh();
      onNotify('تم تعطيل المصادقة الثنائية.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'تعذر تعطيل 2FA.', true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* TOTP 2FA Panel */}
      <div className="space-y-4 border theme-divider bg-[var(--drop-surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-black">المصادقة الثنائية (TOTP 2FA)</h2>
            <p className="text-xs theme-muted">
              طبقة حماية إضافية لحساب المدير باستخدام تطبيقات المصادقة القياسية (RFC 6238).
            </p>
          </div>
          <span
            className={`text-xs font-bold ${
              totpEnabled ? 'text-[var(--drop-primary)]' : 'theme-muted'
            }`}
          >
            {totpEnabled ? 'مفعّلة' : 'غير مفعّلة'}
          </span>
        </div>

        {!totpEnabled && !setupSecret && (
          <button
            type="button"
            disabled={busy}
            onClick={handleInitTotp}
            className="theme-primary-btn inline-flex cursor-pointer items-center gap-2 rounded-sm px-4 py-2.5 text-xs font-bold"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>تفعيل المصادقة الثنائية</span>
          </button>
        )}

        {setupSecret && (
          <div className="space-y-4 border-t theme-divider pt-4">
            <div className="space-y-1 text-xs">
              <p className="theme-muted">المفتاح السري (Base32):</p>
              <code
                dir="ltr"
                className="block select-all border theme-divider bg-[var(--drop-bg)] px-3 py-2 font-mono text-sm text-[var(--drop-primary)]"
              >
                {setupSecret}
              </code>
              {otpauthUrl && (
                <p className="pt-1 text-[11px] theme-muted break-all" dir="ltr">
                  {otpauthUrl}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                dir="ltr"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                placeholder="رمز 6 أرقام"
                className="w-40 rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2 text-center font-mono text-sm tabular-nums"
              />
              <button
                type="button"
                disabled={busy || code.length !== 6}
                onClick={handleEnableTotp}
                className="theme-primary-btn cursor-pointer rounded-sm px-5 py-2 text-xs font-bold disabled:opacity-45"
              >
                تأكيد التفعيل
              </button>
            </div>
          </div>
        )}

        {totpEnabled && (
          <button
            type="button"
            disabled={busy}
            onClick={handleDisableTotp}
            className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-red-500/35 px-4 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/15"
          >
            <ShieldOff className="h-4 w-4" />
            <span>تعطيل المصادقة الثنائية</span>
          </button>
        )}
      </div>

      {/* Audit Logs */}
      <div className="space-y-3">
        <h3 className="text-lg font-black">سجل عمليات الإدارة (Audit Log)</h3>
        <div className="overflow-x-auto border theme-divider">
          <table className="w-full min-w-[680px] border-collapse text-right text-xs">
            <thead className="border-b theme-divider bg-[var(--drop-surface)] theme-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">التاريخ</th>
                <th className="px-4 py-3 font-semibold">المنفّذ</th>
                <th className="px-4 py-3 font-semibold">العملية</th>
                <th className="px-4 py-3 font-semibold">التفاصيل</th>
              </tr>
            </thead>
            <tbody className="divide-y theme-divider">
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums theme-muted" dir="ltr">
                    {new Date(log.createdAt).toLocaleString('en-GB', {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    })}
                  </td>
                  <td className="px-4 py-3 font-semibold">{log.actorName}</td>
                  <td className="px-4 py-3 font-mono text-[var(--drop-primary)]">{log.action}</td>
                  <td className="px-4 py-3">{log.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
