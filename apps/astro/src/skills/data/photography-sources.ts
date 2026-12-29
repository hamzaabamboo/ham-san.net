import type { Tutorial } from './types';

const learn = 'https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/';
const nx = 'https://nikonimglib.com/nxstdo/onlinehelp/en/';

export const photoSources = {
  hold: {
    title: 'Getting Started: How to Hold Your DSLR Camera',
    url: `${learn}getting-started-how-to-hold-your-dslr-camera`
  },
  exposure: {
    title: 'A Basic Look at the Basics of Exposure',
    url: `${learn}a-basic-look-at-the-basics-of-exposure`
  },
  aperture: {
    title: 'What is Aperture? The Key to Sharper, More Creative Photography',
    url: `${learn}what-is-aperture#:~:text=Using%20an%20aperture%20of%20f%2F8`
  },
  shutter: {
    title: 'Understanding Shutter Speed: Capturing Time in Photography',
    url: `${learn}understanding-shutter-speed#:~:text=At%201%2F4000%20second`
  },
  iso: { title: 'Understanding ISO Sensitivity', url: `${learn}understanding-iso-sensitivity` },
  autoiso: { title: 'Understanding Auto ISO', url: `${learn}understanding-auto-iso` },
  focus: {
    title: 'D7500 Digitutor: Focus Mode (Viewfinder Photography)',
    url: 'https://imaging.nikon.com/imaging/support/digitutor/d7500/functions/focusmode_finder.html'
  },
  backbutton: {
    title: 'Benefits of Using the AF-ON Button for Autofocus',
    url: `${learn}benefits-of-using-the-af-on-button-for-autofocus`
  },
  whitebalance: {
    title: 'Setting White Balance',
    url: `${learn}setting-white-balance#:~:text=Flash%20White%20Balance%20(left)`
  },
  metering: {
    title: 'D7500 Online Manual: Metering',
    url: 'https://onlinemanual.nikonimglib.com/d7500/en/15_exposure_01.html#:~:text=Matrix%3A'
  },
  composition: {
    title: '5 Easy Composition Guidelines',
    url: `${learn}5-easy-composition-guidelines`
  },
  focal: { title: 'Understanding Focal Length', url: `${learn}understanding-focal-length` },
  portrait: { title: 'Take Better Portraits', url: `${learn}take-better-portraits` },
  natural: {
    title: 'Exploring the Human Element in Portraiture with Robert Vasquez',
    url: 'https://www.nikonusa.com/learn-and-explore/c/nikon-creators/exploring-the-human-element-in-portraiture-with-robert-vasquez'
  },
  concert: { title: 'Shooting a Rock Concert', url: `${learn}shooting-a-rock-concert` },
  event: {
    title: 'Rocking Event Photography with the Nikon D500',
    url: `${learn}rocking-event-photography-with-the-nikon-d500`
  },
  flash: { title: 'Lighting with Two Speedlights', url: `${learn}lighting-with-two-speedlights` },
  bounce: {
    title: 'The Basics of Flash Photography',
    url: `${learn}the-basics-of-flash-photography#:~:text=Bouncing%20the%20light%20off%20of%20the%20ceiling`
  },
  panning: {
    title: '10 Tips for Better Camera Panning',
    url: `${learn}10-tips-for-better-camera-panning`
  },
  raw: {
    title: 'Is Shooting RAW or JPEG better for you?',
    url: `${learn}is-shooting-raw-or-jpeg-better-for-you`
  },
  movingwater: {
    title: 'How to Use Long Exposures to Create Compelling Photos of Moving Water',
    url: `${learn}how-to-use-long-exposures-to-create-compelling-photos-of-moving-water`
  },
  naturegear: {
    title: 'Nature Photo Gear: long exposure step by step, with the 500 rule',
    url: 'https://naturephotogear.com/long-exposure-photography-best-gear-filters-techniques-2026/'
  },
  milkyway: {
    title: 'How to Photograph the Milky Way',
    url: `${learn}how-to-photograph-the-milky-way`
  },
  macrosg: {
    title: 'Nikon Singapore: Macro Photography Guide',
    url: 'https://www.nikon.com.sg/articles/macro-photography-complete-guide'
  },
  shotkit: {
    title: 'Shotkit: a 3-2-1 backup for photographers',
    url: 'https://shotkit.com/how-to-build-a-3-2-1-backup-system-for-your-photography-workflow/'
  },
  shozoken: {
    title: 'デジタルアーカイブ学会: 肖像権ガイドライン (PDF)',
    url: 'https://archive.digitalarchivejapan.org/wp-content/uploads/2021/04/Shozokenguideline-20210419.pdf'
  },
  fstoppers: {
    title: 'Fstoppers: Build a Photography Portfolio That Gets You Hired',
    url: 'https://fstoppers.com/business/how-build-photography-portfolio-gets-hired-902136'
  },
  instax: {
    title: 'instax mini 12 User’s Guide',
    url: 'https://www.instax.com/mini_12/assets/pdf/manual_wwen.pdf'
  },
  instaxspec: {
    title: 'instax mini 12 Product Specifications',
    url: 'https://www.instax.com/mini_12/en/spec/'
  },
  cheki: {
    title: 'Cheki Press: 接写、セルフィー、遠景、夜間の撮影',
    url: 'https://magazine.instax.jp/cheki-press/summary/29079/'
  },
  dark: {
    title: 'ニコン: 撮影した画像が暗い',
    url: 'https://search.nikon-image.com/support/faq/products/article?articleNo=000060491'
  },
  workflow: { title: 'The NX Studio Workflow', url: `${nx}the_nx_studio_workflow_2.html` },
  rating: { title: 'Rating Pictures', url: `${nx}rating_pictures_15.html` },
  wbedit: { title: 'The White Balance Tool', url: `${nx}the_white_balance_tool_25.html` },
  curves: {
    title: 'The Levels and Tone Curves Tool',
    url: `${nx}the_levels_and_tone_curves_tool_30.html`
  },
  noise: { title: 'The Noise Reduction Tool', url: `${nx}the_noise_reduction_tool_35.html` },
  sharpen: {
    title: 'The Sharpness Adjustment Tool',
    url: `${nx}the_sharpness_adjustment_tool_36.html`
  },
  retouch: { title: 'The Retouch Brush', url: `${nx}the_retouch_brush_38.html` },
  local: {
    title: 'The Color Control Point Tool',
    url: `${nx}the_color_control_point_tool_39.html`
  },
  crop: { title: 'Cropping Pictures', url: `${nx}cropping_pictures_40.html` },
  straighten: { title: 'The Straighten Tool', url: `${nx}the_straighten_tool_41.html` },
  lens: { title: 'The Lens Corrections Tool', url: `${nx}the_lens_corrections_tool_44.html` },
  batch: { title: 'Copying Adjustments', url: `${nx}copying_adjustments_47.html` },
  export: {
    title: 'Saving Pictures in Other Formats',
    url: `${nx}saving_pictures_in_other_formats_61.html`
  },
  focusdslr: {
    title: 'D850 Online Manual: Autofocus',
    url: 'https://onlinemanual.nikonimglib.com/d850/en/08_focus_01.html'
  },
  focusz: {
    title: 'Z6III Reference Guide: Focus',
    url: 'https://onlinemanual.nikonimglib.com/z6III/en/focus_35.html'
  },
  priorityz: {
    title: 'Z6III Reference Guide: a1 AF-C Priority Selection',
    url: 'https://onlinemanual.nikonimglib.com/z6III/en/csma_af-c_priority_selection_214.html'
  },
  afon850: {
    title: 'D850 Online Manual: a8 AF Activation',
    url: 'https://onlinemanual.nikonimglib.com/d850/en/18_menu_guide_05_a08.html'
  },
  afon7500: {
    title: 'D7500 Online Manual: a6 AF Activation',
    url: 'https://onlinemanual.nikonimglib.com/d7500/en/24_menu_guide_05_a06.html'
  },
  role7500: {
    title: 'D7500 Online Manual: f1 Custom Control Assignment',
    url: 'https://onlinemanual.nikonimglib.com/d7500/en/24_menu_guide_05_f01.html'
  },
  menuz8: {
    title: 'Z8 Reference Guide: Custom Settings and Defaults',
    url: 'https://onlinemanual.nikonimglib.com/z8/en/csm_menu_items_and_initial_setting_199.html'
  },
  autoisoz: {
    title: 'Z6III Reference Guide: ISO Sensitivity Settings',
    url: 'https://onlinemanual.nikonimglib.com/z6III/en/psm_iso_sensitivity_settings_134.html'
  },
  autoisostage: {
    title: 'D7500 Digitutor: Auto ISO Sensitivity Control',
    url: 'https://imaging.nikon.com/imaging/support/digitutor/d7500/functions/autoisocontrol.html'
  },
  livehouse: {
    title: 'D850デジチューター: ライブハウスで撮影する',
    url: 'https://nij.nikon.com/support/manual/digitutor/d850/techniques/201501_12_01_sl.html'
  },
  compensationz: {
    title: 'Z6III Reference Guide: Exposure',
    url: 'https://onlinemanual.nikonimglib.com/z6III/en/exposure_38.html'
  },
  highlight: {
    title: 'Using the Highlight-Weighted Metering Mode',
    url: 'https://www.nikonusa.com/learn-and-explore/c/products-and-innovation/using-the-highlight-weighted-metering-mode'
  },
  spot850: {
    title: 'D850 Online Manual: Metering',
    url: 'https://onlinemanual.nikonimglib.com/d850/en/11_exposure_01.html'
  },
  spotz: {
    title: 'Z6III Reference Guide: Metering',
    url: 'https://onlinemanual.nikonimglib.com/z6III/en/psm_metering_150.html'
  },
  flickerz: {
    title: 'Z8 Reference Guide: High-Frequency Flicker Reduction',
    url: 'https://onlinemanual.nikonimglib.com/z8/en/psm_high_frequency_flicker_reduction_139.html'
  },
  silentz: {
    title: 'Z6III Reference Guide: Silent Mode',
    url: 'https://onlinemanual.nikonimglib.com/z6III/en/sum_silent_mode_340.html'
  },
  wbz: {
    title: 'Z6III Reference Guide: White Balance',
    url: 'https://onlinemanual.nikonimglib.com/z6III/en/white_balance_39.html'
  },
  ledcolour: {
    title: 'How to Fix Red and Blue LED Color Casts in Concert Photos',
    url: 'https://www.woutervellekoop.com/blog/fix-led-color-casts-in-concert-photos'
  },
  concertguide: {
    title: 'How to Photograph Concerts (ShutterCoach)',
    url: 'https://shuttercoach.app/learn/how-to-photograph-concerts/'
  },
  thirdsguide: {
    title: 'The Rule of Thirds (Photography Icon)',
    url: 'https://photographyicon.com/rule-of-thirds/'
  },
  portraitguide: {
    title: 'Portrait Photography (Photography Icon)',
    url: 'https://photographyicon.com/portrait-photography/'
  },
  dof: { title: 'Depth of field (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Depth_of_field' },
  sb700: {
    title: 'SB-700 User’s Manual',
    url: 'https://cdn-10.nikon-cdn.com/pdf/manuals/Speedlights/SB-700.pdf'
  },
  syncz: {
    title: 'Z6III Reference Guide: e1 Flash Sync Speed',
    url: 'https://onlinemanual.nikonimglib.com/z6III/en/csme_flash_sync_speed_257.html'
  },
  sync7500: {
    title: 'D7500 Online Manual: e1 Flash Sync Speed',
    url: 'https://onlinemanual.nikonimglib.com/d7500/en/24_menu_guide_05_e01.html'
  },
  sync850: {
    title: 'D850 Online Manual: e1 Flash Sync Speed',
    url: 'https://onlinemanual.nikonimglib.com/d850/en/18_menu_guide_05_e01.html'
  },
  mini9: {
    title: 'instax mini 9 User’s Guide',
    url: 'https://www.instax.com/support/pdf/instaxmini9_manual_01.pdf'
  },
  mini99: {
    title: 'instax mini 99 Product Specifications',
    url: 'https://www.instax.com/mini99/en/spec/'
  },
  minievo: {
    title: 'instax mini Evo Specifications',
    url: 'https://www.instax.com/mini_evo/en/spec.html'
  },
  histogram850: {
    title: 'D850 Online Manual: Photo Information',
    url: 'https://onlinemanual.nikonimglib.com/d850/en/17_more_about_playback_02.html'
  },
  nxcolour: { title: 'Color Management', url: `${nx}color_management_69.html` }
};

