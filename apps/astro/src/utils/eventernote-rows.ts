import { Parser } from 'htmlparser2';

type Field = { text: string; href?: string };
type Row = { date?: Field; event?: Field; venue?: Field; time?: Field; artists: Field[] };
type Element = {
  tag: string;
  classes?: string[];
  list?: boolean;
  field?: Field;
  row?: Row;
};

const matches = (element: Element, selector: string) =>
  selector.startsWith('.')
    ? element.classes?.includes(selector.slice(1))
    : element.tag === selector;

export const eventRows = (html: string, datesOnly = false) => {
  const path: Element[] = [];
  const rows: Row[] = [];
  let found = false;
  let row: Row | undefined;
  let writing: Field | undefined;

  const within = (parent: string, child?: string) => {
    let wanted = child ?? parent;
    for (let i = path.length - 1; i >= 0 && !path[i].row; i--) {
      if (!matches(path[i], wanted)) continue;
      if (wanted === parent) return true;
      wanted = parent;
    }
    return false;
  };

  const parser = new Parser({
    onopentag(tag, attrs) {
      const parent = path.at(-1);
      const node: Element = { tag, classes: attrs.class?.split(/\s+/) };
      if (tag === 'ul' && parent?.classes?.includes('gb_event_list')) {
        if (row) throw new Error('Nested Eventernote event list');
        found = true;
        node.list = true;
      } else if (tag === 'li' && parent?.list) {
        row = { artists: [] };
        rows.push(row);
        node.row = row;
      } else if (row && !writing) {
        if (tag === 'p' && !row.date && within('.date')) {
          row.date = { text: '' };
          node.field = row.date;
        } else if (
          !datesOnly &&
          tag === 'span' &&
          !row.time &&
          node.classes?.includes('s') &&
          within('.event', '.place')
        ) {
          row.time = { text: '' };
          node.field = row.time;
        } else if (!datesOnly && tag === 'a') {
          const link = { text: '', href: attrs.href };
          if (!row.event && within('.event', 'h4')) {
            row.event = link;
            node.field = link;
          } else if (!row.venue && within('.event', '.place')) {
            row.venue = link;
            node.field = link;
          } else if (within('.actor', 'li')) {
            row.artists.push(link);
            node.field = link;
          }
        }
        writing = node.field;
      }
      path.push(node);
    },
    ontext(text) {
      if (writing) writing.text += text;
    },
    onclosetag(_tag, implied) {
      const node = path.pop();
      if (node?.list && implied) throw new Error('Incomplete Eventernote event list');
      if (node?.field) writing = undefined;
      if (node?.row) row = undefined;
    }
  });
  parser.end(html);
  return found ? rows : undefined;
};
