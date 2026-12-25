export type JobKind = 'editorial' | 'portfolio' | 'product' | 'showcase' | 'utility';
export type EnergyKind = 'quiet' | 'sharp' | 'playful' | 'atmospheric';
export type PolarityKind = 'light' | 'dark';

export interface ArtifactTheme {
  id: string;
  code: string;
  label: string;
  polarity: PolarityKind;
  ground: string;
  seamGround: string;
  ink: string;
  seamInk: string;
  muted: string;
  seamMuted: string;
  accent: string;
  hairline: string;
  seamHairline: string;
  brickTop: string;
  brickFront: string;
  brickSide: string;
  brickCavity: string;
  brickWire: string;
  brickPose: BrickPoseName;
  latitude: string;
  material: string;
}

export type BrickPoseName =
  | 'monolith'
  | 'exploded'
  | 'cantilever'
  | 'split'
  | 'plinth'
  | 'stepped'
  | 'fractured';

export interface GenomeOption {
  id: string;
  short: string;
  origin?: string;
  code: string;
  energies?: EnergyKind[];
  jobs?: JobKind[];
  polarityPref?: PolarityKind[];
  swatch?: string;
  secondary?: string;
}

export interface GenomeAxisSpec {
  id: AxisKey;
  index: string;
  title: string;
  metric: string;
  options: GenomeOption[];
}

export type AxisKey =
  | 'spatial_hook'
  | 'surface_polarity'
  | 'accent_strategy'
  | 'type_system'
  | 'edge_chrome'
  | 'motion_signature'
  | 'human_margin_detail';

export interface RolledGenome {
  spatial_hook: string;
  surface_polarity: string;
  accent_strategy: string;
  type_system: string;
  edge_chrome: string;
  motion_signature: string;
  human_margin_detail: string;
  job: JobKind;
  energy: EnergyKind;
  seed: number;
}

export interface ArchiveSpecimen {
  index: string;
  code: string;
  label: string;
  status: 'kept' | 'skipped';
  hook: string;
  polarity: PolarityKind;
  matte: string;
  ink: string;
  accent: string;
  pattern:
    | 'ribbon'
    | 'seam'
    | 'shadow'
    | 'slit'
    | 'orbit'
    | 'watermark'
    | 'wires'
    | 'gallery'
    | 'chips'
    | 'void'
    | 'hardware'
    | 'deck'
    | 'crosshair'
    | 'matte'
    | 'dots'
    | 'graph'
    | 'arrows'
    | 'slop-gimmick'
    | 'slop-chaos'
    | 'slop-formula'
    | 'slop-stall';
  ratio: number;
}

