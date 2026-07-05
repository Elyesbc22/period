import React, { useState, useEffect, useRef, useMemo } from 'react';
import { StatusBar as RNStatusBar } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet, Text, View, TouchableOpacity, TextInput,
  SafeAreaView, Dimensions, Animated, Platform,
  KeyboardAvoidingView, Modal, ActivityIndicator, Alert, Keyboard,
} from 'react-native';
import { useFonts, Outfit_400Regular, Outfit_700Bold } from '@expo-google-fonts/outfit';
import { LinearGradient } from 'expo-linear-gradient';
import { Home, Calendar, BookOpen, Clock, ChevronRight } from 'lucide-react-native';

import { theme } from './src/styles/theme';
import {
  saveProfile, loadProfile, saveCycleRecord, loadCycles, clearAllData,
} from './src/utils/storage';
import {
  calcCycleDates, getCurrentPhase, PHASE_INFO, DEFAULTS, addDays, getProjectedCycleDates,
} from './src/utils/cycleCalc';

import HomeScreen from './src/screens/HomeScreen';
import CalendarScreen from './src/screens/CalendarScreen';
import LogScreen from './src/screens/LogScreen';
import HistoryScreen from './src/screens/HistoryScreen';

const { width, height } = Dimensions.get('window');

// ─── Realistic Confetti ─────────────────────────────────────────────────────────
const CONFETTI_COLORS = ['#FF4785', '#FF85A2', '#FFD700', '#00FA9A', '#B085FF', '#85C8FF', '#FF6B6B', '#FFA07A'];
const PARTICLE_COUNT = 48;

// Shapes: 'circle' | 'square' | 'rect' (wide ribbon) | 'thin' (tall ribbon)
const SHAPES = ['circle', 'square', 'rect', 'thin', 'square', 'rect'];

function generateParticles() {
  return Array.from({ length: PARTICLE_COUNT }, (_, i) => {
    const baseSize = 5 + (((i * 17) % 10));
    const shape = SHAPES[i % SHAPES.length];
    return {
      id: i,
      startX: ((i * 79 + 23) % (width - 16)) + 8,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      width: shape === 'rect' ? baseSize * 2.5 : shape === 'thin' ? baseSize * 0.5 : baseSize,
      height: shape === 'thin' ? baseSize * 2.5 : baseSize,
      borderRadius: shape === 'circle' ? baseSize / 2 : 2,
      fallDuration: 1600 + ((i * 113) % 1800),   // 1600–3400 ms
      swayAmount: 25 + ((i * 37) % 55),         // 25–80 px side-to-side
      swayDuration: 500 + ((i * 61) % 700),       // 500–1200 ms per half-sway
      delay: (i * 47) % 900,               // 0–900 ms stagger
      rotDir: i % 2 === 0 ? 1 : -1,
      rotSpeed: 320 + ((i * 53) % 400),        // degrees per second
    };
  });
}

// Single particle — self-animating
function ConfettiParticle({ particle }) {
  const fallAnim = useRef(new Animated.Value(0)).current;
  const swayAnim = useRef(new Animated.Value(0)).current;
  const rotAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const { fallDuration, swayAmount, swayDuration, delay, rotDir, rotSpeed } = particle;
    const totalRotation = Math.round((fallDuration / 1000) * rotSpeed);

    // Fall + rotate: start after delay
    const fallSeq = Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(fallAnim, {
          toValue: 1,
          duration: fallDuration,
          useNativeDriver: true,
        }),
        Animated.timing(rotAnim, {
          toValue: rotDir * totalRotation,
          duration: fallDuration,
          useNativeDriver: true,
        }),
      ]),
    ]);

    // Sway: cosine-like oscillation via looping sequence, starts after delay
    const swayLoop = Animated.sequence([
      Animated.delay(delay),
      Animated.loop(
        Animated.sequence([
          Animated.timing(swayAnim, {
            toValue: swayAmount,
            duration: swayDuration,
            useNativeDriver: true,
          }),
          Animated.timing(swayAnim, {
            toValue: -swayAmount,
            duration: swayDuration,
            useNativeDriver: true,
          }),
        ])
      ),
    ]);

    Animated.parallel([fallSeq, swayLoop]).start();
  }, []);

  const translateY = fallAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-40, height + 60],
  });
  const opacity = fallAnim.interpolate({
    inputRange: [0, 0.05, 0.82, 1],
    outputRange: [0, 1, 1, 0],
  });
  const rotate = rotAnim.interpolate({
    inputRange: [-720, 720],
    outputRange: ['-720deg', '720deg'],
    extrapolate: 'extend',
  });

  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: 0,
        left: particle.startX,
        width: particle.width,
        height: particle.height,
        borderRadius: particle.borderRadius,
        backgroundColor: particle.color,
        opacity,
        transform: [{ translateY }, { translateX: swayAnim }, { rotate }],
      }}
    />
  );
}

