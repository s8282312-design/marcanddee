
import React, { useEffect, useMemo, useState } from "react";

type Tab =
  | "home"
  | "market"
  | "gifts"
  | "tasks"
  | "packs"
  | "profile";

type Item = {
  id: number;
  name: string;
  description: string;
  price: number;
  rarity: string;
  icon: string;
  color: string;
};

type Task = {
  id: number;
  title: string;
  description: string;
  reward: number;
  completed: boolean;
  claimed: boolean;
};

const INITIAL_ITEMS: Item[] = [
  {
    id: 1,
    name: "Звёздный кот",
    description: "Коллекционный подарок",
    price: 250,
    rarity: "Редкий",
    icon: "🐈",
    color: "#7865db",
  },
  {
    id: 2,
    name: "Алмазное сердце",
    description: "Особенный подарок",
    price: 450,
    rarity: "Эпический",
    icon: "💎",
    color: "#328bdc",
  },
  {
    id: 3,
    name: "Золотая корона",
    description: "Символ статуса",
    price: 700,
    rarity: "Легендарный",
    icon: "👑",
    color: "#d99b35",
  },
  {
    id: 4,
    name: "Космическая ракета",
    description: "Подарок из космоса",
    price: 350,
    rarity: "Редкий",
    icon: "🚀",
    color: "#3978bb",
  },
  {
    id: 5,
    name: "Лунный медведь",
    description: "Мягкий коллекционный предмет",
    price: 550,
    rarity: "Эпический",
    icon: "🧸",
    color: "#8065b9",
  },
  {
    id: 6,
    name: "Золотая звезда",
    description: "Подарок высшего уровня",
    price: 900,
    rarity: "Легендарный",
    icon: "🌟",
    color: "#bd8b36",
  },
];

const INITIAL_TASKS: Task[] = [
  {
    id: 1,
    title: "Первое посещение",
    description: "Открой симулятор и забери награду",
    reward: 100,
    completed: true,
    claimed: false,
  },
  {
    id: 2,
    title: "Исследователь",
    description: "Посети раздел Маркет",
    reward: 75,
    completed: false,
    claimed: false,
  },
  {
    id: 3,
    title: "Коллекционер",
    description: "Открой раздел Подарки",
    reward: 75,
    completed: false,
    claimed: false,
  },
  {
    id: 4,
    title: "Первые покупки",
    description: "Приобрети игровой предмет",
    reward: 150,
    completed: false,
    claimed: false,
  },
  {
    id: 5,
    title: "Участник",
    description: "Посети свой профиль",
    reward: 50,
    completed: false,
    claimed: false,
  },
];

const STORAGE_KEY = "marcandee_game_v1";

const DEFAULT_STATE = {
  coins: 1200,
  gram: 100,
  level: 1,
  experience: 0,
  reputation: 0,
  username: "player",
  displayName: "Игрок",
  bio: "Добро пожаловать в MARCANDE",
  inventory: [] as Item[],
  tasks: INITIAL_TASKS,
  openedPacks: 0,
  purchases: 0,
  history: [] as string[],
};

type GameState = typeof DEFAULT_STATE;

const formatNumber = (value: number) =>
  new Intl.NumberFormat("ru-RU").format(value);

function loadGame(): GameState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return DEFAULT_STATE;
    }

    const parsed = JSON.parse(saved);

    return {
      ...DEFAULT_STATE,
      ...parsed,
      tasks: Array.isArray(parsed.tasks)
        ? parsed.tasks
        : INITIAL_TASKS,
      inventory: Array.isArray(parsed.inventory)
        ? parsed.inventory
        : [],
      history: Array.isArray(parsed.history)
        ? parsed.history
        : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function saveGame(state: GameState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    console.warn("Не удалось сохранить игровой прогресс");
  }
}

function getTelegramUser() {
  const telegram = window.Telegram?.WebApp;
  const user = telegram?.initDataUnsafe?.user;

  return {
    name: user?.first_name || "Игрок",
    username: user?.username || "player",
    photo: user?.photo_url || "",
  };
}

function addExperience(state: GameState, amount: number): GameState {
  let experience = state.experience + amount;
  let level = state.level;

  while (experience >= level * 250 && level < 100) {
    experience -= level * 250;
    level += 1;
  }

  return {
    ...state,
    experience,
    level,
  };
}

