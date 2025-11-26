
import { SiteConfig } from './types';
import { RESTAURANT_INFO } from './constants';

const API_URL = '/api/settings.php'; // Путь к PHP файлу на хостинге

const DEFAULT_CONFIG: SiteConfig = {
  seo: {
    title: 'Ресторан Хазария | Быстрая доставка в Саранске',
    description: 'Домашняя еда, большие порции и честные цены. Доставка шашлыка и выпечки за 45 минут.',
    favicon: '/vite.svg'
  },
  global: {
    logoText: 'ХАЗАРИЯ',
    logoImage: '', 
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
    historyText: 'Название «Хазария» выбрано не случайно. Мы вдохновились идеей Хазарии как символа гостеприимства и объединения культур.',
    images: {
      intro: 'https://picsum.photos/seed/family_haza/800/600',
      historyBg: 'https://picsum.photos/seed/history_haza/800/800',
      founder: 'https://picsum.photos/seed/founder_haza/400/500',
      team: 'https://picsum.photos/seed/chef_team_haza/400/500',
      kitchen: 'https://picsum.photos/seed/grill_haza/800/600'
    }
  }
};

// Временное хранилище для текущей сессии (если API недоступен)
let cachedConfig: SiteConfig | null = null;

export function getConfig(): SiteConfig {
  return cachedConfig || DEFAULT_CONFIG;
}

export async function loadConfig(): Promise<SiteConfig> {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error('Network response was not ok');
    
    const data = await response.json();
    
    // Проверяем, пустой ли ответ (первый запуск)
    if (Object.keys(data).length === 0) {
        cachedConfig = DEFAULT_CONFIG;
        return DEFAULT_CONFIG;
    }

    // Мержим с дефолтным конфигом, чтобы старые структуры не ломались
    const merged = { ...DEFAULT_CONFIG, ...data };
    
    // Deep merge specific objects if needed
    if (data.about && !data.about.images) {
        merged.about.images = DEFAULT_CONFIG.about.images;
    }

    cachedConfig = merged;
    return merged;
  } catch (error) {
    console.warn('Не удалось загрузить конфиг с сервера (возможно, вы на локальном хосте без PHP). Используем дефолтный.', error);
    cachedConfig = DEFAULT_CONFIG;
    return DEFAULT_CONFIG;
  }
}

export async function saveConfig(config: SiteConfig, password?: string): Promise<boolean> {
  // Обновляем локальный кэш сразу для отзывчивости
  cachedConfig = config;
  window.dispatchEvent(new Event('configUpdated'));

  try {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            password: password, // Пароль для защиты от посторонних
            config: config
        })
    });

    const result = await response.json();

    if (!response.ok) {
        alert('Ошибка сохранения: ' + (result.error || 'Неизвестная ошибка'));
        return false;
    }

    return true;
  } catch (error) {
    console.error('Ошибка сохранения:', error);
    alert('Ошибка соединения с сервером. Проверьте api/settings.php');
    return false;
  }
}

export function resetConfig() {
    // Для сброса просто сохраняем дефолтный конфиг
    const password = prompt("Введите пароль администратора для сброса:");
    if(password) {
        saveConfig(DEFAULT_CONFIG, password).then(() => {
            window.location.reload();
        });
    }
}
