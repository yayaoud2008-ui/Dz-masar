import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ErrorFallbackView, LoadingView, NotFoundView } from './components/BrandedStates.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { Footer } from './components/Footer.tsx';
import { Header, type RoutePath } from './components/Header.tsx';
import { PrivacyNoticeModal } from './components/PrivacyNoticeModal.tsx';
import { api } from './lib/api.ts';
import { applyDropTheme, DEFAULT_BRAND_THEME, updateDocumentMeta } from './lib/theme.ts';
import { AdminPage } from './pages/AdminPage.tsx';
import { ConfirmationPage } from './pages/ConfirmationPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { DropDetailPage } from './pages/DropDetailPage.tsx';
import { DropsPage } from './pages/DropsPage.tsx';
import { OrderPage } from './pages/OrderPage.tsx';
import { ProductPage } from './pages/ProductPage.tsx';
import { StoryPage } from './pages/StoryPage.tsx';
import type { BootstrapPayload, DropThemeColors, Order, SizeCode } from './types.ts';

function parseRoute(pathname: string, search: string): RoutePath {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(search);

  if (clean === '/') return { page: 'story' };
  if (clean === '/drops') return { page: 'drops' };
  if (clean.startsWith('/drops/')) {
    return { page: 'drop', slug: decodeURIComponent(clean.slice('/drops/'.length)) };
  }
  if (clean.startsWith('/product/')) {
    return { page: 'product', slug: decodeURIComponent(clean.slice('/product/'.length)) };
  }
  if (clean.startsWith('/order/')) {
    const rawSize = params.get('size');
    const validSize =
      rawSize && ['S', 'M', 'L', 'XL'].includes(rawSize)
        ? (rawSize as SizeCode)
        : undefined;
    return {
      page: 'order',
      slug: decodeURIComponent(clean.slice('/order/'.length)),
      size: validSize,
    };
  }
  if (clean === '/confirmation') return { page: 'confirmation' };
  if (clean === '/contact') return { page: 'contact' };
  if (clean === '/admin') return { page: 'admin' };
  return { page: 'notfound' };
}

