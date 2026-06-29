import { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  AppBar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  CssBaseline,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Snackbar,
  Stack,
  Switch,
  TextField,
  ThemeProvider,
  Toolbar,
  Tooltip,
  Typography,
  createTheme
} from "@mui/material";
import YAML from "yaml";
import AutoFixHighIcon from "@mui/icons-material/AutoFixHigh";
import BrandingWatermarkIcon from "@mui/icons-material/BrandingWatermark";
import CheckIcon from "@mui/icons-material/Check";
import CodeIcon from "@mui/icons-material/Code";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DarkModeIcon from "@mui/icons-material/DarkMode";

import FormatColorFillIcon from "@mui/icons-material/FormatColorFill";
import FormatQuoteIcon from "@mui/icons-material/FormatQuote";
import GridViewIcon from "@mui/icons-material/GridView";
import LightModeIcon from "@mui/icons-material/LightMode";
import RefreshIcon from "@mui/icons-material/Refresh";
import SettingsIcon from "@mui/icons-material/Settings";
import SpaceBarIcon from "@mui/icons-material/SpaceBar";
import TextFieldsIcon from "@mui/icons-material/TextFields";
import { loadProjectConfig, loadSettings, saveProjectConfig, saveSettings, uploadImage } from "../lib/api";
import { generateCssTokens } from "../lib/brandUtils";
import type { BrandColor, BrandSettings, FontSpec, LogoSpec, ProjectConfig } from "../types/brand";

type SectionId = "overview" | "colors" | "typography" | "logos" | "spacing" | "voice" | "tokens" | "settings";

const drawerWidth = 248;
const themeStorageKey = "bamkit-theme-mode";

const sections: Array<{ id: SectionId; label: string; icon: typeof GridViewIcon }> = [
  { id: "overview", label: "Overview", icon: GridViewIcon },
  { id: "colors", label: "Colors", icon: FormatColorFillIcon },
  { id: "typography", label: "Typography", icon: TextFieldsIcon },
  { id: "logos", label: "Logos", icon: BrandingWatermarkIcon },
  { id: "spacing", label: "Spacing", icon: SpaceBarIcon },
  { id: "voice", label: "Voice", icon: FormatQuoteIcon },
  { id: "tokens", label: "Tokens", icon: CodeIcon },
  { id: "settings", label: "Settings", icon: SettingsIcon }
];

export default function App() {
  const [mode, setMode] = useState<"dark" | "light">(() => {
    return localStorage.getItem(themeStorageKey) === "light" ? "light" : "dark";
  });

  const theme = useMemo(() => createBamkitTheme(mode), [mode]);

  function toggleMode() {
    setMode((current) => {
      const next = current === "dark" ? "light" : "dark";
      localStorage.setItem(themeStorageKey, next);
      return next;
    });
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline enableColorScheme />
      <AppContent mode={mode} toggleMode={toggleMode} setMode={setMode} />
    </ThemeProvider>
  );
}

