import {
  SLIDE_HEIGHT,
  SLIDE_WIDTH,
  createDefaultShadow,
  uid,
  type Presentation,
  type RectNode,
  type SceneNode,
  type Slide,
  type SlideLayoutType,
  type TextNode,
  type ThemeDefinition,
} from './types';

export const THEMES: ThemeDefinition[] = [
  {
    id: 'swiss-ivory',
    name: 'Swiss Ivory',
    background: { type: 'solid', color: '#FAF9F6' },
    surface: '#FFFFFF',
    surfaceBorder: '#E4E2DC',
    ink: '#141517',
    mutedInk: '#5C606B',
    accent: '#0057FF',
    accentSoft: '#EBF1FF',
    headingFont: 'Plus Jakarta Sans, Inter, system-ui, sans-serif',
    bodyFont: 'Inter, system-ui, sans-serif',
  },
  {
    id: 'obsidian-executive',
    name: 'Obsidian Executive',
    background: { type: 'gradient', color: '#0F1115', gradientEnd: '#181C24', gradientAngle: 135 },
    surface: '#1F242E',
    surfaceBorder: '#2E3543',
    ink: '#F8FAFC',
    mutedInk: '#9AA4B2',
    accent: '#38BDF8',
    accentSoft: '#162A38',
    headingFont: 'Plus Jakarta Sans, Inter, system-ui, sans-serif',
    bodyFont: 'Inter, system-ui, sans-serif',
  },
  {
    id: 'nordic-slate',
    name: 'Nordic Slate',
    background: { type: 'solid', color: '#F1F5F9' },
    surface: '#FFFFFF',
    surfaceBorder: '#CBD5E1',
    ink: '#0F172A',
    mutedInk: '#475569',
    accent: '#0F766E',
    accentSoft: '#CCFBF1',
    headingFont: 'Plus Jakarta Sans, Inter, system-ui, sans-serif',
    bodyFont: 'Inter, system-ui, sans-serif',
  },
  {
    id: 'warm-terracotta',
    name: 'Warm Terracotta',
    background: { type: 'solid', color: '#FBF7F2' },
    surface: '#FFFDF9',
    surfaceBorder: '#E9DCCB',
    ink: '#241B15',
    mutedInk: '#6E5A4C',
    accent: '#C84B31',
    accentSoft: '#FCEAE6',
    headingFont: 'Georgia, serif',
    bodyFont: 'Inter, system-ui, sans-serif',
  },
  {
    id: 'studio-cobalt',
    name: 'Studio Cobalt',
    background: { type: 'gradient', color: '#0B1E3D', gradientEnd: '#123163', gradientAngle: 145 },
    surface: '#173A72',
    surfaceBorder: '#2A559B',
    ink: '#FFFFFF',
    mutedInk: '#B6C9E8',
    accent: '#F59E0B',
    accentSoft: '#2E3A4D',
    headingFont: 'Plus Jakarta Sans, Inter, system-ui, sans-serif',
    bodyFont: 'Inter, system-ui, sans-serif',
  },
];

export function getThemeById(themeId: string): ThemeDefinition {
  return THEMES.find((t) => t.id === themeId) ?? THEMES[0];
}

function makeText(
  overrides: Partial<TextNode> & {
    text: string;
    x: number;
    y: number;
    width: number;
    height: number;
  },
): TextNode {
  return {
    id: overrides.id ?? uid('txt'),
    type: 'text',
    name: overrides.name ?? 'Text Box',
    x: overrides.x,
    y: overrides.y,
    width: overrides.width,
    height: overrides.height,
    rotation: overrides.rotation ?? 0,
    opacity: overrides.opacity ?? 1,
    shadow: overrides.shadow ?? createDefaultShadow(),
    groupId: overrides.groupId ?? null,
    locked: overrides.locked ?? false,
    text: overrides.text,
    fontFamily: overrides.fontFamily ?? 'Inter, system-ui, sans-serif',
    fontSize: overrides.fontSize ?? 32,
    fontWeight: overrides.fontWeight ?? 400,
    fontStyle: overrides.fontStyle ?? 'normal',
    underline: overrides.underline ?? false,
    textAlign: overrides.textAlign ?? 'left',
    verticalAlign: overrides.verticalAlign ?? 'top',
    lineHeight: overrides.lineHeight ?? 1.35,
    letterSpacing: overrides.letterSpacing ?? 0,
    color: overrides.color ?? '#141517',
    fill: overrides.fill ?? 'transparent',
    stroke: overrides.stroke ?? 'transparent',
    strokeWidth: overrides.strokeWidth ?? 0,
    cornerRadius: overrides.cornerRadius ?? 0,
    padding: overrides.padding ?? 12,
  };
}

