import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { PHASE_INFO, PHASE, formatShortDate, daysUntilNextPeriod, currentCycleDay } from '../utils/cycleCalc';
import { theme } from '../styles/theme';

// Category badge colors
const CATEGORY_COLORS = {
    'Nutrition': { bg: 'rgba(0,210,160,0.12)', fg: '#00D2A0' },
    'Exercise': { bg: 'rgba(255,159,67,0.12)', fg: '#FF9F43' },
    'Self-Care': { bg: 'rgba(176,133,255,0.12)', fg: '#B085FF' },
    'Avoid': { bg: 'rgba(255,71,133,0.12)', fg: '#FF4785' },
    'Science': { bg: 'rgba(91,139,223,0.12)', fg: '#5B8BDF' },
};

export default function HomeScreen({ profile, cycleDates, currentPhase, onLogDayPress, onStartPeriod }) {
    if (!cycleDates || !currentPhase) return null;

    const phaseInfo = PHASE_INFO[currentPhase];
    const daysToNext = daysUntilNextPeriod(cycleDates);
    const cycleDay = currentCycleDay(cycleDates.menstrualStart);
    const [showAllTips, setShowAllTips] = useState(false);

    const displayedTips = showAllTips ? phaseInfo.tips : phaseInfo.tips.slice(0, 3);

    const timelinePhases = [
        { key: PHASE.MENSTRUAL, label: 'Period', start: cycleDates.menstrualStart, end: cycleDates.menstrualEnd },
        { key: PHASE.FOLLICULAR, label: 'Follicular', start: cycleDates.follicularStart, end: cycleDates.fertileStart },
        { key: PHASE.FERTILE, label: 'Fertile', start: cycleDates.fertileStart, end: cycleDates.ovulationDay },
        { key: PHASE.OVULATION, label: 'Ovulation', start: cycleDates.ovulationDay, end: cycleDates.ovulationDay },
        { key: PHASE.LUTEAL, label: 'Luteal', start: cycleDates.lutealStart, end: cycleDates.pmsStart },
        { key: PHASE.PMS, label: 'PMS', start: cycleDates.pmsStart, end: cycleDates.nextPeriodStart },
    ];

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

            {/* ── Phase hero card ── */}
            <LinearGradient colors={[phaseInfo.color + '30', phaseInfo.color + '08']} style={styles.heroCard}>
                <View style={styles.heroTop}>
                    <View style={{ flex: 1, marginRight: 12 }}>
                        <Text style={styles.heroEmoji}>{phaseInfo.emoji}</Text>
                        <Text style={styles.heroPhase}>{phaseInfo.label}</Text>
                        <Text style={styles.heroDesc}>{phaseInfo.description}</Text>
                    </View>
                    <View style={[styles.cycleDayBadge, { borderColor: phaseInfo.color + '60' }]}>
                        <Text style={[styles.cycleDayNum, { color: phaseInfo.color }]}>{cycleDay}</Text>
                        <Text style={styles.cycleDayLabel}>Day</Text>
                    </View>
                </View>
                <TouchableOpacity style={[styles.logBtn, { backgroundColor: phaseInfo.color }]} onPress={onLogDayPress}>
                    <Text style={styles.logBtnText}>📝  Log Today</Text>
                </TouchableOpacity>
            </LinearGradient>

            {/* ── Stats row ── */}
            <View style={styles.statsRow}>
                <StatBox label="Next Period" value={daysToNext > 0 ? `${daysToNext}d` : 'Today!'} sub={formatShortDate(cycleDates.nextPeriodStart)} color={PHASE_INFO[PHASE.MENSTRUAL].color} />
                <StatBox label="Ovulation" value={formatShortDate(cycleDates.ovulationDay)} sub="Peak fertility" color={PHASE_INFO[PHASE.OVULATION].color} />
                <StatBox label="Cycle" value={`${profile.cycleLength}d`} sub={`Period: ${profile.periodLength}d`} color={PHASE_INFO[PHASE.FOLLICULAR].color} />
            </View>

            {/* ── Fertile window alert ── */}
            {(currentPhase === PHASE.FERTILE || currentPhase === PHASE.OVULATION) && (
                <View style={styles.fertileAlert}>
                    <Text style={styles.fertileAlertText}>
                        💚 You are in your <Text style={{ fontFamily: 'Outfit_700Bold' }}>fertile window</Text>.
                        {currentPhase === PHASE.OVULATION
                            ? ' Today is your peak ovulation day.'
                            : ` Ovulation in ~${Math.round((cycleDates.ovulationDay - new Date()) / 86400000)} days.`}
                    </Text>
                </View>
            )}

            {/* ── Tips section ── */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Phase Tips</Text>
                <Text style={styles.tipsCount}>{phaseInfo.tips.length} tips</Text>
            </View>

            <View style={styles.tipsGrid}>
                {displayedTips.map((tip, i) => {
                    const cat = CATEGORY_COLORS[tip.category] || CATEGORY_COLORS['Science'];
                    return (
                        <View key={i} style={styles.tipCard}>
                            <View style={[styles.tipCategoryBadge, { backgroundColor: cat.bg }]}>
                                <Text style={[styles.tipCategoryText, { color: cat.fg }]}>{tip.category}</Text>
                            </View>
                            <Text style={styles.tipEmoji}>{tip.emoji}</Text>
                            <Text style={styles.tipText}>{tip.text}</Text>
                        </View>
                    );
                })}
            </View>

            {phaseInfo.tips.length > 3 && (
                <TouchableOpacity
                    style={[styles.showMoreBtn, { borderColor: phaseInfo.color + '50' }]}
                    onPress={() => setShowAllTips(v => !v)}
                >
                    <Text style={[styles.showMoreText, { color: phaseInfo.color }]}>
                        {showAllTips ? `Show fewer tips ↑` : `Show all ${phaseInfo.tips.length} tips ↓`}
                    </Text>
                </TouchableOpacity>
            )}

            {/* ── Cycle timeline ── */}
            <Text style={[styles.sectionTitle, { marginTop: 24 }]}>This Cycle</Text>
            <View style={styles.timeline}>
                {timelinePhases.map((p) => {
                    const isActive = p.key === currentPhase;
                    const info = PHASE_INFO[p.key];
                    return (
                        <View key={p.key} style={[styles.timelineItem, isActive && styles.timelineItemActive]}>
                            <View style={[styles.timelineDot, { backgroundColor: info.color }, isActive && styles.timelineDotActive]} />
                            <View style={styles.timelineBody}>
                                <Text style={[styles.timelineLabel, isActive && { color: info.color }]}>
                                    {info.emoji} {p.label}
                                </Text>
                                <Text style={styles.timelineDates}>
                                    {formatShortDate(p.start)}
                                    {!isSameDay(p.start, p.end) ? ` – ${formatShortDate(p.end)}` : ''}
                                </Text>
                            </View>
                            {isActive && (
                                <View style={[styles.activeTag, { backgroundColor: info.color + '30' }]}>
                                    <Text style={[styles.activeTagText, { color: info.color }]}>Now</Text>
                                </View>
                            )}
                        </View>
                    );
                })}
            </View>

            {/* ── Start new period button ── */}
            <TouchableOpacity style={styles.newPeriodBtn} onPress={onStartPeriod}>
                <Text style={styles.newPeriodBtnText}>🩸  Period started today</Text>
            </TouchableOpacity>

            <View style={{ height: 32 }} />
        </ScrollView>
    );
}

