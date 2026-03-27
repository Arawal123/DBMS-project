import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

function Modal({ open, onClose, title, children }) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="max-h-[88vh] w-full max-w-6xl overflow-y-auto rounded-[1.8rem] border border-slate-200 bg-[rgba(255,255,255,0.96)] p-6 shadow-[0_28px_80px_rgba(15,23,42,0.18)] backdrop-blur-2xl"
            initial={{ y: 30, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0 }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="section-kicker">Claim Detail</p>
                <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.04em] text-slate-900">
                  {title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-11 w-11 items-center justify-center rounded-[1rem] border border-slate-200 bg-slate-50 text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export default Modal;