export const ARTIFACT_THEMES: ArtifactTheme[] = [
  {
    id: 'artifact-keyed-olive',
    code: '01',
    label: 'Olive Kiln',
    polarity: 'dark',
    ground: '#2f3226',
    seamGround: '#f5f2eb',
    ink: '#f3e9c8',
    seamInk: '#1c1e16',
    muted: '#b9b296',
    seamMuted: '#585549',
    accent: '#c92a2a',
    hairline: 'rgba(243, 233, 200, 0.2)',
    seamHairline: 'rgba(28, 30, 22, 0.18)',
    brickTop: '#c45b3e',
    brickFront: '#9c4029',
    brickSide: '#6d2d1d',
    brickCavity: '#3e1a12',
    brickWire: '#f3e9c8',
    brickPose: 'monolith',
    latitude: '51.72° S · 72.51° W',
    material: 'KILN CLAY',
  },
  {
    id: 'warm-bone',
    code: '02',
    label: 'Bone Paper',
    polarity: 'light',
    ground: '#f5f2eb',
    seamGround: '#1b1d16',
    ink: '#161712',
    seamInk: '#f3e9c8',
    muted: '#5c584e',
    seamMuted: '#aea88f',
    accent: '#c92a2a',
    hairline: 'rgba(22, 23, 18, 0.18)',
    seamHairline: 'rgba(243, 233, 200, 0.22)',
    brickTop: '#e0d6bc',
    brickFront: '#b8ae93',
    brickSide: '#7f7864',
    brickCavity: '#433f34',
    brickWire: '#161712',
    brickPose: 'exploded',
    latitude: '49.31° S · 72.89° W',
    material: 'PLASTER CAST',
  },
  {
    id: 'pitch-black',
    code: '03',
    label: 'Basalt Void',
    polarity: 'dark',
    ground: '#10110f',
    seamGround: '#efefef',
    ink: '#ededed',
    seamInk: '#161616',
    muted: '#949490',
    seamMuted: '#575754',
    accent: '#c92a2a',
    hairline: 'rgba(237, 237, 237, 0.18)',
    seamHairline: 'rgba(22, 22, 22, 0.18)',
    brickTop: '#4c4e49',
    brickFront: '#31332f',
    brickSide: '#1f201d',
    brickCavity: '#0a0b09',
    brickWire: '#ededed',
    brickPose: 'cantilever',
    latitude: '53.16° S · 70.91° W',
    material: 'BASALT SLAB',
  },
  {
    id: 'parchment-ivory',
    code: '04',
    label: 'Ivory Proof',
    polarity: 'light',
    ground: '#fffef2',
    seamGround: '#252525',
    ink: '#22211d',
    seamInk: '#fffef2',
    muted: '#615e53',
    seamMuted: '#bbb6a5',
    accent: '#c92a2a',
    hairline: 'rgba(34, 33, 29, 0.18)',
    seamHairline: 'rgba(255, 254, 242, 0.22)',
    brickTop: '#d7a86e',
    brickFront: '#b38149',
    brickSide: '#7f592f',
    brickCavity: '#422c14',
    brickWire: '#22211d',
    brickPose: 'split',
    latitude: '45.57° S · 72.07° W',
    material: 'RAW BRASS',
  },
  {
    id: 'midnight-indigo',
    code: '05',
    label: 'Night Slate',
    polarity: 'dark',
    ground: '#101119',
    seamGround: '#f3f4f8',
    ink: '#f5f6fa',
    seamInk: '#0e1015',
    muted: '#999db2',
    seamMuted: '#53586b',
    accent: '#c92a2a',
    hairline: 'rgba(245, 246, 250, 0.18)',
    seamHairline: 'rgba(14, 16, 21, 0.16)',
    brickTop: '#515778',
    brickFront: '#353a54',
    brickSide: '#202438',
    brickCavity: '#111320',
    brickWire: '#f5f6fa',
    brickPose: 'plinth',
    latitude: '54.93° S · 67.61° W',
    material: 'COLD IRON',
  },
  {
    id: 'swiss-light-grey',
    code: '06',
    label: 'Swiss Ash',
    polarity: 'light',
    ground: '#efefef',
    seamGround: '#161616',
    ink: '#161616',
    seamInk: '#efefef',
    muted: '#575757',
    seamMuted: '#a6a6a6',
    accent: '#c92a2a',
    hairline: 'rgba(22, 22, 22, 0.18)',
    seamHairline: 'rgba(239, 239, 239, 0.2)',
    brickTop: '#b8b8b3',
    brickFront: '#8c8c87',
    brickSide: '#5e5e5a',
    brickCavity: '#2e2e2b',
    brickWire: '#161616',
    brickPose: 'stepped',
    latitude: '41.13° S · 71.31° W',
    material: 'RAW CONCRETE',
  },
  {
    id: 'terracotta-cast',
    code: '07',
    label: 'Kiln Fracture',
    polarity: 'dark',
    ground: '#3a221a',
    seamGround: '#f6ede4',
    ink: '#f6e7d8',
    seamInk: '#2a1812',
    muted: '#c4a997',
    seamMuted: '#694f42',
    accent: '#e85d3a',
    hairline: 'rgba(246, 231, 216, 0.2)',
    seamHairline: 'rgba(42, 24, 18, 0.2)',
    brickTop: '#df6b47',
    brickFront: '#b34628',
    brickSide: '#782b16',
    brickCavity: '#3d150a',
    brickWire: '#f6e7d8',
    brickPose: 'fractured',
    latitude: '50.34° S · 72.26° W',
    material: 'FIRE BRICK',
  },
  {
    id: 'cobalt-draft',
    code: '08',
    label: 'Cobalt Draft',
    polarity: 'dark',
    ground: '#14214d',
    seamGround: '#f2f4f8',
    ink: '#eef2fb',
    seamInk: '#131d3d',
    muted: '#a4b4dc',
    seamMuted: '#4e5b82',
    accent: '#e64c2e',
    hairline: 'rgba(238, 242, 251, 0.2)',
    seamHairline: 'rgba(19, 29, 61, 0.18)',
    brickTop: '#4e6bc2',
    brickFront: '#314c99',
    brickSide: '#1f3269',
    brickCavity: '#101a38',
    brickWire: '#eef2fb',
    brickPose: 'exploded',
    latitude: '52.73° S · 71.15° W',
    material: 'CYANOTYPE',
  },
  {
    id: 'moss-archive',
    code: '09',
    label: 'Moss Archive',
    polarity: 'dark',
    ground: '#1e2d24',
    seamGround: '#f0efe8',
    ink: '#eff1e6',
    seamInk: '#1a261f',
    muted: '#a3b5a8',
    seamMuted: '#4d5d53',
    accent: '#d99b26',
    hairline: 'rgba(239, 241, 230, 0.2)',
    seamHairline: 'rgba(26, 38, 31, 0.18)',
    brickTop: '#567560',
    brickFront: '#3a5443',
    brickSide: '#24362a',
    brickCavity: '#131f17',
    brickWire: '#eff1e6',
    brickPose: 'stepped',
    latitude: '46.54° S · 71.63° W',
    material: 'LICHEN SLATE',
  },
  {
    id: 'oxblood-press',
    code: '10',
    label: 'Oxblood Press',
    polarity: 'dark',
    ground: '#331418',
    seamGround: '#f4ede6',
    ink: '#f6ebe0',
    seamInk: '#2b1014',
    muted: '#c5a59e',
    seamMuted: '#6a4b45',
    accent: '#d9a441',
    hairline: 'rgba(246, 235, 224, 0.2)',
    seamHairline: 'rgba(43, 16, 20, 0.18)',
    brickTop: '#8f3f49',
    brickFront: '#692730',
    brickSide: '#45171d',
    brickCavity: '#240b0e',
    brickWire: '#f6ebe0',
    brickPose: 'plinth',
    latitude: '48.72° S · 70.24° W',
    material: 'OXBLOOD INK',
  },
  {
    id: 'sandstone-dry',
    code: '11',
    label: 'Sandstone',
    polarity: 'light',
    ground: '#e9dfd0',
    seamGround: '#1f1b17',
    ink: '#1e1915',
    seamInk: '#efe6d8',
    muted: '#5e5346',
    seamMuted: '#b7ab9a',
    accent: '#b83c24',
    hairline: 'rgba(30, 25, 21, 0.18)',
    seamHairline: 'rgba(239, 230, 216, 0.2)',
    brickTop: '#c48f62',
    brickFront: '#9c6c45',
    brickSide: '#6d492d',
    brickCavity: '#3d2817',
    brickWire: '#1e1915',
    brickPose: 'cantilever',
    latitude: '43.30° S · 69.92° W',
    material: 'LIMESTONE',
  },
  {
    id: 'carbon-graphite',
    code: '12',
    label: 'Graphite Signal',
    polarity: 'dark',
    ground: '#1c1d1f',
    seamGround: '#e8e6e1',
    ink: '#f1efe9',
    seamInk: '#17181a',
    muted: '#a2a19d',
    seamMuted: '#575652',
    accent: '#ff4d00',
    hairline: 'rgba(241, 239, 233, 0.18)',
    seamHairline: 'rgba(23, 24, 26, 0.18)',
    brickTop: '#63656b',
    brickFront: '#44464c',
    brickSide: '#2b2c30',
    brickCavity: '#151618',
    brickWire: '#f1efe9',
    brickPose: 'split',
    latitude: '54.21° S · 68.42° W',
    material: 'CARBON DIE',
  },
  {
    id: 'glacier-ice',
    code: '13',
    label: 'Glacier Proof',
    polarity: 'light',
    ground: '#edf1f5',
    seamGround: '#11161f',
    ink: '#11161f',
    seamInk: '#eef3f8',
    muted: '#4d596b',
    seamMuted: '#a0adbf',
    accent: '#1d4ed8',
    hairline: 'rgba(17, 22, 31, 0.18)',
    seamHairline: 'rgba(238, 243, 248, 0.2)',
    brickTop: '#96aec9',
    brickFront: '#6b86a6',
    brickSide: '#445a75',
    brickCavity: '#222f40',
    brickWire: '#11161f',
    brickPose: 'monolith',
    latitude: '50.49° S · 73.04° W',
    material: 'ICE QUARTZ',
  },
  {
    id: 'ochre-folio',
    code: '14',
    label: 'Ochre Folio',
    polarity: 'dark',
    ground: '#2b2416',
    seamGround: '#f5efe0',
    ink: '#f6eed7',
    seamInk: '#241e12',
    muted: '#bdb193',
    seamMuted: '#635943',
    accent: '#e09f3e',
    hairline: 'rgba(246, 238, 215, 0.2)',
    seamHairline: 'rgba(36, 30, 18, 0.18)',
    brickTop: '#c9963d',
    brickFront: '#9c7026',
    brickSide: '#6a4b17',
    brickCavity: '#38270a',
    brickWire: '#f6eed7',
    brickPose: 'fractured',
    latitude: '47.75° S · 72.18° W',
    material: 'ARCHIVAL BRASS',
  },
];