function Confetti() {
  // Pre-compute particles once — stable reference across renders
  const particles = useRef(generateParticles()).current;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {particles.map(p => <ConfettiParticle key={p.id} particle={p} />)}
      <View style={styles.confettiToast}>
        <Text style={styles.confettiEmoji}>🎉</Text>
        <Text style={styles.confettiText}>New cycle started!</Text>
      </View>
    </View>
  );
}

// ─── Date adjuster helpers ───────────────────────────────────────────────────────
function formatDate(date) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

// ─── Setup / New Cycle Modal ─────────────────────────────────────────────────────
function SetupModal({ visible, isFirstTime, onSubmit }) {
  const [cycleLengthInput, setCycleLengthInput] = useState('');
  const [periodLengthInput, setPeriodLengthInput] = useState('');
  const [step, setStep] = useState(0); // 0 = cycle length, 1 = period length, 2 = start date
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const [dateMode, setDateMode] = useState('start'); // 'start' = period started, 'end' = period ended

  // Reset start date to today whenever modal opens
  useEffect(() => {
    if (visible) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      setStartDate(d);
      setDateMode('start');
    }
  }, [visible]);

  const adjustDate = (delta) => {
    setStartDate(prev => {
      const next = new Date(prev);
      next.setDate(next.getDate() + delta);
      // Don't allow future dates beyond today
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (next > today) return prev;
      // Don't allow dates more than 365 days in the past
      const min = new Date(today);
      min.setDate(min.getDate() - 365);
      if (next < min) return prev;
      return next;
    });
  };

  const isToday = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return startDate.getTime() === today.getTime();
  };

  const handleNext = () => {

    if (step === 0) {
      Keyboard.dismiss();
      setStep(1);
      return;
    }
    if (step === 1) {
      Keyboard.dismiss();
      setStep(2);
      return;
    }
    // step === 2: submit
    const cl = Math.max(21, Math.min(35, parseInt(cycleLengthInput) || DEFAULTS.cycleLength));
    const pl = Math.max(2, Math.min(7, parseInt(periodLengthInput) || DEFAULTS.periodLength));

    // Calculate actual start date if user chose 'end date'
    let finalStartDate = new Date(startDate);
    if (dateMode === 'end') {
      finalStartDate.setDate(finalStartDate.getDate() - (pl - 1));
    }

    onSubmit({ cycleLength: cl, periodLength: pl, startDate: finalStartDate });
    setStep(0);
    setCycleLengthInput('');
    setPeriodLengthInput('');
  };

  const TOTAL_STEPS = 3;

  return (
    <Modal visible={visible} transparent animationType="slide">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.modalOverlay}
      >
        <View style={styles.modalSheet}>
          <LinearGradient
            colors={['rgba(255,71,133,0.1)', 'transparent']}
            style={[StyleSheet.absoluteFill, { borderRadius: 32 }]}
            pointerEvents="none"
          />

          {/* Progress dots */}
          <View style={styles.modalDots}>
            {[0, 1, 2].map(i => (
              <View key={i} style={[styles.modalDot, step >= i && styles.modalDotActive]} />
            ))}
          </View>

          {(step === 0 || step === 1) && (() => {
            const questions = [
              {
                emoji: '📅',
                title: isFirstTime ? 'Welcome! 👋' : 'New Period Started',
                subtitle: 'How long is your typical cycle?\n(Days from period start to next period start)',
                placeholder: `${DEFAULTS.cycleLength}`,
                hint: 'Normal range: 21–35 days',
                value: cycleLengthInput,
                onChange: setCycleLengthInput,
              },
              {
                emoji: '🩸',
                title: 'Period Duration',
                subtitle: 'How many days does your period typically last?',
                placeholder: `${DEFAULTS.periodLength}`,
                hint: 'Normal range: 2–7 days',
                value: periodLengthInput,
                onChange: setPeriodLengthInput,
              },
            ];
            const q = questions[step];
            return (
              <>
                <Text style={styles.modalEmoji}>{q.emoji}</Text>
                <Text style={styles.modalTitle}>{q.title}</Text>
                <Text style={styles.modalSubtitle}>{q.subtitle}</Text>
                <View style={styles.inputRow}>
                  <TextInput
                    style={styles.input}
                    placeholder={q.placeholder}
                    placeholderTextColor={theme.colors.textDim}
                    keyboardType="numeric"
                    value={q.value}
                    onChangeText={q.onChange}
                    autoFocus
                    maxLength={2}
                  />
                  <Text style={styles.inputUnit}>days</Text>
                </View>
                <Text style={styles.inputHint}>{q.hint}</Text>
              </>
            );
          })()}

          {step === 2 && (
            <>
              <Text style={styles.modalEmoji}>🗓️</Text>
              <Text style={styles.modalTitle}>
                {dateMode === 'start' ? 'Period Start Date' : 'Period End Date'}
              </Text>
              <Text style={styles.modalSubtitle}>
                {dateMode === 'start'
                  ? 'When did your period begin?'
                  : 'When did your period end?'}
                {`\n`}Adjust the date below.
              </Text>

              {/* Mode Switcher */}
              <View style={styles.modeSwitcher}>
                <TouchableOpacity
                  style={[styles.modeBtn, dateMode === 'start' && styles.modeBtnActive]}
                  onPress={() => setDateMode('start')}
                >
                  <Text style={[styles.modeBtnText, dateMode === 'start' && styles.modeBtnTextActive]}>Started</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modeBtn, dateMode === 'end' && styles.modeBtnActive]}
                  onPress={() => setDateMode('end')}
                >
                  <Text style={[styles.modeBtnText, dateMode === 'end' && styles.modeBtnTextActive]}>Ended</Text>
                </TouchableOpacity>
              </View>

              {/* Date adjuster */}
              <View style={styles.dateAdjuster}>
                <TouchableOpacity
                  style={styles.dateArrowBtn}
                  onPress={() => adjustDate(-1)}
                >
                  <Text style={styles.dateArrowText}>‹</Text>
                </TouchableOpacity>

                <View style={styles.dateCenterBlock}>
                  <Text style={styles.dateDisplay}>{formatDate(startDate)}</Text>
                  {isToday() && (
                    <Text style={styles.dateTodayBadge}>Today</Text>
                  )}
                  {!isToday() && (() => {
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const diff = Math.round((today - startDate) / 86400000);
                    return (
                      <Text style={styles.dateDiffBadge}>{diff} day{diff !== 1 ? 's' : ''} ago</Text>
                    );
                  })()}
                </View>

                <TouchableOpacity
                  style={[styles.dateArrowBtn, isToday() && styles.dateArrowDisabled]}
                  onPress={() => adjustDate(1)}
                  disabled={isToday()}
                >
                  <Text style={[styles.dateArrowText, isToday() && { opacity: 0.3 }]}>›</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.inputHint}>Tap the arrows to adjust. Max 365 days back.</Text>
            </>
          )}

          <TouchableOpacity style={styles.submitBtn} onPress={handleNext}>
            <Text style={styles.submitBtnText}>
              {step < 2 ? 'Next' : 'Start Tracking'}
            </Text>
            <ChevronRight color="white" size={20} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ─── Bottom Tab Bar ───────────────────────────────────────────────────────────────
