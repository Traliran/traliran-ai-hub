// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Traliran

/**
 * IndexedDB wrapper for project storage.
 *
 * Features:
 * - Version-control commits (IndexedDB 'commits' store)
 * - Key/value storage backing the STORAGE facade ('kv' store)
 * - Cloud sync via DB_CONNECTOR when logged in
 *
 * projectDB methods used by ide.js:
 * - projectDB.saveCommit(commitData)
 * - projectDB.getAllCommits()
 * - projectDB.deleteCommit(commitId)
 * - projectDB.deleteCommitsByRepo(repoId)
 */

class ProjectDB {
    constructor(dbName = 'WebAppDB', version = 2) {
        this.dbName = dbName;
        this.version = version;
        this.db = null;
        this.initPromise = this.init();
    }

    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);

            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                // Store for files: key = filePath, value = { content, language, lastModified }
                if (!db.objectStoreNames.contains('files')) {
                    db.createObjectStore('files', { keyPath: 'path' });
                }
                // Store for settings/metadata
                if (!db.objectStoreNames.contains('meta')) {
                    db.createObjectStore('meta', { keyPath: 'key' });
                }
                // Store for version control commits
                if (!db.objectStoreNames.contains('commits')) {
                    db.createObjectStore('commits', { keyPath: 'id' });
                }
                // Store for generic key/value data (replaces localStorage)
                if (!db.objectStoreNames.contains('kv')) {
                    db.createObjectStore('kv', { keyPath: 'key' });
                }
            };

            request.onsuccess = (event) => {
                this.db = event.target.result;
                console.log('✅ IndexedDB initialized');
                resolve(this.db);
            };

            request.onerror = (event) => {
                console.error('❌ IndexedDB error:', event.target.error);
                reject(event.target.error);
            };
        });
    }

    /**
     * Save a version control commit snapshot
     * @param {Object} commitData - Commit object with id, timestamp, message, snapshot
     */
    async saveCommit(commitData) {
        await this.initPromise;
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction('commits', 'readwrite');
            const store = tx.objectStore('commits');
            const req = store.put(commitData);
            req.onsuccess = () => {
                console.log('[VERSION] Commit saved to IndexedDB:', commitData.id);
                resolve(commitData);
            };
            req.onerror = () => reject(req.error);
        });
    }

    /**
     * Get all commits sorted by timestamp (newest first)
     * @returns {Promise<Array>} Array of commit objects
     */
    async getAllCommits() {
        await this.initPromise;
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction('commits', 'readonly');
            const store = tx.objectStore('commits');
            const req = store.getAll();
            req.onsuccess = () => {
                const commits = req.result || [];
                commits.sort((a, b) => b.timestamp - a.timestamp);
                resolve(commits);
            };
            req.onerror = () => reject(req.error);
        });
    }

    /**
     * Delete a single commit by ID (repo/branch cleanup).
     * @param {string} commitId - Commit ID
     */
    async deleteCommit(commitId) {
        await this.initPromise;
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction('commits', 'readwrite');
            const req = tx.objectStore('commits').delete(commitId);
            req.onsuccess = () => resolve(true);
            req.onerror = () => reject(req.error);
        });
    }

    /**
     * Delete all commits bound to a repository (repo cleanup).
     * Legacy commits without repoId are treated as part of repo_main.
     * @param {string} repoId - Repository ID
     */
    async deleteCommitsByRepo(repoId) {
        await this.initPromise;
        const all = await this.getAllCommits();
        const targets = all.filter((c) => (c.repoId || 'repo_main') === repoId);
        for (const c of targets) {
            await this.deleteCommit(c.id);
        }
        return targets.length;
    }

    /**
     * Save a metadata record (used for persistent handles and small settings).
     * @param {string} key - Metadata key
     * @param {*} value - Structured-cloneable value
     */
    async saveMeta(key, value) {
        await this.initPromise;
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction('meta', 'readwrite');
            const req = tx.objectStore('meta').put({ key, value });
            req.onsuccess = () => resolve(value);
            req.onerror = () => reject(req.error);
        });
    }

    /**
     * Read a metadata record, or null when it does not exist.
     * @param {string} key - Metadata key
     */
    async getMeta(key) {
        await this.initPromise;
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction('meta', 'readonly');
            const req = tx.objectStore('meta').get(key);
            req.onsuccess = () => resolve(req.result ? req.result.value : null);
            req.onerror = () => reject(req.error);
        });
    }

    /**
     * Delete a metadata record.
     * @param {string} key - Metadata key
     */
    async deleteMeta(key) {
        await this.initPromise;
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction('meta', 'readwrite');
            const req = tx.objectStore('meta').delete(key);
            req.onsuccess = () => resolve(true);
            req.onerror = () => reject(req.error);
        });
    }

}

