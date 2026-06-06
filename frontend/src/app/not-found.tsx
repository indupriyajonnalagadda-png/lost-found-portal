import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0a0a12] flex items-center justify-center px-4">
      <div className="text-center">
        <div className="text-9xl font-black gradient-text mb-4">404</div>
        <h1 className="text-3xl font-bold text-white mb-3">Page Not Found</h1>
        <p className="text-slate-400 mb-8">Looks like this item is truly lost!</p>
        <Link href="/" className="btn-brand inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl">
          Go Back Home
        </Link>
      </div>
    </div>
  );
}
