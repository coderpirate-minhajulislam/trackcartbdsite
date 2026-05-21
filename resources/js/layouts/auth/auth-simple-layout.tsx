import { Link } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-background p-6 md:p-10">
            <div className="w-full max-w-sm">
                <div className="flex flex-col gap-8">
                    <div className="flex flex-col items-center gap-4">
                        <Link
                            href={home()}
                            className="flex flex-col items-center gap-2 font-medium"
                        >
                            <div className="flex items-center gap-2">
                                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#2563eb]">
                                    <AppLogoIcon className="size-5 fill-current text-white" />
                                </div>
                                <span className="text-xl font-semibold text-foreground">
                                    Track Cart BD
                                </span>
                            </div>
                        </Link>

                        <div className="space-y-2 text-center">
                            <h1 className="text-xl font-medium">{title}</h1>
                            <p className="text-center text-sm text-muted-foreground">
                                {description}
                            </p>
                        </div>
                    </div>
                    {children}
                </div>
            </div>
            <p className="text-center text-sm text-muted-foreground">
                Powered by{' '}
                <a
                    href="https://growever.com.bd/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-foreground"
                >
                    Grow Ever
                </a>
            </p>
        </div>
    );
}
