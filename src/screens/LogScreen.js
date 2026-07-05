import React, { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput,
} from 'react-native';
import { saveDailyLog, loadLogForDate } from '../utils/storage';
import { theme } from '../styles/theme';
import { PHASE_INFO } from '../utils/cycleCalc';

const FLOW_OPTIONS = [
    { key: 'none', label: 'None', emoji: '—' },
    { key: 'spotting', label: 'Spotting', emoji: '💧' },
    { key: 'light', label: 'Light', emoji: '🩸' },
    { key: 'medium', label: 'Medium', emoji: '🩸🩸' },
    { key: 'heavy', label: 'Heavy', emoji: '♨️' },
];

const BLOOD_COLOR_OPTIONS = [
    { 
        key: 'bright_red', 
        label: 'Bright Red', 
        color: '#FF0000',
        insight: 'Normal. Efficient shedding of the uterine lining.'
    },
    { 
        key: 'dark_red', 
        label: 'Dark Red/Brown', 
        color: '#8B0000',
        insight: 'Normal. Older blood that took longer to leave the uterus.'
    },
    { 
        key: 'pink', 
        label: 'Pink', 
        color: '#FFB6C1',
        insight: 'May indicate low estrogen or spotting before a period.'
    },
    { 
        key: 'orange', 
        label: 'Orange', 
        color: '#FFA500',
        insight: 'Caution: Can indicate an infection (e.g., BV). Monitor symptoms.'
    },
    { 
        key: 'gray', 
        label: 'Gray', 
        color: '#808080',
        insight: 'Warning: Often a sign of infection or potential miscarriage.'
    },
    { 
        key: 'yellow', 
        label: 'Yellow/Green', 
        color: '#ADFF2F',
        insight: 'Warning: Strong sign of infection. Consult a doctor.'
    },
];

const MOOD_OPTIONS = [
    { key: 'great', label: 'Great', emoji: '😄' },
    { key: 'good', label: 'Good', emoji: '🙂' },
    { key: 'neutral', label: 'Neutral', emoji: '😐' },
    { key: 'sad', label: 'Sad', emoji: '😢' },
    { key: 'anxious', label: 'Anxious', emoji: '😰' },
    { key: 'irritable', label: 'Irritable', emoji: '😤' },
];

const SYMPTOM_OPTIONS = [
    { key: 'cramps', label: 'Cramps', emoji: '🤕' },
    { key: 'bloating', label: 'Bloating', emoji: '🎈' },
    { key: 'headache', label: 'Headache', emoji: '🤯' },
    { key: 'fatigue', label: 'Fatigue', emoji: '😴' },
    { key: 'tender', label: 'Tender Breasts', emoji: '💢' },
    { key: 'acne', label: 'Acne', emoji: '🔴' },
    { key: 'backpain', label: 'Back Pain', emoji: '🦴' },
    { key: 'nausea', label: 'Nausea', emoji: '🤢' },
    { key: 'insomnia', label: 'Insomnia', emoji: '🌙' },
    { key: 'discharge', label: 'Discharge', emoji: '💦' },
];

function dateKey(date = new Date()) {
    return date.toISOString().slice(0, 10);
}

