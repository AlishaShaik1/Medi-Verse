import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Phone, Clock, AlertTriangle, ChevronRight, Heart, Flame, Droplets, Wind, Brain, Zap, Bug, Thermometer, Eye, Bone } from 'lucide-react';

/* ─────────────── COMPREHENSIVE FIRST AID DATA ─────────────── */
const FIRST_AID_DATA = [
    {
        id: 'cpr',
        title: 'CPR (Cardiac Arrest)',
        icon: '❤️',
        IconComponent: Heart,
        color: '#dc2626',
        severity: 'critical',
        tagline: 'Every second counts — act immediately.',
        timeWindow: 'Within 4 minutes',
        tags: ['heart', 'unconscious', 'not breathing', 'cardiac'],
        steps: [
            { title: 'Check Response', detail: 'Shake their shoulders firmly and shout "Are you okay?". Check for any movement or response.' },
            { title: 'Call Emergency (102)', detail: 'Dial 102 immediately. Put the phone on speaker while you begin CPR.' },
            { title: 'Open Airway', detail: 'Tilt their head back gently by lifting the chin. Check for breathing by looking, listening, and feeling for 10 seconds.' },
            { title: 'Start Compressions', detail: 'Place the heel of your hand on the center of the chest. Push hard and fast at 100-120 compressions per minute, at least 2 inches deep.' },
            { title: 'Give Rescue Breaths', detail: 'After 30 compressions, pinch the nose, seal your mouth over theirs, and give 2 breaths. Each breath should last about 1 second.' },
            { title: 'Continue Until Help Arrives', detail: 'Repeat cycles of 30 compressions + 2 breaths. If an AED is available, use it as soon as possible.' },
        ],
        doList: ['Start CPR immediately', 'Push hard and fast', 'Use an AED if available', 'Continue until paramedics arrive'],
        dontList: ['Don\'t waste time checking for a pulse if untrained', 'Don\'t stop compressions for more than 10 seconds', 'Don\'t be afraid of hurting them — broken ribs heal, death doesn\'t'],
    },
    {
        id: 'bleeding',
        title: 'Severe Bleeding',
        icon: '🩸',
        IconComponent: Droplets,
        color: '#b91c1c',
        severity: 'critical',
        tagline: 'Control blood loss — pressure is key.',
        timeWindow: 'Immediately',
        tags: ['blood', 'wound', 'cut', 'injury', 'bleeding'],
        steps: [
            { title: 'Apply Direct Pressure', detail: 'Press a clean cloth or bandage firmly on the wound. Use your body weight if needed.' },
            { title: 'Elevate the Limb', detail: 'Raise the injured limb above the level of the heart to reduce blood flow.' },
            { title: 'Don\'t Remove Soaked Cloth', detail: 'If the first cloth soaks through, add more layers on top. Removing it disrupts clotting.' },
            { title: 'Apply a Tourniquet (Last Resort)', detail: 'Only for life-threatening limb bleeding. Tie tightly 2-3 inches above the wound. Note the time applied.' },
            { title: 'Keep Them Warm', detail: 'Cover the person with a blanket. Blood loss can cause hypothermia and shock.' },
        ],
        doList: ['Apply firm, direct pressure', 'Keep the person still and lying down', 'Elevate the wound above the heart', 'Call 102 for severe bleeding'],
        dontList: ['Don\'t remove embedded objects from wounds', 'Don\'t use a tourniquet unless life-threatening', 'Don\'t give them food or drink'],
    },
    {
        id: 'burns',
        title: 'Burns & Scalds',
        icon: '🔥',
        IconComponent: Flame,
        color: '#ea580c',
        severity: 'high',
        tagline: 'Cool it down — never use ice.',
        timeWindow: 'Within 20 minutes',
        tags: ['burn', 'fire', 'scald', 'hot', 'chemical'],
        steps: [
            { title: 'Cool the Burn', detail: 'Hold the burned area under cool (NOT cold/ice) running water for 10-20 minutes. This is the single most effective treatment.' },
            { title: 'Remove Constrictions', detail: 'Gently remove rings, watches, belts, or tight clothing near the burn before swelling begins.' },
            { title: 'Cover the Burn', detail: 'Use cling film loosely or a sterile non-fluffy dressing. This protects from infection.' },
            { title: 'Pain Relief', detail: 'Give over-the-counter pain medication like paracetamol or ibuprofen if available.' },
            { title: 'Seek Medical Attention', detail: 'For burns larger than the person\'s hand, burns on face/hands/joints, or if the skin is white/charred.' },
        ],
        doList: ['Cool with running water for 10-20 min', 'Cover with cling film or clean cloth', 'Remove jewelry and tight clothing', 'Take pain relief'],
        dontList: ['NEVER apply ice, butter, toothpaste, or oil', 'Don\'t pop blisters — they protect against infection', 'Don\'t use fluffy cotton — fibers can stick', 'Don\'t remove clothing stuck to the burn'],
    },
    {
        id: 'choking',
        title: 'Choking',
        icon: '😰',
        IconComponent: Wind,
        color: '#7c3aed',
        severity: 'critical',
        tagline: 'Clear the airway — act fast.',
        timeWindow: 'Immediately',
        tags: ['choking', 'airway', 'food', 'obstruction', 'heimlich'],
        steps: [
            { title: 'Encourage Coughing', detail: 'If they can cough or make sounds, encourage them to keep coughing forcefully.' },
            { title: 'Give 5 Back Blows', detail: 'Lean them forward. Use the heel of your hand to give 5 sharp blows between the shoulder blades.' },
            { title: 'Perform 5 Abdominal Thrusts', detail: 'Stand behind them. Place your fist just above the navel. Grasp with the other hand. Pull sharply inward and upward.' },
            { title: 'Alternate Until Clear', detail: 'Keep alternating 5 back blows and 5 abdominal thrusts until the object is expelled or help arrives.' },
            { title: 'If Unconscious', detail: 'Lower them to the ground. Call 102. Begin CPR — the compressions may help dislodge the object.' },
        ],
        doList: ['Let them cough first if only partial blockage', 'Lean them forward for back blows', 'Stand behind for abdominal thrusts', 'Call 102 if they become unconscious'],
        dontList: ['Don\'t give water during a choking episode', 'Don\'t perform blind finger sweeps', 'Don\'t slap them on the back while upright (use proper position)'],
    },
    {
        id: 'heart_attack',
        title: 'Heart Attack',
        icon: '💔',
        IconComponent: Heart,
        color: '#dc2626',
        severity: 'critical',
        tagline: 'Chest pain? Call for help immediately.',
        timeWindow: 'Within 12 minutes',
        tags: ['heart attack', 'chest pain', 'cardiac', 'angina'],
        steps: [
            { title: 'Call Emergency (102)', detail: 'Time is critical. Call 102 immediately. Do NOT drive them to the hospital yourself if possible.' },
            { title: 'Sit Them Down', detail: 'Help them sit in a comfortable position with knees bent ("W position"). Support their back.' },
            { title: 'Give Aspirin', detail: 'If not allergic, have them slowly chew one regular (300mg) aspirin. It thins the blood and can reduce damage.' },
            { title: 'Loosen Clothing', detail: 'Remove ties, open buttons, loosen belts. Anything restricting breathing should be loosened.' },
            { title: 'Monitor & Reassure', detail: 'Stay calm, keep them calm. Be ready to start CPR if they become unconscious and stop breathing.' },
        ],
        doList: ['Call 102 immediately', 'Give aspirin (if no allergy)', 'Keep them calm and still', 'Be ready to perform CPR'],
        dontList: ['Don\'t let them walk around or "tough it out"', 'Don\'t give aspirin if allergic to it', 'Don\'t leave them alone'],
    },
    {
        id: 'stroke',
        title: 'Stroke (FAST Check)',
        icon: '🧠',
        IconComponent: Brain,
        color: '#6d28d9',
        severity: 'critical',
        tagline: 'Think FAST — every minute matters.',
        timeWindow: 'Within 3 hours',
        tags: ['stroke', 'face drooping', 'slurred speech', 'brain'],
        steps: [
            { title: 'F — Face Drooping', detail: 'Ask them to smile. Does one side of the face droop or feel numb?' },
            { title: 'A — Arm Weakness', detail: 'Ask them to raise both arms. Does one arm drift downward? Can they keep both up?' },
            { title: 'S — Speech Difficulty', detail: 'Ask them to repeat a simple phrase like "The sky is blue." Is their speech slurred or strange?' },
            { title: 'T — Time to Call 102', detail: 'If ANY of these signs are present, call 102 IMMEDIATELY. Note the time symptoms first appeared.' },
            { title: 'Position & Monitor', detail: 'Lay them on their side with head slightly elevated. Do NOT give them food or drink. Reassure them.' },
        ],
        doList: ['Use the FAST check immediately', 'Note the time symptoms started', 'Keep them on their side', 'Stay with them until help arrives'],
        dontList: ['Don\'t give food, water, or medication', 'Don\'t let them fall asleep without medical evaluation', 'Don\'t ignore "mini" strokes — they are warnings'],
    },
    {
        id: 'fractures',
        title: 'Fractures & Broken Bones',
        icon: '🦴',
        IconComponent: Bone,
        color: '#0369a1',
        severity: 'high',
        tagline: 'Immobilize the injury — don\'t try to reset it.',
        timeWindow: 'Seek care within 1 hour',
        tags: ['fracture', 'broken bone', 'sprain', 'dislocation', 'fall'],
        steps: [
            { title: 'Don\'t Move the Injured Area', detail: 'Keep the person still. Any movement can worsen the fracture and cause more damage.' },
            { title: 'Immobilize with a Splint', detail: 'Use a rigid object (stick, rolled magazine) alongside the limb. Pad with cloth and tie above and below the break — NOT over it.' },
            { title: 'Apply Ice (Wrapped)', detail: 'Place a cloth-wrapped ice pack on the area for 15-20 minutes to reduce swelling. Never press directly on the fracture.' },
            { title: 'Control Bleeding (if open fracture)', detail: 'If the bone has broken through the skin, cover the wound with a sterile dressing. Apply gentle pressure around (not on) the bone.' },
            { title: 'Treat for Shock', detail: 'Keep them warm with a blanket. Elevate legs slightly (if no spine injury suspected). Reassure them.' },
        ],
        doList: ['Immobilize the limb immediately', 'Apply ice wrapped in a cloth', 'Call 102 for severe fractures', 'Keep the person still and warm'],
        dontList: ['NEVER try to straighten or realign a bone', 'Don\'t push a protruding bone back in', 'Don\'t move them if spine injury is suspected', 'Don\'t apply ice directly to skin'],
    },
    {
        id: 'seizure',
        title: 'Seizures / Epilepsy',
        icon: '⚡',
        IconComponent: Zap,
        color: '#ca8a04',
        severity: 'high',
        tagline: 'Protect them — never restrain them.',
        timeWindow: 'Monitor and time it',
        tags: ['seizure', 'epilepsy', 'convulsion', 'fit', 'shaking'],
        steps: [
            { title: 'Clear the Area', detail: 'Move furniture, sharp objects, and anything dangerous away from them. Create a safe space.' },
            { title: 'Protect Their Head', detail: 'Place something soft (jacket, cushion) under their head to prevent injury.' },
            { title: 'Time the Seizure', detail: 'Use your phone to time it. If it lasts more than 5 minutes, call 102.' },
            { title: 'Roll to Recovery Position', detail: 'Once the seizure stops, gently roll them onto their side to keep the airway clear.' },
            { title: 'Stay with Them', detail: 'They will be confused and disoriented after. Speak calmly and reassure them.' },
        ],
        doList: ['Clear space and protect their head', 'Time the seizure', 'Roll them to their side after it stops', 'Stay calm and talk reassuringly'],
        dontList: ['NEVER put anything in their mouth', 'Don\'t try to hold them down or restrain them', 'Don\'t give them water until fully conscious', 'Don\'t panic — most seizures stop on their own'],
    },
    {
        id: 'snake_bite',
        title: 'Snake & Insect Bites',
        icon: '🐍',
        IconComponent: Bug,
        color: '#15803d',
        severity: 'high',
        tagline: 'Keep calm and still — get to a hospital fast.',
        timeWindow: 'Within 30 minutes',
        tags: ['snake', 'bite', 'insect', 'animal bite', 'sting', 'venom'],
        steps: [
            { title: 'Keep Calm & Still', detail: 'Panic increases heart rate, spreading venom faster. Have them lie down and keep the bite below heart level.' },
            { title: 'Remove Constrictions', detail: 'Take off rings, watches, and tight clothing near the bite area before swelling occurs.' },
            { title: 'Immobilize the Limb', detail: 'Wrap a firm (not tight) bandage from the bite toward the heart. Prevent all movement of the affected limb.' },
            { title: 'Remember the Snake', detail: 'Note the color, shape, and size. Take a photo from a safe distance if possible. This helps doctors choose the right antivenom.' },
            { title: 'Rush to Hospital', detail: 'Call 102 or get to the nearest hospital ASAP. Antivenom is the only proven treatment.' },
        ],
        doList: ['Keep the person still and calm', 'Immobilize the bitten limb', 'Remove jewelry near the bite', 'Get to a hospital immediately'],
        dontList: ['NEVER try to suck out venom', 'Don\'t apply ice to the bite', 'Don\'t cut the wound', 'Don\'t apply a tourniquet tightly', 'Don\'t give alcohol or painkillers'],
    },
    {
        id: 'heatstroke',
        title: 'Heatstroke & Heat Exhaustion',
        icon: '🌡️',
        IconComponent: Thermometer,
        color: '#f59e0b',
        severity: 'high',
        tagline: 'Cool them down fast — this can be fatal.',
        timeWindow: 'Within 30 minutes',
        tags: ['heat stroke', 'sun', 'hot', 'dehydration', 'fever', 'summer'],
        steps: [
            { title: 'Move to Shade/Cool Area', detail: 'Get the person out of the sun and into an air-conditioned room or shaded area immediately.' },
            { title: 'Cool Rapidly', detail: 'Remove excess clothing. Apply cold wet towels to neck, armpits, and groin. Fan them vigorously.' },
            { title: 'Give Fluids (If Conscious)', detail: 'Small sips of cool water or ORS. Do NOT give large amounts — it can cause vomiting.' },
            { title: 'Ice Packs on Key Points', detail: 'Place wrapped ice packs on the neck, armpits, and groin — areas with major blood vessels.' },
            { title: 'Call 102 If Severe', detail: 'If they are confused, vomiting, have a temperature above 104°F (40°C), or lose consciousness — this is a medical emergency.' },
        ],
        doList: ['Move to a cool environment immediately', 'Cool with wet towels and fanning', 'Give ORS or cool water in sips', 'Monitor temperature and consciousness'],
        dontList: ['Don\'t give ice-cold water to drink', 'Don\'t leave them in the sun', 'Don\'t ignore confusion or slurred speech', 'Don\'t give caffeinated or alcoholic drinks'],
    },
    {
        id: 'eye_injury',
        title: 'Eye Injury',
        icon: '👁️',
        IconComponent: Eye,
        color: '#0284c7',
        severity: 'moderate',
        tagline: 'Don\'t rub — rinse and protect.',
        timeWindow: 'Within 15 minutes for chemicals',
        tags: ['eye', 'chemical', 'splash', 'foreign object', 'vision'],
        steps: [
            { title: 'Chemical Splash — Flush Immediately', detail: 'Hold the eye open and rinse with clean running water for at least 15-20 minutes. Tilt the head so water flows away from the other eye.' },
            { title: 'Foreign Object — Don\'t Rub', detail: 'Blink rapidly to try to flush it out naturally. If visible, try to remove it with a damp cotton swab or the corner of a clean cloth.' },
            { title: 'Cover the Eye', detail: 'Place a clean pad or eye shield over the injured eye. Do NOT apply pressure.' },
            { title: 'Seek Medical Help', detail: 'Go to an eye specialist or emergency room immediately. Bring the chemical container label if applicable.' },
        ],
        doList: ['Flush chemical exposure for 15+ minutes', 'Cover the eye loosely with a clean pad', 'Seek immediate medical attention', 'Bring labels of any chemicals involved'],
        dontList: ['NEVER rub the eye', 'Don\'t try to remove embedded objects', 'Don\'t apply pressure to the eyeball', 'Don\'t use eye drops unless instructed by a doctor'],
    },
    {
        id: 'poisoning',
        title: 'Poisoning & Overdose',
        icon: '☠️',
        IconComponent: AlertTriangle,
        color: '#9333ea',
        severity: 'critical',
        tagline: 'Don\'t induce vomiting — call poison control.',
        timeWindow: 'Immediately',
        tags: ['poison', 'overdose', 'toxic', 'ingestion', 'chemical'],
        steps: [
            { title: 'Call Emergency (102)', detail: 'Call immediately. Have the poison container or substance name ready — this is critical for treatment.' },
            { title: 'Identify the Substance', detail: 'Try to identify what was ingested, how much, and when. Check for containers, pill bottles, or plants.' },
            { title: 'Do NOT Induce Vomiting', detail: 'Unless specifically told to by a medical professional. Some poisons cause more damage if vomited back up.' },
            { title: 'If Unconscious', detail: 'Place them in the recovery position (on their side). Monitor breathing continuously. Begin CPR if they stop breathing.' },
            { title: 'Bring the Substance', detail: 'Take the container, remaining pills, or plant sample to the hospital — this helps doctors treat effectively.' },
        ],
        doList: ['Call 102 or poison control immediately', 'Identify the substance and amount', 'Bring the container to the hospital', 'Place unconscious persons on their side'],
        dontList: ['Do NOT induce vomiting unless instructed', 'Don\'t give milk or activated charcoal without medical advice', 'Don\'t wait for symptoms to appear before calling for help'],
    },
];

