import { Aperture, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#171514] text-[#F8F5F0] flex flex-col items-center justify-center p-6 text-center">
      <div className="p-4 rounded-full border border-[#B89B72]/40 text-[#B89B72] mb-6">
        <Aperture className="w-8 h-8" />
      </div>
      <p className="text-xs uppercase tracking-[0.3em] text-[#B89B72]">404 — Frame Not Found</p>
      <h1 className="font-serif text-5xl sm:text-6xl mt-3">This Moment Moved</h1>
      <p className="text-sm text-[#D8C8BC] max-w-md mt-3 leading-relaxed">
        The page you are looking for does not exist or has been relocated. Let’s take you back to
        the WIDELENSBY AMOL showcase.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#B89B72] text-white text-xs uppercase tracking-[0.18em] font-semibold hover:bg-white hover:text-[#171514] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return Home</span>
      </Link>
    </div>
  );
}
