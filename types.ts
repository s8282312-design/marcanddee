
export const GAME_SCHEMA_VERSION = 1;

export type CurrencyType = "coins" | "stars" | "gram" | "usdt";

export type Rarity =
  | "common"
  | "rare"
  | "epic"
  | "legendary"
  | "mythic";

export type ItemType =
  | "standard_gift"
  | "collectible_gift"
  | "number"
  | "nft"
  | "pack";

export type ScreenId =
  | "home"
  | "market"
  | "gifts"
  | "tasks"
  | "packs"
  | "profile"
  | "history"
  | "settings";

export interface Wallet {
  coins: number;
  stars: number;
  gram: number;
  usdt: number;
}

export interface PlayerProfile {
  id: string;
  displayName: string;
  username: string;
  bio: string;
  avatarUrl: string;
  level: number;
  experience: number;
  reputation: number;
  createdAt: number;
  lastLoginDate: string;
}

export interface GameItem {
  id: string;
  name: string;
  description: string;
  type: ItemType;
  rarity: Rarity;
  image: string;
  price: number;
  currency: CurrencyType;
  quantity: number;
  limited: boolean;
  createdAt: number;
}

export interface InventoryItem {
  instanceId: string;
  itemId: string;
  acquiredAt: number;
  upgraded: boolean;
  favorite: boolean;
  serialNumber?: number;
  model?: string;
  backdrop?: string;
  symbol?: string;
}

export interface GameTask {
  id: string;
  title: string;
  description: string;
  reward: number;
  rewardCurrency: CurrencyType;
  experienceReward: number;
  completed: boolean;
  claimed: boolean;
  progress: number;
  target: number;
  category: "daily" | "achievement" | "regular";
  resetDate?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  requirement: number;
  progress: number;
  unlocked: boolean;
  claimed: boolean;
  reward: number;
}

export interface Transaction {
  id: string;
  title: string;
  description: string;
  amount: number;
  currency: CurrencyType;
  type: "earned" | "spent";
  timestamp: number;
}

export interface GameSettings {
  soundEnabled: boolean;
  animationsEnabled: boolean;
  hapticsEnabled: boolean;
  reducedMotion: boolean;
  language: "ru";
}

export interface GameState {
  schemaVersion: number;
  profile: PlayerProfile;
  wallet: Wallet;
  inventory: InventoryItem[];
  tasks: GameTask[];
  achievements: Achievement[];
  transactions: Transaction[];
  settings: GameSettings;
  statistics: {
    purchases: number;
    openedPacks: number;
    collectedGifts: number;
    completedTasks: number;
    totalExperience: number;
    totalSpent: number;
    totalEarned: number;
  };
  activeScreen: ScreenId;
  onboardingCompleted: boolean;
  dailyRewardClaimed: boolean;
  lastDailyRewardDate: string;
}

export interface SaveResult {
  success: boolean;
  message: string;
  timestamp: number;
}

export interface MigrationResult {
  state: GameState;
  migrated: boolean;
  previousVersion: number;
  currentVersion: number;
}

export interface EconomyItem {
  id: string;
  name: string;
  price: number;
  currency: CurrencyType;
  rarity: Rarity;
  type: ItemType;
  description: string;
}

export interface PackDrop {
  itemId: string;
  probability: number;
  rarity: Rarity;
}

export interface PackDefinition {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: CurrencyType;
  drops: PackDrop[];
}

export interface NavigationItem {
  id: ScreenId;
  title: string;
  icon: string;
  disabled?: boolean;
  badge?: number;
}

export interface NotificationMessage {
  id: string;
  title: string;
  description: string;
  type: "success" | "error" | "info" | "warning";
  createdAt: number;
  read: boolean;
}

export interface DailyReward {
  day: number;
  coins: number;
  experience: number;
  claimed: boolean;
}

export interface UserProgress {
  currentLevel: number;
  currentExperience: number;
  experienceToNextLevel: number;
  percentage: number;
}

export interface PurchaseRequest {
  itemId: string;
  quantity: number;
  currency: CurrencyType;
}

export interface PurchaseResult {
  success: boolean;
  message: string;
  item?: InventoryItem;
  balance?: number;
}

export interface PackOpeningResult {
  success: boolean;
  message: string;
  item?: GameItem;
  rarity?: Rarity;
}

export interface GameEvent {
  id: string;
  type: string;
  payload: Record<string, unknown>;
  timestamp: number;
}

export interface CloudStorageAdapter {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<boolean>;
  removeItem(key: string): Promise<boolean>;
}

export interface StorageAdapter {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<boolean>;
  removeItem(key: string): Promise<boolean>;
}

export interface GameError {
  code: string;
  message: string;
  details?: string;
  timestamp: number;
}

export type GameAction =
  | { type: "SET_SCREEN"; payload: ScreenId }
  | { type: "ADD_CURRENCY"; currency: CurrencyType; amount: number }
  | { type: "SPEND_CURRENCY"; currency: CurrencyType; amount: number }
  | { type: "ADD_EXPERIENCE"; amount: number }
  | { type: "ADD_ITEM"; item: InventoryItem }
  | { type: "REMOVE_ITEM"; instanceId: string }
  | { type: "UPDATE_PROFILE"; payload: Partial<PlayerProfile> }
  | { type: "COMPLETE_TASK"; taskId: string }
  | { type: "CLAIM_TASK"; taskId: string }
  | { type: "RESET_DAILY_TASKS"; date: string }
  | { type: "CLAIM_DAILY_REWARD"; date: string }
  | { type: "RESET_GAME" };

export type GameReducer = (
  state: GameState,
  action: GameAction,
) => GameState;

export type StateListener = (
  state: GameState,
  previousState: GameState,
) => void;

export type Unsubscribe = () => void;

export interface StateStore {
  getState(): GameState;
  dispatch(action: GameAction): void;
  subscribe(listener: StateListener): Unsubscribe;
}

export const CURRENCY_LABELS: Record<CurrencyType, string> = {
  coins: "Игровые монеты",
  stars: "Игровые Stars",
  gram: "Игровой Gram",
  usdt: "Игровой USDT",
};

export const RARITY_LABELS: Record<Rarity, string> = {
  common: "Обычный",
  rare: "Редкий",
  epic: "Эпический",
  legendary: "Легендарный",
  mythic: "Мифический",
};

export const RARITY_COLORS: Record<Rarity, string> = {
  common: "#9aa5b7",
  rare: "#58a6e8",
  epic: "#a477ed",
  legendary: "#e7b452",
  mythic: "#ef6da8",
};

export const SCREEN_LABELS: Record<ScreenId, string> = {
  home: "Главная",
  market: "Маркет",
  gifts: "Подарки",
  tasks: "Задания",
  packs: "Паки",
  profile: "Профиль",
  history: "История",
  settings: "Настройки",
};

export const DEFAULT_WALLET: Wallet = {
  coins: 1200,
  stars: 600,
  gram: 100,
  usdt: 100,
};

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  animationsEnabled: true,
  hapticsEnabled: true,
  reducedMotion: false,
  language: "ru",
};
