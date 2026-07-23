'use client'; 
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CloudUpload,
  Hand,
  HandCoins,
  HandMetal,
  MousePointer2,
  Package,
  RotateCcw,
  Settings2,
  Smile,
  Sparkles,
  Volume2,
} from 'lucide-react';

type ActionId = 'slap' | 'punch' | 'pinch' | 'shake' | 'bite' | 'bin';
type AvatarState = 'calm' | 'surprised' | 'rattled' | 'winced' | 'crying' | 'pain' | 'removed';

type Action = {
  id: ActionId;
  label: string;
  icon: React.ReactNode;
  short: string;
  mood: AvatarState;
  detail: string;
};

const ACTIONS: Action[] = [
  { id: 'slap', label: 'Slap', icon: <Hand className="h-5 w-5" />, short: 'WHACK', mood: 'surprised', detail: 'Head snaps sideways.' },
  { id: 'punch', label: 'Punch', icon: <HandMetal className="h-5 w-5" />, short: 'BOUNCE', mood: 'pain', detail: 'Body recoils with a soft stun.' },
  { id: 'pinch', label: 'Pinch', icon: <HandCoins className="h-5 w-5" />, short: 'SQUISH', mood: 'winced', detail: 'Cheeks compress and rebound.' },
  { id: 'shake', label: 'Shake', icon: <MousePointer2 className="h-5 w-5" />, short: 'WOBBLE', mood: 'rattled', detail: 'The whole bust shakes loose.' },
  { id: 'bite', label: 'Bite', icon: <Sparkles className="h-5 w-5" />, short: 'CHOMP', mood: 'crying', detail: 'A dramatic wind-up bite response.' },
  { id: 'bin', label: 'Bin', icon: <Package className="h-5 w-5" />, short: 'REMOVE', mood: 'removed', detail: 'Avatar gets dragged away.' },
];

const EXAMPLES = [
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&q=80',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=240&q=80',
  'https://images.unsplash.com/photo-1507591064344-4c6ce005b128?auto=format&fit=crop&w=240&q=80',
];

const DEFAULT_AVATAR = EXAMPLES[0];

