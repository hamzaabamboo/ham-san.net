import type { Hobby, Skill, Track } from '../data/types';

export type Label = { lines: string[]; size: number };
export type Node = { skill: Skill; x: number; y: number; r: number; label?: Label };
export type Line = { d: string; ends: string[] };
export type TreeMap = {
  nodes: Node[];
  lines: Line[];
  columns: { track: Track; x: number }[];
  bands: { name: string; from: number; to: number }[];
  width: number;
  height: number;
  /** Where the branches start. Their names stand here until they stick to the top. */
  names: number;
};
export type Measure = (text: string, size: number) => number;

export type Sizes = {
  column: number;
  /** Radius of the skill that leads a cell, and of the others. */
  main: number;
  side: number;
  font: number;
  leading: number;
  /** Do the leading skills carry names, and the smaller ones too? */
  names: boolean;
  sideNames: boolean;
  /** Room for the name of the level at the top of its band. */
  title: number;
  gap: number;
  /** Free width between names of neighbouring columns. */
  clear: number;
  head: number;
  pad: number;
};

/** Close up: scaled by the zoom, two columns fill a phone. */
export const near: Sizes = {
  column: 224,
  main: 38,
  side: 30,
  font: 17,
  leading: 1.14,
  names: true,
  sideNames: true,
  title: 30,
  gap: 8,
  clear: 22,
  head: 50,
  pad: 24
};
/** The whole tree, in real pixels. A phone has no room for names here, the pictures are larger instead. */
export const whole = (column: number): Sizes =>
  column > 90
    ? {
        column,
        main: 16,
        side: 12,
        font: 13,
        leading: 1.1,
        names: true,
        sideNames: false,
        title: 24,
        gap: 4,
        clear: 8,
        head: 24,
        pad: 9
      }
    : {
        column,
        main: Math.min(19, column * 0.31),
        side: Math.min(13, column * 0.215),
        font: 12,
        leading: 1,
        names: false,
        sideNames: false,
        title: 22,
        gap: 3,
        clear: 4,
        head: 29,
        pad: 7
      };

/** The parts of a name that stay on one line, and what stands before each on the same line. Japanese and Thai have no spaces between words. */
export const partsOf = (text: string, lang?: string) =>
  lang
    ? [...new Intl.Segmenter(lang, { granularity: 'word' }).segment(text)].reduce<
        { part: string; glue: string }[]
      >((parts, { segment, isWordLike }) => {
        const last = parts.at(-1);
        if (last && !isWordLike) last.part += segment;
        else parts.push({ part: segment, glue: '' });
        return parts;
      }, [])
    : text.split(' ').map((part, index) => ({ part, glue: index ? ' ' : '' }));

/** Breaks a name into the fewest lines that fit, as even as possible. A long word may break at a hyphen or before an inner capital. */
const wrap = (
  { name: text, called }: { name: string; called?: string },
  size: number,
  room: number,
  measure: Measure
): Label => {
  const words = partsOf(text, called).flatMap(({ part: word, glue }) =>
    (measure(word, size) > room ? word.split(/(?<=-)|(?<=[a-z])(?=[A-Z])/) : [word]).map(
      (part, slot) => ({ part, glue: slot ? '' : glue })
    )
  );
  const longest = Math.max(...words.map(({ part }) => measure(part, size)));
  if (longest > room)
    return wrap({ name: text, called }, (size * room) / longest - 0.05, room, measure);
  const fill = (width: number) =>
    words.reduce<string[]>((lines, { part, glue }) => {
      const last = lines.at(-1);
      if (last !== undefined && measure(last + glue + part, size) <= width)
        return [...lines.slice(0, -1), last + glue + part];
      return [...lines, part];
    }, []);
  const count = fill(room).length;
  let width = room;
  while (width - 2 >= longest && fill(width - 2).length === count) width -= 2;
  return { lines: fill(width), size };
};

/**
 * One column per branch, one band per level. In a cell the skill that opens the most leads, the others hang beside the
 * branch line in pairs. Lines only run down the middle of a column or level with a row, so they cannot cross.
 */