function AppContent({ mode, toggleMode, setMode }: { mode: "dark" | "light"; toggleMode: () => void; setMode: (mode: "dark" | "light") => void }) {
  const [active, setActive] = useState<SectionId>(() => {
    const hash = location.hash.replace("#", "") as SectionId;
    return sections.some((s) => s.id === hash) ? hash : "overview";
  });
  const [brand, setBrand] = useState<BrandSettings | null>(null);
  const [projectConfig, setProjectConfig] = useState<ProjectConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState<"idle" | "dirty" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const skipNextAutosave = useRef(true);
  const autosaveTimer = useRef<number | undefined>(undefined);
  const projectAutosaveTimer = useRef<number | undefined>(undefined);

  const cssTokens = useMemo(() => (brand ? generateCssTokens(brand) : ""), [brand]);

  useEffect(() => {
    void refresh();
  }, []);

  useEffect(() => {
    if (projectConfig && !localStorage.getItem(themeStorageKey)) {
      setMode(projectConfig.default_theme);
    }
  }, [projectConfig]);

  useEffect(() => {
    function onHashChange() {
      const hash = location.hash.replace("#", "") as SectionId;
      if (sections.some((s) => s.id === hash)) {
        setActive(hash);
      }
    }
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  function navigate(section: SectionId) {
    location.hash = section;
    setActive(section);
  }

  useEffect(() => {
    if (!brand) return;

    if (skipNextAutosave.current) {
      skipNextAutosave.current = false;
      setSaveState("saved");
      return;
    }

    window.clearTimeout(autosaveTimer.current);
    setSaveState("dirty");
    autosaveTimer.current = window.setTimeout(() => {
      void autosave(brand);
    }, 800);

    return () => window.clearTimeout(autosaveTimer.current);
  }, [brand]);

  useEffect(() => {
    if (!projectConfig) return;

    window.clearTimeout(projectAutosaveTimer.current);
    projectAutosaveTimer.current = window.setTimeout(() => {
      void autosaveProject(projectConfig);
    }, 800);

    return () => window.clearTimeout(projectAutosaveTimer.current);
  }, [projectConfig]);

  async function refresh() {
    setLoading(true);
    setError(null);
    try {
      const [brandRes, projectRes] = await Promise.all([loadSettings(), loadProjectConfig()]);
      skipNextAutosave.current = true;
      setBrand(brandRes.settings);
      setProjectConfig(projectRes.settings);
      setSaveState("saved");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load settings");
    } finally {
      setLoading(false);
    }
  }

  async function autosaveProject(config: ProjectConfig) {
    try {
      await saveProjectConfig(YAML.stringify(config));
    } catch {
      // Silently fail for project config autosave
    }
  }

  async function autosave(nextBrand: BrandSettings) {
    setSaveState("saving");
    setError(null);
    try {
      const response = await saveSettings(YAML.stringify(nextBrand));
      skipNextAutosave.current = true;
      setBrand(response.settings);
      setSaveState("saved");
      setMessage("Autosaved config/brand.yml");
    } catch (err) {
      setSaveState("error");
      setError(err instanceof Error ? err.message : "Unable to save settings");
    }
  }

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: {
            width: drawerWidth,
            boxSizing: "border-box",
            bgcolor: "nav.main",
            color: "nav.contrastText",
            border: 0,
            borderRight: "1px solid",
            borderColor: "divider"
          }
        }}
      >
        <Stack sx={{ height: "100%" }}>
          <Box sx={{ p: 2.5 }}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: 2,
                  bgcolor: "primary.main",
                  display: "grid",
                  placeItems: "center"
                }}
              >
                <AutoFixHighIcon fontSize="small" />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="subtitle1" fontWeight={800} noWrap>
                  Bamkit
                </Typography>
                <Typography variant="caption" color="#9eadb2">
                  YAML brand kit
                </Typography>
              </Box>
            </Stack>
          </Box>
          <Divider sx={{ borderColor: "rgba(255,255,255,0.08)" }} />
          <List sx={{ px: 1.5, py: 1.5, flex: 1 }}>
            {sections.map((section) => {
              const Icon = section.icon;
              const selected = active === section.id;
              return (
                <ListItemButton
                  key={section.id}
                  selected={selected}
                  onClick={() => navigate(section.id)}
                  sx={{
                    mb: 0.5,
                    borderRadius: 2,
                    color: selected ? "#ffffff" : "#b4c0c4",
                    "&.Mui-selected": {
                      bgcolor: "rgba(47,111,115,0.55)"
                    },
                    "&.Mui-selected:hover": {
                      bgcolor: "rgba(47,111,115,0.7)"
                    },
                    "&:hover": {
                      bgcolor: "rgba(255,255,255,0.06)"
                    }
                  }}
                >
                  <ListItemIcon sx={{ color: "inherit", minWidth: 38 }}>
                    <Icon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={section.label} primaryTypographyProps={{ fontWeight: selected ? 800 : 600 }} />
                </ListItemButton>
              );
            })}
          </List>
          <Box sx={{ p: 2, color: "#9eadb2" }}>
            <Typography variant="caption">Settings file: config/brand.yml</Typography>
          </Box>
        </Stack>
      </Drawer>

      <Box component="main" sx={{ flex: 1, minWidth: 0 }}>
        <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: "1px solid", borderColor: "divider" }}>
          <Toolbar sx={{ gap: 1.5 }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="h1" noWrap>
                {brand?.name ?? "Bamkit"}
              </Typography>
              <Typography variant="body2" color="text.secondary" noWrap>
                {brand?.tagline ?? "Loading brand settings"}
              </Typography>
            </Box>
            <Stack direction="row" spacing={0.75} alignItems="center">
              <LightModeIcon fontSize="small" color={mode === "light" ? "secondary" : "disabled"} />
              <Switch checked={mode === "dark"} onChange={toggleMode} inputProps={{ "aria-label": "Toggle dark mode" }} />
              <DarkModeIcon fontSize="small" color={mode === "dark" ? "secondary" : "disabled"} />
            </Stack>
            <Tooltip title="Reload YAML">
              <IconButton onClick={() => void refresh()} aria-label="Reload YAML">
                <RefreshIcon />
              </IconButton>
            </Tooltip>
            <Chip label={autosaveLabel(saveState)} color={saveState === "error" ? "error" : saveState === "saved" ? "success" : "default"} variant="outlined" />
          </Toolbar>
        </AppBar>

        <Box sx={{ p: 3, width: "100%", maxWidth: 1180, mx: "auto" }}>
          {loading && (
            <Stack alignItems="center" justifyContent="center" sx={{ minHeight: 360 }}>
              <CircularProgress />
            </Stack>
          )}
          {!loading && error && <Alert severity="error">{error}</Alert>}
          {!loading && brand && renderSection(active, brand, cssTokens, setBrand, projectConfig ?? { api_port: 5184, web_port: 5173, default_theme: "dark" }, setProjectConfig)}
        </Box>
      </Box>

      <Snackbar open={Boolean(message)} autoHideDuration={2500} onClose={() => setMessage(null)} message={message} />
    </Box>
  );
}

