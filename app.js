(() => {
  'use strict';

  /* =========================================================
     Constants & Storage Keys
  ========================================================= */
  const STORAGE_KEYS = {
    meds: 'medcheck_medicines_v1',
    logs: 'medcheck_logs_v1',
    settings: 'medcheck_settings_v1',
    sync: 'medcheck_sync_v1',
  };

  const FORM_TYPES = [
    { id: 'tablet', label: 'Tablet', category: 'oral' },
    { id: 'capsule', label: 'Capsule', category: 'oral' },
    { id: 'syrup', label: 'Syrup', category: 'oral' },
    { id: 'drops', label: 'Drops', category: 'oral' },
    { id: 'cream', label: 'Cream / Oint.', category: 'topical' },
    { id: 'gel', label: 'Gel / Lotion', category: 'topical' },
    { id: 'spray', label: 'Spray / Foam', category: 'topical' },
    { id: 'other', label: 'Other', category: 'oral' },
  ];

  const FREQUENCY_PRESETS = [
    { id: 'daily', label: 'Once daily', sub: 'Every day, 1 dose', interval: 1, doses: 1 },
    { id: 'twice_daily', label: 'Twice daily', sub: 'Morning & night', interval: 1, doses: 2 },
    { id: 'three_daily', label: '3 times daily', sub: 'Morning, noon, night', interval: 1, doses: 3 },
    { id: 'alternate_days', label: 'Alternate days', sub: 'Every 2nd day', interval: 2, doses: 1 },
    { id: 'every_n_days', label: 'Every N days', sub: 'Custom day gap', interval: 3, doses: 1 },
    { id: 'specific_days', label: 'Specific days', sub: 'Pick weekdays', interval: 1, doses: 1 },
    { id: 'as_needed', label: 'As needed', sub: 'Log whenever used', interval: 0, doses: 1 },
  ];

  const WEEKDAYS = [
    { id: 0, short: 'Sun', full: 'Sunday' },
    { id: 1, short: 'Mon', full: 'Monday' },
    { id: 2, short: 'Tue', full: 'Tuesday' },
    { id: 3, short: 'Wed', full: 'Wednesday' },
    { id: 4, short: 'Thu', full: 'Thursday' },
    { id: 5, short: 'Fri', full: 'Friday' },
    { id: 6, short: 'Sat', full: 'Saturday' },
  ];

  const GROQ_MODELS = [
    { id: 'openai/gpt-oss-120b', label: 'GPT-OSS 120B (Recommended)' },
    { id: 'openai/gpt-oss-20b', label: 'GPT-OSS 20B (Fastest)' },
    { id: 'qwen/qwen3.8-27b', label: 'Qwen 3.8 27B (Multilingual)' },
  ];

  const DEFAULT_SETTINGS = {
    groqApiKey: '',
    groqModel: 'openai/gpt-oss-120b',
  };

  /* =========================================================
     SVG Icons
  ========================================================= */
  const ICONS = {
    pill: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 20.5 3.5 13.5a4.95 4.95 0 1 1 7-7l7 7a4.95 4.95 0 1 1-7 7Z"/><path d="m8.5 8.5 7 7"/></svg>`,
    cream: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6l1 4H8l1-4Z"/><path d="M7 7h10v9a5 5 0 0 1-5 5 5 5 0 0 1-5-5V7Z"/><path d="M10 12h4"/></svg>`,
    drop: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
    syrup: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6"/><path d="M10 3v4l-4 7v5a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-5l-4-7V3"/><path d="M6 15h12"/></svg>`,
    spray: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="9" width="8" height="12" rx="2"/><path d="M9 9V6h4v3"/><path d="M15 6h2"/><path d="M19 4l1-1M20 7h1M19 10l1 1"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`,
    spark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z"/></svg>`,
    info: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/></svg>`,
    alert: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/></svg>`,
    calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>`,
    edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
    trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>`,
    chevronLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`,
    chevronRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`,
    pause: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`,
    play: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
    arrowRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
    arrowLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>`,
    note: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/></svg>`,
  };

  /* =========================================================
     Utility Helpers
  ========================================================= */
  function esc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function uid(prefix = 'med') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function todayStr() {
    const d = new Date();
    return toDateStr(d);
  }

  function toDateStr(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function parseDateStr(str) {
    const [y, m, d] = String(str).split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
  }

  function addDays(dateStr, delta) {
    const d = parseDateStr(dateStr);
    d.setDate(d.getDate() + delta);
    return toDateStr(d);
  }

  function diffDays(fromStr, toStr) {
    const [y1, m1, d1] = fromStr.split('-').map(Number);
    const [y2, m2, d2] = toStr.split('-').map(Number);
    const utc1 = Date.UTC(y1, m1 - 1, d1);
    const utc2 = Date.UTC(y2, m2 - 1, d2);
    return Math.round((utc2 - utc1) / 86400000);
  }

  function formatShortDate(dateStr) {
    const d = parseDateStr(dateStr);
    return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function formatFullDate(dateStr) {
    const d = parseDateStr(dateStr);
    return d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  }

  function formatTimeFromIso(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  }

  function getFormMeta(formType) {
    return FORM_TYPES.find((f) => f.id === formType) || FORM_TYPES[0];
  }

  function getFormIcon(formType) {
    if (formType === 'cream' || formType === 'gel') return ICONS.cream;
    if (formType === 'drops') return ICONS.drop;
    if (formType === 'syrup') return ICONS.syrup;
    if (formType === 'spray') return ICONS.spray;
    return ICONS.pill;
  }

  function safeJsonParse(raw, fallback) {
    try {
      const parsed = JSON.parse(raw);
      return parsed ?? fallback;
    } catch {
      return fallback;
    }
  }

  /* =========================================================
     Default Sample Data (Clearly Marked as Sample)
  ========================================================= */
  function createSampleMedicines() {
    const today = todayStr();
    return [
      {
        id: 'sample_actame',
        isSample: true,
        name: 'Actame 20 mg',
        strength: '20 mg tablet',
        formType: 'tablet',
        category: 'oral',
        scheduleType: 'alternate_days',
        intervalDays: 2,
        daysOfWeek: [],
        dosesPerDueDay: 1,
        startDate: today, // Due today, rests tomorrow, due again in 2 days!
        durationDays: null,
        originalDescription:
          'Doctor said on alternate days I need to consume the Actame 20 mg tablet, once after dinner with water.',
        howToUse: 'Swallow 1 Actame 20 mg tablet whole with a full glass of water after dinner.',
        watchOut: 'Alternate-day schedule: only take on due days (skip rest days). Do not double up if missed—confirm with your doctor.',
        aiSummary: `Scheduled every 2 days (alternate days) starting ${formatShortDate(today)}.`,
        analyzedBy: 'sample',
        slots: [
          {
            id: 'slot_1',
            label: 'After dinner',
            note: 'Consume 1 Actame 20 mg tablet with water after your evening meal.',
          },
        ],
        paused: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'sample_cream',
        isSample: true,
        name: 'Prescribed Skin Cream',
        strength: 'Thin layer (affected area)',
        formType: 'cream',
        category: 'topical',
        scheduleType: 'daily',
        intervalDays: 1,
        daysOfWeek: [],
        dosesPerDueDay: 2,
        startDate: today,
        durationDays: 14,
        originalDescription:
          'Apply a thin layer of cream twice daily (morning and night) on clean, dry skin over the affected area. Wash hands after applying and avoid eyes.',
        howToUse: 'Clean and gently pat dry the area first, apply a pea-sized thin layer, and wash hands afterwards.',
        watchOut: 'External use only. Avoid eyes, lips, or broken skin unless your doctor instructed otherwise.',
        aiSummary: 'Twice daily topical application (Morning & Night) for 14 days.',
        analyzedBy: 'sample',
        slots: [
          {
            id: 'slot_1',
            label: 'Morning',
            note: 'Wash & dry area, apply a thin layer gently. Avoid eyes.',
          },
          {
            id: 'slot_2',
            label: 'Night',
            note: 'Apply thin layer before bed on clean, dry skin and wash hands.',
          },
        ],
        paused: false,
        createdAt: new Date().toISOString(),
      },
    ];
  }

  /* =========================================================
     Application State
  ========================================================= */
  const state = {
    route: 'tracker',
    selectedDate: todayStr(),
    trackerFilter: 'all', // all | oral | topical | pending | done
    medsFilter: 'all', // all | oral | topical | paused
    highlightMedId: null,
    aiCheckin: null, // { date, text, mode, loading }
    proxyStatus: { checked: false, proxy: false, hasEnvKey: false },
    syncConfig: { checked: false, configured: false, syncing: false, error: '' },
    syncState: { code: '', lastSyncedAt: null, deletedIds: {} },
    syncTimer: null,
    medicines: [],
    logs: {}, // logs[dateStr][medId][slotId] = { completed: bool, completedAt: iso, note: string }
    settings: { ...DEFAULT_SETTINGS },
    wizard: createEmptyWizard(),
  };

  function createEmptyWizard() {
    return {
      step: 1,
      editingId: null,
      name: '',
      strength: '',
      formType: 'tablet',
      freqPreset: 'daily',
      intervalDays: 2,
      daysOfWeek: [1, 3, 5],
      dosesPerDueDay: 1,
      startDate: todayStr(),
      durationDays: '',
      description: '',
      analyzing: false,
      analysisError: '',
      analysisSource: '', // 'groq' | 'local'
      analysisResult: null,
    };
  }

  /* =========================================================
     Persistence Layer
  ========================================================= */
  function loadState() {
    const rawMeds = localStorage.getItem(STORAGE_KEYS.meds);
    const rawLogs = localStorage.getItem(STORAGE_KEYS.logs);
    const rawSettings = localStorage.getItem(STORAGE_KEYS.settings);
    const rawSync = localStorage.getItem(STORAGE_KEYS.sync);

    if (rawMeds === null) {
      state.medicines = createSampleMedicines();
      // Pre-check yesterday's Actame sample? Leave unchecked or lightly seeded? Keep clean so user can mark!
      saveMedicines({ skipSync: true });
    } else {
      state.medicines = safeJsonParse(rawMeds, []);
    }

    state.logs = rawLogs ? safeJsonParse(rawLogs, {}) : {};
    state.settings = { ...DEFAULT_SETTINGS, ...(rawSettings ? safeJsonParse(rawSettings, {}) : {}) };
    if (!GROQ_MODELS.some((m) => m.id === state.settings.groqModel)) {
      state.settings.groqModel = DEFAULT_SETTINGS.groqModel;
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(state.settings));
    }
    const parsedSync = rawSync ? safeJsonParse(rawSync, {}) : {};
    state.syncState = {
      code: typeof parsedSync.code === 'string' ? parsedSync.code : '',
      lastSyncedAt: parsedSync.lastSyncedAt || null,
      deletedIds: parsedSync.deletedIds && typeof parsedSync.deletedIds === 'object' ? parsedSync.deletedIds : {},
    };
  }

  function saveSyncState() {
    localStorage.setItem(STORAGE_KEYS.sync, JSON.stringify(state.syncState));
  }

  function saveMedicines({ skipSync = false } = {}) {
    localStorage.setItem(STORAGE_KEYS.meds, JSON.stringify(state.medicines));
    updateSidebarMeta();
    if (!skipSync) scheduleSyncPush();
  }

  function saveLogs({ skipSync = false } = {}) {
    localStorage.setItem(STORAGE_KEYS.logs, JSON.stringify(state.logs));
    updateSidebarMeta();
    if (!skipSync) scheduleSyncPush();
  }

  function saveSettings() {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(state.settings));
    updateSidebarMeta();
  }

  /* =========================================================
     Schedule & Adherence Engine
  ========================================================= */
  function isMedicineDueOnDate(med, dateStr) {
    if (!med || med.paused) return false;
    if (med.scheduleType === 'as_needed') return false;

    const delta = diffDays(med.startDate, dateStr);
    if (delta < 0) return false;
    if (med.durationDays && Number(med.durationDays) > 0 && delta >= Number(med.durationDays)) {
      return false;
    }

    switch (med.scheduleType) {
      case 'daily':
        return true;
      case 'alternate_days':
        return delta % 2 === 0;
      case 'every_n_days': {
        const gap = Math.max(1, Number(med.intervalDays) || 1);
        return delta % gap === 0;
      }
      case 'specific_days': {
        const dow = parseDateStr(dateStr).getDay();
        const days = Array.isArray(med.daysOfWeek) ? med.daysOfWeek : [];
        return days.includes(dow);
      }
      default:
        return true;
    }
  }

  function getNextDueDate(med, afterDateStr) {
    if (!med || med.paused || med.scheduleType === 'as_needed') return null;
    for (let i = 1; i <= 90; i++) {
      const candidate = addDays(afterDateStr, i);
      if (isMedicineDueOnDate(med, candidate)) return candidate;
    }
    return null;
  }

  function getScheduleLabel(med) {
    switch (med.scheduleType) {
      case 'daily':
        return med.dosesPerDueDay > 1 ? `Daily • ${med.dosesPerDueDay}x/day` : 'Every day';
      case 'alternate_days':
        return med.dosesPerDueDay > 1 ? `Alternate days • ${med.dosesPerDueDay}x` : 'Alternate days';
      case 'every_n_days': {
        const n = Math.max(2, Number(med.intervalDays) || 2);
        return `Every ${n} days`;
      }
      case 'specific_days': {
        const names = (med.daysOfWeek || [])
          .sort((a, b) => a - b)
          .map((d) => WEEKDAYS.find((w) => w.id === d)?.short)
          .filter(Boolean);
        return names.length ? names.join(', ') : 'Specific days';
      }
      case 'as_needed':
        return 'As needed';
      default:
        return 'Scheduled';
    }
  }

  function getSlotLog(dateStr, medId, slotId) {
    return state.logs?.[dateStr]?.[medId]?.[slotId] || { completed: false, completedAt: null, note: '' };
  }

  function setSlotLog(dateStr, medId, slotId, patch) {
    if (!state.logs[dateStr]) state.logs[dateStr] = {};
    if (!state.logs[dateStr][medId]) state.logs[dateStr][medId] = {};
    const prev = state.logs[dateStr][medId][slotId] || { completed: false, completedAt: null, note: '' };
    state.logs[dateStr][medId][slotId] = { ...prev, ...patch, updatedAt: new Date().toISOString() };
    saveLogs();
  }

  function getDaySummary(dateStr) {
    const dueMeds = state.medicines.filter((m) => isMedicineDueOnDate(m, dateStr));
    let totalTasks = 0;
    let doneTasks = 0;
    dueMeds.forEach((med) => {
      const slots = med.slots || [];
      totalTasks += slots.length;
      slots.forEach((slot) => {
        if (getSlotLog(dateStr, med.id, slot.id).completed) doneTasks++;
      });
    });
    const pct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
    return { dueMeds, totalTasks, doneTasks, pendingTasks: totalTasks - doneTasks, pct };
  }

  function getMedDayStatus(med, dateStr) {
    if (!isMedicineDueOnDate(med, dateStr)) return 'rest';
    const slots = med.slots || [];
    if (!slots.length) return 'rest';
    const done = slots.filter((s) => getSlotLog(dateStr, med.id, s.id).completed).length;
    if (done === slots.length) return 'done';
    if (dateStr < todayStr()) return 'missed';
    return 'pending';
  }

  function getMedAdherence(med, windowDays = 14) {
    const today = todayStr();
    let due = 0;
    let done = 0;
    for (let i = windowDays - 1; i >= 0; i--) {
      const d = addDays(today, -i);
      if (isMedicineDueOnDate(med, d)) {
        (med.slots || []).forEach((s) => {
          due++;
          if (getSlotLog(d, med.id, s.id).completed) done++;
        });
      }
    }
    return { due, done, pct: due > 0 ? Math.round((done / due) * 100) : null };
  }

  function computeOverallStreak() {
    const today = todayStr();
    let streak = 0;
    for (let i = 0; i < 60; i++) {
      const d = addDays(today, -i);
      const summary = getDaySummary(d);
      if (summary.totalTasks === 0) continue; // rest day doesn't break streak
      if (summary.doneTasks === summary.totalTasks) {
        streak++;
      } else {
        // If today is still in progress (i === 0), don't stop streak yet—check yesterday
        if (i === 0) continue;
        break;
      }
    }
    return streak;
  }

  function countRecentMissedDays() {
    const today = todayStr();
    let missedCount = 0;
    for (let i = 1; i <= 7; i++) {
      const d = addDays(today, -i);
      const summary = getDaySummary(d);
      if (summary.pendingTasks > 0) missedCount += summary.pendingTasks;
    }
    return missedCount;
  }

  /* =========================================================
     Local Smart Fallback Parser (When No Groq Key Is Set)
  ========================================================= */
  function localAnalyzePrescription(input) {
    const desc = (input.description || '').trim();
    const lower = desc.toLowerCase();
    const isTopical = getFormMeta(input.formType).category === 'topical';

    // Detect schedule type from description or chosen preset
    let scheduleType = 'daily';
    let intervalDays = Math.max(1, Number(input.intervalDays) || 1);
    let daysOfWeek = Array.isArray(input.daysOfWeek) ? [...input.daysOfWeek] : [];
    let dosesPerDueDay = Math.max(1, Number(input.dosesPerDueDay) || 1);

    if (input.freqPreset === 'alternate_days' || /alternate\s+day|every\s+other\s+day|every\s+2\s+day|once\s+in\s+2\s+day/.test(lower)) {
      scheduleType = 'alternate_days';
      intervalDays = 2;
    } else if (input.freqPreset === 'every_n_days') {
      scheduleType = 'every_n_days';
      const match = lower.match(/every\s+(\d+)\s*day/);
      intervalDays = match ? Math.max(2, Number(match[1])) : Math.max(2, Number(input.intervalDays) || 3);
    } else if (input.freqPreset === 'specific_days') {
      scheduleType = 'specific_days';
      if (!daysOfWeek.length) daysOfWeek = [1, 3, 5];
    } else if (input.freqPreset === 'as_needed' || /as\s+needed|\bprn\b|when\s+required/.test(lower)) {
      scheduleType = 'as_needed';
      intervalDays = 0;
    } else if (/every\s+(\d+)\s*days?/.test(lower)) {
      const n = Number(lower.match(/every\s+(\d+)\s*days?/)[1]);
      if (n === 2) {
        scheduleType = 'alternate_days';
        intervalDays = 2;
      } else if (n > 2) {
        scheduleType = 'every_n_days';
        intervalDays = n;
      }
    }

    // Detect doses per day
    if (/thrice|three\s+times|3\s*times|3x/.test(lower) || input.freqPreset === 'three_daily') {
      dosesPerDueDay = 3;
    } else if (/twice|two\s+times|2\s*times|2x|morning\s+and\s+(night|evening)/.test(lower) || input.freqPreset === 'twice_daily') {
      dosesPerDueDay = 2;
    }

    // Build time slot labels
    const mealHint = /after\s+dinner/.test(lower)
      ? 'After dinner'
      : /before\s+dinner/.test(lower)
      ? 'Before dinner'
      : /after\s+breakfast/.test(lower)
      ? 'After breakfast'
      : /before\s+breakfast|empty\s+stomach/.test(lower)
      ? 'Empty stomach / Morning'
      : /after\s+lunch/.test(lower)
      ? 'After lunch'
      : /after\s+(food|meal)/.test(lower)
      ? 'After meal'
      : /before\s+(food|meal)/.test(lower)
      ? 'Before meal'
      : /bedtime|before\s+bed|at\s+night/.test(lower)
      ? 'Night / Bedtime'
      : /morning/.test(lower)
      ? 'Morning'
      : /evening/.test(lower)
      ? 'Evening'
      : null;

    const actionVerb = isTopical ? 'Apply' : input.formType === 'drops' ? 'Use' : 'Take';
    const unitLabel = isTopical
      ? 'a thin layer'
      : input.formType === 'syrup'
      ? 'prescribed dose'
      : input.formType === 'drops'
      ? 'prescribed drops'
      : `1 ${getFormMeta(input.formType).label.toLowerCase()}`;

    let slotLabels = [];
    if (dosesPerDueDay === 1) {
      slotLabels = [mealHint || (isTopical ? 'Once daily application' : 'Scheduled dose')];
    } else if (dosesPerDueDay === 2) {
      slotLabels = ['Morning', 'Night'];
    } else if (dosesPerDueDay === 3) {
      slotLabels = ['Morning', 'Afternoon', 'Night'];
    } else {
      for (let i = 1; i <= Math.min(dosesPerDueDay, 6); i++) slotLabels.push(`Dose ${i}`);
    }

    const strengthText = input.strength ? ` (${input.strength})` : '';
    const extraClean = /clean|dry|wash/.test(lower) ? ' on clean, dry skin' : '';
    const extraAvoidEye = /avoid\s+eye|eyes/.test(lower) ? ' Avoid eyes.' : '';

    const slots = slotLabels.map((lbl, idx) => {
      let note;
      if (isTopical) {
        note = `${actionVerb} ${unitLabel} of ${input.name}${strengthText}${extraClean} — ${lbl.toLowerCase()}.${extraAvoidEye}`;
      } else {
        const mealPhrase = mealHint && !lbl.toLowerCase().includes(mealHint.toLowerCase()) ? ` (${mealHint.toLowerCase()})` : '';
        note = `${actionVerb} ${unitLabel} of ${input.name}${strengthText}${mealPhrase}.`;
      }
      return { id: `slot_${idx + 1}`, label: lbl, note: note.trim() };
    });

    const howToUse = desc
      ? desc.length > 150
        ? desc.slice(0, 147).trim() + '...'
        : desc
      : isTopical
      ? `Apply ${input.name} gently as directed by your doctor.`
      : `Take ${input.name} exactly as directed by your doctor.`;

    const watchOut = isTopical
      ? 'For external use only. Wash hands after applying unless treating your hands.'
      : scheduleType === 'alternate_days'
      ? 'Alternate-day schedule: only take on marked due days and skip rest days.'
      : 'Confirm any missed dose or timing question with your doctor or pharmacist.';

    const freqDesc =
      scheduleType === 'alternate_days'
        ? 'every 2 days (alternate days)'
        : scheduleType === 'every_n_days'
        ? `every ${intervalDays} days`
        : scheduleType === 'specific_days'
        ? `on selected weekdays`
        : scheduleType === 'as_needed'
        ? 'as needed'
        : `${dosesPerDueDay}x daily`;

    return {
      scheduleType,
      intervalDays,
      daysOfWeek,
      dosesPerDueDay,
      slots,
      howToUse,
      watchOut,
      aiSummary: `Local preview: ${input.name} scheduled ${freqDesc} starting ${formatShortDate(input.startDate)}.`,
      source: 'local',
    };
  }

  /* =========================================================
     Cloud Sync (Laptop <-> Phone via Vercel + Upstash Redis)
  ========================================================= */
  function getItemTimestamp(obj) {
    return String(obj?.updatedAt || obj?.completedAt || obj?.createdAt || '');
  }

  function mergeSyncPayloads(local, remote) {
    const deletedIds = { ...(local.deletedIds || {}) };
    Object.entries(remote?.deletedIds || {}).forEach(([id, ts]) => {
      if (!deletedIds[id] || String(ts) > String(deletedIds[id])) {
        deletedIds[id] = String(ts);
      }
    });

    const remoteHasRealMeds = (remote?.medicines || []).some((m) => !m.isSample);
    const medMap = new Map();
    const considerMed = (med, fromRemote) => {
      if (!med || !med.id) return;
      if (!fromRemote && med.isSample && remoteHasRealMeds && !Object.keys(local.logs || {}).length) {
        return; // Don't re-introduce default sample items onto a synced device with real data
      }
      const delTs = deletedIds[med.id];
      const medTs = getItemTimestamp(med);
      if (delTs && (!medTs || delTs >= medTs)) return;

      const existing = medMap.get(med.id);
      if (!existing || medTs > getItemTimestamp(existing)) {
        medMap.set(med.id, med);
      }
    };

    (local.medicines || []).forEach((m) => considerMed(m, false));
    (remote?.medicines || []).forEach((m) => considerMed(m, true));

    const mergedLogs = {};
    const mergeLogSource = (src) => {
      if (!src || typeof src !== 'object') return;
      Object.entries(src).forEach(([dateStr, medEntries]) => {
        if (!medEntries || typeof medEntries !== 'object') return;
        Object.entries(medEntries).forEach(([medId, slotEntries]) => {
          if (!slotEntries || typeof slotEntries !== 'object') return;
          Object.entries(slotEntries).forEach(([slotId, entry]) => {
            if (!entry || typeof entry !== 'object') return;
            if (!mergedLogs[dateStr]) mergedLogs[dateStr] = {};
            if (!mergedLogs[dateStr][medId]) mergedLogs[dateStr][medId] = {};
            const existing = mergedLogs[dateStr][medId][slotId];
            if (!existing || getItemTimestamp(entry) >= getItemTimestamp(existing)) {
              mergedLogs[dateStr][medId][slotId] = entry;
            }
          });
        });
      });
    };

    mergeLogSource(local.logs);
    mergeLogSource(remote?.logs);

    return {
      medicines: Array.from(medMap.values()).sort((a, b) =>
        String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
      ),
      logs: mergedLogs,
      deletedIds,
    };
  }

  async function checkSyncConfig() {
    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') {
      state.syncConfig = { checked: true, configured: false, syncing: false, error: '' };
      return;
    }
    try {
      const res = await fetch('/api/sync?status=1', { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        state.syncConfig.configured = Boolean(data.configured);
      } else {
        state.syncConfig.configured = false;
      }
    } catch {
      state.syncConfig.configured = false;
    }
    state.syncConfig.checked = true;
    if (state.syncConfig.configured && state.syncState.code.length >= 6) {
      await syncNow({ silent: true });
    } else if (state.route === 'settings') {
      render();
    }
  }

  function scheduleSyncPush() {
    if (!state.syncConfig.configured || state.syncState.code.length < 6) return;
    if (state.syncTimer) clearTimeout(state.syncTimer);
    state.syncTimer = setTimeout(() => {
      state.syncTimer = null;
      syncNow({ silent: true, pushOnlyIfNeeded: true });
    }, 650);
  }

  async function syncNow({ silent = false } = {}) {
    const code = (state.syncState.code || '').trim();
    if (!state.syncConfig.configured || code.length < 6 || state.syncConfig.syncing) return false;

    state.syncConfig.syncing = true;
    state.syncConfig.error = '';
    if (!silent && state.route === 'settings') render();

    try {
      const getRes = await fetch('/api/sync', {
        method: 'GET',
        headers: { 'X-Sync-Code': code },
      });
      const getJson = await getRes.json().catch(() => ({}));
      if (!getRes.ok) {
        throw new Error(getJson?.error?.message || `Sync failed (HTTP ${getRes.status})`);
      }
      if (getJson.configured === false) {
        state.syncConfig.configured = false;
        throw new Error(getJson?.error?.message || 'Cloud storage not configured.');
      }

      const localSnap = {
        medicines: state.medicines,
        logs: state.logs,
        deletedIds: state.syncState.deletedIds || {},
      };
      const remoteData = getJson.exists && getJson.data ? getJson.data : null;
      const merged = remoteData ? mergeSyncPayloads(localSnap, remoteData) : localSnap;

      const updatedAt = new Date().toISOString();
      const postRes = await fetch('/api/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Sync-Code': code,
        },
        body: JSON.stringify({
          medicines: merged.medicines,
          logs: merged.logs,
          deletedIds: merged.deletedIds,
          updatedAt,
        }),
      });
      const postJson = await postRes.json().catch(() => ({}));
      if (!postRes.ok) {
        throw new Error(postJson?.error?.message || `Sync save failed (HTTP ${postRes.status})`);
      }

      state.medicines = merged.medicines;
      state.logs = merged.logs;
      state.syncState.deletedIds = merged.deletedIds;
      state.syncState.lastSyncedAt = postJson.updatedAt || updatedAt;
      saveMedicines({ skipSync: true });
      saveLogs({ skipSync: true });
      saveSyncState();

      if (!silent) showToast('Synced with cloud!', 'success');
      state.syncConfig.syncing = false;
      render();
      return true;
    } catch (err) {
      state.syncConfig.syncing = false;
      state.syncConfig.error = err.message || 'Could not sync right now.';
      if (!silent) showToast(state.syncConfig.error, 'error');
      if (state.route === 'settings') render();
      return false;
    }
  }

  /* =========================================================
     Groq API Integration (Proxy-First, Direct Fallback)
  ========================================================= */
  async function checkProxyStatus() {
    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') {
      state.proxyStatus = { checked: true, proxy: false, hasEnvKey: false };
      updateSidebarMeta();
      return;
    }
    try {
      const res = await fetch('/api/status', { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        state.proxyStatus = {
          checked: true,
          proxy: Boolean(data.proxy),
          hasEnvKey: Boolean(data.hasEnvKey),
        };
      } else {
        state.proxyStatus = { checked: true, proxy: false, hasEnvKey: false };
      }
    } catch {
      state.proxyStatus = { checked: true, proxy: false, hasEnvKey: false };
    }
    updateSidebarMeta();
    if (state.route === 'settings' || (state.route === 'add' && state.wizard.step === 3)) {
      render();
    }
  }

  function hasGroqAvailable() {
    return Boolean(state.settings.groqApiKey.trim()) || state.proxyStatus.hasEnvKey;
  }

  async function callGroqChat(messages, { jsonMode = false, temperature = 0.2, maxTokens = 900 } = {}) {
    const model = state.settings.groqModel || DEFAULT_SETTINGS.groqModel;
    const userKey = state.settings.groqApiKey.trim();

    const payload = {
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
    };
    if (jsonMode) {
      payload.response_format = { type: 'json_object' };
    }

    let res;
    if (state.proxyStatus.proxy) {
      const headers = { 'Content-Type': 'application/json' };
      if (userKey) headers['X-Groq-Api-Key'] = userKey;
      res = await fetch('/api/groq', {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });
    } else {
      if (!userKey) {
        throw new Error('No Groq API key configured. Add it in Groq AI & Settings.');
      }
      try {
        res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userKey}`,
          },
          body: JSON.stringify(payload),
        });
      } catch (networkErr) {
        throw new Error(
          'Browser blocked direct request to Groq (CORS or network error). Run start.bat in this folder to launch the local proxy server.'
        );
      }
    }

    const rawText = await res.text();
    let data = {};
    try {
      data = JSON.parse(rawText);
    } catch {
      // leave empty
    }

    if (!res.ok) {
      const msg = data?.error?.message || data?.error || rawText || `HTTP ${res.status}`;
      throw new Error(`Groq API error: ${msg}`);
    }

    const content = data?.choices?.[0]?.message?.content;
    if (!content) throw new Error('Groq returned an empty response.');
    return content;
  }

  function extractJsonObject(text) {
    const trimmed = String(text || '').trim();
    try {
      return JSON.parse(trimmed);
    } catch {
      const start = trimmed.indexOf('{');
      const end = trimmed.lastIndexOf('}');
      if (start !== -1 && end > start) {
        return JSON.parse(trimmed.slice(start, end + 1));
      }
      throw new Error('Could not parse JSON from Groq response.');
    }
  }

  async function analyzeWithGroq(input) {
    const systemPrompt = `You are a careful medication & topical cream scheduling assistant.
Your job is ONLY to convert the user's entered doctor instructions into a clear, structured checklist schedule with concise small task notes for each dose/application.
Do NOT invent dosages or medical claims that contradict the user's input. If a detail is missing (like meal timing), keep it neutral and remind the user to follow their doctor's label.
Always respond strictly with valid JSON matching this exact schema:
{
  "scheduleType": "daily" | "alternate_days" | "every_n_days" | "specific_days" | "as_needed",
  "intervalDays": integer (1 for daily, 2 for alternate_days, N for every_n_days, 0 for as_needed),
  "daysOfWeek": array of integers 0-6 (0=Sun..6=Sat, only used if scheduleType is "specific_days", else []),
  "dosesPerDueDay": integer (1 to 6),
  "slots": [
    { "label": "Short timing label (e.g. Morning, After dinner, Night)", "note": "Crisp 1-sentence actionable checklist note explaining how to take/apply this specific dose/cream" }
  ],
  "howToUse": "Clear 1-2 sentence instruction extracted from the doctor's description",
  "watchOut": "Brief 1-sentence adherence/safety caution based on the form/description (e.g., skip rest days on alternate days, external use only, avoid eyes)",
  "aiSummary": "Friendly 1-sentence summary of the schedule including start date and frequency"
}`;

    const userPrompt = `Please analyze this prescription entry and build the checklist task notes:
- Medicine / Cream name: ${input.name}
- Strength / Area: ${input.strength || 'not specified'}
- Form type: ${input.formType} (${getFormMeta(input.formType).category})
- User's chosen frequency hint: ${input.freqPreset}${input.freqPreset === 'every_n_days' ? ` (every ${input.intervalDays} days)` : ''}${input.freqPreset === 'specific_days' ? ` (days: ${input.daysOfWeek.join(',')})` : ''}
- Times per due day hint: ${input.dosesPerDueDay}
- Start date: ${input.startDate} (${formatFullDate(input.startDate)})
- Duration: ${input.durationDays ? `${input.durationDays} days` : 'not specified'}
- Doctor's description / instructions: "${input.description}"

Important: If the description specifies alternate days / every other day, set scheduleType to "alternate_days" and intervalDays to 2.
Keep each slot note short, practical, and easy to check off (under 20 words).`;

    const content = await callGroqChat(
      [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      { jsonMode: true, temperature: 0.15, maxTokens: 1500 }
    );

    const parsed = extractJsonObject(content);
    const validTypes = ['daily', 'alternate_days', 'every_n_days', 'specific_days', 'as_needed'];
    const scheduleType = validTypes.includes(parsed.scheduleType) ? parsed.scheduleType : 'daily';

    const intervalDays =
      scheduleType === 'alternate_days'
        ? 2
        : scheduleType === 'daily'
        ? 1
        : scheduleType === 'as_needed'
        ? 0
        : Math.max(2, Number(parsed.intervalDays) || 2);

    const daysOfWeek =
      scheduleType === 'specific_days' && Array.isArray(parsed.daysOfWeek)
        ? parsed.daysOfWeek.map(Number).filter((n) => n >= 0 && n <= 6)
        : [];

    const rawSlots = Array.isArray(parsed.slots) && parsed.slots.length > 0 ? parsed.slots : [];
    const slots = rawSlots.slice(0, 6).map((s, idx) => ({
      id: `slot_${idx + 1}`,
      label: String(s?.label || `Dose ${idx + 1}`).trim(),
      note: String(s?.note || `Complete ${input.name} as prescribed.`).trim(),
    }));

    if (!slots.length) {
      slots.push({
        id: 'slot_1',
        label: 'Scheduled dose',
        note: `Follow prescribed instructions for ${input.name}.`,
      });
    }

    return {
      scheduleType,
      intervalDays,
      daysOfWeek,
      dosesPerDueDay: slots.length,
      slots,
      howToUse: String(parsed.howToUse || input.description || `Use ${input.name} as prescribed.`).trim(),
      watchOut: String(parsed.watchOut || 'Follow your doctor’s directions carefully.').trim(),
      aiSummary: String(
        parsed.aiSummary || `${input.name} scheduled (${scheduleType.replace(/_/g, ' ')}) starting ${formatShortDate(input.startDate)}.`
      ).trim(),
      source: 'groq',
    };
  }

  async function runAiDailyCheckin() {
    if (!hasGroqAvailable()) {
      showToast('Add your Groq API key in Settings first to run AI check-in.', 'error');
      return;
    }
    const date = state.selectedDate;
    const summary = getDaySummary(date);
    state.aiCheckin = { date, text: '', loading: true };
    render();

    const details = summary.dueMeds.map((med) => {
      const slotStates = (med.slots || []).map((s) => {
        const log = getSlotLog(date, med.id, s.id);
        return `${s.label}: ${log.completed ? 'DONE' : 'PENDING'}${log.note ? ` (note: ${log.note})` : ''}`;
      });
      return `- ${med.name} (${med.formType}, ${getScheduleLabel(med)}): ${slotStates.join('; ')}`;
    });

    const resting = state.medicines
      .filter((m) => !m.paused && m.scheduleType !== 'as_needed' && !isMedicineDueOnDate(m, date))
      .map((m) => `- ${m.name} (REST DAY today; next due ${formatShortDate(getNextDueDate(m, date) || date)})`);

    const prompt = `Date being checked: ${formatFullDate(date)} (today is ${formatFullDate(todayStr())}).
Due today:
${details.length ? details.join('\n') : 'None'}

Rest day / Not due today:
${resting.length ? resting.join('\n') : 'None'}

Write a brief, warm, practical 2-3 sentence adherence check-in for the user. Mention specifically what is done, what still needs attention today, and reassure them about any alternate-day rest medicine so they don't take it by mistake. No markdown bullets, plain concise text.`;

    try {
      const text = await callGroqChat(
        [
          {
            role: 'system',
            content: 'You are a supportive, concise medication & skincare adherence assistant. Never give new medical diagnoses or change prescriptions.',
          },
          { role: 'user', content: prompt },
        ],
        { temperature: 0.4, maxTokens: 500 }
      );
      state.aiCheckin = { date, text: text.trim(), loading: false };
    } catch (err) {
      state.aiCheckin = { date, text: err.message, loading: false, error: true };
    }
    render();
  }

  /* =========================================================
     UI Helpers: Toast, Modal, Sidebar Meta
  ========================================================= */
  function showToast(message, variant = 'default') {
    const region = document.getElementById('toastRegion');
    const el = document.createElement('div');
    el.className = `toast ${variant}`;
    el.textContent = message;
    region.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 3200);
  }

  function openModal(title, htmlContent, onBind) {
    document.getElementById('modalTitle').textContent = title;
    const body = document.getElementById('modalBody');
    body.innerHTML = htmlContent;
    document.getElementById('modalBackdrop').hidden = false;
    if (typeof onBind === 'function') onBind(body);
  }

  function closeModal() {
    document.getElementById('modalBackdrop').hidden = true;
    document.getElementById('modalBody').innerHTML = '';
  }

  function updateSidebarMeta() {
    const todaySummary = getDaySummary(todayStr());
    const pendingBadge = document.getElementById('navPendingBadge');
    const totalCount = document.getElementById('navTotalCount');
    if (pendingBadge) {
      if (todaySummary.pendingTasks > 0) {
        pendingBadge.textContent = String(todaySummary.pendingTasks);
        pendingBadge.hidden = false;
      } else {
        pendingBadge.hidden = true;
      }
    }
    if (totalCount) {
      totalCount.textContent = String(state.medicines.length);
    }

    const aiPill = document.getElementById('sidebarAiStatus');
    const aiText = document.getElementById('sidebarAiText');
    if (aiPill && aiText) {
      aiPill.classList.remove('ready', 'proxy');
      if (state.proxyStatus.hasEnvKey) {
        aiPill.classList.add('ready');
        aiText.textContent = 'Groq AI (server ready)';
      } else if (state.settings.groqApiKey.trim()) {
        aiPill.classList.add('ready');
        aiText.textContent = state.proxyStatus.proxy ? 'Groq AI (proxy ready)' : 'Groq AI key saved';
      } else if (state.proxyStatus.proxy) {
        aiPill.classList.add('proxy');
        aiText.textContent = 'Proxy active • Add key';
      } else {
        aiText.textContent = 'Groq AI key not set';
      }
    }

    document.querySelectorAll('[data-route]').forEach((link) => {
      link.classList.toggle('active', link.getAttribute('data-route') === state.route);
    });
  }

  /* =========================================================
     Routing
  ========================================================= */
  function navigate(route) {
    const clean = ['tracker', 'add', 'medicines', 'settings'].includes(route) ? route : 'tracker';
    if (window.location.hash !== `#/${clean}`) {
      window.location.hash = `#/${clean}`;
      return;
    }
    state.route = clean;
    updateSidebarMeta();
    render();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function syncRouteFromHash() {
    const hash = window.location.hash.replace(/^#\/?/, '').trim();
    const valid = ['tracker', 'add', 'medicines', 'settings'];
    state.route = valid.includes(hash) ? hash : 'tracker';
    updateSidebarMeta();
    render();
  }

  /* =========================================================
     Page Render: TODAY'S TRACKER (#/tracker)
  ========================================================= */
  function renderTrackerPage() {
    const sel = state.selectedDate;
    const today = todayStr();
    const isToday = sel === today;
    const isPast = sel < today;
    const isFuture = sel > today;

    const summary = getDaySummary(sel);
    const streak = computeOverallStreak();
    const missedPast = countRecentMissedDays();
    const hasSamples = state.medicines.some((m) => m.isSample);

    // Date strip centered around selected date (-3 to +3)
    const stripDates = [];
    for (let i = -3; i <= 3; i++) stripDates.push(addDays(sel, i));

    // Apply filters to due meds
    const filteredDue = summary.dueMeds.filter((med) => {
      if (state.trackerFilter === 'oral') return med.category === 'oral';
      if (state.trackerFilter === 'topical') return med.category === 'topical';
      const status = getMedDayStatus(med, sel);
      if (state.trackerFilter === 'pending') return status !== 'done';
      if (state.trackerFilter === 'done') return status === 'done';
      return true;
    });

    // Rest day / not due scheduled meds
    const restMeds = state.medicines.filter(
      (m) => !m.paused && m.scheduleType !== 'as_needed' && !isMedicineDueOnDate(m, sel)
    );

    // As-needed meds
    const prnMeds = state.medicines.filter((m) => !m.paused && m.scheduleType === 'as_needed');

    // Ring geometry
    const r = 34;
    const circ = 2 * Math.PI * r;
    const offset = circ - (summary.pct / 100) * circ;

    let heroTitle = '';
    let heroDesc = '';
    if (summary.totalTasks === 0) {
      heroTitle = restMeds.length > 0 ? 'Rest day — nothing scheduled' : 'No tasks scheduled yet';
      heroDesc =
        restMeds.length > 0
          ? 'Your alternate-day or custom prescriptions are resting on this date.'
          : 'Add your medicines and creams so MedCheck can build your daily checklist.';
    } else if (summary.pendingTasks === 0) {
      heroTitle = isToday ? 'All done for today!' : `Completed all tasks for ${formatShortDate(sel)}`;
      heroDesc = `You completed ${summary.doneTasks} of ${summary.totalTasks} prescribed medicine & cream tasks.`;
    } else if (isPast) {
      heroTitle = `${summary.pendingTasks} missed on ${formatShortDate(sel)}`;
      heroDesc = `${summary.doneTasks} of ${summary.totalTasks} completed. Mark them below if you took them later.`;
    } else if (isFuture) {
      heroTitle = `${summary.totalTasks} planned for ${formatShortDate(sel)}`;
      heroDesc = 'Previewing upcoming schedule based on your start dates and alternate-day rules.';
    } else {
      heroTitle = `${summary.pendingTasks} task${summary.pendingTasks === 1 ? '' : 's'} remaining today`;
      heroDesc = `${summary.doneTasks} of ${summary.totalTasks} completed. Check off each small note as you finish.`;
    }

    const aiBox =
      state.aiCheckin && state.aiCheckin.date === sel
        ? `<div class="ai-checkin-box">
            <div class="ai-spark-icon">${ICONS.spark}</div>
            <div>
              <strong>${state.aiCheckin.error ? 'Groq AI Notice' : 'Groq AI Check-in'}</strong>
              <p>${state.aiCheckin.loading ? 'Reviewing your routine and alternate-day schedule…' : esc(state.aiCheckin.text)}</p>
            </div>
          </div>`
        : '';

    const sampleBanner = hasSamples
      ? `<div class="sample-banner">
          <span><strong>Sample preview loaded:</strong> Switch dates in the strip below to see <em>Actame 20 mg</em> alternate-day tracking (due today, rest day tomorrow).</span>
          <button type="button" class="btn btn-secondary btn-sm" id="clearSamplesBtn">Remove samples</button>
        </div>`
      : '';

    const html = `
      <div class="page-enter">
        <div class="page-header">
          <div>
            <h1 class="page-title">Today's Tracker</h1>
            <p class="page-subtitle">Check off each medicine and cream task note to confirm you followed your doctor's instructions.</p>
          </div>
          <div class="header-actions">
            <button type="button" class="btn btn-ai btn-sm" id="aiCheckinBtn">
              ${ICONS.spark}
              <span>AI Check-in</span>
            </button>
            <a href="#/add" class="btn btn-primary btn-sm">
              ${ICONS.plus}
              <span>Add Medicine</span>
            </a>
          </div>
        </div>

        ${sampleBanner}

        <!-- Date Strip -->
        <section class="date-strip-card" aria-label="Choose date">
          <div class="date-strip-top">
            <div class="date-strip-label">
              ${ICONS.calendar}
              <span>${esc(formatFullDate(sel))}</span>
              ${
                isToday
                  ? '<span class="today-chip">Today</span>'
                  : isPast
                  ? '<span class="today-chip past-chip">Past day</span>'
                  : '<span class="today-chip future-chip">Upcoming</span>'
              }
            </div>
            <div class="date-nav-controls">
              ${!isToday ? `<button type="button" class="btn btn-soft btn-sm" id="jumpTodayBtn">Today</button>` : ''}
              <input type="date" class="date-input-inline" id="datePickerInput" value="${esc(sel)}" aria-label="Pick a specific date">
              <button type="button" class="icon-btn" id="prevDayBtn" aria-label="Previous day">${ICONS.chevronLeft}</button>
              <button type="button" class="icon-btn" id="nextDayBtn" aria-label="Next day">${ICONS.chevronRight}</button>
            </div>
          </div>
          <div class="date-days">
            ${stripDates
              .map((d) => {
                const dt = parseDateStr(d);
                const dow = dt.toLocaleDateString(undefined, { weekday: 'short' });
                const num = dt.getDate();
                const ds = getDaySummary(d);
                let dotClass = 'rest';
                if (ds.totalTasks > 0) {
                  if (ds.doneTasks === ds.totalTasks) dotClass = 'done';
                  else if (d < today) dotClass = 'missed';
                  else dotClass = 'pending';
                }
                return `<button type="button" class="day-pill ${d === sel ? 'selected' : ''} ${d === today ? 'is-today' : ''}" data-date="${esc(d)}">
                  <span class="day-dow">${esc(dow)}</span>
                  <span class="day-num">${num}</span>
                  <span class="day-dot ${dotClass}" title="${ds.doneTasks}/${ds.totalTasks} done"></span>
                </button>`;
              })
              .join('')}
          </div>
        </section>

        <!-- Summary Hero -->
        <section class="summary-hero">
          <div class="progress-ring-wrap">
            <svg class="progress-ring" viewBox="0 0 82 82">
              <circle class="progress-ring__bg" cx="41" cy="41" r="${r}" />
              <circle class="progress-ring__fill ${summary.totalTasks > 0 && summary.pct === 100 ? 'complete' : ''}"
                cx="41" cy="41" r="${r}"
                stroke-dasharray="${circ}"
                stroke-dashoffset="${summary.totalTasks > 0 ? offset : circ}" />
            </svg>
            <div class="progress-ring__center">
              <span class="progress-ring__pct">${summary.totalTasks > 0 ? `${summary.pct}%` : '—'}</span>
              <span class="progress-ring__label">done</span>
            </div>
          </div>
          <div>
            <h2 class="summary-title">${esc(heroTitle)}</h2>
            <p class="summary-desc">${esc(heroDesc)}</p>
            <div class="summary-stats">
              <span class="stat-chip ${summary.totalTasks > 0 && summary.pendingTasks === 0 ? 'good' : ''}">
                ${summary.doneTasks}/${summary.totalTasks} tasks checked
              </span>
              <span class="stat-chip ${streak > 0 ? 'good' : ''}">
                🔥 ${streak}-day streak
              </span>
              ${
                missedPast > 0
                  ? `<span class="stat-chip alert">${missedPast} missed (last 7d)</span>`
                  : `<span class="stat-chip good">No missed doses (7d)</span>`
              }
            </div>
          </div>
          <div class="summary-hero-actions">
            ${
              summary.pendingTasks > 0
                ? `<button type="button" class="btn btn-soft btn-sm" id="markAllDoneBtn">${ICONS.check}<span>Mark all done</span></button>`
                : ''
            }
          </div>
        </section>

        ${aiBox}

        <!-- Due Medicine & Cream Cards -->
        <div class="filter-row">
          <h2 class="section-heading">
            Due on ${esc(formatShortDate(sel))}
            <span class="count-pill">${filteredDue.length}</span>
          </h2>
          <div class="filter-pills" role="tablist" aria-label="Filter tasks">
            ${[
              ['all', 'All'],
              ['oral', 'Oral'],
              ['topical', 'Creams'],
              ['pending', 'Pending'],
              ['done', 'Done'],
            ]
              .map(
                ([key, label]) =>
                  `<button type="button" class="filter-pill ${state.trackerFilter === key ? 'active' : ''}" data-tracker-filter="${key}">${label}</button>`
              )
              .join('')}
          </div>
        </div>

        <div class="tracker-list">
          ${
            filteredDue.length > 0
              ? filteredDue.map((med) => renderTrackerMedCard(med, sel)).join('')
              : `<div class="empty-state">
                  <div class="empty-icon">${ICONS.pill}</div>
                  <h3>${
                    summary.dueMeds.length === 0
                      ? 'Nothing due on this date'
                      : 'No items match this filter'
                  }</h3>
                  <p>${
                    summary.dueMeds.length === 0
                      ? 'Enjoy your rest day, or switch dates above to check an upcoming or previous day.'
                      : 'Try switching back to "All" to see your complete schedule for this date.'
                  }</p>
                  ${
                    summary.dueMeds.length === 0
                      ? `<a href="#/add" class="btn btn-primary btn-sm">${ICONS.plus}<span>Add a medicine or cream</span></a>`
                      : `<button type="button" class="btn btn-secondary btn-sm" id="resetTrackerFilterBtn">Show all tasks</button>`
                  }
                </div>`
          }
        </div>

        <!-- As-Needed Section -->
        ${
          prnMeds.length > 0
            ? `<section class="rest-section">
                <h2 class="section-heading">As-Needed Items <span class="count-pill">${prnMeds.length}</span></h2>
                <div class="tracker-list" style="margin-top:10px;">
                  ${prnMeds.map((med) => renderTrackerMedCard(med, sel, { isPrn: true })).join('')}
                </div>
              </section>`
            : ''
        }

        <!-- Rest Day / Not Due Today Section -->
        ${
          restMeds.length > 0
            ? `<section class="rest-section">
                <h2 class="section-heading">
                  ${ICONS.moon}
                  <span>Rest Day — Not Due on ${esc(formatShortDate(sel))}</span>
                  <span class="count-pill">${restMeds.length}</span>
                </h2>
                ${restMeds
                  .map((med) => {
                    const nextDue = getNextDueDate(med, sel);
                    const startedLater = diffDays(med.startDate, sel) < 0;
                    const reason = startedLater
                      ? `Starts ${formatShortDate(med.startDate)}`
                      : `${getScheduleLabel(med)} • started ${formatShortDate(med.startDate)}`;
                    return `<div class="rest-card">
                      <div class="rest-card-left">
                        <div class="rest-icon">${getFormIcon(med.formType)}</div>
                        <div>
                          <div class="rest-title">${esc(med.name)} ${med.isSample ? '<span class="badge badge-sample">Sample</span>' : ''}</div>
                          <div class="rest-meta">${esc(reason)}</div>
                        </div>
                      </div>
                      <span class="next-due-chip">
                        ${nextDue ? `Next due: ${esc(formatShortDate(nextDue))}` : 'Course completed'}
                      </span>
                    </div>`;
                  })
                  .join('')}
              </section>`
            : ''
        }
      </div>
    `;
    return html;
  }

  function renderTrackerMedCard(med, dateStr, { isPrn = false } = {}) {
    const slots = med.slots || [];
    const doneCount = slots.filter((s) => getSlotLog(dateStr, med.id, s.id).completed).length;
    const allDone = slots.length > 0 && doneCount === slots.length;
    const isMissed = !isPrn && !allDone && dateStr < todayStr();
    const isTopical = med.category === 'topical';
    const isHighlighted = state.highlightMedId === med.id;

    // 7-day mini adherence strip ending at selected date
    const miniDots = [];
    for (let i = -6; i <= 0; i++) {
      const d = addDays(dateStr, i);
      const st = getMedDayStatus(med, d);
      miniDots.push(`<span class="mini-dot ${st}" title="${esc(formatShortDate(d))}: ${st}"></span>`);
    }

    return `<article class="med-card ${allDone ? 'all-done' : ''} ${isHighlighted ? 'highlight-new' : ''}" data-med-card="${esc(med.id)}">
      <div class="med-card-top">
        <div class="med-identity">
          <div class="med-icon ${isTopical ? 'topical' : 'oral'}">
            ${getFormIcon(med.formType)}
          </div>
          <div>
            <div class="med-title-line">
              <h3 class="med-name">${esc(med.name)}</h3>
              ${med.strength ? `<span class="med-strength">${esc(med.strength)}</span>` : ''}
            </div>
            <div class="med-badges">
              <span class="badge ${isTopical ? 'badge-topical' : 'badge-oral'}">
                ${isTopical ? 'Topical • ' : 'Oral • '}${esc(getFormMeta(med.formType).label)}
              </span>
              <span class="badge badge-schedule">${esc(getScheduleLabel(med))}</span>
              ${med.analyzedBy === 'groq' ? `<span class="badge badge-ai">✨ Groq AI</span>` : ''}
              ${med.isSample ? `<span class="badge badge-sample">Sample</span>` : ''}
              ${allDone ? `<span class="badge badge-done">✓ Completed</span>` : ''}
              ${isMissed ? `<span class="badge badge-missed">Not checked</span>` : ''}
            </div>
          </div>
        </div>
        <div class="med-card-right">
          ${!isPrn ? `<div class="mini-dots" title="7-day pattern ending ${esc(formatShortDate(dateStr))}">${miniDots.join('')}</div>` : ''}
          <button type="button" class="icon-btn" data-inspect-med="${esc(med.id)}" title="View prescription notes">
            ${ICONS.note}
          </button>
        </div>
      </div>

      ${
        med.howToUse
          ? `<div class="med-guide-note">
              ${ICONS.info}
              <span>${esc(med.howToUse)}</span>
            </div>`
          : ''
      }

      <div class="dose-list">
        ${slots
          .map((slot) => {
            const log = getSlotLog(dateStr, med.id, slot.id);
            const checked = Boolean(log.completed);
            return `<div class="dose-row ${checked ? 'checked' : ''}">
              <button type="button" class="check-btn ${checked ? 'checked' : ''}"
                data-toggle-med="${esc(med.id)}" data-toggle-slot="${esc(slot.id)}"
                aria-label="${checked ? 'Mark incomplete' : 'Mark complete'} for ${esc(med.name)} ${esc(slot.label)}"
                aria-pressed="${checked}">
                ${ICONS.check}
              </button>
              <div class="dose-content">
                <div class="dose-header">
                  <span class="dose-slot-label">${esc(slot.label)}</span>
                  ${
                    checked && log.completedAt
                      ? `<span class="dose-timestamp">Completed at ${esc(formatTimeFromIso(log.completedAt))}</span>`
                      : ''
                  }
                </div>
                <p class="dose-task-note">${esc(slot.note)}</p>
                <div class="dose-remark-line">
                  <input type="text" class="dose-remark-input"
                    data-remark-med="${esc(med.id)}" data-remark-slot="${esc(slot.id)}"
                    value="${esc(log.note || '')}"
                    placeholder="${isTopical ? 'Optional note (e.g., applied after shower)…' : 'Optional note (e.g., taken after meal)…'}">
                </div>
              </div>
              <button type="button" class="dose-action-pill"
                data-toggle-med="${esc(med.id)}" data-toggle-slot="${esc(slot.id)}">
                ${checked ? 'Undo' : 'Mark done'}
              </button>
            </div>`;
          })
          .join('')}
      </div>

      ${
        med.watchOut
          ? `<div class="med-watch-note">
              ${ICONS.alert}
              <span>${esc(med.watchOut)}</span>
            </div>`
          : ''
      }
    </article>`;
  }

  /* =========================================================
     Page Render: ADD MEDICINE WIZARD (#/add)
  ========================================================= */
  function renderAddWizardPage() {
    const w = state.wizard;
    const isEditing = Boolean(w.editingId);
    const stepLabels = [
      [1, 'Medicine'],
      [2, 'Frequency'],
      [3, 'Instructions'],
      [4, 'AI Notes'],
    ];

    let bodyHtml = '';

    if (w.step === 1) {
      bodyHtml = `
        <h2 class="wizard-question">${isEditing ? 'Update medicine or cream details' : 'What medicine or cream are you adding?'}</h2>
        <p class="wizard-hint">Step 1 of 4 — Tell us the name and form so we know whether it's an oral medicine or topical cream.</p>

        <div class="field-grid" style="margin-bottom:18px;">
          <div class="field">
            <label for="wizName">Medicine / Cream name *</label>
            <input type="text" id="wizName" class="input" value="${esc(w.name)}" placeholder="e.g., Actame 20 mg, Hydrocortisone cream" autofocus>
          </div>
          <div class="field">
            <label for="wizStrength">Strength or application area <span class="field-sub">(optional)</span></label>
            <input type="text" id="wizStrength" class="input" value="${esc(w.strength)}" placeholder="e.g., 20 mg tablet, left cheek thin layer">
          </div>
        </div>

        <div class="field">
          <label>Select type / form</label>
          <div class="type-grid">
            ${FORM_TYPES.map((t) => {
              const selected = w.formType === t.id;
              return `<button type="button" class="type-option ${selected ? 'selected' : ''} ${selected && t.category === 'topical' ? 'topical-opt' : ''}" data-form-type="${t.id}">
                ${getFormIcon(t.id)}
                <span>${esc(t.label)}</span>
              </button>`;
            }).join('')}
          </div>
        </div>
      `;
    } else if (w.step === 2) {
      bodyHtml = `
        <h2 class="wizard-question">How many times should you take or apply it?</h2>
        <p class="wizard-hint">Step 2 of 4 — Pick the schedule closest to your doctor's advice. Groq AI will double-check this against your description next.</p>

        <div class="field">
          <label>Frequency</label>
          <div class="freq-grid">
            ${FREQUENCY_PRESETS.map(
              (p) => `<button type="button" class="freq-option ${w.freqPreset === p.id ? 'selected' : ''}" data-freq-preset="${p.id}">
                <strong>${esc(p.label)}</strong>
                <span>${esc(p.sub)}</span>
              </button>`
            ).join('')}
          </div>
        </div>

        ${
          w.freqPreset === 'every_n_days'
            ? `<div class="field">
                <label for="wizInterval">Repeat every how many days?</label>
                <input type="number" id="wizInterval" class="input" min="2" max="60" value="${esc(w.intervalDays)}" style="max-width:160px;">
              </div>`
            : ''
        }

        ${
          w.freqPreset === 'specific_days'
            ? `<div class="field">
                <label>Which days of the week?</label>
                <div class="weekday-picker">
                  ${WEEKDAYS.map(
                    (wd) => `<button type="button" class="weekday-btn ${w.daysOfWeek.includes(wd.id) ? 'selected' : ''}" data-weekday="${wd.id}">${wd.short}</button>`
                  ).join('')}
                </div>
              </div>`
            : ''
        }

        <div class="field-grid">
          <div class="field">
            <label for="wizDoses">Times per due day</label>
            <select id="wizDoses" class="select">
              ${[1, 2, 3, 4, 5, 6]
                .map((n) => `<option value="${n}" ${Number(w.dosesPerDueDay) === n ? 'selected' : ''}>${n} time${n === 1 ? '' : 's'} a day</option>`)
                .join('')}
            </select>
          </div>
          <div class="field">
            <label for="wizStartDate">Start date <span class="field-sub">(important for alternate days!)</span></label>
            <input type="date" id="wizStartDate" class="input" value="${esc(w.startDate)}">
          </div>
        </div>

        <div class="field" style="margin-top:16px;">
          <label for="wizDuration">Course duration in days <span class="field-sub">(optional — leave blank if ongoing)</span></label>
          <input type="number" id="wizDuration" class="input" min="1" max="365" value="${esc(w.durationDays)}" placeholder="e.g., 7, 14, 30" style="max-width:220px;">
        </div>
      `;
    } else if (w.step === 3) {
      const isTopical = getFormMeta(w.formType).category === 'topical';
      const promptChips = isTopical
        ? [
            'Apply a thin layer twice daily morning and night on clean dry skin. Avoid eyes.',
            'Apply gently once every alternate night before bed and wash hands after.',
          ]
        : [
            `Today is Dec 26, doc said on alternate days I need to consume ${w.name || 'Actame 20 mg'} tablet after dinner.`,
            'Take 1 tablet once daily after breakfast with water for 14 days.',
          ];
      const keyReady = hasGroqAvailable();

      bodyHtml = `
        <h2 class="wizard-question">Describe how your doctor told you to use it</h2>
        <p class="wizard-hint">Step 3 of 4 — Paste or type it in your own words. Groq AI will read it and create small, checkable task notes for your tracker.</p>

        <div class="field">
          <label for="wizDesc">Doctor's instructions / prescription description *</label>
          <textarea id="wizDesc" class="textarea" placeholder="${esc(
            isTopical
              ? 'e.g., Apply a thin layer twice a day on the affected area after washing, avoid sunlight/eyes...'
              : 'e.g., Start Dec 26, alternate days take 1 tablet after dinner with water...'
          )}">${esc(w.description)}</textarea>
          <div class="chip-prompts">
            ${promptChips
              .map(
                (chip) =>
                  `<button type="button" class="prompt-chip" data-prompt-chip="${esc(chip)}">Use example: "${esc(
                    chip.length > 52 ? chip.slice(0, 52) + '…' : chip
                  )}"</button>`
              )
              .join('')}
          </div>
        </div>

        ${
          !keyReady
            ? `<div class="analysis-notice warn">
                ${ICONS.info}
                <div>
                  <strong>No Groq API key added yet.</strong> You can still generate a <em>Local Rule Preview</em> right now, or <a href="#/settings" style="text-decoration:underline;font-weight:600;">add your Groq API key in Settings</a> for full AI analysis.
                </div>
              </div>`
            : `<div class="analysis-notice info">
                ${ICONS.spark}
                <div>
                  <strong>Groq AI ready</strong> (${esc(state.settings.groqModel)}${state.proxyStatus.proxy ? ' via local proxy' : ''}). Click <em>Analyze with Groq AI</em> below to build your task notes!
                </div>
              </div>`
        }

        ${
          w.analysisError
            ? `<div class="analysis-notice error">
                ${ICONS.alert}
                <div>${esc(w.analysisError)}</div>
              </div>`
            : ''
        }
      `;
    } else if (w.step === 4 && w.analysisResult) {
      const res = w.analysisResult;
      const previewMed = {
        scheduleType: res.scheduleType,
        intervalDays: res.intervalDays,
        daysOfWeek: res.daysOfWeek,
        dosesPerDueDay: res.slots.length,
        startDate: w.startDate,
        durationDays: w.durationDays ? Number(w.durationDays) : null,
        paused: false,
      };
      const nextSeven = [];
      for (let i = 0; i < 7; i++) {
        const d = addDays(w.startDate, i);
        nextSeven.push({ date: d, due: isMedicineDueOnDate(previewMed, d) });
      }

      bodyHtml = `
        <h2 class="wizard-question">Review your AI-generated task notes</h2>
        <p class="wizard-hint">Step 4 of 4 — Edit any small note or timing label if needed, verify the 7-day schedule preview, then add it to your Tracker page.</p>

        <div class="ai-summary-card">
          <div class="ai-summary-header">
            <span class="ai-summary-title">
              ${ICONS.spark}
              <span>${res.source === 'groq' ? 'Analyzed by Groq AI' : 'Local Rule Preview'}</span>
            </span>
            <span class="badge ${res.source === 'groq' ? 'badge-ai' : 'badge-schedule'}">
              ${esc(getScheduleLabel(previewMed))}
            </span>
          </div>
          <p class="ai-summary-text">${esc(res.aiSummary)}</p>
        </div>

        <div class="field">
          <label>Next 7 days from start date (${esc(formatShortDate(w.startDate))})</label>
          <div class="preview-calendar">
            ${
              res.scheduleType === 'as_needed'
                ? `<div class="preview-day" style="grid-column: 1 / -1;">As-needed item — log it on any day from your Tracker page.</div>`
                : nextSeven
                    .map((item) => {
                      const dt = parseDateStr(item.date);
                      return `<div class="preview-day ${item.due ? 'due' : 'rest'}">
                        <div class="p-dow">${esc(dt.toLocaleDateString(undefined, { weekday: 'short' }))}</div>
                        <div class="p-date">${dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</div>
                        <div class="p-tag">${item.due ? 'DUE' : 'Rest'}</div>
                      </div>`;
                    })
                    .join('')
            }
          </div>
        </div>

        <div class="field-grid" style="margin-bottom:16px;">
          <div class="field">
            <label for="revScheduleType">Schedule rule</label>
            <select id="revScheduleType" class="select">
              <option value="daily" ${res.scheduleType === 'daily' ? 'selected' : ''}>Every day</option>
              <option value="alternate_days" ${res.scheduleType === 'alternate_days' ? 'selected' : ''}>Alternate days (every 2 days)</option>
              <option value="every_n_days" ${res.scheduleType === 'every_n_days' ? 'selected' : ''}>Every N days</option>
              <option value="specific_days" ${res.scheduleType === 'specific_days' ? 'selected' : ''}>Specific weekdays</option>
              <option value="as_needed" ${res.scheduleType === 'as_needed' ? 'selected' : ''}>As needed</option>
            </select>
          </div>
          <div class="field">
            <label for="revStartDate">Start date</label>
            <input type="date" id="revStartDate" class="input" value="${esc(w.startDate)}">
          </div>
        </div>

        ${
          res.scheduleType === 'every_n_days'
            ? `<div class="field">
                <label for="revInterval">Day interval</label>
                <input type="number" id="revInterval" class="input" min="2" max="60" value="${esc(res.intervalDays)}" style="max-width:160px;">
              </div>`
            : ''
        }

        ${
          res.scheduleType === 'specific_days'
            ? `<div class="field">
                <label>Selected weekdays</label>
                <div class="weekday-picker">
                  ${WEEKDAYS.map(
                    (wd) => `<button type="button" class="weekday-btn ${(res.daysOfWeek || []).includes(wd.id) ? 'selected' : ''}" data-rev-weekday="${wd.id}">${wd.short}</button>`
                  ).join('')}
                </div>
              </div>`
            : ''
        }

        <div class="field">
          <label>Checkable small task notes (shown on Tracker page)</label>
          <div class="slot-editor-list">
            ${res.slots
              .map(
                (slot, idx) => `<div class="slot-editor-row">
                  <input type="text" class="input" data-slot-label="${idx}" value="${esc(slot.label)}" placeholder="Timing label">
                  <input type="text" class="input" data-slot-note="${idx}" value="${esc(slot.note)}" placeholder="Short task note">
                  ${
                    res.slots.length > 1
                      ? `<button type="button" class="icon-btn" data-remove-slot="${idx}" title="Remove slot">${ICONS.trash}</button>`
                      : `<span></span>`
                  }
                </div>`
              )
              .join('')}
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="addSlotBtn" style="margin-top:8px;align-self:flex-start;">
            ${ICONS.plus}<span>Add another dose/time note</span>
          </button>
        </div>

        <div class="field">
          <label for="revHowTo">How to take / apply summary</label>
          <textarea id="revHowTo" class="textarea" style="min-height:70px;">${esc(res.howToUse)}</textarea>
        </div>

        <div class="field" style="margin-bottom:0;">
          <label for="revWatchOut">Quick reminder / caution note</label>
          <input type="text" id="revWatchOut" class="input" value="${esc(res.watchOut)}">
        </div>
      `;
    }

    return `
      <div class="page-enter">
        <div class="page-header">
          <div>
            <h1 class="page-title">${isEditing ? 'Edit Prescription' : 'Add Medicine or Cream'}</h1>
            <p class="page-subtitle">Answer a few quick questions and let Groq AI build clear tracking task notes.</p>
          </div>
          ${
            isEditing
              ? `<button type="button" class="btn btn-secondary btn-sm" id="cancelEditBtn">Cancel edit</button>`
              : `<a href="#/tracker" class="btn btn-secondary btn-sm">Back to Tracker</a>`
          }
        </div>

        <div class="wizard-card">
          <div class="wizard-stepper" aria-label="Add medicine steps">
            ${stepLabels
              .map(([num, label]) => {
                const cls = w.step === num ? 'active' : w.step > num ? 'done' : '';
                return `<div class="step-indicator ${cls}">
                  <span class="step-num">${w.step > num ? '✓' : num}</span>
                  <span>${label}</span>
                </div>`;
              })
              .join('')}
          </div>

          <div class="wizard-body">
            ${bodyHtml}
          </div>

          <div class="wizard-footer">
            <div>
              ${
                w.step > 1
                  ? `<button type="button" class="btn btn-secondary" id="wizBackBtn">${ICONS.arrowLeft}<span>Back</span></button>`
                  : ''
              }
            </div>
            <div class="header-actions">
              ${
                w.step === 1 || w.step === 2
                  ? `<button type="button" class="btn btn-primary" id="wizNextBtn"><span>Continue</span>${ICONS.arrowRight}</button>`
                  : ''
              }
              ${
                w.step === 3
                  ? `${
                      hasGroqAvailable()
                        ? `<button type="button" class="btn btn-secondary" id="wizLocalBtn" ${w.analyzing ? 'disabled' : ''}>Local preview</button>
                           <button type="button" class="btn btn-ai" id="wizAnalyzeBtn" ${w.analyzing ? 'disabled' : ''}>
                             ${w.analyzing ? `<span class="spinner"></span><span>Analyzing…</span>` : `${ICONS.spark}<span>Analyze with Groq AI</span>`}
                           </button>`
                        : `<button type="button" class="btn btn-primary" id="wizLocalBtn">
                             ${ICONS.spark}<span>Generate Task Notes</span>
                           </button>`
                    }`
                  : ''
              }
              ${
                w.step === 4
                  ? `<button type="button" class="btn btn-primary" id="wizSaveBtn">
                      ${ICONS.check}<span>${isEditing ? 'Save Changes' : 'Add to Tracker Page'}</span>
                    </button>`
                  : ''
              }
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* =========================================================
     Page Render: MY PRESCRIPTIONS (#/medicines)
  ========================================================= */
  function renderMedicinesPage() {
    const filtered = state.medicines.filter((m) => {
      if (state.medsFilter === 'oral') return m.category === 'oral';
      if (state.medsFilter === 'topical') return m.category === 'topical';
      if (state.medsFilter === 'paused') return Boolean(m.paused);
      return true;
    });

    return `
      <div class="page-enter">
        <div class="page-header">
          <div>
            <h1 class="page-title">My Prescriptions</h1>
            <p class="page-subtitle">All your saved tablets, creams, AI task notes, and 14-day adherence progress.</p>
          </div>
          <div class="header-actions">
            <a href="#/add" class="btn btn-primary btn-sm">${ICONS.plus}<span>Add Medicine</span></a>
          </div>
        </div>

        <div class="filter-row">
          <div class="filter-pills">
            ${[
              ['all', 'All'],
              ['oral', 'Oral Medicines'],
              ['topical', 'Creams & Topicals'],
              ['paused', 'Paused'],
            ]
              .map(
                ([k, l]) =>
                  `<button type="button" class="filter-pill ${state.medsFilter === k ? 'active' : ''}" data-meds-filter="${k}">${l}</button>`
              )
              .join('')}
          </div>
        </div>

        ${
          filtered.length === 0
            ? `<div class="empty-state">
                <div class="empty-icon">${ICONS.cream}</div>
                <h3>No prescriptions found</h3>
                <p>Add a medicine or cream using our guided wizard to start tracking with AI-generated notes.</p>
                <a href="#/add" class="btn btn-primary btn-sm">${ICONS.plus}<span>Add your first item</span></a>
              </div>`
            : `<div class="meds-grid">
                ${filtered
                  .map((med) => {
                    const isTopical = med.category === 'topical';
                    const adh = getMedAdherence(med, 14);
                    const adhClass = adh.pct === null ? '' : adh.pct >= 80 ? 'high' : adh.pct >= 50 ? 'mid' : 'low';
                    const nextDue = med.paused ? null : getNextDueDate(med, addDays(todayStr(), -1));

                    return `<article class="rx-card ${med.paused ? 'paused' : ''}">
                      <div class="med-card-top">
                        <div class="med-identity">
                          <div class="med-icon ${isTopical ? 'topical' : 'oral'}">${getFormIcon(med.formType)}</div>
                          <div>
                            <div class="med-title-line">
                              <h3 class="med-name">${esc(med.name)}</h3>
                            </div>
                            <div class="med-badges">
                              <span class="badge ${isTopical ? 'badge-topical' : 'badge-oral'}">${esc(getFormMeta(med.formType).label)}</span>
                              <span class="badge badge-schedule">${esc(getScheduleLabel(med))}</span>
                              ${med.analyzedBy === 'groq' ? `<span class="badge badge-ai">✨ Groq AI</span>` : ''}
                              ${med.isSample ? `<span class="badge badge-sample">Sample</span>` : ''}
                              ${med.paused ? `<span class="badge badge-paused">Paused</span>` : ''}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div class="rx-note-box">
                        <strong>Task notes (${(med.slots || []).length})</strong>
                        <ul class="rx-task-list">
                          ${(med.slots || [])
                            .map((s) => `<li><b>${esc(s.label)}:</b> ${esc(s.note)}</li>`)
                            .join('')}
                        </ul>
                      </div>

                      ${
                        med.originalDescription
                          ? `<div class="rx-note-box">
                              <strong>Original doctor description</strong>
                              <span>${esc(med.originalDescription)}</span>
                            </div>`
                          : ''
                      }

                      <div class="adherence-bar-wrap">
                        <div class="adherence-bar-top">
                          <span>14-day adherence</span>
                          <span>${adh.pct === null ? 'No due doses yet' : `${adh.done}/${adh.due} (${adh.pct}%)`}</span>
                        </div>
                        <div class="adherence-bar">
                          <div class="adherence-bar-fill ${adhClass}" style="width:${adh.pct ?? 0}%"></div>
                        </div>
                      </div>

                      <div class="rx-footer">
                        <span style="font-size:12.5px;color:var(--text-muted);">
                          Starts ${esc(formatShortDate(med.startDate))}${
                            nextDue ? ` • Next: ${esc(formatShortDate(nextDue))}` : ''
                          }
                        </span>
                        <div style="display:flex;gap:4px;">
                          <button type="button" class="btn btn-secondary btn-sm" data-toggle-pause="${esc(med.id)}">
                            ${med.paused ? `${ICONS.play}<span>Resume</span>` : `${ICONS.pause}<span>Pause</span>`}
                          </button>
                          <button type="button" class="icon-btn" data-edit-med="${esc(med.id)}" title="Edit prescription">${ICONS.edit}</button>
                          <button type="button" class="btn btn-danger-ghost btn-sm" data-delete-med="${esc(med.id)}" title="Delete">${ICONS.trash}</button>
                        </div>
                      </div>
                    </article>`;
                  })
                  .join('')}
              </div>`
        }
      </div>
    `;
  }

  /* =========================================================
     Page Render: GROQ AI & SETTINGS (#/settings)
  ========================================================= */
  function renderSettingsPage() {
    const s = state.settings;
    const proxy = state.proxyStatus;

    return `
      <div class="page-enter">
        <div class="page-header">
          <div>
            <h1 class="page-title">Groq AI & Settings</h1>
            <p class="page-subtitle">Connect your Groq API key to analyze prescription descriptions and back up your tracking history.</p>
          </div>
        </div>

        <div class="settings-grid">
          <section class="card">
            <div class="settings-card-header">
              <div>
                <h3>Groq API Connection</h3>
                <p>Used to parse your doctor's instructions into schedule rules and small checkable task notes.</p>
              </div>
              <span class="badge ${hasGroqAvailable() ? 'badge-done' : 'badge-schedule'}">
                ${proxy.hasEnvKey ? '✓ Server Key Active' : s.groqApiKey.trim() ? '✓ Key Saved' : 'Not Connected'}
              </span>
            </div>

            ${
              proxy.proxy
                ? `<div class="analysis-notice success" style="margin-top:0;margin-bottom:16px;">
                    ${ICONS.check}
                    <div><strong>Proxy server is running!</strong> Requests go through <span class="code-inline">/api/groq</span> so you won't hit browser CORS blocks.${
                      proxy.hasEnvKey ? ' Using your <span class="code-inline">GROQ_API_KEY</span> from server environment.' : ' Add <span class="code-inline">GROQ_API_KEY</span> in Vercel Environment Variables (or <span class="code-inline">.env</span> locally), or paste it below.'
                    }</div>
                  </div>`
                : `<div class="analysis-notice warn" style="margin-top:0;margin-bottom:16px;">
                    ${ICONS.info}
                    <div><strong>Running without proxy server.</strong> On Vercel, make sure <span class="code-inline">api/groq.js</span> is deployed with <span class="code-inline">GROQ_API_KEY</span> in Environment Variables. Locally, run <span class="code-inline">.\\dev</span> or <span class="code-inline">start.bat</span>.</div>
                  </div>`
            }

            <div class="field">
              <label for="groqKeyInput">Groq API Key ${proxy.hasEnvKey ? '<span class="field-sub">(optional override — server key already detected)</span>' : ''}</label>
              <div class="input-with-btn">
                <input type="password" id="groqKeyInput" class="input" value="${esc(s.groqApiKey)}" placeholder="gsk_...">
                <button type="button" class="btn btn-secondary" id="toggleKeyVisBtn">Show</button>
              </div>
              <span class="field-sub">Stored only in this browser's localStorage. Get a key at <a href="https://console.groq.com/keys" target="_blank" rel="noopener noreferrer" style="color:var(--primary);text-decoration:underline;">console.groq.com/keys</a>.</span>
            </div>

            <div class="field">
              <label for="groqModelSelect">Groq Model</label>
              <select id="groqModelSelect" class="select">
                ${GROQ_MODELS.map(
                  (m) => `<option value="${esc(m.id)}" ${s.groqModel === m.id ? 'selected' : ''}>${esc(m.label)}</option>`
                ).join('')}
              </select>
            </div>

            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <button type="button" class="btn btn-primary" id="saveGroqBtn">Save AI Settings</button>
              <button type="button" class="btn btn-ai" id="testGroqBtn">${ICONS.spark}<span>Test Groq Connection</span></button>
              ${
                s.groqApiKey
                  ? `<button type="button" class="btn btn-danger-ghost" id="clearKeyBtn">Clear Key</button>`
                  : ''
              }
            </div>
            <div id="groqTestResult"></div>
          </section>

          <section class="card">
            <div class="settings-card-header">
              <div>
                <h3>Cloud Sync (Laptop ↔ Phone)</h3>
                <p>Keep the exact same medicines, cream notes, and completion history across every device using a private Sync Code.</p>
              </div>
              <span class="badge ${
                state.syncConfig.configured && state.syncState.code.length >= 6
                  ? 'badge-done'
                  : state.syncConfig.configured
                  ? 'badge-schedule'
                  : 'badge-paused'
              }">
                ${
                  state.syncConfig.syncing
                    ? 'Syncing…'
                    : state.syncConfig.configured && state.syncState.code.length >= 6
                    ? '✓ Connected'
                    : state.syncConfig.configured
                    ? 'Ready to Connect'
                    : 'Not Set Up Yet'
                }
              </span>
            </div>

            ${
              state.syncConfig.configured
                ? `<div class="field">
                    <label for="syncCodeInput">Private Sync Code <span class="field-sub">(6+ characters — use the exact same code on laptop &amp; phone)</span></label>
                    <div class="input-with-btn">
                      <input type="password" id="syncCodeInput" class="input" value="${esc(state.syncState.code)}" placeholder="e.g., my-meds-2026-ritika">
                      <button type="button" class="btn btn-secondary" id="toggleSyncVisBtn">Show</button>
                    </div>
                    <span class="field-sub">Your code is SHA-256 hashed on the server to keep your history private. Changes sync automatically whenever you add a medicine or mark a dose done.</span>
                  </div>
                  <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
                    <button type="button" class="btn btn-primary" id="connectSyncBtn" ${state.syncConfig.syncing ? 'disabled' : ''}>
                      ${state.syncConfig.syncing ? 'Syncing…' : state.syncState.code.length >= 6 ? 'Sync Now' : 'Connect & Sync'}
                    </button>
                    ${
                      state.syncState.code
                        ? `<button type="button" class="btn btn-danger-ghost" id="disconnectSyncBtn">Disconnect</button>`
                        : ''
                    }
                    ${
                      state.syncState.lastSyncedAt
                        ? `<span class="field-sub" style="margin-left:auto;">Last synced: ${esc(formatTimeFromIso(state.syncState.lastSyncedAt))}</span>`
                        : ''
                    }
                  </div>
                  ${
                    state.syncConfig.error
                      ? `<div class="analysis-notice error">${ICONS.alert}<div>${esc(state.syncConfig.error)}</div></div>`
                      : state.syncState.lastSyncedAt
                      ? `<div class="analysis-notice success">${ICONS.check}<div><strong>Synced!</strong> Open this same Vercel link on your phone, go to <em>Groq AI &amp; Settings</em>, and enter this exact Sync Code.</div></div>`
                      : ''
                  }`
                : `<div class="analysis-notice info" style="margin-top:0;">
                    ${ICONS.info}
                    <div>
                      <strong>One-time Vercel setup (free, ~1 minute):</strong>
                      <ol style="margin:6px 0 0;padding-left:18px;font-size:13px;line-height:1.55;">
                        <li>Open your project in <strong>Vercel Dashboard → Storage</strong>.</li>
                        <li>Create / connect a free <strong>Upstash Redis</strong> database (Vercel auto-adds the env vars).</li>
                        <li>Click <strong>Redeploy</strong>, then come back here and pick a private Sync Code to use on both your laptop and phone.</li>
                      </ol>
                    </div>
                  </div>`
            }
          </section>

          <section class="card">
            <div class="settings-card-header">
              <div>
                <h3>Backup & Data</h3>
                <p>Export your prescriptions and completion checkmarks as a JSON file, or restore a previous backup.</p>
              </div>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <button type="button" class="btn btn-secondary" id="exportDataBtn">Export Backup (JSON)</button>
              <label class="btn btn-secondary" style="cursor:pointer;">
                Import Backup (JSON)
                <input type="file" id="importDataInput" accept="application/json" hidden>
              </label>
              <button type="button" class="btn btn-soft" id="loadSampleBtn">Load Sample Items</button>
              <button type="button" class="btn btn-danger-ghost" id="resetAllBtn">Reset All Data</button>
            </div>
          </section>
        </div>
      </div>
    `;
  }

  /* =========================================================
     Master Render + Event Binding
  ========================================================= */
  function render() {
    const container = document.getElementById('mainView');
    if (!container) return;

    if (state.route === 'tracker') {
      container.innerHTML = renderTrackerPage();
      bindTrackerEvents();
    } else if (state.route === 'add') {
      container.innerHTML = renderAddWizardPage();
      bindWizardEvents();
    } else if (state.route === 'medicines') {
      container.innerHTML = renderMedicinesPage();
      bindMedicinesEvents();
    } else if (state.route === 'settings') {
      container.innerHTML = renderSettingsPage();
      bindSettingsEvents();
    }

    if (state.highlightMedId && state.route === 'tracker') {
      setTimeout(() => {
        state.highlightMedId = null;
      }, 1700);
    }
  }

  /* =========================================================
     Event Handlers: Tracker
  ========================================================= */
  function bindTrackerEvents() {
    document.querySelectorAll('[data-date]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedDate = btn.getAttribute('data-date');
        state.aiCheckin = null;
        render();
      });
    });

    document.getElementById('prevDayBtn')?.addEventListener('click', () => {
      state.selectedDate = addDays(state.selectedDate, -1);
      state.aiCheckin = null;
      render();
    });

    document.getElementById('nextDayBtn')?.addEventListener('click', () => {
      state.selectedDate = addDays(state.selectedDate, 1);
      state.aiCheckin = null;
      render();
    });

    document.getElementById('jumpTodayBtn')?.addEventListener('click', () => {
      state.selectedDate = todayStr();
      state.aiCheckin = null;
      render();
    });

    document.getElementById('datePickerInput')?.addEventListener('change', (e) => {
      if (e.target.value) {
        state.selectedDate = e.target.value;
        state.aiCheckin = null;
        render();
      }
    });

    document.querySelectorAll('[data-tracker-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.trackerFilter = btn.getAttribute('data-tracker-filter');
        render();
      });
    });

    document.getElementById('resetTrackerFilterBtn')?.addEventListener('click', () => {
      state.trackerFilter = 'all';
      render();
    });

    document.getElementById('clearSamplesBtn')?.addEventListener('click', () => {
      const now = new Date().toISOString();
      state.medicines.filter((m) => m.isSample).forEach((m) => {
        state.syncState.deletedIds[m.id] = now;
      });
      saveSyncState();
      state.medicines = state.medicines.filter((m) => !m.isSample);
      saveMedicines();
      showToast('Sample entries removed.');
      render();
    });

    document.getElementById('aiCheckinBtn')?.addEventListener('click', runAiDailyCheckin);

    document.getElementById('markAllDoneBtn')?.addEventListener('click', () => {
      const sel = state.selectedDate;
      const summary = getDaySummary(sel);
      const now = new Date().toISOString();
      summary.dueMeds.forEach((med) => {
        (med.slots || []).forEach((slot) => {
          const prev = getSlotLog(sel, med.id, slot.id);
          if (!prev.completed) {
            setSlotLog(sel, med.id, slot.id, { completed: true, completedAt: now });
          }
        });
      });
      showToast(`All ${summary.totalTasks} tasks checked for ${formatShortDate(sel)}!`, 'success');
      render();
    });

    document.querySelectorAll('[data-toggle-med]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const medId = btn.getAttribute('data-toggle-med');
        const slotId = btn.getAttribute('data-toggle-slot');
        const sel = state.selectedDate;
        const prev = getSlotLog(sel, medId, slotId);
        const nextCompleted = !prev.completed;
        setSlotLog(sel, medId, slotId, {
          completed: nextCompleted,
          completedAt: nextCompleted ? new Date().toISOString() : null,
        });
        const med = state.medicines.find((m) => m.id === medId);
        showToast(
          nextCompleted ? `Checked off ${med?.name || 'task'}!` : `Marked ${med?.name || 'task'} as pending`,
          nextCompleted ? 'success' : 'default'
        );
        render();
      });
    });

    document.querySelectorAll('[data-remark-med]').forEach((input) => {
      input.addEventListener('change', () => {
        const medId = input.getAttribute('data-remark-med');
        const slotId = input.getAttribute('data-remark-slot');
        setSlotLog(state.selectedDate, medId, slotId, { note: input.value.trim() });
        showToast('Note saved.');
      });
    });

    document.querySelectorAll('[data-inspect-med]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const med = state.medicines.find((m) => m.id === btn.getAttribute('data-inspect-med'));
        if (!med) return;
        openModal(
          med.name,
          `<div style="display:flex;flex-direction:column;gap:14px;">
            <div class="med-badges" style="margin-top:0;">
              <span class="badge ${med.category === 'topical' ? 'badge-topical' : 'badge-oral'}">${esc(getFormMeta(med.formType).label)}</span>
              <span class="badge badge-schedule">${esc(getScheduleLabel(med))}</span>
              ${med.analyzedBy === 'groq' ? `<span class="badge badge-ai">✨ Groq AI</span>` : ''}
            </div>
            <div class="rx-note-box">
              <strong>Original doctor description</strong>
              <span>${esc(med.originalDescription || 'None entered')}</span>
            </div>
            <div class="rx-note-box">
              <strong>How to take / apply</strong>
              <span>${esc(med.howToUse || '—')}</span>
            </div>
            <div class="rx-note-box">
              <strong>Task notes</strong>
              <ul class="rx-task-list">
                ${(med.slots || []).map((s) => `<li><b>${esc(s.label)}:</b> ${esc(s.note)}</li>`).join('')}
              </ul>
            </div>
            ${
              med.watchOut
                ? `<div class="med-watch-note" style="margin-top:0;">${ICONS.alert}<span>${esc(med.watchOut)}</span></div>`
                : ''
            }
            <div style="display:flex;justify-content:flex-end;gap:8px;padding-top:4px;">
              <button type="button" class="btn btn-secondary btn-sm" id="modalEditMedBtn">${ICONS.edit}<span>Edit & Re-analyze</span></button>
              <button type="button" class="btn btn-primary btn-sm" id="modalDoneBtn">Close</button>
            </div>
          </div>`,
          (body) => {
            body.querySelector('#modalDoneBtn')?.addEventListener('click', closeModal);
            body.querySelector('#modalEditMedBtn')?.addEventListener('click', () => {
              closeModal();
              startEditMedicine(med.id);
            });
          }
        );
      });
    });
  }

  /* =========================================================
     Event Handlers: Add / Edit Wizard
  ========================================================= */
  function startEditMedicine(medId) {
    const med = state.medicines.find((m) => m.id === medId);
    if (!med) return;
    let freqPreset = med.scheduleType;
    if (med.scheduleType === 'daily' && med.dosesPerDueDay === 2) freqPreset = 'twice_daily';
    if (med.scheduleType === 'daily' && med.dosesPerDueDay === 3) freqPreset = 'three_daily';

    state.wizard = {
      step: 1,
      editingId: med.id,
      name: med.name,
      strength: med.strength || '',
      formType: med.formType,
      freqPreset,
      intervalDays: med.intervalDays || 2,
      daysOfWeek: Array.isArray(med.daysOfWeek) ? [...med.daysOfWeek] : [],
      dosesPerDueDay: med.dosesPerDueDay || 1,
      startDate: med.startDate,
      durationDays: med.durationDays || '',
      description: med.originalDescription || '',
      analyzing: false,
      analysisError: '',
      analysisSource: med.analyzedBy || 'local',
      analysisResult: {
        scheduleType: med.scheduleType,
        intervalDays: med.intervalDays || 1,
        daysOfWeek: Array.isArray(med.daysOfWeek) ? [...med.daysOfWeek] : [],
        dosesPerDueDay: (med.slots || []).length || 1,
        slots: (med.slots || []).map((s) => ({ ...s })),
        howToUse: med.howToUse || '',
        watchOut: med.watchOut || '',
        aiSummary: med.aiSummary || '',
        source: med.analyzedBy || 'local',
      },
    };
    navigate('add');
  }

  function bindWizardStepInputs() {
    const w = state.wizard;
    if (w.step === 1) {
      const nameEl = document.getElementById('wizName');
      const strEl = document.getElementById('wizStrength');
      if (nameEl) w.name = nameEl.value.trim();
      if (strEl) w.strength = strEl.value.trim();
    } else if (w.step === 2) {
      const intEl = document.getElementById('wizInterval');
      const doseEl = document.getElementById('wizDoses');
      const startEl = document.getElementById('wizStartDate');
      const durEl = document.getElementById('wizDuration');
      if (intEl) w.intervalDays = Math.max(2, Number(intEl.value) || 2);
      if (doseEl) w.dosesPerDueDay = Math.max(1, Number(doseEl.value) || 1);
      if (startEl && startEl.value) w.startDate = startEl.value;
      if (durEl) w.durationDays = durEl.value.trim();
    } else if (w.step === 3) {
      const descEl = document.getElementById('wizDesc');
      if (descEl) w.description = descEl.value.trim();
    } else if (w.step === 4 && w.analysisResult) {
      const res = w.analysisResult;
      const stEl = document.getElementById('revScheduleType');
      const sdEl = document.getElementById('revStartDate');
      const riEl = document.getElementById('revInterval');
      const htEl = document.getElementById('revHowTo');
      const woEl = document.getElementById('revWatchOut');
      if (stEl) res.scheduleType = stEl.value;
      if (sdEl && sdEl.value) w.startDate = sdEl.value;
      if (riEl) res.intervalDays = Math.max(2, Number(riEl.value) || 2);
      if (htEl) res.howToUse = htEl.value.trim();
      if (woEl) res.watchOut = woEl.value.trim();
      document.querySelectorAll('[data-slot-label]').forEach((el) => {
        const idx = Number(el.getAttribute('data-slot-label'));
        if (res.slots[idx]) res.slots[idx].label = el.value.trim() || `Dose ${idx + 1}`;
      });
      document.querySelectorAll('[data-slot-note]').forEach((el) => {
        const idx = Number(el.getAttribute('data-slot-note'));
        if (res.slots[idx]) res.slots[idx].note = el.value.trim();
      });
    }
  }

  function bindWizardEvents() {
    const w = state.wizard;

    document.getElementById('cancelEditBtn')?.addEventListener('click', () => {
      state.wizard = createEmptyWizard();
      navigate('medicines');
    });

    // Step 1
    document.querySelectorAll('[data-form-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        bindWizardStepInputs();
        w.formType = btn.getAttribute('data-form-type');
        render();
      });
    });

    // Step 2
    document.querySelectorAll('[data-freq-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        bindWizardStepInputs();
        const presetId = btn.getAttribute('data-freq-preset');
        w.freqPreset = presetId;
        const preset = FREQUENCY_PRESETS.find((p) => p.id === presetId);
        if (preset) {
          w.dosesPerDueDay = preset.doses;
          if (preset.interval >= 2) w.intervalDays = preset.interval;
        }
        render();
      });
    });

    document.querySelectorAll('[data-weekday]').forEach((btn) => {
      btn.addEventListener('click', () => {
        bindWizardStepInputs();
        const d = Number(btn.getAttribute('data-weekday'));
        if (w.daysOfWeek.includes(d)) w.daysOfWeek = w.daysOfWeek.filter((x) => x !== d);
        else w.daysOfWeek.push(d);
        render();
      });
    });

    // Step 3
    document.querySelectorAll('[data-prompt-chip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const descEl = document.getElementById('wizDesc');
        if (descEl) {
          descEl.value = btn.getAttribute('data-prompt-chip');
          w.description = descEl.value;
          descEl.focus();
        }
      });
    });

    // Step 4
    document.getElementById('revScheduleType')?.addEventListener('change', () => {
      bindWizardStepInputs();
      if (w.analysisResult.scheduleType === 'alternate_days') w.analysisResult.intervalDays = 2;
      if (w.analysisResult.scheduleType === 'every_n_days' && (w.analysisResult.intervalDays || 0) < 2) {
        w.analysisResult.intervalDays = 3;
      }
      if (w.analysisResult.scheduleType === 'specific_days' && !w.analysisResult.daysOfWeek?.length) {
        w.analysisResult.daysOfWeek = [1, 3, 5];
      }
      render();
    });

    document.getElementById('revStartDate')?.addEventListener('change', () => {
      bindWizardStepInputs();
      render();
    });

    document.getElementById('revInterval')?.addEventListener('change', () => {
      bindWizardStepInputs();
      render();
    });

    document.querySelectorAll('[data-rev-weekday]').forEach((btn) => {
      btn.addEventListener('click', () => {
        bindWizardStepInputs();
        const d = Number(btn.getAttribute('data-rev-weekday'));
        const list = w.analysisResult.daysOfWeek || [];
        if (list.includes(d)) w.analysisResult.daysOfWeek = list.filter((x) => x !== d);
        else w.analysisResult.daysOfWeek = [...list, d];
        render();
      });
    });

    document.getElementById('addSlotBtn')?.addEventListener('click', () => {
      bindWizardStepInputs();
      const idx = w.analysisResult.slots.length + 1;
      w.analysisResult.slots.push({
        id: `slot_${Date.now().toString(36)}`,
        label: `Dose ${idx}`,
        note: `Take or apply ${w.name} as prescribed.`,
      });
      render();
    });

    document.querySelectorAll('[data-remove-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        bindWizardStepInputs();
        const idx = Number(btn.getAttribute('data-remove-slot'));
        w.analysisResult.slots.splice(idx, 1);
        render();
      });
    });

    // Footer buttons
    document.getElementById('wizBackBtn')?.addEventListener('click', () => {
      bindWizardStepInputs();
      w.analysisError = '';
      w.step = Math.max(1, w.step - 1);
      render();
    });

    document.getElementById('wizNextBtn')?.addEventListener('click', () => {
      bindWizardStepInputs();
      if (w.step === 1 && !w.name) {
        showToast('Please enter the medicine or cream name.', 'error');
        document.getElementById('wizName')?.focus();
        return;
      }
      if (w.step === 2 && w.freqPreset === 'specific_days' && !w.daysOfWeek.length) {
        showToast('Pick at least one weekday.', 'error');
        return;
      }
      w.step++;
      render();
    });

    document.getElementById('wizLocalBtn')?.addEventListener('click', () => {
      bindWizardStepInputs();
      if (!w.description) {
        showToast('Please enter your doctor’s instructions or pick an example.', 'error');
        document.getElementById('wizDesc')?.focus();
        return;
      }
      w.analysisError = '';
      w.analysisResult = localAnalyzePrescription(w);
      w.step = 4;
      render();
      showToast('Task notes preview generated.');
    });

    document.getElementById('wizAnalyzeBtn')?.addEventListener('click', async () => {
      bindWizardStepInputs();
      if (!w.description) {
        showToast('Please describe how the doctor told you to use it.', 'error');
        document.getElementById('wizDesc')?.focus();
        return;
      }
      w.analyzing = true;
      w.analysisError = '';
      render();

      try {
        const result = await analyzeWithGroq(w);
        w.analysisResult = result;
        // Also align startDate if description mentions Dec 26? Keep user's explicit startDate!
        w.step = 4;
        showToast('Groq AI analyzed your prescription!', 'success');
      } catch (err) {
        w.analysisError = `${err.message} — You can also click "Local preview" to continue right away.`;
      } finally {
        w.analyzing = false;
        render();
      }
    });

    document.getElementById('wizSaveBtn')?.addEventListener('click', () => {
      bindWizardStepInputs();
      const res = w.analysisResult;
      if (!res || !res.slots.length) {
        showToast('Add at least one task note.', 'error');
        return;
      }

      const category = getFormMeta(w.formType).category;
      const medRecord = {
        id: w.editingId || uid('med'),
        isSample: false,
        name: w.name,
        strength: w.strength,
        formType: w.formType,
        category,
        scheduleType: res.scheduleType,
        intervalDays:
          res.scheduleType === 'alternate_days'
            ? 2
            : res.scheduleType === 'daily'
            ? 1
            : res.scheduleType === 'as_needed'
            ? 0
            : Math.max(2, Number(res.intervalDays) || 2),
        daysOfWeek: res.scheduleType === 'specific_days' ? res.daysOfWeek || [] : [],
        dosesPerDueDay: res.slots.length,
        startDate: w.startDate,
        durationDays: w.durationDays ? Number(w.durationDays) : null,
        originalDescription: w.description,
        howToUse: res.howToUse,
        watchOut: res.watchOut,
        aiSummary: res.aiSummary,
        analyzedBy: res.source || 'local',
        slots: res.slots.map((s, idx) => ({
          id: s.id || `slot_${idx + 1}`,
          label: s.label,
          note: s.note,
        })),
        paused: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      if (w.editingId) {
        const idx = state.medicines.findIndex((m) => m.id === w.editingId);
        if (idx !== -1) {
          medRecord.createdAt = state.medicines[idx].createdAt;
          medRecord.paused = state.medicines[idx].paused;
          state.medicines[idx] = medRecord;
        }
        showToast(`Updated ${medRecord.name}!`, 'success');
      } else {
        state.medicines.unshift(medRecord);
        showToast(`Added ${medRecord.name} to your Tracker page!`, 'success');
      }

      saveMedicines();
      state.highlightMedId = medRecord.id;
      // If newly added medicine starts on a different day and isn't due today, jump to its start date so user sees it right away!
      if (!isMedicineDueOnDate(medRecord, state.selectedDate) && medRecord.scheduleType !== 'as_needed') {
        state.selectedDate = medRecord.startDate;
      }
      state.wizard = createEmptyWizard();
      navigate('tracker');
    });
  }

  /* =========================================================
     Event Handlers: My Prescriptions
  ========================================================= */
  function bindMedicinesEvents() {
    document.querySelectorAll('[data-meds-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.medsFilter = btn.getAttribute('data-meds-filter');
        render();
      });
    });

    document.querySelectorAll('[data-toggle-pause]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const med = state.medicines.find((m) => m.id === btn.getAttribute('data-toggle-pause'));
        if (!med) return;
        med.paused = !med.paused;
        med.updatedAt = new Date().toISOString();
        saveMedicines();
        showToast(med.paused ? `Paused ${med.name}.` : `Resumed ${med.name}.`);
        render();
      });
    });

    document.querySelectorAll('[data-edit-med]').forEach((btn) => {
      btn.addEventListener('click', () => startEditMedicine(btn.getAttribute('data-edit-med')));
    });

    document.querySelectorAll('[data-delete-med]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const med = state.medicines.find((m) => m.id === btn.getAttribute('data-delete-med'));
        if (!med) return;
        if (!confirm(`Delete "${med.name}" and hide it from your tracker?`)) return;
        state.syncState.deletedIds[med.id] = new Date().toISOString();
        saveSyncState();
        state.medicines = state.medicines.filter((m) => m.id !== med.id);
        saveMedicines();
        showToast(`Deleted ${med.name}.`);
        render();
      });
    });
  }

  /* =========================================================
     Event Handlers: Settings
  ========================================================= */
  function bindSettingsEvents() {
    const keyInput = document.getElementById('groqKeyInput');
    const modelSel = document.getElementById('groqModelSelect');
    const testResult = document.getElementById('groqTestResult');

    document.getElementById('toggleKeyVisBtn')?.addEventListener('click', (e) => {
      if (!keyInput) return;
      const isPwd = keyInput.type === 'password';
      keyInput.type = isPwd ? 'text' : 'password';
      e.target.textContent = isPwd ? 'Hide' : 'Show';
    });

    document.getElementById('saveGroqBtn')?.addEventListener('click', () => {
      if (keyInput) state.settings.groqApiKey = keyInput.value.trim();
      if (modelSel) state.settings.groqModel = modelSel.value;
      saveSettings();
      showToast('Groq AI settings saved.', 'success');
      render();
    });

    document.getElementById('clearKeyBtn')?.addEventListener('click', () => {
      state.settings.groqApiKey = '';
      saveSettings();
      showToast('Saved Groq API key cleared.');
      render();
    });

    document.getElementById('testGroqBtn')?.addEventListener('click', async () => {
      if (keyInput) state.settings.groqApiKey = keyInput.value.trim();
      if (modelSel) state.settings.groqModel = modelSel.value;
      saveSettings();

      if (testResult) {
        testResult.innerHTML = `<div class="analysis-notice info">Testing connection to Groq (${esc(state.settings.groqModel)})…</div>`;
      }
      try {
        const reply = await callGroqChat(
          [{ role: 'user', content: 'Reply with exactly: Groq connected successfully.' }],
          { temperature: 0, maxTokens: 300 }
        );
        if (testResult) {
          testResult.innerHTML = `<div class="analysis-notice success">${ICONS.check}<div><strong>Success!</strong> ${esc(reply.trim())}</div></div>`;
        }
        showToast('Groq API connected!', 'success');
      } catch (err) {
        if (testResult) {
          testResult.innerHTML = `<div class="analysis-notice error">${ICONS.alert}<div>${esc(err.message)}</div></div>`;
        }
      }
    });

    document.getElementById('toggleSyncVisBtn')?.addEventListener('click', (e) => {
      const inp = document.getElementById('syncCodeInput');
      if (!inp) return;
      const isPwd = inp.type === 'password';
      inp.type = isPwd ? 'text' : 'password';
      e.target.textContent = isPwd ? 'Hide' : 'Show';
    });

    document.getElementById('connectSyncBtn')?.addEventListener('click', async () => {
      const inp = document.getElementById('syncCodeInput');
      const code = inp ? inp.value.trim() : '';
      if (code.length < 6) {
        showToast('Please enter a Sync Code of at least 6 characters.', 'error');
        inp?.focus();
        return;
      }
      state.syncState.code = code;
      saveSyncState();
      await syncNow({ silent: false });
    });

    document.getElementById('disconnectSyncBtn')?.addEventListener('click', () => {
      state.syncState.code = '';
      state.syncState.lastSyncedAt = null;
      state.syncConfig.error = '';
      saveSyncState();
      showToast('Cloud sync disconnected on this device.');
      render();
    });

    document.getElementById('exportDataBtn')?.addEventListener('click', () => {
      const bundle = {
        exportedAt: new Date().toISOString(),
        medicines: state.medicines,
        logs: state.logs,
      };
      const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `medcheck-backup-${todayStr()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Backup exported.');
    });

    document.getElementById('importDataInput')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!Array.isArray(parsed.medicines)) throw new Error('Invalid backup file format.');
          state.medicines = parsed.medicines;
          state.logs = parsed.logs || {};
          saveMedicines();
          saveLogs();
          showToast('Backup imported successfully!', 'success');
          navigate('tracker');
        } catch (err) {
          showToast(`Import failed: ${err.message}`, 'error');
        }
      };
      reader.readAsText(file);
    });

    document.getElementById('loadSampleBtn')?.addEventListener('click', () => {
      const samples = createSampleMedicines();
      samples.forEach((sm) => {
        delete state.syncState.deletedIds[sm.id];
        if (!state.medicines.some((m) => m.id === sm.id)) {
          state.medicines.push(sm);
        }
      });
      saveSyncState();
      saveMedicines();
      showToast('Sample prescriptions added.', 'success');
      navigate('tracker');
    });

    document.getElementById('resetAllBtn')?.addEventListener('click', () => {
      if (!confirm('Reset all medicines and completion checkmarks? Your Groq API key will be kept.')) return;
      const now = new Date().toISOString();
      state.medicines.forEach((m) => {
        state.syncState.deletedIds[m.id] = now;
      });
      saveSyncState();
      state.medicines = [];
      state.logs = {};
      saveMedicines();
      saveLogs();
      showToast('All tracker data cleared.');
      navigate('tracker');
    });
  }

  /* =========================================================
     Bootstrap
  ========================================================= */
  function init() {
    loadState();
    document.getElementById('modalCloseBtn')?.addEventListener('click', closeModal);
    document.getElementById('modalBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'modalBackdrop') closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });

    window.addEventListener('hashchange', syncRouteFromHash);
    if (!window.location.hash) {
      window.location.hash = '#/tracker';
    }
    syncRouteFromHash();
    checkProxyStatus();
    checkSyncConfig();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && state.syncConfig.configured && state.syncState.code.length >= 6) {
        syncNow({ silent: true });
      }
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
