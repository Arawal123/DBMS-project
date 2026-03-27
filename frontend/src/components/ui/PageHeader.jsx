function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="mb-2 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-3xl">
        {eyebrow ? <p className="section-kicker">{eyebrow}</p> : null}
        <h1 className="mt-4 font-display text-[2.2rem] font-semibold tracking-[-0.06em] text-slate-900 sm:text-[3rem]">
          {title}
        </h1>
        {description ? (
          <p className="mt-4 max-w-2xl text-[1rem] leading-8 text-slate-600">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export default PageHeader;