export const GENOME_AXES: GenomeAxisSpec[] = [
  {
    id: 'spatial_hook',
    index: '01',
    title: 'Spatial Hook',
    metric: '17 FORMS',
    options: [
      { id: 'sweeping-ribbon', short: 'Sweeping Ribbon', origin: 'Lusion', code: 'SH-01', energies: ['sharp', 'atmospheric', 'playful'], jobs: ['portfolio', 'showcase', 'product'], polarityPref: ['light'], swatch: '#2e46f5', secondary: '#7af7f0' },
      { id: 'seam-straddler', short: 'Seam Straddler', origin: 'makemepulse', code: 'SH-02', energies: ['sharp', 'quiet', 'atmospheric'], jobs: ['portfolio', 'editorial', 'showcase', 'product'], polarityPref: ['light', 'dark'], swatch: '#c92a2a' },
      { id: 'shadow-over-type', short: 'Shadow Over Type', origin: 'Stripe Press', code: 'SH-03', energies: ['quiet', 'sharp'], jobs: ['editorial', 'product', 'showcase'], polarityPref: ['light', 'dark'], swatch: '#eccb55' },
      { id: 'slit-scrub-filmstrip', short: 'Slit Filmstrip', origin: 'Aristide', code: 'SH-04', energies: ['quiet', 'sharp', 'atmospheric'], jobs: ['portfolio', 'showcase'], polarityPref: ['dark'], swatch: '#111111' },
      { id: 'sparse-orbit-grid', short: 'Sparse Orbit Grid', origin: 'Studio Freight', code: 'SH-05', energies: ['quiet', 'sharp'], jobs: ['portfolio', 'editorial', 'showcase'], polarityPref: ['light'], swatch: '#f5f2eb' },
      { id: 'cropped-watermark-numerals', short: 'Cropped Numerals', origin: 'Zajno', code: 'SH-06', energies: ['sharp', 'playful'], jobs: ['portfolio', 'showcase', 'product'], polarityPref: ['light'], swatch: '#ff3b1d' },
      { id: 'diagonal-tension-wires', short: 'Tension Wires', origin: 'Dogstudio', code: 'SH-07', energies: ['atmospheric', 'sharp'], jobs: ['portfolio', 'showcase'], polarityPref: ['dark'], swatch: '#c92a2a' },
      { id: 'asymmetric-gallery-filter', short: 'Gallery Filter', origin: 'Pentagram', code: 'SH-08', energies: ['quiet', 'sharp'], jobs: ['editorial', 'portfolio', 'showcase', 'utility'], polarityPref: ['light'], swatch: '#111111' },
      { id: 'per-word-chip-cluster', short: 'Chip Cluster', origin: 'ToyFight', code: 'SH-09', energies: ['playful', 'sharp'], jobs: ['portfolio', 'product', 'showcase'], polarityPref: ['light'], swatch: '#fff056', secondary: '#fbdbf7' },
      { id: 'void-typography-plane', short: 'Void Plane', origin: 'Cargo', code: 'SH-10', energies: ['quiet', 'sharp'], jobs: ['editorial', 'utility', 'portfolio', 'product'], polarityPref: ['dark', 'light'], swatch: '#000000' },
      { id: 'hardware-monument-stillness', short: 'Hardware Monument', origin: 'teenage eng.', code: 'SH-11', energies: ['quiet', 'sharp'], jobs: ['product', 'showcase', 'utility'], polarityPref: ['dark', 'light'], swatch: '#ff4d00' },
      { id: 'horizontal-poster-deck', short: 'Poster Deck', origin: 'Rauno', code: 'SH-12', energies: ['quiet', 'sharp', 'playful'], jobs: ['portfolio', 'showcase', 'editorial'], polarityPref: ['light'], swatch: '#2e46f5' },
      { id: 'crosshair-drafting-grid', short: 'Crosshair Grid', origin: 'OFF+BRAND', code: 'SH-13', energies: ['sharp', 'quiet', 'atmospheric'], jobs: ['portfolio', 'product', 'utility', 'showcase'], polarityPref: ['dark', 'light'], swatch: '#ededed' },
      { id: 'solid-color-matte-archive', short: 'Matte Archive', origin: 'The Pudding', code: 'SH-14', energies: ['playful', 'sharp'], jobs: ['editorial', 'showcase', 'portfolio'], polarityPref: ['dark'], swatch: '#ff4d00', secondary: '#eccb55' },
      { id: 'dot-grid-matrix-canvas', short: 'Dot Matrix', origin: 'Nothing', code: 'SH-15', energies: ['sharp', 'quiet', 'atmospheric'], jobs: ['product', 'showcase', 'utility'], polarityPref: ['light', 'dark'], swatch: '#c92a2a' },
      { id: 'graph-paper-canvas', short: 'Graph Paper', origin: 'Flim', code: 'SH-16', energies: ['sharp', 'quiet', 'playful'], jobs: ['product', 'utility', 'editorial', 'showcase'], polarityPref: ['light'], swatch: '#eaeaea' },
      { id: 'oversized-arrow-action-rows', short: 'Arrow Rows', origin: 'Polestar', code: 'SH-17', energies: ['quiet', 'sharp'], jobs: ['product', 'editorial', 'utility'], polarityPref: ['light'], swatch: '#161616' },
    ],
  },
  {
    id: 'surface_polarity',
    index: '02',
    title: 'Surface Polarity',
    metric: '09 PLANES',
    options: [
      { id: 'parchment-ivory', short: 'Parchment Ivory', code: 'SP-01', swatch: '#fffef2', secondary: '#252525', polarityPref: ['light'] },
      { id: 'ice-white', short: 'Ice White', code: 'SP-02', swatch: '#f3f4f8', secondary: '#0e1015', polarityPref: ['light'] },
      { id: 'gallery-white', short: 'Gallery White', code: 'SP-03', swatch: '#ffffff', secondary: '#111111', polarityPref: ['light'] },
      { id: 'swiss-light-grey', short: 'Swiss Grey', code: 'SP-04', swatch: '#efefef', secondary: '#161616', polarityPref: ['light'] },
      { id: 'warm-bone', short: 'Warm Bone', code: 'SP-05', swatch: '#f5f2eb', secondary: '#111111', polarityPref: ['light'] },
      { id: 'matte-charcoal', short: 'Matte Charcoal', code: 'SP-06', swatch: '#111111', secondary: '#f2f2f2', polarityPref: ['dark'] },
      { id: 'pitch-black', short: 'Pitch Black', code: 'SP-07', swatch: '#000000', secondary: '#ededed', polarityPref: ['dark'] },
      { id: 'midnight-indigo', short: 'Midnight Indigo', code: 'SP-08', swatch: '#101119', secondary: '#f5f6fa', polarityPref: ['dark'] },
      { id: 'artifact-keyed-olive', short: 'Artifact Olive', code: 'SP-09', swatch: '#2f3226', secondary: '#f3e9c8', polarityPref: ['dark'] },
    ],
  },
  {
    id: 'accent_strategy',
    index: '03',
    title: 'Accent Signal',
    metric: '07 INKS',
    options: [
      { id: 'mono-photo-voltage', short: 'Mono Voltage', code: 'AC-01', swatch: '#8a8a8e', energies: ['quiet', 'sharp', 'atmospheric'], polarityPref: ['light', 'dark'] },
      { id: 'vermilion-signal', short: 'Vermilion', code: 'AC-02', swatch: '#ff3b1d', energies: ['sharp', 'playful'], polarityPref: ['light', 'dark'] },
      { id: 'industrial-orange', short: 'Signal Orange', code: 'AC-03', swatch: '#ff4d00', energies: ['sharp', 'playful', 'atmospheric'], polarityPref: ['dark', 'light'] },
      { id: 'crimson-hairline', short: 'Crimson Wire', code: 'AC-04', swatch: '#c92a2a', energies: ['atmospheric', 'sharp', 'quiet'], polarityPref: ['dark', 'light'] },
      { id: 'cobalt-to-cyan-thread', short: 'Cobalt→Cyan', code: 'AC-05', swatch: '#2e46f5', secondary: '#7af7f0', energies: ['sharp', 'atmospheric', 'playful'], polarityPref: ['light'] },
      { id: 'brass-foil', short: 'Brass Foil', code: 'AC-06', swatch: '#eccb55', energies: ['quiet', 'atmospheric'], polarityPref: ['dark'] },
      { id: 'pastel-chip-set', short: 'Pastel Chips', code: 'AC-07', swatch: '#e8e4f5', secondary: '#fff056', energies: ['playful'], polarityPref: ['light'] },
    ],
  },
  {
    id: 'type_system',
    index: '04',
    title: 'Type System',
    metric: '06 VOICES',
    options: [
      { id: 'single-grotesk-colossal', short: 'Colossal Grotesk', code: 'TY-01', energies: ['sharp', 'quiet', 'playful', 'atmospheric'], jobs: ['portfolio', 'product', 'showcase', 'utility', 'editorial'] },
      { id: 'editorial-serif-plus-bracket-mono', short: 'Serif + [Mono]', code: 'TY-02', energies: ['quiet', 'sharp'], jobs: ['editorial', 'product', 'showcase', 'portfolio'] },
      { id: 'stacked-serif-plus-clean-sans', short: 'Stacked Serif', code: 'TY-03', energies: ['atmospheric', 'sharp', 'quiet'], jobs: ['portfolio', 'editorial', 'showcase'] },
      { id: 'lowercase-light-plus-caps-meta', short: 'Lower + Caps', code: 'TY-04', energies: ['quiet', 'sharp'], jobs: ['portfolio', 'product', 'showcase'] },
      { id: 'intentional-three-voice-clash', short: '3-Voice Clash', code: 'TY-05', energies: ['playful'], jobs: ['portfolio', 'showcase', 'product'] },
      { id: 'swiss-serif-peripheral', short: 'Swiss Serif', code: 'TY-06', energies: ['quiet', 'sharp'], jobs: ['editorial', 'portfolio', 'utility'] },
    ],
  },
  {
    id: 'edge_chrome',
    index: '05',
    title: 'Edge Chrome',
    metric: '06 GRAMMARS',
    options: [
      { id: 'zero-box-raw-museum', short: '0px Museum', code: 'EC-01', energies: ['quiet', 'sharp', 'atmospheric'], jobs: ['editorial', 'portfolio', 'showcase', 'product', 'utility'] },
      { id: 'capsules-only-for-actions', short: 'Action Capsules', code: 'EC-02', energies: ['sharp', 'atmospheric', 'playful'], jobs: ['portfolio', 'product', 'showcase', 'utility'] },
      { id: 'four-corner-micro-pins', short: '4-Corner Pins', code: 'EC-03', energies: ['quiet', 'sharp', 'atmospheric'], jobs: ['portfolio', 'showcase', 'editorial'] },
      { id: 'bottom-utility-dock', short: 'Bottom Dock', code: 'EC-04', energies: ['quiet', 'sharp', 'playful'], jobs: ['editorial', 'product', 'showcase', 'utility', 'portfolio'] },
      { id: 'vertical-topleft-stack', short: 'Top-Left Stack', code: 'EC-05', energies: ['sharp', 'playful', 'quiet'], jobs: ['editorial', 'portfolio', 'showcase'] },
      { id: 'alternating-pill-rect-clash', short: 'Pill/Rect Clash', code: 'EC-06', energies: ['playful'], jobs: ['portfolio', 'showcase', 'product'] },
    ],
  },
  {
    id: 'motion_signature',
    index: '06',
    title: 'Motion Physics',
    metric: '06 CURVES',
    options: [
      { id: 'heavy-inertial-scroll', short: 'Inertial Scroll', code: 'MS-01', energies: ['quiet', 'sharp', 'atmospheric'], jobs: ['editorial', 'portfolio', 'product', 'showcase', 'utility'] },
      { id: 'single-scale-tilt-intrusion', short: 'Scale-Tilt Frame', code: 'MS-02', energies: ['sharp', 'atmospheric'], jobs: ['portfolio', 'product', 'showcase'] },
      { id: 'focus-to-color-swell', short: 'Color Swell', code: 'MS-03', energies: ['quiet', 'sharp'], jobs: ['portfolio', 'showcase'] },
      { id: 'parallax-watermark-drift', short: 'Watermark Drift', code: 'MS-04', energies: ['sharp', 'playful'], jobs: ['portfolio', 'showcase', 'product'] },
      { id: 'sculptural-stillness', short: 'Stillness', code: 'MS-05', energies: ['quiet', 'atmospheric'], jobs: ['editorial', 'product', 'utility'] },
      { id: 'dual-mode-perspective-switch', short: 'Dual A|B Switch', code: 'MS-06', energies: ['sharp', 'playful', 'atmospheric'], jobs: ['portfolio', 'product', 'showcase', 'utility'] },
    ],
  },
  {
    id: 'human_margin_detail',
    index: '07',
    title: 'Human Margin',
    metric: '08 MARKS',
    options: [
      { id: 'live-vertical-clock', short: 'Vertical Clock', code: 'HM-01' },
      { id: 'superscript-counts', short: 'Sup. Counts', code: 'HM-02' },
      { id: 'tick-bar-ruler', short: 'Tick Ruler', code: 'HM-03' },
      { id: 'radial-pie-dots', short: 'Pie Timer', code: 'HM-04' },
      { id: 'keyboard-hint-chrome', short: 'Key Hints', code: 'HM-05' },
      { id: 'live-presence-dot', short: 'Live Pulse', code: 'HM-06' },
      { id: 'echoed-footer-stamp', short: 'Footer Stamp', code: 'HM-07' },
      { id: 'comma-inline-nav', short: 'Comma Nav', code: 'HM-08' },
    ],
  },
];

