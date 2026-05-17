import ApplicationLogo from '@/Components/ApplicationLogo';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    ChevronRight,
    FileCheck2,
    FolderKanban,
    LayoutDashboard,
    Moon,
    ShieldCheck,
    Sun,
} from 'lucide-react';
import { useEffect, useState } from 'react';

const navigation = [
    {
        label: 'Dashboard',
        href: '/dashboard',
        match: 'dashboard',
        icon: LayoutDashboard,
    },
    {
        label: 'Campagnes',
        href: '/admin/campaigns',
        match: 'admin.campaigns.*',
        icon: FolderKanban,
    },
    {
        label: 'Inscriptions',
        href: '/admin/submissions',
        match: 'admin.submissions.*',
        icon: FileCheck2,
    },
];

function SidebarLink({ href, active, icon: Icon, children }) {
    return (
        <Link
            href={href}
            className={[
                'group flex items-center gap-3 rounded-[1.35rem] px-4 py-3.5 text-sm font-medium transition-all duration-200',
                active
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-[0_18px_35px_-18px_rgba(16,185,129,0.75)]'
                    : 'text-slate-600 hover:bg-white hover:text-slate-950 hover:shadow-md dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white',
            ].join(' ')}
        >
            <span
                className={[
                    'flex h-10 w-10 items-center justify-center rounded-2xl transition',
                    active
                        ? 'bg-white/18 text-white'
                        : 'bg-slate-100 text-slate-500 group-hover:bg-emerald-50 group-hover:text-emerald-600 dark:bg-white/5 dark:text-slate-400 dark:group-hover:bg-emerald-400/10 dark:group-hover:text-emerald-300',
                ].join(' ')}
            >
                <Icon className="h-4 w-4" />
            </span>
            <span className="flex-1">{children}</span>
            <ChevronRight
                className={[
                    'h-4 w-4 transition',
                    active
                        ? 'translate-x-0 text-white/90'
                        : 'text-slate-300 group-hover:translate-x-0.5 group-hover:text-slate-500 dark:text-slate-600 dark:group-hover:text-slate-300',
                ].join(' ')}
            />
        </Link>
    );
}

function ThemeToggle({ theme, onToggle }) {
    const isDark = theme === 'dark';

    return (
        <button
            type="button"
            onClick={onToggle}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:hover:bg-white/10"
        >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {isDark ? 'Light mode' : 'Dark mode'}
        </button>
    );
}

