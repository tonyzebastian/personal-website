import Link from 'next/link';
import NotFoundBird from '@/components/NotFoundBird';
import { buttonVariants } from '@/components/ui/button';

export const metadata = {
  title: 'Page not found ✦ Tony Sebastian',
  robots: { index: false },
};

// Shown for any address that does not exist (exported as 404.html).
export default function NotFound() {
  return (
    <div className="surface-canvas flex min-h-dvh flex-col items-center justify-center px-6 pb-12 text-center">
      <NotFoundBird className="w-full max-w-100" />
      <h1 className="mt-2 text-xl">This page wandered off.</h1>
      <Link href="/" data-cursor="Home" className={buttonVariants({ variant: 'link', className: 'mt-1' })}>
        Back to home
      </Link>
    </div>
  );
}
