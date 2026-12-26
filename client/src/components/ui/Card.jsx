function Card({
  children,
  title,
  description,
  className = "",
  actions,
  hoverable = false,
}) {
  return (
    <div
      className={`
        rounded-2xl border border-border
        bg-surface p-5 shadow-sm
        motion-safe:transition-all motion-safe:duration-200
        ${hoverable ? "hover:shadow-md hover:border-primary-text/35" : ""}
        ${className}
      `}
    >
      {(title || description || actions) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && (
              <h2 className="text-lg font-bold tracking-tight text-text-primary">
                {title}
              </h2>
            )}

            {description && (
              <p className="mt-1 text-sm text-text-secondary">{description}</p>
            )}
          </div>

          {actions && (
            <div className="flex shrink-0 items-center gap-2">{actions}</div>
          )}
        </div>
      )}

      {children}
    </div>
  );
}

export default Card;
