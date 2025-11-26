
import { SiteConfig } from './types';
import { RESTAURANT_INFO } from './constants';

const STORAGE_KEY = 'khazaria_site_config';

const DEFAULT_CONFIG: SiteConfig = {
  seo: {
    title: 'Ресторан Хазария | Быстрая доставка в Саранске',
    description: 'Домашняя еда, большие порции и честные цены. Доставка шашлыка и выпечки за 45 минут.',
    favicon: '/vite.svg'
  },
  global: {
    logoText: 'ХАЗАРИЯ',
    phone: RESTAURANT_INFO.phone,
    address: `${RESTAURANT_INFO.city}, ${RESTAURANT_INFO.address}`,
    workHours: RESTAURANT_INFO.workHours,
    city: RESTAURANT_INFO.city
  },
  hero: {
    title: 'Домашняя еда в Саранске — к вашему столу за 45 мин',
    subtitle: 'Большие порции, как дома, по честной цене.',
    deliveryTime: RESTAURANT_INFO.deliveryTime,
    minOrder: RESTAURANT_INFO.minOrder,
    bgImage: 'https://picsum.photos/seed/meat_grill/1920/1080'
  },
  about: {
    missionTitle: 'Доставка еды «Хазария»',
    missionText: '«Хазария» – это честная, быстрая и домашняя доставка еды в Саранске. Для нас каждая доставка – больше, чем просто еда; это частичка домашнего уюта.',
    historyText: 'Название «Хазария» выбрано не случайно. Мы вдохновились идеей Хазарии как символа гостеприимства и объединения культур.'
  }
};

export function getConfig(): SiteConfig {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      // Merge with default to ensure new keys exist if schema changes
      return { ...DEFAULT_CONFIG, ...parsed };
    } catch (e) {
      console.error('Failed to parse config', e);
      return DEFAULT_CONFIG;
    }
  }
  return DEFAULT_CONFIG;
}

export function saveConfig(config: SiteConfig) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  // Dispatch event so other components can react
  window.dispatchEvent(new Event('configUpdated'));
}

export function resetConfig() {
  localStorage.removeItem(STORAGE_KEY);
  window.location.reload();
}

export async function loadConfig(): Promise<SiteConfig | null> {
  return getConfig();
}
