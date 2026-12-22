export type PhotoCountCopy = Record<'photos' | 'posts', { one: string; other: string }>;

export const photoCount = (locale: string, copy: PhotoCountCopy, photos: number, posts: number) => {
  const plural = new Intl.PluralRules(locale);
  const number = new Intl.NumberFormat(locale);
  const phrase = (kind: keyof PhotoCountCopy, count: number) =>
    copy[kind][plural.select(count) === 'one' ? 'one' : 'other'].replace(
      '{n}',
      number.format(count)
    );
  return new Intl.ListFormat(locale, { type: 'unit' }).format([
    phrase('photos', photos),
    phrase('posts', posts)
  ]);
};
