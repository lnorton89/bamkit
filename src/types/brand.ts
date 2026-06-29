export type BrandColor = {
  name: string;
  hex: string;
  rgb: string;
  cmyk: string;
  pantone: string;
  usage: string;
};

export type FontSpec = {
  family: string;
  fallback: string;
  source: string;
  url: string;
  usage: string;
  weights: string[];
};

export type TypeScaleStep = {
  label: string;
  size: string;
  weight: string;
  lh: string;
  tracking: string;
};

export type LogoSpec = {
  name: string;
  variant: string;
  src?: string;
  bg: string;
  usage: string;
};

export type SpacingToken = {
  token: string;
  value: string;
  px: number;
};

export type BrandSettings = {
  name: string;
  tagline: string;
  description: string;
  founded: string;
  colors: {
    primary: BrandColor[];
    secondary: BrandColor[];
    accent: BrandColor[];
  };
  typography: {
    display: FontSpec;
    mono: FontSpec;
    scale: TypeScaleStep[];
  };
  logos: LogoSpec[];
  spacing: SpacingToken[];
  voice: {
    personality: string[];
    tone: {
      formal: string;
      informal: string;
      error: string;
    };
    dos: string[];
    donts: string[];
  };
};

export type ProjectConfig = {
  api_port: number;
  web_port: number;
  default_theme: "dark" | "light";
};

export type SettingsResponse = {
  yaml: string;
  settings: BrandSettings;
};

export type ProjectResponse = {
  yaml: string;
  settings: ProjectConfig;
};
