// Content values that start with "TODO:" are unfilled facts. They render as a
// visible [TODO: …] placeholder so nothing is ever invented to fill the gap.

const PREFIX = /^TODO:\s*/;

export function isTodo(value: string | undefined): boolean {
  return value === undefined || PREFIX.test(value);
}

export function Todo({ children }: { children: string }) {
  return (
    <mark className="rounded-chip bg-ch2 px-1.5 font-mono text-[0.85em] text-on-ch2">
      [TODO: {children.replace(PREFIX, "")}]
    </mark>
  );
}

/** Renders the value, or a visible TODO placeholder when it is missing or marked TODO. */
export function Fact({ value, missing }: { value: string | undefined; missing: string }) {
  if (value === undefined) return <Todo>{missing}</Todo>;
  return PREFIX.test(value) ? <Todo>{value}</Todo> : <>{value}</>;
}
