import {
  targetDefinitions,
  type Bindings,
  type HobbyTargetId,
  type MusicChildId,
  type ContentId,
  type TargetId
} from './bindings';

type ContentLink = { id: ContentId; label: string; path: string };
const hobbyTargetIds: readonly HobbyTargetId[] = [
  'piano',
  'typing',
  'darts',
  'rubik',
  'yoyo',
  'penspinning',
  'kendama',
  'cardistry'
];

const hobbyHeadingTitles: Record<HobbyTargetId, readonly string[]> = {
  piano: ['music', '音楽', 'ดนตรี'],
  typing: ['typing', 'typing / steno', 'タイピング', 'タイピング / ステノ', 'พิมพ์ดีด', 'ไทป์ปิง'],
  darts: ['darts', 'ダーツ', 'ดาร์ต', 'ปาเป้า'],
  rubik: ['rubik', 'rubiks', 'ルービック', 'ルービックキューブ', 'รูบิก'],
  yoyo: ['yoyo', 'yo-yo', 'ヨーヨー', 'โยโย่'],
  penspinning: ['pen spinning', 'pen-spinning', 'penspinning', 'ペンスピニング', 'เพนสปินนิ่ง'],
  kendama: ['kendama', 'けん玉', 'เคนดามะ'],
  cardistry: [
    'cardistry',
    'cardistry / magic',
    'cardistry/magic',
    'カーディストリー',
    'カーディストリー / マジック',
    'คาร์ดิสทรี',
    'คาร์ดิสทรี / มายากล'
  ]
};

const normalizeHeading = (value: string) =>
  value
    .replace(/\s*\/\s*/g, '/')
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase();
const isHobbyTarget = (id: ContentId): id is HobbyTargetId =>
  hobbyTargetIds.includes(id as HobbyTargetId);
const musicChildIds: readonly MusicChildId[] = ['trombone', 'transcriptions'];
const isMusicChild = (id: ContentId): id is MusicChildId =>
  musicChildIds.includes(id as MusicChildId);
const musicChildTitles: Record<MusicChildId, readonly string[]> = {
  trombone: ['trombone'],
  transcriptions: ['transcriptions', 'transcription']
};
const getTargetDefinition = (id: TargetId) => targetDefinitions.find((target) => target.id === id);

