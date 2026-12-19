import { ShieldCheck, X } from 'lucide-react';

interface PrivacyNoticeModalProps {
  open: boolean;
  onClose: () => void;
}

export function PrivacyNoticeModal({ open, onClose }: PrivacyNoticeModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-title"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-sm border theme-divider bg-[var(--drop-bg)] p-6 text-right shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b theme-divider pb-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[var(--drop-primary)]" aria-hidden="true" />
            <h2 id="privacy-title" className="text-lg font-bold">
              سياسة خصوصية بيانات العملاء
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="cursor-pointer p-1 theme-muted hover:text-[var(--drop-text)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-sm leading-relaxed theme-muted">
          <p>
            نجمع فقط البيانات الضرورية لإتمام وتوصيل طلبك بنظام الدفع عند الاستلام: الاسم الكامل،
            رقم الهاتف الجزائري، الولاية، والعنوان.
          </p>
          <p>
            لا نبيع أو نشارك بياناتك مع أي طرف إعلاني خارجي. تُستخدم معلومات الاتصال فقط مع شركة
            التوصيل لتأكيد موعد استلام القطعة.
          </p>
          <p>
            لا نطلب بيانات بطاقة بنكية على الموقع، ويُحتسب السعر ورسوم التوصيل تلقائياً على الخادم
            لضمان الشفافية الكاملة.
          </p>
          <p>
            لطلب تعديل أو حذف بيانات طلبك بعد التسليم، يمكنك التواصل معنا مباشرة عبر صفحة «تواصل».
          </p>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="theme-primary-btn cursor-pointer rounded-sm px-6 py-2.5 text-sm font-bold"
          >
            فهمت
          </button>
        </div>
      </div>
    </div>
  );
}
