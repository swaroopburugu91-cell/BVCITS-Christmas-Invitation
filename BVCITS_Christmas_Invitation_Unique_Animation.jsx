import React, { useState, useEffect, useRef } from 'react';
import {
  User,
  GraduationCap,
  Crown,
  ChevronDown,
  ArrowLeft,
  Settings,
  Volume2,
  VolumeX,
  Copy,
  PartyPopper,
  CheckCircle2,
  Sparkles,
  Calendar,
  Clock,
  MapPin
} from 'lucide-react';

// ---------- Default Event Configuration ----------
const DEFAULT_EVENT = {
  isoDateTime: '2026-12-22T14:00',
  venue: 'BVCITS Main Auditorium / Campus Grounds, Amalapuram'
};

const DEPARTMENTS = [
  'ALL DEPARTMENTS',
  'CSE',
  'CAD & ML',
  'ECE',
  'EEE',
  'CIVIL',
  'IT',
  'MBA',
  'MCA',
  'BBA',
  'BCA',
  'DIPLOMA'
];

// ---------- Role Content Definitions ----------
const ROLE_DATA = {
  hod: {
    title: 'HODs',
    cardBadge: 'Guest of Honor',
    badgeText: 'Guest of Honor • Heads of All Departments',
    badgeClass: 'bg-amber-400/20 text-amber-200 border-amber-400/50',
    cardBg: 'bg-gradient-to-br from-[#4d0f1a]/90 via-[#2d0a12]/90 to-[#14070a]/95 border-amber-500/45',
    iconBg: 'from-[#f8e3a3] to-[#9e7b18] text-[#4d0f1a]',
    inviteBg: 'linear-gradient(155deg, rgba(77, 15, 26, 0.88), rgba(20, 7, 10, 0.94))',
    shortDesc:
      'Heads of All Departments — a royal invitation honoring your leadership and inviting you to grace our college-wide celebration.',
    cta: 'Open HOD Invite',
    greeting: (name) => (name ? `Respected ${name}` : 'Respected Head of the Department'),
    subtitle: 'We humbly request the honor of your gracious presence',
    body: 'Your visionary leadership, constant encouragement, and unwavering dedication have united and guided our entire BVCITS campus to remarkable heights this year. Across every department, we would be deeply honored to welcome you as our Guest of Honor to light the ceremonial Christmas candle, inaugurate the college-wide festivities, and bless all our faculty and students with your inspiring words.',
    highlights: [
      'Ceremonial Candle & Tree Lighting',
      'Guest of Honor Address & Blessing',
      'Reserved Front-Row Seating',
      'All-Campus Fellowship & Refreshments'
    ],
    footerNote:
      'With highest regards and warm Christmas wishes — Faculty & Students, BVCITS Amalapuram',
    sharePrefix:
      'Respected Sir/Madam, you are cordially invited as a Guest of Honor to the BVCITS College-Wide Christmas Celebration 2026 (All Departments) in Amalapuram!'
  },
  faculty: {
    title: 'Lecturers & Faculty',
    cardBadge: 'Esteemed Educators',
    badgeText: 'Esteemed Educators • All Departments',
    badgeClass: 'bg-emerald-400/15 text-emerald-200 border-emerald-400/40',
    cardBg: 'bg-gradient-to-br from-[#0e4a38]/90 via-[#082e23]/90 to-[#041812]/95 border-amber-500/40',
    iconBg: 'from-emerald-300 to-emerald-600 text-[#06261d]',
    inviteBg: 'linear-gradient(155deg, rgba(14, 74, 56, 0.86), rgba(4, 24, 18, 0.94))',
    shortDesc:
      'Faculty Members Across All Departments — join us for cake cutting, Secret Santa exchange, and campus-wide fellowship.',
    cta: 'Open Faculty Invite',
    greeting: (name) => (name ? `Dear ${name}` : 'Dear Esteemed Faculty'),
    subtitle: 'Thank you for inspiring minds across our campus all year long',
    body: 'This Christmas, the entire BVCITS family pauses to express our heartfelt gratitude for your mentorship, patience, and passion across all departments. Please join colleagues from every branch for an afternoon filled with warmth, laughter, cake cutting, our cheerful Secret Santa gift exchange, and delightful fellowship refreshments as we celebrate the season together!',
    highlights: [
      'Ceremonial Cake Cutting',
      'Faculty Secret Santa Exchange',
      'All-Department Fellowship & Treats',
      'Dress Code: Festive Semi-Formal'
    ],
    footerNote: 'Warmest season’s greetings to you and your loved ones — BVCITS Amalapuram',
    sharePrefix:
      'Dear Faculty, you are warmly invited to the BVCITS College-Wide Christmas Celebration 2026 (All Departments) in Amalapuram!'
  },
  student: {
    title: 'Students',
    cardBadge: 'Campus Celebration',
    badgeText: 'All Branches & Years • Campus Celebration',
    badgeClass: 'bg-rose-400/20 text-rose-100 border-rose-300/45',
    cardBg: 'bg-gradient-to-br from-[#7e1b29]/90 via-[#153e31]/90 to-[#0a231c]/95 border-rose-300/35',
    iconBg: 'from-rose-300 to-[#8e1b2e] text-white',
    inviteBg: 'linear-gradient(155deg, rgba(112, 23, 36, 0.85), rgba(13, 52, 40, 0.92))',
    shortDesc:
      'All Branches & Years — get ready for games, music, tree decorating, Secret Santa gifts, photo booth, and festive treats!',
    cta: 'Open Student Invite',
    greeting: (name) => (name ? `Hey ${name}!` : 'Dear BVCITS Stars!'),
    subtitle: 'Get ready for the jolliest all-campus afternoon of the year',
    body: 'Put away the assignments for a little while—it’s time to deck the halls! Students from every branch and year are invited to celebrate Christmas 2026 together as one BVCITS family. We’ve lined up live music, exciting games, Christmas tree decorating, a fun Secret Santa gift exchange, a festive photo booth, and plenty of delicious holiday treats!',
    highlights: [
      'Dress Code: Red, Green & White Festive Attire',
      'Music, Games & Photo Booth',
      'Tree Decorating & Secret Santa',
      'Festive Treats & Surprises'
    ],
    footerNote:
      'Can’t wait to see you there! — BVCITS Student Organizing Committee, Amalapuram',
    sharePrefix:
      'Hey everyone! Join us for the BVCITS College-Wide Christmas Celebration 2026 (All Departments) in Amalapuram — music, games, Secret Santa & treats!'
  }
};

