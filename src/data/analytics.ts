/**
 * Google アナリティクス 4（GA4）の測定ID（`G-` で始まる文字列）。
 *
 * null のままだと計測タグを一切出力しない（架空のIDを入れて外部へ送信しない）。
 * GA4 の管理画面「データストリーム」に表示される測定IDを設定すると、
 * 本番ビルドの全ページで計測が始まる。開発サーバーでは設定していても送信しない。
 */
export const GA_MEASUREMENT_ID: string | null = null; // {{TODO: GA4の測定ID}}
