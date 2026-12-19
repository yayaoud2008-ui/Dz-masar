import { Plus, Save, Trash2, Upload } from 'lucide-react';
import { useState, type ChangeEvent } from 'react';
import { api } from '../../lib/api.ts';
import { formatDzd, SIZES, type Drop, type Product, type SizeCode } from '../../types.ts';
import { fileToBase64 } from './AdminStoryTab.tsx';

interface AdminProductsTabProps {
  products: Product[];
  drops: Drop[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

const makeEmptyProduct = (defaultDropId: string): Omit<Product, 'id' | 'sortOrder'> => ({
  slug: '',
  name: '',
  category: 'هوديات',
  description: '',
  fabricDetails: 'قطن ثقيل 500 غرام/م²',
  fitNote: 'قصة فضفاضة Boxy Fit',
  priceDzd: 6500,
  dropId: defaultDropId,
  imageUrl: '/src/assets/images/drop_desert_1797706436516.jpg',
  hoverImageUrl: '/src/assets/images/story_hero_algeria_1797706435469.jpg',
  isLimited: false,
  stock: { S: 5, M: 5, L: 5, XL: 5 },
});

export function AdminProductsTab({
  products,
  drops,
  onRefresh,
  onNotify,
}: AdminProductsTabProps) {
  const [editingId, setEditingId] = useState<string | 'new' | null>(null);
  const [form, setForm] = useState<Omit<Product, 'id' | 'sortOrder'>>(
    makeEmptyProduct(drops[0]?.id ?? ''),
  );
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({
      slug: p.slug,
      name: p.name,
      category: p.category,
      description: p.description,
      fabricDetails: p.fabricDetails,
      fitNote: p.fitNote,
      priceDzd: p.priceDzd,
      dropId: p.dropId,
      imageUrl: p.imageUrl,
      hoverImageUrl: p.hoverImageUrl,
      isLimited: p.isLimited,
      stock: { ...p.stock },
    });
  };

  const openNew = () => {
    setEditingId('new');
    setForm(makeEmptyProduct(drops[0]?.id ?? ''));
  };

  const handleUpload = async (field: 'imageUrl' | 'hoverImageUrl', e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const b64 = await fileToBase64(file);
      const res = await api.uploadImage(file.name, b64);
      setForm((prev) => ({ ...prev, [field]: res.url }));
      onNotify('تم رفع الصورة بنجاح.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'فشل رفع الصورة.', true);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editingId === 'new') {
        await api.createProduct(form);
        onNotify(`تم إضافة المنتج "${form.name}".`);
      } else if (editingId) {
        await api.updateProduct(editingId, form);
        onNotify(`تم تحديث المنتج "${form.name}".`);
      }
      await onRefresh();
      setEditingId(null);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'تعذر حفظ المنتج.', true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: Product) => {
    if (!window.confirm(`حذف المنتج "${p.name}"؟`)) return;
    try {
      await api.deleteProduct(p.id);
      await onRefresh();
      onNotify(`تم حذف "${p.name}".`);
      if (editingId === p.id) setEditingId(null);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'تعذر حذف المنتج.', true);
    }
  };

