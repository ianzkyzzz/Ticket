import InputError from '@/components/input-error';
import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle, Lock, Mail, User } from 'lucide-react';
import { FormEventHandler, useEffect, useState } from 'react';

interface RegisterForm {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
}

const slides = [
    {
        bg: 'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)',
        title: 'Streamline Your Support',
        subtitle: 'Submit and track IT requests with ease — anytime, anywhere.',
        icon: (
            <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-48 h-48 opacity-30">
                <rect x="10" y="20" width="100" height="70" rx="6" stroke="white" strokeWidth="3"/>
                <rect x="22" y="35" width="40" height="5" rx="2" fill="white"/>
                <rect x="22" y="48" width="60" height="5" rx="2" fill="white"/>
                <rect x="22" y="61" width="50" height="5" rx="2" fill="white"/>
                <circle cx="88" cy="78" r="16" fill="#22d3ee" fillOpacity="0.6"/>
                <path d="M82 78l4 4 8-8" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
        ),
    },
    {
        bg: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
        title: 'Track Every Request',
        subtitle: 'Real-time status updates keep you informed at every step.',
        icon: (
            <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-48 h-48 opacity-30">
                <circle cx="60" cy="60" r="48" stroke="white" strokeWidth="3"/>
                <path d="M60 30v30l20 12" stroke="#a78bfa" strokeWidth="3" strokeLinecap="round"/>
                <circle cx="60" cy="60" r="4" fill="white"/>
            </svg>
        ),
    },
    {
        bg: 'linear-gradient(135deg, #0d1b2a 0%, #1b4332 50%, #2d6a4f 100%)',
        title: 'Resolve Issues Faster',
        subtitle: 'Assign technicians, set priorities, and close tickets efficiently.',
        icon: (
            <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-48 h-48 opacity-30">
                <path d="M30 60l20 20 40-40" stroke="#4ade80" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="60" cy="60" r="48" stroke="white" strokeWidth="3"/>
            </svg>
        ),
    },
];

