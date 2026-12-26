function Skeleton({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`
        rounded-lg bg-skeleton
        motion-safe:animate-pulse
        ${className}
      `}
    />
  );
}

export default Skeleton;
