function Brand({ className = "", showTagline = false }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <img
        src="/flowpilot_logo.png"
        alt="FlowPilot logo"
        className="size-10 shrink-0 object-contain"
      />

      <div>
        <div className="text-xl font-extrabold tracking-tight">
          <span className="text-primary-text">Flow</span>
          <span className="text-secondary-text">Pilot</span>
        </div>

        {showTagline && (
          <p className="text-xs text-text-secondary">
            Plan. Collaborate. Deliver.
          </p>
        )}
      </div>
    </div>
  );
}

export default Brand;