export default function LogScreen({ currentPhase }) {
    const today = new Date();
    const phaseColor = (currentPhase && PHASE_INFO[currentPhase]?.color) || theme.colors.primary;
    const [flow, setFlow] = useState('none');
    const [bloodColor, setBloodColor] = useState(null);
    const [mood, setMood] = useState(null);
    const [symptoms, setSymptoms] = useState([]);
    const [note, setNote] = useState('');
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        loadLogForDate(dateKey()).then(log => {
            if (log) {
                setFlow(log.flow || 'none');
                setBloodColor(log.bloodColor || null);
                setMood(log.mood || null);
                setSymptoms(log.symptoms || []);
                setNote(log.note || '');
            }
        });
    }, []);

    const toggleSymptom = (key) => {
        setSymptoms(prev =>
            prev.includes(key) ? prev.filter(s => s !== key) : [...prev, key]
        );
        setSaved(false);
    };

    const handleSave = async () => {
        await saveDailyLog(dateKey(), { flow, bloodColor, mood, symptoms, note, savedAt: new Date().toISOString() });
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <Text style={styles.dateLabel}>Today — {today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</Text>

            {/* ── Flow ── */}
            <Section title="🩸 Flow Intensity">
                <View style={styles.optionRow}>
                    {FLOW_OPTIONS.map(f => (
                        <TouchableOpacity
                            key={f.key}
                            style={[
                                styles.chip, 
                                flow === f.key && { ...styles.chipActive, backgroundColor: phaseColor + '20', borderColor: phaseColor }
                            ]}
                            onPress={() => { setFlow(f.key); setSaved(false); }}
                        >
                            <Text style={styles.chipEmoji}>{f.emoji}</Text>
                            <Text style={[styles.chipLabel, flow === f.key && styles.chipLabelActive]}>{f.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </Section>
            
            {/* ── Blood Color ── */}
            <Section title="🎨 Blood Color">
                {flow === 'none' ? (
                    <Text style={styles.emptyText}>Select a flow intensity above to log blood color.</Text>
                ) : (
                    <>
                        <View style={styles.optionRow}>
                            {BLOOD_COLOR_OPTIONS.map(c => (
                                <TouchableOpacity
                                    key={c.key}
                                    style={[
                                        styles.colorChip, 
                                        bloodColor === c.key && { borderColor: c.color, backgroundColor: c.color + '15' }
                                    ]}
                                    onPress={() => { setBloodColor(c.key); setSaved(false); }}
                                >
                                    <View style={[styles.colorCircle, { backgroundColor: c.color }]} />
                                    <Text style={[styles.chipLabel, bloodColor === c.key && styles.chipLabelActive]}>{c.label}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        {bloodColor && (
                            <View style={[styles.insightBox, { borderLeftColor: phaseColor }]}>
                                <Text style={styles.insightTitle}>💡 Health Insight</Text>
                                <Text style={styles.insightText}>
                                    {BLOOD_COLOR_OPTIONS.find(c => c.key === bloodColor)?.insight}
                                </Text>
                            </View>
                        )}
                    </>
                )}
            </Section>

            {/* ── Mood ── */}
            <Section title="💭 Mood">
                <View style={styles.optionRow}>
                    {MOOD_OPTIONS.map(m => {
                        const isActive = mood?.toLowerCase() === m.label.toLowerCase() || mood === m.key;
                        return (
                            <TouchableOpacity
                                key={m.key}
                                style={[
                                    styles.chip, 
                                    isActive && { ...styles.chipActive, backgroundColor: phaseColor + '20', borderColor: phaseColor }
                                ]}
                                onPress={() => { setMood(m.label); setSaved(false); }}
                            >
                                <Text style={styles.chipEmoji}>{m.emoji}</Text>
                                <Text style={[styles.chipLabel, isActive && styles.chipLabelActive]}>{m.label}</Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
                <TextInput
                    style={styles.customMoodInput}
                    placeholder="Or type a custom mood..."
                    placeholderTextColor={theme.colors.textDim}
                    value={mood || ''}
                    onChangeText={(t) => { setMood(t); setSaved(false); }}
                />
            </Section>

            {/* ── Symptoms ── */}
            <Section title="🤒 Symptoms">
                <View style={styles.optionRow}>
                    {SYMPTOM_OPTIONS.map(s => (
                        <TouchableOpacity
                            key={s.key}
                            style={[
                                styles.chip, 
                                symptoms.includes(s.key) && { ...styles.chipActive, backgroundColor: phaseColor + '20', borderColor: phaseColor }
                            ]}
                            onPress={() => toggleSymptom(s.key)}
                        >
                            <Text style={styles.chipEmoji}>{s.emoji}</Text>
                            <Text style={[styles.chipLabel, symptoms.includes(s.key) && styles.chipLabelActive]}>{s.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </Section>

            {/* ── Notes ── */}
            <Section title="📝 Notes">
                <TextInput
                    style={styles.noteInput}
                    placeholder="How are you feeling today?"
                    placeholderTextColor={theme.colors.textDim}
                    multiline
                    numberOfLines={4}
                    value={note}
                    onChangeText={(t) => { setNote(t); setSaved(false); }}
                />
            </Section>

            {/* ── Save ── */}
            <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: phaseColor }, saved && styles.saveBtnSaved]}
                onPress={handleSave}
            >
                <Text style={styles.saveBtnText}>{saved ? '✅  Saved!' : 'Save Today\'s Log'}</Text>
            </TouchableOpacity>

            <View style={{ height: 32 }} />
        </ScrollView>
    );
}

function Section({ title, children }) {
    return (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>{title}</Text>
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    content: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 100 },

    dateLabel: {
        color: theme.colors.textDim,
        fontSize: 13,
        fontFamily: 'Outfit_400Regular',
        marginBottom: 20,
    },

    emptyText: {
        color: theme.colors.textDim,
        fontSize: 12,
        fontFamily: 'Outfit_400Regular',
        fontStyle: 'italic',
        textAlign: 'center',
        marginVertical: 4,
    },
    section: {
        backgroundColor: '#121212',
        borderRadius: 18,
        padding: 16,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.06)',
    },
    sectionTitle: {
        color: '#fff',
        fontSize: 15,
        fontFamily: 'Outfit_700Bold',
        marginBottom: 14,
    },

    optionRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        paddingHorizontal: 10,
        paddingVertical: 7,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.04)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.08)',
    },
    chipActive: {
        backgroundColor: 'rgba(255,71,133,0.18)',
        borderColor: theme.colors.primary,
    },
    chipEmoji: { fontSize: 14 },
    chipLabel: {
        color: theme.colors.textDim,
        fontSize: 12,
        fontFamily: 'Outfit_400Regular',
    },
    chipLabelActive: {
        color: '#fff',
        fontFamily: 'Outfit_700Bold',
    },

    noteInput: {
        color: '#fff',
        fontFamily: 'Outfit_400Regular',
        fontSize: 14,
        minHeight: 90,
        textAlignVertical: 'top',
        lineHeight: 22,
    },
    customMoodInput: {
        backgroundColor: 'rgba(255,255,255,0.03)',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.08)',
        paddingHorizontal: 16,
        paddingVertical: 10,
        color: '#fff',
        fontFamily: 'Outfit_400Regular',
        fontSize: 14,
        marginTop: 14,
    },

    saveBtn: {
        backgroundColor: theme.colors.primary,
        borderRadius: 16,
        paddingVertical: 16,
        alignItems: 'center',
        shadowColor: theme.colors.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 6,
    },
    saveBtnSaved: {
        backgroundColor: '#00B07D',
    },
    saveBtnText: {
        color: '#fff',
        fontFamily: 'Outfit_700Bold',
        fontSize: 15,
    },
    // Blood Color Styles
    colorChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.04)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.08)',
        marginBottom: 4,
    },
    colorCircle: {
        width: 14,
        height: 14,
        borderRadius: 7,
    },
    insightBox: {
        marginTop: 16,
        padding: 12,
        backgroundColor: 'rgba(255,255,255,0.03)',
        borderRadius: 12,
        borderLeftWidth: 3,
        borderLeftColor: theme.colors.primary,
    },
    insightTitle: {
        color: '#fff',
        fontSize: 12,
        fontFamily: 'Outfit_700Bold',
        marginBottom: 4,
    },
    insightText: {
        color: theme.colors.textDim,
        fontSize: 12,
        fontFamily: 'Outfit_400Regular',
        lineHeight: 18,
    },
});
