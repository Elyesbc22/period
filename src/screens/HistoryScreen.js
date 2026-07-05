import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { BarChart2, RotateCcw } from 'lucide-react-native';
import { PHASE_INFO, formatDate } from '../utils/cycleCalc';
import { computeAverages } from '../utils/storage';
import { theme } from '../styles/theme';

export default function HistoryScreen({ cycles, onReset }) {
    const averages = computeAverages(cycles);

    const renderItem = ({ item, index }) => {
        const end = item.endDate ? new Date(item.endDate) : null;
        return (
            <View style={styles.item}>
                <View style={[styles.itemAccent, { backgroundColor: theme.colors.primary }]} />
                <View style={styles.itemContent}>
                    <View style={styles.itemTop}>
                        <Text style={styles.itemTitle}>Cycle #{cycles.length - index}</Text>
                        <View style={styles.itemBadge}>
                            <Text style={styles.itemBadgeText}>{item.cycleLength}d cycle</Text>
                        </View>
                    </View>
                    <Text style={styles.itemDate}>
                        🗓️ Started: {formatDate(item.startDate)}
                    </Text>
                    {end && (
                        <Text style={styles.itemDate}>
                            🗓️ Ended: {formatDate(item.endDate)}
                        </Text>
                    )}
                    <Text style={styles.itemSub}>
                        Period: {item.actualDays ?? item.periodLength} days
                    </Text>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>

            {/* ── Averages ── */}
            {averages && (
                <View style={styles.statsCard}>
                    <View style={styles.statsRow}>
                        <View style={styles.statBox}>
                            <BarChart2 color={theme.colors.primary} size={18} style={{ marginBottom: 6 }} />
                            <Text style={styles.statNum}>{averages.avgCycleLength}</Text>
                            <Text style={styles.statLabel}>Avg Cycle (days)</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statBox}>
                            <Text style={[styles.statNum, { color: theme.colors.primary }]}>{averages.avgPeriodLength}</Text>
                            <Text style={styles.statLabel}>Avg Period (days)</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statBox}>
                            <Text style={[styles.statNum, { color: '#9B59B6' }]}>{cycles.length}</Text>
                            <Text style={styles.statLabel}>Cycles Logged</Text>
                        </View>
                    </View>
                    <Text style={styles.statsNote}>
                        {averages.avgCycleLength >= 21 && averages.avgCycleLength <= 35
                            ? '✅ Your cycle length is in the normal range (21–35 days).'
                            : '⚠️ Your average cycle is outside the typical 21–35 day range. Consider consulting a doctor.'}
                    </Text>
                </View>
            )}

            {cycles.length === 0 ? (
                <View style={styles.empty}>
                    <Text style={styles.emptyEmoji}>📭</Text>
                    <Text style={styles.emptyText}>No cycle history yet</Text>
                    <Text style={styles.emptySub}>Your completed cycles will appear here.</Text>
                </View>
            ) : (
                <FlatList
                    data={cycles}
                    keyExtractor={(_, i) => String(i)}
                    renderItem={renderItem}
                    contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
                    showsVerticalScrollIndicator={false}
                />
            )}

            {/* Reset button */}
            <TouchableOpacity style={styles.resetBtn} onPress={onReset}>
                <RotateCcw color={theme.colors.textDim} size={16} />
                <Text style={styles.resetText}>Reset All Data</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },

    statsCard: {
        marginHorizontal: 20,
        marginBottom: 16,
        backgroundColor: '#121212',
        borderRadius: 18,
        padding: 18,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.06)',
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        marginBottom: 12,
    },
    statBox: { alignItems: 'center', flex: 1 },
    statNum: {
        color: '#fff',
        fontSize: 28,
        fontFamily: 'Outfit_700Bold',
        marginBottom: 4,
    },
    statLabel: {
        color: theme.colors.textDim,
        fontSize: 10,
        fontFamily: 'Outfit_400Regular',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        textAlign: 'center',
    },
    statDivider: {
        width: 1, height: 40,
        backgroundColor: 'rgba(255,255,255,0.08)',
    },
    statsNote: {
        color: theme.colors.textDim,
        fontSize: 12,
        fontFamily: 'Outfit_400Regular',
        textAlign: 'center',
        lineHeight: 18,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.06)',
        paddingTop: 12,
    },

    item: {
        flexDirection: 'row',
        backgroundColor: '#121212',
        borderRadius: 14,
        marginBottom: 10,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.06)',
    },
    itemAccent: { width: 4 },
    itemContent: { flex: 1, padding: 14 },
    itemTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    itemTitle: {
        color: '#fff',
        fontSize: 14,
        fontFamily: 'Outfit_700Bold',
    },
    itemBadge: {
        backgroundColor: 'rgba(255,71,133,0.15)',
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 2,
    },
    itemBadgeText: {
        color: theme.colors.primary,
        fontSize: 11,
        fontFamily: 'Outfit_700Bold',
    },
    itemDate: {
        color: theme.colors.textDim,
        fontSize: 12,
        fontFamily: 'Outfit_400Regular',
        marginBottom: 2,
    },
    itemSub: {
        color: 'rgba(160,160,160,0.6)',
        fontSize: 11,
        fontFamily: 'Outfit_400Regular',
        marginTop: 4,
    },

    empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60 },
    emptyEmoji: { fontSize: 52, marginBottom: 12 },
    emptyText: { color: '#fff', fontSize: 18, fontFamily: 'Outfit_700Bold', marginBottom: 6 },
    emptySub: { color: theme.colors.textDim, fontSize: 13, fontFamily: 'Outfit_400Regular' },

    resetBtn: {
        position: 'absolute',
        bottom: 20,
        alignSelf: 'center',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 20,
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.08)',
    },
    resetText: {
        color: theme.colors.textDim,
        fontSize: 12,
        fontFamily: 'Outfit_400Regular',
    },
});
