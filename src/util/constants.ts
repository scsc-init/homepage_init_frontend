// @/util/constants.ts

import { isIsoDatePast } from '@/util/date';

/**
 * @file 변경 가능성이 있는 변수들과 설명을 모아둔 파일입니다.
 * @description 유지보수 시 반드시 이 파일에서 수정하세요.
 */

/**
 * 관리자의 최소 권한 레벨입니다.
 * - BE의 role level과 name을 관리할 때, 관리자는 반드시 이 값 **이상**의 권한을,
 *   비관리자는 이 값 **미만**의 권한을 가져야 합니다.
 * - 헤더에서 '운영진 페이지' 표시 여부를 결정하는 데 사용됩니다.
 */
export const minExecutiveLevel = 500;
/** 졸업생 권한 레벨 값입니다. 내 정보 수정 페이지에서 사용됩니다. */
export const oldboyLevel = 400;
export const GROUP_RECRUITMENT_DEADLINE_KV_KEY = 'group-recruitment-deadline';

export type RoleMap = Record<number, { english: string; korean: string }>;

export const ROLE_MAP: RoleMap = {
  0: { english: 'lowest', korean: '최저권한' },
  100: { english: 'dormant', korean: '휴회원' },
  200: { english: 'newcomer', korean: '준회원' },
  300: { english: 'member', korean: '정회원' },
  350: { english: 'external', korean: '외부회원' },
  400: { english: 'oldboy', korean: '졸업생' },
  500: { english: 'executive', korean: '운영진' },
  1000: { english: 'president', korean: '회장' },
};

export const roleKorean = (role: number): string => ROLE_MAP[role]?.korean ?? String(role);
export const roleEnglish = (role: number): string => ROLE_MAP[role]?.english ?? 'member';

export const ROLE_OPTIONS: { level: number; english: string; korean: string }[] =
  Object.entries(ROLE_MAP)
    .map(([level, value]) => ({ level: Number(level), ...value }))
    .sort((a, b) => b.level - a.level);

/**
 * 학기 숫자에 대응되는 학기 표시값입니다.
 */
export const SEMESTER_MAP: Record<number, string> = { 1: '1', 2: '여름', 3: '2', 4: '겨울' };

export const STATUS_MAP: Record<string, string> = {
  inactive: '비활성',
  recruiting: '모집중',
  active: '활동중',
};

/**
 * 회칙 마크다운 문서 링크입니다.
 */
export const RULES_MARKDOWN_LINK =
  'https://raw.githubusercontent.com/scsc-init/homepage_init/master/%ED%9A%8C%EC%B9%99.md';

/**
 * 지원금 신청 가이드라인 문서 링크입니다.
 */
export const FUND_APPLY_GUIDELINE_LINK =
  'https://github.com/scsc-init/homepage_init/blob/master/%EC%9A%B4%EC%98%81%EB%B0%A9%EC%B9%A8/B_SCSC_%EC%A7%80%EC%9B%90%EA%B8%88_%EC%9A%B4%EC%98%81%EB%B0%A9%EC%B9%A8_%EB%B0%8F_%EC%8B%A0%EC%B2%AD%EC%A0%88%EC%B0%A8_%EC%84%B8%EC%B9%99.md';

export interface HeaderMenuItem {
  label: string;
  /**
   * 지정 시, messages의 해당 컴포넌트 menu.{labelKey} 번역문이 label 대신 표시됩니다.
   */
  labelKey?: string;
  url: string;
  prefetch?: boolean;
}

export interface HeaderMenuSection {
  title: string;
  titleKey?: string;
  items: HeaderMenuItem[];
}

/**
 * 헤더에 들어가는 네비게이션 정보입니다.
 */