export default function Register() {
    const [current, setCurrent] = useState(0);
    const [fading, setFading] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm<RegisterForm>({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    useEffect(() => {
        const timer = setInterval(() => {
            setFading(true);
            setTimeout(() => {
                setCurrent((c) => (c + 1) % slides.length);
                setFading(false);
            }, 500);
        }, 4000);
        return () => clearInterval(timer);
    }, []);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('register'), { onFinish: () => reset('password', 'password_confirmation') });
    };

    const slide = slides[current];

    return (
        <>
            <Head title="Register" />
            <div className="flex min-h-screen w-full">

                {/* LEFT — Photo Slider */}
                <div
                    className="hidden lg:flex flex-col items-center justify-center flex-1 relative overflow-hidden"
                    style={{ background: slide.bg, transition: 'background 0.8s ease' }}
                >
                    <div className="absolute inset-0 opacity-10"
                        style={{ backgroundImage: 'radial-gradient(circle at 25% 25%, white 1px, transparent 1px), radial-gradient(circle at 75% 75%, white 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

                    <div className="absolute top-8 left-8">
                        <img src="/images/logo-full.png" alt="LPDHI" className="h-14 object-contain" style={{ filter: 'brightness(0) invert(1)', opacity: 0.85 }} />
                    </div>

                    <div
                        className="flex flex-col items-center text-center px-16 z-10"
                        style={{ opacity: fading ? 0 : 1, transition: 'opacity 0.5s ease' }}
                    >
                        <div className="mb-8">{slide.icon}</div>
                        <h2 className="text-4xl font-bold text-white mb-4 tracking-tight">{slide.title}</h2>
                        <p className="text-white/70 text-lg max-w-md leading-relaxed">{slide.subtitle}</p>
                    </div>

                    <div className="absolute bottom-10 flex gap-2">
                        {slides.map((_, i) => (
                            <button
                                key={i}
                                onClick={() => { setFading(true); setTimeout(() => { setCurrent(i); setFading(false); }, 400); }}
                                className="rounded-full transition-all duration-300"
                                style={{ width: i === current ? 28 : 10, height: 10, background: i === current ? 'white' : 'rgba(255,255,255,0.4)' }}
                            />
                        ))}
                    </div>
                </div>

                {/* RIGHT — Black Register Panel */}
                <div className="flex flex-col items-center justify-center w-full lg:w-[420px] shrink-0 bg-black px-10 py-12">

                    <div className="mb-8 text-center">
                        <img src="/images/logo-full.png" alt="LPDHI" className="h-16 object-contain mx-auto mb-4" style={{ filter: 'brightness(0) invert(1)' }} />
                        <p className="text-white/40 text-xs tracking-widest uppercase">Ticket Management System</p>
                    </div>

                    <h1 className="text-white text-xl font-semibold mb-8 tracking-wide">CREATE AN ACCOUNT</h1>

                    <form onSubmit={submit} className="w-full flex flex-col gap-4">

                        {/* Name */}
                        <div className="flex flex-col gap-1">
                            <div className="flex items-center rounded-md border border-white/20 bg-white/5 overflow-hidden focus-within:border-white/50 transition-colors">
                                <span className="px-3 text-white/40"><User className="h-4 w-4" /></span>
                                <input
                                    id="name"
                                    type="text"
                                    required
                                    autoFocus
                                    autoComplete="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="Full name"
                                    className="flex-1 bg-transparent py-3 pr-3 text-sm text-white placeholder-white/30 outline-none"
                                />
                            </div>
                            <InputError message={errors.name} />
                        </div>

                        {/* Email */}
                        <div className="flex flex-col gap-1">
                            <div className="flex items-center rounded-md border border-white/20 bg-white/5 overflow-hidden focus-within:border-white/50 transition-colors">
                                <span className="px-3 text-white/40"><Mail className="h-4 w-4" /></span>
                                <input
                                    id="email"
                                    type="email"
                                    required
                                    autoComplete="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="Email address"
                                    className="flex-1 bg-transparent py-3 pr-3 text-sm text-white placeholder-white/30 outline-none"
                                />
                            </div>
                            <InputError message={errors.email} />
                        </div>

                        {/* Password */}
                        <div className="flex flex-col gap-1">
                            <div className="flex items-center rounded-md border border-white/20 bg-white/5 overflow-hidden focus-within:border-white/50 transition-colors">
                                <span className="px-3 text-white/40"><Lock className="h-4 w-4" /></span>
                                <input
                                    id="password"
                                    type="password"
                                    required
                                    autoComplete="new-password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="Password"
                                    className="flex-1 bg-transparent py-3 pr-3 text-sm text-white placeholder-white/30 outline-none"
                                />
                            </div>
                            <InputError message={errors.password} />
                        </div>

                        {/* Confirm Password */}
                        <div className="flex flex-col gap-1">
                            <div className="flex items-center rounded-md border border-white/20 bg-white/5 overflow-hidden focus-within:border-white/50 transition-colors">
                                <span className="px-3 text-white/40"><Lock className="h-4 w-4" /></span>
                                <input
                                    id="password_confirmation"
                                    type="password"
                                    required
                                    autoComplete="new-password"
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    placeholder="Confirm password"
                                    className="flex-1 bg-transparent py-3 pr-3 text-sm text-white placeholder-white/30 outline-none"
                                />
                            </div>
                            <InputError message={errors.password_confirmation} />
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={processing}
                            className="mt-2 w-full flex items-center justify-center gap-2 rounded-md bg-white py-3 text-sm font-semibold text-black hover:bg-white/90 active:bg-white/80 transition-colors disabled:opacity-60"
                        >
                            {processing ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
                            {processing ? 'Creating account…' : 'Create Account'}
                        </button>
                    </form>

                    <p className="mt-6 text-white/40 text-sm">
                        Already have an account?{' '}
                        <a href={route('login')} className="text-white/70 hover:text-white transition-colors underline underline-offset-2">
                            Log in
                        </a>
                    </p>
                </div>
            </div>
        </>
    );
}
