const JAPANESE =
  /([\u3005-\u30ff\u3400-\u9fff\uff01-\uff60][\u3000-\u30ff\u3400-\u9fff\uff01-\uff60]*)/;

/** Ends the short sentence in front of an explanation. Thai has no full stop. */
export const stop = (lang: string) => ({ ja: '。', th: '' })[lang] ?? '.';

/** Text with the Japanese words in it marked, so that a screen reader says them in Japanese. */
export const Words = ({ children }: { children: string }) =>
  children.split(JAPANESE).map((part, index) =>
    index % 2 ? (
      <span key={index} lang="ja">
        {part}
      </span>
    ) : (
      part
    )
  );
