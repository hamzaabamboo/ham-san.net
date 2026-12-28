const paints = ['#e0342b', '#1f45c4', '#0b7a56', '#7a35d1', '#17130a', '#c21f6b'];

/** One paint per branch, all of them strong enough on tangerine. */
export const paintOf = (branch: number) => paints[branch % paints.length];
