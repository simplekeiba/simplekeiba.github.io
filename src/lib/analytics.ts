/**
 * クリック・再生の計測（docs/spec.md §9）。
 *
 * - 送信先は GA4 の gtag()。gtag が定義されていない環境（開発サーバー・測定ID未設定）では何もしない
 * - 個々のリンクに onclick を書かず、document へのクリックを1か所で受けて遷移先URLから種類を判定する
 * - 設置位置は各リンクの `data-cta-location` 属性で区別する。付いていないリンクは `unlabeled` になる
 * - ここで記録できるのは「外部サービスへ遷移した」までで、再生・フォロー・入会の完了ではない
 */
import {
  PLATFORM_LINKS,
  MEMBERSHIP_URL,
  MESSAGE_FORM_URL,
  YOSOUOU_FORM_URL,
} from '../data/links';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

type EventParams = Record<string, string>;

export interface TrackedEvent {
  name: string;
  params: EventParams;
}

const sameUrl = (a: string, b: string) => a.replace(/\/$/, '') === b.replace(/\/$/, '');

/** 遷移先URLから計測イベントの種類を決める。計測対象外のリンクは null。 */
export function classifyLink(href: string): TrackedEvent | null {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  const host = url.hostname;

  if (host === new URL(PLATFORM_LINKS.spotify).hostname) {
    return { name: 'platform_click', params: { platform: 'spotify' } };
  }
  if (host === new URL(PLATFORM_LINKS.apple).hostname) {
    return { name: 'platform_click', params: { platform: 'apple' } };
  }
  if (url.href.startsWith(MEMBERSHIP_URL)) {
    return { name: 'membership_click', params: {} };
  }
  if (host.endsWith('youtube.com')) {
    return { name: 'youtube_click', params: {} };
  }
  if (sameUrl(url.href, YOSOUOU_FORM_URL)) {
    return { name: 'yosouou_form_click', params: {} };
  }
  if (sameUrl(url.href, MESSAGE_FORM_URL)) {
    return { name: 'message_form_click', params: {} };
  }
  if ((host === 'twitter.com' || host === 'x.com') && url.pathname.startsWith('/intent/')) {
    return { name: 'share_click', params: { method: 'x' } };
  }
  if (host === 'social-plugins.line.me') {
    return { name: 'share_click', params: { method: 'line' } };
  }
  return null;
}

/** エピソード個別ページ（`/episodes/ep-123/` や日付slug）か。一覧のページ番号（`/episodes/2/`）は除く。 */
export function episodeSlugFromPath(pathname: string): string | null {
  const match = pathname.match(/^\/episodes\/(ep-\d+|\d{4}-\d{2}-\d{2}(?:-\d+)?)\/?$/);
  return match ? match[1] : null;
}

function send(event: TrackedEvent) {
  if (typeof window.gtag !== 'function') return;
  window.gtag('event', event.name, { ...event.params, transport_type: 'beacon' });
}

const locationOf = (el: HTMLElement) => el.dataset.ctaLocation ?? 'unlabeled';

export function setupTracking() {
  document.addEventListener('click', (e) => {
    if (!(e.target instanceof Element)) return;

    const trailer = e.target.closest<HTMLElement>('[data-trailer-trigger]');
    if (trailer) {
      send({ name: 'trailer_play', params: { cta_location: locationOf(trailer) } });
      return;
    }

    const link = e.target.closest<HTMLAnchorElement>('a[href]');
    if (!link) return;
    const event = classifyLink(link.href);
    if (!event) return;
    send({ name: event.name, params: { ...event.params, cta_location: locationOf(link) } });
  });

  // メディアの ended はバブリングしないため、キャプチャで受ける
  document.addEventListener(
    'ended',
    (e) => {
      if (e.target instanceof HTMLVideoElement && e.target.matches('[data-trailer-video]')) {
        send({ name: 'trailer_complete', params: {} });
      }
    },
    true,
  );

  const slug = episodeSlugFromPath(window.location.pathname);
  if (slug) {
    send({ name: 'episode_page_view', params: { episode_slug: slug } });
  }
}
