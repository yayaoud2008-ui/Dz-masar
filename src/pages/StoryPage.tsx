import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowLeft } from 'lucide-react';
import { useRef } from 'react';
import { CalligraphyLogo } from '../components/CalligraphyLogo.tsx';
import { EditorialMedia } from '../components/EditorialMedia.tsx';
import { MagneticButton } from '../components/MagneticButton.tsx';
import { MarqueeStrip } from '../components/MarqueeStrip.tsx';
import { WindingPath } from '../components/WindingPath.tsx';
import type { StoryChapter } from '../types.ts';

interface StoryPageProps {
  chapters: StoryChapter[];
  onExploreDrops: () => void;
}

const BRAND_VALUES = [
  { title: 'الحرفة', desc: 'قطن ثقيل وقصّات تتحمل الطريق وتدوم لسنوات.' },
  { title: 'الهوية', desc: 'خط عربي وروح جزائرية أصيلة بلا تقليد.' },
  { title: 'الحرية', desc: 'كل إصدار يفتح مساحة مختلفة للتعبير والحركة.' },
  { title: 'الانتماء', desc: 'من الصحراء والثلج والغابة والبحر والجبل إلى كل ولاية.' },
];

export function StoryPage({ chapters, onExploreDrops }: StoryPageProps) {
  const storyContainerRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroMediaY = useTransform(heroScroll, [0, 1], ['0%', '14%']);
  const heroContentOpacity = useTransform(heroScroll, [0, 0.72], [1, 0]);

  const heroChapter = chapters[0];
  const restChapters = chapters.slice(1);

  return (
    <div className="relative w-full">
      {/* FULL-SCREEN CINEMATIC INTRO */}
      <section
        ref={heroRef}
        className="relative flex min-h-svh w-full flex-col items-center justify-center overflow-hidden px-4 py-24 text-center sm:px-6"
      >
        <motion.div
          style={shouldReduceMotion ? undefined : { y: heroMediaY }}
          className="absolute inset-0 scale-105"
        >
          <EditorialMedia
            src={heroChapter?.mediaUrl || '/src/assets/images/story_hero_algeria_1797706435469.jpg'}
            alt="طريق مسار عبر الجزائر"
            mediaType={heroChapter?.mediaType}
            posterUrl={heroChapter?.posterUrl}
            loading="eager"
            className="h-full w-full"
            scrimDirection="full"
          />
        </motion.div>

        <div className="drop-ambient-glow pointer-events-none absolute inset-0" aria-hidden="true" />

        <motion.div
          style={shouldReduceMotion ? undefined : { opacity: heroContentOpacity }}
          className="relative z-10 flex max-w-3xl flex-col items-center"
        >
          <motion.p
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="mb-4 text-xs font-medium tracking-wider text-white/80 sm:text-sm"
          >
            أزياء الشارع الجزائرية · كل درب… مسار
          </motion.p>

          <motion.div
            initial={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
          >
            <CalligraphyLogo
              text="مسار"
              size="hero"
              className="text-white drop-shadow-[0_12px_40px_rgba(0,0,0,0.65)]"
              withAccentUnderline
            />
          </motion.div>

          <motion.p
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
            className="mt-6 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg"
            style={{ textWrap: 'balance' }}
          >
            {heroChapter?.subtitle ||
              'كل طريق طويل يبدأ بخطوة واحدة في أرض تعرفنا ونعرفها.'}
          </motion.p>

          <motion.div
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
            className="mt-10 flex flex-wrap items-center justify-center gap-4"
          >
            <MagneticButton
              onClick={() => {
                document.getElementById('story-chapters')?.scrollIntoView({ behavior: 'smooth' });
              }}
              variant="outline"
              className="border-white/40 bg-black/35 text-white backdrop-blur-sm hover:border-[var(--drop-primary)] hover:bg-black/55"
            >
              <span>اقرأ القصة</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </MagneticButton>
            <MagneticButton onClick={onExploreDrops} variant="primary">
              <span>اكتشف الدروب</span>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </MagneticButton>
          </motion.div>
        </motion.div>

        <div
          aria-hidden="true"
          className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-white/65"
        >
          <span className="h-10 w-[1px] bg-gradient-to-b from-transparent to-[var(--drop-primary)]" />
        </div>
      </section>

      {/* SLOGAN MARQUEE STRIP */}
      <MarqueeStrip phrase="كل درب… مسار" />

      {/* WINDING PATH + EDITORIAL BRAND STORY CHAPTERS */}
      <div id="story-chapters" ref={storyContainerRef} className="relative overflow-hidden">
        <WindingPath containerRef={storyContainerRef} className="opacity-70" />

        {/* Origin narrative panel */}
        {heroChapter && (
          <section className="relative z-10 mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 sm:py-28">
            <motion.div
              initial={shouldReduceMotion ? undefined : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
              <div className="flex items-center justify-center gap-2 text-xs theme-muted sm:text-sm">
                <span className="font-semibold text-[var(--drop-primary)]">
                  {heroChapter.chapterNum}
                </span>
                {heroChapter.location && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{heroChapter.location}</span>
                  </>
                )}
              </div>
              <h2
                className="text-3xl font-black tracking-tight sm:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                {heroChapter.title}
              </h2>
              <p className="mx-auto max-w-2xl text-base leading-loose theme-muted sm:text-lg">
                {heroChapter.body}
              </p>
            </motion.div>
          </section>
        )}

        {/* Alternating editorial chapters */}
        <div className="relative z-10 mx-auto max-w-7xl space-y-24 px-4 pb-24 sm:space-y-32 sm:px-6 lg:px-8">
          {restChapters.map((chapter, idx) => {
            const reversed = idx % 2 === 1;
            return (
              <motion.article
                key={chapter.id}
                initial={shouldReduceMotion ? undefined : { opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.22 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-12"
              >
                <div
                  className={`relative min-h-[320px] sm:min-h-[420px] lg:col-span-7 ${
                    reversed ? 'lg:order-2' : 'lg:order-1'
                  }`}
                >
                  <EditorialMedia
                    src={chapter.mediaUrl}
                    alt={chapter.title}
                    mediaType={chapter.mediaType}
                    posterUrl={chapter.posterUrl}
                    className="h-full w-full border theme-divider"
                    scrimDirection="bottom"
                  />
                  {chapter.location && (
                    <span className="absolute bottom-4 right-5 text-xs font-medium text-white/85">
                      {chapter.location}
                    </span>
                  )}
                </div>

                <div
                  className={`flex flex-col justify-center space-y-5 lg:col-span-5 ${
                    reversed ? 'lg:order-1 lg:pl-6' : 'lg:order-2 lg:pr-6'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-[var(--drop-primary)] sm:text-sm">
                    <span>{chapter.chapterNum}</span>
                  </div>
                  <h2
                    className="text-3xl font-black leading-tight sm:text-4xl"
                    style={{ textWrap: 'balance' }}
                  >
                    {chapter.title}
                  </h2>
                  <p className="text-base font-medium text-[var(--drop-text)]/90 sm:text-lg">
                    {chapter.subtitle}
                  </p>
                  <p className="text-sm leading-loose theme-muted sm:text-base">
                    {chapter.body}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* VALUES STRIP */}
        <section className="relative z-10 border-t theme-divider bg-[var(--drop-surface)]/45">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold text-[var(--drop-primary)]">قيم العلامة</p>
                <h2 className="mt-2 text-2xl font-black sm:text-4xl">ما يحملُنا في كل خطوة</h2>
              </div>
              <p className="font-calligraphy text-2xl text-[var(--drop-primary)]">مسار</p>
            </div>

            <div className="grid gap-8 border-t theme-divider pt-10 sm:grid-cols-2 lg:grid-cols-4">
              {BRAND_VALUES.map((val, idx) => (
                <div key={val.title} className="space-y-2.5">
                  <span className="font-mono text-xs tabular-nums text-[var(--drop-primary)]">
                    0{idx + 1}
                  </span>
                  <h3 className="text-xl font-bold">{val.title}</h3>
                  <p className="text-sm leading-relaxed theme-muted">{val.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CLOSING STORY CTA -> DISCOVER DROPS */}
        <section className="relative z-10 px-4 py-24 text-center sm:px-6 sm:py-32">
          <div className="mx-auto max-w-2xl space-y-6">
            <CalligraphyLogo text="مسار" size="display" className="text-[var(--drop-primary)]" />
            <h2
              className="text-3xl font-black sm:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              اختر وجهتك القادمة
            </h2>
            <p className="text-base leading-relaxed theme-muted sm:text-lg">
              خمس جغرافيات مختلفة من الجزائر، لكل واحدة ألوانها وحكايتها وقطعها المحدودة.
              ادخل إلى الإصدار الذي يشبهك.
            </p>
            <div className="pt-4">
              <MagneticButton onClick={onExploreDrops} variant="primary" className="px-10 py-4 text-base">
                <span>اكتشف الدروب</span>
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </MagneticButton>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
