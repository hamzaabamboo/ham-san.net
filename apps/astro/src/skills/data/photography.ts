import type { Hobby } from './types';
import { photographyMore } from './photography-more';
import {
  bounceVideo,
  exposureVideo,
  nxVideo,
  photoPage as page,
  photoSources,
  photoVideo,
  pointVideo
} from './photography-sources';

export const photography: Hobby = {
  id: 'photography',
  name: 'Photography',
  ja: '写真',
  tracks: [
    { id: 'camera', name: 'Camera' },
    { id: 'motion', name: 'Motion' },
    { id: 'frame', name: 'Frame' },
    { id: 'people', name: 'People' },
    { id: 'light', name: 'Light' },
    { id: 'edit', name: 'Editing' }
  ],
  stages: [
    { name: 'First frame', basis: 'Nikon holding and exposure guides; grouping by this app' },
    {
      name: 'Take control',
      basis: 'Nikon Learn & Explore and Digitutor; grouping by this app, controls vary by model'
    },
    { name: 'Compose', basis: 'Nikon composition and portrait guides; grouping by this app' },
    {
      name: 'People & events',
      basis: 'Nikon portrait and concert guides, FUJIFILM instax guides; grouping by this app'
    },
    { name: 'Control light', basis: 'Nikon Speedlight workshops; grouping by this app' },
    { name: 'Develop', basis: 'Nikon NX Studio editing tools; grouping by this app' },
    {
      name: 'Finish & deliver',
      basis: 'Nikon NX Studio workflow and export guide; grouping by this app, not an exam grade'
    }
  ],
  sources: photoSources,
  skills: [
    {
      id: 'hold',
      name: 'Steady camera hold',
      track: 'camera',
      stage: 0,
      what: 'Support the camera and lens without adding shake.',
      steps: [
        'Hold the grip with your right hand; cradle the lens underneath with your left.',
        'Rest your elbows lightly against your torso.',
        'Put one foot half a pace ahead and bring the viewfinder to your eye.'
      ],
      wrong: [['The camera wobbles', 'Support its weight from below rather than over the lens.']],
      needs: {},
      levels: [['hold', 'Nikon article: Beginner']],
      tutorial: photoVideo('hold', [44, 74]),
      read: ['hold']
    },
    {
      id: 'release',
      name: 'Half-press & release',
      track: 'camera',
      stage: 0,
      what: 'Acquire focus before smoothly taking the photograph.',
      steps: [
        'Frame a stationary subject.',
        'Half-press the shutter. Wait for the in-focus mark in a DSLR finder, or for the green focus point on a Z.',
        'Press the rest of the way without jabbing.'
      ],
      wrong: [
        [
          'The camera moves as you shoot',
          'Keep the grip still and press with a gentle finger movement.'
        ]
      ],
      needs: { hold: 'own' },
      levels: [],
      tutorial: photoVideo('release', [47, 101]),
      read: ['hold', 'focus', 'focusdslr', 'focusz']
    },
    {
      id: 'exposure',
      name: 'Exposure triangle',
      ja: '露出',
      track: 'camera',
      stage: 0,
      what: 'Balance aperture, shutter duration and ISO to get the brightness and motion you want.',
      steps: [
        'Choose whether motion or depth of field matters first.',
        'Set shutter duration and aperture for that result.',
        'Adjust ISO as needed and check the exposure.'
      ],
      wrong: [
        ['Brightness is the only thing you check', 'Inspect motion blur and focus depth as well.']
      ],
      needs: { release: 'own' },
      levels: [],
      tutorial: exposureVideo([26, 32]),
      read: ['exposure']
    },
    {
      id: 'aperture',
      name: 'Aperture',
      ja: '絞り',
      track: 'camera',
      stage: 1,
      what: 'Use the lens opening to control light and depth of field.',
      steps: [
        'Choose a low f-number for a larger opening.',
        'Compare it with a higher f-number on the same subject.',
        'Check both exposure and the amount of background detail.'
      ],
      wrong: [
        [
          'A larger f-number seems like a larger opening',
          'The f-number goes up as the opening gets smaller.'
        ]
      ],
      needs: { exposure: 'own' },
      levels: [['aperture', 'Nikon article: Beginner']],
      tutorial: exposureVideo([84, 113]),
      read: ['aperture']
    },
    {
      id: 'shutter',
      name: 'Shutter speed',
      ja: 'シャッタースピード',
      track: 'motion',
      stage: 1,
      what: 'Choose how much movement the exposure records.',
      steps: [
        'Photograph a moving subject with a fast shutter.',
        'Try a slower shutter from the same position.',
        'Compare subject blur with camera shake.'
      ],
      wrong: [
        ['A brighter picture is also blurry', 'Use a shorter exposure when sharp movement matters.']
      ],
      needs: { exposure: 'own', hold: 'own' },
      levels: [['shutter', 'Nikon article: Beginner']],
      tutorial: exposureVideo([43, 74]),
      read: ['shutter', 'dark']
    },
    {
      id: 'iso',
      name: 'ISO',
      ja: 'ISO感度',
      track: 'camera',
      stage: 1,
      what: 'Choose ISO to support the shutter and aperture the scene needs.',
      steps: [
        'Start low when there is enough light.',
        'Raise ISO when the needed shutter and aperture leave the image dark.',
        'Inspect noise without sacrificing a necessary shutter speed.'
      ],
      wrong: [
        [
          'Low ISO matters more than a sharp subject',
          'Accept more noise when it prevents unwanted motion blur.'
        ]
      ],
      needs: { aperture: 'own', shutter: 'own' },
      levels: [],
      tutorial: exposureVideo([126, 161]),
      read: ['iso', 'dark']
    },
    {
      id: 'af-s',
      name: 'AF-S',
      track: 'motion',
      stage: 1,
      what: 'Lock focus for a stationary subject with single-servo autofocus.',
      steps: [
        'Choose AF-S using your model’s focus controls.',
        'Place the focus area over the subject.',
        'Half-press to focus, then release the shutter.'
      ],
      wrong: [
        ['The subject moves after focus locks', 'Refocus or switch to continuous autofocus.'],
        [
          'The shutter does not fire',
          'By default AF-S waits until the camera has focused. Half-press again.'
        ]
      ],
      needs: { release: 'own' },
      levels: [],
      tutorial: photoVideo('focus', [98, 158]),
      read: ['focus', 'focusdslr', 'focusz']
    },
    {
      id: 'af-c',
      name: 'AF-C',
      track: 'motion',
      stage: 1,
      what: 'Keep autofocus updating while a subject moves.',
      steps: [
        'Choose AF-C.',
        'Keep the focus area on the moving subject.',
        'Keep the shutter half-pressed, or hold AF-ON, while you shoot.'
      ],
      wrong: [
        ['Focus stops before the moment', 'Keep the focus control active while tracking.'],
        [
          'The camera fires, but the frame is soft',
          'By default AF-C fires even without focus. Hold it longer, or set Custom Setting a1 to Focus.'
        ]
      ],
      needs: { 'af-s': 'own' },
      levels: [],
      tutorial: photoVideo('focus', [168, 201]),
      read: ['focus', 'focusdslr', 'priorityz']
    },
    {
      id: 'manual-focus',
      name: 'Manual focus',
      ja: 'マニュアルフォーカス',
      track: 'motion',
      stage: 1,
      what: 'Set focus yourself when autofocus cannot choose the right detail.',
      steps: [
        'Select MF on the body and lens where your model requires it.',
        'Turn the lens focus ring until the intended subject is sharp.',
        'Check before releasing: the camera can fire even when the subject is not focused.'
      ],
      wrong: [
        [
          'The shutter fires on a soft subject',
          'Zoom in on the monitor picture, or use focus peaking on a Z, before you release.'
        ]
      ],
      needs: { 'af-s': 'own' },
      levels: [],
      tutorial: photoVideo('manual', [137, 151]),
      read: ['focus', 'focusz']
    },
    {
      id: 'aperture-priority',
      name: 'Aperture priority',
      track: 'camera',
      stage: 1,
      what: 'Choose depth of field while the camera selects shutter speed.',
      steps: [
        'Select A mode.',
        'Choose the aperture for the focus depth you need.',
        'Watch the selected shutter speed before shooting.'
      ],
      wrong: [
        [
          'The camera picks a shutter too slow for movement',
          'Raise ISO or choose a wider aperture.'
        ]
      ],
      needs: { aperture: 'own', iso: 'own' },
      levels: [],
      tutorial: photoVideo('priority', [62, 94]),
      read: ['autoiso']
    },
    {
      id: 'shutter-priority',
      name: 'Shutter priority',
      track: 'camera',
      stage: 1,
      what: 'Choose motion rendering while the camera selects aperture.',
      steps: [
        'Select S mode.',
        'Choose the exposure duration for the movement.',
        'Check that the lens can provide the required aperture.'
      ],
      wrong: [
        ['The aperture limit leaves the frame dark', 'Raise ISO or revise the shutter duration.']
      ],
      needs: { shutter: 'own', iso: 'own' },
      levels: [],
      tutorial: photoVideo('priority', [119, 165]),
      read: ['autoiso']
    },
    {
      id: 'focal-length',
      name: 'Focal length & framing',
      ja: '焦点距離',
      track: 'frame',
      stage: 1,
      what: 'Choose with the lens how much fits into the picture and how large the subject looks.',
      steps: [
        'Keep your position fixed and compare short and long focal lengths.',
        'Notice the change in field of view.',
        'Choose a focal length that includes the story you need.'
      ],
      wrong: [
        [
          'The subject stays too small',
          'A longer focal length gives a narrower view and greater magnification.'
        ]
      ],
      needs: { release: 'own' },
      levels: [['focal', 'Nikon article: Beginner']],
      tutorial: photoVideo('focal', [149, 176]),
      read: ['focal']
    },
    {
      id: 'raw-jpeg',
      name: 'RAW & JPEG',
      track: 'camera',
      stage: 2,
      what: 'Choose between a ready-to-share image and data with more editing latitude.',
      steps: [
        'Use JPEG when its finished look suits the job.',
        'Use NEF RAW when you need more adjustment room.',
        'Check storage and burst-buffer costs before choosing RAW plus JPEG.'
      ],
      wrong: [
        [
          'A RAW file is treated as a finished delivery',
          'Develop and export it in a format the recipient can use.'
        ]
      ],
      needs: { exposure: 'own' },
      levels: [['raw', 'Nikon article: Beginner']],
      tutorial: photoVideo('rawJpeg', [16, 46]),
      read: ['raw']
    },
    {
      id: 'white-balance',
      name: 'White balance',
      ja: 'ホワイトバランス',
      track: 'light',
      stage: 2,
      what: 'Keep neutral colours neutral under different light sources.',
      steps: [
        'Compare Auto with a preset matching the main light.',
        'Check a neutral surface in the result.',
        'For one constant look, use a Kelvin value (K) or measure a grey card with Preset manual (PRE).',
        'Under coloured stage light shoot NEF, so that you can still change the white balance later.'
      ],
      wrong: [
        [
          'One setting cannot remove every mixed-light cast',
          'Choose the important light source and inspect the subject’s skin.'
        ],
        [
          'A face in pure red or blue LED light stays that colour',
          'White balance cannot add missing colours. Wait for white or mixed light.'
        ]
      ],
      needs: { 'raw-jpeg': 'own' },
      levels: [['whitebalance', 'Nikon article: Beginner']],
      tutorial: photoVideo('whiteBalance', [95, 190]),
      read: ['whitebalance', 'wbz', 'livehouse', 'ledcolour']
    },
    {
      id: 'auto-iso',
      name: 'Auto ISO',
      ja: '感度自動制御',
      track: 'camera',
      stage: 2,
      what: 'Let ISO respond to changing light within limits you choose.',
      steps: [
        'Turn on Auto ISO sensitivity control in the ISO sensitivity settings.',
        'Set Maximum sensitivity to the highest ISO whose noise you accept in a test shot.',
        'In P and A, set Minimum shutter speed for the movement. In S and M, the speed you set yourself counts.',
        'Watch the display: at the maximum ISO, P and A go slower than your minimum, and M gets too dark.'
      ],
      wrong: [
        [
          'The minimum shutter is assumed to be guaranteed',
          'At the maximum ISO it is not. Raise the maximum, open the aperture, or use S or M.'
        ]
      ],
      needs: { iso: 'own', 'aperture-priority': 'own' },
      levels: [['autoiso', 'Nikon article: Beginner']],
      tutorial: photoVideo('autoIso', [100, 211]),
      read: ['autoiso', 'autoisoz', 'livehouse']
    },
    {
      id: 'compensation',
      name: 'Exposure compensation',
      ja: '露出補正',
      track: 'light',
      stage: 2,
      what: 'Tell automatic exposure to make the scene brighter or darker.',
      steps: [
        'Take a frame in P, S or A, or in M with Auto ISO on.',
        'Use positive compensation for a brighter result, negative for darker.',
        'Set it back to 0 when the situation changes. In P, S, A and M it stays on when you turn the camera off.'
      ],
      wrong: [
        [
          'An old correction ruins the next scene',
          'Check the compensation indicator before changing subjects.'
        ]
      ],
      needs: { 'aperture-priority': 'own' },
      levels: [],
      tutorial: photoVideo('compensation', [234, 285]),
      read: ['dark', 'portrait', 'compensationz', 'autoisostage']
    },
    {
      id: 'thirds',
      name: 'Rule of thirds',
      ja: '三分割法',
      track: 'frame',
      stage: 2,
      what: 'Use a three-by-three division to compare off-centre compositions.',
      steps: [
        'Identify the main subject.',
        'Place it near an intersection of imaginary thirds.',
        'Compare with a centred frame and keep the stronger result.'
      ],
      wrong: [
        ['The grid replaces judgement', 'Use it as a starting point, not a compulsory placement.']
      ],
      needs: { 'focal-length': 'own' },
      levels: [['composition', 'Nikon article: Beginner']],
      tutorial: photoVideo('thirds', [14, 83]),
      read: ['composition']
    },
    {
      id: 'horizon',
      name: 'Horizon placement',
      track: 'frame',
      stage: 2,
      what: 'Place and level the horizon to support the subject.',
      steps: [
        'Use the grid to check level.',
        'Compare a higher and lower horizon.',
        'Try the centre when a reflection is the subject.'
      ],
      wrong: [['An accidental tilt distracts', 'Level the frame before releasing.']],
      needs: { thirds: 'own' },
      levels: [],
      tutorial: photoVideo('horizon', [58, 162]),
      read: ['composition']
    },
    {
      id: 'leading-lines',
      name: 'Leading lines',
      ja: 'リーディングライン',
      track: 'frame',
      stage: 2,
      what: 'Use lines and curves to guide attention through a picture.',
      steps: [
        'Find a line or curve in the scene.',
        'Change position so it leads towards the subject.',
        'Check where it exits the frame.'
      ],
      wrong: [['The strongest line leads away', 'Reframe so its direction supports the subject.']],
      needs: { thirds: 'own' },
      levels: [],
      tutorial: photoVideo('leadingLines', [10, 46]),
      read: ['composition']
    },
    {
      id: 'look-room',
      name: 'Look room & lead room',
      track: 'frame',
      stage: 2,
      what: 'Leave space in the direction a person looks or moves.',
      steps: [
        'Read the subject’s direction.',
        'Leave more room in front than behind.',
        'Compare a tighter frame before choosing.'
      ],
      wrong: [
        ['The subject seems pressed against an edge', 'Give their gaze or movement more space.']
      ],
      needs: { thirds: 'own' },
      levels: [],
      tutorial: photoVideo('thirds', [75, 94]),
      read: ['composition', 'thirdsguide']
    },
    {
      id: 'background',
      name: 'Background control',
      track: 'frame',
      stage: 2,
      what: 'Keep distracting objects from competing with a face.',
      steps: [
        'Scan around the subject’s head and shoulders.',
        'Move to remove poles, clutter or bright distractions.',
        'Check the frame edges again.'
      ],
      wrong: [
        ['A branch appears to grow from the head', 'Move yourself or the subject before shooting.']
      ],
      needs: { 'focal-length': 'own' },
      levels: [],
      tutorial: photoVideo('background', [24, 94]),
      read: ['portrait']
    },
    {
      id: 'portrait-crop',
      name: 'Portrait framing',
      track: 'people',
      stage: 2,
      what: 'Choose a crop that gives the person the intended weight in the picture.',
      steps: [
        'Try a vertical frame for a head-and-shoulders portrait.',
        'Move closer or use a longer lens to isolate the person.',
        'Remove unused surroundings and distracting lines from the crop.'
      ],
      wrong: [
        ['The room matters more than the face', 'Tighten the crop or choose a simpler background.']
      ],
      needs: { background: 'own' },
      levels: [],
      tutorial: photoVideo('portraitCrop', [129, 196]),
      read: ['portrait']
    },
    {
      id: 'depth-of-field',
      name: 'Depth of field',
      ja: '被写界深度',
      track: 'people',
      stage: 2,
      what: 'Choose how much distance around the focus point appears sharp.',
      steps: [
        'Focus on the intended subject detail.',
        'Compare wider and smaller apertures.',
        'Inspect whether all important features remain sharp.',
        'Calculated example: 85 mm, f/1.8, 3 m away. About 13 cm is sharp on FX, about 9 cm on DX.'
      ],
      wrong: [
        ['Too little of the subject is sharp', 'Use a higher f-number for greater depth of field.'],
        [
          'The second performer is soft',
          'Use a higher f-number, or wait until both stand equally far from you.'
        ]
      ],
      needs: { aperture: 'own', 'af-s': 'own' },
      levels: [],
      tutorial: exposureVideo([84, 113]),
      read: ['aperture', 'dof']
    },
    {
      id: 'manual-exposure',
      name: 'Manual exposure',
      track: 'camera',
      stage: 3,
      what: 'Set shutter, aperture and ISO deliberately for a controlled scene.',
      steps: [
        'Choose M and decide whether Auto ISO is active.',
        'Set shutter and aperture for the effect. For small stages Nikon names 1/125 to 1/500 s, f/2.8 to f/5.6.',
        'With Auto ISO on, make the picture brighter or darker with exposure compensation.',
        'With Auto ISO off, set ISO yourself. Then review a test frame.'
      ],
      wrong: [
        [
          'M is assumed to mean fixed brightness',
          'Auto ISO still changes the exposure. Turn it off when the light stays constant.'
        ]
      ],
      needs: { 'shutter-priority': 'own', 'aperture-priority': 'own', 'auto-iso': 'own' },
      levels: [],
      tutorial: photoVideo('manualExposure', [29, 91]),
      read: ['autoiso', 'autoisostage', 'compensationz']
    },
    {
      id: 'eyes',
      name: 'Focus on the eyes',
      track: 'people',
      stage: 3,
      what: 'Make the portrait’s important eye the focus reference.',
      steps: [
        'Choose the eye that should carry the portrait, usually the nearer one.',
        'On a DSLR such as the D850, put a single focus point on that eye.',
        'On a Z6III or Z8, set subject detection to People and use a wide-area, 3D-tracking or auto-area mode.',
        'Zoom in on the picture and check the eye before you change the setup.'
      ],
      wrong: [
        [
          'The camera prefers the background',
          'Select a more precise focus area and reacquire the eye.'
        ],
        [
          'A Z picks the other eye',
          'Switch with the multi selector. A touch can land on the wrong eye.'
        ]
      ],
      needs: { 'depth-of-field': 'own', 'af-s': 'own' },
      levels: [],
      tutorial: photoVideo('eyes', [48, 144]),
      read: ['natural', 'livehouse', 'focusdslr', 'focusz']
    },
    {
      id: 'posing',
      name: 'Portrait posing',
      track: 'people',
      stage: 3,
      what: 'Direct body and head angles with clear, small instructions.',
      steps: [
        'Ask the subject to turn their body about 45 degrees away from the camera.',
        'Keep their shoulders there while turning the head back towards you.',
        'Frame the portrait against the simple background.'
      ],
      wrong: [
        [
          'The whole body turns back to face you',
          'Keep the shoulders angled while the head turns towards the camera.'
        ]
      ],
      needs: { 'portrait-crop': 'own', eyes: 'own' },
      levels: [],
      tutorial: photoVideo('posing', [101, 119]),
      read: ['portrait']
    },
    {
      id: 'rapport',
      name: 'Directing expression',
      track: 'people',
      stage: 3,
      what: 'Help a person show an expression that fits the portrait.',
      steps: [
        'Ask what they want from the session.',
        'Explain the next shot before raising the camera.',
        'Talk, pause and adjust to their comfort.'
      ],
      wrong: [
        [
          'Repeated instructions flatten the expression',
          'Lower the camera and reset the conversation.'
        ]
      ],
      needs: { posing: 'own' },
      levels: [],
      tutorial: photoVideo('rapport', [24, 85]),
      read: ['natural']
    },
    {
      id: 'natural-light',
      name: 'Soft natural light',
      ja: '自然光',
      track: 'light',
      stage: 3,
      what: 'Use diffused daylight for gentle portrait shadows.',
      steps: [
        'Compare direct sun with shade or overcast light.',
        'Turn the subject to change the direction of the light.',
        'Watch the face and background exposure together.'
      ],
      wrong: [['Eye sockets become dark', 'Change the subject’s position relative to the light.']],
      needs: { 'white-balance': 'own', eyes: 'own' },
      levels: [],
      tutorial: photoVideo('naturalLight', [210, 270]),
      read: ['natural', 'portraitguide']
    },
    {
      id: 'cheki-distance',
      name: 'Cheki close-up distance',
      ja: 'チェキの接写',
      track: 'people',
      stage: 3,
      what: 'Stay inside the instant camera’s actual focus range.',
      steps: [
        'Check your model’s range. The mini 12 needs 0.5 m or more in normal mode.',
        'Closer than that, turn its lens ring to CLOSE-UP. This mode covers 0.3 to 0.5 m.',
        'For a selfie, keep your face 30 to 50 cm from the end of the lens.',
        'Other models: mini 9 from 0.6 m, or 35 to 50 cm with its close-up lens. mini Evo from 10 cm.'
      ],
      wrong: [
        ['Moving closer only makes the face soft', 'Move back within that model’s focus range.']
      ],
      needs: { 'portrait-crop': 'own' },
      levels: [],
      tutorial: page('cheki'),
      read: ['instaxspec', 'instax', 'mini9', 'minievo']
    },
    {
      id: 'cheki-parallax',
      name: 'Cheki parallax',
      track: 'people',
      stage: 3,
      what: 'Account for the difference between the finder and lens viewpoints.',
      steps: [
        'Find out whether your model corrects the finder for close-ups. The mini 12 and mini 99 do.',
        'mini 12: turn the ring to CLOSE-UP and put the target mark on the centre of the subject.',
        'mini 9: put the O mark up and to the right of the centre of the subject.',
        'Compare a test print with the finder view.'
      ],
      wrong: [
        [
          'A centred face prints off-centre',
          'Apply that model’s parallax guidance; corrections differ between cameras.'
        ]
      ],
      needs: { 'cheki-distance': 'own' },
      levels: [],
      tutorial: photoVideo('chekiParallax', [172, 201]),
      read: ['cheki', 'instax', 'mini9', 'mini99']
    },
    {
      id: 'cheki-flash',
      name: 'Cheki flash distance',
      track: 'people',
      stage: 3,
      what: 'Place the subject within the instant camera’s flash range.',
      steps: [
        'Ask whether flash is allowed. The mini 12 fires it for every picture.',
        'Check the flash range: mini 12 up to 2.2 m, mini 99 up to 2.7 m, mini Evo about 0.5 to 1.5 m.',
        'Keep fingers off the flash and the light sensors.',
        'Wait until the charging lamp stops blinking and stays lit.'
      ],
      wrong: [
        [
          'A distant subject prints dark',
          'Move within range. At twice the flash range only a quarter of the light arrives.'
        ]
      ],
      needs: { 'cheki-distance': 'own', 'natural-light': 'own' },
      levels: [],
      tutorial: page('instax'),
      read: ['instaxspec', 'mini99', 'minievo']
    },
    {
      id: 'cheki-development',
      name: 'Developing & storing cheki',
      track: 'people',
      stage: 3,
      what: 'Let instant film develop and protect the remaining pack.',
      steps: [
        'Wait until the ejection sound stops, then take the print out by its edge.',
        'Let it develop for about 90 seconds without pressing it. The time changes with the temperature.',
        'Keep the camera back closed until the pack is empty.',
        'Store finished prints away from strong light, in a cool and dry place.'
      ],
      wrong: [['Unused frames become white', 'Opening the back exposes the remaining film.']],
      needs: { 'cheki-flash': 'own' },
      levels: [],
      tutorial: photoVideo('chekiParallax', [218, 242]),
      read: ['instax', 'instaxspec', 'mini9']
    },
    {
      id: 'back-button',
      name: 'Back-button focus',
      track: 'motion',
      stage: 3,
      what: 'Separate autofocus activation from the shutter release.',
      steps: [
        'Set AF activation to AF-ON only. It is Custom Setting a8 on the D850, a6 on the D7500 and Z8.',
        'No AF-ON button, as on the D7500? Give AE-L/AF-L the AF-ON role in Custom Setting f1.',
        'In AF-C, hold AF-ON with your thumb to keep focus updating.',
        'For a still subject, let go of AF-ON once it is sharp. Your index finger only releases the shutter.'
      ],
      wrong: [
        ['The shutter still changes focus', 'Check that AF activation is set to AF-ON only.'],
        [
          'The camera fires without focus',
          'With Out-of-focus release on, it never waits. Hold AF-ON before you shoot.'
        ]
      ],
      needs: { 'af-c': 'own', 'manual-focus': 'own' },
      levels: [],
      tutorial: photoVideo('backButton', [103, 167]),
      read: ['backbutton', 'afon850', 'afon7500', 'role7500', 'menuz8']
    },
    {
      id: 'freeze-motion',
      name: 'Freezing movement',
      track: 'motion',
      stage: 3,
      what: 'Combine a short exposure with continuous focus for a moving subject.',
      steps: [
        'Track with AF-C.',
        'Start at 1/250 s for singing and 1/500 s for dancing or jumping. Go faster if hands still blur.',
        'Raise ISO or open the aperture when the frame becomes too dark.'
      ],
      wrong: [
        [
          'The background is sharp but the subject blurs',
          'Use a shorter exposure; camera steadiness alone cannot freeze movement.'
        ]
      ],
      needs: { 'af-c': 'own', 'shutter-priority': 'own' },
      levels: [],
      tutorial: exposureVideo([43, 57]),
      read: ['shutter', 'event', 'autoisostage', 'concertguide']
    },
    {
      id: 'panning',
      name: 'Panning',
      ja: '流し撮り',
      track: 'motion',
      stage: 3,
      what: 'Follow a moving subject to blur the background while retaining a sharp reference.',
      steps: [
        'Choose a subject that passes at a steady pace and start near 1/30 s.',
        'Follow it smoothly before pressing the shutter.',
        'Keep following after the exposure and inspect what stayed sharp.'
      ],
      wrong: [
        ['Everything becomes an indistinct blur', 'Try a faster shutter and steadier tracking.']
      ],
      needs: { 'freeze-motion': 'own', hold: 'own' },
      levels: [['panning', 'Nikon article: Intermediate']],
      tutorial: photoVideo('panning', [229, 262]),
      read: ['panning']
    },
    {
      id: 'burst',
      name: 'Short action bursts',
      ja: '連写',
      track: 'motion',
      stage: 3,
      what: 'Use continuous release around a specific moment rather than holding it indefinitely.',
      steps: [
        'Choose continuous release and keep focus active.',
        'Start a short burst just before the expected moment.',
        'Review the sequence for focus and expression.'
      ],
      wrong: [
        ['The buffer fills before the useful moment', 'Use shorter bursts and allow it to clear.']
      ],
      needs: { 'freeze-motion': 'own', 'raw-jpeg': 'own' },
      levels: [],
      tutorial: photoVideo('burst', [9, 29]),
      read: ['event', 'raw']
    },
    {
      id: 'stage-light',
      name: 'Stage-light exposure',
      track: 'light',
      stage: 3,
      what: 'Expose the performer deliberately under changing concert light.',
      steps: [
        'Read the event’s rules: which songs, cameras and places. Most live houses forbid flash.',
        'Work in S, or in M with Auto ISO, so that the shutter speed for the movement stays fixed.',
        'Use highlight-weighted metering if your body has it. It protects a spotlit face on a dark stage.',
        'If faces still turn white, lower exposure compensation. Nikon’s stage example uses −0.7.',
        'Zoom in on a test shot. If LED light leaves bands, change the shutter speed.',
        'Bands stay? Turn silent mode off, so that a mechanical shutter is used. The Z8 has none.',
        'On a Z6III or Z8, tune the speed in S or M with High-frequency flicker reduction.'
      ],
      wrong: [
        [
          'Dark surroundings make the face overexpose',
          'Meter the important subject and review the highlight detail.'
        ],
        [
          'A lamp shines into the lens and the face turns dark',
          'Highlight-weighted metering follows the lamp. Reframe or add compensation.'
        ]
      ],
      needs: { 'manual-exposure': 'own', compensation: 'own', 'freeze-motion': 'own' },
      levels: [['concert', 'Nikon article: Intermediate']],
      tutorial: photoVideo('manualExposure', [53, 101]),
      read: ['concert', 'event', 'livehouse', 'autoisostage', 'highlight', 'flickerz', 'silentz']
    },
    {
      id: 'anticipation',
      name: 'Anticipating performance moments',
      track: 'motion',
      stage: 4,
      what: 'Read repeating movement and light cues before the next photograph.',
      steps: [
        'Watch a passage before you shoot. Then keep the camera on Continuous High for the moment.',
        'Notice repeated gestures, positions and light changes.',
        'Prepare framing and focus before the next occurrence.'
      ],
      wrong: [
        ['You react only after the gesture peaks', 'Use the earlier cue to prepare the camera.']
      ],
      needs: { burst: 'own', 'stage-light': 'own' },
      levels: [['event', 'Nikon article: Intermediate']],
      tutorial: page('event')
    },
    {
      id: 'event-coverage',
      name: 'Wide views & performance details',
      track: 'frame',
      stage: 4,
      what: 'Build coverage from the whole stage, interactions and close details.',
      steps: [
        'Plan viewpoints within your permitted access.',
        'Capture the whole setting as well as individual performers.',
        'Look for hands, instruments and interactions that add a different view.'
      ],
      wrong: [
        [
          'Every photograph repeats the same crop',
          'Change subject scale while respecting the venue’s restrictions.'
        ]
      ],
      needs: { 'focal-length': 'own', anticipation: 'own', 'look-room': 'own' },
      levels: [],
      tutorial: photoVideo('eventCoverage', [390, 443]),
      read: ['concert']
    },
    {
      id: 'spot-metering',
      name: 'Spot metering',
      ja: 'スポット測光',
      track: 'light',
      stage: 4,
      what: 'Base an exposure reading on a small, deliberate part of the scene.',
      steps: [
        'Choose spot metering for a high-contrast scene.',
        'Put the active focus point on the face, because the spot follows it.',
        'Do not use auto-area AF here: the spot then stays on the centre point.',
        'Review the result rather than assuming every subject should read as middle grey.'
      ],
      wrong: [
        [
          'A bright or dark costume misleads the meter',
          'Check the face and apply the needed exposure correction.'
        ]
      ],
      needs: { compensation: 'own', 'stage-light': 'own' },
      levels: [],
      tutorial: photoVideo('spotMetering', [233, 301]),
      read: ['concert', 'dark', 'spot850', 'spotz']
    },
    {
      id: 'ttl-flash',
      name: 'i-TTL flash',
      ja: 'i-TTL調光',
      track: 'light',
      stage: 4,
      what: 'Use through-the-lens (i-TTL) flash metering to set the added light on a portrait.',
      steps: [
        'Confirm flash is allowed and the units are compatible.',
        'Set the Speedlight to i-TTL and start with zero flash compensation.',
        'Take a test and adjust flash compensation for the subject.'
      ],
      wrong: [
        [
          'Changing camera exposure is the only correction',
          'Use flash compensation when the added light is what needs changing.'
        ]
      ],
      needs: { 'natural-light': 'own', compensation: 'own' },
      levels: [['bounce', 'Nikon article: Beginner']],
      tutorial: photoVideo('ttlFlash', [242, 309]),
      read: ['bounce', 'flash']
    },
    {
      id: 'bounce',
      name: 'Bounce flash',
      track: 'light',
      stage: 4,
      what: 'Reflect a flash from a surface to change its direction and apparent size.',
      steps: [
        'Choose a white wall or ceiling about 1 to 2 m from the flash head.',
        'Tilt or turn the head so that no light reaches the subject directly.',
        'Open the aperture 2 to 3 stops, because bouncing loses light.',
        'Inspect shadows, brightness and colour before repeating.'
      ],
      wrong: [
        [
          'The portrait takes on the wall’s colour',
          'Bounce from a neutral surface or change the lighting setup.'
        ],
        [
          'The picture stays dark',
          'The surface is too far away or too dark. Hold a white A4 sheet near the flash instead.'
        ]
      ],
      needs: { 'ttl-flash': 'own', 'white-balance': 'own' },
      levels: [],
      tutorial: bounceVideo,
      read: ['bounce', 'sb700']
    },
    {
      id: 'flash-ambient',
      name: 'Balancing flash & ambient',
      track: 'light',
      stage: 4,
      what: 'Balance ambient light, already in the scene, with the Speedlight’s added light.',
      steps: [
        'In A mode, use Matrix (wide-area) metering. Test without flash and with zero exposure compensation.',
        'Adjust camera exposure compensation until the ambient light looks right.',
        'Turn on the main Speedlight in TTL with zero flash compensation; take another test.',
        'Adjust flash compensation for the subject, then test additional groups separately.'
      ],
      wrong: [
        [
          'The face is right but the room disappears',
          'Revisit the ambient exposure instead of only increasing flash power.'
        ]
      ],
      needs: { bounce: 'own', 'manual-exposure': 'own' },
      levels: [],
      tutorial: page('flash'),
      read: ['metering']
    },
    {
      id: 'manual-flash',
      name: 'Manual flash power',
      track: 'light',
      stage: 4,
      what: 'Choose a repeatable flash output for a controlled setup.',
      steps: [
        'Set the camera to M, turn Auto ISO off and choose aperture and ISO for the scene.',
        'Stay at the flash sync speed or slower: 1/200 s on the Z6III, 1/250 s on the D7500 and D850.',
        'Set the Speedlight to M and choose an output such as 1/8 power.',
        'Take a test, adjust flash power and compare. From 1/8 to 1/4 is one stop brighter.'
      ],
      wrong: [
        [
          'The exposure is too dark or bright',
          'Adjust the Speedlight’s output and take another test.'
        ],
        [
          'Above the sync speed the flash gets weak',
          'Auto FP high-speed sync costs power, over two stops on an SB-700. Use a slower shutter.'
        ]
      ],
      needs: { 'flash-ambient': 'own' },
      levels: [],
      tutorial: photoVideo('manualFlash', [373, 413]),
      read: ['flash', 'sb700', 'syncz', 'sync7500', 'sync850']
    },
    {
      id: 'two-lights',
      name: 'Two-light portrait',
      track: 'light',
      stage: 4,
      what: 'Control the portrait’s main light and background light separately.',
      steps: [
        'Use the tested camera and flash settings from Balancing flash & ambient.',
        'Main light: softbox high in front of the model, pointing down onto a flat reflector that lights the face.',
        'Place the second Speedlight behind the model to light the background.',
        'Test the lights separately before checking the combined frame.'
      ],
      wrong: [
        [
          'You cannot tell which light caused the problem',
          'Switch off one group and test each separately.'
        ]
      ],
      needs: { 'manual-flash': 'own', background: 'own' },
      levels: [],
      tutorial: page('flash')
    },
    {
      id: 'raw-workflow',
      name: 'RAW development workflow',
      track: 'edit',
      stage: 5,
      what: 'Move from imported originals to selected, adjusted and exported pictures.',
      steps: [
        'Copy originals to your working storage and retain a backup.',
        'Review and select before making adjustments.',
        'Export finished copies while retaining the originals.'
      ],
      wrong: [
        [
          'The export replaces your only original',
          'Keep originals separate from the delivery folder.'
        ]
      ],
      needs: { 'raw-jpeg': 'own' },
      levels: [['workflow', 'NX Studio workflow: download, view, enhance, export']],
      tutorial: page('workflow')
    },
    {
      id: 'culling',
      name: 'Star ratings',
      track: 'edit',
      stage: 5,
      what: 'Assign zero to five stars in NX Studio and filter pictures by rating.',
      steps: [
        'Hover a thumbnail and click the desired number of stars.',
        'For a batch, select pictures first, then assign the stars.',
        'Open the rating filter and choose which ratings to show.'
      ],
      wrong: [
        ['You want to clear the rating', 'Click the currently selected number of stars again.']
      ],
      needs: { 'raw-workflow': 'workflow' },
      levels: [],
      tutorial: photoVideo('culling', [38, 99]),
      read: ['rating']
    },
    {
      id: 'wb-edit',
      name: 'RAW white balance',
      track: 'edit',
      stage: 5,
      what: 'Correct a RAW image’s colour cast using a neutral reference.',
      steps: [
        'Open a RAW image and activate Gray Point Sample Tool under White Balance.',
        'Click a surface that should be neutral white or grey.',
        'When Use Gray Point appears, adjust the Fine Adjustment slider if needed.'
      ],
      wrong: [
        [
          'Sampling a coloured object creates a new cast',
          'Choose a neutral reference under the subject’s light.'
        ]
      ],
      needs: { 'white-balance': 'own', culling: 'own' },
      levels: [],
      tutorial: page('wbedit')
    },
    {
      id: 'histogram',
      name: 'Reading a histogram',
      ja: 'ヒストグラム',
      track: 'edit',
      stage: 5,
      what: 'Read how an image’s tones are distributed from dark to bright.',
      steps: [
        'Open the histogram in Levels and Tone Curves.',
        'Read it from dark on the left to bright on the right, and compare both ends with the picture.',
        'Inspect important detail before changing the tonal range.'
      ],
      wrong: [
        [
          'Moving an input endpoint removes useful detail',
          'Recheck which pixels fall beyond the black or white input point.'
        ]
      ],
      needs: { 'raw-workflow': 'own', exposure: 'own' },
      levels: [],
      tutorial: photoVideo('histogram', [181, 267]),
      read: ['curves', 'histogram850']
    },
    {
      id: 'tone-curve',
      name: 'Tone curves',
      ja: 'トーンカーブ',
      track: 'edit',
      stage: 5,
      what: 'Change selected brightness ranges while keeping other tones under control.',
      steps: [
        'In Levels and Tone Curves, choose the channel to adjust.',
        'Use Add Anchor Point, then click a tone in the picture. This places a point on the curves of all channels.',
        'For the chosen channel only, hold Control (Windows) or Option (Mac) while you click.',
        'Change that part of the curve and compare the affected brightness range.'
      ],
      wrong: [
        ['The curve crushes useful detail', 'Ease the change and check the histogram endpoints.']
      ],
      needs: { histogram: 'own', 'wb-edit': 'own' },
      levels: [],
      tutorial: nxVideo([240, 273]),
      read: ['curves']
    },
    {
      id: 'crop',
      name: 'Cropping',
      ja: 'トリミング',
      track: 'edit',
      stage: 5,
      what: 'Refine composition and aspect ratio without forgetting the final image size.',
      steps: [
        'Open the picture in single- or multi-frame view and activate Crop Tool.',
        'Choose the aspect ratio, then drag a crop over the image.',
        'Drag corners to resize or drag inside to reposition. Crop Dimensions shows the size.',
        'Double-click inside or choose Proceed. Only then does Current image size show the new size.'
      ],
      wrong: [
        [
          'A tight crop cannot support the delivery size',
          'Keep more of the frame or change the intended output.'
        ]
      ],
      needs: { culling: 'own', 'portrait-crop': 'own' },
      levels: [],
      tutorial: nxVideo([70, 105]),
      read: ['crop']
    },
    {
      id: 'straighten',
      name: 'Straightening',
      ja: '傾き補正',
      track: 'edit',
      stage: 5,
      what: 'Align a horizontal or vertical reference while accounting for the resulting crop.',
      steps: [
        'Open the picture in single- or multi-frame view and activate Straighten Tool.',
        'Drag parallel to a line that should be horizontal or vertical. The tool turns up to 10 degrees.',
        'Inspect the rotated image: automatic cropping removes empty corners by default.'
      ],
      wrong: [
        ['Straightening cuts off the subject', 'Use a smaller correction or revise the crop.']
      ],
      needs: { crop: 'own', horizon: 'own' },
      levels: [],
      tutorial: page('straighten')
    },
    {
      id: 'noise-reduction',
      name: 'Noise reduction',
      ja: 'ノイズリダクション',
      track: 'edit',
      stage: 5,
      what: 'Reduce noise while retaining real texture and detail.',
      steps: [
        'Inspect an important detailed area at a useful magnification.',
        'In Noise Reduction, choose Better Quality for a RAW file and raise Intensity a little.',
        'Compare skin, hair and flat areas before increasing it.'
      ],
      wrong: [
        [
          'Skin and fabric become waxy',
          'Lower Intensity, or bring some detail back with the Sharpness slider of the same tool.'
        ]
      ],
      needs: { 'tone-curve': 'own', iso: 'own' },
      levels: [],
      tutorial: nxVideo([344, 391]),
      read: ['noise']
    },
    {
      id: 'sharpening',
      name: 'Sharpening',
      ja: 'シャープ調整',
      track: 'edit',
      stage: 5,
      what: 'Increase edge contrast without adding obvious halos.',
      steps: [
        'In Sharpness Adjustment, select Unsharp Mask.',
        'Choose intensity for contrast, radius for edge width and threshold for which edges are affected.',
        'Inspect the result before adding more sharpening.'
      ],
      wrong: [
        [
          'Sharpening is used to repair missed focus',
          'Reduce artifacts and select a better-focused frame when available.'
        ]
      ],
      needs: { 'noise-reduction': 'own' },
      levels: [],
      tutorial: nxVideo([414, 465]),
      read: ['sharpen']
    },
    {
      id: 'retouch',
      name: 'Dust & spot retouching',
      ja: 'レタッチブラシ',
      track: 'edit',
      stage: 6,
      what: 'Remove small image defects without damaging neighbouring detail.',
      steps: [
        'Open the picture in single- or multi-frame view and enable Auto Retouch Brush Tool.',
        'Choose a brush size that covers the defect without neighbouring detail.',
        'Hold the mouse button and drag until the defect is covered; release to blend.'
      ],
      wrong: [['A large brush smears nearby texture', 'Undo and work on a smaller area.']],
      needs: { sharpening: 'own' },
      levels: [],
      tutorial: photoVideo('retouch', [25, 88]),
      read: ['retouch']
    },
    {
      id: 'local-colour',
      name: 'Colour control points',
      ja: 'カラーコントロールポイント',
      track: 'edit',
      stage: 6,
      what: 'Adjust similar colours near a chosen point instead of changing the whole image.',
      steps: [
        'In single- or multi-frame view, enable Color Control Point Tool and click the target colour.',
        'Drag the size slider to set the affected circle, then adjust brightness, contrast or saturation.',
        'Enable Show affected area to inspect where the change applies.'
      ],
      wrong: [
        [
          'The change reaches an unwanted area',
          'Add a point there and enable Do not apply to selected areas.'
        ]
      ],
      needs: { 'tone-curve': 'own', 'wb-edit': 'own' },
      levels: [],
      tutorial: pointVideo,
      read: ['local']
    },
    {
      id: 'lens-corrections',
      name: 'Lens corrections',
      track: 'edit',
      stage: 6,
      what: 'Correct supported lens distortion, colour fringes and uneven corner brightness.',
      steps: [
        'Check the Lens field: it names the lens recorded with the picture.',
        'Bent lines: turn on Auto Distortion Control. Dark corners: raise Vignette Control.',
        'Colour fringes: Lateral Color Aberration is on by itself for RAW. Axial Color Aberration reduces the rest.',
        'Inspect straight lines, edges and the resulting crop.'
      ],
      wrong: [
        [
          'Every correction is assumed to fit every file',
          'Use the options supported by that camera, lens and image format.'
        ]
      ],
      needs: { straighten: 'own', 'local-colour': 'own' },
      levels: [],
      tutorial: page('lens')
    },
    {
      id: 'batch-editing',
      name: 'Batch adjustments',
      track: 'edit',
      stage: 6,
      what: 'Apply a consistent development starting point across similar images.',
      steps: [
        'Finish a representative image, then choose Copy All Adjustments in the adjustments manager.',
        'Select the destination images and choose Paste Adjustments.',
        'Compare the results: pasting all adjustments can replace existing settings.'
      ],
      wrong: [
        [
          'An earlier adjustment disappears',
          'Check the source settings; Copy All Adjustments can reset tools the source did not change.'
        ],
        [
          'A JPEG ignores part of the change',
          'RAW-only settings such as Exposure Comp. do not carry over to JPEG files.'
        ]
      ],
      needs: { 'lens-corrections': 'own', retouch: 'own', culling: 'own' },
      levels: [],
      tutorial: photoVideo('batchEditing', [80, 202]),
      read: ['batch']
    },
    {
      id: 'export',
      name: 'Delivery exports',
      track: 'edit',
      stage: 6,
      what: 'Produce usable copies at the required dimensions, format and colour profile.',
      steps: [
        'Select the pictures, click Export, then choose Selected images and a separate folder.',
        'Choose JPEG and its quality. Tick Change image size to enter the long edge.',
        'For pictures that go online, tick Convert images to sRGB in Options, Color Management.',
        'Leave Delete originals after operation off, then inspect a finished file.'
      ],
      wrong: [
        [
          'The recipient gets RAW files or the wrong colour space',
          'Check the exported file itself against the delivery requirements.'
        ]
      ],
      needs: { 'batch-editing': 'own', crop: 'own' },
      levels: [['workflow', 'NX Studio workflow: export after enhancement']],
      tutorial: nxVideo([523, 548]),
      read: ['export', 'nxcolour']
    },
    ...photographyMore
  ]
};
