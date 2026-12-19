import { defineRouting } from 'next-intl/routing';

const isDevelopment = process.env.NODE_ENV === 'development';
const baseDomain = isDevelopment ? 'localhost:3000' : 'scsc.dev';
const devLocale = isDevelopment ? process.env.NEXT_PUBLIC_I18N_DEV_LOCALE : undefined;
const defaultLocale =
  devLocale === 'en-US' ||
  devLocale === 'ru-RU' ||
  devLocale === 'ja-JP' ||
  devLocale === 'de-DE' ||
  devLocale === 'zh-CN' ||
  devLocale === 'zh-TW'
    ? devLocale
    : 'ko-KR';

export const routing = defineRouting({
  locales: ['ko-KR', 'en-US', 'ru-RU', 'ja-JP', 'de-DE', 'zh-CN', 'zh-TW'],
  defaultLocale,
  localePrefix: 'never',
  domains:
    defaultLocale === 'ko-KR'
      ? [
          { domain: baseDomain, defaultLocale, locales: [defaultLocale] },
          { domain: `en.${baseDomain}`, defaultLocale: 'en-US', locales: ['en-US'] },
          { domain: `ru.${baseDomain}`, defaultLocale: 'ru-RU', locales: ['ru-RU'] },
          { domain: `ja.${baseDomain}`, defaultLocale: 'ja-JP', locales: ['ja-JP'] },
          { domain: `de.${baseDomain}`, defaultLocale: 'de-DE', locales: ['de-DE'] },
          { domain: `zh.${baseDomain}`, defaultLocale: 'zh-CN', locales: ['zh-CN'] },
          { domain: `zh-tw.${baseDomain}`, defaultLocale: 'zh-TW', locales: ['zh-TW'] },
        ]
      : [{ domain: baseDomain, defaultLocale, locales: [defaultLocale] }],
});
