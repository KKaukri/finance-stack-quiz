import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import './index.css';

// ─── Questions ────────────────────────────────────────────────────────────────

interface Option {
  label: string;
  score: number; // 0 = worst, 3 = best
  tag: string;
}

interface Question {
  id: string;
  question: string;
  context?: string;
  options: Option[];
}

const QUESTIONS: Question[] = [
  {
    id: 'close',
    question: 'How long does your month-end close take?',
    context: 'Industry median is 6–8 days. Top 25% close in 4 days or fewer.',
    options: [
      { label: '1–3 days',  score: 3, tag: 'Fast close' },
      { label: '4–5 days',  score: 2, tag: 'Near best practice' },
      { label: '6–8 days',  score: 1, tag: 'Room to improve' },
      { label: '9+ days',   score: 0, tag: 'Significant lag' },
    ],
  },
  {
    id: 'reporting',
    question: 'How do you primarily create financial reports?',
    context: 'This single factor predicts 60% of a team\'s automation maturity.',
    options: [
      { label: 'Automated dashboards — data pulls itself', score: 3, tag: 'Best practice' },
      { label: 'Mix of automation and manual checks',      score: 2, tag: 'Hybrid' },
      { label: 'Mostly Excel, updated manually',           score: 1, tag: 'Manual-heavy' },
      { label: 'ERP exports + heavy manual work',          score: 0, tag: 'High risk' },
    ],
  },
  {
    id: 'visibility',
    question: 'How quickly can you answer "What\'s our cash position right now?"',
    context: 'Real-time visibility is the #1 CFO request — and the hardest to deliver without automation.',
    options: [
      { label: 'Instantly — live dashboard',       score: 3, tag: 'Real-time' },
      { label: 'Within a few hours',               score: 2, tag: 'Same day' },
      { label: 'By end of day, after manual work', score: 1, tag: 'Delayed' },
      { label: 'Takes 1–2 days to compile',        score: 0, tag: 'Blind spot' },
    ],
  },
  {
    id: 'manual',
    question: 'How much of your team\'s time goes to manual data tasks each week?',
    context: 'Finance teams waste an average of 15h/person/week on manual work that could be automated.',
    options: [
      { label: 'Under 5 hours',   score: 3, tag: 'Efficient' },
      { label: '5–10 hours',      score: 2, tag: 'Moderate' },
      { label: '10–20 hours',     score: 1, tag: 'High' },
      { label: 'More than 20 hours', score: 0, tag: 'Critical' },
    ],
  },
  {
    id: 'systems',
    question: 'How connected are your finance systems (ERP, banking, payroll)?',
    context: 'Data silos are the root cause of 80% of manual work in finance.',
    options: [
      { label: 'All integrated — data flows automatically', score: 3, tag: 'Connected' },
      { label: 'Mostly connected, a few manual bridges',    score: 2, tag: 'Nearly there' },
      { label: 'Partially connected, lots of exports',      score: 1, tag: 'Fragmented' },
      { label: 'Separate systems, manual data entry',       score: 0, tag: 'Siloed' },
    ],
  },
];

// ─── Results ──────────────────────────────────────────────────────────────────

interface Result {
  label: string;
  color: string;
  emoji: string;
  headline: string;
  body: string;
  cta: string;
}

function getResult(total: number): Result {
  const max = QUESTIONS.length * 3; // 15
  const pct = total / max;

  if (pct >= 0.8) return {
    label: 'Finance Leader',
    color: '#22c55e',
    emoji: '🏆',
    headline: 'Your finance stack is ahead of the curve.',
    body: 'You have real-time visibility, fast closes, and high automation. You\'re in the top 20% of finance teams. The full assessment will show you the remaining gaps and how to reach true best-in-class.',
    cta: 'See your full score',
  };
  if (pct >= 0.6) return {
    label: 'Established',
    color: '#1F8FFF',
    emoji: '📈',
    headline: 'Solid foundation — with clear wins on the table.',
    body: 'You\'ve done the basics well, but there are 2–3 specific areas where peers in your industry are pulling ahead. The full assessment will pinpoint exactly where your hours are going.',
    cta: 'Find your biggest opportunity',
  };
  if (pct >= 0.4) return {
    label: 'Developing',
    color: '#FFAD0A',
    emoji: '⚡',
    headline: 'You\'re leaving significant time and money on the table.',
    body: 'Manual work is costing your team more than you realize. Based on your answers, there are high-impact, quick-win improvements available. The full assessment quantifies the exact dollar amount.',
    cta: 'See what it\'s costing you',
  };
  return {
    label: 'Needs Attention',
    color: '#ef4444',
    emoji: '🚨',
    headline: 'Your finance stack has critical gaps.',
    body: 'Multiple systems are working against your team right now — slowing close times, creating errors, and burning hours. The full assessment will build you a prioritized 30-day action plan.',
    cta: 'Get your action plan',
  };
}