// Global instance - accessible by ide.js and other modules
window.projectDB = new ProjectDB();

/**
 * KV_STORE - Async key/value access to the IndexedDB 'kv' store.
 * Backs the STORAGE facade below.
 */
const KV_STORE = {
    async _getDB() {
        await window.projectDB.initPromise;
        return window.projectDB.db;
    },

    async getAll() {
        const db = await this._getDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction('kv', 'readonly');
            const req = tx.objectStore('kv').getAll();
            req.onsuccess = () => resolve(req.result || []);
            req.onerror = () => reject(req.error);
        });
    },

    async get(key) {
        const db = await this._getDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction('kv', 'readonly');
            const req = tx.objectStore('kv').get(key);
            req.onsuccess = () => resolve(req.result ? req.result.value : null);
            req.onerror = () => reject(req.error);
        });
    },

    async set(key, value) {
        const db = await this._getDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction('kv', 'readwrite');
            tx.objectStore('kv').put({ key, value });
            // Resolve only after the transaction commits, so callers never
            // treat data as durable while it is still pending on disk.
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
            tx.onabort = () => reject(tx.error || new Error('Transaction aborted'));
        });
    },

    async remove(key) {
        const db = await this._getDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction('kv', 'readwrite');
            tx.objectStore('kv').delete(key);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
            tx.onabort = () => reject(tx.error || new Error('Transaction aborted'));
        });
    }
};

/**
 * STORAGE - Synchronous key/value facade over IndexedDB that mirrors the
 * old localStorage API (getItem/setItem/removeItem/keys/length).
 *
 * - Reads/writes go through an in-memory mirror of the IndexedDB 'kv' store,
 *   so existing synchronous call sites keep working unchanged.
 * - Every write is persisted to IndexedDB asynchronously.
 * - On the first load, legacy localStorage data is copied into IndexedDB
 *   (marked by the '_storage_migrated' record) and the app's own localStorage
 *   keys are then removed, so no user data is lost and IndexedDB becomes the
 *   sole source of truth.
 * - Cross-tab notification (previously provided by the browser 'storage'
 *   event) is preserved via BroadcastChannel, re-dispatching synthetic
 *   'storage' events so existing listeners keep working.
 */
const MIGRATION_MARKER = '_storage_migrated';
// Reserved prefix for the synchronous write-ahead log. It keeps unsaved
// settings alive if the tab closes before IndexedDB finishes a transaction.
const WAL_PREFIX = '_storage_wal__';