function autosaveLabel(saveState: "idle" | "dirty" | "saving" | "saved" | "error") {
  switch (saveState) {
    case "dirty":
      return "Unsaved changes";
    case "saving":
      return "Autosaving...";
    case "saved":
      return "Saved";
    case "error":
      return "Save failed";
    default:
      return "Autosave on";
  }
}

function createBamkitTheme(mode: "dark" | "light") {
  const isDark = mode === "dark";

  return createTheme({
    palette: {
      mode,
      primary: {
        main: "#ffd000",
        contrastText: "#050505"
      },
      secondary: {
        main: isDark ? "#ffb800" : "#d39a13",
        contrastText: "#050505"
      },
      background: {
        default: isDark ? "#050505" : "#f5f5f0",
        paper: isDark ? "#11120d" : "#ffffff"
      },
      text: {
        primary: isDark ? "#f7f5ed" : "#1a1a1a",
        secondary: isDark ? "rgba(247,245,237,0.66)" : "rgba(0,0,0,0.62)"
      },
      divider: isDark ? "rgba(255,208,0,0.16)" : "rgba(0,0,0,0.12)",
      nav: {
        main: isDark ? "#080907" : "#ffffff",
        contrastText: isDark ? "#f7f5ed" : "#1a1a1a"
      }
    },
    shape: {
      borderRadius: 8
    },
    typography: {
      fontFamily: "Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      h1: { fontSize: "2rem", fontWeight: 700, letterSpacing: 0 },
      h2: { fontSize: "1.5rem", fontWeight: 700, letterSpacing: 0 },
      h3: { fontSize: "1.15rem", fontWeight: 700, letterSpacing: 0 },
      button: { textTransform: "none", fontWeight: 700, letterSpacing: 0 }
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: { borderRadius: 8 }
        }
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            boxShadow: "none",
            backgroundImage: "none"
          }
        }
      },
      MuiTextField: {
        defaultProps: {
          variant: "outlined"
        }
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundImage: "none"
          }
        }
      }
    }
  });
}

function renderSection(
  active: SectionId,
  brand: BrandSettings,
  cssTokens: string,
  setBrand: React.Dispatch<React.SetStateAction<BrandSettings | null>>,
  projectConfig: ProjectConfig,
  setProjectConfig: React.Dispatch<React.SetStateAction<ProjectConfig | null>>
) {
  const update = (next: BrandSettings) => setBrand(next);

  switch (active) {
    case "overview":
      return <Overview brand={brand} onChange={update} />;
    case "colors":
      return <Colors brand={brand} onChange={update} />;
    case "typography":
      return <TypographySection brand={brand} onChange={update} />;
    case "logos":
      return <Logos brand={brand} onChange={update} />;
    case "spacing":
      return <Spacing brand={brand} onChange={update} />;
    case "voice":
      return <Voice brand={brand} onChange={update} />;
    case "tokens":
      return <Tokens css={cssTokens} />;
    case "settings":
      return <SettingsEditor projectConfig={projectConfig} onUpdate={setProjectConfig} />;
  }
}

function SectionTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <Box sx={{ mb: 3 }}>
      <Typography variant="h2">{title}</Typography>
      <Typography color="text.secondary" sx={{ mt: 0.5 }}>
        {subtitle}
      </Typography>
      <Box sx={{ width: 40, height: 3, bgcolor: "primary.main", borderRadius: 1, mt: 1.5 }} />
    </Box>
  );
}

function InlineField({
  value,
  onChange,
  variant = "body",
  multiline = false,
  mono = false,
  placeholder = ""
}: {
  value: string;
  onChange: (value: string) => void;
  variant?: "hero" | "subtitle" | "body" | "small";
  multiline?: boolean;
  mono?: boolean;
  placeholder?: string;
}) {
  return (
    <TextField
      value={value}
      onChange={(event) => onChange(event.target.value)}
      multiline={multiline}
      minRows={multiline ? 2 : undefined}
      placeholder={placeholder}
      variant="standard"
      slotProps={{ input: { disableUnderline: true } }}
      fullWidth
      sx={{
        "& .MuiInputBase-root": {
          fontFamily: mono ? "JetBrains Mono, ui-monospace, monospace" : undefined,
          fontSize: variant === "hero" ? { xs: 34, md: 42 } : variant === "subtitle" ? 20 : variant === "small" ? 13 : 16,
          fontWeight: variant === "hero" ? 800 : variant === "subtitle" ? 700 : variant === "body" ? 400 : 400,
          lineHeight: variant === "hero" ? 1.1 : 1.5,
          color: "inherit",
          "&:before, &:after": { display: "none" },
          "&:hover": {
            bgcolor: "action.hover",
            borderRadius: 0.5
          },
          "&.Mui-focused": {
            bgcolor: "action.hover",
            borderRadius: 0.5
          }
        },
        "& .MuiInputBase-input": {
          p: 0,
          cursor: "text"
        }
      }}
    />
  );
}

function Overview({ brand, onChange }: { brand: BrandSettings; onChange: (brand: BrandSettings) => void }) {
  return (
    <Stack spacing={3}>
      <SectionTitle title="Brand Overview" subtitle="The foundation that every asset should reflect." />
      <Box sx={{ bgcolor: "#172126", color: "#ffffff", p: { xs: 3, md: 5 }, borderRadius: 2, position: "relative", overflow: "hidden" }}>
        <Box sx={{ position: "absolute", top: -60, right: -60, width: 240, height: 240, borderRadius: "50%", background: "radial-gradient(circle, rgba(79,70,229,0.4) 0%, transparent 70%)", pointerEvents: "none" }} />
        <Typography variant="overline" color="#6366f1" fontWeight={800} sx={{ letterSpacing: "0.12em" }}>
          Brand Identity
        </Typography>
        <InlineField value={brand.name} onChange={(name) => onChange({ ...brand, name })} variant="hero" />
        <InlineField value={brand.tagline} onChange={(tagline) => onChange({ ...brand, tagline })} variant="subtitle" />
        <InlineField value={brand.description} onChange={(description) => onChange({ ...brand, description })} multiline />
      </Box>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" }, gap: 2, alignItems: "stretch" }}>
        <Card variant="outlined" sx={{ p: 2 }}>
          <Typography variant="caption" color="text.secondary" fontWeight={700} textTransform="uppercase" letterSpacing="0.08em">
            Founded
          </Typography>
          <InlineField value={brand.founded} onChange={(founded) => onChange({ ...brand, founded })} variant="subtitle" />
        </Card>
        <Card variant="outlined" sx={{ p: 2 }}>
          <Typography variant="caption" color="text.secondary" fontWeight={700} textTransform="uppercase" letterSpacing="0.08em">
            Primary Font
          </Typography>
          <Typography variant="h3" sx={{ mt: 0.5 }}>
            {brand.typography.display.family}
          </Typography>
        </Card>
        <Card variant="outlined" sx={{ p: 2 }}>
          <Typography variant="caption" color="text.secondary" fontWeight={700} textTransform="uppercase" letterSpacing="0.08em">
            Primary Color
          </Typography>
          <Typography variant="h3" sx={{ mt: 0.5 }}>
            {brand.colors.primary[0]?.hex ?? "n/a"}
          </Typography>
        </Card>
      </Box>
    </Stack>
  );
}

