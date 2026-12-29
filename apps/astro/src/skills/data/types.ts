export type Source = {
  title: string;
  url: string;
  /** Shows a live blade: named, but not linked. */ bare?: true;
};

/** 'tutorial': said in the skill's own tutorial. 'own': this app's judgement. Otherwise a key of `Hobby.sources`. */
export type Origin = 'tutorial' | 'own' | (string & {});

export type Tutorial = {
  url: string;
  title: string;
  by: string;
  seconds?: number;
  lang?: 'ja';
  /** The moment that shows the trick, in seconds. */ show?: [from: number, to: number];
  /** The rest of the video shows a live blade: no link and no controls. */ only?: true;
};

/** The words of a sheet in one language. */
export type Texts = {
  lang: 'en' | 'ja' | 'th';
  what: string;
  steps: string[];
  phases?: string[];
  wrong: [problem: string, fix: string][];
  goal?: string;
};

export type Skill = {
  id: string;
  name: string;
  ja?: string;
  /** Language of `name`, once the players' own name in the language of the page took its place. */
  called?: 'ja' | 'th';
  /** The English name then, small beside the other. */
  also?: string;
  track: string;
  stage: number;
  /** One sentence: what it is. */
  what: string;
  steps: string[];
  /** A long trick in a few lines. `steps` stays complete, and `through` is the last step of each phase, counted from 1. `show` is the moment of the phase in the tutorial. */
  phases?: { text: string; through: number; show?: [from: number, to: number] }[];
  /** What goes wrong, and what to change. */
  wrong: [problem: string, fix: string][];
  needs: Record<string, Origin>;
  /** Where published lists place it. Empty means the stage is this app's judgement. */
  levels: [source: string, place: string][];
  /** A published pass mark. */
  goal?: [text: string, source: string];
  tutorial: Tutorial;
  /** Further sources read for the text, besides the tutorial. */
  read?: string[];
  /** A lesson for this in one of Ham's own apps. */
  practice?: { url: string; label: string };
  /** The sheet in the language of the visitor, once it is translated. Read it with `textsOf`. */
  texts?: Texts;
};

export type Track = { id: string; name: string; ja?: string };
export type Stage = { name: string; basis: string };

export type Hobby = {
  id: string;
  name: string;
  ja?: string;
  tracks: Track[];
  stages: Stage[];
  /** Rules and notes of the exams in the language of the visitor, by their English text. */
  said?: Record<string, string>;
  /** Language of the level and branch names, when it is not English. */
  names?: 'ja' | 'th';
  sources: Record<string, Source>;
  skills: Skill[];
};