export const headerMenuData: HeaderMenuSection[] = [
  {
    title: 'About us',
    titleKey: 'about',
    items: [
      { label: 'SCSC', labelKey: 'scsc', url: '/about' },
      { label: 'Welcome Guide', labelKey: 'welcome', url: '/about/welcome' },
      { label: 'Rules', labelKey: 'rules', url: '/about/rules' },
    ],
  },
  {
    title: 'Board',
    titleKey: 'board',
    items: [
      { label: 'Project Archives', labelKey: 'projects', url: '/board/3' },
      { label: 'Album', labelKey: 'album', url: '/board/4' },
      { label: 'Notice', labelKey: 'notice', url: '/board/5' },
      { label: 'Files', labelKey: 'files', url: '/board/7' },
    ],
  },
  {
    title: 'SIG/PIG',
    titleKey: 'sigPig',
    items: [
      { label: 'SIG', labelKey: 'sig', url: '/sig' },
      { label: '소모임', labelKey: 'smallGroup', url: '/small-group' },
      { label: 'PIG', labelKey: 'pig', url: '/pig' },
    ],
  },
  {
    title: 'Contact',
    titleKey: 'contact',
    items: [
      { label: 'Contact Us!', labelKey: 'contactUs', url: '/us/contact' },
      {
        label: 'Fund Apply',
        labelKey: 'fundApply',
        url: '/us/fund-apply/create',
        prefetch: false,
      },
    ],
  },
];

/**
 * 푸터에 표시되는 페이지 정보입니다.
 */
export const footerMenuData: HeaderMenuItem[] = [
  { label: 'Executives', labelKey: 'executives', url: '/about/executives' },
  { label: 'Developers', labelKey: 'developers', url: '/about/developers' },
];

export interface FooterLogoItem {
  href: string;
  src: string;
  alt: string;
  /**
   * 지정 시, 런타임에 해당 KV의 값으로 href가 덮어씌워집니다.
   * Footer 컴포넌트에서 처리됩니다.
   */
  hrefKvKey?: string;
}

/**
 * 푸터에 표시되는 로고 정보입니다. 순서대로 푸터에 표시됩니다. 현재 사용되지 않는 로고는 코멘트 처리되어있습니다.
 */
export const footerLogoData: FooterLogoItem[] = [
  {
    href: 'mailto:scsc.snu@gmail.com',
    src: '/vectors/mail.svg',
    alt: 'Mail',
  },
  {
    href: '',
    hrefKvKey: 'TEXT_DISCORD_INVITE_LINK',
    src: '/vectors/discord.svg',
    alt: 'Discord',
  },
  {
    href: 'https://github.com/SNU-SCSC',
    src: '/vectors/github.svg',
    alt: 'GitHub',
  },
  {
    href: 'https://www.instagram.com/scsc_snu/?hl=ko',
    src: '/vectors/instagram.svg',
    alt: 'Instagram',
  },
  // {
  //   href: "https://www.facebook.com/scscian/",
  //   src: "/vectors/facebook.svg",
  //   alt: "Facebook",
  // },
];

/**
 * 푸터가 표시되지 않는 라우트의 리스트입니다.
 */
export const hideFooterRoutes: string[] = ['/us/login', '/signup', '/about/my-page'];

/**
 * 시그/피그 가입 가능 여부를 반환합니다.
 *
 * @param status - sig/pig status
 * @param is_rolling_admission - sig/pig is_rolling_admission
 * @param recruitmentDeadline - 전역 모집 마감일(optional) (YYYY-MM-DD 형식)
 * @returns 가입 가능 여부
 */
export function is_sigpig_join_available(
  status: string,
  is_rolling_admission: string,
  recruitmentDeadline = '',
  currentSeoulDate?: string,
): boolean {
  const s = String(status).toLowerCase();
  const r = String(is_rolling_admission).toLowerCase();

  if (r === 'never') return false;

  if (r === 'always') {
    return s === 'recruiting' || s === 'active';
  }

  if (r === 'during_recruiting') {
    return s === 'recruiting' && !isIsoDatePast(recruitmentDeadline, currentSeoulDate);
  }

  return false;
}

/**
 * PIG 가입 조건의 세 가지 경우를 정의한 설정입니다.
 */
export const PIG_ADMISSION_LABEL_MAP: Record<string, string> = {
  always: '항상 가입 받기',
  during_recruiting: 'PIG 가입 기간에만 가입 받기',
  never: '항상 가입 받지 않기',
};