export const ARCHIVE_SPECIMENS: ArchiveSpecimen[] = [
  { index: '01', code: 'K-01', label: 'Lusion', status: 'kept', hook: 'sweeping-ribbon', polarity: 'light', matte: '#f3f4f8', ink: '#0e1015', accent: '#2e46f5', pattern: 'ribbon', ratio: 0.92 },
  { index: '02', code: 'K-02', label: 'makemepulse', status: 'kept', hook: 'seam-straddler', polarity: 'dark', matte: '#2f3226', ink: '#f3e9c8', accent: '#c92a2a', pattern: 'seam', ratio: 0.88 },
  { index: '03', code: 'K-03', label: 'Stripe Press', status: 'kept', hook: 'shadow-over-type', polarity: 'dark', matte: '#2e3326', ink: '#f3e9c8', accent: '#eccb55', pattern: 'shadow', ratio: 0.95 },
  { index: '04', code: 'K-04', label: 'Aristide', status: 'kept', hook: 'slit-scrub-filmstrip', polarity: 'dark', matte: '#111111', ink: '#f2f2f2', accent: '#c92a2a', pattern: 'slit', ratio: 0.86 },
  { index: '05', code: 'K-05', label: 'Studio Freight', status: 'kept', hook: 'sparse-orbit-grid', polarity: 'light', matte: '#f5f2eb', ink: '#111111', accent: '#111111', pattern: 'orbit', ratio: 0.91 },
  { index: '06', code: 'K-06', label: 'Zajno', status: 'kept', hook: 'cropped-watermark-numerals', polarity: 'light', matte: '#efefef', ink: '#161616', accent: '#ff3b1d', pattern: 'watermark', ratio: 0.84 },
  { index: '07', code: 'K-07', label: 'Dogstudio', status: 'kept', hook: 'diagonal-tension-wires', polarity: 'dark', matte: '#101119', ink: '#f5f6fa', accent: '#c92a2a', pattern: 'wires', ratio: 0.89 },
  { index: '08', code: 'K-08', label: 'Pentagram', status: 'kept', hook: 'asymmetric-gallery-filter', polarity: 'light', matte: '#ffffff', ink: '#111111', accent: '#111111', pattern: 'gallery', ratio: 0.94 },
  { index: '09', code: 'K-09', label: 'ToyFight', status: 'kept', hook: 'per-word-chip-cluster', polarity: 'light', matte: '#e8e4f5', ink: '#161616', accent: '#ff4d00', pattern: 'chips', ratio: 0.78 },
  { index: '10', code: 'K-10', label: 'Cargo', status: 'kept', hook: 'void-typography-plane', polarity: 'dark', matte: '#000000', ink: '#ededed', accent: '#ededed', pattern: 'void', ratio: 0.97 },
  { index: '11', code: 'K-11', label: 'teenage eng.', status: 'kept', hook: 'hardware-monument-stillness', polarity: 'dark', matte: '#181818', ink: '#f0f0f0', accent: '#ff4d00', pattern: 'hardware', ratio: 0.93 },
  { index: '12', code: 'K-12', label: 'Rauno', status: 'kept', hook: 'horizontal-poster-deck', polarity: 'light', matte: '#efefef', ink: '#111111', accent: '#2e46f5', pattern: 'deck', ratio: 0.89 },
  { index: '13', code: 'K-13', label: 'OFF+BRAND', status: 'kept', hook: 'crosshair-drafting-grid', polarity: 'dark', matte: '#141512', ink: '#f2f2f2', accent: '#c92a2a', pattern: 'crosshair', ratio: 0.90 },
  { index: '14', code: 'K-14', label: 'The Pudding', status: 'kept', hook: 'solid-color-matte-archive', polarity: 'dark', matte: '#1f1c18', ink: '#fffef2', accent: '#eccb55', pattern: 'matte', ratio: 0.82 },
  { index: '15', code: 'K-15', label: 'Nothing', status: 'kept', hook: 'dot-grid-matrix-canvas', polarity: 'light', matte: '#f4f4f2', ink: '#111111', accent: '#c92a2a', pattern: 'dots', ratio: 0.91 },
  { index: '16', code: 'K-16', label: 'Flim', status: 'kept', hook: 'graph-paper-canvas', polarity: 'light', matte: '#eaeaea', ink: '#181818', accent: '#181818', pattern: 'graph', ratio: 0.87 },
  { index: '17', code: 'K-17', label: 'Polestar', status: 'kept', hook: 'oversized-arrow-action-rows', polarity: 'light', matte: '#f5f2eb', ink: '#111111', accent: '#111111', pattern: 'arrows', ratio: 0.92 },
  { index: '18', code: 'X-01', label: 'Game Gimmick', status: 'skipped', hook: 'pure-toy-no-dom', polarity: 'dark', matte: '#2a1a18', ink: '#c8b8b2', accent: '#c92a2a', pattern: 'slop-gimmick', ratio: 0.56 },
  { index: '19', code: 'X-02', label: 'Effect Chaos', status: 'skipped', hook: 'zero-focal-anchor', polarity: 'dark', matte: '#241b1a', ink: '#c8b8b2', accent: '#c92a2a', pattern: 'slop-chaos', ratio: 0.52 },
  { index: '20', code: 'X-03', label: 'Agency Formula', status: 'skipped', hook: 'template-spectacle', polarity: 'dark', matte: '#261a19', ink: '#c8b8b2', accent: '#c92a2a', pattern: 'slop-formula', ratio: 0.59 },
  { index: '21', code: 'X-04', label: 'Preloader Stall', status: 'skipped', hook: 'hard-gate-100pct', polarity: 'dark', matte: '#221716', ink: '#c8b8b2', accent: '#c92a2a', pattern: 'slop-stall', ratio: 0.48 },
];