function StatBox({ label, value, sub, color }) {
    return (
        <View style={[styles.statBox, { borderTopColor: color, borderTopWidth: 2 }]}>
            <Text style={styles.statLabel}>{label}</Text>
            <Text style={[styles.statValue, { color }]}>{value}</Text>
            <Text style={styles.statSub}>{sub}</Text>
        </View>
    );
}

function isSameDay(a, b) {
    const da = new Date(a), db = new Date(b);
    return da.getFullYear() === db.getFullYear() && da.getMonth() === db.getMonth() && da.getDate() === db.getDate();
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    content: { paddingHorizontal: 20, paddingBottom: 20 },

    // Hero card
    heroCard: {
        borderRadius: 24,
        padding: 20,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.06)',
    },
    heroTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    heroEmoji: { fontSize: 32, marginBottom: 6 },
    heroPhase: {
        color: '#fff',
        fontSize: 20,
        fontFamily: 'Outfit_700Bold',
        marginBottom: 6,
    },
    heroDesc: {
        color: theme.colors.textDim,
        fontSize: 13,
        fontFamily: 'Outfit_400Regular',
        lineHeight: 19,
    },
    cycleDayBadge: {
        width: 58, height: 58, borderRadius: 29,
        borderWidth: 1.5,
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: 'rgba(255,255,255,0.04)',
    },
    cycleDayNum: { fontSize: 22, fontFamily: 'Outfit_700Bold' },
    cycleDayLabel: { color: theme.colors.textDim, fontSize: 10, fontFamily: 'Outfit_400Regular' },
    logBtn: { borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
    logBtnText: { color: '#fff', fontFamily: 'Outfit_700Bold', fontSize: 14 },

    // Stats
    statsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
    statBox: {
        flex: 1,
        backgroundColor: '#121212',
        borderRadius: 14,
        padding: 12,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.06)',
    },
    statLabel: {
        color: theme.colors.textDim, fontSize: 10,
        fontFamily: 'Outfit_400Regular',
        textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 4,
    },
    statValue: { fontSize: 16, fontFamily: 'Outfit_700Bold', marginBottom: 2 },
    statSub: { color: theme.colors.textDim, fontSize: 10, fontFamily: 'Outfit_400Regular' },

    // Fertile alert
    fertileAlert: {
        backgroundColor: 'rgba(0,210,160,0.12)',
        borderRadius: 12, padding: 14, marginBottom: 16,
        borderWidth: 1, borderColor: 'rgba(0,210,160,0.3)',
    },
    fertileAlertText: {
        color: '#00D2A0', fontSize: 13,
        fontFamily: 'Outfit_400Regular', lineHeight: 20,
    },

    // Tips section
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    sectionTitle: {
        color: '#fff', fontSize: 16,
        fontFamily: 'Outfit_700Bold',
        marginBottom: 12,
    },
    tipsCount: {
        color: theme.colors.textDim, fontSize: 12,
        fontFamily: 'Outfit_400Regular',
        marginBottom: 12,
    },
    tipsGrid: { gap: 10, marginBottom: 0 },
    tipCard: {
        backgroundColor: '#121212',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.06)',
    },
    tipCategoryBadge: {
        alignSelf: 'flex-start',
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 3,
        marginBottom: 10,
    },
    tipCategoryText: {
        fontSize: 10,
        fontFamily: 'Outfit_700Bold',
        textTransform: 'uppercase',
        letterSpacing: 0.8,
    },
    tipEmoji: { fontSize: 22, marginBottom: 6 },
    tipText: {
        color: '#D0D0D0',
        fontSize: 13,
        fontFamily: 'Outfit_400Regular',
        lineHeight: 20,
    },
    showMoreBtn: {
        marginTop: 10,
        marginBottom: 4,
        borderWidth: 1,
        borderRadius: 12,
        paddingVertical: 10,
        alignItems: 'center',
    },
    showMoreText: {
        fontSize: 13,
        fontFamily: 'Outfit_700Bold',
    },

    // Timeline
    timeline: {
        backgroundColor: '#121212',
        borderRadius: 16, padding: 16, marginBottom: 16,
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
        gap: 4,
    },
    timelineItem: {
        flexDirection: 'row', alignItems: 'center',
        paddingVertical: 10,
        borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.04)',
        gap: 12,
    },
    timelineItemActive: { backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 10 },
    timelineDot: { width: 8, height: 8, borderRadius: 4, marginHorizontal: 4 },
    timelineDotActive: { width: 10, height: 10, borderRadius: 5 },
    timelineBody: { flex: 1 },
    timelineLabel: { color: theme.colors.textDim, fontSize: 13, fontFamily: 'Outfit_700Bold' },
    timelineDates: {
        color: 'rgba(160,160,160,0.7)', fontSize: 11,
        fontFamily: 'Outfit_400Regular', marginTop: 1,
    },
    activeTag: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
    activeTagText: { fontSize: 11, fontFamily: 'Outfit_700Bold' },

    // New period button
    newPeriodBtn: {
        backgroundColor: 'rgba(255,71,133,0.12)',
        borderRadius: 14, paddingVertical: 14, alignItems: 'center',
        borderWidth: 1, borderColor: 'rgba(255,71,133,0.35)',
    },
    newPeriodBtnText: {
        color: theme.colors.primary,
        fontFamily: 'Outfit_700Bold', fontSize: 14,
    },
});