/**
 * SIG 가입 조건의 세 가지 경우를 정의한 설정입니다.
 */
export const SIG_ADMISSION_LABEL_MAP: Record<string, string> = {
  always: '항상 가입 받기',
  during_recruiting: 'SIG 가입 기간에만 가입 받기',
  never: '항상 가입 받지 않기',
};

export const SMALL_GROUP_ADMISSION_LABEL_MAP: Record<string, string> = {
  ...SIG_ADMISSION_LABEL_MAP,
  during_recruiting: '소모임 가입 기간에만 가입 받기',
};

/*
 * 전체적인 색상 정의와 관련된 설정입니다.
 * 반드시 @/styles/theme.css와 함께 수정해야 합니다.
 */
export const COLORS = {
  primary: 'var(--color-primary)',
  primaryHover: 'var(--color-primary-hover)',
  textHeading: 'var(--color-text-heading)',
  textBody: 'var(--color-text-body)',
  surfaceDark: 'var(--color-surface-dark)',
  surfaceLight: 'var(--color-surface-light)',
} as const;

/**
 * UTC datetime을 KST 문자열로 변환합니다.
 *
 * @param date - utc datetime
 * @returns kst datetime
 */
export function utc2kst(date: string | number | Date): string {
  const utc = new Date(date).getTime();
  const kst = new Date(utc + 9 * 60 * 60 * 1000);

  return kst.toLocaleString('ko-KR', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  });
}

/** 임원진 페이지에서 제외할 이메일 목록 */
export const excludedExecutiveEmails: string[] = [
  'bot@discord.com',
  'deposit.app@scsc.dev',
  'tteokgook1@snu.ac.kr',
  '1n1tial@snu.ac.kr',
  'doheyn1008@snu.ac.kr',
  'winteruss@snu.ac.kr',
];

export const DEFAULT_EXECUTIVE_PFP = '/asset/default-pfp.webp';

/**
 * 임원진 페이지의 KV 편집 페이지에서 제외할 key(별도의 관리 페이지가 있는 경우)
 */
export const HIDDEN_KV_KEYS: string[] = [
  'main-president',
  'vice-president',
  'enrollment_grant_until',
  GROUP_RECRUITMENT_DEADLINE_KV_KEY,
];

/**
 * 앨범 게시판의 id입니다.
 */
export const ALBUM_BOARD_ID = 4;

/**
 * 각각 이미지 업로드가 허용되는 최대 용량, 서버에 전송시 막히는 용량, 이미지 압축 용량입니다.
 */
export const IMAGE_UPLOAD_MAX_ORIGINAL_BYTES = 10_000_000; // 10MB
export const IMAGE_UPLOAD_VERCEL_BLOCK_BYTES = 5_000_000; // 5MB
export const IMAGE_UPLOAD_TARGET_BYTES = 4_800_000; // ~4.8MB

/**
 * 로그인 이후 돌아갈 수 있는 리다이렉트 경로의 화이트리스트(prefix)입니다.
 * 이 목록에 포함되지 않은 경로로는 리다이렉트하지 않습니다.
 * 특히 /us/login을 넣으면 무한로딩에 걸리니 주의하십시오.
 */
export const ALLOWED_REDIRECT_PREFIXES: string[] = [
  '/us',
  '/board',
  '/article',
  '/sig',
  '/small-group',
  '/pig',
  '/us/edit-user-info',
  '/about',
  '/executive',
];

/**
 * 테스트 유틸리티 페이지 활성화 여부입니다.
 */
export const ENABLE_TEST_UTILS = process.env.NEXT_PUBLIC_ENABLE_TEST_UTILS === 'TRUE';

/** 로그인 없이 게시글을 열람할 수 있는 게시판 ID입니다. */
export const PUBLIC_BOARD_IDS = new Set<number>([5]);

export function isPublicBoardId(boardId: number): boolean {
  return PUBLIC_BOARD_IDS.has(boardId);
}
