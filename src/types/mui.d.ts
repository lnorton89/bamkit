import type { PaletteColor, PaletteColorOptions } from "@mui/material/styles";

declare module "@mui/material/styles" {
  interface Palette {
    nav: PaletteColor;
  }

  interface PaletteOptions {
    nav?: PaletteColorOptions;
  }
}