function makeRect(
  overrides: Partial<RectNode> & { x: number; y: number; width: number; height: number },
): RectNode {
  return {
    id: overrides.id ?? uid('rect'),
    type: 'rect',
    name: overrides.name ?? 'Rectangle',
    x: overrides.x,
    y: overrides.y,
    width: overrides.width,
    height: overrides.height,
    rotation: overrides.rotation ?? 0,
    opacity: overrides.opacity ?? 1,
    shadow: overrides.shadow ?? createDefaultShadow(),
    groupId: overrides.groupId ?? null,
    locked: overrides.locked ?? false,
    fill: overrides.fill ?? '#FFFFFF',
    stroke: overrides.stroke ?? 'transparent',
    strokeWidth: overrides.strokeWidth ?? 0,
    cornerRadius: overrides.cornerRadius ?? 16,
  };
}

export function createSlideFromLayout(layout: SlideLayoutType, theme: ThemeDefinition): Slide {
  const nodes: SceneNode[] = [];

  if (layout === 'title') {
    nodes.push(
      makeRect({
        name: 'Accent Bar',
        x: 160,
        y: 320,
        width: 88,
        height: 8,
        fill: theme.accent,
        cornerRadius: 4,
      }),
      makeText({
        name: 'Title',
        x: 160,
        y: 360,
        width: 1600,
        height: 180,
        text: 'Click to add title',
        fontFamily: theme.headingFont,
        fontSize: 88,
        fontWeight: 800,
        letterSpacing: -2.2,
        lineHeight: 1.08,
        color: theme.ink,
        padding: 0,
      }),
      makeText({
        name: 'Subtitle',
        x: 160,
        y: 556,
        width: 1200,
        height: 100,
        text: 'Click to add subtitle',
        fontFamily: theme.bodyFont,
        fontSize: 36,
        fontWeight: 400,
        color: theme.mutedInk,
        padding: 0,
      }),
    );
  } else if (layout === 'section') {
    nodes.push(
      makeText({
        name: 'Section Kicker',
        x: 160,
        y: 360,
        width: 600,
        height: 48,
        text: 'SECTION 01',
        fontFamily: theme.bodyFont,
        fontSize: 22,
        fontWeight: 700,
        letterSpacing: 3,
        color: theme.accent,
        padding: 0,
      }),
      makeText({
        name: 'Section Heading',
        x: 160,
        y: 428,
        width: 1600,
        height: 160,
        text: 'Section Title',
        fontFamily: theme.headingFont,
        fontSize: 80,
        fontWeight: 800,
        letterSpacing: -2,
        color: theme.ink,
        padding: 0,
      }),
    );
  } else if (layout === 'title-body') {
    nodes.push(
      makeText({
        name: 'Slide Title',
        x: 120,
        y: 96,
        width: 1680,
        height: 96,
        text: 'Click to add title',
        fontFamily: theme.headingFont,
        fontSize: 58,
        fontWeight: 700,
        letterSpacing: -1.4,
        color: theme.ink,
        padding: 0,
      }),
      makeRect({
        name: 'Content Surface',
        x: 120,
        y: 228,
        width: 1680,
        height: 732,
        fill: theme.surface,
        stroke: theme.surfaceBorder,
        strokeWidth: 2,
        cornerRadius: 20,
      }),
      makeText({
        name: 'Body Copy',
        x: 172,
        y: 280,
        width: 1576,
        height: 620,
        text: '• First point\n• Second point\n• Third point',
        fontFamily: theme.bodyFont,
        fontSize: 34,
        lineHeight: 1.65,
        color: theme.ink,
        padding: 0,
      }),
    );
  } else if (layout === 'two-column') {
    nodes.push(
      makeText({
        name: 'Slide Title',
        x: 120,
        y: 92,
        width: 1680,
        height: 96,
        text: 'Click to add title',
        fontFamily: theme.headingFont,
        fontSize: 58,
        fontWeight: 700,
        letterSpacing: -1.4,
        color: theme.ink,
        padding: 0,
      }),
      makeRect({
        name: 'Left Card',
        x: 120,
        y: 228,
        width: 812,
        height: 732,
        fill: theme.surface,
        stroke: theme.surfaceBorder,
        strokeWidth: 2,
        cornerRadius: 20,
      }),
      makeText({
        name: 'Left Heading',
        x: 172,
        y: 280,
        width: 708,
        height: 60,
        text: 'Column One',
        fontFamily: theme.headingFont,
        fontSize: 36,
        fontWeight: 700,
        color: theme.ink,
        padding: 0,
      }),
      makeText({
        name: 'Left Body',
        x: 172,
        y: 364,
        width: 708,
        height: 540,
        text: 'Click to add text',
        fontFamily: theme.bodyFont,
        fontSize: 30,
        lineHeight: 1.55,
        color: theme.mutedInk,
        padding: 0,
      }),
      makeRect({
        name: 'Right Card',
        x: 988,
        y: 228,
        width: 812,
        height: 732,
        fill: theme.surface,
        stroke: theme.surfaceBorder,
        strokeWidth: 2,
        cornerRadius: 20,
      }),
      makeText({
        name: 'Right Heading',
        x: 1040,
        y: 280,
        width: 708,
        height: 60,
        text: 'Column Two',
        fontFamily: theme.headingFont,
        fontSize: 36,
        fontWeight: 700,
        color: theme.ink,
        padding: 0,
      }),
      makeText({
        name: 'Right Body',
        x: 1040,
        y: 364,
        width: 708,
        height: 540,
        text: 'Click to add text',
        fontFamily: theme.bodyFont,
        fontSize: 30,
        lineHeight: 1.55,
        color: theme.mutedInk,
        padding: 0,
      }),
    );
  } else if (layout === 'big-metric') {
    nodes.push(
      makeText({
        name: 'Metric Value',
        x: 160,
        y: 260,
        width: 1600,
        height: 240,
        text: '99.9%',
        fontFamily: theme.headingFont,
        fontSize: 184,
        fontWeight: 800,
        letterSpacing: -5,
        textAlign: 'center',
        color: theme.accent,
        padding: 0,
      }),
      makeText({
        name: 'Metric Label',
        x: 300,
        y: 540,
        width: 1320,
        height: 140,
        text: 'Click to describe this key metric',
        fontFamily: theme.bodyFont,
        fontSize: 36,
        lineHeight: 1.45,
        textAlign: 'center',
        color: theme.mutedInk,
        padding: 0,
      }),
    );
  }

  return {
    id: uid('slide'),
    background: { ...theme.background },
    transition: 'fade',
    transitionDurationMs: 420,
    notes: '',
    nodes,
  };
}

