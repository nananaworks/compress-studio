import { Info } from 'lucide-react';

export function Notice() {
  return (
    <div className="rounded-xl bg-blue-50 p-4 text-xs text-blue-900 sm:text-sm">
      <div className="flex gap-2">
        <Info size={18} className="mt-0.5 shrink-0" />
        <ul className="space-y-1 leading-relaxed">
          <li>JPG / PNG はあなたのブラウザ内で処理されます（アップロードされません）。</li>
          <li>PDF / GIF はサーバー側で処理され、処理後すぐに削除されます（保存しません）。</li>
          <li>大容量ファイルは処理に時間がかかる場合があります。</li>
        </ul>
      </div>
    </div>
  );
}
