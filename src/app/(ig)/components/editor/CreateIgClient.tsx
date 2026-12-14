'use client';

import { useTranslations } from 'next-intl';
import { fetchBackendClient } from '@/util/fetch/client';
import IgForm from '@/app/(ig)/components/editor/IgForm';
import SigTagManager, { createIgTag } from '@/app/(ig)/components/editor/SigTagManager';
import styles from '@/app/(ig)/components/editor/IgEditorPage.module.css';
import type { IgKind } from '@/app/(ig)/components/detail/types';
import type {
  AdmissionMode,
  IgFormValues,
  IgTag,
  PendingTag,
} from '@/app/(ig)/components/editor/types';
import { readError, readErrorDetail } from '@/app/(ig)/utils/readError';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { minExecutiveLevel } from '@/util/constants';
import { pushLoginWithRedirect } from '@/util/loginRedirect';
import { useMe } from '@/util/hooks/useMe';
import { sanitizeWebsites } from '@/util/websites';

type CreateIgClientProps = {
  kind: IgKind;
  scscGlobalStatus: string | null;
};

type ErrorWithStatus = Error & { status?: number };

const CREATE_CONFIG: Record<IgKind, { storageKey: string; routeBase: string; tags: string[] }> =
  {
    sig: {
      storageKey: 'sigForm',
      routeBase: '/sig',
      tags: ['SIG'],
    },
    'small-group': {
      storageKey: 'smallGroupForm',
      routeBase: '/small-group',
      tags: ['소모임'],
    },
    pig: {
      storageKey: 'pigForm',
      routeBase: '/pig',
      tags: ['PIG'],
    },
  };

// 학기 중(active)에는 모집 기간이 끝났으므로 '항상 가입 받기'가 아니면 아무도 가입할 수 없습니다.
const getDefaultRolling = (status: string | null): AdmissionMode =>
  status === 'active' ? 'always' : 'during_recruiting';

const shouldWarnRolling = (status: string | null, value: AdmissionMode) =>
  status === 'active' && value !== 'always';

async function registerPendingTag(
  tag: PendingTag,
  isExecutive: boolean,
  t: ReturnType<typeof useTranslations>,
) {
  const response = await createIgTag(tag, isExecutive);

  if (response.ok) return;

  if (response.status === 409) {
    const catalogResponse = await fetchBackendClient('/api/tags', { cache: 'no-store' });
    if (catalogResponse.ok) {
      const catalog = (await catalogResponse.json()) as IgTag[];
      const existing = catalog.find((entry) => entry.text === tag.text);
      if (existing && (isExecutive || !existing.is_major)) return;
    }
  }

  const detail = await readErrorDetail(response);
  throw Object.assign(new Error(detail ?? t('tags.createError')), {
    status: response.status,
  });
}

export default function CreateIgClient({ kind, scscGlobalStatus }: CreateIgClientProps) {
  const config = CREATE_CONFIG[kind];
  const t = useTranslations('Ig');
  const kindLabel = t(`kind.${kind}`);
  const router = useRouter();
  const { me: user, isLoading, isUnauthenticated } = useMe();
  const isExecutive = (user?.role ?? 0) >= minExecutiveLevel;
  const isFormSubmitted = useRef(false);
  const [submitting, setSubmitting] = useState(false);
  const [loadedStorageKey, setLoadedStorageKey] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { isDirty, errors },
  } = useForm<IgFormValues>({
    defaultValues: {
      title: '',
      description: '',
      editor: '',
      is_rolling_admission: getDefaultRolling(scscGlobalStatus),
      websites: [],
      should_extend: false,
      tagTexts: config.tags,
      pendingTags: [],
    },
  });

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(config.storageKey);
      if (saved) {
        const draft = JSON.parse(saved) as Partial<IgFormValues>;
        reset({
          pendingTags: [],
          ...draft,
          tagTexts: [...new Set([...config.tags, ...(draft.tagTexts ?? [])])],
        });
      }
    } catch {}
    setLoadedStorageKey(config.storageKey);
  }, [config, reset]);

  useEffect(() => {
    if (isLoading) return;
    if (isUnauthenticated || !user) {
      pushLoginWithRedirect(router);
    }
  }, [isLoading, isUnauthenticated, router, user]);

  const watched = watch();
  useEffect(() => {
    if (loadedStorageKey === config.storageKey && !isFormSubmitted.current) {
      sessionStorage.setItem(config.storageKey, JSON.stringify(watched));
    }
  }, [config.storageKey, loadedStorageKey, watched]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!isFormSubmitted.current && isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const onSubmit = async (data: IgFormValues) => {
    if (submitting || isFormSubmitted.current) return;

    if (!user) {
      alert(t('retryLater'));
      return;
    } else if (shouldWarnRolling(scscGlobalStatus, data.is_rolling_admission)) {
      if (!confirm(t('rollingWarning'))) {
        return;
      }
    } else if (!user.discord_id) {
      if (!confirm(t('discordWarning'))) {
        return;
      }
    }

    setSubmitting(true);

    try {
      for (const tag of data.pendingTags) {
        await registerPendingTag(tag, isExecutive, t);
      }

      const res = await fetchBackendClient('/api/sig/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: data.title,
          tags: [
            ...new Set([
              ...config.tags,
              ...data.tagTexts,
              ...data.pendingTags.map((tag) => tag.text),
            ]),
          ],
          description: data.description,
          content: data.editor,
          is_rolling_admission: data.is_rolling_admission,
          websites: sanitizeWebsites(data.websites),
        }),
      });

      if (res.status === 201) {
        isFormSubmitted.current = true;
        sessionStorage.removeItem(config.storageKey);
        alert(t('createSuccess', { kind: kindLabel }));
        router.push(config.routeBase);
        router.refresh();
      } else if (res.status === 401) {
        alert(t('loginRequired'));
        pushLoginWithRedirect(router);
      } else {
        alert(t('createFailure', { kind: kindLabel }) + (await readError(res)));
      }
    } catch (err) {
      if ((err as ErrorWithStatus)?.status === 401) {
        alert(t('loginRequired'));
        pushLoginWithRedirect(router);
      } else {
        alert((err instanceof Error && err.message) || t('networkError'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>{t('createHeading', { kind: kindLabel })}</h1>
          <p className={styles.subtitle}>{t('createSubtitle', { kind: kindLabel })}</p>
        </div>
        {loadedStorageKey === config.storageKey && (
          <IgForm
            kind={kind}
            register={register}
            control={control}
            handleSubmit={handleSubmit}
            onSubmit={onSubmit}
            editorKey={0}
            isCreate={true}
            errors={errors}
            submitDisabled={!user || submitting}
            afterFields={
              <Controller
                name="tagTexts"
                control={control}
                render={({ field }) => (
                  <SigTagManager
                    selectedTagTexts={field.value}
                    onSelectedTagTextsChange={field.onChange}
                    pendingTags={watched.pendingTags}
                    onPendingTagsChange={(tags) =>
                      setValue('pendingTags', tags, { shouldDirty: true })
                    }
                    lockedTagTexts={config.tags}
                    isExecutive={isExecutive}
                    disabled={!user || submitting}
                    targetLabel={kindLabel}
                  />
                )}
              />
            }
          />
        )}
      </div>
    </div>
  );
}
