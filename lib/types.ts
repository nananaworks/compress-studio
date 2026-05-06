export type FileStatus = 'pending' | 'compressing' | 'done' | 'error';

export type QualityLevel = 'high' | 'standard' | 'extreme';

export interface CompressFile {
  id: string;
  file: File;
  name: string;
  type: string;
  originalSize: number;
  compressedSize?: number;
  compressedBlob?: Blob;
  status: FileStatus;
  errorMessage?: string;
}

export const ACCEPTED_TYPES: Record<string, string[]> = {
  'application/pdf': ['.pdf'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/gif': ['.gif'],
};

export const MAX_FILE_SIZE = 50 * 1024 * 1024;
