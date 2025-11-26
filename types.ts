
export enum Category {
  MAIN = 'Основные блюда',
  ASSORTED = 'Ассорти',
  GRILL_VEG = 'Овощи на углях',
  FRIES = 'Фритюр',
  SNACKS = 'Закуски',
  DRINKS = 'Напитки',
  EXTRAS = 'Дополнительно'
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  weight: string;
  image: string;
  category: Category;
  spicy?: boolean;
  popular?: boolean;
  new?: boolean; // Added support for "New" badge
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export interface OrderForm {
  name: string;
  phone: string;
  address: string;
  comment: string;
  promoCode?: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

// --- Admin / Config Types ---

export interface SiteConfig {
  seo: {
    title: string;
    description: string;
    favicon: string; // URL or Base64
  };
  global: {
    logoText: string;
    logoImage?: string; // URL or Base64
    phone: string;
    address: string;
    workHours: string;
    city: string;
  };
  hero: {
    title: string;
    subtitle: string;
    deliveryTime: string;
    minOrder: number;
    bgImage: string;
  };
  about: {
    missionTitle: string;
    missionText: string;
    historyText: string;
    images: {
      intro: string;
      historyBg: string;
      founder: string;
      team: string;
      kitchen: string;
    }
  };
}
