// Browser storage for preferences and birth profiles. The snapshot keeps the
// {modelContent, privateContent} shape. Earlier standalone copies saved it under
// older keys. Those are imported at most once: a marker key records that the
// import ran, so profiles deleted later, or a cleared current key, never bring
// the old snapshot back. The older keys are left in place and never read again.
function createStateStore({ storage, protocol }) {
  const key = 'nakshatra-lens:state-v1';
  const migratedKey = 'nakshatra-lens:migrated-v1';
  const previousPrefix = 'codex:visualization-widget-state-v2:';
  const previousKey = previousPrefix + 'astrology:planetary-positions';
  function parse(text) {
    if (typeof text !== 'string' || new TextEncoder().encode(text).length > 16384) return null;
    try { const value = JSON.parse(text); return value && typeof value === 'object' && !Array.isArray(value) ? value : null; } catch { return null; }
  }
  function previousText(store) {
    const current = store.getItem(previousKey);
    if (current !== null || protocol() !== 'file:') return current;
    // Very early file:// copies keyed the snapshot by path. Use one only when it is unambiguous.
    const legacy = [];
    for (let i = 0; i < store.length; i++) {
      const k = store.key(i);
      if (k && k.startsWith(previousPrefix + '["/') && k.endsWith('/outputs/planetary-positions.html",""]')) legacy.push(k);
    }
    return legacy.length === 1 ? store.getItem(legacy[0]) : null;
  }
  function markMigrated(store) {
    try { if (store.getItem(migratedKey) === null) store.setItem(migratedKey, '1'); } catch { /* Retried on the next read or save. */ }
  }
  return {
    key, migratedKey, parse,
    read() {
      const store = storage(); if (!store) return null;
      try {
        const saved = store.getItem(key);
        if (saved !== null) { markMigrated(store); return parse(saved); }
        // The import already ran: an absent current key means the state was cleared.
        if (store.getItem(migratedKey) !== null) return null;
        const migrated = parse(previousText(store));
        if (migrated) {
          // Mark only once the import is stored, so a refused write retries the import next time.
          try { store.setItem(key, JSON.stringify(migrated)); } catch { return migrated; }
        }
        markMigrated(store);
        return migrated;
      } catch { return null; }
    },
    write(snapshot) {
      const store = storage();
      if (!store) throw Error('Profile storage is unavailable in this browser view.');
      try { store.setItem(key, JSON.stringify(snapshot)); }
      catch { throw Error('The browser refused to save. Check that site data is allowed and private browsing is off.'); }
      markMigrated(store);
    }
  };
}
module.exports={createStateStore};
