import type { IgDetail } from '@/app/(ig)/components/detail/types';

export type SigPigTag = NonNullable<IgDetail['tags']>[number];

type SortableTag = { text?: string | null; is_major?: boolean | null };

export function sortSigPigTags<T extends SortableTag = SigPigTag>(
  tags: readonly T[] | null | undefined,
): T[] {
  return [...(Array.isArray(tags) ? tags : [])]
    .filter((tag) => tag?.text)
    .sort((a, b) => {
      if (!!a?.is_major !== !!b?.is_major) return a?.is_major ? -1 : 1;
      return String(a?.text ?? '').localeCompare(String(b?.text ?? ''), 'ko');
    });
}
