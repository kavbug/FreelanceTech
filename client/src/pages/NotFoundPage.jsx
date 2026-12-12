import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="card-surface p-10 text-center max-w-md w-full">
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#FFE8D6] text-[#8A4618] text-xs font-bold mb-4">
            404 Error
          </span>
          <h1 className="font-heading text-3xl font-bold text-[#292D32]">Page Not Found</h1>
          <p className="text-sm text-[#747B85] mt-2">
            The page you are looking for does not exist or has been moved.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/" className="btn-lavender px-5 py-2.5 text-sm">
              Go Home
            </Link>
            <Link to="/jobs" className="btn-sky px-5 py-2.5 text-sm">
              Browse Jobs
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