export default function AdminLayout({ title, heading, description, children }) {
    const { auth } = usePage().props;
    const [mobileOpen, setMobileOpen] = useState(false);
    const [theme, setTheme] = useState('dark');

    useEffect(() => {
        const storedTheme = window.localStorage.getItem('admin-theme');
        const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const initialTheme = storedTheme || (systemDark ? 'dark' : 'light');

        setTheme(initialTheme);
    }, []);

    useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark');
        window.localStorage.setItem('admin-theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme((value) => (value === 'dark' ? 'light' : 'dark'));
    };

    return (
        <>
            <Head title={title} />

            <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#dff4ea,_#f8fafc_55%)] text-slate-900 transition-colors dark:bg-[radial-gradient(circle_at_top,_#1e293b,_#0f172a_55%)] dark:text-slate-100">
                <div className="flex min-h-screen">
                    <aside className="hidden w-80 flex-col border-r border-slate-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.9),rgba(241,245,249,0.88))] px-6 py-8 backdrop-blur xl:flex dark:border-white/10 dark:bg-[linear-gradient(180deg,rgba(2,6,23,0.92),rgba(15,23,42,0.92))]">
                        <Link href="/" className="flex items-center gap-4 rounded-[1.75rem] border border-white/60 bg-white/70 p-4 shadow-[0_20px_40px_-28px_rgba(15,23,42,0.45)] dark:border-white/10 dark:bg-white/[0.04]">
                            <ApplicationLogo compact />
                            <div>
                                <p className="text-[11px] uppercase tracking-[0.32em] text-emerald-700/80 dark:text-emerald-300/80">
                                    CHU Tlemcen
                                </p>
                                <p className="mt-1 text-lg font-semibold text-slate-950 dark:text-white">
                                    Espace Administration
                                </p>
                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                    Gestion des campagnes et des inscriptions
                                </p>
                            </div>
                        </Link>

                        <div className="mt-8 flex items-center justify-between rounded-[1.5rem] border border-emerald-200/70 bg-emerald-50/90 px-4 py-3 dark:border-emerald-400/15 dark:bg-emerald-400/10">
                            <div className="flex items-center gap-3">
                                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-emerald-600 shadow-sm dark:bg-white/10 dark:text-emerald-300">
                                    <ShieldCheck className="h-5 w-5" />
                                </span>
                                <div>
                                    <p className="text-xs uppercase tracking-[0.22em] text-emerald-700/80 dark:text-emerald-300/80">
                                        Portail sécurisé
                                    </p>
                                    <p className="text-sm font-semibold text-emerald-950 dark:text-white">
                                        Back Office RH
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6">
                            <ThemeToggle theme={theme} onToggle={toggleTheme} />
                        </div>

                        <div className="mt-10">
                            <p className="px-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-400 dark:text-slate-500">
                                Navigation
                            </p>
                        </div>

                        <nav className="mt-4 space-y-2">
                            {navigation.map((item) => (
                                <SidebarLink
                                    key={item.href}
                                    href={item.href}
                                    active={route().current(item.match)}
                                    icon={item.icon}
                                >
                                    {item.label}
                                </SidebarLink>
                            ))}
                        </nav>

                        <div className="mt-auto rounded-[1.75rem] border border-slate-200/80 bg-white/85 p-5 shadow-[0_18px_35px_-26px_rgba(15,23,42,0.55)] dark:border-white/10 dark:bg-white/[0.04]">
                            <p className="text-sm font-semibold text-slate-950 dark:text-white">
                                {auth.user.name}
                            </p>
                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                {auth.user.email}
                            </p>

                            <div className="mt-4 space-y-2">
                                <Link
                                    href={route('profile.edit')}
                                    className="block text-sm text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                                >
                                    Profile
                                </Link>
                                <Link
                                    href={route('logout')}
                                    method="post"
                                    as="button"
                                    className="text-sm text-rose-500 hover:text-rose-600 dark:text-rose-300 dark:hover:text-rose-200"
                                >
                                    Log out
                                </Link>
                            </div>
                        </div>
                    </aside>

                    <div className="flex-1">
                        <div className="border-b border-slate-200/80 bg-white/70 backdrop-blur dark:border-white/10 dark:bg-slate-950/40">
                            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
                                <div>
                                    <p className="text-xs uppercase tracking-[0.3em] text-emerald-600/80 dark:text-emerald-300/80">
                                        Back office
                                    </p>
                                    <h1 className="mt-1 text-2xl font-semibold text-slate-950 dark:text-white">
                                        {heading}
                                    </h1>
                                    {description && (
                                        <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
                                            {description}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="hidden sm:block xl:hidden">
                                        <ThemeToggle theme={theme} onToggle={toggleTheme} />
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setMobileOpen((value) => !value)}
                                        className="rounded-2xl border border-slate-200 bg-white/80 px-4 py-2 text-sm font-medium text-slate-800 xl:hidden dark:border-white/10 dark:bg-white/5 dark:text-white"
                                    >
                                        Menu
                                    </button>
                                </div>
                            </div>
                        </div>

                        {mobileOpen && (
                            <div className="border-b border-slate-200 bg-white/90 px-4 py-4 dark:border-white/10 dark:bg-slate-950/90 xl:hidden">
                                <div className="mb-4 sm:hidden">
                                    <ThemeToggle theme={theme} onToggle={toggleTheme} />
                                </div>

                                <nav className="space-y-2">
                                    {navigation.map((item) => (
                                        <SidebarLink
                                            key={item.href}
                                            href={item.href}
                                            active={route().current(item.match)}
                                            icon={item.icon}
                                        >
                                            {item.label}
                                        </SidebarLink>
                                    ))}
                                </nav>
                            </div>
                        )}

                        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                            {children}
                        </main>
                    </div>
                </div>
            </div>
        </>
    );
}