export default function App() {
  const [data, setData] = useState<BootstrapPayload | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [route, setRoute] = useState<RoutePath>(() =>
    parseRoute(window.location.pathname, window.location.search),
  );
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [lastOrder, setLastOrder] = useState<{ order: Order; whatsappPhone: string } | null>(null);
  const [adminThemePreview, setAdminThemePreview] = useState<DropThemeColors | null>(null);

  const loadBootstrap = useCallback(async () => {
    try {
      const payload = await api.getBootstrap();
      setData(payload);
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'تعذر تحميل بيانات المتجر.');
    }
  }, []);

  useEffect(() => {
    void loadBootstrap();
  }, [loadBootstrap]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRoute(window.location.pathname, window.location.search));
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: string) => {
    if (window.location.pathname + window.location.search !== path) {
      window.history.pushState({}, '', path);
    }
    const [pathname, searchPart] = path.split('?');
    setRoute(parseRoute(pathname || '/', searchPart ? `?${searchPart}` : ''));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Resolve active drop & product for dynamic theming and SEO metadata
  const activeProduct = useMemo(() => {
    if (!data) return null;
    if (route.page === 'product' || route.page === 'order') {
      return data.products.find((p) => p.slug === route.slug) ?? null;
    }
    return null;
  }, [data, route]);

  const activeDrop = useMemo(() => {
    if (!data) return null;
    if (route.page === 'drop') {
      return data.drops.find((d) => d.slug === route.slug) ?? null;
    }
    if (activeProduct) {
      return data.drops.find((d) => d.id === activeProduct.dropId) ?? null;
    }
    return null;
  }, [data, route, activeProduct]);

  // Core feature: Inject validated drop colors smoothly (0.6s) + update favicon & Arabic SEO
  useEffect(() => {
    if (adminThemePreview) {
      applyDropTheme(adminThemePreview);
      return;
    }

    if (activeDrop) {
      applyDropTheme({
        primaryColor: activeDrop.primaryColor,
        secondaryColor: activeDrop.secondaryColor,
        bgColor: activeDrop.bgColor,
        textColor: activeDrop.textColor,
      });
    } else {
      applyDropTheme(DEFAULT_BRAND_THEME);
    }

    if (route.page === 'story') {
      updateDocumentMeta(
        'مسار | أزياء الشارع الجزائرية — كل درب… مسار',
        'قصة علامة مسار لأزياء الشارع الجزائرية. كل إصدار رحلة إلى مكان، وكل قطعة رفيق لذلك الدرب.',
      );
    } else if (route.page === 'drops') {
      updateDocumentMeta(
        'الدروب | مسار — إصدارات الصحراء والثلج والغابة والبحر والجبل',
        'استكشف جميع إصدارات مسار بألوانها وجغرافيتها المميزة مع التوصيل لجميع الولايات الـ58.',
      );
    } else if (route.page === 'drop' && activeDrop) {
      updateDocumentMeta(
        `${activeDrop.fullTitle} | مسار`,
        `${activeDrop.tagline} — ${activeDrop.story.slice(0, 130)}`,
      );
    } else if (route.page === 'product' && activeProduct && activeDrop) {
      updateDocumentMeta(
        `${activeProduct.name} | ${activeDrop.fullTitle} — مسار`,
        activeProduct.description.slice(0, 150),
      );
    } else if (route.page === 'admin') {
      updateDocumentMeta('لوحة الإدارة | مسار', 'إدارة محتوى وإصدارات ومنتجات وطلبات متجر مسار.');
    } else if (route.page === 'contact') {
      updateDocumentMeta('تواصل معنا | مسار', 'تواصل مع فريق مسار أو تتبع حالة طلبك.');
    }
  }, [adminThemePreview, activeDrop, activeProduct, route.page]);

  const handleOrderConfirmed = useCallback(
    (order: Order, whatsappPhone: string) => {
      setLastOrder({ order, whatsappPhone });
      // Refresh stock counts immediately after server-side decrement
      void loadBootstrap();
      navigate('/confirmation');
    },
    [loadBootstrap, navigate],
  );

  // Branded calligraphic loader while fetching initial store data
  if (!data && !loadError) {
    return <LoadingView />;
  }

  if (loadError || !data) {
    return (
      <ErrorFallbackView
        title="تعذر تحميل المتجر"
        description={loadError || 'حدث خطأ أثناء تحميل البيانات. يرجى المحاولة مرة أخرى.'}
        onRetry={() => void loadBootstrap()}
        onGoHome={() => navigate('/')}
      />
    );
  }

  const routeKey =
    route.page === 'drop' || route.page === 'product' || route.page === 'order'
      ? `${route.page}-${route.slug}`
      : route.page;

  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary onGoHome={() => navigate('/')}>
        <div className="relative flex min-h-screen flex-col bg-[var(--drop-bg)] text-[var(--drop-text)] transition-colors duration-500">
          {/* Subtle analog grain overlay */}
          <div className="masar-grain" aria-hidden="true" />

          <Header currentPage={route.page} onNavigate={navigate} />

          <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={routeKey}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              {route.page === 'story' && (
                <StoryPage
                  chapters={data.storyChapters}
                  onExploreDrops={() => navigate('/drops')}
                />
              )}

              {route.page === 'drops' && (
                <DropsPage
                  drops={data.drops}
                  products={data.products}
                  onSelectDrop={(slug) => navigate(`/drops/${encodeURIComponent(slug)}`)}
                />
              )}

              {route.page === 'drop' &&
                (activeDrop ? (
                  <DropDetailPage
                    drop={activeDrop}
                    allDrops={data.drops}
                    products={data.products}
                    onBackToDrops={() => navigate('/drops')}
                    onSelectDrop={(slug) => navigate(`/drops/${encodeURIComponent(slug)}`)}
                    onSelectProduct={(slug) => navigate(`/product/${encodeURIComponent(slug)}`)}
                  />
                ) : (
                  <NotFoundView
                    onGoHome={() => navigate('/')}
                    onExploreDrops={() => navigate('/drops')}
                  />
                ))}

              {route.page === 'product' &&
                (activeProduct && activeDrop ? (
                  <ProductPage
                    product={activeProduct}
                    drop={activeDrop}
                    onBackToDrop={() => navigate(`/drops/${encodeURIComponent(activeDrop.slug)}`)}
                    onOrderNow={(size) =>
                      navigate(`/order/${encodeURIComponent(activeProduct.slug)}?size=${size}`)
                    }
                  />
                ) : (
                  <NotFoundView
                    onGoHome={() => navigate('/')}
                    onExploreDrops={() => navigate('/drops')}
                  />
                ))}

              {route.page === 'order' &&
                (activeProduct && activeDrop ? (
                  <OrderPage
                    product={activeProduct}
                    drop={activeDrop}
                    wilayas={data.wilayas}
                    initialSize={route.size}
                    onBackToProduct={() =>
                      navigate(`/product/${encodeURIComponent(activeProduct.slug)}`)
                    }
                    onOrderConfirmed={handleOrderConfirmed}
                    onOpenPrivacy={() => setPrivacyOpen(true)}
                  />
                ) : (
                  <DropsPage
                    drops={data.drops}
                    products={data.products}
                    onSelectDrop={(slug) => navigate(`/drops/${encodeURIComponent(slug)}`)}
                  />
                ))}

              {route.page === 'confirmation' &&
                (lastOrder ? (
                  <ConfirmationPage
                    order={lastOrder.order}
                    whatsappPhone={lastOrder.whatsappPhone}
                    onBackToDrops={() => navigate('/drops')}
                    onBackHome={() => navigate('/')}
                  />
                ) : (
                  <DropsPage
                    drops={data.drops}
                    products={data.products}
                    onSelectDrop={(slug) => navigate(`/drops/${encodeURIComponent(slug)}`)}
                  />
                ))}

              {route.page === 'contact' && (
                <ContactPage
                  whatsappPhone={data.brand.whatsappPhone}
                  onOpenPrivacy={() => setPrivacyOpen(true)}
                />
              )}

              {route.page === 'admin' && (
                <AdminPage
                  onStoreDataChanged={loadBootstrap}
                  onPreviewTheme={setAdminThemePreview}
                />
              )}

              {route.page === 'notfound' && (
                <NotFoundView
                  onGoHome={() => navigate('/')}
                  onExploreDrops={() => navigate('/drops')}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer
          onNavigate={navigate}
          onOpenPrivacy={() => setPrivacyOpen(true)}
        />

        <PrivacyNoticeModal
          open={privacyOpen}
          onClose={() => setPrivacyOpen(false)}
        />
      </div>
      </ErrorBoundary>
    </MotionConfig>
  );
}
