import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useMemo, useState } from 'react';

function RevealPanel({
  eyebrow = 'Visible SQL',
  title,
  description,
  icon: Icon,
  children,
  defaultOpen = false,
  className = '',
  contentClassName = '',
  badge,
}) {
  const [open, setOpen] = useState(defaultOpen);
  const containerClassName = useMemo(
    () => ['sql-reveal overflow-hidden', className].filter(Boolean).join(' '),
    [className],
  );

  return (
    <section className={containerClassName}>
      <button
        type="button"
        className="flex w-full items-start justify-between gap-4 px-5 py-5 text-left transition duration-150 ease-in-out hover:bg-white/30"
        onClick={() => setOpen((current) => !current)}
      >
        <div className="flex items-start gap-4">
          {Icon ? (
            <div className="mt-0.5 flex h-11 w-11 items-center justify-center rounded-[12px] bg-white/80 text-slate-700">
              <Icon className="h-4 w-4" />
            </div>
          ) : null}
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="section-kicker">{eyebrow}</p>
              {badge ? <span className="meta-chip">{badge}</span> : null}
            </div>
            <h3 className="mt-2 font-display text-xl font-semibold tracking-[-0.03em] text-slate-900">{title}</h3>
            {description ? <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{description}</p> : null}
          </div>
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-white/80 text-slate-500">
          <ChevronDown className={`h-4 w-4 transition ${open ? 'rotate-180' : ''}`} />
        </div>
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className={['px-5 pb-5', contentClassName].filter(Boolean).join(' ')}>
              {children}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

export default RevealPanel;
