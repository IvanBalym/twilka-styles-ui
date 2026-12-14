import { useId, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "../utils";

/** Кованый уголок со скосом и заклёпкой (рисуется для левого верхнего угла, остальные — зеркалом) */
function Corner({ gold, className }: { gold?: boolean; className: string }) {
  const id = useId().replace(/:/g, "");
  const light = gold ? "#f0e6d2" : "#c3ccda";
  const mid = gold ? "#c89b3c" : "#6b7484";
  const dark = gold ? "#4a3510" : "#22262c";
  return (
    <svg className={cx("wc-panel__corner", className)} viewBox="0 0 26 26" aria-hidden>
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset=".45" stopColor={mid} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <radialGradient id={`r${id}`} cx=".35" cy=".3" r=".75">
          <stop offset="0" stopColor="#fff" stopOpacity=".95" />
          <stop offset=".35" stopColor={light} />
          <stop offset="1" stopColor={dark} />
        </radialGradient>
      </defs>
      <path d="M1 1h18l-4 5H6v9l-5 4z" fill={`url(#g${id})`} stroke="#000" strokeWidth="1" />
      <circle cx="7.5" cy="7.5" r="3.2" fill={`url(#r${id})`} stroke="#000" strokeWidth=".8" />
    </svg>
  );
}

export interface StonePanelProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title?: ReactNode;
  /** Золотая окантовка — для важных окон (алтарь, награда, ритуал) */
  gold?: boolean;
  /** Меньше внутренних отступов (HUD-плашки) */
  compact?: boolean;
  /** Без уголков-заклёпок */
  plain?: boolean;
  /** Кнопка/элемент в правом верхнем углу (обычно закрытие) */
  action?: ReactNode;
  style?: CSSProperties;
}

/** Каменная плита с металлической окантовкой — основа всех окон */
export function StonePanel({ title, gold, compact, plain, action, className, children, ...rest }: StonePanelProps) {
  return (
    <div
      className={cx(
        "wc-panel wc-stone-surface wc-metal-frame",
        gold && "wc-metal-frame--gold",
        title != null && "wc-panel--titled",
        compact && "wc-panel--compact",
        className,
      )}
      {...rest}
    >
      {!plain && (
        <>
          <Corner gold={gold} className="wc-panel__corner--tl" />
          <Corner gold={gold} className="wc-panel__corner--tr" />
          <Corner gold={gold} className="wc-panel__corner--bl" />
          <Corner gold={gold} className="wc-panel__corner--br" />
        </>
      )}
      {title != null && <div className={cx("wc-panel__header wc-title", gold && "wc-panel__header--gold")}>{title}</div>}
      {action && <div className="wc-panel__close">{action}</div>}
      {children}
    </div>
  );
}
