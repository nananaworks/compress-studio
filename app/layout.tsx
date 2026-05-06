import './globals.css';
import type { Metadata, Viewport } from 'next';

export const metadata: Metadata = {
  title: 'Compress Studio - PDF・画像ファイルをかんたん圧縮',
  description:
    'PDF、JPG、PNG、GIF をブラウザ上で手軽に軽量化できます。ドラッグ&ドロップで簡単に使えるオンライン圧縮ツール。',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#2563eb',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
