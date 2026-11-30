'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import styles from './Not-found.module.css';

export default function NotFound() {
  const t = useTranslations('NotFound');

  useEffect(() => {
    const prevHtml = document.documentElement.style.overflowY;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflowY = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflowY = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, []);

  const goBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = '/';
    }
  };

  return (
    <main className={styles.NF_Root}>
      <div className={styles.NF_Backdrop} aria-hidden="true" />
      <section className={styles.NF_Card} role="group" aria-labelledby="nf-title">
        <div className={styles.NF_Badge} aria-hidden="true">
          404
        </div>
        <h1 id="nf-title" className={styles.NF_Title}>
          {t('title')}
        </h1>
        <p className={styles.NF_Desc}>{t('description')}</p>
        <div className={styles.NF_Actions}>
          <button className={`${styles.NF_Button} ${styles.NF_Secondary}`} onClick={goBack}>
            ← {t('back')}
          </button>
          <Link className={styles.NF_Button} href="/" prefetch>
            {t('home')}
          </Link>
        </div>
      </section>
    </main>
  );
}
