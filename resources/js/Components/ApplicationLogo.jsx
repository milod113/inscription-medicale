export default function ApplicationLogo({ className = '', compact = false }) {
    const sizeClass = compact ? 'h-12 w-12 rounded-2xl' : 'h-20 w-20 rounded-[1.75rem]';

    return (
        <div
            className={[
                'relative overflow-hidden border border-white/50 bg-white shadow-[0_18px_45px_-22px_rgba(15,23,42,0.45)]',
                'dark:border-white/10 dark:bg-slate-950/80',
                sizeClass,
                className,
            ].join(' ')}
        >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(34,197,94,0.18),_transparent_55%),radial-gradient(circle_at_bottom_right,_rgba(37,99,235,0.18),_transparent_60%)]" />
            <div className="absolute inset-[7%] rounded-[1.35rem] border border-slate-200/70 bg-white/95 p-1 dark:border-white/10 dark:bg-slate-900/90">
                <img
                    src="/Logo CHU.jpg"
                    alt="CHU Tlemcen"
                    className="h-full w-full rounded-[1.05rem] object-contain bg-white"
                />
            </div>
        </div>
    );
}
