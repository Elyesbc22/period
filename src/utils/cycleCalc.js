// Medically accurate menstrual cycle calculations
// Reference: ACOG (American College of Obstetricians and Gynecologists) guidelines

export const DEFAULTS = {
    cycleLength: 28,      // days between period starts (normal: 21–35)
    periodLength: 5,      // days of bleeding (normal: 2–7)
};

export const PHASE = {
    MENSTRUAL: 'menstrual',
    FOLLICULAR: 'follicular',
    OVULATION: 'ovulation',
    FERTILE: 'fertile',
    LUTEAL: 'luteal',
    PMS: 'pms',
};

export const PHASE_INFO = {
    [PHASE.MENSTRUAL]: {
        label: 'Menstrual Phase',
        emoji: '🩸',
        color: '#FF4785',
        description: 'Your uterine lining is shedding. Prostaglandins cause contractions — this is what creates cramps. Rest, warmth, and anti-inflammatory foods are your best tools.',
        tips: [
            { emoji: '🥦', category: 'Nutrition', text: 'Magnesium-rich foods (dark chocolate, almonds, spinach) relax uterine muscles and reduce cramp severity' },
            { emoji: '🐟', category: 'Nutrition', text: 'Omega-3 fatty acids (salmon, flaxseed, walnuts) are anti-inflammatory and can reduce prostaglandin production' },
            { emoji: '🫐', category: 'Nutrition', text: 'Fiber from fruits, vegetables, and legumes reduces excess estrogen and eases bloating' },
            { emoji: '🥩', category: 'Nutrition', text: 'Eat iron-rich foods (red meat, lentils, tofu, pumpkin seeds) to replenish iron lost during bleeding' },
            { emoji: '🫚', category: 'Nutrition', text: 'Turmeric and ginger have natural COX-2 inhibitor effects — similar to ibuprofen — add to teas or meals' },
            { emoji: '☕', category: 'Avoid', text: 'Limit caffeine: it constricts blood vessels and worsens cramps. Chamomile or ginger tea are soothing alternatives' },
            { emoji: '🧂', category: 'Avoid', text: 'Avoid excess salt and processed foods — they worsen water retention and bloating' },
            { emoji: '🔥', category: 'Self-Care', text: 'Apply heat (40°C / 104°F) to your lower abdomen — equally effective as ibuprofen for many people' },
            { emoji: '🧘', category: 'Exercise', text: 'Light yoga, walking, or swimming release endorphins that naturally reduce pain perception' },
            { emoji: '💊', category: 'Science', text: 'NSAIDs (ibuprofen, naproxen) work best taken 1–2 days BEFORE peak cramping, not after pain starts' },
        ],
    },
    [PHASE.FOLLICULAR]: {
        label: 'Follicular Phase',
        emoji: '🌱',
        color: '#FF9F43',
        description: 'FSH stimulates follicle growth; estrogen rises steadily. Your energy, mood, and cognitive sharpness all improve — this is your "spring" phase.',
        tips: [
            { emoji: '🥚', category: 'Nutrition', text: 'Eat eggs, legumes, and whole grains — rich in B vitamins and zinc that support follicle development' },
            { emoji: '🫐', category: 'Nutrition', text: 'Antioxidant-rich foods (berries, bell peppers, green tea) protect developing follicles from oxidative stress' },
            { emoji: '🥗', category: 'Nutrition', text: 'Cruciferous vegetables (broccoli, cauliflower) help your liver metabolize estrogen more efficiently' },
            { emoji: '🏋️', category: 'Exercise', text: 'Best phase for strength training and HIIT — rising estrogen aids muscle recovery and builds endurance' },
            { emoji: '🧠', category: 'Self-Care', text: 'Cognitive performance peaks — great time for challenging projects, learning new skills, or creative work' },
            { emoji: '🌞', category: 'Self-Care', text: 'Estrogen boosts serotonin — your mood and social confidence are typically at their highest' },
            { emoji: '💧', category: 'Nutrition', text: 'Drink plenty of water — estrogen helps maintain hydration but your metabolism is also faster' },
            { emoji: '🧪', category: 'Science', text: 'Your skin produces more collagen now — a good time to focus on skincare treatments and sun protection' },
        ],
    },
    [PHASE.FERTILE]: {
        label: 'Fertile Window',
        emoji: '💚',
        color: '#00D2A0',
        description: 'Sperm can survive inside the fallopian tubes for 3–5 days. The fertile window begins 4 days before ovulation and extends to 1 day after.',
        tips: [
            { emoji: '💦', category: 'Science', text: 'Cervical mucus becomes clear and stretchy (like raw egg white) — this is a reliable natural fertility sign' },
            { emoji: '🌡️', category: 'Science', text: 'Basal body temperature (BBT) will rise by ~0.2°C / 0.4°F immediately after ovulation — track it daily on waking' },
            { emoji: '🧬', category: 'Nutrition', text: 'Folic acid (400–800 mcg/day) is critical for cell division — found in leafy greens, fortified cereals, and lentils' },
            { emoji: '🫐', category: 'Nutrition', text: 'CoQ10 (found in red meat, fish, nuts) supports egg cell energy metabolism and mitochondrial function' },
            { emoji: '🥜', category: 'Nutrition', text: 'Selenium (Brazil nuts, eggs) and Zinc (oysters, pumpkin seeds) support healthy egg development' },
            { emoji: '💧', category: 'Avoid', text: 'Avoid oil-based lubricants — they can impair sperm motility. Use fertility-friendly lubricants if needed' },
            { emoji: '🩺', category: 'Self-Care', text: 'OPK (ovulation predictor kits) detect the LH surge 24–36 hours before egg release' },
            { emoji: '😴', category: 'Self-Care', text: 'Sleep quality directly affects hormonal signaling — aim for 7–9 hours during your fertile days' },
        ],
    },
    [PHASE.OVULATION]: {
        label: 'Ovulation Day',
        emoji: '🥚',
        color: '#9B59B6',
        description: 'A surge of LH (Luteinizing Hormone) triggers the dominant follicle to release an egg. It survives 12–24 hours. This is your peak fertility moment.',
        tips: [
            { emoji: '🌡️', category: 'Science', text: 'Your BBT will rise 0.2–0.5°C today or tomorrow — confirming ovulation has occurred' },
            { emoji: '😬', category: 'Science', text: 'Mittelschmerz (German for "middle pain") — mild one-sided pelvic twinge is normal and signals egg release' },
            { emoji: '💪', category: 'Exercise', text: 'Peak athletic performance: testosterone (yes, women have it too) surges briefly, boosting strength and speed' },
            { emoji: '🥩', category: 'Nutrition', text: 'Vitamin C (citrus, kiwi) improves cervical mucus quality and supports the corpus luteum that forms after ovulation' },
            { emoji: '😊', category: 'Self-Care', text: 'Social and communication skills peak — estrogen and testosterone together boost confidence and attractiveness signals' },
            { emoji: '🧪', category: 'Science', text: 'The egg can be fertilized for just 12–24 hours after release — timing intimacy before ovulation is most effective' },
            { emoji: '🩺', category: 'Self-Care', text: 'If you have irregular cycles, transvaginal ultrasound is the most accurate way to confirm and time ovulation' },
        ],
    },
    [PHASE.LUTEAL]: {
        label: 'Luteal Phase',
        emoji: '🌙',
        color: '#5B8BDF',
        description: 'The corpus luteum produces progesterone after ovulation. If no implantation occurs, progesterone falls and the next period begins. This is your "autumn" phase.',
        tips: [
            { emoji: '🍠', category: 'Nutrition', text: 'Complex carbs (sweet potato, oats, quinoa) stabilize blood sugar and serotonin, reducing mood swings' },
            { emoji: '🥛', category: 'Nutrition', text: 'Calcium (1000mg/day from dairy, broccoli, fortified milk) significantly reduces PMS symptoms — backed by multiple RCTs' },
            { emoji: '🥜', category: 'Nutrition', text: 'Magnesium (300mg/day) reduces fluid retention, breast tenderness, and low mood — supplement or eat pumpkin seeds, cashews' },
            { emoji: '☕', category: 'Avoid', text: 'Reduce caffeine — it amplifies anxiety and breast tenderness driven by rising progesterone' },
            { emoji: '🏃', category: 'Exercise', text: 'Switch from HIIT to moderate cardio — progesterone raises body temperature, making intense workouts harder' },
            { emoji: '😴', category: 'Self-Care', text: 'Progesterone is sedating but also fragments sleep — keep a consistent bedtime and avoid screens after 9pm' },
            { emoji: '🍫', category: 'Nutrition', text: 'Dark chocolate cravings? Give in a little — it delivers magnesium, iron, and mood-boosting phenylethylamine' },
            { emoji: '🌡️', category: 'Science', text: 'Core temperature is 0.3–0.5°C higher during the luteal phase — you may feel warmer, need less clothing in cold weather' },
            { emoji: '🧴', category: 'Self-Care', text: 'Progesterone increases sebum production — you may notice more oiliness or breakouts in this phase' },
        ],
    },
    [PHASE.PMS]: {
        label: 'PMS Zone',
        emoji: '⚠️',
        color: '#E67E22',
        description: 'Progesterone and estrogen drop sharply 7 days before your period. This triggers the classic PMS window — physical and emotional symptoms cluster here.',
        tips: [
            { emoji: '🧂', category: 'Avoid', text: 'Cut sodium: low-salt diet reduces fluid retention, bloating, and breast swelling significantly within 48 hours' },
            { emoji: '☕', category: 'Avoid', text: 'Avoid alcohol — it depletes magnesium, disrupts sleep, and amplifies emotional sensitivity' },
            { emoji: '🧘', category: 'Exercise', text: 'Aerobic exercise for 30 min × 3–4x/week reduces PMS severity by up to 50% (Journal of Education and Health Promotion)' },
            { emoji: '💊', category: 'Nutrition', text: 'Vitamin B6 (10–50mg/day from chickpeas, tuna, sunflower seeds) reduces irritability, depression, and fatigue' },
            { emoji: '🫘', category: 'Nutrition', text: 'Increase fiber intake to bind and excrete excess estrogen — aim for 25–30g/day from beans, flaxseed, vegetables' },
            { emoji: '🌿', category: 'Self-Care', text: 'Chasteberry (Vitex agnus-castus) is a clinically studied herb that reduces breast tenderness and mood-related PMS symptoms' },
            { emoji: '🕯️', category: 'Self-Care', text: 'Lavender aromatherapy measurably reduces anxiety and heart rate — diffuse or add to a warm bath' },
            { emoji: '📊', category: 'Self-Care', text: 'Track your symptoms app for 2–3 cycles — patterns help you anticipate and prepare, reducing the feeling of loss of control' },
            { emoji: '🩺', category: 'Science', text: 'If symptoms are severe (PMDD), SSRIs taken only in the luteal phase are FDA-approved and highly effective' },
        ],
    },
};

