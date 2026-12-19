import { Eye, Plus, RotateCcw, Save, Trash2, Upload } from 'lucide-react';
import { useState, type ChangeEvent } from 'react';
import { CalligraphyLogo } from '../CalligraphyLogo.tsx';
import { DropPatternOverlay } from '../DropPattern.tsx';
import { api } from '../../lib/api.ts';
import { getContrastingTextColor, safeHex } from '../../lib/theme.ts';
import {
  DROP_STATUS_LABELS,
  PATTERN_LABELS,
  type Drop,
  type DropPattern,
  type DropStatus,
  type DropThemeColors,
} from '../../types.ts';
import { fileToBase64 } from './AdminStoryTab.tsx';

interface AdminDropsTabProps {
  drops: Drop[];
  onRefresh: () => Promise<void>;
  onPreviewTheme: (colors: DropThemeColors | null) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

const EMPTY_DROP_FORM: Omit<Drop, 'id' | 'sortOrder'> = {
  slug: '',
  name: '',
  fullTitle: 'مسار ',
  tagline: '',
  story: '',
  coverUrl: '/src/assets/images/drop_desert_1797706436516.jpg',
  coverType: 'image',
  posterUrl: '',
  status: 'available',
  launchDate: null,
  primaryColor: '#D4A843',
  secondaryColor: '#8F6B24',
  bgColor: '#0A0A0B',
  textColor: '#F3F0EA',
  svgPattern: 'dunes',
  location: '',
  lookbook: [],
};

export function AdminDropsTab({
  drops,
  onRefresh,
  onPreviewTheme,
  onNotify,
}: AdminDropsTabProps) {
  const [editingId, setEditingId] = useState<string | 'new' | null>(null);
  const [form, setForm] = useState<Omit<Drop, 'id' | 'sortOrder'>>(EMPTY_DROP_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [livePreviewing, setLivePreviewing] = useState(false);

  const openEdit = (drop: Drop) => {
    setEditingId(drop.id);
    setForm({
      slug: drop.slug,
      name: drop.name,
      fullTitle: drop.fullTitle,
      tagline: drop.tagline,
      story: drop.story,
      coverUrl: drop.coverUrl,
      coverType: drop.coverType,
      posterUrl: drop.posterUrl ?? '',
      status: drop.status,
      launchDate: drop.launchDate ? drop.launchDate.slice(0, 16) : null,
      primaryColor: drop.primaryColor,
      secondaryColor: drop.secondaryColor,
      bgColor: drop.bgColor,
      textColor: drop.textColor,
      svgPattern: drop.svgPattern,
      location: drop.location,
      lookbook: drop.lookbook,
    });
  };

  const openNew = () => {
    setEditingId('new');
    setForm({ ...EMPTY_DROP_FORM });
  };

  const closeForm = () => {
    setEditingId(null);
    setLivePreviewing(false);
    onPreviewTheme(null);
  };

  const updateColor = (
    key: 'primaryColor' | 'secondaryColor' | 'bgColor' | 'textColor',
    value: string,
  ) => {
    const next = { ...form, [key]: value };
    setForm(next);
    if (livePreviewing) {
      onPreviewTheme({
        primaryColor: next.primaryColor,
        secondaryColor: next.secondaryColor,
        bgColor: next.bgColor,
        textColor: next.textColor,
      });
    }
  };

  const toggleLiveSitePreview = () => {
    if (livePreviewing) {
      setLivePreviewing(false);
      onPreviewTheme(null);
    } else {
      setLivePreviewing(true);
      onPreviewTheme({
        primaryColor: form.primaryColor,
        secondaryColor: form.secondaryColor,
        bgColor: form.bgColor,
        textColor: form.textColor,
      });
    }
  };

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const b64 = await fileToBase64(file);
      const res = await api.uploadImage(file.name, b64);
      setForm((prev) => ({ ...prev, coverUrl: res.url, coverType: 'image' }));
      onNotify('تم رفع صورة الغلاف بنجاح.');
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
      const payload = {
        ...form,
        launchDate: form.launchDate ? new Date(form.launchDate).toISOString() : null,
        lookbook: form.lookbook.length > 0 ? form.lookbook : [form.coverUrl],
      };
      if (editingId === 'new') {
        await api.createDrop(payload);
        onNotify(`تم إنشاء إصدار "${form.fullTitle}" بنجاح.`);
      } else if (editingId) {
        await api.updateDrop(editingId, payload);
        onNotify(`تم حفظ تعديلات "${form.fullTitle}" بنجاح.`);
      }
      await onRefresh();
      closeForm();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'تعذر حفظ الإصدار.', true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (drop: Drop) => {
    if (!window.confirm(`هل أنت متأكد من حذف إصدار "${drop.fullTitle}" وجميع منتجاته؟`)) return;
    try {
      await api.deleteDrop(drop.id);
      await onRefresh();
      onNotify(`تم حذف إصدار "${drop.fullTitle}".`);
      if (editingId === drop.id) closeForm();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'تعذر حذف الإصدار.', true);
    }
  };

  const safePrimary = safeHex(form.primaryColor, '#D4A843');
  const safeBg = safeHex(form.bgColor, '#0A0A0B');
  const safeText = safeHex(form.textColor, '#F3F0EA');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black">إدارة الدروب والثيمات الديناميكية</h2>
          <p className="text-xs theme-muted">
            اختر ألوان كل إصدار مع معاينة فورية حية قبل الحفظ — تُتحقق قيم Hex تلقائياً على الخادم.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="theme-primary-btn inline-flex cursor-pointer items-center gap-2 rounded-sm px-4 py-2.5 text-xs font-bold"
        >
          <Plus className="h-4 w-4" />
          <span>إصدار جديد</span>
        </button>
      </div>

      {/* Live Drop Editor Panel */}
      {editingId && (
        <div className="grid gap-6 border theme-divider bg-[var(--drop-surface)] p-5 sm:p-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b theme-divider pb-3">
              <h3 className="font-bold">
                {editingId === 'new' ? 'إضافة إصدار جديد' : `تعديل: ${form.fullTitle}`}
              </h3>
              <button
                type="button"
                onClick={closeForm}
                className="cursor-pointer text-xs theme-muted hover:text-[var(--drop-text)]"
              >
                إلغاء
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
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
                  placeholder="oasis"
                  className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2 font-mono text-xs focus:border-[var(--drop-primary)] focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold theme-muted">الاسم القصير</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="الواحة"
                  className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2 text-sm focus:border-[var(--drop-primary)] focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold theme-muted">الاسم بالخط العربي</label>
                <input
                  type="text"
                  value={form.fullTitle}
                  onChange={(e) => setForm((p) => ({ ...p, fullTitle: e.target.value }))}
                  placeholder="مسار الواحة"
                  className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2 text-sm focus:border-[var(--drop-primary)] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold theme-muted">الوصف المختصر</label>
                <input
                  type="text"
                  value={form.tagline}
                  onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))}
                  className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2 text-sm focus:border-[var(--drop-primary)] focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold theme-muted">الموقع الجغرافي</label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                  placeholder="جانت · الجزائر"
                  className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2 text-sm focus:border-[var(--drop-primary)] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold theme-muted">قصة الإصدار</label>
              <textarea
                rows={3}
                value={form.story}
                onChange={(e) => setForm((p) => ({ ...p, story: e.target.value }))}
                className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2 text-sm leading-relaxed focus:border-[var(--drop-primary)] focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold theme-muted">الحالة</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as DropStatus }))}
                  className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2 text-sm"
                >
                  {(Object.keys(DROP_STATUS_LABELS) as DropStatus[]).map((st) => (
                    <option key={st} value={st}>
                      {DROP_STATUS_LABELS[st]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold theme-muted">النقش الخلفي (SVG)</label>
                <select
                  value={form.svgPattern}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, svgPattern: e.target.value as DropPattern }))
                  }
                  className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2 text-sm"
                >
                  {(Object.keys(PATTERN_LABELS) as DropPattern[]).map((pat) => (
                    <option key={pat} value={pat}>
                      {PATTERN_LABELS[pat]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold theme-muted">موعد الإطلاق (اختياري)</label>
                <input
                  type="datetime-local"
                  dir="ltr"
                  value={form.launchDate ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, launchDate: e.target.value || null }))}
                  className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2 font-mono text-xs"
                />
              </div>
            </div>

            {/* Cover media */}
            <div className="grid gap-3 sm:grid-cols-12">
              <div className="space-y-1 sm:col-span-9">
                <label className="text-xs font-semibold theme-muted">رابط صورة الغلاف</label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.coverUrl}
                  onChange={(e) => setForm((p) => ({ ...p, coverUrl: e.target.value }))}
                  className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2 font-mono text-xs"
                />
              </div>
              <div className="flex items-end sm:col-span-3">
                <label className="theme-outline-btn inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-sm px-3 py-2 text-xs font-semibold">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploading ? 'رفع...' : 'رفع غلاف'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={handleUpload}
                  />
                </label>
              </div>
            </div>

