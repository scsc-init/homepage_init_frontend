'use client';

import { useTranslations } from 'next-intl';
import type { ChangeEvent } from 'react';
import { useEffect, useState } from 'react';
import * as AdminLayout from '@/app/executive/AdminLayout';
import { GROUP_RECRUITMENT_DEADLINE_KV_KEY } from '@/util/constants';
import { getKvClient, setKvClient } from '@/util/fetch/client-util';
import { parseIsoDate } from '@/util/date';

type LoadStatus = 'loading' | 'loaded' | 'error';

export default function RecruitmentDeadlinePanel() {
  const t = useTranslations('Executive');
  const [deadline, setDeadline] = useState('');
  const [loadStatus, setLoadStatus] = useState<LoadStatus>('loading');
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [hasUnrecognizedValue, setHasUnrecognizedValue] = useState(false);
  const [hasEdited, setHasEdited] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    getKvClient(GROUP_RECRUITMENT_DEADLINE_KV_KEY)
      .then((value) => {
        if (!isCurrent) return;
        const isValidDate = Boolean(parseIsoDate(value));
        setDeadline(isValidDate ? value : '');
        setHasUnrecognizedValue(Boolean(value) && !isValidDate);
        setHasEdited(false);
        setLoadStatus('loaded');
      })
      .catch(() => {
        if (isCurrent) setLoadStatus('error');
      });

    return () => {
      isCurrent = false;
    };
  }, [loadAttempt]);

  const saveDeadline = async () => {
    if (loadStatus !== 'loaded' || isSaving) return;
    if (deadline !== '' && !parseIsoDate(deadline)) {
      alert(t('recruitmentDeadlineInvalidInput'));
      return;
    }

    setIsSaving(true);
    try {
      const response = await setKvClient(GROUP_RECRUITMENT_DEADLINE_KV_KEY, deadline);
      if (response.ok) {
        setHasUnrecognizedValue(false);
        setHasEdited(false);
        alert(t('saveSucceeded'));
      } else if (response.status === 401 || response.status === 403) {
        alert(t('noEditPermission'));
      } else {
        alert(t('saveError'));
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : t('networkError');
      alert(t('saveFailedPrefix') + errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  const retryLoading = () => {
    setLoadStatus('loading');
    setLoadAttempt((attempt) => attempt + 1);
  };

  const isInputDisabled = loadStatus !== 'loaded' || isSaving;
  const isSaveDisabled = isInputDisabled || (hasUnrecognizedValue && !hasEdited);

  return (
    <AdminLayout.AdminSection>
      {loadStatus === 'loading' ? <div>{t('loading')}</div> : null}
      {loadStatus === 'error' ? (
        <div>
          <div role="alert">{t('recruitmentDeadlineLoadError')}</div>
          <AdminLayout.AdminButton type="button" onClick={retryLoading}>
            {t('retry')}
          </AdminLayout.AdminButton>
        </div>
      ) : null}
      {loadStatus === 'loaded' && hasUnrecognizedValue && !hasEdited ? (
        <div role="alert">{t('recruitmentDeadlineInvalidFormat')}</div>
      ) : null}
      <label htmlFor="group-recruitment-deadline" style={{ marginBottom: '0.5rem' }}>
        {t('recruitmentDeadlineDate')}
      </label>{' '}
      <AdminLayout.AdminInput
        id="group-recruitment-deadline"
        type="date"
        value={deadline}
        onChange={(event: ChangeEvent<HTMLInputElement>) => {
          setDeadline(event.target.value);
          setHasEdited(true);
        }}
        disabled={isInputDisabled}
      />{' '}
      <AdminLayout.AdminButton
        type="button"
        variant="secondary"
        onClick={() => {
          setDeadline('');
          setHasEdited(true);
        }}
        disabled={isInputDisabled}
      >
        {t('clear')}
      </AdminLayout.AdminButton>{' '}
      <AdminLayout.AdminButton type="button" onClick={saveDeadline} disabled={isSaveDisabled}>
        {t('save')}
      </AdminLayout.AdminButton>
    </AdminLayout.AdminSection>
  );
}
