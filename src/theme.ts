/** One blue, from navy to pale sky. */
export const colors = {
  navy: '#0a1f44',
  navyRaised: '#14346b',
  navyLine: '#2b5196',
  mist: '#e4edfa',
  tile: '#fafcff',
  ink: '#0a1f44',
  inkMuted: '#4c5f85',
  onNavy: '#eff5ff',
  onNavyMuted: '#a8bfe6',
  /** The accent on navy: buttons, selection, logo. */
  sky: '#62b5ff',
  /** The same accent on a light background. */
  blue: '#1f74e0',
} as const;

/** Loaded in App.tsx. Android needs one family name per weight. */
export const fonts = {
  display: 'BricolageGrotesque_800ExtraBold',
  title: 'BricolageGrotesque_700Bold',
  body: 'HankenGrotesk_500Medium',
  strong: 'HankenGrotesk_700Bold',
} as const;