function Colors({ brand, onChange }: { brand: BrandSettings; onChange: (brand: BrandSettings) => void }) {
  const groups: Array<{ label: string; colors: BrandColor[]; key: "primary" | "secondary" | "accent" }> = [
    { label: "Primary", colors: brand.colors.primary, key: "primary" },
    { label: "Secondary", colors: brand.colors.secondary, key: "secondary" },
    { label: "Accent", colors: brand.colors.accent, key: "accent" }
  ];

  return (
    <Stack spacing={3}>
      <SectionTitle title="Color System" subtitle="Click any swatch to expand and edit HEX, RGB, CMYK, and Pantone values." />
      {groups.map((group) => (
        <Box key={group.key}>
          <Typography variant="caption" fontWeight={800} textTransform="uppercase" letterSpacing="0.1em" color="text.secondary" sx={{ mb: 1.5, display: "block" }}>
            {group.label}
          </Typography>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(3, 1fr)" }, gap: 2 }}>
            {group.colors.map((color, index) => (
              <ColorSwatch
                key={color.name}
                color={color}
                onChange={(c) => {
                  const next = [...group.colors];
                  next[index] = c;
                  onChange({ ...brand, colors: { ...brand.colors, [group.key]: next } });
                }}
              />
            ))}
          </Box>
        </Box>
      ))}
    </Stack>
  );
}

