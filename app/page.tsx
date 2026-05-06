'use client';

import { useCallback, useMemo, useState } from 'react';
import type { FileRejection } from 'react-dropzone';

import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { Dropzone } from '@/components/Dropzone';
import { QualitySelector } from '@/components/QualitySelector';
import { FileList } from '@/components/FileList';
import { ActionBar } from '@/components/ActionBar';
import { Notice } from '@/components/Notice';
import { ErrorBanner } from '@/components/ErrorBanner';
import { FreeLimitBanner } from '@/components/FreeLimitBanner';
import { PricingSection } from '@/components/PricingSection';

import { compressFile } from '@/lib/compress';
import { getPlan, DEFAULT_PLAN_ID } from '@/lib/plans';
import type { CompressFile, QualityLevel } from '@/lib/types';

function genId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function rejectionMessage(r: FileRejection): string {
  const code = r.errors[0]?.code;
  if (code === 'file-too-large') {
    return `${r.file.name}: ファイルサイズが大きすぎます`;
  }
  if (code === 'file-invalid-type') {
    return `${r.file.name}: 対応していないファイル形式です（PDF / JPG / PNG / GIF のみ）`;
  }
  if (code === 'too-many-files') {
    return `${r.file.name}: 同時アップロード数の上限に達しています`;
  }
  return `${r.file.name}: ${r.errors[0]?.message ?? '読み込めませんでした'}`;
}

export default function Page() {
  // The plan is the source of truth for limits. Wire it to auth/Stripe later
  // by replacing this with a server-rendered prop or a plan hook.
  const plan = useMemo(() => getPlan(DEFAULT_PLAN_ID), []);

  const [files, setFiles] = useState<CompressFile[]>([]);
  const [quality, setQuality] = useState<QualityLevel>('standard');
  const [isCompressing, setIsCompressing] = useState(false);
  const [errorMessages, setErrorMessages] = useState<string[]>([]);

  const hasFiles = files.length > 0;
  const hasCompressed = useMemo(() => files.some((f) => f.status === 'done'), [files]);

  const handleAdd = useCallback((accepted: File[]) => {
    setFiles((prev) => [
      ...prev,
      ...accepted.map<CompressFile>((file) => ({
        id: genId(),
        file,
        name: file.name,
        type: file.type,
        originalSize: file.size,
        status: 'pending',
      })),
    ]);
  }, []);

  const handleReject = useCallback((rejections: FileRejection[]) => {
    setErrorMessages(rejections.map(rejectionMessage));
  }, []);

  const handleRemove = useCallback((id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const handleClear = useCallback(() => {
    setFiles([]);
    setErrorMessages([]);
  }, []);

  const handleDownload = useCallback((target: CompressFile) => {
    if (!target.compressedBlob) return;
    downloadBlob(target.compressedBlob, `compressed-${target.name}`);
  }, []);

  const compressOne = async (item: CompressFile, currentQuality: QualityLevel) => {
    setFiles((prev) =>
      prev.map((f) =>
        f.id === item.id ? { ...f, status: 'compressing', errorMessage: undefined } : f
      )
    );
    try {
      const blob = await compressFile(item.file, currentQuality);
      setFiles((prev) =>
        prev.map((f) =>
          f.id === item.id
            ? {
                ...f,
                status: 'done',
                compressedBlob: blob,
                compressedSize: blob.size,
              }
            : f
        )
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : '圧縮に失敗しました';
      setFiles((prev) =>
        prev.map((f) =>
          f.id === item.id ? { ...f, status: 'error', errorMessage: message } : f
        )
      );
    }
  };

  const handleCompressAll = async () => {
    if (isCompressing) return;
    setIsCompressing(true);
    try {
      const targets = files.filter(
        (f) => f.status === 'pending' || f.status === 'error'
      );
      for (const t of targets) {
        await compressOne(t, quality);
      }
    } finally {
      setIsCompressing(false);
    }
  };

  const handleDownloadAll = () => {
    files.forEach((f) => {
      if (f.compressedBlob) {
        downloadBlob(f.compressedBlob, `compressed-${f.name}`);
      }
    });
  };

  const handleUpgradeClick = () => {
    if (typeof window !== 'undefined') {
      const el = document.getElementById('pricing');
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header plan={plan} />
      <main>
        <Hero />
        <div className="mx-auto max-w-4xl space-y-6 px-4 pb-8 sm:px-6">
          <FreeLimitBanner plan={plan} onUpgrade={handleUpgradeClick} />
          <Dropzone
            onAdd={handleAdd}
            onReject={handleReject}
            maxFileSize={plan.maxFileSizeBytes}
            maxFiles={plan.maxFilesPerRequest}
            currentCount={files.length}
          />
          <ErrorBanner messages={errorMessages} onClose={() => setErrorMessages([])} />
          <QualitySelector
            value={quality}
            onChange={setQuality}
            disabled={isCompressing}
          />
          <ActionBar
            hasFiles={hasFiles}
            hasCompressed={hasCompressed}
            isCompressing={isCompressing}
            onCompressAll={handleCompressAll}
            onDownloadAll={handleDownloadAll}
          />
          <FileList
            files={files}
            onRemove={handleRemove}
            onDownload={handleDownload}
            onClear={handleClear}
          />
          <Notice />
        </div>

        <PricingSection />
      </main>
      <footer className="border-t border-gray-100 bg-white py-6 text-center text-xs text-gray-400">
        © {new Date().getFullYear()} Compress Studio
      </footer>
    </div>
  );
}