export const mapOf = (hobby: Hobby, measure: Measure, sizes: Sizes): TreeMap => {
  const {
    column,
    main,
    side,
    font,
    leading,
    names: named,
    sideNames,
    title,
    gap,
    clear,
    head,
    pad
  } = sizes;
  const trunk = hobby.skills.filter((skill) => skill.stage === 0);
  const tracks = hobby.tracks.filter((track) =>
    hobby.skills.some((skill) => skill.track === track.id && skill.stage > 0)
  );
  const width = tracks.length * column;
  const opens = (skill: Skill) => hobby.skills.filter((entry) => skill.id in entry.needs).length;
  const tall = (label?: Label) => (label ? label.lines.length * label.size * leading : 0);
  const nodes: Node[] = [];
  const lines: Line[] = [];
  const bands: TreeMap['bands'] = [];

  const space = Math.min(column, width / trunk.length);
  const start = trunk.map(
    (skill, index): Node => ({
      skill,
      x: space * (index + 0.5),
      y: pad + title + main,
      r: main,
      label: named ? wrap(skill, font, space - clear, measure) : undefined
    })
  );
  nodes.push(...start);
  const bus =
    pad + title + main * 2 + gap + Math.max(...start.map((node) => tall(node.label))) + pad * 0.8;
  start.slice(1).forEach((node, index) =>
    lines.push({
      d: `M${start[index].x + main} ${node.y}H${node.x - main}`,
      ends: [start[index].skill.id, node.skill.id]
    })
  );
  const last = start.at(-1)!;
  const edge = Math.min(last.x + space / 2, width - 2);
  const bend = Math.min(16, column / 8);
  lines.push(
    {
      d: `M${last.x + main} ${last.y}H${edge - bend}Q${edge} ${last.y} ${edge} ${last.y + bend}V${bus}`,
      ends: [last.skill.id]
    },
    { d: `M${column / 2} ${bus}H${width - column / 2}`, ends: [last.skill.id] }
  );
  tracks.forEach((_, index) =>
    lines.push({
      d: `M${(index + 0.5) * column} ${bus}V${bus + pad * 0.7 + title}`,
      ends: [last.skill.id]
    })
  );
  const names = bus + pad * 0.7 + 3 + title;
  bands.push({ name: hobby.stages[0].name, from: 0, to: bus });

  const tail = tracks.map(() => names + head);
  let top = bus;
  hobby.stages.forEach((stage, level) => {
    if (!level) return;
    const cells = tracks.map((track) => {
      const skills = hobby.skills.filter(
        (skill) => skill.track === track.id && skill.stage === level
      );
      const ranked = [...skills].sort((a, b) => opens(b) - opens(a));
      const fits = (skill: Skill) => {
        const label = wrap(skill, font, column - clear, measure);
        return label.size === font && label.lines.length < 3;
      };
      const lead = ranked.find(fits) ?? ranked[0];
      return {
        lead,
        label: lead && named ? wrap(lead, font, column - clear, measure) : undefined,
        rest: skills.filter((skill) => skill !== lead)
      };
    });
    const first = level === 1 ? names + head + pad : top + pad + title;
    let y = first + main * 2 + gap + Math.max(...cells.map(({ label }) => tall(label))) + pad;
    const rows = Array.from(
      { length: Math.max(...cells.map(({ rest }) => Math.ceil(rest.length / 2))) },
      (_, row) =>
        cells.map(({ rest }) =>
          rest
            .slice(row * 2, row * 2 + 2)
            .map((skill) =>
              sideNames ? wrap(skill, font, column / 2 - clear * 0.64, measure) : undefined
            )
        )
    );
    const rowTops = rows.map((row) => {
      const at = y;
      y += side * 2 + (sideNames ? gap + Math.max(...row.flat().map(tall)) : 0) + pad * 0.8;
      return at;
    });

    cells.forEach(({ lead, label, rest }, index) => {
      if (!lead) return;
      const x = (index + 0.5) * column;
      const node: Node = { skill: lead, x, y: first + main, r: main, label };
      nodes.push(node);
      lines.push({ d: `M${x} ${tail[index]}V${node.y - main}`, ends: [lead.id] });
      tail[index] = node.y + main + gap + tall(label) + gap;
      rest.forEach((skill, slot) => {
        const row = Math.floor(slot / 2);
        const way = slot % 2 ? 1 : -1;
        const at = rowTops[row] + side;
        nodes.push({
          skill,
          x: x + (way * column) / 4,
          y: at,
          r: side,
          label: rows[row][index][slot % 2]
        });
        lines.push({
          d: `M${x} ${at}H${x + way * (column / 4 - side)}`,
          ends: [lead.id, skill.id]
        });
      });
      if (!rest.length) return;
      const deepest = rowTops[Math.ceil(rest.length / 2) - 1] + side;
      lines.push({ d: `M${x} ${tail[index]}V${deepest}`, ends: [lead.id] });
      tail[index] = deepest;
    });
    bands.push({ name: stage.name, from: top, to: y });
    top = y;
  });
  return {
    nodes,
    lines,
    columns: tracks.map((track, index) => ({ track, x: (index + 0.5) * column })),
    bands,
    width,
    height: top,
    names
  };
};
