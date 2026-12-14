import { useState, type ReactNode } from "react";
import {
  ChainedModal,
  CurrencyPill,
  EquipmentPaperdoll,
  fitsInGrid,
  ItemCard,
  ItemTooltip,
  MetalTabs,
  MiniChatLog,
  PartyHudList,
  SequenceDeckBuilder,
  StoneDrawer,
  StonePanel,
  TetrisInventoryGrid,
  WC_ICON_NAMES,
  WcBadge,
  WcButton,
  WcDivider,
  WcIcon,
  WcLevel,
  WcProgressBar,
  type ChatMessage,
  type GridItem,
  type PaperdollSlot,
  type SkillCardDef,
} from "../index";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="pv-section">
      <h2 className="wc-title pv-h2">{title}</h2>
      {children}
    </section>
  );
}

const SKILLS: SkillCardDef[] = [
  { id: "power_strike", name: "Мощный удар", icon: "💥", description: "Сильный удар оружием: 180% атаки.", manaCost: 6, cooldownMs: 4000 },
  { id: "rend", name: "Кровотечение", icon: "🩸", description: "5 × 35% атаки за 5 сек.", manaCost: 8, cooldownMs: 8000 },
  { id: "battle_cry", name: "Боевой клич", icon: "📯", description: "+25% к атаке на 8 сек.", manaCost: 10, cooldownMs: 15000 },
  { id: "second_wind", name: "Второе дыхание", icon: "💚", description: "Восстанавливает 20% здоровья.", manaCost: 12, cooldownMs: 20000 },
];

const BONE: SkillCardDef[] = [
  { id: "bone_slash", name: "Костяной разрез", icon: "🦴", description: "120% атаки.", manaCost: 0 },
  { id: "marrow_drain", name: "Высасывание мозга", icon: "💀", description: "150% атаки и лечение 8%.", manaCost: 6 },
  { id: "rattling_frenzy", name: "Гремящее неистовство", icon: "🌀", description: "+35% скорости атаки.", manaCost: 8 },
  { id: "bone_armor", name: "Костяной панцирь", icon: "🛡️", description: "+50% к защите.", manaCost: 8 },
];

const swordCard = (
  <ItemCard
    name="Тесак Костяного Владыки"
    rarity="rare"
    icon={<WcIcon name="sword" size={22} />}
    kind="Одноручное оружие"
    stats={[
      { label: "Атака", value: 16, delta: 6 },
      { label: "Крит", value: "+4%", delta: 4 },
      { label: "Скорость", value: "1.2 с", delta: -1 },
    ]}
    description="Зазубренный клинок, ещё тёплый от могильной магии."
    weight={4}
    size={[1, 3]}
  />
);

const INITIAL_ITEMS: GridItem[] = [
  { id: "a", x: 0, y: 0, w: 1, h: 3, name: "Тесак", rarity: "rare", icon: <WcIcon name="sword" size={20} />, tooltip: swordCard },
  { id: "b", x: 1, y: 0, w: 2, h: 2, name: "Щит", rarity: "common", icon: <WcIcon name="shield" size={22} /> },
  { id: "c", x: 3, y: 0, w: 1, h: 1, name: "Зелье", rarity: "common", qty: 7, icon: <WcIcon name="potion" size={18} /> },
  { id: "d", x: 4, y: 0, w: 2, h: 2, name: "Эссенция Скелета", rarity: "artifact", icon: <WcIcon name="skull" size={22} /> },
  { id: "e", x: 1, y: 2, w: 2, h: 3, name: "Кожаная куртка", rarity: "uncommon", icon: <WcIcon name="chest" size={22} /> },
  { id: "f", x: 3, y: 1, w: 1, h: 1, name: "Кольцо", rarity: "epic", icon: <WcIcon name="star" size={18} /> },
];

