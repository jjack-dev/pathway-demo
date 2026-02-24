// RGV Pathways Design System Tokens

export const colors = {
  light: {
    // Primary
    primary: '  #238d6fff',
    primaryLight: '#14a868ff',
    primaryDark: '#145f0aff',
    // primary: '#0D7377',
    // primaryLight: '#14A3A8',
    // primaryDark: '#0A5C5F',

    // Accent
    accent: '#E85A4F',
    accentGold: '#D4A056',

    // Neutrals
    neutral900: '#1A1D21',
    neutral800: '#2D3139',
    neutral700: '#3F4550',
    neutral600: '#5C6370',
    neutral500: '#7A8291',
    neutral400: '#98A0AD',
    neutral300: '#B6BBC4',
    neutral200: '#E8EAED',
    neutral100: '#F3F4F6',
    neutral50: '#F8F9FA',
    white: '#FFFFFF',

    // Semantic
    success: '#0D7377',
    successLight: '#E6F4F4',
    warning: '#E6A23C',
    warningLight: '#FEF3E0',
    error: '#DC3545',
    errorLight: '#FDEAEA',
    info: '#0D7377',
    infoLight: '#E6F4F4',
  },
  dark: {
    // Primary
    primary: '#14A3A8',
    primaryLight: '#1BC5CB',
    primaryDark: '#0D7377',

    // Accent
    accent: '#FF6B5B',
    accentGold: '#E8B566',

    // Neutrals
    neutral900: '#F8F9FA',
    neutral800: '#E8EAED',
    neutral700: '#B6BBC4',
    neutral600: '#A0A8B4',
    neutral500: '#7A8291',
    neutral400: '#5C6370',
    neutral300: '#3F4550',
    neutral200: '#2D3139',
    neutral100: '#242830',
    neutral50: '#1A1D21',
    white: '#242830',

    // Semantic
    success: '#3DB87D',
    successLight: '#1E3A2B',
    warning: '#F0B04C',
    warningLight: '#3A331E',
    error: '#F06B6B',
    errorLight: '#3A1E1E',
    info: '#14A3A8',
    infoLight: '#1E3A3A',
  }
} as const;

export const typography = {
  fontFamily: {
    sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
    display: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
  },
  fontSize: {
    xs: '12px',
    sm: '14px',
    base: '16px',
    lg: '18px',
    xl: '22px',
    '2xl': '28px',
    '3xl': '36px',
  },
  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  lineHeight: {
    tight: 1.2,
    snug: 1.3,
    normal: 1.4,
    relaxed: 1.5,
  },
} as const;

export const spacing = {
  0: '0px',
  1: '4px',
  2: '8px',
  3: '12px',
  4: '16px',
  5: '20px',
  6: '24px',
  8: '32px',
  10: '40px',
  12: '48px',
  16: '64px',
} as const;

export const borderRadius = {
  none: '0px',
  sm: '4px',
  md: '8px',
  lg: '12px',
  xl: '16px',
  '2xl': '24px',
  full: '9999px',
} as const;

export const shadows = {
  none: 'none',
  flat: '0 0 0 rgba(0,0,0,0)',
  raised: '0 2px 8px rgba(0,0,0,0.06)',
  floating: '0 8px 24px rgba(0,0,0,0.12)',
  overlay: '0 16px 48px rgba(0,0,0,0.16)',
} as const;

export const transitions = {
  fast: '150ms ease',
  normal: '250ms ease',
  slow: '350ms ease',
  spring: '500ms cubic-bezier(0.34, 1.56, 0.64, 1)',
} as const;

export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
} as const;

