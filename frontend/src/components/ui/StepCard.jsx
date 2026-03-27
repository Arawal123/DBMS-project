function StepCard({ step, title, description, active = false, complete = false, onClick, meta }) {
  const Component = onClick ? 'button' : 'div';

  return (
    <Component
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`step-shell text-left ${
        active
          ? 'bg-white/80'
          : 'opacity-72 hover:bg-white/55 hover:opacity-100'
      } ${onClick ? 'w-full' : ''}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div
            className={`mt-0.5 flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition duration-150 ease-in-out ${
              active
                ? 'bg-slate-800 text-white'
                : complete
                  ? 'bg-slate-200 text-slate-700'
                  : 'bg-white text-slate-500'
            }`}
          >
            {step}
          </div>
          <div>
            <p className="text-sm font-semibold tracking-[-0.01em] text-slate-900">{title}</p>
            {description ? <p className="mt-1.5 text-sm leading-6 text-slate-500">{description}</p> : null}
          </div>
        </div>
        {meta ? <span className="meta-chip">{meta}</span> : null}
      </div>
    </Component>
  );
}

export default StepCard;