  const updateStock = (size: SizeCode, raw: string) => {
    const num = Math.max(0, Math.min(9999, parseInt(raw, 10) || 0));
    setForm((prev) => ({ ...prev, stock: { ...prev.stock, [size]: num } }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black">إدارة المنتجات والمخزون</h2>
          <p className="text-xs theme-muted">
            تحكم بالأسعار والمخزون لكل مقاس (S / M / L / XL) واربط كل قطعة بالإصدار المناسب.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="theme-primary-btn inline-flex cursor-pointer items-center gap-2 rounded-sm px-4 py-2.5 text-xs font-bold"
        >
          <Plus className="h-4 w-4" />
          <span>منتج جديد</span>
        </button>
      </div>

      {editingId && (
        <div className="space-y-4 border theme-divider bg-[var(--drop-surface)] p-5 sm:p-6">
          <div className="flex items-center justify-between border-b theme-divider pb-3">
            <h3 className="font-bold">{editingId === 'new' ? 'إضافة منتج' : `تعديل: ${form.name}`}</h3>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="cursor-pointer text-xs theme-muted hover:text-[var(--drop-text)]"
            >
              إلغاء
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold theme-muted">اسم القطعة</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold theme-muted">المعرّف (slug)</label>
              <input
                type="text"
                dir="ltr"
                value={form.slug}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''),
                  }))
                }
                placeholder="desert-hoodie-v2"
                className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2 font-mono text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold theme-muted">الإصدار</label>
              <select
                value={form.dropId}
                onChange={(e) => setForm((p) => ({ ...p, dropId: e.target.value }))}
                className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2 text-sm"
              >
                {drops.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.fullTitle}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold theme-muted">السعر (د.ج)</label>
              <input
                type="number"
                dir="ltr"
                min={500}
                step={100}
                value={form.priceDzd}
                onChange={(e) => setForm((p) => ({ ...p, priceDzd: Number(e.target.value) || 0 }))}
                className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2 font-mono text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-semibold theme-muted">التصنيف</label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                placeholder="هوديات / سترات / بناطيل / تيشرتات"
                className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.isLimited}
                  onChange={(e) => setForm((p) => ({ ...p, isLimited: e.target.checked }))}
                  className="h-4 w-4 accent-[var(--drop-primary)]"
                />
                <span>وضع علامة «إصدار محدود»</span>
              </label>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold theme-muted">الوصف</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-semibold theme-muted">تفاصيل الخامة</label>
              <input
                type="text"
                value={form.fabricDetails}
                onChange={(e) => setForm((p) => ({ ...p, fabricDetails: e.target.value }))}
                className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold theme-muted">ملاحظة القصة</label>
              <input
                type="text"
                value={form.fitNote}
                onChange={(e) => setForm((p) => ({ ...p, fitNote: e.target.value }))}
                className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Stock per size */}
          <div className="grid grid-cols-4 gap-3 border-t theme-divider pt-4">
            {SIZES.map((s) => (
              <div key={s} className="space-y-1">
                <label className="block font-mono text-xs font-bold theme-muted">مخزون {s}</label>
                <input
                  type="number"
                  dir="ltr"
                  min={0}
                  value={form.stock[s]}
                  onChange={(e) => updateStock(s, e.target.value)}
                  className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2 text-center font-mono text-sm tabular-nums"
                />
              </div>
            ))}
          </div>

          {/* Images */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-end gap-2">
              <div className="flex-1 space-y-1">
                <label className="text-xs font-semibold theme-muted">الصورة الأساسية</label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.imageUrl}
                  onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
                  className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2 font-mono text-xs"
                />
              </div>
              <label className="theme-outline-btn inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-3 py-2 text-xs font-semibold">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploading ? '...' : 'رفع'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => handleUpload('imageUrl', e)}
                />
              </label>
            </div>
            <div className="flex items-end gap-2">
              <div className="flex-1 space-y-1">
                <label className="text-xs font-semibold theme-muted">الصورة البديلة عند التمرير</label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.hoverImageUrl}
                  onChange={(e) => setForm((p) => ({ ...p, hoverImageUrl: e.target.value }))}
                  className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2 font-mono text-xs"
                />
              </div>
              <label className="theme-outline-btn inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-3 py-2 text-xs font-semibold">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploading ? '...' : 'رفع'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => handleUpload('hoverImageUrl', e)}
                />
              </label>
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="theme-primary-btn inline-flex cursor-pointer items-center gap-2 rounded-sm px-5 py-2.5 text-sm font-bold disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'جاري الحفظ...' : 'حفظ المنتج'}</span>
          </button>
        </div>
      )}

      {/* Products Table */}
      <div className="overflow-x-auto border theme-divider">
        <table className="w-full min-w-[720px] border-collapse text-right text-sm">
          <thead className="border-b theme-divider bg-[var(--drop-surface)] text-xs theme-muted">
            <tr>
              <th className="px-4 py-3 font-semibold">المنتج</th>
              <th className="px-4 py-3 font-semibold">الإصدار</th>
              <th className="px-4 py-3 font-semibold">السعر</th>
              <th className="px-4 py-3 font-semibold">المخزون (S/M/L/XL)</th>
              <th className="px-4 py-3 font-semibold">إجراء</th>
            </tr>
          </thead>
          <tbody className="divide-y theme-divider">
            {products.map((p) => {
              const drop = drops.find((d) => d.id === p.dropId);
              return (
                <tr key={p.id} className="hover:bg-[var(--drop-surface)]/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        referrerPolicy="no-referrer"
                        className="h-11 w-9 shrink-0 border theme-divider object-cover"
                      />
                      <div>
                        <p className="font-bold">{p.name}</p>
                        <p className="text-xs theme-muted">{p.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-calligraphy text-base">
                    {drop?.fullTitle ?? '—'}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold tabular-nums text-[var(--drop-primary)]">
                    {formatDzd(p.priceDzd)}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums" dir="ltr">
                    {p.stock.S} / {p.stock.M} / {p.stock.L} / {p.stock.XL}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="cursor-pointer border theme-divider rounded-sm px-3 py-1.5 text-xs hover:border-[var(--drop-primary)]"
                      >
                        تعديل
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p)}
                        aria-label={`حذف ${p.name}`}
                        className="cursor-pointer rounded-sm border border-red-500/30 p-1.5 text-red-300 hover:bg-red-500/15"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