/**
 * Given a last period start date, cycle length, and period length,
 * calculate all key dates for the current and next cycle.
 */
export function calcCycleDates(lastPeriodStart, cycleLength = 28, periodLength = 5) {
    const start = new Date(lastPeriodStart);
    start.setHours(0, 0, 0, 0);

    const menstrualEnd = addDays(start, periodLength - 1);
    const follicularStart = addDays(start, periodLength);

    // Ovulation occurs ~14 days before the NEXT period
    const ovulationDay = addDays(start, cycleLength - 14);

    // Fertile window: 4 days before ovulation through 1 day after
    const fertileStart = addDays(ovulationDay, -4);
    const fertileEnd = addDays(ovulationDay, 1);

    // Luteal phase: day after ovulation until next period
    const lutealStart = addDays(ovulationDay, 1);

    // Next period
    const nextPeriodStart = addDays(start, cycleLength);
    const nextPeriodEnd = addDays(nextPeriodStart, periodLength - 1);

    // PMS zone: 7 days before next period
    const pmsStart = addDays(nextPeriodStart, -7);

    return {
        menstrualStart: start,
        menstrualEnd,
        follicularStart,
        ovulationDay,
        fertileStart,
        fertileEnd,
        lutealStart,
        pmsStart,
        nextPeriodStart,
        nextPeriodEnd,
    };
}

