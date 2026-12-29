/** One thing an exam asks for. */
export type Task = {
  name: string;
  ja?: string;
  /** The sheet for exactly this trick. Left out when the tree does not have it. */
  skill?: string;
  /** The closest sheet, when the exam wants more than that trick, such as a combination. Learning it does not cover the task. */
  near?: string;
  /** A condition of this task that is not visible in the numbers. */
  note?: string;
  /** One of the tricks to choose from, see `Grade.choose`. */
  option?: true;
} &
  /** Land it `need` times in at most `tries` tries. */
  (| { kind: 'tries'; need: number; tries: number }
    /** One run without a break up to `count`, at `perMinute` or faster. `tries` runs are allowed. */
    | { kind: 'count'; count: number; unit: string; perMinute?: number; tries: number }
    /** Everything in `run`, in this order, within `seconds`. */
    | { kind: 'clock'; seconds: number; run: string[]; tries: number }
    /** Everything in `run`, in this order and without a break. The rules do not say how often one may try. */
    | { kind: 'run'; run: string[] }
    /** A result of at least `score`, or under it when `less`, in a test of `minutes`. Results logged for the skills in `from` count too. */
    | {
        kind: 'score';
        score: number;
        unit: string;
        minutes?: number;
        less?: true;
        tries?: number;
        from?: string[];
      }
    /** Somebody has to judge it: it cannot be counted on a phone. */
    | { kind: 'judged' }
  );

export type Grade = {
  id: string;
  /** The official name, as printed on the certificate. */
  name: string;
  /** What the name means, in English. */
  en?: string;
  tasks: Task[];
  /** So many of the tasks marked `option` are enough. */
  choose?: number;
  /** The exam ends with this many misses in all. */
  misses?: number;
  /** Time for everything together. */
  minutes?: number;
  /** Who may take it, or what else counts. */
  notes?: string[];
  fee?: string;
  /** Set when it is no longer held: what stopped, and when. The app shows this first and never offers it as a goal. */
  /** Only those who hold this grade may enter. */
  after?: string;
  closed?: {
    text: string;
    url: string;
    /** The first day without it, when that is still ahead. */ from?: string;
  };
};

export type Exam = {
  id: string;
  hobby: string;
  name: string;
  ja?: string;
  /** Short name for the badge line: "JKA 2級". */
  short: string;
  /** The body that holds it. */
  by: string;
  /** A course or contest list is not an exam. It is shown as a list to compare with. */
  kind: 'exam' | 'rating' | 'list';
  /** Official pages the grades were read from, and the day they were read. */
  sources: { title: string; url: string }[];
  read: string;
  /** The rules that hold for every grade. */
  rules: string[];
  /** How and where to take the real one. */
  take: { text: string; url: string };
  /** Set when it is no longer held: what stopped, and when. The app shows this first and never offers it as a goal. */
  closed?: {
    text: string;
    url: string;
    /** The first day without it, when that is still ahead. */ from?: string;
  };
  /** From the easiest to the hardest. */
  grades: Grade[];
};

/** A hobby without an exam says so. */
export type NoExam = { hobby: string; read: string; why: string };
