import { Save, Upload } from 'lucide-react';
import { useState, type ChangeEvent } from 'react';
import { api } from '../../lib/api.ts';
import type { StoryChapter } from '../../types.ts';

interface AdminStoryTabProps {
  chapters: StoryChapter[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

export async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('تعذر قراءة الملف.'));
    reader.readAsDataURL(file);
  });
}

export function AdminStoryTab({ chapters, onRefresh, onNotify }: AdminStoryTabProps) {
  const [drafts, setDrafts] = useState<Record<string, StoryChapter>>(() =>
    Object.fromEntries(chapters.map((c) => [c.id, { ...c }])),
  );
  const [savingId, setSavingId] = useState<string | null>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  const updateField = (id: string, patch: Partial<StoryChapter>) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...(prev[id] ?? chapters.find((c) => c.id === id)!), ...patch },
    }));
  };

  const handleSave = async (id: string) => {
    const draft = drafts[id];
    if (!draft) return;
    setSavingId(id);
    try {
      await api.updateStoryChapter(id, {
        title: draft.title,
        subtitle: draft.subtitle,
        body: draft.body,
        mediaUrl: draft.mediaUrl,
        mediaType: draft.mediaType,
        posterUrl: draft.posterUrl ?? '',
        location: draft.location ?? '',
      });
      await onRefresh();
      onNotify(`تم حفظ "${draft.title}" بنجاح.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'تعذر حفظ الفصل.', true);
    } finally {
      setSavingId(null);
    }
  };

  const handleUpload = async (id: string, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingId(id);
    try {
      const b64 = await fileToBase64(file);
      const res = await api.uploadImage(file.name, b64);
      updateField(id, { mediaUrl: res.url, mediaType: 'image' });
      onNotify('تم رفع الصورة وفحصها بنجاح — اضغط حفظ لتطبيقها.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'فشل رفع الصورة.', true);
    } finally {
      setUploadingId(null);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-black">محرر قصة العلامة</h2>
        <p className="text-xs theme-muted">
          عدّل فصول قصة «مسار» الظاهرة في صفحة الدخول الرئيسية مع الصور أو روابط الفيديو.
        </p>
      </div>

      <div className="space-y-6">
        {chapters.map((chapter) => {
          const draft = drafts[chapter.id] ?? chapter;
          return (
            <div key={chapter.id} className="space-y-4 border theme-divider bg-[var(--drop-surface)] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b theme-divider pb-3">
                <span className="text-sm font-bold text-[var(--drop-primary)]">
                  {chapter.chapterNum}
                </span>
                <button
                  type="button"
                  disabled={savingId === chapter.id}
                  onClick={() => handleSave(chapter.id)}
                  className="theme-primary-btn inline-flex cursor-pointer items-center gap-2 rounded-sm px-4 py-2 text-xs font-bold disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{savingId === chapter.id ? 'جاري الحفظ...' : 'حفظ الفصل'}</span>
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold theme-muted">العنوان الرئيسي</label>
                  <input
                    type="text"
                    value={draft.title}
                    onChange={(e) => updateField(chapter.id, { title: e.target.value })}
                    className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2.5 text-sm focus:border-[var(--drop-primary)] focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold theme-muted">الموقع الجغرافي</label>
                  <input
                    type="text"
                    value={draft.location ?? ''}
                    onChange={(e) => updateField(chapter.id, { location: e.target.value })}
                    className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2.5 text-sm focus:border-[var(--drop-primary)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold theme-muted">العنوان الفرعي</label>
                <input
                  type="text"
                  value={draft.subtitle}
                  onChange={(e) => updateField(chapter.id, { subtitle: e.target.value })}
                  className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2.5 text-sm focus:border-[var(--drop-primary)] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold theme-muted">نص القصة</label>
                <textarea
                  rows={3}
                  value={draft.body}
                  onChange={(e) => updateField(chapter.id, { body: e.target.value })}
                  className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2.5 text-sm leading-relaxed focus:border-[var(--drop-primary)] focus:outline-none"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-12">
                <div className="space-y-1.5 md:col-span-3">
                  <label className="block text-xs font-semibold theme-muted">نوع الوسائط</label>
                  <select
                    value={draft.mediaType}
                    onChange={(e) =>
                      updateField(chapter.id, { mediaType: e.target.value as 'image' | 'video' })
                    }
                    className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2.5 text-sm focus:border-[var(--drop-primary)] focus:outline-none"
                  >
                    <option value="image">صورة</option>
                    <option value="video">فيديو</option>
                  </select>
                </div>

                <div className="space-y-1.5 md:col-span-6">
                  <label className="block text-xs font-semibold theme-muted">رابط الصورة أو الفيديو</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={draft.mediaUrl}
                    onChange={(e) => updateField(chapter.id, { mediaUrl: e.target.value })}
                    className="w-full rounded-sm border theme-divider bg-[var(--drop-bg)] px-3 py-2.5 text-right font-mono text-xs focus:border-[var(--drop-primary)] focus:outline-none"
                  />
                </div>

                <div className="flex items-end md:col-span-3">
                  <label className="theme-outline-btn inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm px-3 py-2.5 text-xs font-semibold">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploadingId === chapter.id ? 'جاري الرفع...' : 'رفع صورة'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      onChange={(e) => handleUpload(chapter.id, e)}
                    />
                  </label>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