const SEVERITY_MAP = {
    critical: { label: 'CRITICAL', bg: '#fef2f2', color: '#dc2626', border: '#fecaca' },
    high: { label: 'HIGH', bg: '#fff7ed', color: '#ea580c', border: '#fed7aa' },
    moderate: { label: 'MODERATE', bg: '#fefce8', color: '#ca8a04', border: '#fef08a' },
};

export default function FirstAid() {
    const [search, setSearch] = useState('');
    const [activeGuide, setActiveGuide] = useState(null);
    const [completedSteps, setCompletedSteps] = useState({});
    const [filterSeverity, setFilterSeverity] = useState('all');
    const modalRef = useRef(null);

    const filtered = FIRST_AID_DATA.filter(item => {
        const q = search.toLowerCase();
        const matchesSearch = !q || item.title.toLowerCase().includes(q) || item.tags.some(t => t.includes(q));
        const matchesSeverity = filterSeverity === 'all' || item.severity === filterSeverity;
        return matchesSearch && matchesSeverity;
    });

    function openGuide(item) {
        setActiveGuide(item);
        setCompletedSteps({});
    }

    function toggleStep(idx) {
        setCompletedSteps(prev => ({ ...prev, [idx]: !prev[idx] }));
    }

    function closeGuide() {
        setActiveGuide(null);
        setCompletedSteps({});
    }

    // Close modal on ESC
    useEffect(() => {
        const handleKey = (e) => { if (e.key === 'Escape') closeGuide(); };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, []);

    const completedCount = Object.values(completedSteps).filter(Boolean).length;

    return (
        <div className="firstaid-page">
            {/* Header */}
            <div className="fa-header">
                <div className="fa-header-text">
                    <h1>🚑 <span className="gradient-text">Emergency First Aid Guide</span></h1>
                    <p>Step-by-step lifesaving instructions — know what to do when every second counts</p>
                </div>
                <a href="tel:102" className="emergency-call-btn">
                    <Phone size={20} />
                    <span>Call Ambulance (102)</span>
                </a>
            </div>

            {/* Quick Disclaimer */}
            <div className="fa-disclaimer">
                <AlertTriangle size={16} />
                <span><strong>Disclaimer:</strong> This guide provides general first aid information only. Always call emergency services (102) for serious injuries. This is NOT a substitute for professional medical training.</span>
            </div>

            {/* Search + Filter */}
            <div className="fa-toolbar">
                <div className="fa-search">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search emergencies... (e.g., burn, choking, snake bite)"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                    {search && <button onClick={() => setSearch('')}><X size={16} /></button>}
                </div>
                <div className="fa-filters">
                    {['all', 'critical', 'high', 'moderate'].map(s => (
                        <button key={s}
                            className={`fa-filter-btn ${filterSeverity === s ? 'active' : ''} ${s}`}
                            onClick={() => setFilterSeverity(s)}
                        >
                            {s === 'all' ? 'All' : SEVERITY_MAP[s].label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Cards Grid */}
            <div className="fa-grid">
                {filtered.length === 0 ? (
                    <div className="fa-empty">No emergencies match your search. Try different keywords.</div>
                ) : (
                    filtered.map(item => {
                        const sev = SEVERITY_MAP[item.severity];
                        return (
                            <div key={item.id} className="fa-card" onClick={() => openGuide(item)}
                                style={{ borderLeftColor: item.color }}>
                                <div className="fa-card-top">
                                    <div className="fa-card-icon" style={{ background: item.color + '15', color: item.color }}>
                                        {item.icon}
                                    </div>
                                    <span className="fa-severity-badge" style={{ background: sev.bg, color: sev.color, borderColor: sev.border }}>
                                        {sev.label}
                                    </span>
                                </div>
                                <h3>{item.title}</h3>
                                <p className="fa-tagline">{item.tagline}</p>
                                <div className="fa-card-meta">
                                    <Clock size={13} />
                                    <span>{item.timeWindow}</span>
                                </div>
                                <div className="fa-card-steps-count">
                                    {item.steps.length} steps <ChevronRight size={14} />
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Detail Modal / Guide */}
            {activeGuide && (
                <div className="fa-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) closeGuide(); }}>
                    <div className="fa-modal" ref={modalRef}>
                        {/* Modal header */}
                        <div className="fa-modal-header" style={{ background: activeGuide.color }}>
                            <div className="fa-modal-icon">{activeGuide.icon}</div>
                            <div>
                                <h2>{activeGuide.title}</h2>
                                <p>{activeGuide.tagline}</p>
                            </div>
                            <button className="fa-modal-close" onClick={closeGuide}><X size={20} /></button>
                        </div>

                        {/* Time + Severity */}
                        <div className="fa-modal-badges">
                            <span className="fa-time-badge"><Clock size={14} /> Critical Window: <strong>{activeGuide.timeWindow}</strong></span>
                            <span className="fa-sev-badge" style={{
                                background: SEVERITY_MAP[activeGuide.severity].bg,
                                color: SEVERITY_MAP[activeGuide.severity].color,
                            }}>
                                {SEVERITY_MAP[activeGuide.severity].label} SEVERITY
                            </span>
                        </div>

                        {/* Progress Bar */}
                        <div className="fa-progress-section">
                            <div className="fa-progress-label">
                                Progress: {completedCount} / {activeGuide.steps.length} steps
                            </div>
                            <div className="fa-progress-bar">
                                <div className="fa-progress-fill" style={{
                                    width: `${(completedCount / activeGuide.steps.length) * 100}%`,
                                    background: activeGuide.color
                                }} />
                            </div>
                        </div>

                        {/* Steps */}
                        <div className="fa-steps">
                            {activeGuide.steps.map((step, idx) => (
                                <div key={idx}
                                    className={`fa-step ${completedSteps[idx] ? 'completed' : ''}`}
                                    onClick={() => toggleStep(idx)}
                                >
                                    <div className="fa-step-num" style={{
                                        background: completedSteps[idx] ? '#22c55e' : activeGuide.color,
                                    }}>
                                        {completedSteps[idx] ? '✓' : idx + 1}
                                    </div>
                                    <div className="fa-step-content">
                                        <h4>{step.title}</h4>
                                        <p>{step.detail}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Do / Don't */}
                        <div className="fa-dodont">
                            <div className="fa-do-card">
                                <h4>✅ DO</h4>
                                <ul>{activeGuide.doList.map((d, i) => <li key={i}>{d}</li>)}</ul>
                            </div>
                            <div className="fa-dont-card">
                                <h4>❌ DON'T</h4>
                                <ul>{activeGuide.dontList.map((d, i) => <li key={i}>{d}</li>)}</ul>
                            </div>
                        </div>

                        {/* Emergency Button */}
                        <a href="tel:102" className="fa-modal-emergency">
                            <Phone size={20} /> Call Ambulance Now (102)
                        </a>
                    </div>
                </div>
            )}

            {/* Floating Emergency Button */}
            <a href="tel:102" className="fa-float-btn">
                <Phone size={20} /> <span>102</span>
            </a>

            <style jsx>{`
        .firstaid-page { padding: 40px 60px; max-width: 1400px; margin: 0 auto; }

        .fa-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 16px; }
        .fa-header h1 { font-family: var(--font-display); font-size: 2rem; font-weight: 800; display: flex; align-items: center; gap: 12px; }
        .fa-header p { color: var(--text-secondary); margin-top: 4px; }
        .emergency-call-btn {
          display: flex; align-items: center; gap: 10px; padding: 14px 28px; border-radius: 16px;
          background: #dc2626; color: white; font-weight: 700; font-size: 16px;
          text-decoration: none; animation: emergencyPulse 2s infinite;
          box-shadow: 0 6px 24px rgba(220,38,38,0.35);
        }
        @keyframes emergencyPulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.03); } }

        .fa-disclaimer {
          display: flex; align-items: flex-start; gap: 10px; padding: 14px 20px;
          background: #fffbeb; border: 1px solid #fef08a; border-radius: 14px;
          color: #92400e; font-size: 13px; line-height: 1.5; margin-bottom: 24px;
        }
        .fa-disclaimer svg { flex-shrink: 0; margin-top: 2px; }

        .fa-toolbar { display: flex; gap: 16px; margin-bottom: 30px; flex-wrap: wrap; align-items: center; }
        .fa-search {
          display: flex; align-items: center; gap: 10px; padding: 12px 18px;
          border-radius: 14px; border: 1px solid #e2e8f0; background: white;
          flex: 1; min-width: 280px;
        }
        .fa-search svg { color: var(--text-muted); flex-shrink: 0; }
        .fa-search input { border: none; outline: none; font-size: 14px; width: 100%; }
        .fa-search button { background: none; border: none; cursor: pointer; color: var(--text-muted); padding: 2px; }
        .fa-filters { display: flex; gap: 8px; }
        .fa-filter-btn {
          padding: 8px 16px; border-radius: 10px; border: 1px solid #e2e8f0;
          background: white; font-size: 12px; font-weight: 700; cursor: pointer;
          text-transform: uppercase; letter-spacing: 0.5px; transition: all 0.2s;
        }
        .fa-filter-btn.active.all { background: var(--blue); color: white; border-color: var(--blue); }
        .fa-filter-btn.active.critical { background: #dc2626; color: white; border-color: #dc2626; }
        .fa-filter-btn.active.high { background: #ea580c; color: white; border-color: #ea580c; }
        .fa-filter-btn.active.moderate { background: #ca8a04; color: white; border-color: #ca8a04; }

        .fa-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; }
        .fa-empty { grid-column: 1 / -1; text-align: center; padding: 60px; color: var(--text-secondary); font-size: 16px; }
        .fa-card {
          background: white; border: 1px solid #f0f4f8; border-left: 5px solid; border-radius: 18px;
          padding: 24px; cursor: pointer; transition: all 0.25s;
          box-shadow: 0 4px 12px rgba(0,0,0,0.03);
        }
        .fa-card:hover { transform: translateY(-5px); box-shadow: 0 12px 32px rgba(0,0,0,0.08); }
        .fa-card-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
        .fa-card-icon { width: 52px; height: 52px; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 26px; }
        .fa-severity-badge {
          padding: 4px 12px; border-radius: 8px; font-size: 10px; font-weight: 800;
          letter-spacing: 0.5px; border: 1px solid;
        }
        .fa-card h3 { font-size: 1.1rem; font-weight: 700; margin-bottom: 6px; }
        .fa-tagline { font-size: 13px; color: var(--text-secondary); margin-bottom: 12px; line-height: 1.5; }
        .fa-card-meta { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--text-muted); margin-bottom: 10px; }
        .fa-card-steps-count {
          display: flex; align-items: center; gap: 4px; font-size: 13px; font-weight: 600; color: var(--blue);
        }

        /* ── Modal ── */
        .fa-modal-overlay {
          position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 9999;
          display: flex; align-items: center; justify-content: center; padding: 20px;
          backdrop-filter: blur(4px);
        }
        .fa-modal {
          background: white; border-radius: 24px; max-width: 680px; width: 100%;
          max-height: 90vh; overflow-y: auto; animation: slideUp 0.3s ease-out;
        }
        @keyframes slideUp { from { transform: translateY(30px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }

        .fa-modal-header {
          padding: 28px 30px; color: white; border-radius: 24px 24px 0 0;
          display: flex; align-items: center; gap: 16px; position: relative;
        }
        .fa-modal-icon { font-size: 44px; }
        .fa-modal-header h2 { font-size: 1.4rem; font-weight: 800; }
        .fa-modal-header p { font-size: 14px; opacity: 0.85; }
        .fa-modal-close {
          position: absolute; right: 20px; top: 20px; width: 36px; height: 36px;
          border-radius: 50%; background: rgba(255,255,255,0.2); color: white;
          display: flex; align-items: center; justify-content: center; cursor: pointer;
          border: none; transition: all 0.2s;
        }
        .fa-modal-close:hover { background: rgba(255,255,255,0.4); }

        .fa-modal-badges { display: flex; gap: 10px; padding: 16px 30px; flex-wrap: wrap; }
        .fa-time-badge, .fa-sev-badge {
          display: flex; align-items: center; gap: 6px; padding: 6px 14px;
          border-radius: 10px; font-size: 13px;
        }
        .fa-time-badge { background: #eff6ff; color: var(--blue); }
        .fa-sev-badge { font-weight: 700; font-size: 11px; letter-spacing: 0.5px; }

        .fa-progress-section { padding: 0 30px 16px; }
        .fa-progress-label { font-size: 13px; font-weight: 600; color: var(--text-secondary); margin-bottom: 8px; }
        .fa-progress-bar { height: 8px; background: #f0f4f8; border-radius: 99px; overflow: hidden; }
        .fa-progress-fill { height: 100%; border-radius: 99px; transition: width 0.4s ease; }

        .fa-steps { padding: 0 30px 20px; }
        .fa-step {
          display: flex; gap: 14px; padding: 16px; margin-bottom: 10px;
          border-radius: 14px; border: 1px solid #f0f4f8; cursor: pointer;
          transition: all 0.2s;
        }
        .fa-step:hover { background: #f9fbfd; }
        .fa-step.completed { background: #f0fdf4; border-color: #dcfce7; }
        .fa-step.completed h4 { text-decoration: line-through; opacity: 0.6; }
        .fa-step-num {
          width: 36px; height: 36px; border-radius: 50%; color: white; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          font-weight: 800; font-size: 15px;
        }
        .fa-step-content h4 { font-size: 15px; font-weight: 700; margin-bottom: 4px; }
        .fa-step-content p { font-size: 13px; color: var(--text-secondary); line-height: 1.6; }

        .fa-dodont { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; padding: 0 30px 20px; }
        .fa-do-card, .fa-dont-card { padding: 18px; border-radius: 14px; }
        .fa-do-card { background: #f0fdf4; border: 1px solid #dcfce7; }
        .fa-dont-card { background: #fef2f2; border: 1px solid #fecaca; }
        .fa-do-card h4 { color: #16a34a; margin-bottom: 10px; font-size: 15px; }
        .fa-dont-card h4 { color: #dc2626; margin-bottom: 10px; font-size: 15px; }
        .fa-dodont ul { padding-left: 18px; }
        .fa-dodont li { font-size: 13px; margin-bottom: 5px; line-height: 1.5; }
        .fa-do-card li { color: #15803d; }
        .fa-dont-card li { color: #991b1b; }

        .fa-modal-emergency {
          display: flex; align-items: center; justify-content: center; gap: 10px;
          margin: 0 30px 30px; padding: 18px; border-radius: 16px;
          background: #dc2626; color: white; font-weight: 700; font-size: 16px;
          text-decoration: none; animation: emergencyPulse 2s infinite;
        }

        /* Floating Button */
        .fa-float-btn {
          position: fixed; bottom: 30px; left: 30px; z-index: 1000;
          display: flex; align-items: center; gap: 8px; padding: 16px 24px;
          background: #dc2626; color: white; border-radius: 99px;
          font-weight: 800; font-size: 18px; text-decoration: none;
          box-shadow: 0 8px 30px rgba(220,38,38,0.4);
          animation: emergencyPulse 2s infinite;
        }

        @media (max-width: 900px) {
          .firstaid-page { padding: 20px; }
          .fa-header { flex-direction: column; align-items: flex-start; }
          .fa-grid { grid-template-columns: 1fr; }
          .fa-dodont { grid-template-columns: 1fr; }
          .fa-modal { max-height: 95vh; margin: 10px; }
        }
      `}</style>
        </div>
    );
}
