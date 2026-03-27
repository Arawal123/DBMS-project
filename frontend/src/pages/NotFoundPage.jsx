import { motion } from 'framer-motion';
import { ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="flex min-h-[70vh] items-center justify-center">
      <div className="panel-primary max-w-2xl text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.4rem] border border-slate-200 bg-slate-50 text-slate-700">
          <Compass className="h-7 w-7" />
        </div>
        <p className="mt-6 text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-slate-500">404</p>
        <h1 className="mt-4 font-display text-4xl font-semibold tracking-[-0.05em] text-slate-900">
          This route is outside the workflow map.
        </h1>
        <p className="mt-4 text-base leading-7 text-slate-600">
          The page you requested does not exist in the current navigation. Head back to the dashboard to continue testing the project.
        </p>
        <Link to="/dashboard" className="button-primary mt-8 inline-flex">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Return to dashboard
        </Link>
      </div>
    </motion.div>
  );
}

export default NotFoundPage;