/**
 * Determine what phase a specific date falls in within a cycle
 */
export function getPhaseForDate(date, cycleDates) {
    const d = startOfDay(new Date(date));
    const {
        menstrualStart, menstrualEnd,
        fertileStart, fertileEnd,
        ovulationDay,
        pmsStart, nextPeriodStart,
        lutealStart,
        follicularStart,
    } = cycleDates;

    if (isSameDay(d, ovulationDay)) return PHASE.OVULATION;
    if (d >= startOfDay(fertileStart) && d <= startOfDay(fertileEnd)) return PHASE.FERTILE;
    if (d >= startOfDay(menstrualStart) && d <= startOfDay(menstrualEnd)) return PHASE.MENSTRUAL;
    if (d >= startOfDay(pmsStart) && d < startOfDay(nextPeriodStart)) return PHASE.PMS;
    if (d >= startOfDay(lutealStart) && d < startOfDay(pmsStart)) return PHASE.LUTEAL;
    if (d >= startOfDay(follicularStart) && d < startOfDay(fertileStart)) return PHASE.FOLLICULAR;
    return null;
}

export function getProjectedCycleStart(date, lastPeriodStart, cycleLength = 28) {
    const start = startOfDay(new Date(lastPeriodStart));
    const target = startOfDay(new Date(date));
    const diffMs = target - start;
    
    const cycleMs = cycleLength * 86400000;
    const elapsed = Math.floor(diffMs / cycleMs);
    
    return addDays(start, elapsed * cycleLength);
}

