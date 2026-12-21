'use client';

import { useLocale, useTranslations } from 'next-intl';
import { is_sigpig_join_available } from '@/util/constants';
import { formatIsoDateForLocale } from '@/util/date';
import styles from './AdmissionIndicator.module.css';

export default function AdmissionIndicator({
  status,
  admission,
  recruitmentDeadline = '',
  currentSeoulDate,
  deadlineStatus,
  onRetryDeadline,
  showRecruitmentDeadline = true,
  variant = 'detail',
}: {
  status: string;
  admission: string;
  recruitmentDeadline?: string;
  currentSeoulDate: string;
  deadlineStatus: 'loading' | 'loaded' | 'error';
  onRetryDeadline?: () => void;
  showRecruitmentDeadline?: boolean;
  variant?: 'list' | 'detail';
}) {
  const locale = useLocale();
  const t = useTranslations('Ig');
  const normalizedAdmission = admission.toLowerCase();
  const normalizedStatus = status.toLowerCase();
  const needsDeadline =
    normalizedAdmission === 'during_recruiting' && normalizedStatus === 'recruiting';
  const deadlinePending = needsDeadline && deadlineStatus !== 'loaded';
  const isAvailable =
    !deadlinePending &&
    is_sigpig_join_available(status, admission, recruitmentDeadline, currentSeoulDate);
  const label = deadlinePending
    ? deadlineStatus === 'error'
      ? t('recruitmentDeadlineReadError')
      : t('recruitmentDeadlineChecking')
    : normalizedAdmission === 'never'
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
    showRecruitmentDeadline && needsDeadline && isAvailable && recruitmentDeadline.trim()
      ? formatIsoDateForLocale(recruitmentDeadline, locale)
      : '';

  return (
    <span className={`${styles.indicator} ${styles[variant]}`}>
      <span>{label}</span>
      <span className={`${styles.dot} ${dotClassName}`} aria-hidden="true" />
      {deadlinePending && deadlineStatus === 'error' && onRetryDeadline ? (
        <button type="button" className={styles.retry} onClick={onRetryDeadline}>
          {t('recruitmentDeadlineRetry')}
        </button>
      ) : null}
      {localizedDeadline ? (
        <span>{t('recruitmentDeadline', { date: localizedDeadline })}</span>
      ) : null}
    </span>
  );
}