function ColorSwatch({ color, onChange }: { color: BrandColor; onChange: (color: BrandColor) => void }) {
  const fg = useMemo(() => {
    const r = parseInt(color.hex.slice(1, 3), 16);
    const g = parseInt(color.hex.slice(3, 5), 16);
    const b = parseInt(color.hex.slice(5, 7), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.55 ? "#0f172a" : "#ffffff";
  }, [color.hex]);

  const meta: Array<{ label: string; value: string }> = [
    { label: "RGB", value: color.rgb },
    { label: "CMYK", value: color.cmyk },
    { label: "Pantone", value: color.pantone }
  ].filter((m) => Boolean(m.value));

  return (
    <Card variant="outlined" sx={{ overflow: "hidden" }}>
      <Box sx={{ bgcolor: color.hex, color: fg, minHeight: 88, p: 1.5, display: "flex", alignItems: "flex-end" }}>
        <InlineField
          value={color.hex}
          onChange={(hex) => onChange({ ...color, hex })}
          variant="body"
          mono
        />
      </Box>
      <CardContent>
        <InlineField
          value={color.name}
          onChange={(name) => onChange({ ...color, name })}
          variant="body"
        />
        <InlineField
          value={color.usage}
          onChange={(usage) => onChange({ ...color, usage })}
          variant="small"
        />
        <Stack spacing={0.75} sx={{ mt: 2, pt: 1.5, borderTop: "1px solid", borderColor: "divider" }}>
          {meta.map((m) => (
            <Stack key={m.label} direction="row" alignItems="center" spacing={1}>
              <Typography variant="caption" color="text.secondary" sx={{ width: 58, fontWeight: 700 }}>
                {m.label}
              </Typography>
              <InlineField
                value={m.value}
                onChange={(val) => {
                  if (m.label === "RGB") onChange({ ...color, rgb: val });
                  if (m.label === "CMYK") onChange({ ...color, cmyk: val });
                  if (m.label === "Pantone") onChange({ ...color, pantone: val });
                }}
                variant="small"
                mono
              />
            </Stack>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}

function TypographySection({ brand, onChange }: { brand: BrandSettings; onChange: (brand: BrandSettings) => void }) {
  const { display, mono, scale } = brand.typography;

  return (
    <Stack spacing={3}>
      <SectionTitle title="Typography" subtitle="Two faces. One display, one mono. Used consistently everywhere." />
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2 }}>
        <FontCardSpec title="Display Face" font={display} onChange={(font) => onChange({ ...brand, typography: { ...brand.typography, display: font } })} />
        <FontCardSpec title="Monospace" font={mono} onChange={(font) => onChange({ ...brand, typography: { ...brand.typography, mono: font } })} />
      </Box>
      <Box>
        <Typography fontWeight={800} sx={{ mb: 1.5 }}>
          Type Scale
        </Typography>
        <Card variant="outlined" sx={{ overflow: "hidden" }}>
          <Box sx={{ display: "grid", gridTemplateColumns: "80px 1fr 90px 80px 100px", gap: 1, p: 1.5, borderBottom: "1px solid", borderColor: "divider", bgcolor: "action.hover" }}>
            {["Label", "Preview", "Size", "Weight", "Line Height"].map((h) => (
              <Typography key={h} variant="caption" fontWeight={800} color="text.secondary">
                {h}
              </Typography>
            ))}
          </Box>
          {scale.map((step, index) => (
            <Box
              key={step.label}
              sx={{
                display: "grid",
                gridTemplateColumns: "80px 1fr 90px 80px 100px",
                gap: 1,
                p: 1.5,
                borderBottom: index < scale.length - 1 ? "1px solid" : undefined,
                borderColor: "divider",
                alignItems: "center"
              }}
            >
              <InlineField
                value={step.label}
                onChange={(label) => {
                  const next = [...scale];
                  next[index] = { ...step, label };
                  onChange({ ...brand, typography: { ...brand.typography, scale: next } });
                }}
                variant="small"
              />
              <Typography
                sx={{
                  fontSize: parseInt(step.size) > 30 ? 28 : parseInt(step.size) > 20 ? 22 : parseInt(step.size) > 14 ? 16 : 13,
                  fontWeight: parseInt(step.weight) || 400,
                  lineHeight: step.lh,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap"
                }}
              >
                The quick brown fox
              </Typography>
              <InlineField
                value={step.size}
                onChange={(size) => {
                  const next = [...scale];
                  next[index] = { ...step, size };
                  onChange({ ...brand, typography: { ...brand.typography, scale: next } });
                }}
                variant="small"
                mono
              />
              <InlineField
                value={step.weight}
                onChange={(weight) => {
                  const next = [...scale];
                  next[index] = { ...step, weight };
                  onChange({ ...brand, typography: { ...brand.typography, scale: next } });
                }}
                variant="small"
                mono
              />
              <InlineField
                value={`${step.lh} / ${step.tracking}`}
                onChange={(val) => {
                  const parts = val.split("/");
                  const next = [...scale];
                  next[index] = { ...step, lh: parts[0]?.trim() || step.lh, tracking: parts[1]?.trim() || step.tracking };
                  onChange({ ...brand, typography: { ...brand.typography, scale: next } });
                }}
                variant="small"
                mono
              />
            </Box>
          ))}
        </Card>
      </Box>
    </Stack>
  );
}

function FontCardSpec({ title, font, onChange }: { title: string; font: FontSpec; onChange: (font: FontSpec) => void }) {
  return (
    <Card variant="outlined" sx={{ p: 2 }}>
      <Typography variant="caption" fontWeight={800} color="text.secondary" textTransform="uppercase" letterSpacing="0.1em" sx={{ mb: 1, display: "block" }}>
        {title}
      </Typography>
      <InlineField value={font.family} onChange={(family) => onChange({ ...font, family })} variant="hero" />
      <Stack direction="row" flexWrap="wrap" gap={0.75} sx={{ my: 1.5 }}>
        {font.weights.map((w, i) => (
          <Chip
            key={w}
            label={
              <InlineField
                value={w}
                onChange={(val) => {
                  const next = [...font.weights];
                  next[i] = val;
                  onChange({ ...font, weights: next });
                }}
                variant="small"
              />
            }
            size="small"
            variant="outlined"
          />
        ))}
      </Stack>
      <InlineField value={font.usage} onChange={(usage) => onChange({ ...font, usage })} variant="small" />
      <InlineField value={font.source} onChange={(source) => onChange({ ...font, source })} variant="small" />
      <InlineField value={font.fallback} onChange={(fallback) => onChange({ ...font, fallback })} variant="small" />
      <InlineField value={font.url} onChange={(url) => onChange({ ...font, url })} variant="small" />
    </Card>
  );
}

function Logos({ brand, onChange }: { brand: BrandSettings; onChange: (brand: BrandSettings) => void }) {
  return (
    <Stack spacing={3}>
      <SectionTitle title="Logo System" subtitle="Approved mark variants, backgrounds, and placement rules." />
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2 }}>
        {brand.logos.map((logo, index) => (
          <LogoCard
            key={index}
            logo={logo}
            onChange={(l) => {
              const next = [...brand.logos];
              next[index] = l;
              onChange({ ...brand, logos: next });
            }}
          />
        ))}
      </Box>
    </Stack>
  );
}

function LogoCard({ logo, onChange }: { logo: LogoSpec; onChange: (logo: LogoSpec) => void }) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleUpload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const result = await uploadImage(file);
      onChange({ ...logo, src: result.path });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <Card variant="outlined" sx={{ overflow: "hidden" }}>
      <Box
        sx={{
          height: 100,
          bgcolor: logo.bg,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: 2
        }}
      >
        {logo.src ? (
          <Box
            component="img"
            src={logo.src}
            alt={logo.name}
            sx={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
          />
        ) : (
          <Typography variant="body2" color="text.secondary">
            No image
          </Typography>
        )}
      </Box>
      <CardContent>
        <InlineField value={logo.name} onChange={(name) => onChange({ ...logo, name })} variant="body" />
        <InlineField value={logo.usage} onChange={(usage) => onChange({ ...logo, usage })} variant="small" />
        <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
          <InlineField value={logo.variant} onChange={(variant) => onChange({ ...logo, variant })} variant="small" />
          <InlineField value={logo.bg} onChange={(bg) => onChange({ ...logo, bg })} variant="small" />
        </Stack>
        <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
          <Button component="label" variant="outlined" size="small" disabled={uploading}>
            {uploading ? "Uploading..." : "Upload"}
            <input type="file" accept="image/*" hidden onChange={(event) => void handleUpload(event.target.files?.[0])} />
          </Button>
          {uploadError && <Alert severity="error" sx={{ py: 0, px: 1 }}>{uploadError}</Alert>}
        </Stack>
      </CardContent>
    </Card>
  );
}

