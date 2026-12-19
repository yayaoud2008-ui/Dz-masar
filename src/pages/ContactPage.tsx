import { Instagram, MapPin, MessageCircle, Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { CalligraphyLogo } from '../components/CalligraphyLogo.tsx';
import { api } from '../lib/api.ts';
import { formatDzd, ORDER_STATUS_LABELS, type OrderStatus } from '../types.ts';

interface ContactPageProps {
  whatsappPhone: string;
  onOpenPrivacy: () => void;
}

export function ContactPage({ whatsappPhone, onOpenPrivacy }: ContactPageProps) {
  const [orderNumber, setOrderNumber] = useState('');
  const [phoneLast4, setPhoneLast4] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tracked, setTracked] = useState<{
    orderNumber: string;
    productName: string;
    dropName: string;
    size: string;
    wilayaName: string;
    totalDzd: number;
    status: OrderStatus;
    createdAt: string;
  } | null>(null);

  const cleanWa = whatsappPhone.replace(/[^\d]/g, '') || '213550000000';

  const handleTrack = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setTracked(null);
    setLoading(true);
    try {
      const res = await api.trackOrder(orderNumber.trim().toUpperCase(), phoneLast4.trim());
      setTracked(res.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'لم يتم العثور على الطلب.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen px-4 pb-20 pt-28 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-14">
        <div className="space-y-4 border-b theme-divider pb-8">
          <CalligraphyLogo text="مسار" size="lg" className="text-[var(--drop-primary)]" />
          <h1 className="text-3xl font-black sm:text-5xl">تواصل معنا</h1>
          <p className="max-w-xl text-sm leading-relaxed theme-muted sm:text-base">
            نحن قريبون منك دائماً لأي استفسار حول المقاسات أو التوصيل عبر الولايات الـ58 أو متابعة
            حالة طلبك.
          </p>
        </div>

        <div className="grid gap-10 lg:grid-cols-12">
          {/* Contact Channels */}
          <div className="space-y-6 lg:col-span-5">
            <a
              href={`https://wa.me/${cleanWa}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-4 border theme-divider bg-[var(--drop-surface)] p-5 transition-colors hover:border-[var(--drop-primary)]"
            >
              <MessageCircle className="mt-1 h-5 w-5 shrink-0 text-[var(--drop-primary)]" aria-hidden="true" />
              <div>
                <h2 className="font-bold">واتساب المباشر</h2>
                <p className="mt-1 font-mono text-sm theme-muted" dir="ltr">
                  +{cleanWa}
                </p>
              </div>
            </a>

            <div className="flex items-start gap-4 border theme-divider bg-[var(--drop-surface)] p-5">
              <Instagram className="mt-1 h-5 w-5 shrink-0 text-[var(--drop-primary)]" aria-hidden="true" />
              <div>
                <h2 className="font-bold">إنستغرام</h2>
                <p className="mt-1 font-mono text-sm theme-muted" dir="ltr">
                  @masar.dz
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 border theme-divider bg-[var(--drop-surface)] p-5">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-[var(--drop-primary)]" aria-hidden="true" />
              <div>
                <h2 className="font-bold">الاستوديو والتوصيل</h2>
                <p className="mt-1 text-sm leading-relaxed theme-muted">
                  الجزائر العاصمة — شحن يومي إلى جميع الولايات الـ58 مع الدفع عند الاستلام.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenPrivacy}
              className="cursor-pointer text-xs theme-muted underline underline-offset-4 hover:text-[var(--drop-text)]"
            >
              الاطلاع على سياسة خصوصية بيانات العملاء
            </button>
          </div>

          {/* Safe Order Tracker */}
          <div className="border theme-divider bg-[var(--drop-surface)] p-6 sm:p-8 lg:col-span-7">
            <h2 className="text-xl font-bold">تتبع طلبك</h2>
            <p className="mt-1.5 text-sm theme-muted">
              أدخل رقم الطلب وآخر 4 أرقام من رقم هاتفك للتحقق من الحالة بأمان.
            </p>

            <form onSubmit={handleTrack} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="track-num" className="block text-xs font-semibold theme-muted">
                    رقم الطلب
                  </label>
                  <input
                    id="track-num"
                    type="text"
                    dir="ltr"
                    required
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    placeholder="MSR-1001"
                    className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-4 py-3 text-right font-mono text-sm uppercase focus:border-[var(--drop-primary)] focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="track-last4" className="block text-xs font-semibold theme-muted">
                    آخر 4 أرقام من الهاتف
                  </label>
                  <input
                    id="track-last4"
                    type="text"
                    dir="ltr"
                    inputMode="numeric"
                    maxLength={4}
                    required
                    value={phoneLast4}
                    onChange={(e) => setPhoneLast4(e.target.value.replace(/\D/g, ''))}
                    placeholder="8934"
                    className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-4 py-3 text-right font-mono text-sm tabular-nums focus:border-[var(--drop-primary)] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="theme-primary-btn inline-flex cursor-pointer items-center gap-2 rounded-sm px-6 py-3 text-sm font-bold disabled:opacity-50"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>{loading ? 'جاري البحث...' : 'تحقق من الحالة'}</span>
              </button>
            </form>

            {error && (
              <p role="alert" className="mt-5 text-sm text-red-300">
                {error}
              </p>
            )}

            {tracked && (
              <div className="mt-6 space-y-2 border-t theme-divider pt-5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[var(--drop-primary)]">
                    {tracked.orderNumber}
                  </span>
                  <span className="font-semibold text-[var(--drop-primary)]">
                    {ORDER_STATUS_LABELS[tracked.status]}
                  </span>
                </div>
                <p className="font-bold">{tracked.productName}</p>
                <p className="text-xs theme-muted">
                  {tracked.dropName} · مقاس {tracked.size} · {tracked.wilayaName} ·{' '}
                  <span className="font-mono tabular-nums">{formatDzd(tracked.totalDzd)}</span>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
