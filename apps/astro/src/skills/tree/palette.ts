const paints = [
  'var(--branch-1)',
  'var(--branch-2)',
  'var(--branch-3)',
  'var(--branch-4)',
  'var(--branch-5)',
  'var(--branch-6)'
];

/** One paint per branch, all of them strong enough on tangerine. */
export const paintOf = (branch: number) => paints[branch % paints.length];