function Spacing({ brand, onChange }: { brand: BrandSettings; onChange: (brand: BrandSettings) => void }) {
  return (
    <Stack spacing={3}>
      <SectionTitle title="Spacing Scale" subtitle="A base-4 scale. All layout uses these increments." />
      <Card variant="outlined" sx={{ overflow: "hidden" }}>
        {brand.spacing.map((s, i) => (
          <Box
            key={s.token}
            sx={{
              p: 1.5,
              display: "grid",
              gridTemplateColumns: "140px 60px 1fr",
              gap: 2,
              alignItems: "center",
              borderBottom: i < brand.spacing.length - 1 ? "1px solid" : undefined,
              borderColor: "divider"
            }}
          >
            <InlineField value={s.token} onChange={(token) => {
              const next = [...brand.spacing];
              next[i] = { ...s, token };
              onChange({ ...brand, spacing: next });
            }} variant="small" mono />
            <InlineField value={s.value} onChange={(value) => {
              const next = [...brand.spacing];
              next[i] = { ...s, value };
              onChange({ ...brand, spacing: next });
            }} variant="small" mono />
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Box sx={{ height: 8, width: `${Math.min(s.px * 2, 200)}px`, bgcolor: "primary.main", borderRadius: 1, opacity: 0.6 }} />
              <TextField
                type="number"
                value={s.px}
                onChange={(event) => {
                  const next = [...brand.spacing];
                  next[i] = { ...s, px: Number(event.target.value) };
                  onChange({ ...brand, spacing: next });
                }}
                variant="standard"
                slotProps={{ input: { disableUnderline: true } }}
                sx={{ width: 60, "& .MuiInputBase-input": { fontSize: 12, fontFamily: "JetBrains Mono, ui-monospace, monospace", textAlign: "right", p: 0 } }}
              />
              <Typography variant="caption" color="text.secondary">px</Typography>
            </Box>
          </Box>
        ))}
      </Card>
    </Stack>
  );
}