/**
 * Creates a clean, ready-to-edit Untitled Presentation starting on a single
 * Title Cover slide so users immediately build their own deck.
 */
export function createInitialPresentation(title = 'Untitled Presentation'): Presentation {
  const theme = THEMES[0];
  return {
    id: uid('deck'),
    title,
    slideWidth: SLIDE_WIDTH,
    slideHeight: SLIDE_HEIGHT,
    themeId: theme.id,
    slides: [createSlideFromLayout('title', theme)],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

export function generateBenchmarkSlides(count: number, theme: ThemeDefinition): Slide[] {
  const slides: Slide[] = [];
  const accents = ['#0057FF', '#0F766E', '#C84B31', '#D97706', '#2563EB', '#059669'];

  for (let i = 0; i < count; i++) {
    const accent = accents[i % accents.length];
    const slideNum = i + 1;
    const nodes: SceneNode[] = [
      makeRect({
        name: 'Top Accent Strip',
        x: 0,
        y: 0,
        width: SLIDE_WIDTH,
        height: 14,
        fill: accent,
        cornerRadius: 0,
      }),
      makeText({
        name: 'Slide Heading',
        x: 120,
        y: 90,
        width: 1400,
        height: 96,
        text: `Slide ${slideNum}`,
        fontFamily: theme.headingFont,
        fontSize: 58,
        fontWeight: 800,
        letterSpacing: -1.5,
        color: theme.ink,
        padding: 0,
      }),
    ];

    for (let j = 0; j < 6; j++) {
      const col = j % 3;
      const row = Math.floor(j / 3);
      const x = 120 + col * 580;
      const y = 240 + row * 380;
      nodes.push(
        makeRect({
          name: `Tile ${j + 1}`,
          x,
          y,
          width: 520,
          height: 320,
          fill: theme.surface,
          stroke: theme.surfaceBorder,
          strokeWidth: 2,
          cornerRadius: 20,
        }),
        makeText({
          name: `Tile Label ${j + 1}`,
          x: x + 36,
          y: y + 40,
          width: 448,
          height: 220,
          text: `${((slideNum * 17 + j * 13) % 99) + 1}.${(j * 3) % 10}%\nItem ${slideNum}.${j + 1}`,
          fontFamily: theme.headingFont,
          fontSize: 48,
          fontWeight: 700,
          lineHeight: 1.3,
          color: j === 0 ? accent : theme.ink,
          padding: 0,
        }),
      );
    }

    slides.push({
      id: uid('slide'),
      background: { ...theme.background },
      transition: i % 2 === 0 ? 'fade' : 'slide',
      transitionDurationMs: 360,
      notes: '',
      nodes,
    });
  }

  return slides;
}
