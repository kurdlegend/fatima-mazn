/**
 * Firebase Realtime Database Wishes Module for Mazin & Fatima
 * Connects to https://fatimamazn-7676f-default-rtdb.firebaseio.com/wishes
 * with real-time live sync and safe REST/local fallback.
 */
(function (global) {
  'use strict';

  const firebaseConfig = {
    apiKey: 'AIzaSyAZcnnRcWN6_a04eAIWDcNiDE6tOcsGG7c',
    authDomain: 'fatimamazn-7676f.firebaseapp.com',
    databaseURL: 'https://fatimamazn-7676f-default-rtdb.firebaseio.com',
    projectId: 'fatimamazn-7676f',
    storageBucket: 'fatimamazn-7676f.firebasestorage.app',
    messagingSenderId: '184753520447',
    appId: '1:184753520447:web:e07d61a86bf3ea8a525d8a',
    measurementId: 'G-WB52EMC24P',
  };

  const LOCAL_CACHE_KEY = 'mazin_fatima_wishes_cache_v1';

  class FirebaseWishesManager {
    constructor(listEl) {
      this.listEl = listEl;
      this.dbRef = null;
      this.mode = 'init';
      this.wishes = [];
    }

    init() {
      this._renderLoading();

      // Prefer Firebase Realtime Database Compat SDK for live real-time updates
      if (global.firebase && typeof global.firebase.initializeApp === 'function') {
        try {
          if (!global.firebase.apps || !global.firebase.apps.length) {
            global.firebase.initializeApp(firebaseConfig);
          }
          const db = global.firebase.database();
          this.dbRef = db.ref('wishes');
          this.mode = 'sdk';

          this.dbRef
            .orderByChild('createdAt')
            .limitToLast(60)
            .on(
              'value',
              (snapshot) => {
                const items = [];
                snapshot.forEach((child) => {
                  const val = child.val();
                  if (val && val.author && val.message) {
                    items.push({
                      id: child.key,
                      author: String(val.author),
                      message: String(val.message),
                      createdAt: Number(val.createdAt) || 0,
                    });
                  }
                });
                items.sort((a, b) => b.createdAt - a.createdAt);
                this.wishes = items;
                this._saveLocalCache(items);
                this._renderWishes(items);
              },
              () => {
                // Fallback to REST if SDK listener errors
                this._loadViaRest();
              }
            );
          return;
        } catch (_) {
          // Fall through to REST API
        }
      }

      this._loadViaRest();
    }

    async _loadViaRest() {
      this.mode = 'rest';
      try {
        const res = await fetch(`${firebaseConfig.databaseURL}/wishes.json`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const items = [];
        if (data && typeof data === 'object') {
          Object.keys(data).forEach((key) => {
            const val = data[key];
            if (val && val.author && val.message) {
              items.push({
                id: key,
                author: String(val.author),
                message: String(val.message),
                createdAt: Number(val.createdAt) || 0,
              });
            }
          });
        }
        items.sort((a, b) => b.createdAt - a.createdAt);
        this.wishes = items;
        this._saveLocalCache(items);
        this._renderWishes(items);
      } catch (_) {
        this.mode = 'local';
        const cached = this._loadLocalCache();
        this.wishes = cached;
        this._renderWishes(cached);
      }
    }

    async submitWish(author, message) {
      const payload = {
        author: author.trim(),
        message: message.trim(),
        createdAt: Date.now(),
      };

      if (this.mode === 'sdk' && this.dbRef) {
        await this.dbRef.push(payload);
        return true;
      }

      try {
        const res = await fetch(`${firebaseConfig.databaseURL}/wishes.json`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const created = await res.json();
        this.wishes.unshift({ id: created && created.name, ...payload });
        this._saveLocalCache(this.wishes);
        this._renderWishes(this.wishes);
        return true;
      } catch (_) {
        // Offline local fallback
        this.wishes.unshift(payload);
        this._saveLocalCache(this.wishes);
        this._renderWishes(this.wishes);
        return false;
      }
    }

    _saveLocalCache(items) {
      try {
        localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(items.slice(0, 40)));
      } catch (_) {}
    }

    _loadLocalCache() {
      try {
        const raw = localStorage.getItem(LOCAL_CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch (_) {}
      return [];
    }

    _renderLoading() {
      if (!this.listEl) return;
      this.listEl.textContent = '';
      const note = document.createElement('p');
      note.className = 'wish-empty-state';
      note.textContent = 'چاوەڕوانی هێنانی پیرۆزباییەکان...';
      this.listEl.appendChild(note);
    }

    _renderWishes(items) {
      if (!this.listEl) return;
      this.listEl.textContent = '';

      if (!items.length) {
        const empty = document.createElement('p');
        empty.className = 'wish-empty-state';
        empty.textContent =
          'هێشتا هیچ پیرۆزباییەک تۆمار نەکراوە — یەکەم کەس بە کە پیرۆزبایی بۆ مازن و فاتیمە بنێریت 🦋';
        this.listEl.appendChild(empty);
        return;
      }

      items.forEach((w) => {
        const card = document.createElement('div');
        card.className = 'wish-item';

        const msg = document.createElement('p');
        msg.className = 'wish-item-msg';
        msg.textContent = w.message;

        const footer = document.createElement('div');
        footer.className = 'wish-item-meta';

        const author = document.createElement('span');
        author.className = 'wish-item-author';
        author.textContent = `— ${w.author}`;

        footer.appendChild(author);

        if (w.createdAt) {
          const dateSpan = document.createElement('span');
          dateSpan.className = 'wish-item-date';
          try {
            dateSpan.textContent = new Date(w.createdAt).toLocaleDateString('ckb-IQ', {
              month: 'short',
              day: 'numeric',
            });
          } catch (_) {
            dateSpan.textContent = '';
          }
          if (dateSpan.textContent) footer.appendChild(dateSpan);
        }

        card.appendChild(msg);
        card.appendChild(footer);
        this.listEl.appendChild(card);
      });
    }
  }

  global.FirebaseWishesManager = FirebaseWishesManager;
})(window);
