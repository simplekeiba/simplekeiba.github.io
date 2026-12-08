export const PLATFORM_LINKS = {
  spotify: 'https://open.spotify.com/show/2jZYIbF0ZLL7vgsR0RHUR7',
  apple: 'https://podcasts.apple.com/jp/podcast/id1734404201',
} as const;

export const YOUTUBE_URL = 'https://www.youtube.com/@SimpleKEIBA';
export const MEMBERSHIP_URL = 'https://note.com/keiba_podcast/membership';
export const MESSAGE_FORM_URL = 'https://forms.gle/gzB6HPzrPfmxv5Kq8';

/**
 * 予想王決定戦の応募フォーム。クリック計測（`src/lib/analytics.ts`）で応募導線を見分けるために使う。
 * `/yosouou/` 配下の各ページにも同じURLが直接書かれているため、変更時はそちらもあわせて直すこと。
 */
export const YOSOUOU_FORM_URL = 'https://forms.gle/1r71nxcxBe35zEVE7';
