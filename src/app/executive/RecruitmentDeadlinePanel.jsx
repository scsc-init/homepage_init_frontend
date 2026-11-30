'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import * as AdminLayout from '@/app/executive/AdminLayout';
import { GROUP_RECRUITMENT_DEADLINE_KV_KEY } from '@/util/constants';
import { getKvClient, setKvClient } from '@/util/fetch/client-util';
import { parseIsoDate } from '@/util/date';

export default function RecruitmentDeadlinePanel() {
  const t = useTranslations('Executive');
  const [deadline, setDeadline] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    getKvClient(GROUP_RECRUITMENT_DEADLINE_KV_KEY)
      .then((value) => {
        if (isCurrent) setDeadline(parseIsoDate(value) ? value : '');
      })
      .catch(() => {
        if (isCurrent) setDeadline('');
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  const saveDeadline = async () => {
    setIsSaving(true);
    try {
      const response = await setKvClient(GROUP_RECRUITMENT_DEADLINE_KV_KEY, deadline);
      if (response.ok) alert(t('saveSucceeded'));
      else if (response.status === 401 || response.status === 403) alert(t('noEditPermission'));
      else alert(t('saveError'));
    } catch (error) {
      alert(t('saveFailedPrefix') + (error?.message || t('networkError')));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AdminLayout.AdminSection>
      <label htmlFor="group-recruitment-deadline" style={{ marginBottom: '0.5rem' }}>
        {t('recruitmentDeadlineDate')}
      </label>{' '}
      <AdminLayout.AdminInput
        id="group-recruitment-deadline"
        type="date"
        value={deadline}
        onChange={(event) => setDeadline(event.target.value)}
        disabled={isLoading || isSaving}
      />{' '}
      <AdminLayout.AdminButton onClick={saveDeadline} disabled={isLoading || isSaving}>
        {t('save')}
      </AdminLayout.AdminButton>
    </AdminLayout.AdminSection>
  );
}
