/** How the logs of two devices become one. Everything not named here joins field by field on its own. */
type Pair = [number, number];
const isPair = (value: unknown): value is Pair =>
  Array.isArray(value) && value.length === 2 && value.every((part) => typeof part === 'number');

const earlier = (_: unknown, mine: unknown, theirs: unknown) =>
  String(mine) < String(theirs) ? mine : theirs;
const later = (_: unknown, mine: unknown, theirs: unknown) =>
  String(mine) > String(theirs) ? mine : theirs;
/** Only one device writes its own count. Two versions of it mean an old copy came back. Nobody can tell which is newer then, so the fuller one stays. */
const fuller = (_: unknown, mine: unknown, theirs: unknown) =>
  isPair(mine) && isPair(theirs)
    ? [Math.max(mine[0], theirs[0]), Math.max(mine[1], theirs[1])]
    : mine;
/** Two notes written apart both stay. The order does not depend on the device, or the two would never agree. */
const both = (_: unknown, mine: unknown, theirs: unknown) => {
  const [first, second] = [String(mine), String(theirs)].sort();
  if (first.includes(second)) return first;
  return second.includes(first) ? second : `${first}\n${second}`;
};

export const joinLog = (path: string[]) => {
  if (path[0] !== 'skills') return undefined;
  if (path.length === 3) return { learned: earlier, seen: later, note: both }[path[2]];
  return path.length === 5 && path[2] === 'tries' ? fuller : undefined;
};
