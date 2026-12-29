/** A word letter by letter, so each can move by itself. Its parent reads the whole word out once. */
export function Letters({ children, className }: { children: string; className: string }) {
  return [...children].map((c, i) => (
    <span key={i} aria-hidden="true" className={className}>
      {c}
    </span>
  ));
}