function App() {
  const [game, setGame] = useState<GameState>(loadGame);
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [notice, setNotice] = useState("");
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [search, setSearch] = useState("");
  const [packOpening, setPackOpening] = useState(false);
  const [profileEditing, setProfileEditing] = useState(false);
  const [newName, setNewName] = useState(game.displayName);
  const [newBio, setNewBio] = useState(game.bio);

  const telegram = window.Telegram?.WebApp;
  const telegramUser = useMemo(() => getTelegramUser(), []);

  useEffect(() => {
    saveGame(game);
  }, [game]);

  useEffect(() => {
    telegram?.ready();
    telegram?.expand();
    telegram?.setHeaderColor?.("#090d18");
    telegram?.setBackgroundColor?.("#090d18");
  }, [telegram]);

  useEffect(() => {
    if (!notice) return;

    const timer = window.setTimeout(() => {
      setNotice("");
    }, 2600);

    return () => window.clearTimeout(timer);
  }, [notice]);

  const showNotice = (message: string) => {
    setNotice(message);
  };

  const haptic = () => {
    try {
      telegram?.HapticFeedback?.impactOccurred("light");
    } catch {
      // Тактильная отдача необязательна.
    }
  };

  const changeTab = (tab: Tab) => {
    haptic();
    setActiveTab(tab);
    setSelectedItem(null);
  };

  const updateGame = (updater: (current: GameState) => GameState) => {
    setGame((current) => updater(current));
  };

  const markTaskCompleted = (taskId: number) => {
    updateGame((current) => ({
      ...current,
      tasks: current.tasks.map((task) =>
        task.id === taskId
          ? { ...task, completed: true }
          : task,
      ),
    }));
  };

  const claimTask = (taskId: number) => {
    const task = game.tasks.find((item) => item.id === taskId);

    if (!task || !task.completed || task.claimed) {
      showNotice("Сначала выполни задание");
      return;
    }

    updateGame((current) => ({
      ...addExperience(
        {
          ...current,
          coins: current.coins + task.reward,
          tasks: current.tasks.map((item) =>
            item.id === taskId
              ? { ...item, claimed: true }
              : item,
          ),
        },
        25,
      ),
    }));

    showNotice(`Получено ${task.reward} 🪙`);
    haptic();
  };

  const purchaseItem = (item: Item) => {
    if (game.coins < item.price) {
      showNotice("Недостаточно игровых монет");
      return;
    }

    updateGame((current) => {
      const updated = addExperience(
        {
          ...current,
          coins: current.coins - item.price,
          inventory: [...current.inventory, item],
          purchases: current.purchases + 1,
          reputation: current.reputation + 2,
          history: [
            `Покупка: ${item.name}`,
            ...current.history,
          ].slice(0, 30),
          tasks: current.tasks.map((task) =>
            task.id === 4
              ? { ...task, completed: true }
              : task,
          ),
        },
        40,
      );

      return updated;
    });

    setSelectedItem(null);
    showNotice(`${item.name} добавлен в коллекцию`);
    haptic();
  };

  const openPack = () => {
    if (packOpening) return;

    const price = 300;

    if (game.coins < price) {
      showNotice("Недостаточно игровых монет");
      return;
    }

    setPackOpening(true);

    updateGame((current) => ({
      ...current,
      coins: current.coins - price,
      openedPacks: current.openedPacks + 1,
      history: ["Открытие игрового пака", ...current.history].slice(
        0,
        30,
      ),
    }));

    window.setTimeout(() => {
      const randomItem =
        INITIAL_ITEMS[Math.floor(Math.random() * INITIAL_ITEMS.length)];

      updateGame((current) => ({
        ...addExperience(
          {
            ...current,
            inventory: [...current.inventory, randomItem],
            reputation: current.reputation + 1,
          },
          60,
        ),
      }));

      setPackOpening(false);
      showNotice(`Выпало: ${randomItem.name}`);
    }, 1300);
  };

  const saveProfile = () => {
    const displayName = newName.trim().slice(0, 24);
    const bio = newBio.trim().slice(0, 100);

    if (!displayName) {
      showNotice("Введи имя профиля");
      return;
    }

    updateGame((current) => ({
      ...current,
      displayName,
      bio,
    }));

    setProfileEditing(false);
    showNotice("Профиль сохранён");
  };

  const filteredItems = INITIAL_ITEMS.filter((item) => {
    const query = search.toLowerCase();

    return (
      item.name.toLowerCase().includes(query) ||
      item.rarity.toLowerCase().includes(query)
    );
  });

  const completedTasks = game.tasks.filter(
    (task) => task.claimed,
  ).length;

  const experienceLimit = game.level * 250;

  const experiencePercent = Math.min(
    100,
    (game.experience / experienceLimit) * 100,
  );

  const avatarLetter = game.displayName
    .trim()
    .charAt(0)
    .toUpperCase() || "И";

  const renderHeader = () => (
    <header className="top-header">
      <div className="brand-block">
        <div className="brand-logo">M</div>
        <div>
          <div className="brand-name">MARCANDE</div>
          <div className="brand-caption">LIFE SIMULATOR</div>
        </div>
      </div>

      <button
        className="header-avatar"
        onClick={() => changeTab("profile")}
        aria-label="Открыть профиль"
      >
        {avatarLetter}
      </button>
    </header>
  );

  const renderBalance = () => (
    <div className="balance-grid">
      <div className="balance-card coins-card">
        <div className="balance-icon">🪙</div>
        <div className="balance-info">
          <span>Игровые монеты</span>
          <strong>{formatNumber(game.coins)}</strong>
        </div>
        <span className="balance-plus">+</span>
      </div>

      <div className="balance-card gram-card">
        <div className="balance-icon">💎</div>
        <div className="balance-info">
          <span>Игровой Gram</span>
          <strong>{formatNumber(game.gram)}</strong>
        </div>
      </div>
    </div>
  );

  const renderLevel = () => (
    <section className="level-card">
      <div className="level-top">
        <div className="level-avatar">{avatarLetter}</div>
        <div className="level-user">
          <strong>{game.displayName}</strong>
          <span>@{game.username}</span>
        </div>
        <div className="level-number">
          <span>LVL</span>
          <strong>{game.level}</strong>
        </div>
      </div>

      <div className="level-progress-heading">
        <span>Опыт</span>
        <span>
          {formatNumber(game.experience)} / {formatNumber(experienceLimit)}
        </span>
      </div>

      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${experiencePercent}%` }}
        />
      </div>

      <div className="level-footer">
        <span>Репутация: {game.reputation}</span>
        <span>Уровень {game.level} из 100</span>
      </div>
    </section>
  );

  const renderHome = () => (
    <>
      <section className="welcome-section">
        <div>
          <span className="eyebrow">ТВОЯ ИГРОВАЯ ВСЕЛЕННАЯ</span>
          <h1>
            Привет,
            <br />
            <span>{game.displayName}!</span>
          </h1>
          <p>Развивай профиль, собирай подарки и открывай новые возможности.</p>
        </div>
        <div className="welcome-art">✦</div>
      </section>

      {renderBalance()}
      {renderLevel()}

      <section className="section-block">
        <div className="section-heading">
          <div>
            <span className="eyebrow">НАВИГАЦИЯ</span>
            <h2>Твоя площадка</h2>
          </div>
          <span className="section-count">06 разделов</span>
        </div>

        <div className="feature-grid">
          <button
            className="feature-card feature-market"
            onClick={() => changeTab("market")}
          >
            <span className="feature-icon">🛍️</span>
            <strong>Маркет</strong>
            <small>Игровые предметы</small>
            <span className="feature-arrow">↗</span>
          </button>

          <button
            className="feature-card feature-gifts"
            onClick={() => changeTab("gifts")}
          >
            <span className="feature-icon">🎁</span>
            <strong>Подарки</strong>
            <small>Твоя коллекция</small>
            <span className="feature-arrow">↗</span>
          </button>

          <button
            className="feature-card feature-tasks"
            onClick={() => changeTab("tasks")}
          >
            <span className="feature-icon">⚡</span>
            <strong>Задания</strong>
            <small>Игровые награды</small>
            <span className="feature-arrow">↗</span>
          </button>

          <button
            className="feature-card feature-packs"
            onClick={() => changeTab("packs")}
          >
            <span className="feature-icon">📦</span>
            <strong>Паки</strong>
            <small>Случайные предметы</small>
            <span className="feature-arrow">↗</span>
          </button>

          <button
            className="feature-card feature-profile"
            onClick={() => changeTab("profile")}
          >
            <span className="feature-icon">👤</span>
            <strong>Профиль</strong>
            <small>Твоя статистика</small>
            <span className="feature-arrow">↗</span>
          </button>

          <button
            className="feature-card feature-rating"
            onClick={() => showNotice("Рейтинг появится в следующем обновлении")}
          >
            <span className="feature-icon">🏆</span>
            <strong>Рейтинг</strong>
            <small>Личный прогресс</small>
            <span className="feature-arrow">↗</span>
          </button>
        </div>
      </section>

      <section className="promo-card">
        <div className="promo-copy">
          <span className="eyebrow">КОЛЛЕКЦИЯ</span>
          <h2>Собери свою историю</h2>
          <p>Открывай игровые предметы и пополняй коллекцию.</p>
          <button
            className="promo-button"
            onClick={() => changeTab("gifts")}
          >
            Моя коллекция <span>→</span>
          </button>
        </div>
        <div className="promo-emoji">💠</div>
      </section>
    </>
  );

  const renderMarket = () => (
    <>
      <section className="page-heading">
        <span className="eyebrow">ВИРТУАЛЬНЫЕ ПРЕДМЕТЫ</span>
        <h1>Маркет</h1>
        <p>Выбирай предметы для своей игровой коллекции.</p>
      </section>

      {renderBalance()}

      <div className="search-box">
        <span>⌕</span>
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Поиск предметов..."
        />
        {search && (
          <button onClick={() => setSearch("")}>×</button>
        )}
      </div>

      <div className="market-filter-row">
        <span>Все предметы</span>
        <span>{filteredItems.length} найдено</span>
      </div>

      <div className="market-grid">
        {filteredItems.map((item) => (
          <button
            className="market-item"
            key={item.id}
            onClick={() => setSelectedItem(item)}
          >
            <div
              className="market-item-art"
              style={{ background: item.color }}
            >
              <span>{item.icon}</span>
              <small>{item.rarity}</small>
            </div>
            <div className="market-item-info">
              <strong>{item.name}</strong>
              <span>{item.description}</span>
              <div className="item-price">
                <b>🪙 {formatNumber(item.price)}</b>
                <span>+</span>
              </div>
            </div>
          </button>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="empty-state">
          <span>🔎</span>
          <strong>Ничего не найдено</strong>
          <p>Попробуй изменить поисковый запрос.</p>
        </div>
      )}

      {selectedItem && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="item-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setSelectedItem(null)}
            >
              ×
            </button>
            <div
              className="modal-item-art"
              style={{ background: selectedItem.color }}
            >
              {selectedItem.icon}
            </div>
            <span className="eyebrow">{selectedItem.rarity}</span>
            <h2>{selectedItem.name}</h2>
            <p>{selectedItem.description}</p>
            <div className="modal-price">
              Стоимость: <strong>🪙 {formatNumber(selectedItem.price)}</strong>
            </div>
            <button
              className="primary-button"
              onClick={() => purchaseItem(selectedItem)}
            >
              Купить за {formatNumber(selectedItem.price)} 🪙
            </button>
            <small className="modal-disclaimer">
              Покупка действует только внутри симулятора.
            </small>
          </div>
        </div>
      )}
    </>
  );

  const renderGifts = () => (
    <>
      <section className="page-heading">
        <span className="eyebrow">ТВОЯ КОЛЛЕКЦИЯ</span>
        <h1>Подарки</h1>
        <p>Все предметы, которые ты собрал в симуляторе.</p>
      </section>

      <div className="collection-summary">
        <div>
          <span>Предметов собрано</span>
          <strong>{game.inventory.length}</strong>
        </div>
        <div>
          <span>Открыто паков</span>
          <strong>{game.openedPacks}</strong>
        </div>
      </div>

      {game.inventory.length > 0 ? (
        <div className="market-grid">
          {game.inventory.map((item, index) => (
            <div className="market-item inventory-item" key={`${item.id}-${index}`}>
              <div
                className="market-item-art"
                style={{ background: item.color }}
              >
                <span>{item.icon}</span>
                <small>{item.rarity}</small>
              </div>
              <div className="market-item-info">
                <strong>{item.name}</strong>
                <span>В твоей коллекции</span>
                <div className="inventory-label">ПОЛУЧЕНО</div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state collection-empty">
          <span>🎁</span>
          <strong>Коллекция пока пуста</strong>
          <p>Загляни в маркет или открой свой первый пак.</p>
          <button
            className="primary-button"
            onClick={() => changeTab("market")}
          >
            Открыть маркет
          </button>
        </div>
      )}
    </>
  );

  const renderTasks = () => (
    <>
      <section className="page-heading">
        <span className="eyebrow">АКТИВНОСТЬ</span>
        <h1>Задания</h1>
        <p>Выполняй игровые задания и забирай награды.</p>
      </section>

      <div className="task-progress-card">
        <div>
          <span>Выполнено заданий</span>
          <strong>
            {completedTasks} / {game.tasks.length}
          </strong>
        </div>
        <div className="task-progress-icon">⚡</div>
      </div>

      <div className="task-list">
        {game.tasks.map((task) => (
          <div className="task-card" key={task.id}>
            <div className="task-icon">
              {task.claimed ? "✓" : "✦"}
            </div>
            <div className="task-content">
              <strong>{task.title}</strong>
              <p>{task.description}</p>
              <span>Награда: 🪙 {task.reward}</span>
            </div>
            {task.claimed ? (
              <span className="task-claimed">Получено</span>
            ) : task.completed ? (
              <button
                className="task-button"
                onClick={() => claimTask(task.id)}
              >
                Забрать
              </button>
            ) : (
              <button
                className="task-button task-do"
                onClick={() => {
                  if (task.id === 2) changeTab("market");
                  if (task.id === 3) changeTab("gifts");
                  if (task.id === 5) changeTab("profile");
                  if (task.id === 1) {
                    showNotice("Задание уже выполнено");
                  }
                }}
              >
                Открыть
              </button>
            )}
          </div>
        ))}
      </div>
    </>
  );

  const renderPacks = () => (
    <>
      <section className="page-heading">
        <span className="eyebrow">СЛУЧАЙНЫЕ ПРЕДМЕТЫ</span>
        <h1>Паки</h1>
        <p>Открывай игровые наборы и пополняй коллекцию.</p>
      </section>

      {renderBalance()}

      <section className={`pack-showcase ${packOpening ? "is-opening" : ""}`}>
        <div className="pack-glow" />
        <div className="pack-box">
          <div className="pack-box-top">✦</div>
          <div className="pack-box-body">M</div>
          <div className="pack-box-ribbon" />
        </div>
        <span className="pack-tag">MARCANDE DROP</span>
        <h2>{packOpening ? "Открываем..." : "Mystery Pack"}</h2>
        <p>
          Внутри случайный предмет из игровой коллекции.
        </p>
        <div className="pack-cost">🪙 300</div>
        <button
          className="primary-button pack-open-button"
          onClick={openPack}
          disabled={packOpening}
        >
          {packOpening ? "Подожди..." : "Открыть пак"}
        </button>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <span className="eyebrow">ШАНСЫ ВЫПАДЕНИЯ</span>
            <h2>Редкость предметов</h2>
          </div>
        </div>

        <div className="chance-list">
          <div>
            <span className="chance-dot common" />
            <span>Обычный</span>
            <strong>40%</strong>
          </div>
          <div>
            <span className="chance-dot rare" />
            <span>Редкий</span>
            <strong>30%</strong>
          </div>
          <div>
            <span className="chance-dot epic" />
            <span>Эпический</span>
            <strong>20%</strong>
          </div>
          <div>
            <span className="chance-dot legendary" />
            <span>Легендарный</span>
            <strong>10%</strong>
          </div>
        </div>
        <p className="chance-note">
          Вероятности указаны для игрового набора. Все предметы и валюты
          являются частью симулятора.
        </p>
      </section>
    </>
  );

  const renderProfile = () => (
    <>
      <section className="page-heading">
        <span className="eyebrow">ЛИЧНЫЙ КАБИНЕТ</span>
        <h1>Профиль</h1>
        <p>Твоя игровая карточка и статистика.</p>
      </section>

      <section className="profile-card">
        <div className="profile-avatar">
          {avatarLetter}
          <span className="online-indicator" />
        </div>
        <h2>{game.displayName}</h2>
        <span className="profile-username">@{game.username}</span>
        <p>{game.bio}</p>
        <div className="profile-level-chip">
          УРОВЕНЬ {game.level}
        </div>
        <button
          className="secondary-button"
          onClick={() => {
            setNewName(game.displayName);
            setNewBio(game.bio);
            setProfileEditing(true);
          }}
        >
          Изменить профиль
        </button>
      </section>

      {profileEditing && (
        <div className="modal-backdrop">
          <div className="item-modal profile-edit-modal">
            <button
              className="modal-close"
              onClick={() => setProfileEditing(false)}
            >
              ×
            </button>
            <span className="eyebrow">НАСТРОЙКИ</span>
            <h2>Редактирование</h2>
            <label className="field-label">Имя</label>
            <input
              className="profile-input"
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
              maxLength={24}
            />
            <label className="field-label">О себе</label>
            <textarea
              className="profile-textarea"
              value={newBio}
              onChange={(event) => setNewBio(event.target.value)}
              maxLength={100}
            />
            <button className="primary-button" onClick={saveProfile}>
              Сохранить
            </button>
          </div>
        </div>
      )}

      <section className="section-block">
        <div className="section-heading">
          <div>
            <span className="eyebrow">ТВОИ РЕЗУЛЬТАТЫ</span>
            <h2>Статистика</h2>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <span>Уровень</span>
            <strong>{game.level}</strong>
          </div>
          <div className="stat-card">
            <span>Предметы</span>
            <strong>{game.inventory.length}</strong>
          </div>
          <div className="stat-card">
            <span>Покупки</span>
            <strong>{game.purchases}</strong>
          </div>
          <div className="stat-card">
            <span>Репутация</span>
            <strong>{game.reputation}</strong>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <span className="eyebrow">ПОСЛЕДНИЕ СОБЫТИЯ</span>
            <h2>История</h2>
          </div>
        </div>

        {game.history.length > 0 ? (
          <div className="history-list">
            {game.history.slice(0, 8).map((entry, index) => (
              <div className="history-entry" key={`${entry}-${index}`}>
                <span>✦</span>
                <strong>{entry}</strong>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-history">
            Здесь появятся твои игровые действия.
          </div>
        )}
      </section>
    </>
  );

  const renderNavigation = () => {
    const navigation: {
      id: Tab;
      icon: string;
      label: string;
    }[] = [
      { id: "home", icon: "⌂", label: "Главная" },
      { id: "market", icon: "▦", label: "Маркет" },
      { id: "gifts", icon: "◇", label: "Подарки" },
      { id: "tasks", icon: "⚡", label: "Задания" },
      { id: "profile", icon: "○", label: "Профиль" },
    ];

    return (
      <nav className="bottom-navigation">
        {navigation.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${activeTab === item.id ? "active" : ""}`}
            onClick={() => changeTab(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <small>{item.label}</small>
          </button>
        ))}
      </nav>
    );
  };

  const renderCurrentScreen = () => {
    switch (activeTab) {
      case "home":
        return renderHome();
      case "market":
        return renderMarket();
      case "gifts":
        return renderGifts();
      case "tasks":
        return renderTasks();
      case "packs":
        return renderPacks();
      case "profile":
        return renderProfile();
      default:
        return renderHome();
    }
  };

  return (
    <div className="app-shell">
      {renderHeader()}

      <main className="main-content">
        {renderCurrentScreen()}
      </main>

      {renderNavigation()}

      {notice && (
        <div className="toast-message" role="status">
          <span>✦</span>
          {notice}
        </div>
      )}

      <footer className="app-disclaimer">
        Симулятор. Игровые предметы и валюты, не реальные деньги
        и не реальные услуги.
      </footer>
    </div>
  );
}

export default App;