// Animation keyframes for CSS-in-JS
export const keyframes = {
  fadeIn: `
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
  `,
  fadeInUp: `
    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `,
  slideInRight: `
    @keyframes slideInRight {
      from {
        opacity: 0;
        transform: translateX(100%);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }
  `,
  slideInLeft: `
    @keyframes slideInLeft {
      from {
        opacity: 0;
        transform: translateX(-100%);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }
  `,
  pulse: `
    @keyframes pulse {
      0%, 100% {
        box-shadow: 0 0 0 0 rgba(13, 115, 119, 0.4);
      }
      50% {
        box-shadow: 0 0 0 8px rgba(13, 115, 119, 0);
      }
    }
  `,
  heartBeat: `
    @keyframes heartBeat {
      0%, 100% { transform: scale(1); }
      25% { transform: scale(1.1); }
      50% { transform: scale(1); }
      75% { transform: scale(1.1); }
    }
  `,
  confetti: `
    @keyframes confetti {
      0% {
        transform: translateY(0) rotate(0deg);
        opacity: 1;
      }
      100% {
        transform: translateY(-100px) rotate(720deg);
        opacity: 0;
      }
    }
  `,
  shimmer: `
    @keyframes shimmer {
      0% { background-position: -200px 0; }
      100% { background-position: calc(200px + 100%) 0; }
    }
  `,
  bounce: `
    @keyframes bounce {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-10px); }
    }
  `,
};

// ── Portal-specific accent themes ─────────────────────────────────

export const portalThemes = {
  seeker: {
    accent: '#E85A4F',
    accentGold: '#D4A056',
  },
  employer: {
    accent: '#2563EB',
    accentGold: '#8B5CF6',
  },
  trainer: {
    accent: '#059669',
    accentGold: '#D97706',
  },
} as const;

// CSS variable export for Tailwind/CSS
export const cssVariables = `
  :root {
    /* Primary Colors */
    --color-primary: ${colors.light.primary};
    --color-primary-light: ${colors.light.primaryLight};
    --color-primary-dark: ${colors.light.primaryDark};

    /* Accent Colors */
    --color-accent: ${colors.light.accent};
    --color-accent-gold: ${colors.light.accentGold};

    /* Neutral Colors */
    --color-neutral-900: ${colors.light.neutral900};
    --color-neutral-600: ${colors.light.neutral600};
    --color-neutral-400: ${colors.light.neutral400};
    --color-neutral-300: ${colors.light.neutral300};
    --color-neutral-200: ${colors.light.neutral200};
    --color-neutral-100: ${colors.light.neutral100};
    --color-neutral-50: ${colors.light.neutral50};
    --color-white: ${colors.light.white};

    /* Semantic Colors */
    --color-success: ${colors.light.success};
    --color-success-light: ${colors.light.successLight};
    --color-warning: ${colors.light.warning};
    --color-error: ${colors.light.error};

    /* Typography */
    --font-sans: ${typography.fontFamily.sans.join(', ')};

    /* Spacing */
    --spacing-base: 8px;

    /* Border Radius */
    --radius-card: ${borderRadius.lg};
    --radius-button: ${borderRadius.md};
    --radius-pill: ${borderRadius.full};

    /* Shadows */
    --shadow-raised: ${shadows.raised};
    --shadow-floating: ${shadows.floating};

    /* Transitions */
    --transition-fast: ${transitions.fast};
    --transition-normal: ${transitions.normal};
  }

  [data-theme="dark"] {
    --color-primary: ${colors.dark.primary};
    --color-primary-light: ${colors.dark.primaryLight};
    --color-primary-dark: ${colors.dark.primaryDark};
    --color-accent: ${colors.dark.accent};
    --color-accent-gold: ${colors.dark.accentGold};
    --color-neutral-900: ${colors.dark.neutral900};
    --color-neutral-600: ${colors.dark.neutral600};
    --color-neutral-400: ${colors.dark.neutral400};
    --color-neutral-300: ${colors.dark.neutral300};
    --color-neutral-200: ${colors.dark.neutral200};
    --color-neutral-100: ${colors.dark.neutral100};
    --color-neutral-50: ${colors.dark.neutral50};
    --color-white: ${colors.dark.white};
    --color-success: ${colors.dark.success};
    --color-success-light: ${colors.dark.successLight};
    --color-warning: ${colors.dark.warning};
    --color-error: ${colors.dark.error};
  }

  /* Portal-specific accent overrides */
  [data-portal="employer"] {
    --color-accent: ${portalThemes.employer.accent};
    --color-accent-gold: ${portalThemes.employer.accentGold};
  }
  [data-portal="trainer"] {
    --color-accent: ${portalThemes.trainer.accent};
    --color-accent-gold: ${portalThemes.trainer.accentGold};
  }
`;
