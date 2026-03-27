function FilterBar({ title, description, action, children, className = '' }) {
  return (
    <section className={['filter-bar', className].filter(Boolean).join(' ')}>
      {(title || description) ? (
        <div className="max-w-sm shrink-0">
          {title ? <p className="section-kicker">{title}</p> : null}
          {description ? <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p> : null}
        </div>
      ) : null}
      <div className="grid flex-1 gap-4 md:grid-cols-2 xl:grid-cols-5">{children}</div>
      {action ? <div className="flex shrink-0 items-end xl:justify-end">{action}</div> : null}
    </section>
  );
}

export default FilterBar;