export function getProjectedCycleDates(date, lastPeriodStart, cycleLength = 28, periodLength = 5) {
    const projectedStart = getProjectedCycleStart(date, lastPeriodStart, cycleLength);
    return calcCycleDates(projectedStart, cycleLength, periodLength);
}

/**
 * Get the current cycle phase for today
 */
export function getCurrentPhase(cycleDates) {
    return getPhaseForDate(new Date(), cycleDates);
}

/**
 * Days until next period
 */
export function daysUntilNextPeriod(cycleDates) {
    const today = startOfDay(new Date());
    const next = startOfDay(new Date(cycleDates.nextPeriodStart));
    const diff = Math.round((next - today) / 86400000);
    return diff;
}

/**
 * Current cycle day (Day 1 = first day of period)
 */
export function currentCycleDay(lastPeriodStart) {
    const start = startOfDay(new Date(lastPeriodStart));
    const today = startOfDay(new Date());
    return Math.round((today - start) / 86400000) + 1;
}


/**
 * Generate calendar data for a month (array of day objects)
 */
export function buildMonthCalendar(year, month, cycles) {
    // cycles: array of { lastPeriodStart, cycleLength, periodLength }
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days = [];

    for (let d = 1; d <= lastDay.getDate(); d++) {
        const date = new Date(year, month, d);
        let phase = null;

        // Find which cycle this date belongs to
        for (const c of cycles) {
            const cd = calcCycleDates(c.lastPeriodStart, c.cycleLength, c.periodLength);
            const p = getPhaseForDate(date, cd);
            if (p) { phase = p; break; }
        }

        days.push({ date, day: d, phase });
    }

    return { days, firstDayOfWeek: firstDay.getDay() };
}

// ─── Helpers ────────────────────────────────────────────────────────────────────
export function addDays(date, n) {
    const d = new Date(date);
    d.setDate(d.getDate() + n);
    return d;
}

export function startOfDay(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
}

export function isSameDay(a, b) {
    return (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    );
}

export function formatDate(date, opts = {}) {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        ...opts,
    });
}

export function formatShortDate(date) {
    return formatDate(date, { year: undefined });
}
