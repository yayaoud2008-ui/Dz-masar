import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  createSeedData,
  type AuditLogData,
  type StoreSchema,
} from './seedData.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_FILE = path.join(DATA_DIR, 'masar-store.json');
const BACKUP_DIR = path.join(DATA_DIR, 'backups');
export const UPLOAD_DIR = path.resolve(process.cwd(), 'data', 'uploads');

export interface ActiveSession {
  tokenHash: string;
  csrfToken: string;
  adminId: string;
  adminEmail: string;
  adminName: string;
  role: 'SUPER_ADMIN' | 'ADMIN';
  ipHash?: string;
  userAgent?: string;
  createdAt: number;
  expiresAt: number;
}

const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

function ensureDirectories(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
}

function loadInitialStore(): StoreSchema {
  ensureDirectories();
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf8');
      const parsed = JSON.parse(raw) as StoreSchema;
      if (parsed && Array.isArray(parsed.drops) && Array.isArray(parsed.storyChapters)) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('[store] Failed to read existing store file, initializing fresh seed:', err);
  }
  const seeded = createSeedData();
  persistStoreSync(seeded);
  return seeded;
}

function persistStoreSync(state: StoreSchema): void {
  ensureDirectories();
  const tempPath = `${STORE_FILE}.tmp.${process.pid}`;
  fs.writeFileSync(tempPath, JSON.stringify(state, null, 2), 'utf8');
  fs.renameSync(tempPath, STORE_FILE);
}

class MasarStore {
  private state: StoreSchema;
  private sessions = new Map<string, ActiveSession>();
  private lastBackupAt = 0;

  constructor() {
    this.state = loadInitialStore();
  }

  getState(): StoreSchema {
    return this.state;
  }

  save(): void {
    persistStoreSync(this.state);
    this.maybeRotateBackup();
  }

  private maybeRotateBackup(): void {
    const now = Date.now();
    // Create automatic snapshot at most once every 30 minutes on write
    if (now - this.lastBackupAt < 30 * 60 * 1000) return;
    this.lastBackupAt = now;
    try {
      const stamp = new Date(now).toISOString().replace(/[:.]/g, '-');
      const backupFile = path.join(BACKUP_DIR, `masar-${stamp}.json`);
      fs.writeFileSync(backupFile, JSON.stringify(this.state), 'utf8');
      const files = fs
        .readdirSync(BACKUP_DIR)
        .filter((f) => f.startsWith('masar-') && f.endsWith('.json'))
        .sort();
      while (files.length > 8) {
        const oldest = files.shift();
        if (oldest) {
          fs.unlinkSync(path.join(BACKUP_DIR, oldest));
        }
      }
    } catch {
      // Non-fatal backup error
    }
  }

  addAudit(entry: Omit<AuditLogData, 'id' | 'createdAt'>): void {
    const log: AuditLogData = {
      id: `log-${crypto.randomUUID()}`,
      actorName: entry.actorName,
      action: entry.action,
      entity: entry.entity,
      entityId: entry.entityId,
      summary: entry.summary,
      createdAt: new Date().toISOString(),
    };
    this.state.auditLogs.unshift(log);
    if (this.state.auditLogs.length > 250) {
      this.state.auditLogs.length = 250;
    }
    this.save();
  }

  checkHealth(): boolean {
    try {
      ensureDirectories();
      fs.accessSync(DATA_DIR, fs.constants.R_OK | fs.constants.W_OK);
      return Array.isArray(this.state.drops) && Array.isArray(this.state.storyChapters);
    } catch {
      return false;
    }
  }

  createSession(params: {
    tokenHash: string;
    csrfToken: string;
    adminId: string;
    adminEmail: string;
    adminName: string;
    role: 'SUPER_ADMIN' | 'ADMIN';
    ipHash?: string;
    userAgent?: string;
  }): ActiveSession {
    this.pruneExpiredSessions();
    const now = Date.now();
    const session: ActiveSession = {
      tokenHash: params.tokenHash,
      csrfToken: params.csrfToken,
      adminId: params.adminId,
      adminEmail: params.adminEmail,
      adminName: params.adminName,
      role: params.role,
      ipHash: params.ipHash,
      userAgent: params.userAgent?.slice(0, 240),
      createdAt: now,
      expiresAt: now + SESSION_TTL_MS,
    };
    this.sessions.set(session.tokenHash, session);
    return session;
  }

  getSession(tokenHash: string): ActiveSession | null {
    const session = this.sessions.get(tokenHash);
    if (!session) return null;
    if (Date.now() > session.expiresAt) {
      this.sessions.delete(tokenHash);
      return null;
    }
    return session;
  }

  revokeSession(tokenHash: string): void {
    this.sessions.delete(tokenHash);
  }

  revokeAllSessionsForAdmin(adminId: string): void {
    for (const [k, v] of this.sessions.entries()) {
      if (v.adminId === adminId) this.sessions.delete(k);
    }
  }

  private pruneExpiredSessions(): void {
    const now = Date.now();
    for (const [k, v] of this.sessions.entries()) {
      if (v.expiresAt <= now) this.sessions.delete(k);
    }
  }
}

export const store = new MasarStore();
export const SESSION_TTL_SECONDS = Math.floor(SESSION_TTL_MS / 1000);