export const photoPage = (key: keyof typeof photoSources): Tutorial => ({
  ...photoSources[key],
  by: key === 'cheki' || key.startsWith('instax') ? 'FUJIFILM' : 'Nikon',
  ...(key === 'cheki' || key === 'dark' ? { lang: 'ja' as const } : {})
});

export const exposureVideo = (show: [number, number]): Tutorial => ({
  url: 'https://www.youtube.com/watch?v=Edvpu_939l4',
  title: 'ISO, Shutter Speed and Aperture Explained | Exposure Basics for Beginners',
  by: 'B&H Photo Video Pro Audio',
  seconds: 211,
  show
});
export const nxVideo = (show: [number, number]): Tutorial => ({
  url: 'https://www.youtube.com/watch?v=9lZ83HcPxU4',
  title: 'NX Studio Start to Finish in Just 9 Minutes | Learn Nikon NX Studio!',
  by: 'Jason Polak Photography',
  seconds: 554,
  show
});
export const pointVideo: Tutorial = {
  url: 'https://www.youtube.com/watch?v=q6cT38uSaAg',
  title: 'Easy Local Editing: Color Control Points in Nikon NX Studio (Free Editor)',
  by: 'Jason Polak Photography',
  seconds: 146,
  show: [10, 82]
};

export const bounceVideo: Tutorial = {
  url: 'https://www.youtube.com/watch?v=xTlBpNrxNLk',
  title: 'Bounce Flash Tutorial',
  by: 'Tony & Chelsea Northrup',
  seconds: 370,
  show: [98, 126]
};

