import React, { useState, useMemo } from 'react';
import {
    View, Text, StyleSheet, TouchableOpacity, ScrollView,
} from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import {
    buildMonthCalendar, PHASE_INFO, getPhaseForDate, calcCycleDates, isSameDay, addDays,
} from '../utils/cycleCalc';
import { theme } from '../styles/theme';

const DAYS_OF_WEEK = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function CalendarScreen({ profile, cycles }) {
    const today = new Date();
    const [viewYear, setViewYear] = useState(today.getFullYear());
    const [viewMonth, setViewMonth] = useState(today.getMonth());
    const [selectedDay, setSelectedDay] = useState(null);

    // Build all cycle references (current + past + predicted future)
    const allCycles = useMemo(() => {
        const refs = [];
        // Past cycles (completed)
        cycles.forEach(c => {
            if (c.startDate) {
                refs.push({ lastPeriodStart: c.startDate, cycleLength: c.cycleLength, periodLength: c.periodLength });
            }
        });

        // Current cycle + predicted future cycles
        if (profile) {
            // Current cycle
            refs.push({ lastPeriodStart: profile.lastPeriodStart, cycleLength: profile.cycleLength, periodLength: profile.periodLength });
            
            // Predict 24 future cycles (~2 years ahead) so the calendar is fully functional
            let currentStart = new Date(profile.lastPeriodStart);
            for (let i = 1; i <= 24; i++) {
                currentStart = addDays(currentStart, profile.cycleLength);
                refs.push({
                    lastPeriodStart: currentStart.toISOString(),
                    cycleLength: profile.cycleLength,
                    periodLength: profile.periodLength,
                    isPrediction: true
                });
            }
        }
        return refs;
    }, [profile, cycles]);

    const { days, firstDayOfWeek } = useMemo(
        () => buildMonthCalendar(viewYear, viewMonth, allCycles),
        [viewYear, viewMonth, allCycles]
    );

    const goBack = () => {
        if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
        else setViewMonth(m => m - 1);
    };
    const goForward = () => {
        if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
        else setViewMonth(m => m + 1);
    };

    const selectedDayData = selectedDay
        ? days.find(d => d.day === selectedDay)
        : null;

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

            {/* ── Month nav ── */}
            <View style={styles.nav}>
                <TouchableOpacity style={styles.navBtn} onPress={goBack}>
                    <ChevronLeft color={theme.colors.textDim} size={22} />
                </TouchableOpacity>
                <Text style={styles.monthTitle}>{MONTH_NAMES[viewMonth]} {viewYear}</Text>
                <TouchableOpacity style={styles.navBtn} onPress={goForward}>
                    <ChevronRight color={theme.colors.textDim} size={22} />
                </TouchableOpacity>
            </View>

            {/* ── Legend ── */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.legend}>
                {Object.entries(PHASE_INFO).map(([key, info]) => (
                    <View key={key} style={styles.legendItem}>
                        <View style={[styles.legendDot, { backgroundColor: info.color }]} />
                        <Text style={styles.legendText}>{info.emoji} {info.label.split(' ')[0]}</Text>
                    </View>
                ))}
            </ScrollView>

            {/* ── Day of week headers ── */}
            <View style={styles.weekRow}>
                {DAYS_OF_WEEK.map(d => (
                    <Text key={d} style={styles.weekDay}>{d}</Text>
                ))}
            </View>

            {/* ── Calendar grid ── */}
            <View style={styles.grid}>
                {/* Empty cells before first day */}
                {[...Array(firstDayOfWeek)].map((_, i) => (
                    <View key={`empty-${i}`} style={styles.cell} />
                ))}

                {days.map(({ day, date, phase }) => {
                    const isToday = isSameDay(date, today);
                    const isSelected = selectedDay === day;
                    const info = phase ? PHASE_INFO[phase] : null;

                    return (
                        <TouchableOpacity
                            key={day}
                            style={[
                                styles.cell,
                                info && { backgroundColor: info.color + '22' },
                                isToday && styles.cellToday,
                                isSelected && [styles.cellSelected, info && { borderColor: info.color }],
                            ]}
                            onPress={() => setSelectedDay(isSelected ? null : day)}
                        >
                            {isToday && <View style={[styles.todayDot, { backgroundColor: info?.color || theme.colors.primary }]} />}
                            <Text style={[
                                styles.cellText,
                                isToday && styles.cellTextToday,
                                info && { color: info.color },
                            ]}>
                                {day}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            {/* ── Selected day detail ── */}
            {selectedDayData && (
                <View style={styles.detail}>
                    {selectedDayData.phase ? (
                        <>
                            <Text style={styles.detailTitle}>
                                {PHASE_INFO[selectedDayData.phase].emoji} {PHASE_INFO[selectedDayData.phase].label}
                            </Text>
                            <Text style={styles.detailDesc}>
                                {PHASE_INFO[selectedDayData.phase].description}
                            </Text>
                        </>
                    ) : (
                        <Text style={styles.detailTitle}>No cycle data for this day</Text>
                    )}
                </View>
            )}

            <View style={{ height: 32 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    content: { paddingHorizontal: 20 },

    nav: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 14,
    },
    navBtn: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.06)',
        alignItems: 'center', justifyContent: 'center',
    },
    monthTitle: {
        color: '#fff',
        fontSize: 18,
        fontFamily: 'Outfit_700Bold',
    },

    legend: { marginBottom: 14 },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 12,
    },
    legendDot: {
        width: 8, height: 8, borderRadius: 4, marginRight: 5,
    },
    legendText: {
        color: theme.colors.textDim,
        fontSize: 11,
        fontFamily: 'Outfit_400Regular',
    },

    weekRow: {
        flexDirection: 'row',
        marginBottom: 6,
    },
    weekDay: {
        flex: 1,
        textAlign: 'center',
        color: theme.colors.textDim,
        fontSize: 11,
        fontFamily: 'Outfit_700Bold',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },

    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 4,
        marginBottom: 20,
    },
    cell: {
        width: '13%',
        aspectRatio: 1,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    cellToday: {
        borderWidth: 1.5,
        borderColor: theme.colors.primary,
    },
    cellSelected: {
        borderWidth: 1.5,
        borderColor: theme.colors.primary,
        backgroundColor: 'rgba(255,255,255,0.06)',
    },
    cellText: {
        color: theme.colors.textDim,
        fontSize: 13,
        fontFamily: 'Outfit_700Bold',
    },
    cellTextToday: {
        color: '#fff',
    },
    todayDot: {
        position: 'absolute',
        top: 4,
        right: 4,
        width: 5, height: 5, borderRadius: 2.5,
    },

    detail: {
        backgroundColor: '#121212',
        borderRadius: 16,
        padding: 18,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.06)',
        marginBottom: 16,
    },
    detailTitle: {
        color: '#fff',
        fontSize: 16,
        fontFamily: 'Outfit_700Bold',
        marginBottom: 8,
    },
    detailDesc: {
        color: theme.colors.textDim,
        fontSize: 13,
        fontFamily: 'Outfit_400Regular',
        lineHeight: 20,
    },
});