function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function formatTime(totalSeconds: number) {
  const mm = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const ss = String(totalSeconds % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function statusFor(state: AvatarState) {
  switch (state) {
    case 'surprised':
      return { title: 'SHOCKED', color: 'bg-amber-400', text: 'A sudden hit, eyes open wide.' };
    case 'rattled':
      return { title: 'RATTLED', color: 'bg-sky-500', text: 'Body wobble and head jitter.' };
    case 'winced':
      return { title: 'WINCED', color: 'bg-rose-400', text: 'Cheeks squash and rebound.' };
    case 'crying':
      return { title: 'TEARY', color: 'bg-fuchsia-400', text: 'A dramatic, cartoony cry.' };
    case 'pain':
      return { title: 'IN PAIN', color: 'bg-red-500', text: 'Soft recoil and visible distress.' };
    case 'removed':
      return { title: 'REMOVED', color: 'bg-zinc-500', text: 'Avatar sent to the bin.' };
    default:
      return { title: 'CALM', color: 'bg-emerald-500', text: 'Ready and looking at camera.' };
  }
}

export default function RageRoomApp() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const timers = useRef<number[]>([]);

  const [image, setImage] = useState(DEFAULT_AVATAR);
  const [name, setName] = useState('Example avatar');
  const [action, setAction] = useState<ActionId>('slap');
  const [avatarState, setAvatarState] = useState<AvatarState>('calm');
  const [anger, setAnger] = useState(37);
  const [actionsTaken, setActionsTaken] = useState(3);
  const [seconds, setSeconds] = useState(42);
  const [soundOn, setSoundOn] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    return () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
    };
  }, []);

  const currentAction = useMemo(() => ACTIONS.find((a) => a.id === action) ?? ACTIONS[0], [action]);
  const status = statusFor(avatarState);

  const avatarMotion = useMemo(() => {
    switch (avatarState) {
      case 'surprised':
        return { x: 4, y: 0, rotate: -3, scale: 0.99 };
      case 'rattled':
        return { x: [0, -10, 8, -6, 4, 0], y: [0, -2, 1, -1, 0], rotate: [0, -1.2, 1.2, -0.8, 0.8, 0] } as any;
      case 'winced':
        return { x: -4, y: 2, rotate: 2, scaleX: 1.04, scaleY: 0.96 } as any;
      case 'crying':
        return { x: 0, y: 2, rotate: -1, scale: 0.985 };
      case 'pain':
        return { x: 10, y: 6, rotate: 5, scale: 0.97 };
      case 'removed':
        return { x: 0, y: 120, opacity: 0, scale: 0.86 };
      default:
        return { x: 0, y: 0, rotate: 0, scale: 1 };
    }
  }, [avatarState]);

  function pulseAction(nextAction: ActionId) {
    setAction(nextAction);
    const picked = ACTIONS.find((a) => a.id === nextAction)!;
    setActionsTaken((n) => n + 1);
    setAnger((n) => clamp(n + 13, 0, 100));
    setAvatarState(picked.mood);

    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];

    if (nextAction === 'bin') {
      timers.current.push(
        window.setTimeout(() => {
          setAnger(0);
        }, 650)
      );
      return;
    }

    timers.current.push(
      window.setTimeout(() => {
        setAvatarState('calm');
        setAnger((n) => clamp(n - 8, 0, 100));
      }, 760)
    );
  }

  function onFile(file?: File | null) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImage(url);
    setName(file.name);
    setAvatarState('calm');
    setAnger(37);
    setActionsTaken(3);
    setSeconds(42);
  }

  const isRemoved = avatarState === 'removed';

  return (
    <div className="min-h-screen bg-[#f3f2ee] text-zinc-900">
      <div className="mx-auto min-h-screen max-w-[1600px] p-4 md:p-6">
        <div className="grid min-h-[calc(100vh-32px)] overflow-hidden rounded-[28px] border border-white/80 bg-[linear-gradient(180deg,#fbfbfa_0%,#f3f1ec_100%)] shadow-[0_35px_140px_rgba(0,0,0,0.12)] md:grid-cols-[300px_1fr]">
          <aside className="border-b border-zinc-200/70 bg-white/45 px-5 py-5 md:border-b-0 md:border-r md:px-6 md:py-6">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
              <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
              <span className="h-3 w-3 rounded-full bg-[#28c840]" />
            </div>

            <div className="mt-10">
              <div className="text-3xl font-semibold tracking-tight">
                RAGE ROOM<span className="align-top text-base">™</span>
                <span className="ml-2 text-xl text-zinc-500">v1.0</span>
              </div>
              <p className="mt-2 text-sm text-zinc-500">Workplace Conflict Resolution Software</p>
            </div>

            <div className="mt-9 rounded-[28px] border border-dashed border-zinc-300 bg-white/60 p-5 shadow-[0_10px_35px_rgba(0,0,0,0.03)]">
              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => onFile(e.target.files?.[0])}
              />

              <button
                onClick={() => inputRef.current?.click()}
                className="group flex w-full flex-col items-center justify-center rounded-[22px] border border-zinc-200 bg-white px-4 py-10 text-center transition hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-lg"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-zinc-100 text-zinc-500">
                  <CloudUpload className="h-7 w-7" />
                </div>
                <div className="mt-4 text-sm font-semibold tracking-wide text-zinc-900">UPLOAD FACE</div>
                <div className="mt-1 text-xs uppercase tracking-[0.22em] text-zinc-400">PNG, JPG or HEIC</div>
                <div className="mt-1 text-xs uppercase tracking-[0.22em] text-zinc-400">Max 10MB</div>
              </button>

              <div className="mt-4 text-xs uppercase tracking-[0.24em] text-zinc-500">Example avatars</div>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {EXAMPLES.map((src, i) => (
                  <button
                    key={src}
                    onClick={() => {
                      setImage(src);
                      setName(`Example avatar ${i + 1}`);
                      setAvatarState('calm');
                      setAnger(37);
                    }}
                    className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <img src={src} className="h-14 w-full object-cover" alt="Example avatar" />
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 rounded-[22px] border border-zinc-200 bg-white/65 px-4 py-4 text-sm text-zinc-500 shadow-sm">
              All avatars are fictional. For entertainment purposes only.
            </div>

            <div className="mt-4 flex items-center justify-between text-xs text-zinc-400">
              <span>© 2024 Rage Room Labs</span>
              <span className="h-2 w-2 rounded-full bg-zinc-300" />
            </div>
          </aside>

          <main className="flex min-h-0 flex-col">
            <div className="grid flex-1 min-h-0 grid-rows-[1fr_auto] lg:grid-cols-[1fr_270px] lg:grid-rows-1">
              <section className="relative min-h-0 overflow-hidden px-5 pb-5 pt-5 md:px-8 md:pt-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.34em] text-emerald-700/90">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      Current target
                    </div>
                    <div className="mt-1 text-xl font-semibold tracking-tight md:text-2xl">Employee #4287</div>
                  </div>
                  <button
                    onClick={() => setSoundOn((v) => !v)}
                    className="hidden items-center gap-2 rounded-full border border-white/80 bg-white/70 px-3 py-2 text-xs text-zinc-600 shadow-sm md:flex"
                  >
                    <Volume2 className="h-4 w-4" />
                    <span>{soundOn ? 'Sound on' : 'Sound off'}</span>
                    <Settings2 className="ml-1 h-4 w-4 text-zinc-900" />
                  </button>
                </div>

                <div className="relative mt-6 flex min-h-[430px] items-center justify-center rounded-[34px] border border-white/80 bg-[radial-gradient(circle_at_top,_#ffffff_0%,_#f4f2ee_60%,_#edeae4_100%)] px-4 py-10 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] md:min-h-[560px] lg:min-h-[calc(100vh-170px)]">
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_32%,rgba(255,255,255,0.85),rgba(255,255,255,0)_40%)]" />
                  <div className="pointer-events-none absolute left-1/2 top-[56%] h-[340px] w-[440px] -translate-x-1/2 rounded-full bg-black/5 blur-3xl" />

                  <div className="relative flex w-full max-w-[980px] flex-col items-center">
                    <AnimatePresence mode="wait">
                      {!isRemoved ? (
                        <motion.div
                          key={image}
                          initial={{ opacity: 0, scale: 0.97, y: 20 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.94, y: 16 }}
                          transition={{ duration: 0.35, ease: 'easeOut' }}
                          className="relative w-full"
                        >
                          <motion.div
                            animate={avatarMotion as any}
                            transition={{ duration: avatarState === 'rattled' ? 0.58 : 0.32, ease: 'easeOut' }}
                            className="mx-auto w-[290px] md:w-[390px] lg:w-[460px]"
                          >
                            <div className="relative mx-auto rounded-[46px] border border-white/80 bg-white/90 p-4 shadow-[0_30px_80px_rgba(0,0,0,0.12)] backdrop-blur-sm md:p-5">
                              <div className="flex items-center justify-between px-1 pb-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-zinc-400">
                                <span>Avatar render</span>
                                <span className="max-w-[180px] truncate">{name}</span>
                              </div>

                              <div className="relative overflow-hidden rounded-[34px] border border-zinc-200 bg-[linear-gradient(180deg,#fcfcfc_0%,#f3f2ef_100%)]">
                                <div className="absolute inset-x-0 top-0 h-1/2 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.9),rgba(255,255,255,0)_70%)]" />

                                <div className="relative aspect-[3/4] overflow-hidden">
                                  <div className="absolute inset-x-0 top-0 h-full bg-[radial-gradient(circle_at_50%_20%,rgba(255,255,255,0.8),rgba(255,255,255,0)_54%)]" />
                                  <div className="absolute left-1/2 top-[55%] h-[50%] w-[112%] -translate-x-1/2 rounded-[46%] bg-[radial-gradient(circle_at_50%_15%,#48505a_0%,#38424d_48%,#232a33_100%)] shadow-[inset_0_12px_30px_rgba(255,255,255,0.06)]" />
                                  <div className="absolute left-1/2 top-[67%] h-[34%] w-[76%] -translate-x-1/2 rounded-[48%] bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.16),rgba(255,255,255,0)_60%)]" />

                                  <motion.div
                                    className="absolute left-1/2 top-[48%] h-[20%] w-[18%] -translate-x-1/2 rounded-[42%] bg-[radial-gradient(circle_at_45%_20%,#f1c9aa_0%,#dca07d_50%,#b06e49_100%)] shadow-[inset_0_6px_18px_rgba(255,255,255,0.14)]"
                                    animate={avatarState === 'pain' ? { x: 8, y: 4 } : avatarState === 'surprised' ? { x: 3 } : { x: 0, y: 0 }}
                                    transition={{ duration: 0.24 }}
                                  />

                                  <motion.div
                                    className={cn(
                                      'absolute left-1/2 top-[10%] h-[56%] w-[48%] -translate-x-1/2 overflow-hidden rounded-[48%] border border-black/5 shadow-[inset_0_14px_28px_rgba(255,255,255,0.18)]',
                                      isRemoved ? 'opacity-0' : 'opacity-100'
                                    )}
                                    animate={avatarState === 'winced' ? { scaleX: 1.05, scaleY: 0.96 } : avatarState === 'pain' ? { scaleX: 0.98, scaleY: 1.02 } : { scaleX: 1, scaleY: 1 }}
                                    transition={{ duration: 0.24 }}
                                  >
                                    <img src={image} alt="Avatar face" className="h-full w-full object-cover object-center" />
                                    <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.18),rgba(0,0,0,0.06))]" />
                                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(255,255,255,0.34),rgba(255,255,255,0)_42%)]" />
                                  </motion.div>

                                  <div className="absolute left-1/2 top-[4.8%] h-[24%] w-[50%] -translate-x-1/2 rounded-[48%_48%_38%_38%] bg-[radial-gradient(circle_at_50%_15%,#5a3525_0%,#3a2319_70%,#25150f_100%)] shadow-[0_10px_25px_rgba(0,0,0,0.18)]" />

                                  <motion.div
                                    className="absolute left-1/2 top-[32%] flex w-[46%] -translate-x-1/2 justify-between px-4"
                                    animate={avatarState === 'rattled' ? { x: [0, -4, 3, 0] } : { x: 0 }}
                                    transition={{ duration: 0.45 }}
                                  >
                                    <div className={cn('h-2 w-10 rounded-full bg-zinc-950/88', avatarState === 'surprised' ? '-rotate-12' : avatarState === 'pain' ? 'rotate-12' : '-rotate-6')} />
                                    <div className={cn('h-2 w-10 rounded-full bg-zinc-950/88', avatarState === 'surprised' ? 'rotate-12' : avatarState === 'pain' ? '-rotate-12' : 'rotate-6')} />
                                  </motion.div>

                                  <div className="absolute left-1/2 top-[39%] flex w-[42%] -translate-x-1/2 justify-between px-4">
                                    <motion.div
                                      className={cn('h-4 w-4 rounded-full bg-zinc-950', avatarState === 'pain' ? 'scale-90' : '')}
                                      animate={avatarState === 'surprised' ? { scale: 1.15 } : avatarState === 'rattled' ? { y: [0, -1, 0] } : { scale: 1, y: 0 }}
                                    />
                                    <motion.div
                                      className={cn('h-4 w-4 rounded-full bg-zinc-950', avatarState === 'pain' ? 'scale-90' : '')}
                                      animate={avatarState === 'surprised' ? { scale: 1.15 } : avatarState === 'rattled' ? { y: [0, 1, 0] } : { scale: 1, y: 0 }}
                                    />
                                  </div>

                                  <motion.div
                                    className="absolute left-1/2 top-[52%] -translate-x-1/2 rounded-b-[90px] border-b-[8px] border-zinc-950/85"
                                    animate={
                                      avatarState === 'surprised'
                                        ? { width: 74, height: 18, rotate: 2, y: 0 }
                                        : avatarState === 'winced'
                                        ? { width: 52, height: 18, rotate: -2, y: 2 }
                                        : avatarState === 'crying'
                                        ? { width: 44, height: 24, rotate: 0, y: 4 }
                                        : avatarState === 'pain'
                                        ? { width: 66, height: 20, rotate: 8, y: 4 }
                                        : { width: 48, height: 16, rotate: 0, y: 0 }
                                    }
                                    transition={{ duration: 0.24 }}
                                  />

                                  <AnimatePresence>
                                    {avatarState === 'crying' && (
                                      <>
                                        <motion.div
                                          key="tear-l"
                                          initial={{ opacity: 0, y: -5, scale: 0.4 }}
                                          animate={{ opacity: 1, y: 18, scale: 1 }}
                                          exit={{ opacity: 0 }}
                                          transition={{ duration: 0.45, repeat: Infinity, repeatType: 'loop' }}
                                          className="absolute left-[38%] top-[46%] h-3 w-2 rounded-b-full rounded-t-full bg-sky-300"
                                        />
                                        <motion.div
                                          key="tear-r"
                                          initial={{ opacity: 0, y: -5, scale: 0.4 }}
                                          animate={{ opacity: 1, y: 18, scale: 1 }}
                                          exit={{ opacity: 0 }}
                                          transition={{ duration: 0.42, repeat: Infinity, repeatType: 'loop', delay: 0.08 }}
                                          className="absolute right-[38%] top-[46%] h-3 w-2 rounded-b-full rounded-t-full bg-sky-300"
                                        />
                                      </>
                                    )}
                                    {avatarState === 'pain' && (
                                      <motion.div
                                        key="impact"
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: [0.1, 1, 0.25], scale: [0.8, 1.1, 1] }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.35, repeat: Infinity, repeatType: 'loop' }}
                                        className="absolute left-1/2 top-[28%] h-8 w-8 -translate-x-1/2 rounded-full border border-red-300/70 bg-red-200/20 blur-[1px]"
                                      />
                                    )}
                                    {avatarState === 'rattled' && (
                                      <motion.div
                                        key="shake-lines"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: [0.2, 0.8, 0.3] }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.5, repeat: Infinity, repeatType: 'loop' }}
                                        className="absolute inset-x-0 top-[20%] mx-auto h-[55%] w-[68%] bg-[radial-gradient(circle_at_50%_50%,rgba(120,170,255,0.18),rgba(120,170,255,0)_65%)]"
                                      />
                                    )}
                                  </AnimatePresence>

                                  <div className="absolute left-1/2 top-[10%] h-[56%] w-[48%] -translate-x-1/2 rounded-[48%] shadow-[inset_0_-36px_80px_rgba(0,0,0,0.12)]" />
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="removed-state"
                          initial={{ opacity: 0, scale: 0.98 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="flex flex-col items-center text-center"
                        >
                          <div className="flex h-28 w-28 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 shadow-[0_18px_60px_rgba(16,185,129,0.12)]">
                            <Smile className="h-12 w-12 text-emerald-600" />
                          </div>
                          <div className="mt-6 text-4xl font-semibold tracking-tight">Feeling better?</div>
                          <p className="mt-3 max-w-md text-base text-zinc-600">Excellent. Now reply: “Sounds good, thanks!”</p>
                          <button
                            onClick={() => {
                              setAvatarState('calm');
                              setAnger(37);
                              setAction('slap');
                            }}
                            className="mt-6 inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-3 text-sm font-medium text-white shadow-lg shadow-zinc-900/15 transition hover:bg-zinc-800"
                          >
                            <RotateCcw className="h-4 w-4" />
                            Reset room
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="mt-5 rounded-full border border-white/80 bg-white/55 px-5 py-3 text-sm text-zinc-600 shadow-sm backdrop-blur">
                      Drag to rotate · Scroll to zoom
                    </div>
                  </div>
                </div>

                <div className="mt-4 text-center text-xs font-semibold uppercase tracking-[0.28em] text-zinc-500 md:mt-5">
                  Choose your coping mechanism
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
                  {ACTIONS.map((item) => {
                    const active = action === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => pulseAction(item.id)}
                        className={cn(
                          'group rounded-[24px] border bg-white/75 p-4 text-left shadow-[0_10px_30px_rgba(0,0,0,0.05)] transition',
                          'hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_18px_40px_rgba(0,0,0,0.08)]',
                          active ? 'border-blue-400 ring-2 ring-blue-200' : 'border-zinc-200'
                        )}
                      >
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-700 transition group-hover:bg-zinc-900 group-hover:text-white">
                          {item.icon}
                        </div>
                        <div className="mt-8 flex items-end justify-between gap-3">
                          <div>
                            <div className={cn('text-[11px] font-semibold uppercase tracking-[0.28em]', active ? 'text-blue-600' : 'text-zinc-900')}>
                              {item.label}
                            </div>
                            <div className={cn('mt-1 text-[10px] uppercase tracking-[0.32em]', active ? 'text-blue-400' : 'text-zinc-400')}>
                              {item.short}
                            </div>
                          </div>
                          <ArrowRight className={cn('h-4 w-4', active ? 'text-blue-500' : 'text-zinc-300')} />
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-[22px] border border-white/80 bg-white/70 p-4 shadow-sm">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-zinc-400">Avatar state</div>
                    <div className="mt-2 text-2xl font-semibold tracking-tight">{status.title}</div>
                    <div className="mt-2 text-sm text-zinc-500">Current response state of the generated avatar.</div>
                  </div>
                  <div className="rounded-[22px] border border-white/80 bg-white/70 p-4 shadow-sm">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-zinc-400">Anger level</div>
                    <div className="mt-2 text-2xl font-semibold tracking-tight">{anger}%</div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-100">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-zinc-800 to-zinc-500"
                        animate={{ width: `${anger}%` }}
                        transition={{ duration: 0.35 }}
                      />
                    </div>
                  </div>
                  <div className="rounded-[22px] border border-white/80 bg-white/70 p-4 shadow-sm">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-zinc-400">Actions taken</div>
                    <div className="mt-2 text-2xl font-semibold tracking-tight">{actionsTaken}</div>
                    <div className="mt-2 text-sm text-zinc-500">One tap = one theatrical response.</div>
                  </div>
                  <div className="rounded-[22px] border border-white/80 bg-white/70 p-4 shadow-sm">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-zinc-400">Session time</div>
                    <div className="mt-2 text-2xl font-semibold tracking-tight">{formatTime(seconds)}</div>
                    <div className="mt-2 text-sm text-zinc-500">A small amount of dignity has been preserved.</div>
                  </div>
                </div>
              </section>

              <aside className="border-t border-zinc-200/70 bg-white/35 px-5 py-5 md:border-t-0 md:border-l md:px-5 md:py-6">
                <div className="space-y-4">
                  <div className="rounded-[26px] border border-white/80 bg-white/75 p-4 shadow-sm">
                    <div className="text-xs font-semibold uppercase tracking-[0.28em] text-zinc-400">Anger level</div>
                    <div className="mt-4 flex items-center justify-center">
                      <div className="relative flex h-36 w-36 items-center justify-center rounded-full border border-zinc-100 bg-[radial-gradient(circle_at_top,#ffffff_0%,#f6f5f2_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]">
                        <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full -rotate-90">
                          <circle cx="60" cy="60" r="44" fill="none" stroke="#ece8e2" strokeWidth="8" />
                          <motion.circle
                            cx="60"
                            cy="60"
                            r="44"
                            fill="none"
                            stroke="#4f8f63"
                            strokeWidth="8"
                            strokeLinecap="round"
                            strokeDasharray={276.46}
                            animate={{ strokeDashoffset: 276.46 - (276.46 * anger) / 100 }}
                            transition={{ duration: 0.35 }}
                          />
                        </svg>
                        <div className="text-center">
                          <div className="text-4xl font-semibold tracking-tight">{anger}%</div>
                          <div className="mt-1 text-xs text-zinc-500">Getting there…</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-[26px] border border-white/80 bg-white/75 p-4 shadow-sm">
                    <div className="text-xs font-semibold uppercase tracking-[0.28em] text-zinc-400">Response state</div>
                    <div className="mt-4 flex items-start gap-3">
                      <div className={cn('mt-1 h-3 w-3 rounded-full', status.color)} />
                      <div>
                        <div className="text-xl font-semibold tracking-tight">{status.title}</div>
                        <div className="mt-2 text-sm leading-6 text-zinc-500">{status.text}</div>
                        <div className="mt-4 h-9 rounded-2xl border border-zinc-100 bg-zinc-50/80 px-3 py-2 text-xs text-zinc-400">
                          <div className="h-full w-full rounded-full bg-[linear-gradient(90deg,rgba(0,0,0,0.04),rgba(0,0,0,0.02))]" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-[26px] border border-white/80 bg-white/75 p-4 shadow-sm">
                    <div className="text-xs font-semibold uppercase tracking-[0.28em] text-zinc-400">Session stats</div>
                    <div className="mt-4 space-y-4 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-500">Actions taken</span>
                        <span className="font-semibold text-zinc-900">{actionsTaken}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-500">Time</span>
                        <span className="font-semibold text-zinc-900">{formatTime(seconds)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-500">Most used</span>
                        <span className="font-semibold text-blue-600">{currentAction.label.toUpperCase()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-[26px] border border-white/80 bg-white/75 p-4 shadow-sm">
                    <div className="text-xs font-semibold uppercase tracking-[0.28em] text-zinc-400">Reset</div>
                    <button
                      onClick={() => {
                        setAvatarState('calm');
                        setAnger(37);
                        setAction('slap');
                        setActionsTaken(3);
                        setSeconds(42);
                      }}
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-3 text-sm font-medium text-zinc-900 shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Reset session
                    </button>
                  </div>
                </div>
              </aside>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}