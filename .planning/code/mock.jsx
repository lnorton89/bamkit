import { useState, useCallback } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// BRAND CONFIG — swap these out with your actual values
// ─────────────────────────────────────────────────────────────────────────────
const BRAND = {
  name: "Acme Co.",
  tagline: "Built for the builders.",
  description:
    "A modern infrastructure company making powerful tools accessible to every team, regardless of size.",
  founded: "2024",

  colors: {
    primary: [
      { name: "Indigo 600", hex: "#4f46e5", rgb: "79, 70, 229", cmyk: "65, 69, 0, 10", pantone: "2736 C", usage: "Primary CTAs, links, key UI elements" },
      { name: "Indigo 700", hex: "#4338ca", rgb: "67, 56, 202", cmyk: "67, 72, 0, 21", pantone: "2090 C", usage: "Hover states, pressed buttons" },
      { name: "Indigo 50",  hex: "#eef2ff", rgb: "238, 242, 255", cmyk: "7, 5, 0, 0",  pantone: "2706 C", usage: "Tinted backgrounds, highlights" },
    ],
    secondary: [
      { name: "Slate 900",  hex: "#0f172a", rgb: "15, 23, 42",   cmyk: "64, 45, 0, 84", pantone: "5395 C", usage: "Primary text, headings" },
      { name: "Slate 600",  hex: "#475569", rgb: "71, 85, 105",  cmyk: "32, 19, 0, 59", pantone: "7544 C", usage: "Secondary text, labels" },
      { name: "Slate 200",  hex: "#e2e8f0", rgb: "226, 232, 240", cmyk: "6, 3, 0, 6",  pantone: "649 C",  usage: "Borders, dividers" },
    ],
    accent: [
      { name: "Amber 400",  hex: "#fbbf24", rgb: "251, 191, 36",  cmyk: "0, 24, 86, 2",  pantone: "1225 C", usage: "Badges, alerts, highlights" },
      { name: "Emerald 500",hex: "#10b981", rgb: "16, 185, 129",  cmyk: "91, 0, 30, 27", pantone: "3385 C", usage: "Success states, positive data" },
      { name: "Rose 500",   hex: "#f43f5e", rgb: "244, 63, 94",   cmyk: "0, 74, 62, 4",  pantone: "1925 C", usage: "Errors, destructive actions" },
    ],
    neutral: [
      { name: "White",      hex: "#ffffff", rgb: "255, 255, 255", cmyk: "0, 0, 0, 0",    pantone: "White",  usage: "Page backgrounds, cards" },
      { name: "Gray 50",    hex: "#f8fafc", rgb: "248, 250, 252", cmyk: "2, 2, 0, 1",    pantone: "9420 C", usage: "App shell background" },
      { name: "Gray 100",   hex: "#f1f5f9", rgb: "241, 245, 249", cmyk: "3, 2, 0, 2",    pantone: "649 C",  usage: "Sidebar, table rows" },
    ],
  },

  typography: {
    display: {
      family: "Inter",
      fallback: "system-ui, -apple-system, sans-serif",
      source: "Google Fonts",
      url: "https://fonts.google.com/specimen/Inter",
      usage: "All headings, display text, UI labels",
      weights: ["400 Regular", "500 Medium", "600 SemiBold", "700 Bold", "800 ExtraBold"],
    },
    mono: {
      family: "JetBrains Mono",
      fallback: "ui-monospace, 'Courier New', monospace",
      source: "Google Fonts",
      url: "https://fonts.google.com/specimen/JetBrains+Mono",
      usage: "Code blocks, technical data, tokens",
      weights: ["400 Regular", "500 Medium"],
    },
    scale: [
      { label: "Display",  size: "48px / 3rem",   weight: "800", lh: "1.1", tracking: "-0.02em" },
      { label: "H1",       size: "36px / 2.25rem", weight: "700", lh: "1.2", tracking: "-0.01em" },
      { label: "H2",       size: "30px / 1.875rem",weight: "700", lh: "1.25",tracking: "-0.01em" },
      { label: "H3",       size: "24px / 1.5rem",  weight: "600", lh: "1.3", tracking: "0" },
      { label: "H4",       size: "20px / 1.25rem", weight: "600", lh: "1.4", tracking: "0" },
      { label: "Body LG",  size: "18px / 1.125rem",weight: "400", lh: "1.7", tracking: "0" },
      { label: "Body",     size: "16px / 1rem",    weight: "400", lh: "1.6", tracking: "0" },
      { label: "Small",    size: "14px / 0.875rem",weight: "400", lh: "1.5", tracking: "0.01em" },
      { label: "Caption",  size: "12px / 0.75rem", weight: "500", lh: "1.4", tracking: "0.04em" },
    ],
  },

  logos: [
    { name: "Primary Logo",    variant: "full",      bg: "#ffffff", usage: "Default — use on white or light backgrounds" },
    { name: "Dark Logo",       variant: "dark",      bg: "#0f172a", usage: "Use on dark backgrounds only" },
    { name: "Icon Mark",       variant: "icon",      bg: "#ffffff", usage: "Favicon, app icon, social avatar (32px+)" },
    { name: "Reversed White",  variant: "reversed",  bg: "#4f46e5", usage: "On brand-color backgrounds" },
  ],

  spacing: [
    { token: "--space-1",  value: "4px",   px: 4 },
    { token: "--space-2",  value: "8px",   px: 8 },
    { token: "--space-3",  value: "12px",  px: 12 },
    { token: "--space-4",  value: "16px",  px: 16 },
    { token: "--space-6",  value: "24px",  px: 24 },
    { token: "--space-8",  value: "32px",  px: 32 },
    { token: "--space-12", value: "48px",  px: 48 },
    { token: "--space-16", value: "64px",  px: 64 },
    { token: "--space-24", value: "96px",  px: 96 },
  ],

  voice: {
    personality: ["Direct", "Knowledgeable", "Approachable", "No-nonsense"],
    tone: {
      formal: "We help infrastructure teams ship faster. Our platform handles the complexity so you don't have to.",
      informal: "Ship faster. We handle the hard parts.",
      error: "Something went wrong. Check your config and try again — or ping support.",
    },
    dos: [
      "Use plain language; avoid corporate-speak",
      "Be specific with numbers and facts",
      "Lead with the benefit, not the feature",
      "Use active voice by default",
    ],
    donts: [
      "Don't say 'leverage', 'synergy', or 'paradigm shift'",
      "Don't pad copy — cut to the point",
      "Don't use passive voice when active is possible",
      "Don't over-promise or use superlatives without proof",
    ],
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// UTILITIES
// ─────────────────────────────────────────────────────────────────────────────
function hexToContrastColor(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.55 ? "#0f172a" : "#ffffff";
}

function generateCSSTokens(brand) {
  const lines = [":root {"];
  brand.colors.primary.forEach((c, i) =>
    lines.push(`  --color-primary-${i + 1}: ${c.hex};`)
  );
  brand.colors.secondary.forEach((c, i) =>
    lines.push(`  --color-secondary-${i + 1}: ${c.hex};`)
  );
  brand.colors.accent.forEach((c, i) =>
    lines.push(`  --color-accent-${i + 1}: ${c.hex};`)
  );
  brand.colors.neutral.forEach((c, i) =>
    lines.push(`  --color-neutral-${i + 1}: ${c.hex};`)
  );
  lines.push("");
  lines.push(`  --font-display: '${brand.typography.display.family}', ${brand.typography.display.fallback};`);
  lines.push(`  --font-mono: '${brand.typography.mono.family}', ${brand.typography.mono.fallback};`);
  lines.push("");
  brand.spacing.forEach((s) =>
    lines.push(`  ${s.token}: ${s.value};`)
  );
  lines.push("}");
  return lines.join("\n");
}

// ─────────────────────────────────────────────────────────────────────────────
// SHARED COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────
function CopyButton({ value, label }) {
  const [copied, setCopied] = useState(false);
  const copy = useCallback(() => {
    navigator.clipboard.writeText(value).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }, [value]);
  return (
    <button
      onClick={copy}
      style={{
        background: copied ? "#10b981" : "rgba(255,255,255,0.15)",
        border: "1px solid rgba(255,255,255,0.25)",
        color: "#fff",
        borderRadius: "4px",
        padding: "2px 8px",
        fontSize: "11px",
        fontFamily: "ui-monospace, monospace",
        cursor: "pointer",
        transition: "background 0.15s",
        whiteSpace: "nowrap",
      }}
    >
      {copied ? "✓ copied" : label || value}
    </button>
  );
}

function SectionHeader({ title, subtitle }) {
  return (
    <div style={{ marginBottom: "32px" }}>
      <h2 style={{ fontSize: "24px", fontWeight: 700, color: "#0f172a", margin: 0 }}>{title}</h2>
      {subtitle && <p style={{ color: "#64748b", marginTop: "6px", fontSize: "15px", margin: "6px 0 0" }}>{subtitle}</p>}
      <div style={{ width: "40px", height: "3px", background: "#4f46e5", borderRadius: "2px", marginTop: "12px" }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTIONS
// ─────────────────────────────────────────────────────────────────────────────
function OverviewSection({ brand }) {
  return (
    <div>
      <SectionHeader title="Brand Overview" subtitle="The foundation that every asset should reflect." />
      <div style={{
        background: "#0f172a",
        borderRadius: "12px",
        padding: "48px",
        marginBottom: "24px",
        position: "relative",
        overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", top: -60, right: -60,
          width: 240, height: 240,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(79,70,229,0.4) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />
        <div style={{ fontSize: "11px", letterSpacing: "0.12em", color: "#6366f1", fontWeight: 600, textTransform: "uppercase", marginBottom: "12px" }}>
          Brand Identity
        </div>
        <h1 style={{ color: "#fff", fontSize: "42px", fontWeight: 800, margin: "0 0 12px", lineHeight: 1.1, letterSpacing: "-0.02em" }}>
          {brand.name}
        </h1>
        <p style={{ color: "#94a3b8", fontSize: "20px", fontStyle: "italic", margin: "0 0 24px" }}>
          "{brand.tagline}"
        </p>
        <p style={{ color: "#cbd5e1", fontSize: "16px", lineHeight: 1.7, maxWidth: "520px", margin: 0 }}>
          {brand.description}
        </p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px" }}>
        {[
          { label: "Founded", value: brand.founded },
          { label: "Primary Font", value: brand.typography.display.family },
          { label: "Primary Color", value: brand.colors.primary[0].hex },
        ].map((item) => (
          <div key={item.label} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "20px" }}>
            <div style={{ fontSize: "11px", color: "#94a3b8", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "6px" }}>
              {item.label}
            </div>
            <div style={{ fontSize: "18px", fontWeight: 700, color: "#0f172a" }}>{item.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ColorSwatch({ color }) {
  const [expanded, setExpanded] = useState(false);
  const fg = hexToContrastColor(color.hex);
  return (
    <div
      style={{ borderRadius: "10px", overflow: "hidden", border: "1px solid #e2e8f0", cursor: "pointer" }}
      onClick={() => setExpanded(!expanded)}
    >
      <div style={{
        background: color.hex,
        height: "88px",
        display: "flex",
        alignItems: "flex-end",
        padding: "10px 12px",
        transition: "height 0.2s",
      }}>
        <span style={{ color: fg, fontSize: "13px", fontWeight: 700, fontFamily: "ui-monospace,monospace" }}>
          {color.hex}
        </span>
      </div>
      <div style={{ background: "#fff", padding: "12px 14px" }}>
        <div style={{ fontWeight: 600, fontSize: "14px", color: "#0f172a", marginBottom: "2px" }}>{color.name}</div>
        <div style={{ fontSize: "12px", color: "#64748b" }}>{color.usage}</div>
        {expanded && (
          <div style={{ marginTop: "10px", borderTop: "1px solid #f1f5f9", paddingTop: "10px", display: "flex", flexDirection: "column", gap: "6px" }}>
            {[
              { label: "HEX", value: color.hex },
              { label: "RGB", value: `rgb(${color.rgb})` },
              { label: "CMYK", value: `${color.cmyk}` },
              { label: "Pantone", value: color.pantone },
            ].map((row) => (
              <div key={row.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "11px", color: "#94a3b8", fontWeight: 600, minWidth: "60px" }}>{row.label}</span>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span style={{ fontSize: "12px", fontFamily: "ui-monospace,monospace", color: "#334155" }}>{row.value}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(row.value).catch(() => {}); }}
                    style={{
                      background: "#f1f5f9", border: "none", borderRadius: "3px",
                      padding: "1px 6px", fontSize: "10px", cursor: "pointer", color: "#475569",
                    }}
                  >
                    copy
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ColorsSection({ brand }) {
  const groups = [
    { label: "Primary", colors: brand.colors.primary },
    { label: "Secondary / Neutrals", colors: brand.colors.secondary },
    { label: "Accent", colors: brand.colors.accent },
    { label: "Base Neutrals", colors: brand.colors.neutral },
  ];
  return (
    <div>
      <SectionHeader
        title="Color System"
        subtitle="Click any swatch to expand HEX, RGB, CMYK, and Pantone values."
      />
      {groups.map((group) => (
        <div key={group.label} style={{ marginBottom: "32px" }}>
          <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#94a3b8", marginBottom: "12px" }}>
            {group.label}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px" }}>
            {group.colors.map((c) => <ColorSwatch key={c.name} color={c} />)}
          </div>
        </div>
      ))}
    </div>
  );
}

function TypographySection({ brand }) {
  const { display, mono, scale } = brand.typography;
  return (
    <div>
      <SectionHeader title="Typography" subtitle="Two faces. One display, one mono. Used consistently everywhere." />

      {/* Font families */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "32px" }}>
        {[display, mono].map((font) => (
          <div key={font.family} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "24px" }}>
            <div style={{ fontSize: "11px", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "8px" }}>
              {font === display ? "Display Face" : "Monospace"}
            </div>
            <div style={{ fontSize: "32px", fontWeight: 700, color: "#0f172a", lineHeight: 1.2, marginBottom: "12px", fontFamily: font === mono ? "ui-monospace,monospace" : "inherit" }}>
              {font.family}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "12px" }}>
              {font.weights.map((w) => (
                <span key={w} style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "4px", padding: "2px 8px", fontSize: "11px", color: "#475569" }}>
                  {w}
                </span>
              ))}
            </div>
            <div style={{ fontSize: "13px", color: "#64748b", borderTop: "1px solid #f1f5f9", paddingTop: "10px" }}>
              {font.usage}
            </div>
            <a href={font.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: "12px", color: "#4f46e5", textDecoration: "none", display: "block", marginTop: "8px" }}>
              → Get from {font.source}
            </a>
          </div>
        ))}
      </div>

      {/* Type scale */}
      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", overflow: "hidden" }}>
        <div style={{ padding: "16px 20px", borderBottom: "1px solid #f1f5f9", display: "grid", gridTemplateColumns: "80px 1fr 80px 80px 100px", gap: "8px" }}>
          {["Label", "Preview", "Size", "Weight", "Line Height"].map((h) => (
            <div key={h} style={{ fontSize: "11px", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" }}>{h}</div>
          ))}
        </div>
        {scale.map((row, i) => (
          <div
            key={row.label}
            style={{
              padding: "14px 20px",
              borderBottom: i < scale.length - 1 ? "1px solid #f1f5f9" : "none",
              display: "grid",
              gridTemplateColumns: "80px 1fr 80px 80px 100px",
              gap: "8px",
              alignItems: "center",
            }}
          >
            <span style={{ fontSize: "11px", fontWeight: 600, color: "#64748b" }}>{row.label}</span>
            <span style={{
              fontSize: parseInt(row.size) > 30 ? "28px" : parseInt(row.size) > 20 ? "22px" : parseInt(row.size) > 14 ? "16px" : "13px",
              fontWeight: row.weight,
              color: "#0f172a",
              lineHeight: row.lh,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}>
              The quick brown fox
            </span>
            <span style={{ fontFamily: "ui-monospace,monospace", fontSize: "11px", color: "#475569" }}>{row.size}</span>
            <span style={{ fontFamily: "ui-monospace,monospace", fontSize: "11px", color: "#475569" }}>{row.weight}</span>
            <span style={{ fontFamily: "ui-monospace,monospace", fontSize: "11px", color: "#475569" }}>{row.lh} / {row.tracking}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function LogoPlaceholder({ variant, bg }) {
  const isDark = hexToContrastColor(bg) === "#ffffff";
  const color = isDark ? "#fff" : "#0f172a";
  const accent = "#4f46e5";
  return (
    <div style={{ background: bg, borderRadius: "8px", height: "100px", display: "flex", alignItems: "center", justifyContent: "center" }}>
      {variant === "icon" ? (
        <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
          <rect width="44" height="44" rx="10" fill={accent} />
          <path d="M12 22 L22 12 L32 22 L22 32 Z" fill="#fff" />
        </svg>
      ) : variant === "full" || variant === "reversed" ? (
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="7" fill={variant === "reversed" ? "#fff" : accent} />
            <path d="M8 16 L16 8 L24 16 L16 24 Z" fill={variant === "reversed" ? accent : "#fff"} />
          </svg>
          <span style={{ fontSize: "20px", fontWeight: 800, color, letterSpacing: "-0.02em" }}>Acme Co.</span>
        </div>
      ) : (
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="7" fill={color} />
            <path d="M8 16 L16 8 L24 16 L16 24 Z" fill={bg} />
          </svg>
          <span style={{ fontSize: "20px", fontWeight: 800, color, letterSpacing: "-0.02em" }}>Acme Co.</span>
        </div>
      )}
    </div>
  );
}

function LogosSection({ brand }) {
  return (
    <div>
      <SectionHeader title="Logo System" subtitle="Four lockups for all contexts. Never stretch, recolor, or recreate." />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
        {brand.logos.map((logo) => (
          <div key={logo.name} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", overflow: "hidden" }}>
            <LogoPlaceholder variant={logo.variant} bg={logo.bg} />
            <div style={{ padding: "14px 16px" }}>
              <div style={{ fontWeight: 600, fontSize: "14px", color: "#0f172a" }}>{logo.name}</div>
              <div style={{ fontSize: "13px", color: "#64748b", marginTop: "2px" }}>{logo.usage}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: "24px", background: "#fef9c3", border: "1px solid #fde68a", borderRadius: "10px", padding: "16px 20px" }}>
        <div style={{ fontWeight: 700, fontSize: "13px", color: "#92400e", marginBottom: "6px" }}>⚠ Logo Usage Rules</div>
        <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "13px", color: "#78350f", lineHeight: "1.8" }}>
          <li>Maintain at least <strong>16px clear space</strong> on all sides</li>
          <li>Minimum display size: <strong>80px wide</strong> for full lockup, <strong>24px</strong> for icon mark</li>
          <li>Do not rotate, distort, recolor, or add effects</li>
          <li>Do not use the wordmark alone without the icon at small sizes</li>
        </ul>
      </div>
    </div>
  );
}

function SpacingSection({ brand }) {
  return (
    <div>
      <SectionHeader title="Spacing Scale" subtitle="A base-4 scale. All layout uses these increments — no arbitrary values." />
      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", overflow: "hidden" }}>
        {brand.spacing.map((s, i) => (
          <div
            key={s.token}
            style={{
              padding: "12px 20px",
              borderBottom: i < brand.spacing.length - 1 ? "1px solid #f1f5f9" : "none",
              display: "flex",
              alignItems: "center",
              gap: "16px",
            }}
          >
            <code style={{ fontFamily: "ui-monospace,monospace", fontSize: "13px", color: "#4f46e5", minWidth: "120px" }}>
              {s.token}
            </code>
            <span style={{ fontFamily: "ui-monospace,monospace", fontSize: "12px", color: "#64748b", minWidth: "50px" }}>
              {s.value}
            </span>
            <div style={{
              height: "8px",
              width: `${Math.min(s.px * 2, 200)}px`,
              background: "#4f46e5",
              borderRadius: "2px",
              opacity: 0.6,
            }} />
          </div>
        ))}
      </div>
    </div>
  );
}

function VoiceSection({ brand }) {
  const { voice } = brand;
  return (
    <div>
      <SectionHeader title="Voice & Tone" subtitle="How the brand sounds — across every channel and context." />
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "24px" }}>
        {voice.personality.map((trait) => (
          <span
            key={trait}
            style={{
              background: "#eef2ff",
              color: "#4338ca",
              border: "1px solid #c7d2fe",
              borderRadius: "20px",
              padding: "6px 16px",
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            {trait}
          </span>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px", marginBottom: "24px" }}>
        {[
          { label: "Formal (press, legal)", text: voice.tone.formal },
          { label: "Informal (marketing)", text: voice.tone.informal },
          { label: "Error message", text: voice.tone.error },
        ].map((item) => (
          <div key={item.label} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "16px" }}>
            <div style={{ fontSize: "11px", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "8px" }}>
              {item.label}
            </div>
            <p style={{ margin: 0, fontSize: "14px", color: "#334155", lineHeight: 1.6, fontStyle: "italic" }}>
              "{item.text}"
            </p>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
        <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "10px", padding: "20px" }}>
          <div style={{ fontWeight: 700, fontSize: "13px", color: "#15803d", marginBottom: "10px" }}>✓ Do</div>
          <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "13px", color: "#166534", lineHeight: "1.9" }}>
            {voice.dos.map((d) => <li key={d}>{d}</li>)}
          </ul>
        </div>
        <div style={{ background: "#fff1f2", border: "1px solid #fecdd3", borderRadius: "10px", padding: "20px" }}>
          <div style={{ fontWeight: 700, fontSize: "13px", color: "#be123c", marginBottom: "10px" }}>✗ Don't</div>
          <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "13px", color: "#9f1239", lineHeight: "1.9" }}>
            {voice.donts.map((d) => <li key={d}>{d}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}

function TokensSection({ brand }) {
  const [copied, setCopied] = useState(false);
  const css = generateCSSTokens(brand);
  const copy = () => {
    navigator.clipboard.writeText(css).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div>
      <SectionHeader title="Design Tokens" subtitle="CSS custom properties — drop into any project." />
      <div style={{ background: "#0f172a", borderRadius: "10px", overflow: "hidden" }}>
        <div style={{ padding: "12px 16px", borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: "12px", color: "#64748b", fontFamily: "ui-monospace,monospace" }}>tokens.css</span>
          <button
            onClick={copy}
            style={{
              background: copied ? "#10b981" : "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.15)",
              color: "#e2e8f0",
              borderRadius: "6px",
              padding: "4px 12px",
              fontSize: "12px",
              cursor: "pointer",
              transition: "background 0.15s",
            }}
          >
            {copied ? "✓ Copied!" : "Copy all"}
          </button>
        </div>
        <pre style={{
          margin: 0,
          padding: "20px",
          fontFamily: "ui-monospace,monospace",
          fontSize: "13px",
          lineHeight: "1.7",
          color: "#e2e8f0",
          overflowX: "auto",
          whiteSpace: "pre",
        }}>
          <span style={{ color: "#7dd3fc" }}>:root</span>
          {" {\n"}
          {brand.colors.primary.map((c, i) => (
            <span key={i}>{"  "}<span style={{ color: "#c4b5fd" }}>{`--color-primary-${i + 1}`}</span>{": "}<span style={{ color: "#6ee7b7" }}>{c.hex}</span>{";\n"}</span>
          ))}
          {brand.colors.secondary.map((c, i) => (
            <span key={i}>{"  "}<span style={{ color: "#c4b5fd" }}>{`--color-secondary-${i + 1}`}</span>{": "}<span style={{ color: "#6ee7b7" }}>{c.hex}</span>{";\n"}</span>
          ))}
          {brand.colors.accent.map((c, i) => (
            <span key={i}>{"  "}<span style={{ color: "#c4b5fd" }}>{`--color-accent-${i + 1}`}</span>{": "}<span style={{ color: "#6ee7b7" }}>{c.hex}</span>{";\n"}</span>
          ))}
          {"\n  "}
          <span style={{ color: "#c4b5fd" }}>--font-display</span>{": "}<span style={{ color: "#fde68a" }}>{`'${brand.typography.display.family}'`}</span>{";\n"}
          {"  "}<span style={{ color: "#c4b5fd" }}>--font-mono</span>{": "}<span style={{ color: "#fde68a" }}>{`'${brand.typography.mono.family}'`}</span>{";\n"}
          {"\n"}
          {brand.spacing.map((s, i) => (
            <span key={i}>{"  "}<span style={{ color: "#c4b5fd" }}>{s.token}</span>{": "}<span style={{ color: "#6ee7b7" }}>{s.value}</span>{";\n"}</span>
          ))}
          {"}"}
        </pre>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// NAVIGATION
// ─────────────────────────────────────────────────────────────────────────────
const SECTIONS = [
  { id: "overview",    label: "Overview",       icon: "⬡" },
  { id: "colors",      label: "Colors",         icon: "◉" },
  { id: "typography",  label: "Typography",     icon: "T" },
  { id: "logos",       label: "Logos",          icon: "⟐" },
  { id: "spacing",     label: "Spacing",        icon: "⠿" },
  { id: "voice",       label: "Voice & Tone",   icon: "❝" },
  { id: "tokens",      label: "Design Tokens",  icon: "{}" },
];

// ─────────────────────────────────────────────────────────────────────────────
// ROOT APP
// ─────────────────────────────────────────────────────────────────────────────
export default function BrandKit() {
  const [active, setActive] = useState("overview");

  const renderSection = () => {
    switch (active) {
      case "overview":   return <OverviewSection   brand={BRAND} />;
      case "colors":     return <ColorsSection     brand={BRAND} />;
      case "typography": return <TypographySection brand={BRAND} />;
      case "logos":      return <LogosSection      brand={BRAND} />;
      case "spacing":    return <SpacingSection    brand={BRAND} />;
      case "voice":      return <VoiceSection      brand={BRAND} />;
      case "tokens":     return <TokensSection     brand={BRAND} />;
      default:           return null;
    }
  };

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "Inter, system-ui, -apple-system, sans-serif", background: "#f8fafc" }}>
      {/* Sidebar */}
      <div style={{
        width: "220px",
        minWidth: "220px",
        background: "#0f172a",
        display: "flex",
        flexDirection: "column",
        padding: "0",
        overflowY: "auto",
      }}>
        {/* Logo mark */}
        <div style={{ padding: "24px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{
              width: "32px", height: "32px",
              background: "#4f46e5",
              borderRadius: "8px",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M4 9L9 4L14 9L9 14Z" fill="white"/>
              </svg>
            </div>
            <div>
              <div style={{ color: "#fff", fontWeight: 700, fontSize: "14px", lineHeight: 1.2 }}>{BRAND.name}</div>
              <div style={{ color: "#475569", fontSize: "11px" }}>Brand Kit</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ padding: "12px 0", flex: 1 }}>
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              onClick={() => setActive(s.id)}
              style={{
                width: "100%",
                background: active === s.id ? "rgba(79,70,229,0.15)" : "transparent",
                border: "none",
                borderLeft: active === s.id ? "3px solid #4f46e5" : "3px solid transparent",
                color: active === s.id ? "#a5b4fc" : "#64748b",
                padding: "10px 20px",
                textAlign: "left",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: active === s.id ? 600 : 400,
                display: "flex",
                alignItems: "center",
                gap: "10px",
                transition: "all 0.12s",
              }}
            >
              <span style={{ fontSize: "15px", width: "18px", textAlign: "center" }}>{s.icon}</span>
              {s.label}
            </button>
          ))}
        </nav>

        <div style={{ padding: "16px 20px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <div style={{ fontSize: "11px", color: "#334155" }}>Edit the <code style={{ fontFamily: "ui-monospace,monospace", color: "#475569" }}>BRAND</code> config at the top of the file to customize.</div>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, overflowY: "auto", padding: "40px 48px" }}>
        <div style={{ maxWidth: "860px" }}>
          {renderSection()}
        </div>
      </div>
    </div>
  );
}
