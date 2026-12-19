import type {
  AdminDashboardData,
  AdminProfile,
  BootstrapPayload,
  Drop,
  Order,
  OrderStatus,
  Product,
  SizeCode,
  StoryChapter,
} from '../types.ts';

// Hold tokens strictly in JS memory (never localStorage or sessionStorage)
let memoryAuthToken: string | null = null;
let memoryCsrfToken: string | null = null;

export function setAuthMemory(token: string | null, csrfToken: string | null): void {
  memoryAuthToken = token;
  memoryCsrfToken = csrfToken;
}

export function clearAuthMemory(): void {
  memoryAuthToken = null;
  memoryCsrfToken = null;
}

async function requestJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'MasarClient',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (memoryAuthToken) {
    headers['Authorization'] = `Bearer ${memoryAuthToken}`;
  }
  if (memoryCsrfToken) {
    headers['X-CSRF-Token'] = memoryCsrfToken;
  }
  const response = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (!response.ok) {
    let errorMessage = 'حدث خطأ أثناء الاتصال بالخادم.';
    try {
      const errBody = (await response.json()) as { error?: string; requiresTotp?: boolean };
      if (errBody?.error) errorMessage = errBody.error;
      const err = new Error(errorMessage) as Error & { status?: number; requiresTotp?: boolean };
      err.status = response.status;
      err.requiresTotp = errBody.requiresTotp;
      throw err;
    } catch (e) {
      if (e instanceof Error && (e as Error & { status?: number }).status) {
        throw e;
      }
      throw new Error(errorMessage);
    }
  }

  return (await response.json()) as T;
}

export const api = {
  getBootstrap: () => requestJson<BootstrapPayload>('/api/public/bootstrap'),

  createOrder: (payload: {
    customerName: string;
    phone: string;
    wilayaCode: number;
    address: string;
    productId: string;
    size: SizeCode;
    website?: string;
    turnstileToken?: string;
  }) =>
    requestJson<{ order: Order; whatsappPhone: string }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  trackOrder: (orderNumber: string, phoneLast4: string) =>
    requestJson<{
      order: {
        orderNumber: string;
        productName: string;
        dropName: string;
        size: SizeCode;
        wilayaName: string;
        totalDzd: number;
        status: OrderStatus;
        createdAt: string;
      };
    }>(
      `/api/orders/track?orderNumber=${encodeURIComponent(orderNumber)}&phoneLast4=${encodeURIComponent(phoneLast4)}`,
    ),

  getAdminAuthStatus: () =>
    requestJson<{
      setupRequired: boolean;
      authenticated: boolean;
      csrfToken: string | null;
      admin: AdminProfile | null;
    }>('/api/admin/auth/status'),

  setupAdmin: async (payload: { email: string; name: string; password: string }) => {
    const res = await requestJson<{
      token: string;
      csrfToken: string;
      admin: AdminProfile;
    }>('/api/admin/auth/setup', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setAuthMemory(res.token, res.csrfToken);
    return res;
  },

  loginAdmin: async (payload: { email: string; password: string; totpCode?: string }) => {
    const res = await requestJson<{
      token: string;
      csrfToken: string;
      admin: AdminProfile;
    }>('/api/admin/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setAuthMemory(res.token, res.csrfToken);
    return res;
  },

  logoutAdmin: async () => {
    try {
      await requestJson<{ ok: boolean }>('/api/admin/auth/logout', { method: 'POST' });
    } finally {
      clearAuthMemory();
    }
  },

  getDashboard: () => requestJson<AdminDashboardData>('/api/admin/dashboard'),

  updateStoryChapter: (id: string, payload: Partial<StoryChapter>) =>
    requestJson<{ chapter: StoryChapter }>(`/api/admin/story/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  createDrop: (payload: Omit<Drop, 'id' | 'sortOrder'>) =>
    requestJson<{ drop: Drop }>('/api/admin/drops', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateDrop: (id: string, payload: Partial<Drop>) =>
    requestJson<{ drop: Drop }>(`/api/admin/drops/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteDrop: (id: string) =>
    requestJson<{ ok: boolean }>(`/api/admin/drops/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  createProduct: (payload: Omit<Product, 'id' | 'sortOrder'>) =>
    requestJson<{ product: Product }>('/api/admin/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateProduct: (id: string, payload: Partial<Product>) =>
    requestJson<{ product: Product }>(`/api/admin/products/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteProduct: (id: string) =>
    requestJson<{ ok: boolean }>(`/api/admin/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  updateOrderStatus: (id: string, status: OrderStatus, notes?: string) =>
    requestJson<{ order: Order }>(`/api/admin/orders/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, notes }),
    }),

  downloadOrdersCsv: async (statusFilter: string) => {
    const headers: Record<string, string> = {
      'X-Requested-With': 'MasarClient',
    };
    if (memoryAuthToken) headers['Authorization'] = `Bearer ${memoryAuthToken}`;
    const res = await fetch(
      `/api/admin/orders/export?status=${encodeURIComponent(statusFilter)}`,
      { headers, credentials: 'include' },
    );
    if (!res.ok) throw new Error('تعذر تصدير الطلبات.');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'masar-orders.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },

  uploadImage: (filename: string, dataBase64: string) =>
    requestJson<{ url: string; mime: string; sizeBytes: number }>('/api/admin/upload', {
      method: 'POST',
      body: JSON.stringify({ filename, dataBase64 }),
    }),

  initTotp: () =>
    requestJson<{ secret: string; otpauthUrl: string }>('/api/admin/security/totp/init', {
      method: 'POST',
    }),

  enableTotp: (code: string) =>
    requestJson<{ ok: boolean; totpEnabled: boolean }>('/api/admin/security/totp/enable', {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),

  disableTotp: () =>
    requestJson<{ ok: boolean; totpEnabled: boolean }>('/api/admin/security/totp/disable', {
      method: 'POST',
    }),
};