const STORAGE = {
    _cache: {},
    _pendingWrites: {},
    _channel: null,
    _readyPromise: null,
    _initialized: false,
    _idbAvailable: true,
    _writeSeq: 0,

    async init() {
        // Best-effort seed from legacy localStorage (only this app's keys are
        // managed). It feeds the synchronous startup reads and is the source
        // for the one-time migration and the IndexedDB-unavailable fallback.
        const legacy = {};
        try {
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (k !== null && STORAGE._isManagedKey(k)) legacy[k] = localStorage.getItem(k);
            }
        } catch (e) {
            console.error('[STORAGE] Legacy seed error:', e);
        }
        const wal = this._readWal();
        this._cache = { ...legacy };

        try {
            await window.projectDB.initPromise;

            let records = [];
            try {
                records = await KV_STORE.getAll();
            } catch (e) {
                console.error('[STORAGE] IndexedDB load error:', e);
            }
            const idb = {};
            for (const rec of records) {
                if (rec && rec.key !== undefined) idb[rec.key] = rec.value;
            }

            const migrated = idb[MIGRATION_MARKER] === 'true';

            if (migrated) {
                // IndexedDB is authoritative. Any managed keys still present in
                // localStorage are fallback writes from an interrupted save, so
                // they are newer than the IndexedDB values.
                const pendingSnap = { ...this._cache };
                this._cache = { ...idb };
                delete this._cache[MIGRATION_MARKER];
                for (const k of Object.keys(this._pendingWrites)) {
                    if (pendingSnap[k] === undefined) delete this._cache[k];
                    else this._cache[k] = pendingSnap[k];
                }
                for (const [k, v] of Object.entries(legacy)) {
                    if (!this._pendingWrites[k]) this._cache[k] = v;
                }
            } else {
                // First migration: overlay any existing IndexedDB values over the
                // legacy seed, persist the merged cache, and mark migration done.
                for (const [k, v] of Object.entries(idb)) {
                    if (!this._pendingWrites[k]) this._cache[k] = v;
                }
            }

            this._applyWal(wal);
            this._idbAvailable = true;

            if (migrated) {
                // Persist recovered fallback/WAL values back into IndexedDB.
                for (const k of Object.keys(legacy)) {
                    if (this._pendingWrites[k]) continue;
                    if (!Object.prototype.hasOwnProperty.call(this._cache, k)) continue;
                    await KV_STORE.set(k, this._cache[k]);
                }
                for (const [k, rec] of Object.entries(wal)) {
                    if (this._pendingWrites[k]) continue;
                    if (rec.deleted) await KV_STORE.remove(k);
                    else await KV_STORE.set(k, rec.value);
                }
            } else {
                for (const k of Object.keys(this._cache)) {
                    if (this._pendingWrites[k]) continue;
                    await KV_STORE.set(k, this._cache[k]);
                }
                for (const [k, rec] of Object.entries(wal)) {
                    if (this._pendingWrites[k]) continue;
                    if (rec.deleted) await KV_STORE.remove(k);
                }
                await KV_STORE.set(MIGRATION_MARKER, 'true');
            }

            // IndexedDB now holds the data; drop the synchronous copies.
            for (const [k, rec] of Object.entries(wal)) {
                if (this._pendingWrites[k]) continue;
                if (rec.seq === undefined) this._clearWal(k);
                else this._clearWalIfSeq(k, rec.seq);
            }
            // IndexedDB is authoritative now. Remove every legacy copy,
            // including keys written during init, because their latest value
            // is either already committed or held in the WAL.
            for (const k of Object.keys(legacy)) {
                try { localStorage.removeItem(k); } catch (e) {}
            }
        } catch (e) {
            console.error('[STORAGE] IndexedDB unavailable, using legacy fallback:', e);
            this._idbAvailable = false;
            this._applyWal(wal);
            this._flushWalToFallback(wal);
        }

        this._setupChannel();
        this._pendingWrites = {};
        this._initialized = true;
    },

    _isManagedKey(key) {
        return typeof key === 'string' && (key.startsWith('gem_') || key.startsWith('ide_'));
    },

    _readWal() {
        const wal = {};
        try {
            for (let i = 0; i < localStorage.length; i++) {
                const storageKey = localStorage.key(i);
                if (!storageKey || !storageKey.startsWith(WAL_PREFIX)) continue;
                const key = storageKey.slice(WAL_PREFIX.length);
                const raw = localStorage.getItem(storageKey);
                if (!raw) continue;
                try {
                    const rec = JSON.parse(raw);
                    if (rec && (rec.deleted || typeof rec.value === 'string')) wal[key] = rec;
                } catch (e) {
                    // Ignore corrupt pending-write records.
                }
            }
        } catch (e) {
            console.error('[STORAGE] Pending write read error:', e);
        }
        return wal;
    },

    _applyWal(wal) {
        for (const [key, rec] of Object.entries(wal || {})) {
            if (rec.deleted) delete this._cache[key];
            else this._cache[key] = rec.value;
        }
    },

    _writeWal(key, rec) {
        try {
            localStorage.setItem(WAL_PREFIX + key, JSON.stringify(rec));
        } catch (e) {
            console.error('[STORAGE] Pending write error:', e);
        }
    },

    _clearWal(key) {
        try { localStorage.removeItem(WAL_PREFIX + key); } catch (e) {}
    },

    _clearWalIfSeq(key, seq) {
        try {
            const raw = localStorage.getItem(WAL_PREFIX + key);
            if (!raw) return;
            const rec = JSON.parse(raw);
            if (rec && rec.seq === seq) localStorage.removeItem(WAL_PREFIX + key);
        } catch (e) {}
    },

    _writeFallback(key, value) {
        try {
            localStorage.setItem(key, String(value));
        } catch (e) {
            console.error('[STORAGE] Fallback write error:', e);
        }
    },

    _removeFallback(key) {
        try { localStorage.removeItem(key); } catch (e) {}
    },

    _flushWalToFallback(wal) {
        for (const [key, rec] of Object.entries(wal || {})) {
            if (rec.deleted) this._removeFallback(key);
            else this._writeFallback(key, rec.value);
            if (rec.seq === undefined) this._clearWal(key);
            else this._clearWalIfSeq(key, rec.seq);
        }
    },

    _disableIdb() {
        if (!this._idbAvailable) return;
        this._idbAvailable = false;
        this._flushWalToFallback(this._readWal());
    },

    ready() {
        return this._readyPromise;
    },

    getItem(key) {
        return Object.prototype.hasOwnProperty.call(this._cache, key) ? this._cache[key] : null;
    },

    setItem(key, value) {
        const val = String(value);
        const oldValue = this.getItem(key);
        this._cache[key] = val;
        if (!this._initialized) this._pendingWrites[key] = true;
        if (this._channel) {
            this._channel.postMessage({ type: 'storage', key, newValue: val, oldValue });
        }

        if (!this._idbAvailable) {
            this._writeFallback(key, val);
            return;
        }

        const seq = ++this._writeSeq;
        this._writeWal(key, { value: val, seq });
        KV_STORE.set(key, val)
            .then(() => this._clearWalIfSeq(key, seq))
            .catch(e => {
                console.error('[STORAGE] set error:', e);
                this._disableIdb();
                this._writeFallback(key, val);
            });
    },

    removeItem(key) {
        const oldValue = this.getItem(key);
        delete this._cache[key];
        if (!this._initialized) this._pendingWrites[key] = true;
        if (this._channel) {
            this._channel.postMessage({ type: 'storage', key, newValue: null, oldValue });
        }

        if (!this._idbAvailable) {
            this._removeFallback(key);
            return;
        }

        const seq = ++this._writeSeq;
        this._writeWal(key, { deleted: true, seq });
        KV_STORE.remove(key)
            .then(() => this._clearWalIfSeq(key, seq))
            .catch(e => {
                console.error('[STORAGE] remove error:', e);
                this._disableIdb();
                this._removeFallback(key);
            });
    },

    keys() {
        return Object.keys(this._cache);
    },

    get length() {
        return Object.keys(this._cache).length;
    },

    _setupChannel() {
        if (typeof BroadcastChannel === 'undefined') return;
        try {
            this._channel = new BroadcastChannel('traliran-ai-hub-storage');
            this._channel.onmessage = (e) => {
                const d = e.data || {};
                if (d.type !== 'storage') return;
                if (d.newValue === null) {
                    delete this._cache[d.key];
                } else {
                    this._cache[d.key] = d.newValue;
                }
                try {
                    window.dispatchEvent(new StorageEvent('storage', {
                        key: d.key,
                        newValue: d.newValue,
                        oldValue: d.oldValue,
                        storageArea: localStorage
                    }));
                } catch (err) {
                    window.dispatchEvent(new CustomEvent('storage', { detail: d }));
                }
            };
        } catch (e) {
            console.error('[STORAGE] BroadcastChannel error:', e);
        }
    }
};

