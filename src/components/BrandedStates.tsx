import { motion } from 'framer-motion';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { CalligraphyLogo } from './CalligraphyLogo.tsx';

export function LoadingView() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[var(--drop-bg)] px-4 text-center text-[var(--drop-text)]">
      <div className="masar-grain" aria-hidden="true" />
      <motion.div
        animate={{ opacity: [0.45, 1, 0.45] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <CalligraphyLogo
          text="مسار"
          size="display"
          className="text-[var(--drop-primary)]"
          withAccentUnderline
        />
      </motion.div>
      <p className="text-xs theme-muted">كل درب… مسار</p>
    </div>
  );
}

interface ErrorFallbackViewProps {
  title?: string;
  description?: string;
  onRetry: () => void;
  onGoHome?: () => void;
}

export function ErrorFallbackView({
  title = 'تعذر تحميل الصفحة',
  description = 'حدث خطأ أثناء الاتصال بالخادم. يرجى المحاولة مرة أخرى بعد لحظات.',
  onRetry,
  onGoHome,
}: ErrorFallbackViewProps) {
  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center gap-6 px-4 text-center">
      <CalligraphyLogo
        text="مسار"
        size="display"
        className="text-[var(--drop-primary)]"
        withAccentUnderline
      />
      <div className="max-w-md space-y-2">
        <h1 className="text-2xl font-black sm:text-3xl">{title}</h1>
        <p className="text-sm leading-relaxed theme-muted">{description}</p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="theme-primary-btn inline-flex cursor-pointer items-center gap-2 rounded-sm px-6 py-3 text-sm font-bold"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>حاول مرة أخرى</span>
        </button>
        {onGoHome && (
          <button
            type="button"
            onClick={onGoHome}
            className="theme-outline-btn inline-flex cursor-pointer items-center gap-2 rounded-sm px-6 py-3 text-sm font-semibold"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            <span>العودة إلى القصة</span>
          </button>
        )}
      </div>
    </div>
  );
}

interface NotFoundViewProps {
  onGoHome: () => void;
  onExploreDrops: () => void;
}

export function NotFoundView({ onGoHome, onExploreDrops }: NotFoundViewProps) {
  return (
    <div className="flex min-h-[82vh] flex-col items-center justify-center gap-6 px-4 pt-20 text-center">
      <span className="font-mono text-xs font-semibold tabular-nums tracking-widest text-[var(--drop-primary)]">
        404
      </span>
      <CalligraphyLogo
        text="مسار"
        size="display"
        className="text-[var(--drop-text)]"
        withAccentUnderline
      />
      <div className="max-w-md space-y-2">
        <h1 className="text-2xl font-black sm:text-3xl">هذا الدرب غير موجود</h1>
        <p className="text-sm leading-relaxed theme-muted">
          الصفحة التي تبحث عنها غير متوفرة أو تم نقلها. يمكنك العودة إلى قصة مسار أو تصفح الإصدارات.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onExploreDrops}
          className="theme-primary-btn cursor-pointer rounded-sm px-6 py-3 text-sm font-bold"
        >
          اكتشف الدروب
        </button>
        <button
          type="button"
          onClick={onGoHome}
          className="theme-outline-btn cursor-pointer rounded-sm px-6 py-3 text-sm font-semibold"
        >
          العودة إلى القصة
        </button>
      </div>
    </div>
  );
}
