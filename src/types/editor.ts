export type TextAlignment = 'left' | 'center' | 'right';

export type TextEffectStyle = 'none' | 'shadow' | 'outline' | 'box';

export type ExportFormat = 'png' | 'jpeg';

export interface TextLayer {
  id: string;
  text: string;
  /** Horizontal position as percentage of image width (0 - 100) */
  x: number;
  /** Vertical position as percentage of image height (0 - 100) */
  y: number;
  /** Font size scaled against a 1000px reference width (e.g. 64 = 6.4% of image width) */
  fontSize: number;
  fontFamily: string;
  color: string;
  fontWeight: 'normal' | 'bold';
  fontStyle: 'normal' | 'italic';
  uppercase: boolean;
  align: TextAlignment;
  /** Rotation in degrees (-180 to 180) */
  rotation: number;
  /** Layer opacity (0.1 to 1) */
  opacity: number;
  /** Readability treatment */
  effect: TextEffectStyle;
  /** Background box color when effect === 'box' */
  boxColor: string;
  /** Background box opacity (0.1 to 1) */
  boxOpacity: number;
  /** Letter spacing in em */
  letterSpacing: number;
}

export interface FontOption {
  id: string;
  label: string;
  family: string;
  previewText: string;
}

export interface SamplePhoto {
  id: string;
  title: string;
  src: string;
  defaultLayers: Omit<TextLayer, 'id'>[];
}
