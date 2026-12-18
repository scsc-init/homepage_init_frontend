'use client';

import { useLocale, useTranslations } from 'next-intl';
import { is_sigpig_join_available } from '@/util/constants';
import { formatIsoDateForLocale } from '@/util/date';
import styles from './AdmissionIndicator.module.css';

export default function AdmissionIndicator({
  status,
  admission,
  recruitmentDeadline = '',
  showRecruitmentDeadline = true,
  variant = 'detail',
}: {
  status: string;
  admission: string;
  recruitmentDeadline?: string;
  showRecruitmentDeadline?: boolean;
  variant?: 'list' | 'detail';
}) {
  const locale = useLocale();
  const t = useTranslations('Ig');
  const isAvailable = is_sigpig_join_available(status, admission, recruitmentDeadline);
  const normalizedAdmission = admission.toLowerCase();
  const label =
    normalizedAdmission === 'never'
      ? t('joinNeverLabel')
      : normalizedAdmission === 'always' && isAvailable
        ? t('joinAlwaysLabel')
        : normalizedAdmission === 'during_recruiting' && isAvailable
          ? t('joinRecruitingLabel')
          : t('joinUnavailableLabel');
  const dotClassName =
    normalizedAdmission === 'always' && isAvailable
      ? styles.always
      : normalizedAdmission === 'during_recruiting' && isAvailable
        ? styles.recruiting
        : styles.closed;
  const localizedDeadline =
    showRecruitmentDeadline &&
    normalizedAdmission === 'during_recruiting' &&
    isAvailable &&
    recruitmentDeadline.trim()
      ? formatIsoDateForLocale(recruitmentDeadline, locale)
      : '';

  return (
    <span className={`${styles.indicator} ${styles[variant]}`}>
      <span>{label}</span>
      <span className={`${styles.dot} ${dotClassName}`} aria-hidden="true" />
      {localizedDeadline ? (
        <span>{t('recruitmentDeadline', { date: localizedDeadline })}</span>
      ) : null}
    </span>
  );
}
