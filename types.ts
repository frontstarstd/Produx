
export enum PhotoStyle {
  WHITE_BG = 'White background (clean shot)',
  FLAT_LAY = 'Flat lay (top view)',
  PACKAGING = 'Packaging focus',
  SIMPLE = 'Simple composition',
  FLOATING = 'Floating / levitation product',
  LIFESTYLE = 'Lifestyle photography',
  IN_USE = 'In-use shot (product in use)',
  STORYTELLING = 'Storytelling scene',
  HUMAN = 'Human interaction (hands/model)',
  OUTDOOR = 'Outdoor lifestyle',
  MINIMALIST = 'Minimalist aesthetic',
  LUXURY = 'Luxury / premium look',
  MOODY = 'Dark & moody',
  COLORFUL = 'Colorful / pop color',
  ARTISTIC = 'Artistic / conceptual',
  MACRO = 'Macro / close-up detail',
  TEXTURE = 'Texture detail shot',
  MOTION = 'Motion / splash effect',
  COMPARISON = 'Before–after comparison',
  CREATIVE = 'Creative advertising shot'
}

export enum AspectRatio {
  SQUARE = '1:1',
  PORTRAIT = '3:4',
  LANDSCAPE = '16:9'
}

export interface GenerationSettings {
  style: PhotoStyle;
  aspectRatio: AspectRatio;
}

export interface GeneratedImage {
  id: string;
  url: string;
  timestamp: number;
  tokenUsage?: number;
}

export interface AppState {
  inputImage: string | null; // Base64
  settings: GenerationSettings;
  results: GeneratedImage[];
  isGenerating: boolean;
  error: string | null;
  retryCountdown: number | null;
  totalTokenUsage: number;
  isLimitReached?: boolean;
}
