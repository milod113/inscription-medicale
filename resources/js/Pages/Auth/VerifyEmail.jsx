import PrimaryButton from '@/Components/PrimaryButton';
import { Head, Link, useForm } from '@inertiajs/react';

export default function VerifyEmail({ status }) {
    const { post, processing } = useForm({});

    const submit = (e) => {
        e.preventDefault();

        post(route('verification.send'));
    };

    return (
        <>
            <Head title="Email Verification" />

            <div className="relative min-h-screen overflow-hidden bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
                <div className="absolute inset-0">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.24),_transparent_34%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.18),_transparent_30%),linear-gradient(135deg,_#020617_0%,_#0f172a_45%,_#164e63_100%)]" />
                    <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:72px_72px]" />
                </div>

                <div className="relative grid min-h-screen lg:grid-cols-[1.1fr_0.9fr]">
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
                                        Verification Email
                                    </p>
                                </div>
                            </div>

                            <div className="mt-16 max-w-2xl">
                                <p className="text-sm font-medium uppercase tracking-[0.4em] text-cyan-200/70">
                                    Activation du compte
                                </p>
                                <h1 className="mt-6 text-5xl font-semibold leading-tight tracking-tight">
                                    Verifiez votre adresse email pour activer votre espace candidat.
                                </h1>
                                <p className="mt-6 max-w-xl text-lg leading-8 text-slate-200/80">
                                    Un lien de confirmation a ete envoye a votre adresse email. Cette etape
                                    permet de securiser l'acces a votre dossier d'inscription.
                                </p>
                            </div>

                            <div className="mt-12 grid gap-4 sm:grid-cols-3">
                                {[
                                    ['Email confirme', 'Validation de votre identite numerique'],
                                    ['Acces securise', 'Protection de vos informations personnelles'],
                                    ['Suite du parcours', 'Acces au dashboard apres confirmation'],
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
                            <p>Confirmez votre email avant de continuer sur la plateforme.</p>
                            <p className="whitespace-nowrap text-cyan-100/80">CHU</p>
                        </div>
                    </section>

                    <section className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-6 lg:px-10">
                        <div className="w-full max-w-xl">
                            {status === 'verification-link-sent' && (
                                <div className="mb-4 rounded-2xl border border-emerald-400/25 bg-emerald-400/10 p-4 text-sm font-medium text-emerald-100 backdrop-blur-md">
                                    Un nouveau lien de verification a ete envoye a votre adresse email.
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
                                            <p className="text-xs uppercase tracking-[0.3em] text-cyan-700 dark:text-cyan-300">
                                                CHU
                                            </p>
                                            <p className="text-base font-semibold text-slate-900 dark:text-white">
                                                Verification Email
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="px-6 py-8 sm:px-8 sm:py-10">
                                    <div className="mb-8">
                                        <p className="text-sm font-medium uppercase tracking-[0.3em] text-cyan-700 dark:text-cyan-300">
                                            Confirmation
                                        </p>
                                        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
                                            Verifiez votre boite mail
                                        </h2>
                                        <p className="mt-3 max-w-md text-sm leading-6 text-slate-600 dark:text-slate-300">
                                            Avant de commencer, confirmez votre adresse email en cliquant sur le lien
                                            que nous venons de vous envoyer. Si vous ne l'avez pas recu, nous pouvons
                                            vous en renvoyer un autre.
                                        </p>
                                    </div>

                                    <form onSubmit={submit} className="space-y-5">
                                        <div className="rounded-[1.5rem] border border-cyan-100 bg-cyan-50 p-5 dark:border-cyan-500/20 dark:bg-cyan-500/10">
                                            <p className="text-sm font-semibold text-cyan-900 dark:text-cyan-100">
                                                Etape requise
                                            </p>
                                            <p className="mt-2 text-sm leading-6 text-cyan-800 dark:text-cyan-200/85">
                                                Tant que votre adresse email n'est pas verifiee, certaines pages comme
                                                le dashboard resteront protegees.
                                            </p>
                                        </div>

                                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                            <PrimaryButton
                                                className="justify-center rounded-2xl bg-gradient-to-r from-cyan-700 via-sky-700 to-emerald-600 px-4 py-3 font-semibold text-white shadow-lg shadow-cyan-900/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-cyan-600 hover:via-sky-600 hover:to-emerald-500 disabled:cursor-not-allowed disabled:opacity-50 disabled:transform-none"
                                                disabled={processing}
                                            >
                                                {processing
                                                    ? 'Envoi en cours...'
                                                    : 'Renvoyer le lien de verification'}
                                            </PrimaryButton>

                                            <Link
                                                href={route('logout')}
                                                method="post"
                                                as="button"
                                                className="text-sm font-medium text-cyan-700 transition-colors hover:text-cyan-600 hover:underline underline-offset-4 dark:text-cyan-300 dark:hover:text-cyan-200"
                                            >
                                                Se deconnecter
                                            </Link>
                                        </div>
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
