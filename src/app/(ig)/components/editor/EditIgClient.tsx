'use client';

import { useTranslations } from 'next-intl';
import { fetchBackendClient } from '@/util/fetch/client';
import IgForm from '@/app/(ig)/components/editor/IgForm';
import SigTagManager from '@/app/(ig)/components/editor/SigTagManager';
import styles from '@/app/(ig)/components/editor/IgEditorPage.module.css';
import type { IgDetail, IgKind } from '@/app/(ig)/components/detail/types';
import type { IgFormValues, SigTagManagerHandle } from '@/app/(ig)/components/editor/types';
import { isAdmissionMode } from '@/app/(ig)/components/editor/types';
import { readError } from '@/app/(ig)/utils/readError';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { minExecutiveLevel } from '@/util/constants';
import { pushLoginWithRedirect } from '@/util/loginRedirect';
import { useMe } from '@/util/hooks/useMe';
import { mapWebsitesForForm, sanitizeWebsites } from '@/util/websites';

type EditIgClientProps = {
  kind: IgKind;
  itemId: string;
  item: IgDetail;
  article: { content: string };
};

const EDIT_CONFIG: Record<IgKind, { routeBase: string }> = {
  sig: {
    routeBase: '/sig',
  },
  'small-group': {
    routeBase: '/small-group',
  },
  pig: {
    routeBase: '/pig',
  },
};

function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

function generateDefaultForms(item: IgDetail, article: { content: string }): IgFormValues {
  return {
    title: item?.title ?? '',
    description: item?.description ?? '',
    editor: article?.content ?? '',
    should_extend: item?.should_extend ?? false,
    is_rolling_admission: isAdmissionMode(item?.is_rolling_admission)
      ? item.is_rolling_admission
      : 'during_recruiting',
    websites:
      item && Array.isArray(item.websites) && item.websites.length > 0
        ? mapWebsitesForForm(item.websites)
        : [{ url: '' }],
    tagTexts: [],
    pendingTags: [],
  };
}

export default function EditIgClient({ kind, itemId, item, article }: EditIgClientProps) {
  const config = EDIT_CONFIG[kind];
  const t = useTranslations('Ig');
  const kindLabel = t(`kind.${kind}`);
  const { me, isLoading, isUnauthenticated } = useMe();
  const router = useRouter();
  const isFormSubmitted = useRef(false);
  const tagManagerRef = useRef<SigTagManagerHandle>(null);
  const [submitting, setSubmitting] = useState(false);
  const mounted = useMounted();
  const [editorKey, setEditorKey] = useState(0);
  const isExecutive = (me?.role ?? 0) >= minExecutiveLevel;

  useEffect(() => {
    if (isUnauthenticated) pushLoginWithRedirect(router);
  }, [isUnauthenticated, router]);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { isDirty, errors },
  } = useForm<IgFormValues>({
    defaultValues: generateDefaultForms(item, article),
  });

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

  useEffect(() => {
    if (item && article && mounted && !isDirty) {
      reset(generateDefaultForms(item, article));
      setEditorKey((key) => key + 1);
    }
  }, [item, article, mounted, isDirty, reset]);

  const onSubmit = async (data: IgFormValues) => {
    if (submitting) return;

    if (!me) {
      alert(t('retryLater'));
      return;
    } else if (!me.discord_id) {
      if (!confirm(t('discordWarning'))) {
        return;
      }
    }
    setSubmitting(true);

    try {
      const endpoint = isExecutive
        ? `/api/sig/${itemId}/update/executive`
        : `/api/sig/${itemId}/update`;

      const res = await fetchBackendClient(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: data.title,
          description: data.description,
          content: data.editor,
          should_extend: data.should_extend,
          is_rolling_admission: data.is_rolling_admission,
          websites: sanitizeWebsites(data.websites),
        }),
      });

      if (res.status === 204) {
        await tagManagerRef.current?.syncTags();
        isFormSubmitted.current = true;
        alert(t('editSuccess', { kind: kindLabel }));
        router.push(`${config.routeBase}/${itemId}`);
        router.refresh();
      } else if (res.status === 401) {
        alert(t('loginRequired'));
        pushLoginWithRedirect(router);
      } else {
        alert(t('editFailure', { kind: kindLabel }) + (await readError(res)));
      }
    } catch (err) {
      alert((err instanceof Error && err.message) || t('networkError'));
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading || isUnauthenticated || !me) return null;

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>{t('editHeading', { kind: kindLabel })}</h1>
        </div>
        <IgForm
          kind={kind}
          register={register}
          control={control}
          handleSubmit={handleSubmit}
          onSubmit={onSubmit}
          editorKey={editorKey}
          isCreate={false}
          errors={errors}
          afterFields={
            <SigTagManager
              ref={tagManagerRef}
              sigId={itemId}
              initialTags={item?.tags}
              isExecutive={isExecutive}
              disabled={submitting}
              targetLabel={kindLabel}
            />
          }
        />
      </div>
    </div>
  );
}
