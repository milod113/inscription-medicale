import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const [showPassword, setShowPassword] = useState(false);

    const submit = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <>
            <Head title="Connexion - CHU" />

            <div className="relative min-h-screen overflow-hidden bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
                <div className="absolute inset-0">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.24),_transparent_34%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.18),_transparent_30%),linear-gradient(135deg,_#020617_0%,_#0f172a_45%,_#164e63_100%)]" />
                    <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:72px_72px]" />
                </div>

                <div className="relative grid min-h-screen lg:grid-cols-[1.15fr_0.85fr]">
                    <section className="hidden px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
                        <div>
                            <div className="inline-flex items-center gap-4 rounded-full border border-white/15 bg-white/10 px-5 py-3 backdrop-blur-md">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/95 p-2 shadow-lg shadow-cyan-950/30">
                                    <img
                                        src="/Logo%20CHU.jpg"
                                        alt="Logo CHU"
                                        className="max-h-full max-w-full rounded-xl object-contain"
                                    />
                                </div>
                                <div>
                                    <p className="text-xs uppercase tracking-[0.35em] text-cyan-100/70">
                                        CHU
                                    </p>
                                    <p className="text-lg font-semibold tracking-tight">
                                        Plateforme Concours Medical
                                    </p>
                                </div>
                            </div>

                            <div className="mt-16 max-w-2xl">
                                <p className="text-sm font-medium uppercase tracking-[0.4em] text-cyan-200/70">
                                    Espace d'authentification
                                </p>
                                <h1 className="mt-6 text-5xl font-semibold leading-tight tracking-tight">
                                    Accedez a votre espace de gestion des concours et des candidatures.
                                </h1>
                                <p className="mt-6 max-w-xl text-lg leading-8 text-slate-200/80">
                                    Une interface centralisee pour suivre les soumissions, verifier les dossiers
                                    et piloter les etapes d'admission en toute simplicite.
                                </p>
                            </div>

                            <div className="mt-12 grid gap-4 sm:grid-cols-3">
                                {[
                                    ['Suivi centralise', 'Toutes les candidatures au meme endroit'],
                                    ['Acces securise', 'Connexion reservee aux utilisateurs autorises'],
                                    ['Pilotage rapide', 'Traitement plus fluide des dossiers'],
                                ].map(([title, description]) => (
                                    <div
                                        key={title}
                                        className="rounded-3xl border border-white/10 bg-white/10 p-5 backdrop-blur-md"
                                    >
                                        <p className="text-sm font-semibold text-white">{title}</p>
                                        <p className="mt-2 text-sm leading-6 text-slate-200/75">
                                            {description}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex items-center justify-between gap-6 rounded-3xl border border-white/10 bg-white/10 px-6 py-5 text-sm text-slate-200/80 backdrop-blur-md">
                            <p>Plateforme institutionnelle dediee aux concours medicaux.</p>
                            <p className="whitespace-nowrap text-cyan-100/80">
                                {new Date().getFullYear()} CHU
                            </p>
                        </div>
                    </section>

                    <section className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-6 lg:px-10">
                        <div className="w-full max-w-xl">
                            {status && (
                                <div className="mb-4 rounded-2xl border border-emerald-400/25 bg-emerald-400/10 p-4 text-sm font-medium text-emerald-100 backdrop-blur-md">
                                    {status}
                                </div>
                            )}

                            <div className="overflow-hidden rounded-[2rem] border border-slate-200/70 bg-white/92 shadow-[0_40px_120px_rgba(15,23,42,0.15)] backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/88 dark:shadow-[0_40px_120px_rgba(2,6,23,0.45)]">
                                <div className="border-b border-slate-200/70 bg-slate-50/80 px-6 py-5 sm:px-8 lg:hidden dark:border-white/10 dark:bg-slate-800/80">
                                    <div className="flex items-center gap-4">
                                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white p-2 shadow-md">
                                            <img
                                                src="/Logo%20CHU.jpg"
                                                alt="Logo CHU"
                                                className="max-h-full max-w-full object-contain"
                                            />
                                        </div>
                                        <div>
                                            <p className="text-xs uppercase tracking-[0.3em] text-cyan-700">
                                                CHU
                                            </p>
                                            <p className="text-base font-semibold text-slate-900 dark:text-white">
                                                Concours Medical
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="px-6 py-8 sm:px-8 sm:py-10">
                                    <div className="mb-8">
                                        <p className="text-sm font-medium uppercase tracking-[0.3em] text-cyan-700 dark:text-cyan-300">
                                            Connexion
                                        </p>
                                        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
                                            Bienvenue
                                        </h2>
                                        <p className="mt-3 max-w-md text-sm leading-6 text-slate-600 dark:text-slate-300">
                                            Connectez-vous pour acceder a votre espace administrateur et gerer
                                            les concours en cours.
                                        </p>
                                    </div>

                                    <form onSubmit={submit} className="space-y-5">
                                        <a
                                            href={route('auth.google.redirect')}
                                            className="flex w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
                                        >
                                            <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                                                <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.2.8 3.9 1.5l2.7-2.6C17 3.4 14.7 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z" />
                                                <path fill="#34A853" d="M3.6 7.6l3.2 2.3C7.7 7.7 9.6 6 12 6c1.9 0 3.2.8 3.9 1.5l2.7-2.6C17 3.4 14.7 2.5 12 2.5c-3.7 0-6.9 2.1-8.4 5.1z" />
                                                <path fill="#4A90E2" d="M12 21.5c2.6 0 4.8-.9 6.4-2.5l-3.1-2.5c-.8.6-1.9 1-3.3 1-4 0-5.2-2.6-5.5-3.8l-3.2 2.5c1.5 3.1 4.7 5.3 8.7 5.3z" />
                                                <path fill="#FBBC05" d="M6.5 13.7c-.1-.5-.2-1.1-.2-1.7s.1-1.1.2-1.7L3.3 7.8C2.8 9 2.5 10.5 2.5 12s.3 3 .8 4.2l3.2-2.5z" />
                                            </svg>
                                            Continuer avec Google
                                        </a>

                                        <div className="relative">
                                            <div className="absolute inset-0 flex items-center">
                                                <div className="w-full border-t border-slate-200 dark:border-white/10"></div>
                                            </div>
                                            <div className="relative flex justify-center text-xs uppercase tracking-[0.3em]">
                                                <span className="bg-white px-4 text-slate-400 dark:bg-slate-900 dark:text-slate-500">
                                                    ou avec email
                                                </span>
                                            </div>
                                        </div>

                                        <div className="group">
                                            <InputLabel
                                                htmlFor="email"
                                                value="Adresse email"
                                                className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                                            />
                                            <div className="relative">
                                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                                    <svg className="h-5 w-5 text-slate-400 group-focus-within:text-cyan-700 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                                                    </svg>
                                                </div>
                                                <TextInput
                                                    id="email"
                                                    type="email"
                                                    name="email"
                                                    value={data.email}
                                                    className="block w-full rounded-2xl border-slate-200 bg-slate-50/80 pl-10 text-slate-900 placeholder-slate-400 transition-all duration-200 focus:border-cyan-700 focus:ring-cyan-700/20 dark:border-white/10 dark:bg-slate-800/80 dark:text-white dark:placeholder-slate-500"
                                                    autoComplete="username"
                                                    isFocused={true}
                                                    placeholder="nom@exemple.com"
                                                    onChange={(e) => setData('email', e.target.value)}
                                                />
                                            </div>
                                            <InputError message={errors.email} className="mt-2 text-sm text-rose-500" />
                                        </div>

                                        <div className="group">
                                            <InputLabel
                                                htmlFor="password"
                                                value="Mot de passe"
                                                className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                                            />
                                            <div className="relative">
                                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                                    <svg className="h-5 w-5 text-slate-400 group-focus-within:text-cyan-700 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                                    </svg>
                                                </div>
                                                <TextInput
                                                    id="password"
                                                    type={showPassword ? 'text' : 'password'}
                                                    name="password"
                                                    value={data.password}
                                                    className="block w-full rounded-2xl border-slate-200 bg-slate-50/80 pl-10 pr-10 text-slate-900 placeholder-slate-400 transition-all duration-200 focus:border-cyan-700 focus:ring-cyan-700/20 dark:border-white/10 dark:bg-slate-800/80 dark:text-white dark:placeholder-slate-500"
                                                    autoComplete="current-password"
                                                    placeholder="........"
                                                    onChange={(e) => setData('password', e.target.value)}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    className="absolute inset-y-0 right-0 pr-3 text-slate-400 transition-colors hover:text-slate-700 dark:hover:text-slate-200"
                                                >
                                                    {showPassword ? (
                                                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                                        </svg>
                                                    ) : (
                                                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                        </svg>
                                                    )}
                                                </button>
                                            </div>
                                            <InputError message={errors.password} className="mt-2 text-sm text-rose-500" />
                                        </div>

                                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                            <label className="flex cursor-pointer items-center">
                                                <Checkbox
                                                    name="remember"
                                                    checked={data.remember}
                                                    onChange={(e) => setData('remember', e.target.checked)}
                                                    className="rounded border-slate-300 text-cyan-700 shadow-sm focus:ring-cyan-700/20"
                                                />
                                                <span className="ms-2 text-sm text-slate-600 dark:text-slate-300">
                                                    Se souvenir de moi
                                                </span>
                                            </label>

                                            {canResetPassword && (
                                                <Link
                                                    href={route('password.request')}
                                                    className="text-sm font-medium text-cyan-700 transition-colors hover:text-cyan-600 hover:underline underline-offset-4"
                                                >
                                                    Mot de passe oublie ?
                                                </Link>
                                            )}
                                        </div>

                                        <div className="pt-2">
                                            <PrimaryButton
                                                className="w-full justify-center rounded-2xl bg-gradient-to-r from-cyan-700 via-sky-700 to-emerald-600 px-4 py-3 font-semibold text-white shadow-lg shadow-cyan-900/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-cyan-600 hover:via-sky-600 hover:to-emerald-500 disabled:cursor-not-allowed disabled:opacity-50 disabled:transform-none"
                                                disabled={processing}
                                            >
                                                {processing ? (
                                                    <span className="flex items-center gap-2">
                                                        <svg className="h-5 w-5 animate-spin text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                        </svg>
                                                        Connexion en cours...
                                                    </span>
                                                ) : (
                                                    'Se connecter'
                                                )}
                                            </PrimaryButton>
                                        </div>

                                        <p className="text-center text-sm text-slate-600 dark:text-slate-300">
                                            Pas encore de compte ?{' '}
                                            <Link
                                                href={route('register')}
                                                className="font-semibold text-cyan-700 transition-colors hover:text-cyan-600 hover:underline underline-offset-4"
                                            >
                                                S'inscrire
                                            </Link>
                                        </p>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
}
