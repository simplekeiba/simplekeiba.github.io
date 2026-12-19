import type { ImageMetadata } from 'astro';
import mainPhoto1 from '../assets/prize-main-1.jpg';
import mainPhoto2 from '../assets/prize-main-2.jpg';
import mainPhoto3 from '../assets/prize-main-3.jpg';
import last3Photo1 from '../assets/prize-last3-1.webp';
import last3Photo2 from '../assets/prize-last3-2.webp';
import last3Photo3 from '../assets/prize-last3-3.webp';

/**
 * 予想企画の景品（docs/spec.md §4.8.2）。
 * 景品の情報はここに集め、各ページはここから読む。
 * 未確定の項目は null にしておくと、ページ上に {{TODO}} が出る。
 */
export interface Prize {
  /** 「本戦 優勝」などの賞の名前 */
  award: string;
  /** 対象の人数 */
  winners: number;
  /** 景品の名前 */
  name: string | null;
  /** 一言の説明。無ければ出さない */
  description: string | null;
  /** 写真。先頭が大きく表示される */
  photos: { src: ImageMetadata; alt: string }[];
  /**
   * 写真の収め方。cover は枠いっぱいに切り取る、contain は切り取らずに全体を見せる。
   * 文字の入った画像は切り取ると読めなくなるため contain にする
   */
  photoFit?: 'cover' | 'contain';
}

export const PRIZES: Prize[] = [
  {
    award: '本戦 優勝',
    winners: 1,
    name: 'ベストエクスタシートゥナイト（通称BET）フィギュア',
    description: 'SENSE PADDOCK オリジナル',
    photos: [
      { src: mainPhoto1, alt: 'BETのフィギュア。シンプルKEIBAのロゴの前に置いたところ' },
      { src: mainPhoto2, alt: 'BETのフィギュアを左側から見たところ' },
      { src: mainPhoto3, alt: 'BETのフィギュアを右側から見たところ' },
    ],
  },
  {
    award: 'ラスト3戦賞',
    winners: 1,
    name: 'ハンドメイドのパワーストーンブレスレット（オーシャンオーラ × ブラックオニキス）',
    description: '当選された方に手首のサイズを教えていただき、14cm〜19cmの間でお作りします。オリジナルステッカー同梱。',
    photoFit: 'contain',
    photos: [
      { src: last3Photo1, alt: 'オーシャンオーラとブラックオニキスのブレスレット。シンプルKEIBAのオリジナルステッカーと一緒に箱に入ったところ' },
      { src: last3Photo2, alt: 'ブレスレットの紹介画像。10mm玉で、サイズは16cm〜18cmが中心' },
      { src: last3Photo3, alt: '手首サイズの測り方。手首実寸14.5〜15.5cmなら16cm、15.5〜16.5cmなら17cm、16.5〜17.5cmなら18cm' },
    ],
  },
];

/** 当選者が連絡する公式Xのアカウント（@なし） */
export const PRIZE_CONTACT_X = 'keibasimple';

/** 当選者が公式XへDMする期限（docs/spec.md §4.8.2） */
export const PRIZE_CONTACT_DEADLINE = '2027年1月4日';
