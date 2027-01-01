export const ADSTERRA_UNITS = {
  popunder: {
    id: 'adsterra-popunder',
    src: 'https://abscloud.org/1/ce14e72078e6224fe4b3a5cb5384e34f',
  },
  socialBar: {
    id: 'adsterra-social-bar',
    src: 'https://bauval.org/14/339d2366661ff50c3f72d8caec62eaf3',
  },
  nativeBanner: {
    id: 'adsterra-native-banner',
    src: 'https://bauval.org/21/eeccb288fcaaea54daf81883a31f1be2',
    containerId: 'container-eeccb288fcaaea54daf81883a31f1be2',
  },
  banner320x50: {
    id: 'adsterra-banner-320x50',
    key: '03327d71384d231857d9bb9f2d794d33',
    src: 'https://bauval.org/22/03327d71384d231857d9bb9f2d794d33',
    format: 'iframe' as const,
    width: 320,
    height: 50,
  },
} as const;

export function isPrivateRoute(pathname: string): boolean {
  const normalized = pathname.toLowerCase();
  return normalized === '/admin' || normalized.startsWith('/admin/');
}
