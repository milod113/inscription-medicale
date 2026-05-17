import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Calendar,
    CheckCircle2,
    Clock3,
    FolderOpen,
    LayoutDashboard,
    ShieldCheck,
    Sparkles,
    Stethoscope,
} from 'lucide-react';

function formatDate(value) {
    if (!value) return 'Non definie';

    return new Intl.DateTimeFormat('fr-FR', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(value));
}

function StatusBadge({ isOpen }) {
    return (
        <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold tracking-[0.18em] uppercase ${
                isOpen
                    ? 'border-emerald-300/40 bg-emerald-400/10 text-emerald-200'
                    : 'border-slate-300/15 bg-slate-300/10 text-slate-300'
            }`}
        >
            <span className={`h-2 w-2 rounded-full ${isOpen ? 'bg-emerald-300' : 'bg-slate-400'}`} />
            {isOpen ? 'Ouverte' : 'Publiee'}
        </span>
    );
}

function CampaignCard({ campaign }) {
    return (
        <article className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/8 p-6 shadow-[0_25px_80px_rgba(2,6,23,0.22)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-cyan-300/25 hover:bg-white/10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(34,211,238,0.14),_transparent_32%),radial-gradient(circle_at_bottom_left,_rgba(16,185,129,0.1),_transparent_28%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

            <div className="relative">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                        <StatusBadge isOpen={campaign.is_open} />
                        <h3 className="mt-4 text-xl font-semibold tracking-tight text-white sm:text-2xl">
                            {campaign.title}
                        </h3>
                        <p className="mt-3 max-w-xl text-sm leading-7 text-slate-300/80">
                            {campaign.description || "Aucune description n'a encore ete ajoutee pour cette campagne."}
                        </p>
                    </div>

                    <div className="hidden h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-cyan-200 sm:flex">
                        <FolderOpen className="h-5 w-5" />
                    </div>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border border-white/8 bg-slate-900/20 p-4">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-200">
                                <Calendar className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Debut</p>
                                <p className="mt-1 text-sm font-medium text-slate-100">
                                    {formatDate(campaign.starts_at)}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-white/8 bg-slate-900/20 p-4">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-200">
                                <Clock3 className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Fin</p>
                                <p className="mt-1 text-sm font-medium text-slate-100">
                                    {formatDate(campaign.ends_at)}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                    <Link
                        href={route('registrations.show', campaign.slug)}
                        className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold transition-all duration-200 sm:w-auto ${
                            campaign.is_open
                                ? 'bg-gradient-to-r from-cyan-600 via-sky-600 to-emerald-500 text-white hover:-translate-y-0.5 hover:from-cyan-500 hover:via-sky-500 hover:to-emerald-400'
                                : 'border border-white/10 bg-white/8 text-slate-100 hover:bg-white/12'
                        }`}
                    >
                        <span>{campaign.is_open ? "S'inscrire maintenant" : 'Voir la campagne'}</span>
                        <ArrowRight className="h-4 w-4" />
                    </Link>

                    <span className="w-full rounded-full border border-white/10 bg-white/5 px-3 py-2 text-center text-xs text-slate-400 sm:w-auto">
                        /{campaign.slug}
                    </span>
                </div>
            </div>
        </article>
    );
}

