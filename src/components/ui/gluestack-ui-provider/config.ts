import { vars } from 'nativewind';

// Raw color values - update these and they sync everywhere
export const colors = {
  light: {
    '--primary': '23 23 23',
    '--primary-foreground': '250 250 250',
    '--card': '255 255 255',
    '--secondary': '245 245 245',
    '--secondary-foreground': '23 23 23',
    '--background': '255 255 255',
    '--popover': '255 255 255',
    '--popover-foreground': '10 10 10',
    '--muted': '245 245 245',
    '--muted-foreground': '115 115 115',
    '--destructive': '231 0 11',
    '--foreground': '10 10 10',
    '--border': '229 229 229',
    '--input': '229 229 229',
    '--ring': '212 212 212',
    '--accent': '247 247 247',
    '--accent-foreground': '52 52 52',
  },
  dark: {
    // Vocal Trainer: single dark theme (see docs/piano-rifondazione.md, section 5)
    '--background': '14 19 37',
    '--foreground': '242 244 255',
    '--card': '23 30 54',
    '--popover': '23 30 54',
    '--popover-foreground': '242 244 255',
    '--secondary': '33 42 74',
    '--secondary-foreground': '242 244 255',
    '--muted': '33 42 74',
    '--muted-foreground': '169 179 211',
    '--accent': '33 42 74',
    '--accent-foreground': '242 244 255',
    '--primary': '142 209 255',
    '--primary-foreground': '14 19 37',
    '--destructive': '255 120 120',
    '--border': '43 53 88',
    '--input': '43 53 88',
    '--ring': '142 209 255',
  },
};

// Config for nativewind vars() - used by provider
export const config = {
  light: vars(colors.light),
  dark: vars(colors.dark),
};
