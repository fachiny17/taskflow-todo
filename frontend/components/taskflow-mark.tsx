type TaskflowMarkProps = {
  size?: number;
  className?: string;
};

export function TaskflowMark({ size = 40, className }: TaskflowMarkProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
    >
      <rect width="40" height="40" rx="12" fill="currentColor" />
      <path
        d="M10.5 20.5l6.2 6.2L30 12.8"
        stroke="white"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.5 13.5h7.2"
        stroke="white"
        strokeOpacity=".65"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