export default function Welcome({ auth, campaigns = [] }) {
    const openCampaigns = campaigns.filter((campaign) => campaign.is_open);

    return (
        <>
            <Head title="Concours et Campagnes" />

            <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
                <div className="absolute inset-0">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.22),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.18),_transparent_28%),linear-gradient(135deg,_#020617_0%,_#0f172a_46%,_#164e63_100%)]" />
                    <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:72px_72px]" />
                </div>

                <div className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                    <header className="rounded-[2rem] border border-white/10 bg-white/8 px-5 py-5 shadow-[0_25px_80px_rgba(2,6,23,0.25)] backdrop-blur-xl sm:px-8">
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                            <div className="flex items-center gap-3 sm:gap-4">
                                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white p-2 shadow-lg shadow-cyan-950/25">
                                    <img
                                        src="/Logo%20CHU.jpg"
                                        alt="Logo CHU"
                                        className="max-h-full max-w-full rounded-xl object-contain"
                                    />
                                </div>
                                <div>
                                    <p className="text-xs uppercase tracking-[0.35em] text-cyan-100/70">CHU</p>
                                    <p className="text-base font-semibold tracking-tight text-white sm:text-lg">
                                        Plateforme Concours Medical
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                                {auth.user ? (
                                    <Link
                                        href={route('dashboard')}
                                        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-600 via-sky-600 to-emerald-500 px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:from-cyan-500 hover:via-sky-500 hover:to-emerald-400 sm:w-auto"
                                    >
                                        <LayoutDashboard className="h-4 w-4" />
                                        Tableau de bord
                                    </Link>
                                ) : (
                                    <>
                                        <Link
                                            href={route('login')}
                                            className="w-full rounded-2xl border border-white/10 bg-white/8 px-5 py-3 text-center text-sm font-semibold text-slate-100 transition-colors hover:bg-white/12 sm:w-auto"
                                        >
                                            Connexion
                                        </Link>
                                        <Link
                                            href={route('register')}
                                            className="w-full rounded-2xl bg-gradient-to-r from-cyan-600 via-sky-600 to-emerald-500 px-5 py-3 text-center text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:from-cyan-500 hover:via-sky-500 hover:to-emerald-400 sm:w-auto"
                                        >
                                            Creer un compte
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>
                    </header>

                    <main className="pt-8">
                        <section className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
                            <div className="py-8">
                                <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-100">
                                    <Sparkles className="h-3.5 w-3.5" />
                                    Nouvelle experience d'inscription
                                </div>

                                <h1 className="mt-6 max-w-4xl text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl lg:text-7xl">
                                    Une page d'accueil plus claire pour les concours et candidatures du CHU.
                                </h1>

                                <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-200/80">
                                    Consultez les campagnes publiees, identifiez rapidement celles qui sont
                                    ouvertes et accedez directement au formulaire d'inscription depuis une
                                    interface institutionnelle moderne.
                                </p>

                                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                                    {openCampaigns.length > 0 ? (
                                        <a
                                            href="#campagnes"
                                            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-semibold text-slate-900 transition-transform duration-200 hover:-translate-y-0.5 sm:w-auto"
                                        >
                                            Voir les campagnes
                                            <ArrowRight className="h-4 w-4" />
                                        </a>
                                    ) : null}

                                    {!auth.user && (
                                        <Link
                                            href={route('register')}
                                            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/8 px-6 py-3.5 text-sm font-semibold text-slate-100 transition-colors hover:bg-white/12 sm:w-auto"
                                        >
                                            Demarrer mon inscription
                                        </Link>
                                    )}
                                </div>
                            </div>

                            <div className="grid gap-4">
                                <div className="rounded-[2rem] border border-white/10 bg-white/10 p-6 backdrop-blur-xl">
                                    <div className="flex items-start gap-4">
                                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-200">
                                            <Stethoscope className="h-6 w-6" />
                                        </div>
                                        <div>
                                            <p className="text-sm uppercase tracking-[0.2em] text-cyan-100/70">
                                                Parcours guide
                                            </p>
                                            <p className="mt-3 text-xl font-semibold text-white">
                                                Trouvez la bonne campagne et postulez sans friction.
                                            </p>
                                            <p className="mt-3 text-sm leading-7 text-slate-200/75">
                                                Les informations essentielles sont mises en avant pour aider chaque
                                                candidat a agir rapidement.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="rounded-[1.75rem] border border-white/10 bg-white/8 p-5 backdrop-blur-xl">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-200">
                                            <CheckCircle2 className="h-5 w-5" />
                                        </div>
                                        <p className="mt-4 text-3xl font-semibold text-white">
                                            {openCampaigns.length}
                                        </p>
                                        <p className="mt-2 text-sm leading-6 text-slate-300/75">
                                            campagne{openCampaigns.length > 1 ? 's' : ''} ouverte
                                            {openCampaigns.length > 1 ? 's' : ''} aux inscriptions
                                        </p>
                                    </div>

                                    <div className="rounded-[1.75rem] border border-white/10 bg-white/8 p-5 backdrop-blur-xl">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-200">
                                            <ShieldCheck className="h-5 w-5" />
                                        </div>
                                        <p className="mt-4 text-3xl font-semibold text-white">{campaigns.length}</p>
                                        <p className="mt-2 text-sm leading-6 text-slate-300/75">
                                            campagne{campaigns.length > 1 ? 's' : ''} publiee
                                            {campaigns.length > 1 ? 's' : ''} sur la plateforme
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section className="mt-12 grid gap-4 md:grid-cols-3">
                            {[
                                ['Vision claire', "Les campagnes ouvertes et leurs dates sont visibles d'un coup d'oeil."],
                                ['Identite CHU', "La page reprend la meme grammaire visuelle que l'authentification."],
                                ['Acces direct', "Chaque carte mene rapidement a l'inscription ou a la consultation."],
                            ].map(([title, description]) => (
                                <div
                                    key={title}
                                    className="rounded-[1.75rem] border border-white/10 bg-white/8 p-6 backdrop-blur-xl"
                                >
                                    <p className="text-lg font-semibold text-white">{title}</p>
                                    <p className="mt-3 text-sm leading-7 text-slate-300/75">{description}</p>
                                </div>
                            ))}
                        </section>

                        <section id="campagnes" className="mt-16">
                            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                                <div>
                                    <p className="text-sm uppercase tracking-[0.25em] text-cyan-100/70">
                                        Campagnes publiees
                                    </p>
                                    <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                                        Explorez les campagnes disponibles
                                    </h2>
                                    <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300/75">
                                        Toutes les campagnes publiees sont centralisees ici avec leur statut et
                                        leurs dates principales.
                                    </p>
                                </div>

                                <div className="rounded-full border border-white/10 bg-white/8 px-4 py-2 text-sm text-slate-200">
                                    {campaigns.length} campagne{campaigns.length > 1 ? 's' : ''}
                                </div>
                            </div>

                            {campaigns.length === 0 ? (
                                <div className="rounded-[2rem] border border-dashed border-white/12 bg-white/6 px-6 py-20 text-center backdrop-blur-xl">
                                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/8 text-slate-300">
                                        <Sparkles className="h-7 w-7" />
                                    </div>
                                    <h3 className="mt-6 text-2xl font-semibold text-white">
                                        Aucune campagne publiee
                                    </h3>
                                    <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-300/70">
                                        Revenez plus tard pour consulter les nouvelles campagnes ou connectez-vous
                                        si vous devez gerer la plateforme.
                                    </p>
                                </div>
                            ) : (
                                <div className="grid gap-6 lg:grid-cols-2">
                                    {campaigns.map((campaign) => (
                                        <CampaignCard key={campaign.id} campaign={campaign} />
                                    ))}
                                </div>
                            )}
                        </section>
                    </main>
                </div>
            </div>
        </>
    );
}