// ─── Progress dots ────────────────────────────────────────────────────────────

function ProgressDots({ current, total }: { current: number; total: number }) {
  return (
    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '32px' }}>
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} style={{
          width: i === current ? 24 : 8,
          height: 8,
          borderRadius: 999,
          background: i < current ? '#1F8FFF' : i === current ? '#FFAD0A' : 'rgba(255,255,255,0.15)',
          transition: 'all 0.3s ease',
        }} />
      ))}
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [step, setStep] = useState<'intro' | 'quiz' | 'result'>('intro');
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);

  const totalScore = answers.reduce((s, a) => s + a, 0);
  const result = getResult(totalScore);

  const card: React.CSSProperties = {
    background: 'rgba(10,22,40,0.75)',
    backdropFilter: 'blur(12px)',
    borderRadius: '20px',
    border: '1px solid rgba(255,255,255,0.1)',
    padding: '32px 28px',
  };

  const handleSelect = (score: number) => {
    setSelected(score);
    setTimeout(() => {
      const newAnswers = [...answers, score];
      setAnswers(newAnswers);
      setSelected(null);
      if (current + 1 < QUESTIONS.length) {
        setCurrent(current + 1);
      } else {
        setStep('result');
      }
    }, 380);
  };

  const restart = () => {
    setStep('intro');
    setCurrent(0);
    setAnswers([]);
    setSelected(null);
  };

  const q = QUESTIONS[current];

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(to bottom, #02183E, #103169)', fontFamily: 'system-ui, -apple-system, sans-serif', position: 'relative' }}>
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', backgroundImage: 'radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)', backgroundSize: '28px 28px' }} />

      <div style={{ position: 'relative', zIndex: 10, maxWidth: '600px', margin: '0 auto', padding: '48px 24px' }}>
        <AnimatePresence mode="wait">

          {/* ── Intro ── */}
          {step === 'intro' && (
            <motion.div key="intro" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}>
              <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                <div style={{ display: 'inline-flex', padding: '6px 12px', borderRadius: '999px', fontSize: '11px', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '20px', background: 'rgba(255,173,10,0.15)', color: '#FFAD0A', border: '1px solid rgba(255,173,10,0.3)' }}>
                  5 QUESTIONS · 60 SECONDS
                </div>
                <h1 style={{ fontSize: 'clamp(1.75rem, 5vw, 2.4rem)', fontWeight: 800, color: '#fff', lineHeight: 1.15, marginBottom: '16px' }}>
                  Is your finance stack holding your team back?
                </h1>
                <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.6)', maxWidth: '400px', margin: '0 auto', lineHeight: 1.6 }}>
                  5 quick questions. Instant result. Find out if your tools are helping or hurting.
                </p>
              </div>

              <div style={card}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '28px' }}>
                  {['Close time vs. your industry peers', 'How much manual work your team does', 'Whether your systems are working for or against you'].map(item => (
                    <div key={item} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'rgba(31,143,255,0.2)', border: '1px solid rgba(31,143,255,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Check style={{ width: 11, height: 11, color: '#1F8FFF' }} />
                      </div>
                      <span style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.75)' }}>{item}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setStep('quiz')}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '14px 24px', borderRadius: '12px', fontWeight: 700, fontSize: '1rem', color: '#fff', background: '#1F8FFF' }}
                >
                  Start the quiz <ArrowRight style={{ width: 18, height: 18 }} />
                </button>
              </div>
            </motion.div>
          )}

          {/* ── Quiz ── */}
          {step === 'quiz' && (
            <motion.div key={`q-${current}`} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.22 }}>
              <ProgressDots current={current} total={QUESTIONS.length} />

              <div style={{ ...card }}>
                {/* Question number */}
                <p style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '10px' }}>
                  Question {current + 1} of {QUESTIONS.length}
                </p>

                {/* Question */}
                <h2 style={{ fontSize: 'clamp(1.1rem, 3vw, 1.4rem)', fontWeight: 700, color: '#fff', lineHeight: 1.35, marginBottom: '10px' }}>
                  {q.question}
                </h2>
                {q.context && (
                  <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', marginBottom: '24px', lineHeight: 1.5 }}>
                    💡 {q.context}
                  </p>
                )}

                {/* Options */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {q.options.map((opt, i) => {
                    const isSelected = selected === opt.score && answers.length === current;
                    return (
                      <motion.button
                        key={i}
                        onClick={() => selected === null && handleSelect(opt.score)}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '14px 16px',
                          borderRadius: '12px',
                          border: `1px solid ${isSelected ? '#1F8FFF' : 'rgba(255,255,255,0.1)'}`,
                          background: isSelected ? 'rgba(31,143,255,0.15)' : 'rgba(255,255,255,0.04)',
                          color: '#fff',
                          fontSize: '0.9rem',
                          fontWeight: 500,
                          textAlign: 'left',
                          cursor: selected !== null ? 'default' : 'pointer',
                          transition: 'all 0.15s',
                        }}
                      >
                        <span>{opt.label}</span>
                        <span style={{ fontSize: '10px', fontWeight: 700, padding: '3px 8px', borderRadius: '999px', background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.45)', flexShrink: 0, marginLeft: '12px' }}>
                          {opt.tag}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* ── Result ── */}
          {step === 'result' && (
            <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
              {/* Score card */}
              <div style={{ ...card, textAlign: 'center', marginBottom: '16px' }}>
                <div style={{ fontSize: '3rem', marginBottom: '12px' }}>{result.emoji}</div>
                <div style={{ display: 'inline-flex', padding: '5px 14px', borderRadius: '999px', fontSize: '12px', fontWeight: 700, marginBottom: '16px', background: `${result.color}20`, color: result.color, border: `1px solid ${result.color}40` }}>
                  {result.label}
                </div>
                <h2 style={{ fontSize: 'clamp(1.2rem, 3.5vw, 1.6rem)', fontWeight: 800, color: '#fff', lineHeight: 1.3, marginBottom: '14px' }}>
                  {result.headline}
                </h2>
                <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.6)', lineHeight: 1.65, marginBottom: '24px' }}>
                  {result.body}
                </p>

                {/* Score breakdown */}
                <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '12px', padding: '14px 16px', marginBottom: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>YOUR SCORE</span>
                    <span style={{ fontSize: '1.1rem', fontWeight: 800, color: result.color }}>{totalScore} / {QUESTIONS.length * 3}</span>
                  </div>
                  <div style={{ height: 8, borderRadius: 999, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(totalScore / (QUESTIONS.length * 3)) * 100}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut', delay: 0.3 }}
                      style={{ height: '100%', borderRadius: 999, background: result.color }}
                    />
                  </div>
                </div>

                <a
                  href="https://www.keboola.com/fi-assessment"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '14px 28px', borderRadius: '12px', fontWeight: 700, fontSize: '0.95rem', color: '#fff', background: '#1F8FFF', textDecoration: 'none', marginBottom: '12px', width: '100%', justifyContent: 'center' }}
                >
                  {result.cta} — full assessment <ArrowRight style={{ width: 18, height: 18 }} />
                </a>

                <button
                  onClick={restart}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'rgba(255,255,255,0.3)', padding: '8px' }}
                  onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.6)')}
                  onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.3)')}
                >
                  <RotateCcw style={{ width: 13, height: 13 }} /> Retake quiz
                </button>
              </div>

              <p style={{ textAlign: 'center', fontSize: '11px', color: 'rgba(255,255,255,0.2)' }}>
                Based on APQC, Gartner & Deloitte benchmarks · Built by Keboola
              </p>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
