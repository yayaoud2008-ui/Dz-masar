import { CheckCircle2, MessageCircle } from 'lucide-react';
import { CalligraphyLogo } from '../components/CalligraphyLogo.tsx';
import { formatDzd, type Order } from '../types.ts';

interface ConfirmationPageProps {
  order: Order;
  whatsappPhone: string;
  onBackToDrops: () => void;
  onBackHome: () => void;
}

export function ConfirmationPage({
  order,
  whatsappPhone,
  onBackToDrops,
  onBackHome,
}: ConfirmationPageProps) {
  const cleanWa = whatsappPhone.replace(/[^\d]/g, '') || '213550000000';
  const waMessage = [
    `السلام عليكم فريق مسار،`,
    `أود تأكيد طلبي رقم: ${order.orderNumber}`,
    `الإصدار: ${order.dropName}`,
    `القطعة: ${order.productName}`,
    `المقاس: ${order.size} (قطعة واحدة)`,
    `الاسم: ${order.customerName}`,
    `الولاية: ${order.wilayaName}`,
    `العنوان: ${order.address}`,
    `المجموع عند الاستلام: ${formatDzd(order.totalDzd)}`,
  ].join('\n');

  const whatsappUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(waMessage)}`;

  return (
    <div className="min-h-screen px-4 pb-20 pt-28 sm:px-6">
      <div className="mx-auto max-w-2xl space-y-8 border theme-divider bg-[var(--drop-surface)] p-6 sm:p-10">
        <div className="space-y-3 text-center">
          <CheckCircle2
            className="mx-auto h-12 w-12 text-[var(--drop-primary)]"
            aria-hidden="true"
          />
          <CalligraphyLogo text="مسار" size="md" className="text-[var(--drop-text)]" />
          <h1 className="text-2xl font-black sm:text-3xl">تم تسجيل طلبك بنجاح</h1>
          <p className="text-sm leading-relaxed theme-muted">
            شكراً لانضمامك إلى الدرب. سيتواصل معك فريقنا قريباً لتأكيد الشحن إلى{' '}
            <span className="font-semibold text-[var(--drop-text)]">{order.wilayaName}</span>.
          </p>
        </div>

        <dl className="space-y-3 border-y theme-divider py-6 text-sm">
          <div className="flex items-center justify-between gap-4">
            <dt className="theme-muted">رقم الطلب</dt>
            <dd className="font-mono font-bold tabular-nums text-[var(--drop-primary)]">
              {order.orderNumber}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="theme-muted">الاسم</dt>
            <dd className="font-semibold">{order.customerName}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="theme-muted">الهاتف</dt>
            <dd className="font-mono tabular-nums" dir="ltr">
              {order.phone}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="theme-muted">الولاية</dt>
            <dd>{order.wilayaName}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="theme-muted">العنوان</dt>
            <dd className="max-w-[60%] text-left">{order.address}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="theme-muted">القطعة</dt>
            <dd className="font-semibold">{order.productName}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="theme-muted">المقاس والكمية</dt>
            <dd>
              <span className="font-mono">{order.size}</span> · قطعة واحدة
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="theme-muted">سعر القطعة</dt>
            <dd className="font-mono tabular-nums">{formatDzd(order.unitPriceDzd)}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="theme-muted">رسوم التوصيل</dt>
            <dd className="font-mono tabular-nums">{formatDzd(order.shippingFeeDzd)}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 border-t theme-divider pt-3 text-base font-black">
            <dt>الإجمالي عند الاستلام</dt>
            <dd className="font-mono tabular-nums text-[var(--drop-primary)]">
              {formatDzd(order.totalDzd)}
            </dd>
          </div>
        </dl>

        <div className="space-y-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="theme-primary-btn flex w-full items-center justify-center gap-2.5 rounded-sm py-4 text-base font-bold"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            <span>إرسال ملخص الطلب عبر واتساب</span>
          </a>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={onBackToDrops}
              className="theme-outline-btn cursor-pointer rounded-sm py-3 text-sm font-semibold"
            >
              تصفح باقي الدروب
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="cursor-pointer border theme-divider rounded-sm py-3 text-sm font-medium theme-muted hover:text-[var(--drop-text)]"
            >
              العودة إلى القصة
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
