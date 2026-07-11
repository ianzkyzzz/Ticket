import { Appearance, useAppearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';
import { Monitor, Moon, Sun } from 'lucide-react';
import { HTMLAttributes } from 'react';

function LpdhiIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
            <rect x="0" y="0" width="8" height="16" rx="2" fill="#1d8a3c" />
            <rect x="8" y="0" width="8" height="16" rx="2" fill="#3535cc" />
        </svg>
    );
}

export default function AppearanceToggleTab({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
    const { appearance, updateAppearance } = useAppearance();

    const tabs: { value: Appearance; label: string; icon: React.ReactNode }[] = [
        { value: 'light',  label: 'Light',       icon: <Sun className="-ml-1 h-4 w-4" /> },
        { value: 'dark',   label: 'Dark',        icon: <Moon className="-ml-1 h-4 w-4" /> },
        { value: 'system', label: 'System',      icon: <Monitor className="-ml-1 h-4 w-4" /> },
        { value: 'lpdhi',  label: 'LPDHI Style', icon: <LpdhiIcon className="-ml-1 h-4 w-4" /> },
    ];

    return (
        <div className={cn('inline-flex gap-1 rounded-lg bg-neutral-100 p-1 dark:bg-neutral-800', className)} {...props}>
            {tabs.map(({ value, icon, label }) => (
                <button
                    key={value}
                    onClick={() => updateAppearance(value)}
                    className={cn(
                        'flex items-center rounded-md px-3.5 py-1.5 transition-colors',
                        appearance === value
                            ? value === 'lpdhi'
                                ? 'bg-white shadow-xs text-[#3535cc] font-semibold'
                                : 'bg-white shadow-xs dark:bg-neutral-700 dark:text-neutral-100'
                            : 'text-neutral-500 hover:bg-neutral-200/60 hover:text-black dark:text-neutral-400 dark:hover:bg-neutral-700/60',
                    )}
                >
                    {icon}
                    <span className="ml-1.5 text-sm">{label}</span>
                </button>
            ))}
        </div>
    );
}
