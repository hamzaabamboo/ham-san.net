import type { Skill } from './types';

const learn = 'https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/';
const nikon = (path: string, title: string) => ({
  url: `${learn}${path}`,
  by: 'Nikon Learn & Explore',
  title
});

/** Tripod work, close-ups, and what a photographer does with the pictures and the people afterwards. */
export const photographyMore: Skill[] = [
  {
    id: 'backup',
    name: 'Never lose a picture',
    ja: 'バックアップ',
    track: 'edit',
    stage: 2,
    what: 'Three copies, on two kinds of storage, one of them in another place. Only then format the card.',
    steps: [
      'Copy the card to your computer the same day.',
      'Make two more copies: one on an external drive, one outside your home, such as in the cloud.',
      'Open a few pictures from each copy. A copy you never opened is a guess.',
      'Only now format the card, in the camera.',
      'Two card slots? Let the camera write every picture to both.',
      'Before a job that cannot be repeated, check cards and drives the day before.'
    ],
    wrong: [
      [
        'You rely on a folder that syncs',
        'When you delete a picture, it disappears there too. That is no backup.'
      ],
      [
        'The second drive lies beside the computer',
        'Fire, water and thieves take both. One copy has to live elsewhere.'
      ]
    ],
    needs: { 'raw-jpeg': 'own' },
    levels: [],
    read: ['shotkit'],
    tutorial: {
      url: 'https://www.cisa.gov/sites/default/files/publications/data_backup_options.pdf',
      by: 'CISA',
      title: 'Data Backup Options: the 3-2-1 rule (PDF)'
    }
  },
  {
    id: 'permission',
    name: 'Ask before you publish',
    ja: '肖像権',
    track: 'people',
    stage: 3,
    what: 'Taking a picture of somebody is one question, showing it to the world another. The rules here are Japan’s.',
    steps: [
      'Ask yourself: would a friend recognise this person?',
      'Is the person the subject of the picture? Then ask, or make them impossible to recognise.',
      'Say what it is for and where it will appear. Note the answer, with the day.',
      'For children, ask a parent.',
      'Small figures in a street scene and people from behind rarely cause trouble.',
      'On private ground, ask the owner as well.',
      'Somebody wants it gone? Delete it, whoever is right.'
    ],
    wrong: [
      [
        '"It was a public street"',
        'That alone decides nothing in Japan. Place, purpose, manner and need are weighed together.'
      ],
      [
        'You asked for a print and put it online',
        'A yes for one use is no yes for the next. The web reaches everybody, for years.'
      ],
      ['A black bar over the eyes', 'It is not enough. Blur until nobody can tell who it is.']
    ],
    needs: { rapport: 'own' },
    levels: [],
    read: ['shozoken'],
    tutorial: {
      url: 'https://tyosakuken.com/portrait-right-photo-guide/',
      by: '著作権のネタ帳',
      title: '写真の肖像権はどこまで？一般人・写り込み・SNSの判断基準',
      lang: 'ja'
    }
  },
  {
    id: 'long-exposure',
    name: 'Long exposure',
    ja: '長時間露光',
    track: 'light',
    stage: 4,
    what: 'Seconds instead of fractions: water turns to silk, clouds draw lines, the rest stays sharp.',
    steps: [
      'Put the camera on a tripod, centre column down. Use a remote or the self-timer.',
      'Frame and focus without the filter, then switch to manual focus.',
      'Meter at base ISO and about f/8. Note the time.',
      'Fit the ND filter without touching the focus ring.',
      'Double the time once for each stop: 1/100 second with ten stops becomes about 10 seconds.',
      'Start with 1/4 to 5 seconds for a waterfall, 1 to 2 for waves, 30 and more for clouds.',
      'Look at the first picture enlarged. Then change the time, not everything.'
    ],
    wrong: [
      [
        'Nothing is sharp, not even the rocks',
        'The camera moved. No bag on the legs, no finger on the button. Try it with stabilisation off.'
      ],
      ['The water is one white sheet', 'Too long. Shorten the time until you see lines again.'],
      ['Autofocus hunts behind the filter', 'It is too dark there. Focus first, filter second.']
    ],
    needs: { 'shutter-priority': 'own', 'manual-exposure': 'own', 'manual-focus': 'own' },
    levels: [],
    read: ['naturegear', 'movingwater'],
    tutorial: nikon('the-joy-of-long-exposure-photography', 'The Joy of Long Exposure Photography')
  },
  {
    id: 'macro',
    name: 'Close-up and macro',
    ja: 'マクロ撮影',
    track: 'frame',
    stage: 4,
    what: 'As large on the sensor as in life. The sharp zone is thinner than you think.',
    steps: [
      'Know your lens: 1:1 means life size. Go as close as it allows.',
      'Use a tripod or lay the camera on something firm.',
      'Focus by hand on one point, such as the eye of the insect.',
      'For more in focus, close down to f/11 or f/16. For a soft picture take f/2.8 or f/4.',
      'Look at what is behind it: dark behind a light subject, light behind a dark one.',
      'Outdoors, brighten the shadows with a reflector.',
      'Still too thin? Take several frames, each focused a little further back, and merge them.'
    ],
    wrong: [
      [
        'The picture is blurred although the focus was right',
        'At this distance a breath moves it. Shorter time, more light, or wait for the wind to stop.'
      ],
      [
        'Your own shadow falls on it',
        'Step back and use a longer lens, or let the light come from the side.'
      ]
    ],
    needs: { 'manual-focus': 'own', 'depth-of-field': 'own' },
    levels: [],
    read: ['macrosg'],
    tutorial: nikon(
      'easy-macro-photography-with-the-af-s-dx-micro-nikkor-40mm-f-2-8g-lens',
      'Easy Macro Photography with the AF-S DX Micro-NIKKOR 40mm f/2.8G Lens'
    )
  },
  {
    id: 'night-sky',
    name: 'Stars and the Milky Way',
    ja: '星空',
    track: 'light',
    stage: 5,
    what: 'Stars as points: a wide lens, wide open, about 20 seconds.',
    steps: [
      'Choose a clear night around new moon, far from the lights of a town.',
      'Wide lens, widest aperture, on a sturdy tripod with a remote.',
      'Switch autofocus off. Enlarge a bright star in live view and turn until it is smallest. Tape the ring.',
      'Start with 20 seconds at ISO 4000 and f/2.8.',
      'Stay under 25 seconds. As a rough limit, divide 500 by the full-frame focal length.',
      'Set about 4000 K and RAW, and switch on noise reduction for long exposures.',
      'Put something in front, a tree or a rock, and check the first frame enlarged.'
    ],
    wrong: [
      ['The stars are short lines', 'Too long for this lens. Halve the time and double the ISO.'],
      [
        'All of it is soft',
        'Focus again. Autofocus fails in the dark, and the mark for infinity is not exact.'
      ],
      [
        'You see nothing for minutes after using your phone',
        'Take a red lamp and keep the phone away.'
      ]
    ],
    needs: { 'long-exposure': 'own', 'raw-workflow': 'own' },
    levels: [],
    read: ['milkyway', 'naturegear'],
    tutorial: nikon('photographing-the-night-sky', 'Photographing the Night Sky')
  },
  {
    id: 'portfolio',
    name: 'Portfolio',
    ja: 'ポートフォリオ',
    track: 'edit',
    stage: 6,
    what: 'Ten to twenty pictures that belong together and show what you want to do next.',
    steps: [
      'Start with everything from one subject or one time, also the doubtful ones.',
      'First round: take out what is weak or double.',
      'Second round: take out good pictures that do not fit the rest.',
      'Ask of each one: is the set better without it? If it makes no difference, it goes.',
      'Put the strongest first and the second strongest last.',
      'In between change: near and far, full and empty. Not in the order you took them.',
      'Show it to somebody whose work you like. Renew it twice a year.'
    ],
    wrong: [
      [
        'A picture stays because the day was special',
        'The viewer was not there. Only what is in the frame counts.'
      ],
      [
        'A bit of everything',
        'One kind of work for each set. Make a second set for the other kind.'
      ]
    ],
    needs: { culling: 'own', 'batch-editing': 'own' },
    levels: [],
    read: ['fstoppers'],
    tutorial: {
      url: 'https://www.thecompellingimage.com/blog/building-a-photography-portfolio',
      by: 'The Compelling Image',
      title: 'Building a Photography Portfolio That Holds Together'
    }
  }
];
