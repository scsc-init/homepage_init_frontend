'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import styles from './page.module.css';
import type { CSSProperties } from 'react';

const MENUS = [
  { label: 'About', labelKey: 'aboutLink', href: '/about' },
  {
    label: 'SIG/PIG',
    children: [
      { label: 'SIG', href: '/sig' },
      { label: '소모임', labelKey: 'smallGroupLink', href: '/small-group' },
      { label: 'PIG', href: '/pig' },
    ],
  },
  { label: 'Contact', labelKey: 'contactLink', href: '/us/contact' },
] as const;

const VB_W = 1000;
const WORD_SIZE = 150;
const BASELINE = 158;
const WORD_H = 196;

const WORD_RIGHT = VB_W - 12;
const BRANCH_SPAN = 260;
const DOT_R = 11;

const TWIG_END = WORD_RIGHT - DOT_R;
const STUB = 26;

const TRUNK_X = TWIG_END - BRANCH_SPAN * 0.7;
const TRUNK_MIN_INSET = 24;
const WORD_LEFT_MIN = 12;
const LABEL_GAP = 14;
const MIN_STUB = 18;

const FIRST_GAP = 74;
const ROW_GAP = 96;
const NOMINAL_ANCHOR_Y = 106;
const TREE_TAIL = 52;

type Anchor = { left: number; x: number; y: number };
const rowY = (anchorY: number, index: number) => anchorY + FIRST_GAP + index * ROW_GAP;
const subKey = (menuLabel: string, href: string) => `${menuLabel}:${href}`;

const DASH = 420;