const CHAT: ChatMessage[] = [
  { id: "1", channel: "system", text: "Добро пожаловать в Деревню выживших." },
  { id: "2", channel: "zone", author: "Ivan", text: "Кто в склеп? Нужен танк", time: "02:41" },
  { id: "3", channel: "party", author: "Mira", text: "Иду, жду у врат", time: "02:42" },
  { id: "4", channel: "combat", text: "Мощный удар: 34 урона по Скелету-воину" },
];

export function App() {
  const [modal, setModal] = useState<null | "altar" | "boss" | "inventory">(null);
  const [drawer, setDrawer] = useState(false);
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [sel, setSel] = useState<string | null>(null);
  const [seq, setSeq] = useState(["power_strike", "rend", "battle_cry"]);
  const [deck, setDeck] = useState(["bone_slash", "bone_slash", "bone_slash", "marrow_drain", "rattling_frenzy", "bone_armor"]);
  const [wait, setWait] = useState(false);
  const [chat, setChat] = useState(CHAT);
  const [slotSel, setSlotSel] = useState<PaperdollSlot | null>(null);

  const selected = items.find((i) => i.id === sel);
  const dropTargets: PaperdollSlot[] = selected?.id === "a" ? ["WEAPON", "OFFHAND"] : selected?.id === "b" ? ["OFFHAND"] : selected?.id === "f" ? ["ARTIFACT_1", "ARTIFACT_2", "ARTIFACT_3"] : [];

  return (
    <div className="wc-root pv">
      <header className="pv-header">
        <div className="wc-title pv-logo">Twilka UI</div>
        <div className="wc-muted">Стиль Warcraft III · камень, кованый металл, окна на цепях · без картинок</div>
      </header>

      <Section title="Кнопки">
        <div className="pv-row">
          <WcButton>Начать</WcButton>
          <WcButton variant="gold">Поглотить</WcButton>
          <WcButton variant="danger">Покинуть</WcButton>
          <WcButton variant="stone">Отмена</WcButton>
          <WcButton disabled>Недоступно</WcButton>
        </div>
        <div className="pv-row">
          <WcButton size="sm">Малая</WcButton>
          <WcButton size="lg">Большая</WcButton>
        </div>
        <div className="pv-row">
          <WcButton icon iconSize={52} badge={3}>
            <WcIcon name="backpack" size={26} />
          </WcButton>
          <WcButton icon iconSize={52} cooldown={0.6}>
            <span style={{ fontSize: 24 }}>💥</span>
          </WcButton>
          <WcButton icon round iconSize={64} variant="danger">
            <WcIcon name="sword" size={30} />
          </WcButton>
          <WcButton icon round iconSize={52} variant="gold">
            <WcIcon name="altar" size={24} />
          </WcButton>
        </div>
        <WcButton block onClick={() => setModal("inventory")}>
          Инвентарь и форма
        </WcButton>
      </Section>

      <Section title="Плиты">
        <div className="pv-grid2">
          <StonePanel title="Персонаж">
            <div className="pv-row">
              <WcLevel level={7} />
              <b>Иван</b>
              <span className="wc-muted">Человек</span>
            </div>
            <WcDivider />
            <p className="wc-muted" style={{ margin: 0 }}>
              Каменная плита: зерно и трещины — процедурный SVG, рамка — градиент через маску, уголки с заклёпками — инлайн-SVG.
            </p>
          </StonePanel>
          <StonePanel title="Алтарь" gold>
            <p style={{ margin: 0 }}>Золотая окантовка — для важных окон: ритуалы, награды, превращения.</p>
          </StonePanel>
        </div>
      </Section>

      <Section title="Полоски и плашки">
        <StonePanel compact plain>
          <div style={{ display: "grid", gap: 6 }}>
            <WcProgressBar value={86} max={120} label />
            <WcProgressBar value={34} max={60} kind="mana" label />
            <WcProgressBar value={420} max={980} kind="exp" height={8} />
            <WcProgressBar value={0.7} max={1} kind="cast" label="Поглощение…" />
            <WcProgressBar value={910} max={1300} kind="danger" boss label="Костяной Владыка" />
          </div>
          <WcDivider />
          <div className="pv-row">
            <CurrencyPill amount={12450} />
            <WcBadge icon="scales">14.5 / 30.0</WcBadge>
            <WcBadge icon="scales" tone="warn">
              28.1 / 30.0
            </WcBadge>
            <WcBadge icon="skull">3</WcBadge>
          </div>
        </StonePanel>
      </Section>

      <Section title="Инвентарь (тетрис)">
        <MetalTabs
          tabs={[
            {
              id: "bag",
              label: "Рюкзак",
              content: (
                <StonePanel plain>
                  <div className="pv-inv">
                    <TetrisInventoryGrid
                      items={items}
                      selectedId={sel}
                      onSelect={setSel}
                      onMove={(id, x, y) => setItems((all) => all.map((i) => (i.id === id ? { ...i, x, y } : i)))}
                      canPlace={(it, x, y) => fitsInGrid(items, 6, 8, it, x, y)}
                      weight={{ current: 18.6, max: 30 }}
                    />
                    <EquipmentPaperdoll
                      slotSize={58}
                      dropTargets={dropTargets}
                      selectedSlot={slotSel}
                      onSlotClick={(s) => setSlotSel(s === slotSel ? null : s)}
                      slots={{
                        WEAPON: { id: "w", name: "Ржавый меч", icon: <WcIcon name="sword" size={20} />, tooltip: swordCard },
                        ARMOR: { id: "ar", name: "Куртка", rarity: "uncommon", icon: <WcIcon name="chest" size={20} /> },
                        ARTIFACT_1: { id: "r", name: "Кольцо", rarity: "epic", icon: <WcIcon name="star" size={16} /> },
                      }}
                    />
                  </div>
                  <p className="wc-muted" style={{ fontSize: 12 }}>
                    Тап по предмету — выбрать (зелёные клетки — куда влезет). Тап по клетке — переложить. Можно тащить пальцем. Долгий тап на тесаке — подсказка.
                  </p>
                </StonePanel>
              ),
            },
            {
              id: "card",
              label: "Подсказка",
              content: (
                <StonePanel plain>
                  <ItemTooltip content={swordCard}>
                    <WcButton>Наведи / подержи палец</WcButton>
                  </ItemTooltip>
                  <WcDivider />
                  <div style={{ maxWidth: 280 }}>{swordCard}</div>
                </StonePanel>
              ),
            },
          ]}
        />
      </Section>

      <Section title="Ротация">
        <MetalTabs
          tabs={[
            {
              id: "seq",
              label: "Сиквенс",
              content: (
                <StonePanel plain>
                  <SequenceDeckBuilder mode="sequence" pool={SKILLS} value={seq} onChange={setSeq} activeIndex={1} waitOnCooldown={wait} onWaitChange={setWait} />
                </StonePanel>
              ),
            },
            {
              id: "deck",
              label: "Колода",
              content: (
                <StonePanel plain>
                  <SequenceDeckBuilder mode="deck" pool={BONE} value={deck} onChange={setDeck} />
                </StonePanel>
              ),
            },
          ]}
        />
      </Section>

      <Section title="Группа и чат">
        <div className="pv-grid2">
          <PartyHudList
            members={[
              { id: "1", name: "Иван", level: 7, form: "Человек", hp: 86, maxHp: 120, mp: 34, maxMp: 60, isSelf: true, isLeader: true },
              { id: "2", name: "Mira", level: 9, form: "Скелет", hp: 40, maxHp: 140, mp: 10, maxMp: 40, portrait: "💀" },
              { id: "3", name: "Torn", level: 6, form: "Страж", hp: 0, maxHp: 150 },
            ]}
          />
          <MiniChatLog
            messages={chat}
            onSend={(text, channel) => setChat((c) => [...c, { id: String(Date.now()), channel, author: "Иван", text }])}
          />
        </div>
      </Section>

      <Section title="Иконки">
        <div className="pv-icons">
          {WC_ICON_NAMES.map((n) => (
            <div key={n} className="pv-icon">
              <WcIcon name={n} size={26} />
              <span>{n}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Окна">
        <div className="pv-row">
          <WcButton onClick={() => setModal("altar")}>Алтарь (на цепях)</WcButton>
          <WcButton variant="gold" onClick={() => setModal("boss")}>
            Победа над боссом
          </WcButton>
          <WcButton variant="stone" onClick={() => setDrawer(true)}>
            Выдвижная плита
          </WcButton>
        </div>
      </Section>

      <ChainedModal
        open={modal === "altar"}
        onClose={() => setModal(null)}
        title="Алтарь Отражений"
        gold
        footer={
          <>
            <WcButton variant="stone" onClick={() => setModal(null)}>
              Отмена
            </WcButton>
            <WcButton variant="gold" onClick={() => setModal(null)}>
              Принять облик
            </WcButton>
          </>
        }
      >
        <p style={{ marginTop: 0 }}>Сосуд хранит отпечатки поглощённых сущностей. Выберите облик:</p>
        <PartyHudList
          members={[
            { id: "h", name: "Человек", level: 7, form: "текущая", hp: 1, maxHp: 1, isSelf: true },
            { id: "s", name: "Скелет", level: 2, form: "сущность", hp: 1, maxHp: 1, portrait: "💀" },
          ]}
        />
      </ChainedModal>

      <ChainedModal
        open={modal === "inventory"}
        onClose={() => setModal(null)}
        title="Инвентарь и форма"
        width={860}
        footer={
          <>
            <WcButton size="lg" disabled={!sel}>
              Надеть
            </WcButton>
            <WcButton size="lg" onClick={() => setModal(null)}>
              Закрыть
            </WcButton>
          </>
        }
      >
        <div className="pv-inv">
          <EquipmentPaperdoll
            dropTargets={dropTargets}
            slots={{
              HELMET: { id: "h", name: "Шлем", icon: <WcIcon name="shield" size={30} /> },
              WEAPON: { id: "w", name: "Дубина", icon: <WcIcon name="sword" size={30} />, tooltip: swordCard },
              ARMOR: { id: "ar", name: "Рубаха", icon: <WcIcon name="chest" size={30} /> },
              BOOTS: { id: "b", name: "Сапоги", icon: <WcIcon name="backpack" size={30} /> },
            }}
          />
          <TetrisInventoryGrid
            items={items}
            cell={48}
            selectedId={sel}
            onSelect={setSel}
            onMove={(id, x, y) => setItems((all) => all.map((i) => (i.id === id ? { ...i, x, y } : i)))}
            weight={{ current: 14.5, max: 30 }}
          />
        </div>
      </ChainedModal>

      <ChainedModal open={modal === "boss"} onClose={() => setModal(null)} title="Победа!" width={380} footer={<WcButton onClick={() => setModal(null)}>Забрать награду</WcButton>}>
        <div style={{ textAlign: "center" }}>
          <WcIcon name="crown" size={48} style={{ color: "#f0c040" }} />
          <p>Костяной Владыка повержен. С него выпала Эссенция Скелета.</p>
          <CurrencyPill amount={87} />
        </div>
      </ChainedModal>

      <StoneDrawer open={drawer} onClose={() => setDrawer(false)} title="Инвентарь">
        <p className="wc-muted">Выдвижная плита для частых окон: инвентарь, ротация, книга форм. Закрытие — тап по затемнению или Esc.</p>
        <TetrisInventoryGrid items={items} cell={36} selectedId={sel} onSelect={setSel} onMove={(id, x, y) => setItems((all) => all.map((i) => (i.id === id ? { ...i, x, y } : i)))} />
      </StoneDrawer>
    </div>
  );
}
