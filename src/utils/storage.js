import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
    PROFILE: '@period_profile',      // { cycleLength, periodLength, lastPeriodStart }
    CYCLES: '@period_cycles',        // array of past cycle records
    LOGS: '@period_logs',            // { 'YYYY-MM-DD': { flow, mood, symptoms[], note } }
};

// ─── Profile (core cycle settings) ──────────────────────────────────────────────
export const saveProfile = async (profile) => {
    await AsyncStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
};

export const loadProfile = async () => {
    const val = await AsyncStorage.getItem(KEYS.PROFILE);
    return val ? JSON.parse(val) : null;
};

// ─── Cycle Records (history) ─────────────────────────────────────────────────────
export const saveCycleRecord = async (record) => {
    // record: { startDate, endDate, cycleLength, periodLength, actualDays }
    const existing = await loadCycles();
    const updated = [record, ...existing].slice(0, 24); // keep last 24 cycles (~2 years)
    await AsyncStorage.setItem(KEYS.CYCLES, JSON.stringify(updated));
};

export const loadCycles = async () => {
    const val = await AsyncStorage.getItem(KEYS.CYCLES);
    return val ? JSON.parse(val) : [];
};

// ─── Daily Logs ─────────────────────────────────────────────────────────────────
export const saveDailyLog = async (dateKey, log) => {
    // dateKey: 'YYYY-MM-DD'
    const existing = await loadAllLogs();
    existing[dateKey] = log;
    await AsyncStorage.setItem(KEYS.LOGS, JSON.stringify(existing));
};

export const loadAllLogs = async () => {
    const val = await AsyncStorage.getItem(KEYS.LOGS);
    return val ? JSON.parse(val) : {};
};

export const loadLogForDate = async (dateKey) => {
    const all = await loadAllLogs();
    return all[dateKey] || null;
};

// ─── Compute average cycle stats from history ────────────────────────────────────
export const computeAverages = (cycles) => {
    if (!cycles || cycles.length === 0) return null;
    const clengths = cycles.map(c => c.cycleLength).filter(Boolean);
    const plengths = cycles.map(c => c.actualDays || c.periodLength).filter(Boolean);
    return {
        avgCycleLength: Math.round(clengths.reduce((a, b) => a + b, 0) / clengths.length),
        avgPeriodLength: Math.round(plengths.reduce((a, b) => a + b, 0) / plengths.length),
    };
};

// ─── Nuclear reset ───────────────────────────────────────────────────────────────
export const clearAllData = async () => {
    await AsyncStorage.multiRemove(Object.values(KEYS));
};