export const bindContent = (ui: Bindings, onClose: () => void) => {
  const { root, locale, copy, signal, frame, panel, panelTabs, panelTitle, panelStatus, fullPage } =
    ui;
  let frameDeadline = 0;
  let contentRequest = 0;
  const destinationLabels = new Map(
    Array.from(root.querySelectorAll<HTMLElement>('[data-room-destination]')).map((element) => [
      element.dataset.roomDestination ?? '',
      element.textContent?.trim() ?? ''
    ])
  );
  const labelFor = (id: ContentId) => {
    if (isHobbyTarget(id)) return copy[id];
    if (id === 'light') return copy.light;
    if (id === 'penlight') return copy.penlight;
    if (id === 'juggling') return copy.juggling;
    if (id === 'nesoberi') return copy.nesoberi;
    if (id === 'dog') return copy.dog;
    if (id === 'chair') return copy.chair;
    if (id === 'itabag' || id === 'photobag' || id === 'cheerfan') return copy[id];
    if (id === 'closet') return copy.closet;
    if (id === 'balcony') return copy.balcony;
    if (id === 'fan') return copy.fan;
    if (id === 'about') return copy.about;
    if (id === 'contact') return copy.contact;
    return destinationLabels.get(id) ?? id;
  };
  const hobbyPaths: Record<HobbyTargetId, string> = {
    piano: 'hobbies',
    typing: 'hobbies',
    darts: 'hobbies',
    rubik: 'hobbies',
    yoyo: 'hobbies',
    penspinning: 'hobbies',
    kendama: 'hobbies',
    cardistry: 'hobbies'
  };
  const musicChildPaths: Record<MusicChildId, string> = {
    trombone: 'hobbies',
    transcriptions: 'hobbies'
  };
  const musicChildLabels: Record<MusicChildId, string> = {
    trombone: 'Trombone',
    transcriptions: 'Transcriptions'
  };
  const chosenPaths = new Map<ContentId, string>();
  const pathFor = (id: ContentId) => {
    const chosen = chosenPaths.get(id);
    if (chosen) return chosen;
    if (id === 'about') return 'about';
    if (id === 'contact') return 'contact';
    if (isHobbyTarget(id)) return hobbyPaths[id];
    if (isMusicChild(id)) return musicChildPaths[id];
    return getTargetDefinition(id)?.path ?? id;
  };
  const toUrl = (path: string) => `/${locale}/${path}`;
  const toFrameUrl = (path: string) => `${toUrl(path)}?roomEmbed=1`;
  const loadHobbyRoutes = () =>
    fetch(toUrl('hobbies'), {
      headers: { accept: 'text/html' },
      signal: signal
    })
      .then(async (response) => {
        if (!response.ok) return;
        const html = await response.text();
        const document = new DOMParser().parseFromString(html, 'text/html');
        const routes = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href]'))
          .map((anchor) => {
            try {
              const url = new URL(anchor.href, window.location.href);
              const match = url.pathname.match(new RegExp(`^/${locale}/hobbies/([^/?#]+)$`));
              const heading = anchor.querySelector<HTMLHeadingElement>('h1, h2, h3');
              if (url.origin !== window.location.origin || !match?.[1] || !heading) return null;
              return { id: match[1], heading: normalizeHeading(heading.textContent ?? '') };
            } catch {
              return null;
            }
          })
          .filter((route): route is { id: string; heading: string } => !!route);
        const routeFor = (id: HobbyTargetId) =>
          routes.find((route) =>
            hobbyHeadingTitles[id].some((title) => normalizeHeading(title) === route.heading)
          );
        hobbyTargetIds.forEach((id) => {
          const route = routeFor(id);
          if (route) hobbyPaths[id] = `hobbies/${route.id}`;
        });
        const piano = routeFor('piano');
        if (piano) {
          const musicResponse = await fetch(toUrl(`hobbies/${piano.id}`), {
            headers: { accept: 'text/html' },
            signal: signal
          });
          if (!musicResponse.ok) return;
          const musicDocument = new DOMParser().parseFromString(
            await musicResponse.text(),
            'text/html'
          );
          const child = Array.from(
            musicDocument.querySelectorAll<HTMLAnchorElement>('a[href]')
          ).find((anchor) => {
            const url = new URL(anchor.getAttribute('href') ?? '', window.location.href);
            return (
              url.origin === window.location.origin &&
              url.pathname.startsWith(`/${locale}/hobbies/${piano.id}/doc/`) &&
              /^(piano|ピアノ|เปียโน)(?:\s|$)/i.test(anchor.textContent?.trim() ?? '')
            );
          });
          if (child) {
            hobbyPaths.piano = new URL(
              child.getAttribute('href')!,
              window.location.href
            ).pathname.slice(locale.length + 2);
          }
          Array.from(musicDocument.querySelectorAll<HTMLAnchorElement>('a[href]')).forEach(
            (anchor) => {
              const url = new URL(anchor.getAttribute('href') ?? '', window.location.href);
              const childId = musicChildIds.find((id) =>
                musicChildTitles[id].some((title) =>
                  normalizeHeading(anchor.textContent?.trim() ?? '').startsWith(
                    normalizeHeading(title)
                  )
                )
              );
              if (
                !childId ||
                url.origin !== window.location.origin ||
                !url.pathname.startsWith(`/${locale}/hobbies/${piano.id}/doc/`)
              ) {
                return;
              }
              musicChildPaths[childId] = url.pathname.slice(locale.length + 2);
              musicChildLabels[childId] = anchor.textContent?.trim() ?? musicChildLabels[childId];
            }
          );
        }
      })
      .catch(() => undefined);
  let hobbyRoutesReady: Promise<void> | undefined;
  const relatedLinks = (id: ContentId): ContentLink[] => {
    if (id === 'namecard' || id === 'about' || id === 'contact') {
      return [
        { id: 'namecard', label: labelFor('namecard'), path: pathFor('namecard') },
        { id: 'about', label: copy.about, path: pathFor('about') },
        { id: 'contact', label: copy.contact, path: pathFor('contact') }
      ];
    }
    if (id === 'piano' || isMusicChild(id)) {
      const links: ContentLink[] = [
        { id: 'hobbies', label: labelFor('hobbies'), path: pathFor('hobbies') },
        { id: 'piano', label: labelFor('piano'), path: pathFor('piano') },
        ...musicChildIds.map((childId) => ({
          id: childId,
          label: musicChildLabels[childId],
          path: pathFor(childId)
        }))
      ];
      const unique = new Map<string, ContentLink>();
      links.forEach((link) => {
        if (!unique.has(link.path) || link.id === id) unique.set(link.path, link);
      });
      return Array.from(unique.values());
    }
    if (id === 'hobbies' || isHobbyTarget(id)) {
      const links: ContentLink[] = [
        { id: 'hobbies', label: labelFor('hobbies'), path: pathFor('hobbies') },
        ...hobbyTargetIds.map((hobbyId) => ({
          id: hobbyId,
          label: labelFor(hobbyId),
          path: pathFor(hobbyId)
        }))
      ];
      const unique = new Map<string, ContentLink>();
      links.forEach((link) => {
        if (!unique.has(link.path) || link.id === id) unique.set(link.path, link);
      });
      return Array.from(unique.values());
    }
    return [];
  };

  const renderTabs = (id: ContentId) => {
    panelTabs.replaceChildren();
    const links = relatedLinks(id);
    if (links.length < 2) return;
    links.forEach((link) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = link.label;
      button.dataset.roomTab = link.id;
      if (link.id === id) button.setAttribute('aria-current', 'page');
      button.addEventListener('click', () => loadContent(link.id));
      panelTabs.append(button);
    });
  };

  let cleanupFrameDocument = () => {};
  let frameShellStyle: HTMLStyleElement | undefined;

  const syncFrameNavigation = () => {
    cleanupFrameDocument();
    try {
      const frameUrl = frame.contentWindow?.location.href;
      if (frameUrl) {
        const fullPageUrl = new URL(frameUrl);
        fullPageUrl.searchParams.delete('roomEmbed');
        fullPage.href = fullPageUrl.href;
      }
      const frameDocument = frame.contentDocument;
      const frameWindow = frame.contentWindow;
      if (!frameDocument || !frameWindow) return;
      frameShellStyle = frameDocument.createElement('style');
      frameShellStyle.dataset.roomEmbeddedShell = 'true';
      frameShellStyle.textContent = `
        html, body { background: transparent !important; }
        .skip-link, .shell-nav, .shell-footer, astro-dev-toolbar { display: none !important; }
        .shell-content, .shell-main { min-height: 100% !important; margin: 0 !important; padding: 0 !important; }
        .page-shell { max-width: none !important; padding: 1.15rem 1.35rem 2rem !important; }
      `;
      frameDocument.head.append(frameShellStyle);
      const closeFromFrame = (event: KeyboardEvent) => {
        if (event.key !== 'Escape' || event.repeat || event.defaultPrevented) return;
        if (frameDocument.querySelector('dialog[open], [aria-modal="true"]:not([hidden])')) return;
        event.preventDefault();
        event.stopPropagation();
        closePanel();
      };
      frameWindow.addEventListener('keydown', closeFromFrame);
      const onFrameClick = (event: MouseEvent) => {
        const eventTarget = event.target as {
          closest?: (selector: string) => HTMLAnchorElement | null;
          parentElement?: {
            closest?: (selector: string) => HTMLAnchorElement | null;
          } | null;
        } | null;
        const element = eventTarget?.closest?.('a') ?? eventTarget?.parentElement?.closest?.('a');
        if (!element) return;
        const href = element.href;
        if (!href || new URL(href, window.location.href).origin !== window.location.origin) return;
        event.preventDefault();
        const nextUrl = new URL(href, window.location.href);
        nextUrl.searchParams.set('roomEmbed', '1');
        loading();
        frameWindow.location.href = nextUrl.href;
      };
      frameDocument.addEventListener('click', onFrameClick, true);
      cleanupFrameDocument = () => {
        frameWindow.removeEventListener('keydown', closeFromFrame);
        frameDocument.removeEventListener('click', onFrameClick, true);
        frameShellStyle?.remove();
        frameShellStyle = undefined;
        cleanupFrameDocument = () => {};
      };
    } catch {
      fullPage.href = frame.src;
    }
  };

  const loading = () => {
    window.clearTimeout(frameDeadline);
    panelStatus.hidden = false;
    panelStatus.textContent = copy.loadingDescription;
    frameDeadline = window.setTimeout(() => {
      panelStatus.textContent = copy.playFailed;
    }, 15000);
  };
  const loadContent = async (id: ContentId, page?: string) => {
    if (page) chosenPaths.set(id, page);
    const request = ++contentRequest;
    panelTitle.textContent = labelFor(id);
    fullPage.href = toUrl(pathFor(id));
    loading();
    if (!panel.open) {
      panel.showModal();
      panel.querySelector<HTMLButtonElement>('[data-room-close]')?.focus();
    }
    if (id === 'hobbies' || isHobbyTarget(id) || isMusicChild(id)) {
      let timer = 0;
      await Promise.race([
        (hobbyRoutesReady ??= loadHobbyRoutes()),
        new Promise<void>((resolve) => (timer = window.setTimeout(resolve, 4000)))
      ]);
      window.clearTimeout(timer);
    }
    if (signal.aborted || request !== contentRequest || !panel.open) return;
    fullPage.href = toUrl(pathFor(id));
    const selectedTab = panelTabs.contains(document.activeElement);
    renderTabs(id);
    if (selectedTab) panelTabs.querySelector<HTMLButtonElement>('[aria-current]')?.focus();
    frame.hidden = false;
    frame.src = toFrameUrl(pathFor(id));
  };

  const closePanel = () => {
    contentRequest += 1;
    cleanupFrameDocument();
    window.clearTimeout(frameDeadline);
    if (panel.open) panel.close();
    frame.hidden = true;
    frame.removeAttribute('src');
    panelTabs.replaceChildren();
    onClose();
  };

  const onFrameLoad = () => {
    if (signal.aborted || frame.hidden || !panel.open || !frame.hasAttribute('src')) return;
    window.clearTimeout(frameDeadline);
    syncFrameNavigation();
    let hasMain = true;
    try {
      const frameDocument = frame.contentDocument;
      const framePath = frame.contentWindow?.location.pathname;
      hasMain = !!frameDocument?.querySelector('main');
      const tabs = [...panelTabs.querySelectorAll<HTMLButtonElement>('button')];
      const matches = tabs.filter(
        (tab) => framePath === toUrl(pathFor(tab.dataset.roomTab as ContentId))
      );
      if (matches.length < 2) {
        tabs.forEach((tab) => tab.removeAttribute('aria-current'));
        matches[0]?.setAttribute('aria-current', 'page');
      }
    } catch {
      hasMain = true;
    }
    panelStatus.hidden = hasMain;
    if (!hasMain) panelStatus.textContent = copy.playFailed;
  };

  panel.querySelector('[data-room-close]')?.addEventListener('click', closePanel, { signal });
  panel.addEventListener(
    'cancel',
    (event) => {
      event.preventDefault();
      closePanel();
    },
    { signal }
  );
  panel.addEventListener(
    'pointerdown',
    (event) => {
      if (event.target === panel) closePanel();
    },
    { signal }
  );
  frame.addEventListener('load', onFrameLoad, { signal });
  signal.addEventListener('abort', () => {
    cleanupFrameDocument();
    window.clearTimeout(frameDeadline);
    if (panel.open) panel.close();
  });

  return {
    labelFor,
    loadContent,
    closePanel,
    isHobbyTarget,
    preload() {
      hobbyRoutesReady ??= loadHobbyRoutes();
    }
  };
};
