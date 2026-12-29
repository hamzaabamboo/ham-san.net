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
  }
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