function Voice({ brand, onChange }: { brand: BrandSettings; onChange: (brand: BrandSettings) => void }) {
  return (
    <Stack spacing={3}>
      <SectionTitle title="Voice & Tone" subtitle="How the brand sounds across every channel and context." />
      <Stack direction="row" flexWrap="wrap" gap={1}>
        {brand.voice.personality.map((trait, i) => (
          <Chip
            key={trait}
            label={
              <InlineField
                value={trait}
                onChange={(val) => {
                  const next = [...brand.voice.personality];
                  next[i] = val;
                  onChange({ ...brand, voice: { ...brand.voice, personality: next } });
                }}
                variant="small"
              />
            }
            variant="outlined"
            color="secondary"
          />
        ))}
      </Stack>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" }, gap: 2 }}>
        {[
          { label: "Formal (press, legal)", value: brand.voice.tone.formal, key: "formal" as const },
          { label: "Informal (marketing)", value: brand.voice.tone.informal, key: "informal" as const },
          { label: "Error message", value: brand.voice.tone.error, key: "error" as const }
        ].map((item) => (
          <Card key={item.key} variant="outlined" sx={{ p: 2 }}>
            <Typography variant="caption" fontWeight={800} color="text.secondary" textTransform="uppercase" letterSpacing="0.08em" sx={{ mb: 1, display: "block" }}>
              {item.label}
            </Typography>
            <InlineField
              value={item.value}
              onChange={(val) => onChange({ ...brand, voice: { ...brand.voice, tone: { ...brand.voice.tone, [item.key]: val } } })}
              multiline
            />
          </Card>
        ))}
      </Box>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2 }}>
        <Card variant="outlined" sx={{ borderColor: "#b7d9bf", bgcolor: (theme) => theme.palette.mode === "dark" ? "rgba(47,111,69,0.15)" : "#f0fdf4", p: 2 }}>
          <Typography variant="h3" color="#2f6f45" sx={{ mb: 1 }}>Do</Typography>
          <Stack spacing={0.5}>
            {brand.voice.dos.map((d, i) => (
              <InlineField
                key={d}
                value={d}
                onChange={(val) => {
                  const next = [...brand.voice.dos];
                  next[i] = val;
                  onChange({ ...brand, voice: { ...brand.voice, dos: next } });
                }}
                variant="small"
              />
            ))}
          </Stack>
        </Card>
        <Card variant="outlined" sx={{ borderColor: "#fecdd3", bgcolor: (theme) => theme.palette.mode === "dark" ? "rgba(190,18,60,0.15)" : "#fff1f2", p: 2 }}>
          <Typography variant="h3" color="#be123c" sx={{ mb: 1 }}>Don't</Typography>
          <Stack spacing={0.5}>
            {brand.voice.donts.map((d, i) => (
              <InlineField
                key={d}
                value={d}
                onChange={(val) => {
                  const next = [...brand.voice.donts];
                  next[i] = val;
                  onChange({ ...brand, voice: { ...brand.voice, donts: next } });
                }}
                variant="small"
              />
            ))}
          </Stack>
        </Card>
      </Box>
    </Stack>
  );
}

function Tokens({ css }: { css: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(css);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  }

  return (
    <Stack spacing={3}>
      <SectionTitle title="Design Tokens" subtitle="CSS custom properties generated from the YAML settings." />
      <Card variant="outlined" sx={{ bgcolor: "#172126", color: "#f6f8f7" }}>
        <CardContent>
          <Stack direction="row" alignItems="center" sx={{ mb: 2 }}>
            <Typography fontFamily="JetBrains Mono, ui-monospace, monospace" sx={{ flex: 1 }}>
              tokens.css
            </Typography>
            <Button variant="outlined" color="inherit" startIcon={copied ? <CheckIcon /> : <ContentCopyIcon />} onClick={() => void copy()}>
              {copied ? "Copied" : "Copy"}
            </Button>
          </Stack>
          <Box
            component="pre"
            sx={{
              m: 0,
              overflowX: "auto",
              fontFamily: "JetBrains Mono, ui-monospace, monospace",
              fontSize: 13,
              lineHeight: 1.7,
              whiteSpace: "pre"
            }}
          >
            {css}
          </Box>
        </CardContent>
      </Card>
    </Stack>
  );
}

function SettingsEditor({ projectConfig, onUpdate }: { projectConfig: ProjectConfig; onUpdate: (config: ProjectConfig) => void }) {
  return (
    <Stack spacing={3}>
      <SectionTitle title="Settings" subtitle="Project configuration stored in config/project.yml." />
      <Card variant="outlined">
        <CardContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField label="API Port" type="number" value={projectConfig.api_port} onChange={(event) => onUpdate({ ...projectConfig, api_port: Number(event.target.value) })} />
            <TextField label="Web Port" type="number" value={projectConfig.web_port} onChange={(event) => onUpdate({ ...projectConfig, web_port: Number(event.target.value) })} />
            <TextField label="Default Theme" value={projectConfig.default_theme} onChange={(event) => onUpdate({ ...projectConfig, default_theme: event.target.value as "dark" | "light" })} />
          </Box>
        </CardContent>
      </Card>
    </Stack>
  );
}
