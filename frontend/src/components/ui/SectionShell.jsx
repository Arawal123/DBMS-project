function SectionShell({
  eyebrow,
  title,
  description,
  action,
  children,
  className = '',
  surface = 'primary',
}) {
  const surfaceClass = surface === 'secondary' ? 'panel-secondary' : 'panel-primary';

  return (
    <section className={[surfaceClass, 'min-w-0', className].filter(Boolean).join(' ')}>
      {(eyebrow || title || description || action) ? (
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            {eyebrow ? <p className="section-kicker">{eyebrow}</p> : null}
            {title ? <h2 className="section-title">{title}</h2> : null}
            {description ? <p className="section-copy">{description}</p> : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export default SectionShell;
