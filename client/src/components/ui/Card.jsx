function Card({ children, title, description, className = "" }) {
  return (
    <div
      className={`
        rounded-xl border border-slate-200
        bg-surface p-5 shadow-sm
        ${className}
      `}
    >
      {(title || description) && (
        <div className="mb-4">
          {title && (
            <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          )}

          {description && (
            <p className="mt-1 text-sm text-slate-500">{description}</p>
          )}
        </div>
      )}

      {children}
    </div>
  );
}

export default Card;
