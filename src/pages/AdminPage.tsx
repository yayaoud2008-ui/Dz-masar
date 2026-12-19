import { LogOut } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AdminAuthGate } from '../components/admin/AdminAuthGate.tsx';
import { AdminDropsTab } from '../components/admin/AdminDropsTab.tsx';
import { AdminOrdersTab } from '../components/admin/AdminOrdersTab.tsx';
import { AdminProductsTab } from '../components/admin/AdminProductsTab.tsx';
import { AdminSecurityTab } from '../components/admin/AdminSecurityTab.tsx';
import { AdminStoryTab } from '../components/admin/AdminStoryTab.tsx';
import { api } from '../lib/api.ts';
import {
  formatDzd,
  type AdminDashboardData,
  type AdminProfile,
  type DropThemeColors,
} from '../types.ts';

type AdminTab = 'story' | 'drops' | 'products' | 'orders' | 'security';

interface AdminPageProps {
  onStoreDataChanged: () => Promise<void>;
  onPreviewTheme: (colors: DropThemeColors | null) => void;
}

export function AdminPage({ onStoreDataChanged, onPreviewTheme }: AdminPageProps) {
  const [checking, setChecking] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [tab, setTab] = useState<AdminTab>('drops');
  const [toast, setToast] = useState<{ msg: string; isError: boolean } | null>(null);

  const notify = useCallback((msg: string, isError = false) => {
    setToast({ msg, isError });
    window.setTimeout(() => {
      setToast((curr) => (curr?.msg === msg ? null : curr));
    }, 4500);
  }, []);

  const loadDashboard = useCallback(async () => {
    const data = await api.getDashboard();
    setDashboard(data);
    await onStoreDataChanged();
  }, [onStoreDataChanged]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const status = await api.getAdminAuthStatus();
        if (!active) return;
        setSetupRequired(status.setupRequired);
        if (status.authenticated && status.admin) {
          setAdmin(status.admin);
          const data = await api.getDashboard();
          if (active) setDashboard(data);
        }
      } catch {
        // Unauthenticated fallback
      } finally {
        if (active) setChecking(false);
      }
    })();
    return () => {
      active = false;
      onPreviewTheme(null);
    };
  }, [onPreviewTheme]);

  const handleLogout = async () => {
    onPreviewTheme(null);
    await api.logoutAdmin();
    setAdmin(null);
    setDashboard(null);
    const status = await api.getAdminAuthStatus().catch(() => null);
    if (status) setSetupRequired(status.setupRequired);
  };

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center pt-20 text-sm theme-muted">
        جاري التحقق من الجلسة...
      </div>
    );
  }

  if (!admin) {
    return (
      <AdminAuthGate
        setupRequired={setupRequired}
        onAuthenticated={async (profile) => {
          setAdmin(profile);
          setSetupRequired(false);
          await loadDashboard();
        }}
      />
    );
  }

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'drops', label: 'الدروب والثيمات' },
    { id: 'products', label: 'المنتجات' },
    { id: 'orders', label: 'الطلبات' },
    { id: 'story', label: 'القصة' },
    { id: 'security', label: 'الأمان والسجل' },
  ];

  return (
    <div className="min-h-screen px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Toast feedback */}
        {toast && (
          <div
            role="status"
            className={`fixed bottom-6 left-1/2 z-[65] -translate-x-1/2 rounded-sm border px-5 py-3 text-xs font-bold shadow-2xl backdrop-blur-md ${
              toast.isError
                ? 'border-red-500/50 bg-red-950/90 text-red-100'
                : 'border-[var(--drop-primary)] bg-[var(--drop-bg)]/95 text-[var(--drop-text)]'
            }`}
          >
            {toast.msg}
          </div>
        )}

        {/* Executive header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b theme-divider pb-6">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[var(--drop-primary)]">
              لوحة إدارة مسار · {admin.name}
            </p>
            <h1 className="text-2xl font-black sm:text-3xl">التحكم الكامل بالمتجر</h1>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex cursor-pointer items-center gap-2 rounded-sm border theme-divider px-4 py-2 text-xs font-semibold theme-muted hover:border-[var(--drop-primary)] hover:text-[var(--drop-text)]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>تسجيل الخروج</span>
          </button>
        </div>

        {/* KPI Strip */}
        {dashboard && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <div className="border theme-divider bg-[var(--drop-surface)] p-4">
              <p className="text-xs theme-muted">إجمالي الطلبات</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums">
                {dashboard.stats.totalOrders}
              </p>
            </div>
            <div className="border theme-divider bg-[var(--drop-surface)] p-4">
              <p className="text-xs theme-muted">طلبات جديدة</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--drop-primary)]">
                {dashboard.stats.newOrdersCount}
              </p>
            </div>
            <div className="border theme-divider bg-[var(--drop-surface)] p-4">
              <p className="text-xs theme-muted">الإيرادات المتوقعة</p>
              <p className="mt-1 font-mono text-lg font-bold tabular-nums sm:text-xl">
                {formatDzd(dashboard.stats.totalRevenue)}
              </p>
            </div>
            <div className="border theme-divider bg-[var(--drop-surface)] p-4">
              <p className="text-xs theme-muted">الدروب / المنتجات</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums">
                {dashboard.stats.dropsCount} / {dashboard.stats.productsCount}
              </p>
            </div>
            <div className="border theme-divider bg-[var(--drop-surface)] p-4">
              <p className="text-xs theme-muted">مقاسات منخفضة المخزون</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums">
                {dashboard.stats.lowStockCount}
              </p>
            </div>
          </div>
        )}

        {/* Section Tabs */}
        <div className="flex flex-wrap items-center gap-1 border-b theme-divider">
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`cursor-pointer whitespace-nowrap border-b-2 px-4 py-3 text-sm font-bold transition-colors ${
                  active
                    ? 'border-[var(--drop-primary)] text-[var(--drop-primary)]'
                    : 'border-transparent theme-muted hover:text-[var(--drop-text)]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Active Tab Content */}
        {!dashboard ? (
          <p className="py-10 text-center text-sm theme-muted">جاري تحميل بيانات لوحة التحكم...</p>
        ) : (
          <div>
            {tab === 'drops' && (
              <AdminDropsTab
                drops={dashboard.drops}
                onRefresh={loadDashboard}
                onPreviewTheme={onPreviewTheme}
                onNotify={notify}
              />
            )}
            {tab === 'products' && (
              <AdminProductsTab
                products={dashboard.products}
                drops={dashboard.drops}
                onRefresh={loadDashboard}
                onNotify={notify}
              />
            )}
            {tab === 'orders' && (
              <AdminOrdersTab
                orders={dashboard.orders}
                onRefresh={loadDashboard}
                onNotify={notify}
              />
            )}
            {tab === 'story' && (
              <AdminStoryTab
                chapters={dashboard.storyChapters}
                onRefresh={loadDashboard}
                onNotify={notify}
              />
            )}
            {tab === 'security' && (
              <AdminSecurityTab
                totpEnabled={dashboard.totpEnabled}
                auditLogs={dashboard.auditLogs}
                onRefresh={loadDashboard}
                onNotify={notify}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
