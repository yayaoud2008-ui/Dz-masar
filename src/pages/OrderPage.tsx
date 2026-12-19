import { ArrowRight, Lock, PackageCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { api } from '../lib/api.ts';
import {
  formatDzd,
  SIZES,
  type Drop,
  type Order,
  type Product,
  type SizeCode,
  type Wilaya,
} from '../types.ts';

interface OrderPageProps {
  product: Product;
  drop: Drop;
  wilayas: Wilaya[];
  initialSize?: SizeCode;
  onBackToProduct: () => void;
  onOrderConfirmed: (order: Order, whatsappPhone: string) => void;
  onOpenPrivacy: () => void;
}

export function OrderPage({
  product,
  drop,
  wilayas,
  initialSize,
  onBackToProduct,
  onOrderConfirmed,
  onOpenPrivacy,
}: OrderPageProps) {
  const defaultSize =
    initialSize && (product.stock[initialSize] ?? 0) > 0
      ? initialSize
      : SIZES.find((s) => (product.stock[s] ?? 0) > 0) ?? 'M';

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [wilayaCode, setWilayaCode] = useState<number>(16); // Alger default
  const [address, setAddress] = useState('');
  const [size, setSize] = useState<SizeCode>(defaultSize);
  // Anti-bot honeypot field
  const [website, setWebsite] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedWilaya = wilayas.find((w) => w.code === wilayaCode);
  const shippingFee = selectedWilaya?.shippingFeeDzd ?? 0;
  const totalPreview = product.priceDzd + shippingFee;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanPhone = phone.replace(/[\s-]/g, '');
    if (!/^(05|06|07)\d{8}$/.test(cleanPhone)) {
      setError('يرجى إدخال رقم هاتف جزائري صحيح يبدأ بـ 05 أو 06 أو 07 ومتبوع بـ 8 أرقام.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await api.createOrder({
        customerName: customerName.trim(),
        phone: cleanPhone,
        wilayaCode,
        address: address.trim(),
        productId: product.id,
        size,
        website,
      });
      onOrderConfirmed(result.order, result.whatsappPhone);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تسجيل الطلب، يرجى المحاولة لاحقاً.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pt-16">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <button
          type="button"
          onClick={onBackToProduct}
          className="mb-8 inline-flex cursor-pointer items-center gap-2 text-xs font-semibold theme-muted transition-colors hover:text-[var(--drop-primary)] sm:text-sm"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          <span>العودة إلى القطعة</span>
        </button>

        <div className="mb-10 space-y-2 border-b theme-divider pb-6">
          <p className="text-xs font-semibold text-[var(--drop-primary)]">إتمام الطلب · الدفع عند الاستلام</p>
          <h1 className="text-3xl font-black sm:text-4xl">تأكيد طلبك</h1>
          <p className="text-sm theme-muted">
            كل طلب يشمل قطعة واحدة فقط للحفاظ على أقل تكلفة شحن ممكنة عبر جميع الولايات الـ58.
          </p>
        </div>

        <div className="grid gap-10 lg:grid-cols-12">
          {/* ORDER FORM */}
          <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-7" noValidate>
            {error && (
              <div
                role="alert"
                className="border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
              >
                {error}
              </div>
            )}

            {/* Honeypot hidden input (invisible to real shoppers) */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="order-website">Website</label>
              <input
                id="order-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="customerName" className="block text-sm font-bold">
                الاسم الكامل
              </label>
              <input
                id="customerName"
                type="text"
                required
                minLength={3}
                maxLength={100}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="مثال: كريم بن علي"
                className="w-full rounded-sm border theme-divider bg-[var(--drop-surface)] px-4 py-3.5 text-sm text-[var(--drop-text)] placeholder:opacity-45 focus:border-[var(--drop-primary)] focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="phone" className="block text-sm font-bold">
                رقم الهاتف الجزائري (05 / 06 / 07)
              </label>
              <input
                id="phone"
                type="tel"
                dir="ltr"
                required
                inputMode="numeric"
                maxLength={14}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0550123456"
                className="w-full rounded-sm border theme-divider bg-[var(--drop-surface)] px-4 py-3.5 text-right font-mono text-sm tabular-nums text-[var(--drop-text)] placeholder:opacity-45 focus:border-[var(--drop-primary)] focus:outline-none"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="wilaya" className="block text-sm font-bold">
                  الولاية (58 ولاية)
                </label>
                <select
                  id="wilaya"
                  value={wilayaCode}
                  onChange={(e) => setWilayaCode(Number(e.target.value))}
                  className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-4 py-3.5 text-sm text-[var(--drop-text)] focus:border-[var(--drop-primary)] focus:outline-none"
                >
                  {wilayas.map((w) => (
                    <option key={w.code} value={w.code}>
                      {String(w.code).padStart(2, '0')} - {w.nameAr} ({w.shippingFeeDzd} د.ج)
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor="size" className="block text-sm font-bold">
                  المقاس
                </label>
                <select
                  id="size"
                  value={size}
                  onChange={(e) => setSize(e.target.value as SizeCode)}
                  className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-4 py-3.5 font-mono text-sm text-[var(--drop-text)] focus:border-[var(--drop-primary)] focus:outline-none"
                >
                  {SIZES.map((s) => {
                    const qty = product.stock[s] ?? 0;
                    return (
                      <option key={s} value={s} disabled={qty <= 0}>
                        {s} {qty <= 0 ? '(نفد)' : qty <= 2 ? `(متبقي ${qty})` : '(متوفر)'}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="address" className="block text-sm font-bold">
                العنوان الكامل / البلدية
              </label>
              <textarea
                id="address"
                required
                minLength={6}
                maxLength={240}
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="البلدية، الحي، الشارع أو نقطة دالة قريبة..."
                className="w-full rounded-sm border theme-divider bg-[var(--drop-surface)] px-4 py-3.5 text-sm text-[var(--drop-text)] placeholder:opacity-45 focus:border-[var(--drop-primary)] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="theme-primary-btn w-full cursor-pointer rounded-sm py-4 text-base font-bold disabled:opacity-50"
            >
              {submitting ? 'جاري تسجيل الطلب...' : `تأكيد الطلب — ${formatDzd(totalPreview)}`}
            </button>

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs theme-muted">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-[var(--drop-primary)]" aria-hidden="true" />
                <span>الأسعار والتوصيل تُحتسب تلقائياً على الخادم</span>
              </span>
              <button
                type="button"
                onClick={onOpenPrivacy}
                className="cursor-pointer underline decoration-[var(--drop-border)] underline-offset-4 hover:text-[var(--drop-text)]"
              >
                سياسة الخصوصية
              </button>
            </div>
          </form>

          {/* SERVER-MATCHED SUMMARY */}
          <aside className="lg:col-span-5">
            <div className="space-y-6 border theme-divider bg-[var(--drop-surface)] p-6">
              <div className="flex gap-4 border-b theme-divider pb-5">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="h-24 w-20 shrink-0 border theme-divider object-cover"
                />
                <div className="space-y-1.5">
                  <p className="font-calligraphy text-base text-[var(--drop-primary)]">
                    {drop.fullTitle}
                  </p>
                  <h2 className="text-base font-bold leading-snug">{product.name}</h2>
                  <p className="text-xs theme-muted">
                    المقاس: <span className="font-mono font-semibold text-[var(--drop-text)]">{size}</span>
                    {' · '}
                    الكمية: <span className="font-semibold text-[var(--drop-text)]">قطعة واحدة (ثابت)</span>
                  </p>
                </div>
              </div>

              <dl className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="theme-muted">سعر القطعة</dt>
                  <dd className="font-mono tabular-nums">{formatDzd(product.priceDzd)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="theme-muted">
                    التوصيل ({selectedWilaya?.nameAr ?? '—'})
                  </dt>
                  <dd className="font-mono tabular-nums">{formatDzd(shippingFee)}</dd>
                </div>
                <div className="flex items-center justify-between border-t theme-divider pt-4 text-base font-black">
                  <dt>الإجمالي عند الاستلام</dt>
                  <dd className="font-mono tabular-nums text-[var(--drop-primary)]">
                    {formatDzd(totalPreview)}
                  </dd>
                </div>
              </dl>

              <div className="flex items-start gap-2.5 border-t theme-divider pt-4 text-xs leading-relaxed theme-muted">
                <PackageCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--drop-primary)]" aria-hidden="true" />
                <span>
                  الدفع نقداً عند استلام الطرد. سيتصل بك فريق مسار خلال 24 ساعة لتأكيد الإرسال.
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