// ---------- Snowfall Canvas Component ----------
function SnowCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let snowflakes = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      snowflakes = [];
      const count = Math.min(90, Math.floor(window.innerWidth / 16));
      for (let i = 0; i < count; i++) {
        snowflakes.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          r: 1 + Math.random() * 2.8,
          speedY: 0.4 + Math.random() * 1.1,
          speedX: (Math.random() - 0.5) * 0.4,
          alpha: 0.3 + Math.random() * 0.55
        });
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const f of snowflakes) {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 250, 235, ${f.alpha})`;
        ctx.fill();

        f.y += f.speedY;
        f.x += f.speedX;
        if (f.y > canvas.height + 5) {
          f.y = -5;
          f.x = Math.random() * canvas.width;
        }
        if (f.x > canvas.width + 5) f.x = -5;
        if (f.x < -5) f.x = canvas.width + 5;
      }
      animId = requestAnimationFrame(animate);
    };

    resize();
    animate();
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-[1]"
    />
  );
}

// ---------- Main App Component ----------
export default function App() {
  const [view, setView] = useState('landing'); // 'landing' | 'envelope' | 'invitation'
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [currentRole, setCurrentRole] = useState('hod');
  const [selectedRole, setSelectedRole] = useState('');
  const [guestName, setGuestName] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [eventConfig, setEventConfig] = useState({ ...DEFAULT_EVENT });
  const [eventConfigUnavailable, setEventConfigUnavailable] = useState(false);
  const [countdown, setCountdown] = useState({ days: '00', hours: '00', mins: '00', secs: '00' });
  const [rsvpMap, setRsvpMap] = useState(() => {
    try {
      return {
        hod: localStorage.getItem('bvcits_xmas_rsvp_hod') === 'true',
        faculty: localStorage.getItem('bvcits_xmas_rsvp_faculty') === 'true',
        student: localStorage.getItem('bvcits_xmas_rsvp_student') === 'true'
      };
    } catch {
      return { hod: false, faculty: false, student: false };
    }
  });
  const [musicOn, setMusicOn] = useState(false);
  const [toast, setToast] = useState(null);
  const [magicReveal, setMagicReveal] = useState(false);

  const audioCtxRef = useRef(null);
  const musicTimerRef = useRef(null);
  const toastTimerRef = useRef(null);

  // Inject fonts and custom animations once
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href =
      'https://fonts.googleapis.com/css2?family=Great+Vibes&family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;1,400&display=swap';
    document.head.appendChild(link);
    return () => {
      document.head.removeChild(link);
    };
  }, []);

  useEffect(() => {
    const apiBase = (window.BVCITS_API_URL || '').replace(/\/$/, '');
    if (!apiBase || apiBase.includes('REPLACE_WITH_WORKER_URL')) return undefined;
    let active = true;

    fetch(`${apiBase}/api/config`)
      .then(async (response) => {
        if (!response.ok) throw new Error('Unable to load event details.');
        const config = await response.json();
        if (typeof config.isoDateTime !== 'string' || typeof config.venue !== 'string') {
          throw new Error('Invalid event details received.');
        }
        return config;
      })
      .then((config) => {
        if (!active) return;
        setEventConfig(config);
        setEventConfigUnavailable(false);
      })
      .catch(() => {
        if (active) setEventConfigUnavailable(true);
      });

    return () => {
      active = false;
    };
  }, []);

  // Countdown Timer
  useEffect(() => {
    const update = () => {
      const target = new Date(eventConfig.isoDateTime).getTime();
      const diff = Math.max(0, target - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);
      setCountdown({
        days: String(days).padStart(2, '0'),
        hours: String(hours).padStart(2, '0'),
        mins: String(mins).padStart(2, '0'),
        secs: String(secs).padStart(2, '0')
      });
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [eventConfig.isoDateTime]);

  // Cleanup music interval on unmount
  useEffect(() => {
    return () => {
      if (musicTimerRef.current) clearInterval(musicTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2800);
  };

  // Toggle Web Audio API Music-Box Chime
  const toggleMusic = () => {
    if (musicOn) {
      clearInterval(musicTimerRef.current);
      musicTimerRef.current = null;
      setMusicOn(false);
      return;
    }
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      const notes = [659.25, 659.25, 659.25, 0, 659.25, 659.25, 659.25, 0, 659.25, 783.99, 523.25, 587.33, 659.25, 0];
      let step = 0;

      musicTimerRef.current = setInterval(() => {
        const freq = notes[step % notes.length];
        if (freq > 0) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(0.05, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.36);
        }
        step++;
      }, 380);
      setMusicOn(true);
    } catch {
      showToast('Audio not supported in this browser.');
    }
  };

  // Role Selection -> Envelope Animation -> Invitation Card
  const openEnvelope = (role) => {
    setCurrentRole(role);
    setEnvelopeOpen(false);
    setMagicReveal(true);
    setView('envelope');

    // Give the golden constellation time to form before opening the envelope.
    window.setTimeout(() => setEnvelopeOpen(true), 950);
    window.setTimeout(() => {
      setMagicReveal(false);
      setView('invitation');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 2350);
  };

  const backToRoles = () => {
    setView('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Confetti burst on RSVP
  const burstConfetti = (originX, originY) => {
    const colors = ['#f8e3a3', '#d4af37', '#ef476f', '#06d6a0', '#ffffff'];
    for (let i = 0; i < 36; i++) {
      const el = document.createElement('div');
      el.className = 'confetti-piece';
      el.style.left = `${originX}px`;
      el.style.top = `${originY}px`;
      el.style.background = colors[Math.floor(Math.random() * colors.length)];
      const angle = Math.random() * Math.PI * 2;
      const dist = 70 + Math.random() * 140;
      el.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
      el.style.setProperty('--ty', `${Math.sin(angle) * dist - 60}px`);
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1850);
    }
  };

  const handleRsvp = (e) => {
    localStorage.setItem(`bvcits_xmas_rsvp_${currentRole}`, 'true');
    setRsvpMap((prev) => ({ ...prev, [currentRole]: true }));
    burstConfetti(e.clientX, e.clientY);
    showToast('Thank you! Your RSVP is confirmed. See you there! 🎄');
  };

  // Formatted date & time helpers
  const dtObj = new Date(eventConfig.isoDateTime);
  const displayDate = !isNaN(dtObj.getTime())
    ? dtObj.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : 'Dec 22, 2026';
  const displayTime = !isNaN(dtObj.getTime())
    ? dtObj.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }) + ' IST'
    : '2:00 PM IST';

  const copyShareMessage = () => {
    const fullDate = !isNaN(dtObj.getTime())
      ? dtObj.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
      : '22 December 2026';
    const deptLine =
      selectedDept && selectedDept !== 'ALL DEPARTMENTS'
        ? `\n🎓 Department: ${selectedDept}`
        : '\n🎓 Departments: ALL DEPARTMENTS';
    const message = `${ROLE_DATA[currentRole].sharePrefix}\n\n📅 Date: ${fullDate}\n⏰ Time: ${displayTime}\n📍 Venue: ${eventConfig.venue}${deptLine}\n\nWith festive wishes, BVC Institute of Technology & Science (Autonomous), Amalapuram.`;

    const ta = document.createElement('textarea');
    ta.value = message;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Invitation message copied to clipboard!');
    } catch {
      showToast('Unable to copy automatically.');
    }
    ta.remove();
  };

  const roleData = ROLE_DATA[currentRole];
  const isConfirmed = rsvpMap[currentRole];

  return (
    <div
      className="relative min-h-screen text-slate-50 overflow-x-hidden"
      style={{
        fontFamily: "'Inter', sans-serif",
        background: 'radial-gradient(circle at top center, #0e4a38 0%, #06261d 45%, #03120e 100%)',
        minHeight: '100svh'
      }}
    >
      {/* Inline Styles for Custom Keyframes & Effects */}
      <style>{`
        html { -webkit-text-size-adjust: 100%; }
        button, a, input, select {
          -webkit-tap-highlight-color: transparent;
          touch-action: manipulation;
        }

        .font-script { font-family: 'Great Vibes', cursive; }
        .font-serif-title { font-family: 'Playfair Display', serif; }
        .responsive-title {
          font-size: clamp(2.35rem, 10.5vw, 3rem);
          line-height: 1.12;
        }

        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            scroll-behavior: auto !important;
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }

        .glass-panel {
          background: rgba(6, 38, 29, 0.58);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(212, 175, 55, 0.35);
          box-shadow: 0 12px 35px rgba(0, 0, 0, 0.35);
        }

        .text-gold-shimmer {
          background: linear-gradient(90deg, #d4af37 0%, #fff3c4 35%, #d4af37 55%, #f8e3a3 80%, #d4af37 100%);
          background-size: 220% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: shimmer 4.5s linear infinite;
        }
        @keyframes shimmer { to { background-position: 220% center; } }

        .fairy-lights::before {
          content: '';
          position: absolute;
          top: 4px;
          left: -2%;
          right: -2%;
          height: 2px;
          background: rgba(212, 175, 55, 0.35);
        }
        .bulb {
          width: 10px;
          height: 14px;
          margin-top: 6px;
          border-radius: 50% 50% 60% 60%;
          animation: twinkle 2s infinite alternate ease-in-out;
        }
        .bulb:nth-child(4n+1) { background: #ffd166; box-shadow: 0 0 12px #ffd166; animation-delay: 0s; }
        .bulb:nth-child(4n+2) { background: #ef476f; box-shadow: 0 0 12px #ef476f; animation-delay: 0.5s; }
        .bulb:nth-child(4n+3) { background: #06d6a0; box-shadow: 0 0 12px #06d6a0; animation-delay: 1s; }
        .bulb:nth-child(4n)   { background: #fff3c4; box-shadow: 0 0 12px #fff3c4; animation-delay: 1.5s; }
        @keyframes twinkle {
          0% { opacity: 0.45; transform: scale(0.92); }
          100% { opacity: 1; transform: scale(1.12); }
        }

        .role-card {
          transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.32s ease, border-color 0.32s ease;
          box-shadow: 0 14px 32px rgba(0, 0, 0, 0.4);
        }
        .role-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 22px 45px rgba(212, 175, 55, 0.22);
          border-color: rgba(248, 227, 163, 0.85);
        }

        .envelope-wrapper { perspective: 1200px; }
        .envelope-box {
          position: relative;
          width: min(90vw, 420px);
          height: 260px;
          margin: 0 auto;
          border-radius: 16px;
          background: linear-gradient(145deg, #631322 0%, #3a0912 100%);
          border: 2px solid rgba(212, 175, 55, 0.65);
          box-shadow: 0 25px 60px rgba(0, 0, 0, 0.65);
        }
        .envelope-flap {
          position: absolute;
          top: 0; left: 0; width: 100%; height: 55%;
          background: linear-gradient(180deg, #7d1a2c 0%, #4d0f1a 100%);
          clip-path: polygon(0 0, 100% 0, 50% 100%);
          transform-origin: top center;
          transition: transform 0.75s cubic-bezier(0.4, 0, 0.2, 1);
          z-index: 4;
          border-bottom: 1px solid rgba(248, 227, 163, 0.3);
        }
        .envelope-box.open .envelope-flap { transform: rotateX(180deg); z-index: 1; }
        .letter-peek {
          transition: transform 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.2s;
          z-index: 2;
        }
        .envelope-box.open .letter-peek { transform: translateY(-68px); }
        .wax-seal {
          position: absolute;
          top: 44%; left: 50%;
          transform: translate(-50%, -50%);
          width: 64px; height: 64px;
          border-radius: 9999px;
          background: radial-gradient(circle at 30% 30%, #f8e3a3, #b5891b 70%, #6b4e09 100%);
          color: #4d0f1a;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.5);
          z-index: 5;
          transition: opacity 0.35s ease, transform 0.35s ease;
        }
        .envelope-box.open .wax-seal { opacity: 0; transform: translate(-50%, -50%) scale(1.4); pointer-events: none; }

        .confetti-piece {
          position: fixed;
          width: 9px; height: 9px;
          border-radius: 2px;
          pointer-events: none;
          z-index: 999;
          animation: confettiFall 1.8s ease-out forwards;
        }
        @keyframes confettiFall {
          0% { opacity: 1; transform: translate(0, 0) rotate(0deg) scale(1); }
          100% { opacity: 0; transform: translate(var(--tx), var(--ty)) rotate(720deg) scale(0.4); }
        }

        /* Signature reveal: a constellation spirals into a Christmas tree */
        .magic-sky {
          position: fixed; inset: 0; z-index: 60; pointer-events: none;
          display: grid; place-items: center; overflow: hidden;
          background: radial-gradient(ellipse at center, rgba(7, 48, 36, .94), rgba(2, 13, 10, .98));
          animation: skyFade 2.35s ease forwards;
        }
        .magic-orbit {
          position: absolute; width: min(78vw, 520px); aspect-ratio: 1;
          border: 1px solid rgba(248, 227, 163, .22); border-radius: 50%;
          box-shadow: 0 0 55px rgba(212, 175, 55, .12), inset 0 0 55px rgba(212, 175, 55, .08);
          animation: orbitSpin 2.2s ease-in-out both;
        }
        .magic-orbit::before, .magic-orbit::after {
          content: ''; position: absolute; inset: 12%; border: 1px dashed rgba(248,227,163,.25);
          border-radius: 50%; transform: rotate(35deg);
        }
        .magic-orbit::after { inset: 25%; transform: rotate(-28deg); }
        .magic-tree {
          position: relative; width: 190px; height: 250px;
          filter: drop-shadow(0 0 22px rgba(212,175,55,.42));
          animation: treeArrive .9s cubic-bezier(.2,.9,.2,1) both;
        }
        .magic-tree .tier {
          position: absolute; left: 50%; transform: translateX(-50%);
          width: 0; height: 0; border-left: solid transparent; border-right: solid transparent;
          border-bottom: solid #0f7650;
          filter: drop-shadow(0 0 9px rgba(34,197,94,.25));
          animation: tierBloom .75s ease both;
        }
        .magic-tree .tier.one { top: 42px; border-left-width: 42px; border-right-width: 42px; border-bottom-width: 62px; }
        .magic-tree .tier.two { top: 76px; border-left-width: 62px; border-right-width: 62px; border-bottom-width: 82px; animation-delay: .12s; }
        .magic-tree .tier.three { top: 116px; border-left-width: 83px; border-right-width: 83px; border-bottom-width: 100px; animation-delay: .24s; }
        .magic-tree .trunk { position:absolute; top:204px; left:85px; width:20px; height:30px; background:#8b552e; border-radius:3px; }
        .magic-star {
          position:absolute; top:8px; left:50%; transform:translateX(-50%);
          color:#fff0b0; font-size:38px; text-shadow:0 0 12px #f8e3a3, 0 0 32px #d4af37;
          animation:starPulse .7s ease-in-out infinite alternate;
        }
        .magic-copy {
          position:absolute; top:calc(50% + 155px); width:100%; text-align:center;
          color:#f8e3a3; font:600 11px Inter,sans-serif; letter-spacing:.28em;
          text-transform:uppercase; animation:copyGlow 1s ease-in-out infinite alternate;
        }
        .magic-spark {
          position:absolute; width:5px; height:5px; border-radius:50%;
          background:#fff3c4; box-shadow:0 0 12px 3px rgba(248,227,163,.8);
          animation:sparkGather 1.5s ease-in-out both;
        }
        @keyframes skyFade { 0%,72% { opacity:1; } 100% { opacity:0; visibility:hidden; } }
        @keyframes orbitSpin { from { transform:scale(.35) rotate(-80deg); opacity:0; } 35% { opacity:1; } to { transform:scale(1.15) rotate(35deg); opacity:0; } }
        @keyframes treeArrive { from { opacity:0; transform:translateY(35px) scale(.65); } to { opacity:1; transform:translateY(0) scale(1); } }
        @keyframes tierBloom { from { opacity:0; transform:translateX(-50%) scale(.2); } to { opacity:1; transform:translateX(-50%) scale(1); } }
        @keyframes starPulse { from { transform:translateX(-50%) scale(.8) rotate(-12deg); } to { transform:translateX(-50%) scale(1.18) rotate(12deg); } }
        @keyframes copyGlow { from { opacity:.55; } to { opacity:1; } }
        @keyframes sparkGather { 0% { opacity:0; transform:translate(var(--sx),var(--sy)) scale(.2); } 35% { opacity:1; } 100% { opacity:0; transform:translate(0,0) scale(0); } }
        @media (prefers-reduced-motion: reduce) {
          .magic-sky, .magic-orbit, .magic-tree, .magic-tree .tier, .magic-star, .magic-copy, .magic-spark { animation-duration:.01ms !important; }
        }

        .fade-in { animation: fadeIn 0.55s ease forwards; }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Cartoon Santa and reindeer flight */
        .santa-track {
          position: fixed;
          top: 42px;
          left: 0;
          width: 100%;
          height: 190px;
          pointer-events: none;
          z-index: 6;
          overflow: hidden;
        }
        .santa-flight {
          position: absolute;
          left: -520px;
          top: 0;
          width: min(520px, 82vw);
          height: 180px;
          filter: drop-shadow(0 12px 13px rgba(0, 0, 0, 0.42));
          animation: santaFly 18s linear infinite, santaGlide 1.8s ease-in-out infinite alternate;
          will-change: transform, left;
        }
        .santa-flight svg {
          display: block;
          width: 100%;
          height: 100%;
          overflow: visible;
        }
        .cartoon-reindeer {
          transform-box: fill-box;
          transform-origin: bottom center;
          opacity: 0;
          animation: reindeerArrive 0.75s ease-out forwards, reindeerCanter 0.72s ease-in-out 0.75s infinite alternate;
        }
        .cartoon-reindeer:nth-of-type(1) { animation-delay: 0s, 0.75s; }
        .cartoon-reindeer:nth-of-type(2) { animation-delay: 0.38s, 1.13s; }
        .cartoon-reindeer:nth-of-type(3) { animation-delay: 0.76s, 1.51s; }
        .cartoon-leg {
          transform-box: fill-box;
          transform-origin: top center;
          animation: hoofRun 0.72s ease-in-out infinite alternate;
        }
        .cartoon-leg.back { animation-delay: -0.72s; }
        .cartoon-santa {
          transform-box: fill-box;
          transform-origin: center bottom;
          animation: santaWave 1.1s ease-in-out infinite alternate;
        }
        .cartoon-sleigh {
          opacity: 0;
          transform-origin: right bottom;
          animation: sleighArrive 1.2s cubic-bezier(.2,.8,.2,1) 1.55s forwards;
        }
        .cartoon-gift {
          transform-box: fill-box;
          transform-origin: center;
          animation: giftBounce 0.9s ease-in-out infinite alternate;
        }
        @keyframes santaFly {
          0% { left: -520px; }
          100% { left: calc(100% + 520px); }
        }
        @keyframes santaGlide {
          0% { margin-top: 0; }
          100% { margin-top: 12px; }
        }
        @keyframes reindeerCanter {
          0% { transform: translateY(0) rotate(-1deg); }
          100% { transform: translateY(-5px) rotate(1deg); }
        }
        @keyframes reindeerArrive {
          0% { opacity: 0; transform: translateX(70px) translateY(8px) scale(.86); }
          100% { opacity: 1; transform: translateX(0) translateY(0) scale(1); }
        }
        @keyframes sleighArrive {
          0% { opacity: 0; transform: translateX(-90px) translateY(15px) scale(.82); }
          65% { opacity: 1; }
          100% { opacity: 1; transform: translateX(0) translateY(0) scale(1); }
        }
        @keyframes hoofRun {
          0% { transform: rotate(17deg); }
          100% { transform: rotate(-17deg); }
        }
        @keyframes santaWave {
          0% { transform: rotate(-1deg) translateY(0); }
          100% { transform: rotate(2deg) translateY(-3px); }
        }
        @keyframes giftBounce {
          0% { transform: translateY(0) rotate(-2deg); }
          100% { transform: translateY(-4px) rotate(3deg); }
        }
        @media (max-width: 640px) {
          .santa-track { top: 34px; height: 145px; }
          .santa-flight { width: 300px; height: 130px; left: -320px; }
          @keyframes santaFly {
            0% { left: -320px; }
            100% { left: calc(100% + 320px); }
          }
        }
      `}</style>

      {/* Snowfall Canvas */}
      <SnowCanvas />

      {/* Cinematic constellation-to-Christmas-tree transition */}
      {magicReveal && (
        <div className="magic-sky" aria-hidden="true">
          <div className="magic-orbit" />
          {Array.from({ length: 28 }).map((_, i) => (
            <span
              key={i}
              className="magic-spark"
              style={{
                left: `${50 + Math.cos((i / 28) * Math.PI * 2) * (18 + (i % 4) * 5)}%`,
                top: `${47 + Math.sin((i / 28) * Math.PI * 2) * (18 + (i % 3) * 6)}%`,
                '--sx': `${Math.cos((i / 28) * Math.PI * 2) * 180}px`,
                '--sy': `${Math.sin((i / 28) * Math.PI * 2) * 180}px`,
                animationDelay: `${(i % 7) * 0.045}s`
              }}
            />
          ))}
          <div className="magic-tree">
            <span className="magic-star">✦</span>
            <span className="tier one" />
            <span className="tier two" />
            <span className="tier three" />
            <span className="trunk" />
          </div>
          <div className="magic-copy">A little Christmas magic for you</div>
        </div>
      )}

      {/* Cartoon Santa and reindeer flight */}
      <div className="santa-track" aria-hidden="true">
        <div className="santa-flight">
          <svg viewBox="0 0 520 220" role="img" aria-label="Flying cartoon Santa with reindeer">
            <defs>
              <linearGradient id="sleighRed" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#f05a67" />
                <stop offset="1" stopColor="#9d1830" />
              </linearGradient>
              <linearGradient id="reindeerBrown" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#c98b50" />
                <stop offset="1" stopColor="#754326" />
              </linearGradient>
              <linearGradient id="goldTrim" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#ffe48a" />
                <stop offset="1" stopColor="#bd8a24" />
              </linearGradient>
            </defs>

            {/* Reins */}
            <path d="M355 128 C390 112 430 116 474 105" fill="none" stroke="#f4cf70" strokeWidth="4" strokeLinecap="round" />
            <path d="M355 138 C410 128 446 130 486 118" fill="none" stroke="#f4cf70" strokeWidth="3" strokeLinecap="round" />

            {/* Three reindeer */}
            {[
              { x: 170, y: 104, scale: 0.82 },
              { x: 260, y: 94, scale: 0.88 },
              { x: 350, y: 82, scale: 0.94 }
            ].map((deer, index) => (
              <g
                key={index}
                className="cartoon-reindeer"
                transform={`translate(${deer.x} ${deer.y}) scale(${deer.scale})`}
              >
                <ellipse cx="42" cy="45" rx="31" ry="24" fill="url(#reindeerBrown)" stroke="#542d1c" strokeWidth="3" />
                <ellipse cx="72" cy="27" rx="18" ry="14" fill="#a96f43" stroke="#542d1c" strokeWidth="3" />
                <circle cx="78" cy="23" r="3" fill="#111827" />
                <path d="M65 17 C60 2 62 -9 54 -18" fill="none" stroke="#542d1c" strokeWidth="4" strokeLinecap="round" />
                <path d="M56 -17 l-10 -7 M56 -17 l8 -12" fill="none" stroke="#542d1c" strokeWidth="3" strokeLinecap="round" />
                <path d="M82 18 C86 4 91 -6 101 -12" fill="none" stroke="#542d1c" strokeWidth="4" strokeLinecap="round" />
                <path d="M101 -12 l10 -5 M101 -12 l-2 -12" fill="none" stroke="#542d1c" strokeWidth="3" strokeLinecap="round" />
                <path d="M80 30 C91 35 94 44 92 53" fill="none" stroke="#542d1c" strokeWidth="3" />
                <circle cx="68" cy="44" r="6" fill="#e8a1a1" />
                <g className="cartoon-leg">
                  <path d="M26 63 L20 91 L13 91" fill="none" stroke="#754326" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
                </g>
                <g className="cartoon-leg back">
                  <path d="M58 61 L64 89 L72 89" fill="none" stroke="#754326" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
                </g>
              </g>
            ))}

            {/* Sleigh */}
            <g className="cartoon-sleigh" transform="translate(-5 74)">
              <path d="M38 96 C42 128 70 144 123 144 C169 144 180 118 174 91 L38 96 Z" fill="url(#sleighRed)" stroke="#f1ca74" strokeWidth="6" />
              <path d="M28 137 C52 166 139 169 176 135" fill="none" stroke="#b88930" strokeWidth="8" strokeLinecap="round" />
              <path d="M36 127 C75 149 150 148 170 127" fill="none" stroke="url(#goldTrim)" strokeWidth="5" strokeLinecap="round" />
              <path d="M44 98 C63 75 105 75 126 98" fill="#bf263a" stroke="#f1ca74" strokeWidth="5" />

              {/* Santa */}
              <g className="cartoon-santa" transform="translate(58 22)">
                <circle cx="38" cy="35" r="29" fill="#efbd91" stroke="#7f3a2d" strokeWidth="3" />
                <path d="M22 10 C29 -10 58 -8 67 12 C54 5 37 4 22 10 Z" fill="#d52f43" stroke="#8f1e31" strokeWidth="3" />
                <rect x="20" y="6" width="50" height="11" rx="5" fill="#fff9ed" />
                <circle cx="65" cy="-3" r="9" fill="#fff9ed" />
                <ellipse cx="38" cy="61" rx="25" ry="22" fill="#fff7ec" stroke="#7f3a2d" strokeWidth="3" />
                <circle cx="27" cy="35" r="3" fill="#1f2937" />
                <circle cx="49" cy="35" r="3" fill="#1f2937" />
                <path d="M34 43 C38 48 46 48 50 43" fill="none" stroke="#9a4d3f" strokeWidth="3" strokeLinecap="round" />
                <path d="M12 58 C-4 51 -13 56 -15 68" fill="none" stroke="#efbd91" strokeWidth="10" strokeLinecap="round" />
                <path d="M64 57 C81 48 89 57 92 69" fill="none" stroke="#efbd91" strokeWidth="10" strokeLinecap="round" />
                <path d="M10 72 C16 50 60 48 70 73 L68 112 L12 112 Z" fill="#c82b3e" stroke="#8f1e31" strokeWidth="4" />
                <path d="M40 71 L40 111" stroke="#20251f" strokeWidth="8" />
              </g>

              {/* Gift sack */}
              <g className="cartoon-gift" transform="translate(118 66)">
                <path d="M8 46 C-4 24 12 7 31 10 C50 13 58 31 48 50 Z" fill="#4f8c57" stroke="#315b38" strokeWidth="4" />
                <path d="M18 15 C15 2 23 -6 34 -6 C42 -4 45 4 41 12" fill="none" stroke="#d7b34d" strokeWidth="6" />
                <circle cx="31" cy="28" r="5" fill="#ef476f" />
                <path d="M31 28 l-12 -10 M31 28 l13 -12" stroke="#f8e3a3" strokeWidth="4" strokeLinecap="round" />
              </g>
            </g>
          </svg>
        </div>
      </div>

      {/* Fairy Lights Garland */}
      <div
        className="fairy-lights fixed top-0 left-0 right-0 h-7 flex justify-around items-start pointer-events-none z-20 overflow-hidden"
        aria-hidden="true"
      >
        {Array.from({ length: 16 }).map((_, idx) => (
          <div key={idx} className="bulb" />
        ))}
      </div>

      {/* Floating Top Controls */}
      <div
        className="fixed z-30 flex items-center gap-2"
        style={{
          top: 'calc(env(safe-area-inset-top, 0px) + 0.75rem)',
          right: 'max(env(safe-area-inset-right, 0px), 1rem)'
        }}
      >
        <button
          type="button"
          onClick={toggleMusic}
          title="Toggle Christmas Chime"
          className="glass-panel min-h-11 min-w-11 px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium text-[#f8e3a3] hover:border-[#f8e3a3] transition flex items-center justify-center gap-1.5 cursor-pointer"
        >
          {musicOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          <span className="hidden sm:inline">{musicOn ? 'Music On' : 'Music Off'}</span>
        </button>
        <a
          href="./admin.html"
          title="Administrator sign in"
          className="glass-panel min-h-11 min-w-11 px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium text-[#f8e3a3] hover:border-[#f8e3a3] transition flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Settings className="w-4 h-4" />
          <span>Admin</span>
        </a>
      </div>

      {eventConfigUnavailable && (
        <p
          role="alert"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-30 rounded-full border border-rose-300/50 bg-[#4d0f1a]/95 px-4 py-2 text-center text-xs text-rose-100 shadow-lg"
        >
          Live event details are unavailable; the displayed date and venue may be outdated.
        </p>
      )}

      {/* Main Content */}
      <main
        className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-16 min-h-screen flex flex-col justify-center"
        style={{
          paddingTop: 'max(6rem, calc(env(safe-area-inset-top, 0px) + 5.5rem))',
          paddingBottom: 'max(4rem, calc(env(safe-area-inset-bottom, 0px) + 3rem))'
        }}
      >
        {/* 1. LANDING VIEW */}
        {view === 'landing' && (
          <section className="fade-in">
            <div className="text-center mb-8 sm:mb-10">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel text-[#f8e3a3] text-xs font-semibold tracking-widest uppercase mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Season’s Greetings 2026</span>
                <span>🎄</span>
              </div>
              <h1 className="font-script responsive-title sm:text-7xl md:text-8xl text-gold-shimmer leading-tight drop-shadow-lg">
                Christmas Celebration 2026
              </h1>
              <p className="mt-2 font-serif-title text-base sm:text-xl text-[#f8e3a3]/90 tracking-wide">
                <span className="font-bold text-white">
                  BVC Institute of Technology &amp; Science (Autonomous)
                </span>{' '}
                • Amalapuram
              </p>
              <p className="mt-1 text-xs sm:text-sm uppercase tracking-[0.18em] text-[#d4af37]/90 font-semibold">
                College-Wide Christmas Celebration 2026 — All Departments United
              </p>
              <p className="mt-3 text-sm sm:text-base text-emerald-100/75 max-w-xl mx-auto leading-relaxed">
                Choose your department and role, then open your personalized festive invitation.
              </p>
            </div>

            {/* Invitation Details */}
            <div className="max-w-5xl mx-auto mb-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div className="relative flex-1 flex items-center glass-panel rounded-full p-1.5 pl-5 focus-within:border-[#f8e3a3] transition-colors">
                <User className="w-5 h-5 text-[#d4af37] shrink-0 mr-3" />
                <input
                  type="text"
                  maxLength={40}
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Your name (e.g., Dr. Sharma, Swaroop)"
                  className="w-full bg-transparent text-white placeholder-emerald-200/50 text-base sm:text-sm focus:outline-none py-2 pr-3"
                />
                {guestName && (
                  <button
                    type="button"
                    onClick={() => setGuestName('')}
                    className="min-h-11 min-w-11 text-emerald-200/60 hover:text-[#f8e3a3] px-3 text-xs font-medium cursor-pointer"
                    title="Clear name"
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="relative flex items-center glass-panel rounded-full p-1.5 pl-4 pr-3 focus-within:border-[#f8e3a3] transition-colors">
                <GraduationCap className="w-4 h-4 text-[#d4af37] shrink-0 mr-2.5" />
                <select
                  aria-label="Department or Branch"
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                  className="w-full bg-transparent text-[#f8e3a3] text-base sm:text-sm focus:outline-none py-2 pr-2 cursor-pointer appearance-none"
                >
                  <option value="" disabled className="bg-[#06261d] text-white">
                    Select department
                  </option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept} className="bg-[#06261d] text-white">
                      {dept}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#d4af37] pointer-events-none shrink-0" />
              </div>
              <div className="relative flex items-center glass-panel rounded-full p-1.5 pl-4 pr-3 focus-within:border-[#f8e3a3] transition-colors">
                <Crown className="w-4 h-4 text-[#d4af37] shrink-0 mr-2.5" />
                <select
                  aria-label="Invitation role"
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="w-full bg-transparent text-[#f8e3a3] text-base sm:text-sm focus:outline-none py-2 pr-2 cursor-pointer appearance-none"
                >
                  <option value="" disabled className="bg-[#06261d] text-white">
                    Select role
                  </option>
                  {Object.entries(ROLE_DATA).map(([role, item]) => (
                    <option key={role} value={role} className="bg-[#06261d] text-white">
                      {item.title}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#d4af37] pointer-events-none shrink-0" />
              </div>
            </div>

            <div className="flex justify-center mb-10">
              <button
                type="button"
                onClick={() => openEnvelope(selectedRole)}
                disabled={!selectedDept || !selectedRole}
                className="px-8 py-3.5 rounded-full bg-gradient-to-r from-[#f8e3a3] via-[#d4af37] to-[#9e7b18] text-[#4d0f1a] font-bold text-base shadow-lg hover:brightness-110 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                Get Invitation
              </button>
            </div>

            {/* Countdown Strip */}
            <div className="max-w-2xl mx-auto mt-12 glass-panel rounded-2xl p-4 sm:p-5 text-center">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#f8e3a3]/80 font-semibold mb-3">
                Countdown to Celebration
              </p>
              <div className="grid grid-cols-4 gap-2 sm:gap-4">
                {[
                  { label: 'Days', value: countdown.days },
                  { label: 'Hours', value: countdown.hours },
                  { label: 'Mins', value: countdown.mins },
                  { label: 'Secs', value: countdown.secs }
                ].map((unit) => (
                  <div key={unit.label}>
                    <div className="text-2xl sm:text-3xl font-bold text-[#f8e3a3]">
                      {unit.value}
                    </div>
                    <div className="text-[10px] uppercase text-emerald-200/70">{unit.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 2. ENVELOPE REVEAL VIEW */}
        {view === 'envelope' && (
          <section className="text-center py-12">
            <p className="text-[#f8e3a3] font-serif-title text-xl mb-8 animate-pulse">
              Unsealing your festive invitation...
            </p>
            <div className="envelope-wrapper">
              <div className={`envelope-box ${envelopeOpen ? 'open' : ''}`}>
                <div className="envelope-flap" />
                <div className="letter-peek absolute left-4 right-4 top-4 bottom-4 rounded-lg bg-gradient-to-b from-[#fdf8eb] to-[#f1e5c8] border border-[#d4af37]/40 flex flex-col items-center justify-center p-4 text-[#06261d] shadow-md">
                  <span className="font-script text-2xl sm:text-3xl text-[#4d0f1a]">
                    Merry Christmas
                  </span>
                  <span className="text-[11px] uppercase tracking-widest font-bold text-[#06261d]/80 mt-1">
                    BVCITS • All Departments
                  </span>
                </div>
                <div className="wax-seal font-bold text-xl">🎄</div>
              </div>
            </div>
          </section>
        )}

        {/* 3. PERSONALIZED INVITATION VIEW */}
        {view === 'invitation' && (
          <section className="max-w-3xl mx-auto w-full fade-in">
            <button
              type="button"
              onClick={backToRoles}
              className="mb-5 min-h-11 inline-flex items-center gap-2 text-sm text-[#f8e3a3]/85 hover:text-[#f8e3a3] transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Role Selection</span>
            </button>

            <article
              className="relative rounded-3xl p-6 sm:p-10 md:p-12 border border-[#d4af37]/50 shadow-2xl overflow-hidden"
              style={{ background: roleData.inviteBg }}
            >
              <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-[#d4af37]/10 blur-3xl pointer-events-none" />
              <div className="absolute -bottom-20 -left-20 w-56 h-56 rounded-full bg-rose-500/10 blur-3xl pointer-events-none" />

              <div className="text-center relative z-10">
                <span
                  className={`inline-block text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full border mb-4 ${roleData.badgeClass}`}
                >
                  {roleData.badgeText}
                </span>
                <p className="text-xs sm:text-sm uppercase tracking-[0.22em] text-[#f8e3a3]/80 font-medium mb-2">
                  BVC Institute of Technology &amp; Science (Autonomous) • Amalapuram
                </p>
                <p className="text-sm font-semibold text-white/90 mb-5">
                  {selectedDept && selectedDept !== 'ALL DEPARTMENTS'
                    ? `College-Wide Christmas Celebration 2026 • ${selectedDept} & ALL DEPARTMENTS United`
                    : 'College-Wide Christmas Celebration 2026 — ALL DEPARTMENTS United'}
                </p>

                <h2 className="font-script text-4xl sm:text-6xl text-gold-shimmer mb-3">
                  {roleData.greeting(guestName.trim())}
                </h2>
                <p className="font-serif-title italic text-base sm:text-lg text-[#f8e3a3]/90 mb-6">
                  {roleData.subtitle}
                </p>
                <p className="text-sm sm:text-base text-slate-100/90 leading-relaxed max-w-2xl mx-auto mb-8">
                  {roleData.body}
                </p>
              </div>

              {/* Event Details Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-8 relative z-10">
                <div className="rounded-2xl bg-black/25 border border-[#d4af37]/25 p-3.5 text-center">
                  <Calendar className="w-4 h-4 text-[#f8e3a3] mx-auto mb-1" />
                  <span className="block text-[10px] uppercase tracking-widest text-[#f8e3a3]/70 mb-0.5">
                    Date
                  </span>
                  <span className="text-sm sm:text-base font-semibold text-white">
                    {displayDate}
                  </span>
                </div>
                <div className="rounded-2xl bg-black/25 border border-[#d4af37]/25 p-3.5 text-center">
                  <Clock className="w-4 h-4 text-[#f8e3a3] mx-auto mb-1" />
                  <span className="block text-[10px] uppercase tracking-widest text-[#f8e3a3]/70 mb-0.5">
                    Time
                  </span>
                  <span className="text-sm sm:text-base font-semibold text-white">
                    {displayTime}
                  </span>
                </div>
                <div className="rounded-2xl bg-black/25 border border-[#d4af37]/25 p-3.5 text-center col-span-2">
                  <MapPin className="w-4 h-4 text-[#f8e3a3] mx-auto mb-1" />
                  <span className="block text-[10px] uppercase tracking-widest text-[#f8e3a3]/70 mb-0.5">
                    Venue
                  </span>
                  <span className="text-sm sm:text-base font-semibold text-white">
                    {eventConfig.venue}
                  </span>
                </div>
              </div>

              {/* Role Highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8 relative z-10">
                {roleData.highlights.map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2.5 rounded-xl bg-black/20 border border-[#d4af37]/20 px-4 py-2.5 text-sm text-emerald-50"
                  >
                    <span className="text-[#f8e3a3]">✦</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              {/* RSVP & Copy Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 relative z-10">
                <button
                  type="button"
                  onClick={handleRsvp}
                  className={`w-full sm:w-auto px-7 py-3.5 rounded-full bg-gradient-to-r from-[#f8e3a3] via-[#d4af37] to-[#9e7b18] text-[#4d0f1a] font-bold text-sm sm:text-base shadow-lg hover:brightness-110 transition flex items-center justify-center gap-2 cursor-pointer ${
                    isConfirmed ? 'opacity-90' : ''
                  }`}
                >
                  {isConfirmed ? (
                    <>
                      <CheckCircle2 className="w-5 h-5" />
                      <span>Attendance Confirmed!</span>
                    </>
                  ) : (
                    <>
                      <PartyPopper className="w-5 h-5" />
                      <span>Confirm Attendance (RSVP)</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={copyShareMessage}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-full border border-[#d4af37]/55 bg-black/25 text-[#f8e3a3] font-semibold text-sm sm:text-base hover:bg-black/40 transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                  <span>Copy Share Invite</span>
                </button>
              </div>

              <p className="text-center text-xs text-[#f8e3a3]/70 mt-8 italic relative z-10">
                {roleData.footerNote}
              </p>
            </article>
          </section>
        )}
      </main>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full glass-panel border border-[#f8e3a3]/60 text-[#f8e3a3] text-sm font-medium shadow-xl whitespace-nowrap">
          {toast}
        </div>
      )}
    </div>
  );
}