export const INITIAL_GENOME: RolledGenome = {
  spatial_hook: 'seam-straddler',
  surface_polarity: 'artifact-keyed-olive',
  accent_strategy: 'crimson-hairline',
  type_system: 'editorial-serif-plus-bracket-mono',
  edge_chrome: 'vertical-topleft-stack',
  motion_signature: 'single-scale-tilt-intrusion',
  human_margin_detail: 'live-vertical-clock',
  job: 'showcase',
  energy: 'sharp',
  seed: 5172,
};

export function findTheme(id: string): ArtifactTheme {
  return ARTIFACT_THEMES.find((t) => t.id === id) ?? ARTIFACT_THEMES[0];
}

export function findOption(axis: AxisKey, id: string): GenomeOption {
  const spec = GENOME_AXES.find((a) => a.id === axis)!;
  return spec.options.find((o) => o.id === id) ?? spec.options[0];
}

export function rollCompatibleGenome(seed: number, job: JobKind, energy: EnergyKind): RolledGenome {
  let state = (seed >>> 0) || 1;
  const rand = (): number => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pick = <T,>(arr: T[]): T => arr[Math.floor(rand() * arr.length)] ?? arr[0];

  const hookAxis = GENOME_AXES[0].options.filter(
    (o) => (!o.jobs || o.jobs.includes(job)) && (!o.energies || o.energies.includes(energy)),
  );
  const hook = pick(hookAxis.length ? hookAxis : GENOME_AXES[0].options);

  const polarityPref = hook.polarityPref ?? ['light', 'dark'];
  const polAxis = GENOME_AXES[1].options.filter((o) =>
    polarityPref.some((p) => o.polarityPref?.includes(p)),
  );
  const pol = pick(polAxis.length ? polAxis : GENOME_AXES[1].options);
  const actualPol: PolarityKind = pol.polarityPref?.[0] ?? 'dark';

  const accAxis = GENOME_AXES[2].options.filter(
    (o) =>
      (!o.energies || o.energies.includes(energy)) &&
      (!o.polarityPref || o.polarityPref.includes(actualPol)),
  );
  const acc = pick(accAxis.length ? accAxis : GENOME_AXES[2].options);

  const typeAxis = GENOME_AXES[3].options.filter(
    (o) => (!o.jobs || o.jobs.includes(job)) && (!o.energies || o.energies.includes(energy)),
  );
  const type = pick(typeAxis.length ? typeAxis : GENOME_AXES[3].options);

  const edgeAxis = GENOME_AXES[4].options.filter(
    (o) => (!o.jobs || o.jobs.includes(job)) && (!o.energies || o.energies.includes(energy)),
  );
  const edge = pick(edgeAxis.length ? edgeAxis : GENOME_AXES[4].options);

  const motionAxis = GENOME_AXES[5].options.filter(
    (o) => (!o.jobs || o.jobs.includes(job)) && (!o.energies || o.energies.includes(energy)),
  );
  const motion = pick(motionAxis.length ? motionAxis : GENOME_AXES[5].options);

  const margin = pick(GENOME_AXES[6].options);

  return {
    spatial_hook: hook.id,
    surface_polarity: pol.id,
    accent_strategy: acc.id,
    type_system: type.id,
    edge_chrome: edge.id,
    motion_signature: motion.id,
    human_margin_detail: margin.id,
    job,
    energy,
    seed,
  };
}