STORAGE._readyPromise = STORAGE.init();

const DB_CONNECTOR = {
  _config: null,

  _loadConfig() {
    if (this._config) return this._config;
    this._config = {
      url: STORAGE.getItem('gem_db_url') || '',
      key: STORAGE.getItem('gem_db_key') || '',
      type: STORAGE.getItem('gem_db_type') || '',
      email: STORAGE.getItem('gem_db_email') || '',
      token: STORAGE.getItem('gem_db_token') || '',
      refreshToken: STORAGE.getItem('gem_db_refresh_token') || '',
    };
    if (!this._config.type && this._config.url) {
      this._config.type = this.detectType(this._config.url);
      STORAGE.setItem('gem_db_type', this._config.type);
    }
    return this._config;
  },

  _saveConfig() {
    Object.entries(this._config).forEach(([k, v]) => {
      STORAGE.setItem(`gem_db_${k}`, v || '');
    });
  },

  detectType(url) {
    if (!url) return '';
    const u = url.toLowerCase();
    if (u.includes('firebase') || u.includes('firestore') || u.includes('identitytoolkit')) return 'firebase';
    if (u.includes('supabase')) return 'supabase';
    // Match "pocketbase" anywhere, or a dedicated "pb." host label
    // (avoids false positives from an incidental "pb." substring in a path).
    let host = '';
    try { host = new URL(url).hostname.toLowerCase(); } catch { host = ''; }
    if (u.includes('pocketbase') || host.startsWith('pb.') || host.includes('.pb.')) return 'pocketbase';
    return 'generic';
  },

  setConfig(url, key) {
    const cfg = this._loadConfig();
    cfg.url = url;
    cfg.key = key;
    cfg.type = url ? this.detectType(url) : '';
    STORAGE.setItem('gem_db_url', url);
    STORAGE.setItem('gem_db_key', key);
    STORAGE.setItem('gem_db_type', cfg.type);
    this._config = cfg;
  },

  isLoggedIn() {
    const cfg = this._loadConfig();
    return !!(cfg.token && cfg.url);
  },

  getUserEmail() {
    return this._loadConfig().email;
  },

  async register(email, password) {
    const cfg = this._loadConfig();
    if (!cfg.url || !cfg.key) throw new Error('Database URL and API Key required');

    if (cfg.type === 'firebase') {
      const resp = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${cfg.key}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, returnSecureToken: true })
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error?.message || 'Registration failed');
      cfg.email = email;
      cfg.token = data.idToken;
      cfg.refreshToken = data.refreshToken || '';
      this._saveConfig();
      return data;
    }

    if (cfg.type === 'supabase') {
      const resp = await fetch(`${cfg.url}/auth/v1/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: cfg.key },
        body: JSON.stringify({ email, password })
      });
      const data = await resp.json();
      if (data.error) throw new Error(data.error.message || 'Registration failed');
      cfg.email = email;
      if (data.access_token) {
        cfg.token = data.access_token;
        cfg.refreshToken = data.refresh_token || '';
        this._saveConfig();
      }
      return data;
    }

    throw new Error(`Registration not supported for ${cfg.type || 'this'} database type`);
  },

  async login(email, password) {
    const cfg = this._loadConfig();
    if (!cfg.url) throw new Error('Database URL not configured');

    if (cfg.type === 'firebase') {
      if (!cfg.key) throw new Error('API Key required for Firebase');
      const resp = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${cfg.key}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, returnSecureToken: true })
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error?.message || 'Login failed');
      cfg.email = email;
      cfg.token = data.idToken;
      cfg.refreshToken = data.refreshToken || '';
      this._saveConfig();
      return data;
    }

    if (cfg.type === 'supabase') {
      const resp = await fetch(`${cfg.url}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: cfg.key },
        body: JSON.stringify({ email, password })
      });
      const data = await resp.json();
      if (data.error) throw new Error(data.error.message || 'Login failed');
      cfg.email = email;
      cfg.token = data.access_token;
      cfg.refreshToken = data.refresh_token || '';
      this._saveConfig();
      return data;
    }

    if (cfg.type === 'pocketbase') {
      const resp = await fetch(`${cfg.url}/api/collections/users/auth-with-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identity: email, password })
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.message || 'Login failed');
      cfg.email = email;
      cfg.token = data.token;
      cfg.refreshToken = '';
      this._saveConfig();
      return data;
    }

    if (cfg.type === 'generic') {
      const resp = await fetch(`${cfg.url}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.message || 'Login failed');
      cfg.email = email;
      cfg.token = data.token || data.accessToken || data.access_token || '';
      cfg.refreshToken = data.refreshToken || data.refresh_token || '';
      this._saveConfig();
      return data;
    }

    throw new Error(`Login not supported for ${cfg.type} database type`);
  },

  async logout() {
    const cfg = this._loadConfig();
    cfg.token = '';
    cfg.refreshToken = '';
    cfg.email = '';
    this._saveConfig();
  },

  // Refresh an expired session once. Returns true when a new token was stored.
  async _refreshAuthToken() {
    const cfg = this._loadConfig();
    if (!cfg.refreshToken) return false;

    try {
      if (cfg.type === 'firebase') {
        const resp = await fetch(`https://securetoken.googleapis.com/v1/token?key=${cfg.key}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(cfg.refreshToken)}`
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data.id_token) return false;
        cfg.token = data.id_token;
        cfg.refreshToken = data.refresh_token || cfg.refreshToken;
        this._saveConfig();
        return true;
      }

      if (cfg.type === 'supabase') {
        const resp = await fetch(`${cfg.url}/auth/v1/token?grant_type=refresh_token`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: cfg.key },
          body: JSON.stringify({ refresh_token: cfg.refreshToken })
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data.access_token) return false;
        cfg.token = data.access_token;
        cfg.refreshToken = data.refresh_token || cfg.refreshToken;
        this._saveConfig();
        return true;
      }
    } catch (e) {
      console.warn('Token refresh failed:', e);
    }

    return false;
  },

  async _firestoreRequest(method, collection, docId, body, retried = false) {
    const cfg = this._loadConfig();
    const baseUrl = `https://firestore.googleapis.com/v1/projects/${cfg.url}/databases/(default)/documents/${collection}`;
    const url = docId ? `${baseUrl}/${docId}` : baseUrl;
    const headers = { 'Content-Type': 'application/json' };
    if (cfg.token) headers['Authorization'] = `Bearer ${cfg.token}`;
    const resp = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
    if (!resp.ok) {
      if (resp.status === 401 && !retried && await this._refreshAuthToken()) {
        return this._firestoreRequest(method, collection, docId, body, true);
      }
      const err = await resp.json().catch(() => ({}));
      throw new Error(err.error?.message || `Firestore HTTP ${resp.status}`);
    }
    return resp.json();
  },

  async _supabaseRequest(method, collection, docId, body, retried = false) {
    const cfg = this._loadConfig();
    // INSERT (POST) must upsert on the primary key to avoid duplicate rows.
    const prefer = method === 'POST'
      ? 'resolution=merge-duplicates,return=representation'
      : 'return=representation';
    const headers = { 'Content-Type': 'application/json', apikey: cfg.key, Prefer: prefer };
    if (cfg.token) headers['Authorization'] = `Bearer ${cfg.token}`;
    let url = `${cfg.url}/rest/v1/${collection}`;
    if (docId) url += `?id=eq.${encodeURIComponent(docId)}`;
    else if (method === 'POST') url += '?on_conflict=id';
    const resp = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
    if (!resp.ok) {
      if (resp.status === 401 && !retried && await this._refreshAuthToken()) {
        return this._supabaseRequest(method, collection, docId, body, true);
      }
      const err = await resp.json().catch(() => ({}));
      throw new Error(err.message || `Supabase HTTP ${resp.status}`);
    }
    return resp.json();
  },

  async _pocketbaseRequest(method, collection, docId, body) {
    const cfg = this._loadConfig();
    const headers = { 'Content-Type': 'application/json' };
    if (cfg.token) headers['Authorization'] = `Bearer ${cfg.token}`;
    let url = `${cfg.url}/api/collections/${collection}/records`;
    if (docId) url += `/${docId}`;
    const resp = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      throw new Error(err.message || `PocketBase HTTP ${resp.status}`);
    }
    return resp.json();
  },

  async _genericRequest(method, collection, docId, body) {
    const cfg = this._loadConfig();
    const headers = { 'Content-Type': 'application/json' };
    if (cfg.token) headers['Authorization'] = `Bearer ${cfg.token}`;
    let url = `${cfg.url}/${collection}`;
    if (docId) url += `/${docId}`;
    const resp = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      throw new Error(err.message || `HTTP ${resp.status}`);
    }
    return resp.json();
  },

  async _request(method, collection, docId, body) {
    const cfg = this._loadConfig();
    if (!cfg.url) throw new Error('Database URL not configured');
    const type = cfg.type || 'generic';
    if (type === 'firebase') return this._firestoreRequest(method, collection, docId, body);
    if (type === 'supabase') return this._supabaseRequest(method, collection, docId, body);
    if (type === 'pocketbase') return this._pocketbaseRequest(method, collection, docId, body);
    return this._genericRequest(method, collection, docId, body);
  },

  async fetchData(collection) {
    const cfg = this._loadConfig();
    if (!cfg.url) return null;

    try {
      if (cfg.type === 'firebase') {
        const resp = await this._request('GET', collection, 'current');
        const obj = this._firestoreDocToObject(resp);
        return obj ? (obj.data || obj) : null;
      }

      if (cfg.type === 'supabase') {
        const result = await this._request('GET', collection, 'current');
        if (!Array.isArray(result) || result.length === 0) return null;
        return result[0]?.data || result[0] || null;
      }

      if (cfg.type === 'pocketbase') {
        const result = await this._request('GET', collection, this._pocketbaseIdFor('current'));
        return result?.data || result || null;
      }

      // Generic REST backend: read the same document id that saveData writes.
      const result = await this._request('GET', collection, 'current');
      return (result && result.data !== undefined) ? result.data : result;
    } catch (e) {
      if (e.message?.includes('404') || e.message?.includes('NOT_FOUND') || e.message?.includes('No rows')) return null;
      throw e;
    }
  },

  async saveData(collection, id, data) {
    const cfg = this._loadConfig();
    if (!cfg.url) throw new Error('Database URL not configured');

    const docId = id || 'all';

    if (cfg.type === 'firebase') {
      const converted = this._objectToFirestoreDoc({ data });
      return this._request('PATCH', collection, docId, converted);
    }

    if (cfg.type === 'supabase') {
      // Upsert on the "id" primary key (merge-duplicates handled in _supabaseRequest).
      const payload = { id: docId, data };
      return this._request('POST', collection, null, payload);
    }

    if (cfg.type === 'pocketbase') {
      // PocketBase ids must be 15 chars, so derive a stable one from the logical
      // docId. Update first; create the record on the initial 404.
      const recordId = this._pocketbaseIdFor(docId);
      try {
        return await this._request('PATCH', collection, recordId, { data });
      } catch (e) {
        if (e.message?.includes('404')) {
          return await this._request('POST', collection, null, { id: recordId, data });
        }
        throw e;
      }
    }

    return this._request('PUT', collection, docId, { id: docId, data });
  },

  // Derive a deterministic PocketBase-valid id (15 chars, [a-z0-9]) from a key.
  _pocketbaseIdFor(key) {
    const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let hash = 2166136261;
    const str = String(key || 'default');
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 16777619) >>> 0;
    }
    let out = '';
    let h = hash || 1;
    while (out.length < 15) {
      out += alphabet[h % alphabet.length];
      h = Math.floor(h / alphabet.length) + 7 * (out.length + 1);
      if (h <= 0) h = out.length * 41 + 13;
    }
    return out;
  },

  _firestoreDocToObject(doc) {
    if (!doc || !doc.fields) return null;
    const result = {};
    Object.entries(doc.fields).forEach(([key, value]) => {
      result[key] = this._firestoreValueToJS(value);
    });
    return result;
  },

  _firestoreValueToJS(value) {
    if (value.stringValue !== undefined) return value.stringValue;
    if (value.integerValue !== undefined) return parseInt(value.integerValue, 10);
    if (value.doubleValue !== undefined) return parseFloat(value.doubleValue);
    if (value.booleanValue !== undefined) return value.booleanValue;
    if (value.arrayValue) return (value.arrayValue.values || []).map(v => this._firestoreValueToJS(v));
    if (value.mapValue) return this._firestoreDocToObject(value.mapValue);
    if (value.nullValue !== undefined) return null;
    return null;
  },

  _objectToFirestoreDoc(obj) {
    const fields = {};
    Object.entries(obj).forEach(([key, value]) => {
      fields[key] = this._jsToFirestoreValue(value);
    });
    return { fields };
  },

  _jsToFirestoreValue(value) {
    if (value === null || value === undefined) return { nullValue: null };
    if (typeof value === 'string') return { stringValue: value };
    if (typeof value === 'number') {
      if (Number.isInteger(value)) return { integerValue: String(value) };
      return { doubleValue: value };
    }
    if (typeof value === 'boolean') return { booleanValue: value };
    if (Array.isArray(value)) return { arrayValue: { values: value.map(v => this._jsToFirestoreValue(v)) } };
    if (typeof value === 'object') return { mapValue: this._objectToFirestoreDoc(value) };
    return { stringValue: String(value) };
  },

  configureFromUI(url, key) {
    this.setConfig(url, key);
  },

  async attemptLogin(email, password) {
    const cfg = this._loadConfig();
    if (!cfg.url) throw new Error('Please configure a Database URL first');
    return this.login(email, password);
  },

  async attemptRegister(email, password) {
    const cfg = this._loadConfig();
    if (!cfg.url) throw new Error('Please configure a Database URL first');
    return this.register(email, password);
  },

  async attemptLogout() {
    await this.logout();
  }
};

// Once IndexedDB-backed storage is loaded, re-read the DB config so any
// values that changed since the synchronous startup window are picked up.
STORAGE.ready().then(() => {
  DB_CONNECTOR._config = null;
}).catch(e => console.error('[DB_CONNECTOR] Config reload error:', e));
