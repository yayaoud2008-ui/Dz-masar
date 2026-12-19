import { Lock, ShieldCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { CalligraphyLogo } from '../CalligraphyLogo.tsx';
import { api } from '../../lib/api.ts';
import type { AdminProfile } from '../../types.ts';

interface AdminAuthGateProps {
  setupRequired: boolean;
  onAuthenticated: (admin: AdminProfile) => void;
}

export function AdminAuthGate({ setupRequired, onAuthenticated }: AdminAuthGateProps) {
  const [name, setName] = useState('مدير مسار');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [requiresTotp, setRequiresTotp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (setupRequired) {
        const res = await api.setupAdmin({
          name: name.trim(),
          email: email.trim(),
          password,
        });
        onAuthenticated(res.admin);
      } else {
        const res = await api.loginAdmin({
          email: email.trim(),
          password,
          totpCode: totpCode.trim() || undefined,
        });
        onAuthenticated(res.admin);
      }
    } catch (err) {
      const typed = err as Error & { requiresTotp?: boolean };
      if (typed.requiresTotp) setRequiresTotp(true);
      setError(typed.message || 'تعذر التحقق من البيانات.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 pb-16 pt-28">
      <div className="w-full max-w-md space-y-6 border theme-divider bg-[var(--drop-surface)] p-6 sm:p-8">
        <div className="space-y-2 text-center">
          <CalligraphyLogo text="مسار" size="lg" className="text-[var(--drop-primary)]" />
          <h1 className="text-xl font-black">
            {setupRequired ? 'إعداد حساب المدير الأول' : 'دخول لوحة الإدارة'}
          </h1>
          <p className="text-xs leading-relaxed theme-muted">
            {setupRequired
              ? 'هذه الخطوة تظهر مرة واحدة فقط لحماية لوحة التحكم. اختر بريداً إلكترونياً وكلمة مرور قوية (10 أحرف على الأقل).'
              : 'سجّل الدخول لإدارة القصة والإصدارات والألوان والمنتجات والطلبات.'}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-200"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {setupRequired && (
            <div className="space-y-1.5">
              <label htmlFor="admin-name" className="block text-xs font-bold">
                الاسم
              </label>
              <input
                id="admin-name"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-4 py-3 text-sm focus:border-[var(--drop-primary)] focus:outline-none"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="admin-email" className="block text-xs font-bold">
              البريد الإلكتروني
            </label>
            <input
              id="admin-email"
              type="email"
              dir="ltr"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@masar.dz"
              className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-4 py-3 text-right font-mono text-sm focus:border-[var(--drop-primary)] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="admin-password" className="block text-xs font-bold">
              كلمة المرور
            </label>
            <input
              id="admin-password"
              type="password"
              dir="ltr"
              required
              minLength={setupRequired ? 10 : 1}
              autoComplete={setupRequired ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={setupRequired ? '10 أحرف على الأقل' : '••••••••••'}
              className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-4 py-3 text-right text-sm focus:border-[var(--drop-primary)] focus:outline-none"
            />
          </div>

          {!setupRequired && requiresTotp && (
            <div className="space-y-1.5">
              <label htmlFor="admin-totp" className="block text-xs font-bold text-[var(--drop-primary)]">
                رمز التحقق الثنائي (TOTP 2FA)
              </label>
              <input
                id="admin-totp"
                type="text"
                dir="ltr"
                inputMode="numeric"
                maxLength={6}
                required
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="w-full rounded-sm border border-[var(--drop-primary)] bg-[var(--drop-bg)] px-4 py-3 text-center font-mono text-lg tracking-widest tabular-nums focus:outline-none"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="theme-primary-btn flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm py-3.5 text-sm font-bold disabled:opacity-50"
          >
            {setupRequired ? <ShieldCheck className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
            <span>
              {loading
                ? 'جاري التحقق...'
                : setupRequired
                  ? 'إنشاء حساب المدير والدخول'
                  : 'تسجيل الدخول'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
