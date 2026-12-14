import type { CSSProperties, ReactNode } from "react";
import { ItemTooltip } from "../containers/ItemTooltip";
import { cx, rarityClass, type Rarity } from "../utils";

export type PaperdollSlot = "WEAPON" | "OFFHAND" | "HELMET" | "ARMOR" | "SHOULDERS" | "BOOTS" | "ARTIFACT_1" | "ARTIFACT_2" | "ARTIFACT_3";

export interface PaperdollItem {
  id: string;
  name: string;
  rarity?: Rarity;
  icon?: ReactNode;
  tooltip?: ReactNode;
}

const LABEL: Record<PaperdollSlot, string> = {
  WEAPON: "Оружие",
  OFFHAND: "Левая рука",
  HELMET: "Шлем",
  ARMOR: "Броня",
  SHOULDERS: "Наплечники",
  BOOTS: "Сапоги",
  ARTIFACT_1: "Артефакт",
  ARTIFACT_2: "Артефакт",
  ARTIFACT_3: "Артефакт",
};

function Silhouette() {
  return (
    <svg viewBox="0 0 100 200" aria-hidden>
      <defs>
        <linearGradient id="wc-sil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a6270" stopOpacity=".55" />
          <stop offset="1" stopColor="#141619" stopOpacity=".2" />
        </linearGradient>
      </defs>
      <path
        d="M50 8c9 0 15 7 15 16s-6 17-15 17-15-8-15-17 6-16 15-16zM30 46h40c8 0 13 5 15 12l8 40c1 5-6 7-8 2L76 70v44l-6 78h-13l-4-62h-6l-4 62H30l-6-78V70l-9 28c-2 5-9 3-8-2l8-40c2-7 7-12 15-12z"
        fill="url(#wc-sil)"
        stroke="#9aa5b8"
        strokeOpacity=".35"
      />
    </svg>
  );
}

export interface EquipmentPaperdollProps {
  slots: Partial<Record<PaperdollSlot, PaperdollItem | null>>;
  /** слоты, куда можно положить выбранный предмет (подсветка зелёным) */
  dropTargets?: PaperdollSlot[];
  selectedSlot?: PaperdollSlot | null;
  onSlotClick?: (slot: PaperdollSlot, item: PaperdollItem | null) => void;
  /** центр куклы — силуэт или 3D-превью персонажа */
  figure?: ReactNode;
  slotSize?: number;
}

/** Кукла героя: слоты вокруг силуэта + ряд артефактов */
export function EquipmentPaperdoll({ slots, dropTargets = [], selectedSlot, onSlotClick, figure, slotSize = 64 }: EquipmentPaperdollProps) {
  const slot = (s: PaperdollSlot, small?: boolean) => {
    const it = slots[s] ?? null;
    const btn = (
      <button
        type="button"
        className={cx(
          "wc-slot wc-equip-slot",
          small && "wc-equip-slot--small",
          it && "wc-equip-slot--filled",
          it && rarityClass(it.rarity),
          dropTargets.includes(s) && "wc-equip-slot--drop",
          selectedSlot === s && "wc-equip-slot--selected",
        )}
        onClick={() => onSlotClick?.(s, it)}
        aria-label={LABEL[s]}
      >
        {it ? (
          <span style={{ display: "grid", placeItems: "center", gap: 2 }}>
            {it.icon}
            <span>{it.name}</span>
          </span>
        ) : (
          <span className="wc-equip-slot__ph">{LABEL[s]}</span>
        )}
      </button>
    );
    return it?.tooltip ? (
      <ItemTooltip key={s} content={it.tooltip}>
        {btn}
      </ItemTooltip>
    ) : (
      <span key={s} style={{ display: "contents" }}>
        {btn}
      </span>
    );
  };
  return (
    <div className="wc-paperdoll" style={{ "--cell-l": `${slotSize}px` } as CSSProperties}>
      <div className="wc-paperdoll__col">
        {slot("HELMET")}
        {slot("SHOULDERS")}
        {slot("ARMOR")}
      </div>
      <div className="wc-paperdoll__figure">{figure ?? <Silhouette />}</div>
      <div className="wc-paperdoll__col">
        {slot("WEAPON")}
        {slot("OFFHAND")}
        {slot("BOOTS")}
      </div>
      <div className="wc-paperdoll__artifacts">
        {slot("ARTIFACT_1", true)}
        {slot("ARTIFACT_2", true)}
        {slot("ARTIFACT_3", true)}
      </div>
    </div>
  );
}
