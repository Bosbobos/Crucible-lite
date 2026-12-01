import {createContext} from 'react';

export type CodeRunResult = {
  ok: boolean;
  status: string;
  stdout: string;
  stderr: string;
  elapsed_ms: number;
  error_type?: string | null;
  error_message?: string;
};

export type SavedTheoryCodeBlock = {
  topic_id: string;
  material_kind: 'core' | 'theory';
  block_id: string;
  code: string;
  stdin_text: string;
  last_run: CodeRunResult | null;
  revision: number;
  created_at: string;
  updated_at: string;
};

export type SaveTheoryCodeInput = {
  topicId: string;
  materialKind: 'core' | 'theory';
  blockId: string;
  code: string;
  stdinText: string;
  lastRun: CodeRunResult | null;
};

export type TheoryCodeController = {
  blocks: SavedTheoryCodeBlock[];
  loading: boolean;
  error: string;
  find: (topicId: string, materialKind: 'core' | 'theory', blockId: string) => SavedTheoryCodeBlock | undefined;
  run: (code: string, stdinText: string, timeLimitMs?: number) => Promise<CodeRunResult>;
  save: (input: SaveTheoryCodeInput) => Promise<SavedTheoryCodeBlock>;
  reset: (topicId: string, materialKind: 'core' | 'theory', blockId: string) => Promise<void>;
  refresh: () => Promise<void>;
};

export const TheoryCodeContext = createContext<TheoryCodeController | null>(null);

export const TheoryMaterialContext = createContext<{
  topicId?: string;
  materialKind?: 'core' | 'theory';
}>({});