const TABS = [
  { key: 'home', label: 'Today', Icon: Home },
  { key: 'calendar', label: 'Calendar', Icon: Calendar },
  { key: 'log', label: 'Log', Icon: BookOpen },
  { key: 'history', label: 'History', Icon: Clock },
];

// ─── App ─────────────────────────────────────────────────────────────────────────
export default function App() {
  const [fontsLoaded] = useFonts({ Outfit_400Regular, Outfit_700Bold });

  const [profile, setProfile] = useState(null);       // { lastPeriodStart, cycleLength, periodLength }
  const [cycles, setCycles] = useState([]);
  const [cycleDates, setCycleDates] = useState(null);
  const [currentPhase, setCurrentPhase] = useState(null);
  const [activeTab, setActiveTab] = useState('home');
  const [showSetup, setShowSetup] = useState(false);
  const [isFirstTime, setIsFirstTime] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const fadeAnim = useState(new Animated.Value(0))[0];
  // confetti is managed internally by the <Confetti> component

  // ── Init ──
  useEffect(() => {
    if (!fontsLoaded) return;
    Promise.all([loadProfile(), loadCycles()]).then(([prof, cycs]) => {
      if (prof && prof.lastPeriodStart) {
        applyProfile(prof);
        setIsFirstTime(false);
      } else {
        setShowSetup(true);
      }
      setCycles(cycs || []);
      setIsReady(true);
      Animated.timing(fadeAnim, { toValue: 1, duration: 700, useNativeDriver: true }).start();
    });
  }, [fontsLoaded]);

  const applyProfile = (prof) => {
    setProfile(prof);
    const cd = getProjectedCycleDates(new Date(), prof.lastPeriodStart, prof.cycleLength, prof.periodLength);
    setCycleDates(cd);
    setCurrentPhase(getCurrentPhase(cd));
  };

  // ── New period / setup submitted ──
  const handleSetupSubmit = async ({ cycleLength, periodLength, startDate }) => {
    const chosenDate = startDate || new Date();
    chosenDate.setHours(0, 0, 0, 0);

    // If there's an existing profile, save the old cycle to history
    if (profile) {
      await saveCycleRecord({
        startDate: profile.lastPeriodStart,
        endDate: chosenDate.toISOString(),
        cycleLength: profile.cycleLength,
        periodLength: profile.periodLength,
        actualDays: Math.round(
          (chosenDate - new Date(profile.lastPeriodStart)) / 86400000
        ),
      });
      const updated = await loadCycles();
      setCycles(updated);
    }

    const newProfile = {
      lastPeriodStart: chosenDate.toISOString(),
      cycleLength,
      periodLength,
    };
    await saveProfile(newProfile);
    applyProfile(newProfile);
    setIsFirstTime(false);
    setShowSetup(false);

    triggerConfetti();
  };

  const triggerConfetti = () => {
    setShowConfetti(true);
    // Longest particle: fallDuration 3400ms + max delay 900ms = 4300ms
    setTimeout(() => setShowConfetti(false), 4400);
  };

  const handleReset = () => {
    Alert.alert(
      'Reset All Data',
      'This will permanently delete all your cycle data. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await clearAllData();
            setProfile(null);
            setCycles([]);
            setCycleDates(null);
            setCurrentPhase(null);
            setIsFirstTime(true);
            setShowSetup(true);
          },
        },
      ]
    );
  };

  if (!fontsLoaded || !isReady) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <StatusBar style="light" />
        <ActivityIndicator color={theme.colors.primary} size="large" />
      </View>
    );
  }

  const phaseColor = (currentPhase && PHASE_INFO[currentPhase]?.color) || theme.colors.primary;

  // Compute safe insets manually for cross-platform support
  const topInset = Platform.OS === 'android' ? (RNStatusBar.currentHeight || 24) : 44;
  const bottomInset = Platform.OS === 'android' ? 16 : 34;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Dynamic background gradient */}
      <LinearGradient
        colors={[phaseColor + '18', '#0F0E17', '#0F0E17']}
        style={StyleSheet.absoluteFill}
      />

      <View style={[styles.safeArea, { paddingTop: topInset }]}>
        <Animated.View style={[{ flex: 1 }, { opacity: fadeAnim }]}>

          {/* ── App Header ── */}
          <View style={styles.appHeader}>
            <View>
              <Text style={styles.appTitle}>Luna</Text>
              <Text style={styles.appSubtitle}>Cycle Tracker</Text>
            </View>
            {currentPhase && (
              <View style={[styles.phasePill, { borderColor: phaseColor + '50' }]}>
                <Text style={styles.phasePillText}>
                  {PHASE_INFO[currentPhase].emoji} {PHASE_INFO[currentPhase].label}
                </Text>
              </View>
            )}
          </View>

          {/* ── Tab content ── */}
          <View style={{ flex: 1 }}>
            {activeTab === 'home' && cycleDates && (
              <HomeScreen
                profile={profile}
                cycleDates={cycleDates}
                currentPhase={currentPhase}
                onLogDayPress={() => setActiveTab('log')}
                onStartPeriod={() => setShowSetup(true)}
              />
            )}
            {activeTab === 'calendar' && (
              <CalendarScreen profile={profile} cycles={cycles} />
            )}
            {activeTab === 'log' && <LogScreen currentPhase={currentPhase} />}
            {activeTab === 'history' && (
              <HistoryScreen cycles={cycles} onReset={handleReset} />
            )}
          </View>

          {/* ── Bottom Tab Bar ── */}
          <View style={[styles.tabBar, { marginBottom: bottomInset + 8 }]}>
            {TABS.map(({ key, label, Icon }) => {
              const isActive = activeTab === key;
              return (
                <TouchableOpacity
                  key={key}
                  style={styles.tabItem}
                  onPress={() => setActiveTab(key)}
                >
                  <View style={isActive ? [styles.tabIconActive, { backgroundColor: phaseColor + '25' }] : styles.tabIconInactive}>
                    <Icon
                      color={isActive ? phaseColor : theme.colors.textDim}
                      size={20}
                      strokeWidth={isActive ? 2.5 : 1.8}
                    />
                  </View>
                  <Text style={[styles.tabLabel, isActive && { color: phaseColor }]}>
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

        </Animated.View>
      </View>

      {/* ── Setup Modal ── */}
      <SetupModal
        visible={showSetup}
        isFirstTime={isFirstTime}
        onSubmit={handleSetupSubmit}
      />

      {/* ── Confetti ── */}
      {showConfetti && <Confetti />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F0E17',
  },
  safeArea: { flex: 1, backgroundColor: 'transparent' },

  appHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  appTitle: {
    color: '#fff',
    fontSize: 28,
    fontFamily: 'Outfit_700Bold',
  },
  appSubtitle: {
    color: theme.colors.textDim,
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
    marginTop: -4,
  },
  phasePill: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  phasePillText: {
    color: '#fff',
    fontSize: 12,
    fontFamily: 'Outfit_700Bold',
  },

  // Tab Bar
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#1A1A24',
    paddingTop: 8,
    paddingBottom: 8,
    marginHorizontal: 32,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  tabIconActive: {
    width: 40, height: 32,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconInactive: {
    width: 40, height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    color: theme.colors.textDim,
    fontSize: 10,
    fontFamily: 'Outfit_700Bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Setup Modal
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.75)',
  },
  modalSheet: {
    backgroundColor: '#16161E',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    alignItems: 'center',
    paddingBottom: 40,
    overflow: 'hidden',
  },

  // Date adjuster (step 2)
  dateAdjuster: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 8,
    marginBottom: 8,
    width: '100%',
    gap: 4,
  },
  dateArrowBtn: {
    width: 48,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  dateArrowDisabled: {
    opacity: 0.3,
  },
  dateArrowText: {
    color: '#fff',
    fontSize: 28,
    fontFamily: 'Outfit_700Bold',
    lineHeight: 32,
  },
  dateCenterBlock: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  dateDisplay: {
    color: '#fff',
    fontSize: 20,
    fontFamily: 'Outfit_700Bold',
    textAlign: 'center',
  },
  dateTodayBadge: {
    color: theme.colors.primary,
    fontSize: 12,
    fontFamily: 'Outfit_700Bold',
    backgroundColor: 'rgba(255,71,133,0.15)',
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 8,
    overflow: 'hidden',
  },
  dateDiffBadge: {
    color: theme.colors.textDim,
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
  },
  modalDots: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  modalDot: {
    width: 6, height: 6, borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  modalDotActive: {
    backgroundColor: theme.colors.primary,
    width: 20,
  },
  modalEmoji: { fontSize: 40, marginBottom: 12 },
  modalTitle: {
    color: '#fff',
    fontSize: 22,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  modalSubtitle: {
    color: theme.colors.textDim,
    fontSize: 14,
    fontFamily: 'Outfit_400Regular',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    paddingHorizontal: 24,
    marginBottom: 8,
    width: '100%',
  },
  input: {
    flex: 1,
    height: 64,
    color: '#fff',
    fontSize: 28,
    fontFamily: 'Outfit_700Bold',
  },
  inputUnit: {
    color: theme.colors.textDim,
    fontSize: 16,
    fontFamily: 'Outfit_400Regular',
  },
  inputHint: {
    color: theme.colors.textDim,
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
    marginBottom: 24,
  },
  submitBtn: {
    backgroundColor: theme.colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    height: 54,
    borderRadius: 16,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  submitBtnText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Outfit_700Bold',
  },

  // Confetti toast
  confettiToast: {
    position: 'absolute',
    top: '38%',
    alignSelf: 'center',
    backgroundColor: 'rgba(15,14,23,0.88)',
    paddingHorizontal: 28,
    paddingVertical: 18,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  confettiEmoji: { fontSize: 40, marginBottom: 4 },
  confettiText: {
    color: '#fff',
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
  },
  // Mode Switcher
  modeSwitcher: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
    width: '100%',
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  modeBtnActive: {
    backgroundColor: theme.colors.primary,
  },
  modeBtnText: {
    color: theme.colors.textDim,
    fontSize: 14,
    fontFamily: 'Outfit_700Bold',
  },
  modeBtnTextActive: {
    color: '#fff',
  },
});
