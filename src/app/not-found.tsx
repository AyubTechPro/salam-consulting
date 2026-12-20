import Link from 'next/link';
import './globals.css';

export default function NotFound() {
  return (
    <html lang="en">
      <body className="min-h-full flex flex-col bg-[#FBFBF9] text-[#111827] font-sans antialiased">
        <main className="flex flex-col items-center justify-center min-h-screen px-4 py-20 text-center">
          <div className="bg-white border border-[#E5E5E0] p-10 rounded-2xl shadow-[0_1px_2px_rgba(17,24,39,0.04)] max-w-md w-full">
            <p className="font-mono text-xs font-semibold text-[#0B489A] tabular-nums mb-3">
              404
            </p>
            <h1 className="text-2xl font-semibold text-[#111827] tracking-[-0.02em] mb-3">
              Page Not Found
            </h1>
            <p className="text-sm text-[#4B5563] leading-relaxed mb-7">
              The page you are looking for does not exist or has been moved.
            </p>
            <Link
              href="/en"
              className="inline-flex items-center justify-center bg-[#0B489A] text-white px-6 py-3 rounded-lg text-sm font-semibold hover:bg-[#083675] transition-colors w-full"
            >
              Return Home
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
