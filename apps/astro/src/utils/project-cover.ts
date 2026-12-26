export const coverSizes = (first: boolean, eager = false) =>
  `${eager ? '' : 'auto, '}(max-width: 599px) ${first ? '92vw' : '7rem'}, (max-width: 1023px) 45vw, min(30vw, 27rem)`;