const photoVideos = {
  hold: {
    id: 'hISuhcK5vdE',
    title: 'How to properly hold your DSLR camera! *QUICK TIP*',
    by: '52Frames Weekly Photography Challenge',
    seconds: 199
  },
  release: {
    id: 'iv7eYH_JNPs',
    title: '99.9% of Photographers Do THIS Wrong: How to Properly Press Your SHUTTER BUTTON!',
    by: 'Run N Gun Photo',
    seconds: 135
  },
  focus: {
    id: 'JbwvBe3Zxr4',
    title: 'Nikon D7100 / D7200 / D7500 Focus Square Tutorial | How to Focus Training Video',
    by: 'Michael The Maven',
    seconds: 664
  },
  manual: { id: 'AtGhqFDc0IU', title: 'Nikon D3300 Focus Basics', by: 'Ben Maund', seconds: 288 },
  priority: {
    id: 'j-I8R8pn7uY',
    title: 'Which camera mode should you use? P, A, S, M, Tv, Av 🤷',
    by: 'Tony & Chelsea Northrup',
    seconds: 280
  },
  focal: {
    id: '3eHhS1K6pUA',
    title: 'The Basics of Lens Focal Length: FocusEd',
    by: 'B&H Photo Video Pro Audio',
    seconds: 275
  },
  rawJpeg: {
    id: '-hHEdtLaA0s',
    title: 'Nikon D850 Quick Tutorial - How to Change Image Size (RAW/JPEG)',
    by: 'FilterGrade',
    seconds: 63
  },
  whiteBalance: {
    id: 'lSig8vtg5yg',
    title: 'AUTO White Balance is KILLING Your Colors (Here’s the Fix)',
    by: 'Mark Denney',
    seconds: 641
  },
  background: {
    id: 'DWJk9IY4flE',
    title:
      'Controlling Portrait Backgrounds: How to use Depth-of-Field and Angle-of-View for Composition',
    by: 'Tony & Chelsea Northrup',
    seconds: 257
  },
  culling: {
    id: 'SGlui6PQYyU',
    title: 'Nikon NX Studio - How to Use Star Ratings and Color Labels in NX Studio',
    by: 'Photo Blue',
    seconds: 269
  },
  eyes: {
    id: 'RPJHDSOFD5c',
    title: 'Eye-Detection AF (Eyes of Portrait Subjects) | Z7/Z6/Z5/Zfc | Nikon Digitutor',
    by: 'Nikon Digitutor',
    seconds: 173
  },
  portraitCrop: {
    id: '7F0qJWUc-h0',
    title: 'Cropping Headshots: Why do I cut the tops of peoples’ heads off in my headshots?!',
    by: 'Pete Coco Photography',
    seconds: 602
  },
  compensation: {
    id: 'j8xQ8WiI7rk',
    title: 'EXPOSURE COMPENSATION DEMYSTIFIED!',
    by: "Simon d'Entremont",
    seconds: 508
  },
  autoIso: {
    id: 'bv1il_aCRnY',
    title: 'Tips for Using Auto ISO in the Nikon Zf & Zfc',
    by: 'John Peltier',
    seconds: 617
  },
  histogram: {
    id: 'fGqiB8POL10',
    title:
      'THIS IS WHY YOU "BLOW OUT" YOUR HIGHLIGHTS.  Get perfect exposure every time using the histogram!',
    by: "Simon d'Entremont",
    seconds: 607
  },
  thirds: {
    id: 'U9izgAqa-fA',
    title: 'Easily Understand THE RULE OF THIRDS - QUICK TIPS for Beginners - 4k',
    by: 'BarbsterFilms',
    seconds: 120
  },
  naturalLight: {
    id: 'zm36D7yxw2w',
    title: '10 Tips to IMPROVE your Natural Light Portraits',
    by: 'Julia Trotti',
    seconds: 619
  },
  horizon: {
    id: 'D-hE4FWY1JY',
    title: 'Master Your Photography Horizon Placement',
    by: 'distantlately.',
    seconds: 445
  },
  ttlFlash: {
    id: 'NaCmBE7xeeg',
    title: 'Video tutorial: TTL fill-flash',
    by: 'Neil van Niekerk',
    seconds: 324
  },
  manualExposure: {
    id: 'p_05FHcWcoY',
    title: 'Shooting events with changing lighting, concert photography',
    by: 'Nikon Europe',
    seconds: 112
  },
  retouch: {
    id: '6TBWpu-cEic',
    title: 'NX Studio - How to Use the Retouch Brush',
    by: 'Photo Blue',
    seconds: 225
  },
  burst: {
    id: '3KCIqytek-g',
    title: 'Nikon Z tips: Continuous Shooting',
    by: 'Nikon Europe',
    seconds: 47
  },
  manualFlash: {
    id: 'H0f5Ct8LufA',
    title: 'How to balance off-camera flash with ambient light.',
    by: 'Neil van Niekerk',
    seconds: 559
  },
  batchEditing: {
    id: 'YoXCDxrzorg',
    title: 'Nikon NX Studio - How to Copy Adjustments to a Group of Photographs in NX Studio',
    by: 'Photo Blue',
    seconds: 239
  },
  posing: {
    id: 'QvuXFiD4sNI',
    title: '5 ESSENTIAL Portrait Poses!',
    by: 'Justin Laurens',
    seconds: 308
  },
  chekiParallax: {
    id: 'qMhoP4bLbw8',
    title: 'How to Use a Fuji Instax Mini 9 Instant Film Camera',
    by: 'Prime Studios',
    seconds: 488
  },
  backButton: {
    id: 'NB80TMzYnkU',
    title: 'Nikon D850 Back Button Autofocus Setup',
    by: 'Steve Mattheis',
    seconds: 327
  },
  leadingLines: {
    id: '1M0Kg9K2ZnE',
    title: 'HOW TO USE LEADING LINES - IMPROVE YOUR PHOTOGRAPHY & FILMMAKING - 4K',
    by: 'BarbsterFilms',
    seconds: 126
  },
  rapport: {
    id: '9CphwhgmdFQ',
    title: "How to Pose Everyday People: Omar Gonzalez's 5 Tips",
    by: 'B&H Photo Video Pro Audio',
    seconds: 460
  },
  panning: {
    id: 'lRqxF6IRiNI',
    title: '5 Tips to INSTANTLY improve YOUR Panning Photography',
    by: 'Digisnapsss',
    seconds: 315
  },
  spotMetering: {
    id: 'qNBLjNFqg9A',
    title: 'Spot Metering Crash Course',
    by: 'Steve Perry',
    seconds: 863
  },
  eventCoverage: {
    id: 'pLLsLKWo5YY',
    title: '5 Essential Tips for Awesome Concert Photos',
    by: 'Pete Coco Photography',
    seconds: 465
  }
};

export const photoVideo = (key: keyof typeof photoVideos, show: [number, number]): Tutorial => {
  const { id, ...video } = photoVideos[key];
  return { ...video, url: `https://www.youtube.com/watch?v=${id}`, show };
};
