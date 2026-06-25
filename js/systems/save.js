/* ═══════════════════════════════════════════════
   SAVE SYSTEM — 로컬 스토리지 관리
═══════════════════════════════════════════════ */
const SaveSystem = (() => {
  const KEY = CONFIG.SAVE_KEY;

  return {
    save(state) {
      try { localStorage.setItem(KEY, JSON.stringify(state)); }
      catch (e) { /* quota exceeded 등 */ }
    },

    load() {
      try {
        const raw = localStorage.getItem(KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (e) { localStorage.removeItem(KEY); return null; }
    },

    clear() {
      localStorage.removeItem(KEY);
    },

    saveClearResult(data) {
      localStorage.setItem(KEY + '_cleared', '1');
      localStorage.setItem(KEY + '_result', JSON.stringify(data));
    },

    loadClearResult() {
      const cleared = localStorage.getItem(KEY + '_cleared');
      const raw = localStorage.getItem(KEY + '_result');
      if (!cleared || !raw) return null;
      try { return JSON.parse(raw); }
      catch (e) { return null; }
    },

    hasClearRecord() {
      return !!localStorage.getItem(KEY + '_cleared');
    }
  };
})();
