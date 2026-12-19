import { CalligraphyLogo } from './CalligraphyLogo.tsx';

interface FooterProps {
  onNavigate: (path: string) => void;
  onOpenPrivacy: () => void;
}

export function Footer({ onNavigate, onOpenPrivacy }: FooterProps) {
  return (
    <footer className="relative border-t theme-divider bg-[var(--drop-bg)] transition-colors duration-500">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12 md:items-end">
          <div className="space-y-4 md:col-span-5">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="cursor-pointer text-[var(--drop-text)] transition-colors hover:text-[var(--drop-primary)]"
            >
              <CalligraphyLogo text="مسار" size="lg" />
            </button>
            <p className="max-w-sm text-sm leading-relaxed theme-muted">
              علامة أزياء شارع جزائرية وُلدت من طرقات البلاد وجغرافيتها. كل إصدار رحلة إلى مكان،
              وكل قطعة رفيق لذلك الدرب.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-4 text-sm font-medium md:col-span-7 md:justify-end">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="cursor-pointer whitespace-nowrap transition-colors hover:text-[var(--drop-primary)]"
            >
              القصة
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/drops')}
              className="cursor-pointer whitespace-nowrap transition-colors hover:text-[var(--drop-primary)]"
            >
              الدروب
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="cursor-pointer whitespace-nowrap transition-colors hover:text-[var(--drop-primary)]"
            >
              تواصل معنا
            </button>
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="cursor-pointer whitespace-nowrap theme-muted transition-colors hover:text-[var(--drop-text)]"
            >
              خصوصية البيانات
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="cursor-pointer whitespace-nowrap theme-muted transition-colors hover:text-[var(--drop-primary)]"
            >
              الإدارة
            </button>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t theme-divider pt-6 text-xs theme-muted sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} مسار — جميع الحقوق محفوظة. التوصيل متوفر لجميع الولايات الـ58.</p>
          <p className="font-calligraphy text-base text-[var(--drop-text)]/80">كل درب… مسار</p>
        </div>
      </div>
    </footer>
  );
}
