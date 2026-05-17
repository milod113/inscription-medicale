import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        specialty: '',
        medical_code: '',
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const submit = (e) => {
        e.preventDefault();
        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    const specialties = [
        { value: 'allergy_immunology', label: 'Allergologie et Immunologie' },
        { value: 'anesthesiology', label: 'Anesthesie-Reanimation' },
        { value: 'cardiology', label: 'Cardiologie' },
        { value: 'dermatology', label: 'Dermatologie' },
        { value: 'emergency_medicine', label: "Medecine d'Urgence" },
        { value: 'endocrinology', label: 'Endocrinologie' },
        { value: 'gastroenterology', label: 'Gastroenterologie' },
        { value: 'general_practice', label: 'Medecine Generale' },
        { value: 'geriatrics', label: 'Geriatrie' },
        { value: 'gynecology', label: 'Gynecologie' },
        { value: 'hematology', label: 'Hematologie' },
        { value: 'infectious_diseases', label: 'Maladies Infectieuses' },
        { value: 'internal_medicine', label: 'Medecine Interne' },
        { value: 'nephrology', label: 'Nephrologie' },
        { value: 'neurology', label: 'Neurologie' },
        { value: 'neurosurgery', label: 'Neurochirurgie' },
        { value: 'obstetrics', label: 'Obstetrique' },
        { value: 'oncology', label: 'Oncologie' },
        { value: 'ophthalmology', label: 'Ophtalmologie' },
        { value: 'orthopedics', label: 'Orthopedie' },
        { value: 'otorhinolaryngology', label: 'ORL' },
        { value: 'pediatrics', label: 'Pediatrie' },
        { value: 'physical_medicine', label: 'Medecine Physique et Readaptation' },
        { value: 'plastic_surgery', label: 'Chirurgie Plastique' },
        { value: 'psychiatry', label: 'Psychiatrie' },
        { value: 'pulmonology', label: 'Pneumologie' },
        { value: 'radiology', label: 'Radiologie' },
        { value: 'rheumatology', label: 'Rhumatologie' },
        { value: 'sports_medicine', label: 'Medecine du Sport' },
        { value: 'surgery_general', label: 'Chirurgie Generale' },
        { value: 'surgery_pediatric', label: 'Chirurgie Pediatrique' },
        { value: 'surgery_thoracic', label: 'Chirurgie Thoracique' },
        { value: 'surgery_vascular', label: 'Chirurgie Vasculaire' },
        { value: 'urology', label: 'Urologie' },
    ];

    return (
        <>
            <Head title="Inscription - CHU" />

            <div className="relative min-h-screen overflow-hidden bg-[#f4f8fb] dark:bg-slate-950">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(8,145,178,0.16),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(22,163,74,0.14),_transparent_30%),linear-gradient(180deg,_#eff6ff_0%,_#f8fafc_42%,_#ecfeff_100%)]" />
                <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(rgba(15,23,42,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,0.04)_1px,transparent_1px)] [background-size:48px_48px]" />

                <div className="relative grid min-h-screen lg:grid-cols-[0.95fr_1.05fr]">
                    <section className="hidden border-r border-white/60 bg-slate-950 px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
                        <div>
                            <div className="inline-flex items-center gap-4 rounded-full border border-white/10 bg-white/10 px-5 py-3 backdrop-blur-md">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white p-2 shadow-lg shadow-cyan-950/25">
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
                                        Parcours Resident
                                    </p>
                                </div>
                            </div>

                            <div className="mt-16 max-w-2xl">
                                <p className="text-sm font-medium uppercase tracking-[0.4em] text-cyan-200/70">
                                    Nouvelle inscription
                                </p>
                                <h1 className="mt-6 text-5xl font-semibold leading-tight tracking-tight">
                                    Creez votre compte et lancez votre parcours medical sur une interface claire.
                                </h1>
                                <p className="mt-6 max-w-xl text-lg leading-8 text-slate-200/80">
                                    Centralisez votre dossier, choisissez votre specialite et suivez chaque etape
                                    de votre inscription depuis un seul espace.
                                </p>
                            </div>

                            <div className="mt-12 space-y-4">
                                {[
                                    'Acces a de nombreuses specialites medicales',
                                    'Formulaire structure pour les profils residents',
                                    'Suivi plus simple des candidatures et affectations',
                                ].map((item) => (
                                    <div
                                        key={item}
                                        className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/10 px-5 py-4 backdrop-blur-md"
                                    >
                                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/15 text-cyan-200">
                                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                            </svg>
                                        </div>
                                        <p className="text-sm leading-6 text-slate-100">{item}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="rounded-3xl border border-white/10 bg-white/10 p-6 backdrop-blur-md">
                            <p className="text-sm uppercase tracking-[0.3em] text-cyan-100/70">
                                Parcours guide
                            </p>
                            <p className="mt-4 text-base leading-7 text-slate-200/85">
                                Remplissez vos informations professionnelles, choisissez votre specialite et
                                finalisez votre acces en quelques minutes.
                            </p>
                        </div>
                    </section>

                    <section className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-6 lg:px-10">
                        <div className="w-full max-w-2xl rounded-[2rem] border border-white/70 bg-white/85 shadow-[0_45px_120px_rgba(15,23,42,0.18)] backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/88 dark:shadow-[0_45px_120px_rgba(2,6,23,0.45)]">
                            <div className="border-b border-slate-200/70 px-6 py-5 sm:px-8 lg:hidden dark:border-white/10 dark:bg-slate-800/70">
                                <div className="flex items-center gap-4">
                                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white p-2 shadow-md">
                                        <img
                                            src="/Logo%20CHU.jpg"
                                            alt="Logo CHU"
                                            className="max-h-full max-w-full object-contain"
                                        />
                                    </div>
                                    <div>
                                        <p className="text-xs uppercase tracking-[0.3em] text-cyan-700">CHU</p>
                                        <p className="text-base font-semibold text-slate-900 dark:text-white">Inscription Resident</p>
                                    </div>
                                </div>
                            </div>

                            <div className="px-6 py-8 sm:px-8 sm:py-10">
                                <div className="mb-8">
                                        <p className="text-sm font-medium uppercase tracking-[0.3em] text-cyan-700 dark:text-cyan-300">
                                        Creer un compte
                                    </p>
                                    <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
                                        Votre espace resident
                                    </h2>
                                    <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                                        Completez le formulaire pour acceder a la plateforme officielle de gestion
                                        des concours et candidatures.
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

                                    <div className="grid gap-5 md:grid-cols-2">
                                        <div className="group md:col-span-2">
                                            <InputLabel htmlFor="name" value="Nom complet" className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200" />
                                            <div className="relative">
                                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                                    <svg className="h-5 w-5 text-slate-400 group-focus-within:text-cyan-700 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                                    </svg>
                                                </div>
                                                <TextInput
                                                    id="name"
                                                    name="name"
                                                    value={data.name}
                                                    className="block w-full rounded-2xl border-slate-200 bg-slate-50/80 pl-10 text-slate-900 placeholder-slate-400 transition-all duration-200 focus:border-cyan-700 focus:ring-cyan-700/20 dark:border-white/10 dark:bg-slate-800/80 dark:text-white dark:placeholder-slate-500"
                                                    autoComplete="name"
                                                    isFocused={true}
                                                    onChange={(e) => setData('name', e.target.value)}
                                                    placeholder="Dr. Sophie Martin"
                                                    required
                                                />
                                            </div>
                                            <InputError message={errors.name} className="mt-2 text-sm text-rose-500" />
                                        </div>

                                        <div className="group md:col-span-2">
                                            <InputLabel htmlFor="email" value="Adresse email professionnelle" className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200" />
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
                                                    onChange={(e) => setData('email', e.target.value)}
                                                    placeholder="sophie.martin@chu.fr"
                                                    required
                                                />
                                            </div>
                                            <InputError message={errors.email} className="mt-2 text-sm text-rose-500" />
                                        </div>

                                        <div className="group">
                                            <InputLabel htmlFor="specialty" value="Specialite visee" className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200" />
                                            <div className="relative">
                                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                                    <svg className="h-5 w-5 text-slate-400 group-focus-within:text-cyan-700 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                                                    </svg>
                                                </div>
                                                <select
                                                    id="specialty"
                                                    name="specialty"
                                                    value={data.specialty}
                                                    onChange={(e) => setData('specialty', e.target.value)}
                                                    className="block w-full appearance-none rounded-2xl border-slate-200 bg-slate-50/80 py-2.5 pl-10 pr-10 text-slate-900 transition-all duration-200 focus:border-cyan-700 focus:ring-cyan-700/20 dark:border-white/10 dark:bg-slate-800/80 dark:text-white"
                                                    required
                                                >
                                                    <option value="">Selectionner une specialite</option>
                                                    {specialties.map((specialty) => (
                                                        <option key={specialty.value} value={specialty.value}>
                                                            {specialty.label}
                                                        </option>
                                                    ))}
                                                </select>
                                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                                                    <svg className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                                    </svg>
                                                </div>
                                            </div>
                                            <InputError message={errors.specialty} className="mt-2 text-sm text-rose-500" />
                                        </div>

                                        <div className="group">
                                            <InputLabel htmlFor="medical_code" value="Code medecin" className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200" />
                                            <div className="relative">
                                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                                    <svg className="h-5 w-5 text-slate-400 group-focus-within:text-cyan-700 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                                                    </svg>
                                                </div>
                                                <TextInput
                                                    id="medical_code"
                                                    type="text"
                                                    name="medical_code"
                                                    value={data.medical_code}
                                                    className="block w-full rounded-2xl border-slate-200 bg-slate-50/80 pl-10 text-slate-900 placeholder-slate-400 transition-all duration-200 focus:border-cyan-700 focus:ring-cyan-700/20 dark:border-white/10 dark:bg-slate-800/80 dark:text-white dark:placeholder-slate-500"
                                                    autoComplete="off"
                                                    onChange={(e) => setData('medical_code', e.target.value)}
                                                    placeholder="10002012345"
                                                    required
                                                />
                                            </div>
                                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Identifiant RPPS ou IDEL</p>
                                            <InputError message={errors.medical_code} className="mt-2 text-sm text-rose-500" />
                                        </div>

                                        <div className="group">
                                            <InputLabel htmlFor="password" value="Mot de passe" className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200" />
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
                                                    autoComplete="new-password"
                                                    onChange={(e) => setData('password', e.target.value)}
                                                    placeholder="........"
                                                    required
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

                                        <div className="group">
                                            <InputLabel htmlFor="password_confirmation" value="Confirmer le mot de passe" className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200" />
                                            <div className="relative">
                                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                                    <svg className="h-5 w-5 text-slate-400 group-focus-within:text-cyan-700 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                                    </svg>
                                                </div>
                                                <TextInput
                                                    id="password_confirmation"
                                                    type={showConfirmPassword ? 'text' : 'password'}
                                                    name="password_confirmation"
                                                    value={data.password_confirmation}
                                                    className="block w-full rounded-2xl border-slate-200 bg-slate-50/80 pl-10 pr-10 text-slate-900 placeholder-slate-400 transition-all duration-200 focus:border-cyan-700 focus:ring-cyan-700/20 dark:border-white/10 dark:bg-slate-800/80 dark:text-white dark:placeholder-slate-500"
                                                    autoComplete="new-password"
                                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                                    placeholder="........"
                                                    required
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                    className="absolute inset-y-0 right-0 pr-3 text-slate-400 transition-colors hover:text-slate-700 dark:hover:text-slate-200"
                                                >
                                                    {showConfirmPassword ? (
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
                                            <InputError message={errors.password_confirmation} className="mt-2 text-sm text-rose-500" />
                                        </div>
                                    </div>

                                    <div className="pt-2">
                                        <PrimaryButton
                                            className="w-full justify-center rounded-2xl bg-gradient-to-r from-cyan-700 via-sky-700 to-emerald-600 px-4 py-3 text-base font-semibold text-white shadow-lg shadow-cyan-900/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-cyan-600 hover:via-sky-600 hover:to-emerald-500 disabled:cursor-not-allowed disabled:opacity-50 disabled:transform-none"
                                            disabled={processing}
                                        >
                                            {processing ? (
                                                <span className="flex items-center justify-center gap-2">
                                                    <svg className="h-5 w-5 animate-spin text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                    </svg>
                                                    Creation en cours...
                                                </span>
                                            ) : (
                                                'Creer mon compte'
                                            )}
                                        </PrimaryButton>
                                    </div>

                                    <div className="flex flex-col gap-3 border-t border-slate-200 pt-5 text-sm text-slate-600 dark:border-white/10 dark:text-slate-300 sm:flex-row sm:items-center sm:justify-between">
                                        <p>Deja un compte ?</p>
                                        <Link
                                            href={route('login')}
                                            className="font-semibold text-cyan-700 transition-colors hover:text-cyan-600 hover:underline underline-offset-4"
                                        >
                                            Se connecter
                                        </Link>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
}
