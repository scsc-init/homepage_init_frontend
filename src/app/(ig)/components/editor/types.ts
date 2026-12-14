import type { IgDetail } from '@/app/(ig)/components/detail/types';

export type AdmissionMode = 'always' | 'during_recruiting' | 'never';

export type IgTag = NonNullable<IgDetail['tags']>[number];

/** 개설 폼에서 아직 서버에 생성되지 않은 새 태그 */
export type PendingTag = {
  text: string;
  is_major: boolean;
};

export type IgFormValues = {
  title: string;
  description: string;
  editor: string;
  is_rolling_admission: AdmissionMode;
  websites: { url: string }[];
  should_extend: boolean;
  tagTexts: string[];
  pendingTags: PendingTag[];
};

export type SigTagManagerHandle = {
  syncTags: () => Promise<void>;
};

export function isAdmissionMode(value: unknown): value is AdmissionMode {
  return value === 'always' || value === 'during_recruiting' || value === 'never';
}
