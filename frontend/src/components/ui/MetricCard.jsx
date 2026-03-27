import { motion } from 'framer-motion';

function MetricCard({ icon: Icon, label, value, caption }) {
  return (
    <motion.div whileHover={{ y: -4 }} className="panel-secondary overflow-hidden">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="section-kicker">{label}</p>
          <p className="mt-3 font-display text-[2.35rem] font-semibold tracking-[-0.05em] text-slate-900">
            {value ?? 0}
          </p>
          {caption ? <p className="mt-3 text-sm leading-6 text-slate-600">{caption}</p> : null}
        </div>
        <div className="rounded-[1rem] border border-slate-200 bg-slate-50 p-3 text-slate-700">
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </motion.div>
  );
}

export default MetricCard;
