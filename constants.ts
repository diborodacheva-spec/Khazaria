
import { Category, MenuItem } from './types';

export const RESTAURANT_INFO = {
  name: "Хазария",
  city: "Саранск",
  address: "ул. Коммунистическая, 35",
  phone: "+7 (8342) 55-55-55",
  deliveryTime: "45 мин",
  minOrder: 1000,
  workHours: "11:00 - 23:00"
};

export const MENU_ITEMS: MenuItem[] = [
  // --- ОСНОВНЫЕ БЛЮДА ---
  {
    id: 'm1',
    name: 'Шашлык из свиной шейки',
    description: 'Нежное мясо с дымком. В комплекте: лаваш, маринованный лук, фирменный соус.',
    price: 600,
    weight: '300 г',
    image: 'https://picsum.photos/seed/pork_neck/600/400',
    category: Category.MAIN,
    popular: true
  },
  {
    id: 'm9',
    name: 'Шашлык из говяжьей мякоти',
    description: 'Сочная говядина, приготовленная на углях. В комплекте: лаваш, лук, соус.',
    price: 1000,
    weight: '250 г',
    image: 'https://picsum.photos/seed/beef_bbq/600/400',
    category: Category.MAIN
  },
  {
    id: 'm11',
    name: 'Хазария',
    description: 'Фирменное мясное блюдо на мангале. Сочный выбор для гурманов.',
    price: 900,
    weight: '400 г',
    image: 'https://picsum.photos/seed/haza_main/600/400',
    category: Category.MAIN,
    popular: true
  },
  {
    id: 'm2',
    name: 'Шашлык из куриного филе',
    description: 'Диетическое, сочное филе. В комплекте: лаваш, маринованный лук, фирменный соус.',
    price: 380,
    weight: '250 г',
    image: 'https://picsum.photos/seed/chicken_fillet/600/400',
    category: Category.MAIN
  },
  {
    id: 'm3',
    name: 'Крылья румяные',
    description: 'Куриные крылышки с хрустящей корочкой. В комплекте: лаваш, маринованный лук, фирменный соус.',
    price: 350,
    weight: '300 г',
    image: 'https://picsum.photos/seed/wings/600/400',
    category: Category.MAIN
  },
  {
    id: 'm4',
    name: 'Стейк бескостный из свиной шейки',
    description: 'Цельный кусок сочного мяса прожарки медиум-велл. В комплекте: лаваш, маринованный лук, фирменный соус.',
    price: 490,
    weight: '300 г',
    image: 'https://picsum.photos/seed/pork_steak/600/400',
    category: Category.MAIN
  },
  {
    id: 'm5',
    name: 'Свиные ребрышки',
    description: 'На пряных травах и из разных специй. В комплекте: лаваш, маринованный лук, фирменный соус.',
    price: 500,
    weight: '350 г',
    image: 'https://picsum.photos/seed/ribs/600/400',
    category: Category.MAIN
  },
  {
    id: 'm6',
    name: 'Люля-кебаб куриный',
    description: 'Рубленное куриное мясо со специями. В комплекте: лаваш, маринованный лук, фирменный соус.',
    price: 290,
    weight: '200 г',
    image: 'https://picsum.photos/seed/lula_chicken/600/400',
    category: Category.MAIN
  },
  {
    id: 'm7',
    name: 'Люля-кебаб свиной',
    description: 'Сочный люля из свинины. В комплекте: лаваш, маринованный лук, фирменный соус.',
    price: 310,
    weight: '200 г',
    image: 'https://picsum.photos/seed/lula_pork/600/400',
    category: Category.MAIN
  },
  {
    id: 'm8',
    name: 'Люля-кебаб свинина-говядина',
    description: 'Классический микс фарша. В комплекте: лаваш, маринованный лук, фирменный соус.',
    price: 360,
    weight: '200 г',
    image: 'https://picsum.photos/seed/lula_mix/600/400',
    category: Category.MAIN
  },

  // --- АССОРТИ ---
  {
    id: 'a1',
    name: 'Фирменная "Хазария" (Сет)',
    description: 'Большое плато лучших мясных деликатесов для большой компании. Шашлыки, люля, овощи.',
    price: 3500,
    weight: '2000 г',
    image: 'https://picsum.photos/seed/assorti_haza/600/400',
    category: Category.ASSORTED
  },
  {
    id: 'a2',
    name: 'Ассорти 1 кг',
    description: 'Микс разных видов шашлыка и люля общим весом 1 кг. Идеально для компании из 3-4 человек.',
    price: 1600,
    weight: '1000 г',
    image: 'https://picsum.photos/seed/assorti_1kg/600/400',
    category: Category.ASSORTED
  },
  {
    id: 'a3',
    name: 'Ассорти "На двоих"',
    description: 'Романтический ужин или сытный обед. Два вида мяса, гарнир и соусы.',
    price: 1400,
    weight: '700 г',
    image: 'https://picsum.photos/seed/assorti_2/600/400',
    category: Category.ASSORTED
  },
  {
    id: 'a4',
    name: 'Ассорти "На одного"',
    description: 'Сет для очень голодного человека. Шашлык, картофель и салат.',
    price: 750,
    weight: '400 г',
    image: 'https://picsum.photos/seed/assorti_1/600/400',
    category: Category.ASSORTED
  },

  // --- ГРИЛЬ (ОВОЩИ) ---
  {
    id: 'g1',
    name: 'Овощи на углях',
    description: 'Баклажан, помидор, болгарский перец, кабачок. Запеченные с дымком.',
    price: 350,
    weight: '300 г',
    image: 'https://picsum.photos/seed/grilled_veg/600/400',
    category: Category.GRILL_VEG
  },
  {
    id: 'g4',
    name: 'Грибы на углях',
    description: 'Сочные шампиньоны, приготовленные на мангале со специями.',
    price: 350,
    weight: '200 г',
    image: 'https://picsum.photos/seed/mushrooms_coal/600/400',
    category: Category.GRILL_VEG
  },
  {
    id: 'g2',
    name: 'Шампиньоны с беконом',
    description: 'Сочные грибочки, обернутые в бекон, приготовленные на мангале.',
    price: 450,
    weight: '200 г',
    image: 'https://picsum.photos/seed/mushrooms_bacon/600/400',
    category: Category.GRILL_VEG,
    popular: true
  },
  {
    id: 'g3',
    name: 'Питяки',
    description: 'Картошка в маринаде прожаренная на открытом огне, как в деревне.',
    price: 190,
    weight: '250 г',
    image: 'https://picsum.photos/seed/potatoes_grill/600/400',
    category: Category.GRILL_VEG,
    new: true
  },

  // --- ФРИТЮР ---
  {
    id: 'f1',
    name: 'Картофель фри',
    description: 'Золотистая соломка. Сырный соус в подарок!',
    price: 140,
    weight: '150 г',
    image: 'https://picsum.photos/seed/fries/600/400',
    category: Category.FRIES
  },
  {
    id: 'f2',
    name: 'Наггетсы хрустящие (6 шт)',
    description: 'Нежное куриное филе в панировке. Сырный соус в подарок!',
    price: 150,
    weight: '6 шт',
    image: 'https://picsum.photos/seed/nuggets/600/400',
    category: Category.FRIES
  },
  {
    id: 'f4',
    name: 'Наггетсы (4 шт)',
    description: 'Небольшая порция хрустящих наггетсов.',
    price: 100,
    weight: '4 шт',
    image: 'https://picsum.photos/seed/nuggets_small/600/400',
    category: Category.FRIES
  },
  {
    id: 'f3',
    name: 'Стрипсы',
    description: 'Куриные полоски в острой панировке. Сырный соус в подарок!',
    price: 170,
    weight: '3 шт',
    image: 'https://picsum.photos/seed/strips/600/400',
    category: Category.FRIES
  },

  // --- ЗАКУСКИ ---
  {
    id: 's6',
    name: 'Пицца Пепперони',
    description: 'Классическая пицца с пикантной колбаской пепперони и сыром.',
    price: 620,
    weight: '450 г',
    image: 'https://picsum.photos/seed/pizza_pepperoni/600/400',
    category: Category.MAIN,
    popular: true
  },
  {
    id: 's5',
    name: 'Хачапури по-аджарски',
    description: 'Знаменитая лодочка с сыром сулугуни и яйцом.',
    price: 520,
    weight: '350 г',
    image: 'https://picsum.photos/seed/khachapuri/600/400',
    category: Category.SNACKS,
    popular: true
  },
  {
    id: 's7',
    name: 'Овощная нарезка',
    description: 'Свежие огурцы, помидоры, зелень. Идеальное дополнение к мясу.',
    price: 300,
    weight: '250 г',
    image: 'https://picsum.photos/seed/veg_cut/600/400',
    category: Category.SNACKS
  },
  {
    id: 's1',
    name: 'Сэндвич',
    description: 'Сытный сэндвич с ветчиной, сыром и свежими овощами.',
    price: 250,
    weight: '250 г',
    image: 'https://picsum.photos/seed/sandwich/600/400',
    category: Category.SNACKS
  },
  {
    id: 's2',
    name: 'Хот-дог',
    description: 'Классический хот-дог с сосиской гриль, горчицей и кетчупом.',
    price: 190,
    weight: '200 г',
    image: 'https://picsum.photos/seed/hotdog/600/400',
    category: Category.SNACKS
  },
  {
    id: 's3',
    name: 'Шаурма классическая',
    description: 'Сочная курица, овощи и фирменный соус в хрустящем лаваше.',
    price: 260,
    weight: '350 г',
    image: 'https://picsum.photos/seed/shawarma/600/400',
    category: Category.SNACKS,
    popular: true
  },
  {
    id: 's4',
    name: 'Шаурма в кляре',
    description: 'Наша новинка! Классическая шаурма, обжаренная в хрустящем кляре.',
    price: 320,
    weight: '400 г',
    image: 'https://picsum.photos/seed/shawarma_fried/600/400',
    category: Category.SNACKS,
    new: true
  },

  // --- НАПИТКИ ---
  {
    id: 'd1',
    name: 'Coca-Cola',
    description: 'Классическая газировка в стекле.',
    price: 130,
    weight: '0.33 л',
    image: 'https://picsum.photos/seed/cola/600/400',
    category: Category.DRINKS
  },
  {
    id: 'd2',
    name: 'Лимонад домашний',
    description: 'Освежающий напиток собственного приготовления.',
    price: 300,
    weight: '1 л',
    image: 'https://picsum.photos/seed/lemonade/600/400',
    category: Category.DRINKS
  },

  // --- ДОПОЛНИТЕЛЬНО ---
  {
    id: 'e1',
    name: 'Тандырная лепешка',
    description: 'Свежая, горячая, из тандыра.',
    price: 80,
    weight: '1 шт',
    image: 'https://picsum.photos/seed/bread_tandoor/600/400',
    category: Category.EXTRAS
  },
  {
    id: 'e2',
    name: 'Соус фирменный шашлычный',
    description: 'Томатный соус с зеленью и специями.',
    price: 50,
    weight: '50 г',
    image: 'https://picsum.photos/seed/sauce_red/600/400',
    category: Category.EXTRAS
  },
  {
    id: 'e3',
    name: 'Соус сырный',
    description: 'Нежный сливочно-сырный вкус.',
    price: 50,
    weight: '50 г',
    image: 'https://picsum.photos/seed/sauce_cheese/600/400',
    category: Category.EXTRAS
  },
  {
    id: 'e4',
    name: 'Лук маринованный',
    description: 'Хрустящий лук с укропом и уксусом.',
    price: 40,
    weight: '100 г',
    image: 'https://picsum.photos/seed/onion/600/400',
    category: Category.EXTRAS
  }
];
