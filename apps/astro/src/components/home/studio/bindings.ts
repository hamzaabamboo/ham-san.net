import { roomCopy } from '../room-copy';

type Locale = keyof typeof roomCopy;
export type HobbyTargetId =
  | 'piano'
  | 'typing'
  | 'darts'
  | 'rubik'
  | 'yoyo'
  | 'penspinning'
  | 'kendama'
  | 'cardistry';
export type HeldId = 'itabag' | 'photobag' | 'cheerfan';
export type MusicChildId = 'trombone' | 'transcriptions';
export type TargetId =
  | 'projects'
  | 'notes'
  | 'hobbies'
  | HobbyTargetId
  | 'namecard'
  | 'events'
  | 'photos'
  | 'juggling'
  | 'penlight'
  | 'nesoberi'
  | 'dog'
  | 'chair'
  | HeldId
  | 'light'
  | 'closet'
  | 'balcony'
  | 'fan';
export type ContentId = TargetId | MusicChildId | 'about' | 'contact';
type TargetDefinition = {
  id: TargetId;
  path: string;
  label?: false;
};

export const targetDefinitions: TargetDefinition[] = [
  { id: 'projects', path: 'projects' },
  { id: 'notes', path: 'notes' },
  {
    id: 'namecard',
    path: 'namecard/default'
  },
  { id: 'hobbies', path: 'hobbies' },
  { id: 'events', path: 'events' },
  { id: 'photos', path: 'hobbies/photography' },
  { id: 'penlight', path: 'events' },
  { id: 'juggling', path: 'hobbies' },
  { id: 'nesoberi', path: '', label: false },
  { id: 'dog', path: '' },
  { id: 'chair', path: '' },
  { id: 'itabag', path: '' },
  { id: 'photobag', path: 'hobbies/photography' },
  { id: 'cheerfan', path: 'events' },
  { id: 'light', path: '' },
  { id: 'fan', path: '', label: false },
  {
    id: 'closet',
    path: ''
  },
  { id: 'balcony', path: '' },
  { id: 'darts', path: 'hobbies' },
  { id: 'piano', path: 'hobbies' },
  {
    id: 'typing',
    path: 'hobbies'
  },
  { id: 'rubik', path: 'hobbies' },
  {
    id: 'yoyo',
    path: 'hobbies'
  },
  {
    id: 'penspinning',
    path: 'hobbies'
  },
  {
    id: 'kendama',
    path: 'hobbies'
  },
  {
    id: 'cardistry',
    path: 'hobbies'
  }
];

export const bind = (root: HTMLElement) => {
  const locale = (root.dataset.locale ?? 'en') as Locale;
  const copy = roomCopy[locale] ?? roomCopy.en;
  const stage = root.querySelector<HTMLElement>('[data-room-stage]');
  const entry = root.querySelector<HTMLElement>('[data-room-entry]');
  const status = root.querySelector<HTMLElement>('[data-room-status]');
  const help = root.querySelector<HTMLElement>('[data-room-help]');
  const hint = root.querySelector<HTMLElement>('[data-room-hint]');
  const targetLabelsRoot = root.querySelector<HTMLElement>('[data-room-target-labels]');
  const reticle = root.querySelector<HTMLElement>('[data-room-reticle]');
  const exitButton = root.querySelector<HTMLButtonElement>('[data-room-exit]');
  const timeElement = root.querySelector<HTMLElement>('[data-room-time]');
  const panel = root.querySelector<HTMLDialogElement>('[data-room-panel]');
  const panelTitle = root.querySelector<HTMLElement>('#room-panel-title');
  const panelStatus = root.querySelector<HTMLElement>('[data-room-panel-status]');
  const panelTabs = root.querySelector<HTMLElement>('[data-room-tabs]');
  const frame = root.querySelector<HTMLIFrameElement>('[data-room-frame]');
  const fullPage = root.querySelector<HTMLAnchorElement>('[data-room-full-page]');
  const lightControl = root.querySelector<HTMLElement>('[data-room-light-control]');
  const lightToggle = root.querySelector<HTMLButtonElement>('[data-room-light-toggle]');
  const lightLeft = root.querySelector<HTMLButtonElement>('[data-room-light-left]');
  const lightRight = root.querySelector<HTMLButtonElement>('[data-room-light-right]');
  const lightAuto = root.querySelector<HTMLButtonElement>('[data-room-light-auto]');
  const curtainButton = root.querySelector<HTMLButtonElement>('[data-room-curtains]');
  const curtainAuto = root.querySelector<HTMLButtonElement>('[data-room-curtains-auto]');
  const lieDownButton = root.querySelector<HTMLButtonElement>('[data-room-lie-down]');
  const standButton = root.querySelector<HTMLButtonElement>('[data-room-stand]');
  const closetButton = root.querySelector<HTMLButtonElement>('[data-room-closet]');
  const playHud = root.querySelector<HTMLElement>('[data-room-play]');
  const playTitle = root.querySelector<HTMLElement>('[data-room-play-title]');
  const playIntro = root.querySelector<HTMLElement>('[data-room-play-intro]');
  const playStats = root.querySelector<HTMLElement>('[data-room-play-stats]');
  const playControls = root.querySelector<HTMLElement>('[data-room-play-controls]');
  const playPage = root.querySelector<HTMLButtonElement>('[data-room-play-page]');
  const playExit = root.querySelector<HTMLButtonElement>('[data-room-play-exit]');

  if (
    !stage ||
    !entry ||
    !status ||
    !help ||
    !hint ||
    !targetLabelsRoot ||
    !reticle ||
    !exitButton ||
    !panel ||
    !panelTitle ||
    !panelStatus ||
    !panelTabs ||
    !frame ||
    !fullPage ||
    !lightControl ||
    !lightToggle ||
    !lightLeft ||
    !lightRight ||
    !lightAuto ||
    !curtainButton ||
    !curtainAuto ||
    !lieDownButton ||
    !standButton ||
    !closetButton ||
    !playHud ||
    !playTitle ||
    !playIntro ||
    !playStats ||
    !playControls ||
    !playPage ||
    !playExit
  ) {
    return;
  }
  const controller = new AbortController();
  const signal = controller.signal;
  return {
    root,
    controller,
    signal,
    locale,
    copy,
    stage,
    entry,
    status,
    help,
    hint,
    targetLabelsRoot,
    reticle,
    exitButton,
    timeElement,
    panel,
    panelTitle,
    panelStatus,
    panelTabs,
    frame,
    fullPage,
    lightControl,
    lightToggle,
    lightLeft,
    lightRight,
    lightAuto,
    curtainButton,
    curtainAuto,
    lieDownButton,
    standButton,
    closetButton,
    playHud,
    playTitle,
    playIntro,
    playStats,
    playControls,
    playPage,
    playExit
  };
};

export type Bindings = NonNullable<ReturnType<typeof bind>>;