export default function JoinMenu() {
  const t = useTranslations('Home');
  const rootRef = useRef<HTMLElement>(null);
  const [entered, setEntered] = useState(false);
  const [openLabel, setOpenLabel] = useState<string | null>(null);
  const [anchors, setAnchors] = useState<Record<string, Anchor>>({});
  const [subWidths, setSubWidths] = useState<Record<string, number>>({});
  const textRefs = useRef<Record<string, SVGTextElement | null>>({});
  const svgRefs = useRef<Record<string, SVGSVGElement | null>>({});
  const subRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const locale = useLocale();
  const restoreScroll = useRef<(() => void) | null>(null);

  const measure = useCallback(() => {
    const next: Record<string, Anchor> = {};
    for (const [label, node] of Object.entries(textRefs.current)) {
      if (!node) continue;
      try {
        const box = node.getBBox();
        next[label] = {
          left: box.x,
          x: box.x + box.width,
          y: box.y + box.height * 0.52,
        };
      } catch {}
    }
    setAnchors(next);

    const widths: Record<string, number> = {};
    for (const [key, link] of Object.entries(subRefs.current)) {
      if (!link) continue;
      const svg = svgRefs.current[key.split(':')[0]];
      const svgWidth = svg?.getBoundingClientRect().width;
      if (!svgWidth) continue;
      widths[key] = (link.offsetWidth * VB_W) / svgWidth;
    }
    setSubWidths(widths);
  }, []);

  useEffect(() => {
    measure();
    if (document.fonts?.ready) document.fonts.ready.then(measure).catch(() => {});
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure, locale]);

  useEffect(() => () => restoreScroll.current?.(), []);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setEntered(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          setEntered(true);
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -15% 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const suppressSmoothScroll = () => {
    restoreScroll.current?.();
    const hosts = [document.documentElement, document.body];
    const previous = hosts.map((el) => el.style.scrollBehavior);
    hosts.forEach((el) => {
      el.style.scrollBehavior = 'auto';
    });
    restoreScroll.current = () => {
      hosts.forEach((el, i) => {
        el.style.scrollBehavior = previous[i];
      });
      restoreScroll.current = null;
    };

    window.setTimeout(() => restoreScroll.current?.(), 800);
  };

  return (
    <nav
      ref={rootRef}
      className={styles.joinMenu}
      data-in={entered ? '' : undefined}
      aria-label={t('more')}
    >
      <p className={styles.joinMenuKicker}>{t('more')}</p>

      <ul className={styles.joinMenuList}>
        {MENUS.map((menu, index) => {
          const label = 'labelKey' in menu ? t(menu.labelKey) : menu.label;
          const children = 'children' in menu ? menu.children : undefined;
          const hasChildren = Boolean(children);
          const open = openLabel === menu.label;
          const anchor = anchors[menu.label];
          const height = children
            ? rowY(anchor?.y ?? NOMINAL_ANCHOR_Y, children.length - 1) + TREE_TAIL
            : WORD_H;

          const labelLeft = (href: string) => {
            const width = subWidths[subKey(menu.label, href)];
            return width === undefined ? undefined : WORD_RIGHT - width - LABEL_GAP;
          };
          const desiredTrunkX = children
            ? Math.min(
                TRUNK_X,
                ...children.map((child) => (labelLeft(child.href) ?? Infinity) - MIN_STUB),
              )
            : TRUNK_X;
          const shift = anchor
            ? Math.max(
                BRANCH_SPAN,
                Math.min(
                  anchor.x + TRUNK_MIN_INSET - desiredTrunkX,
                  anchor.left - WORD_LEFT_MIN,
                ),
              )
            : BRANCH_SPAN;
          const trunkX = anchor
            ? Math.max(anchor.x - shift + TRUNK_MIN_INSET, desiredTrunkX)
            : TRUNK_X;

          return (
            <li
              key={menu.label}
              className={styles.joinMenuItem}
              data-open={open ? '' : undefined}
              data-branch={hasChildren ? '' : undefined}
              style={
                {
                  '--collapsed': `${(WORD_H / VB_W) * 100}%`,
                  '--expanded': `${(height / VB_W) * 100}%`,
                  '--order': index,
                  '--shift': String(shift),
                } as CSSProperties
              }
              onMouseEnter={hasChildren ? () => setOpenLabel(menu.label) : undefined}
              onMouseLeave={hasChildren ? () => setOpenLabel(null) : undefined}
            >
              <svg
                ref={(node) => {
                  svgRefs.current[menu.label] = node;
                }}
                className={styles.joinSvg}
                viewBox={`0 0 ${VB_W} ${height}`}
                style={{ aspectRatio: `${VB_W} / ${height}` }}
                aria-hidden="true"
              >
                <text
                  ref={(node) => {
                    textRefs.current[menu.label] = node;
                  }}
                  className={styles.joinWordSolid}
                  x={WORD_RIGHT}
                  y={BASELINE}
                  textAnchor="end"
                  fontSize={WORD_SIZE}
                >
                  {label}
                </text>
                <text
                  className={styles.joinWordDraw}
                  x={WORD_RIGHT}
                  y={BASELINE}
                  textAnchor="end"
                  fontSize={WORD_SIZE}
                  strokeDasharray={DASH}
                  strokeDashoffset={DASH}
                  aria-hidden="true"
                >
                  {label}
                </text>

                {hasChildren && anchor && (
                  <g className={styles.joinBranch}>
                    <path
                      className={styles.joinBranchLine}
                      d={`M ${anchor.x - shift} ${anchor.y} H ${TWIG_END}`}
                      pathLength="1"
                      style={{ '--seq': 0 } as CSSProperties}
                    />
                    <circle
                      className={styles.joinBranchDot}
                      cx={TWIG_END}
                      cy={anchor.y}
                      r={DOT_R}
                    />
                    <path
                      className={styles.joinBranchLine}
                      d={`M ${trunkX} ${anchor.y} V ${rowY(anchor.y, children!.length - 1)}`}
                      pathLength="1"
                      style={{ '--seq': 1 } as CSSProperties}
                    />
                    {children!.map((child, childIndex) => (
                      <path
                        key={child.label}
                        className={styles.joinBranchLine}
                        d={`M ${trunkX} ${rowY(anchor.y, childIndex)} H ${Math.max(
                          trunkX + MIN_STUB,
                          labelLeft(child.href) ?? trunkX + STUB,
                        )}`}
                        pathLength="1"
                        style={{ '--seq': 2 + childIndex } as CSSProperties}
                      />
                    ))}
                  </g>
                )}
              </svg>

              {hasChildren ? (
                <>
                  <button
                    type="button"
                    className={styles.joinHit}
                    aria-expanded={open}
                    onClick={() => setOpenLabel((v) => (v === menu.label ? null : menu.label))}
                  >
                    <span className={styles.srOnly}>{label}</span>
                  </button>
                  <ul className={styles.joinSubList}>
                    {children!.map((child, childIndex) => (
                      <li
                        key={child.label}
                        style={
                          {
                            '--row-top': anchor
                              ? `${(rowY(anchor.y, childIndex) / VB_W) * 100}%`
                              : '0%',
                            '--row-right': `${((VB_W - WORD_RIGHT) / VB_W) * 100}%`,
                            '--seq': 2 + childIndex,
                          } as CSSProperties
                        }
                      >
                        <Link
                          ref={(node) => {
                            subRefs.current[subKey(menu.label, child.href)] = node;
                          }}
                          href={child.href}
                          className={styles.joinSubLink}
                          onClick={suppressSmoothScroll}
                        >
                          {'labelKey' in child ? t(child.labelKey) : child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <Link
                  href={'href' in menu ? menu.href : '/'}
                  className={styles.joinHit}
                  onClick={suppressSmoothScroll}
                >
                  <span className={styles.srOnly}>{label}</span>
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
