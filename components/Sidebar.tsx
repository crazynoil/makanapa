'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';

const Sidebar = () => {
    const pathname = usePathname();

    const links = [
        { name: 'Dashboard', href: '/', icon: '🏠' },
        { name: 'Database', href: '/manage', icon: '📊' },
    ];

    return (
        <aside className="fixed left-0 top-0 h-screen w-[var(--sidebar-width)] bg-[var(--sidebar-bg)] border-r border-[var(--border-color)] py-8 px-4 z-50">
            <div className="flex items-center gap-3 px-4 mb-12">
                <div className="w-10 h-10 bg-[var(--primary)] rounded-xl flex items-center justify-center text-white text-xl">
                    🍽️
                </div>
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-[var(--text-main)]">HORIZON</h1>
                    <p className="text-xs font-medium text-[var(--text-secondary)] uppercase tracking-[0.2em] -mt-1">Food Decider</p>
                </div>
            </div>

            <nav className="flex flex-col gap-2">
                {links.map((link) => (
                    <Link
                        key={link.href}
                        href={link.href}
                        className={clsx(
                            'sidebar-link',
                            pathname === link.href && 'active'
                        )}
                    >
                        <span className="text-xl">{link.icon}</span>
                        <span>{link.name}</span>
                    </Link>
                ))}
            </nav>

            <div className="absolute bottom-8 left-4 right-4 uppercase tracking-[0.2em] text-[10px] font-bold text-[var(--text-secondary)] text-center">
                v0.2.0 - Premium UI
            </div>
        </aside>
    );
};

export default Sidebar;
