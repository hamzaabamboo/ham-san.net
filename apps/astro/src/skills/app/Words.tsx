import { css } from 'styled-system/css';
import { said } from '../exams/said';

const JAPANESE =
  /([\u3005-\u30ff\u3400-\u9fff\uff01-\uff60][\u3000-\u30ff\u3400-\u9fff\uff01-\uff60]*)/;
/** Four turns of the cube or more in a row, such as R U R' U', with the mark that follows. */
const ALGORITHM =
  /(\b(?:[RLUDFBMESrludfbxyz]w?2?['’]?2? ){3,}[RLUDFBMESrludfbxyz]w?2?['’]?2?(?![A-Za-z])[.,:。、]?)/;

/** Ends the short sentence in front of an explanation. Thai has no full stop. */
export const stop = (lang: string) => ({ ja: '。', th: '' })[lang] ?? '.';

const marked = (text: string) =>
  text.split(JAPANESE).map((part, index) =>
    index % 2 ? (
      <span key={index} lang="ja">
        {part}
      </span>
    ) : (
      part
    )
  );

/** Text with the Japanese words in it marked, so that a screen reader says them in Japanese. An algorithm stays together on its line. */
export const Words = ({ children }: { children: string }) =>
  children.split(ALGORITHM).map((part, index) =>
    index % 2 ? (
      <span key={index} className={css({ display: 'inline-block', mx: '.12em' })}>
        {part}
      </span>
    ) : (
      marked(part)
    )
  );

/** A sentence of an exam, in the language it is there in. */
export const Said = ({ children }: { children: string }) => {
  const { text, lang } = said(children);
  return (
    <span lang={lang}>
      <Words>{text}</Words>
    </span>
  );
};