            {/* 4 Color Pickers */}
            <div className="grid grid-cols-2 gap-3 border-t theme-divider pt-4 sm:grid-cols-4">
              {(
                [
                  { key: 'primaryColor', label: 'اللون الأساسي' },
                  { key: 'secondaryColor', label: 'اللون الثانوي' },
                  { key: 'bgColor', label: 'الخلفية' },
                  { key: 'textColor', label: 'لون النص' },
                ] as const
              ).map(({ key, label }) => (
                <div key={key} className="space-y-1.5">
                  <label className="block text-xs font-semibold theme-muted">{label}</label>
                  <div className="flex items-center gap-2 border theme-divider bg-[var(--drop-bg)] p-1.5">
                    <input
                      type="color"
                      value={safeHex(form[key], '#000000')}
                      onChange={(e) => updateColor(key, e.target.value.toUpperCase())}
                      className="h-7 w-7 cursor-pointer border-0 bg-transparent p-0"
                    />
                    <input
                      type="text"
                      dir="ltr"
                      maxLength={7}
                      value={form[key]}
                      onChange={(e) => updateColor(key, e.target.value.toUpperCase())}
                      className="w-full bg-transparent font-mono text-xs uppercase focus:outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="theme-primary-btn inline-flex cursor-pointer items-center gap-2 rounded-sm px-5 py-2.5 text-sm font-bold disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'جاري الحفظ...' : 'حفظ الإصدار'}</span>
              </button>

              <button
                type="button"
                onClick={toggleLiveSitePreview}
                className="theme-outline-btn inline-flex cursor-pointer items-center gap-2 rounded-sm px-4 py-2.5 text-xs font-semibold"
              >
                {livePreviewing ? <RotateCcw className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                <span>{livePreviewing ? 'إنهاء معاينة الموقع' : 'معاينة الثيم على الموقع'}</span>
              </button>
            </div>
          </div>

          {/* LIVE MINI THEME PREVIEW CARD */}
          <div className="flex flex-col justify-center lg:col-span-5">
            <p className="mb-2 text-xs font-semibold theme-muted">معاينة الثيم المباشرة</p>
            <div
              className="relative flex min-h-[300px] flex-col justify-end overflow-hidden border p-6 transition-colors duration-500"
              style={{
                backgroundColor: safeBg,
                color: safeText,
                borderColor: `${safePrimary}55`,
              }}
            >
              {form.coverUrl && (
                <img
                  src={form.coverUrl}
                  alt="معاينة"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover opacity-40"
                />
              )}
              <div
                className="pointer-events-none absolute inset-0"
                style={{ ['--drop-primary' as string]: safePrimary }}
              >
                <DropPatternOverlay pattern={form.svgPattern} className="opacity-20" />
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `radial-gradient(ellipse at bottom, ${safePrimary}33 0%, ${safeBg}E6 78%)`,
                }}
              />

              <div className="relative z-10 space-y-3">
                <p className="text-xs font-semibold" style={{ color: safePrimary }}>
                  {DROP_STATUS_LABELS[form.status]} · {form.location || 'الجزائر'}
                </p>
                <CalligraphyLogo text={form.fullTitle || 'مسار'} size="lg" />
                <p className="text-xs leading-relaxed opacity-85">
                  {form.tagline || 'هكذا سيظهر عنوان الإصدار وألوانه للزوار.'}
                </p>
                <div className="pt-2">
                  <span
                    className="inline-block rounded-sm px-4 py-2 text-xs font-bold"
                    style={{
                      backgroundColor: safePrimary,
                      color: getContrastingTextColor(safePrimary),
                    }}
                  >
                    اطلب الآن
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Existing drops list */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {drops.map((drop) => (
          <div key={drop.id} className="flex flex-col justify-between gap-4 border theme-divider bg-[var(--drop-surface)] p-4">
            <div className="space-y-3">
              <div className="relative h-32 overflow-hidden border theme-divider">
                <img
                  src={drop.coverUrl}
                  alt={drop.fullTitle}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div
                  className="absolute inset-x-0 bottom-0 flex h-2"
                  aria-hidden="true"
                >
                  <span className="flex-1" style={{ backgroundColor: drop.primaryColor }} />
                  <span className="flex-1" style={{ backgroundColor: drop.secondaryColor }} />
                  <span className="flex-1" style={{ backgroundColor: drop.bgColor }} />
                  <span className="flex-1" style={{ backgroundColor: drop.textColor }} />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-calligraphy text-2xl">{drop.fullTitle}</span>
                  <span className="text-xs" style={{ color: drop.primaryColor }}>
                    {DROP_STATUS_LABELS[drop.status]}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs theme-muted">{drop.tagline}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 border-t theme-divider pt-3">
              <button
                type="button"
                onClick={() => openEdit(drop)}
                className="theme-outline-btn flex-1 cursor-pointer rounded-sm py-2 text-xs font-semibold"
              >
                تعديل الثيم والبيانات
              </button>
              <button
                type="button"
                onClick={() => handleDelete(drop)}
                aria-label={`حذف ${drop.fullTitle}`}
                className="cursor-pointer rounded-sm border border-red-500/30 p-2 text-red-300 hover:bg-red-500/15"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
