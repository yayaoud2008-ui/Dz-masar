import { Download, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { api } from '../../lib/api.ts';
import { formatDzd, ORDER_STATUS_LABELS, type Order, type OrderStatus } from '../../types.ts';

interface AdminOrdersTabProps {
  orders: Order[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

const FILTER_OPTIONS: readonly ('all' | OrderStatus)[] = [
  'all',
  'new',
  'confirmed',
  'shipped',
  'delivered',
  'cancelled',
];

export function AdminOrdersTab({ orders, onRefresh, onNotify }: AdminOrdersTabProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [phoneQuery, setPhoneQuery] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const filtered = useMemo(() => {
    const cleanQ = phoneQuery.trim().replace(/\s/g, '');
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (cleanQ && !o.phone.includes(cleanQ) && !o.orderNumber.toLowerCase().includes(cleanQ.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [orders, statusFilter, phoneQuery]);

  const handleStatusChange = async (order: Order, nextStatus: OrderStatus) => {
    setUpdatingId(order.id);
    try {
      await api.updateOrderStatus(order.id, nextStatus);
      await onRefresh();
      onNotify(`تم تحديث حالة الطلب ${order.orderNumber} إلى "${ORDER_STATUS_LABELS[nextStatus]}".`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'تعذر تحديث الحالة.', true);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      await api.downloadOrdersCsv(statusFilter);
      onNotify('تم تصدير ملف CSV بنجاح.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'تعذر تصدير الطلبات.', true);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black">إدارة الطلبات</h2>
          <p className="text-xs theme-muted">
            تصفية حسب الحالة، البحث برقم الهاتف، تحديث حالة الشحن، وتصدير CSV محمي.
          </p>
        </div>

        <button
          type="button"
          disabled={exporting}
          onClick={handleExport}
          className="theme-outline-btn inline-flex cursor-pointer items-center gap-2 rounded-sm px-4 py-2.5 text-xs font-semibold disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          <span>{exporting ? 'جاري التصدير...' : 'تصدير CSV'}</span>
        </button>
      </div>

      {/* Filters & Phone Search */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-1 border theme-divider bg-[var(--drop-surface)] p-1">
          {FILTER_OPTIONS.map((opt) => {
            const active = statusFilter === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setStatusFilter(opt)}
                className={`cursor-pointer whitespace-nowrap px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[var(--drop-primary)] text-[var(--drop-on-primary)]'
                    : 'theme-muted hover:text-[var(--drop-text)]'
                }`}
              >
                {opt === 'all' ? 'الكل' : ORDER_STATUS_LABELS[opt]}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 theme-muted"
            aria-hidden="true"
          />
          <input
            type="text"
            value={phoneQuery}
            onChange={(e) => setPhoneQuery(e.target.value)}
            placeholder="بحث برقم الهاتف أو رقم الطلب..."
            className="w-full rounded-sm border theme-divider bg-[var(--drop-surface)] py-2.5 pl-3 pr-9 text-xs focus:border-[var(--drop-primary)] focus:outline-none"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-x-auto border theme-divider">
        <table className="w-full min-w-[900px] border-collapse text-right text-sm">
          <thead className="border-b theme-divider bg-[var(--drop-surface)] text-xs theme-muted">
            <tr>
              <th className="px-4 py-3 font-semibold">رقم الطلب</th>
              <th className="px-4 py-3 font-semibold">العميل والهاتف</th>
              <th className="px-4 py-3 font-semibold">الولاية والعنوان</th>
              <th className="px-4 py-3 font-semibold">القطعة والمقاس</th>
              <th className="px-4 py-3 font-semibold">المجموع</th>
              <th className="px-4 py-3 font-semibold">الحالة</th>
            </tr>
          </thead>
          <tbody className="divide-y theme-divider">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm theme-muted">
                  لا توجد طلبات مطابقة لخيارات البحث الحالية.
                </td>
              </tr>
            ) : (
              filtered.map((o) => (
                <tr key={o.id} className="hover:bg-[var(--drop-surface)]/50">
                  <td className="px-4 py-3 font-mono text-xs font-bold tabular-nums text-[var(--drop-primary)]">
                    {o.orderNumber}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{o.customerName}</p>
                    <p className="font-mono text-xs tabular-nums theme-muted" dir="ltr">
                      {o.phone}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-xs font-semibold">{o.wilayaName}</p>
                    <p className="max-w-[200px] truncate text-xs theme-muted">{o.address}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-xs font-semibold">{o.productName}</p>
                    <p className="text-xs theme-muted">
                      {o.dropName} · <span className="font-mono">{o.size}</span>
                    </p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-bold tabular-nums">
                    {formatDzd(o.totalDzd)}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      disabled={updatingId === o.id}
                      value={o.status}
                      onChange={(e) => handleStatusChange(o, e.target.value as OrderStatus)}
                      className="rounded-sm border theme-divider bg-[var(--drop-bg)] px-2.5 py-1.5 text-xs font-semibold focus:border-[var(--drop-primary)] focus:outline-none disabled:opacity-50"
                    >
                      {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((st) => (
                        <option key={st} value={st}>
                          {ORDER_STATUS_LABELS[st]}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
