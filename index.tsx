
import { MENU_ITEMS } from './constants';
import { Category, MenuItem } from './types';
import { sendMessageToGemini } from './services/geminiService';
import { getConfig, saveConfig, resetConfig, loadConfig } from './config';

// --- State ---
let cart: { item: MenuItem; quantity: number }[] = [];
let activeCategory: string = 'Хиты продаж'; // Default to popular items
let chatHistory: { role: 'user' | 'model'; text: string }[] = [];
let config = getConfig(); // Initial Sync Config (default)

// --- Initialization ---
document.addEventListener('DOMContentLoaded', async () => {
  // Load config from Server/DB (Async)
  const loadedConfig = await loadConfig();
  if (loadedConfig) {
      config = loadedConfig;
  }

  const path = window.location.pathname;

  // Always render shared info (Header/Footer/SEO)
  renderInfo();

  // Page Specific Logic
  if (path.includes('manage.html')) {
    initAdminPage();
  } else if (path.includes('about.html')) {
    setupParallax();
    renderAboutPageImages();
    // Re-init icons for about page specifically
    // @ts-ignore
    if (window.lucide) window.lucide.createIcons();
  } else {
    // Default / Index
    renderCategories();
    renderMenu(activeCategory);
    updateCartUI();
    setupChat();
    setupReviewModal();
    
    // Event Listeners (Cart/Order)
    setupEventListeners();
  }
  
  // Initialize Lucide Icons Globally
  // @ts-ignore
  if (window.lucide) {
      // @ts-ignore
      window.lucide.createIcons();
  }
});

// --- Info Rendering ---
function renderInfo() {
  // Update HTML Title & Meta
  const titleEl = document.getElementById('dynamic-title');
  if(titleEl) titleEl.textContent = config.seo.title;

  const metaDesc = document.getElementById('dynamic-meta-desc');
  if(metaDesc) metaDesc.setAttribute('content', config.seo.description);
  
  const favicon = document.getElementById('dynamic-favicon');
  if(favicon) favicon.setAttribute('href', config.seo.favicon);

  // Logo Logic (Image vs Text)
  const logoImg = document.getElementById('header-logo-img') as HTMLImageElement;
  const logoContainer = document.getElementById('header-logo-container');
  const logoText = document.getElementById('header-logo-text');

  if (config.global.logoImage && logoImg) {
      logoImg.src = config.global.logoImage;
      logoImg.classList.remove('hidden');
      if(logoContainer) logoContainer.classList.add('hidden');
  } else {
      if(logoImg) logoImg.classList.add('hidden');
      if(logoContainer) logoContainer.classList.remove('hidden');
      if(logoText) logoText.textContent = config.global.logoText;
  }

  // Contact Info
  setText('header-phone', config.global.phone);
  setText('header-hours', config.global.workHours);
  
  // Hero (Only exists on index usually, but safe to check)
  setText('hero-title', config.hero.title, true); // Allow HTML/Breaks
  setText('hero-subtitle', config.hero.subtitle);
  setText('hero-min-order', config.hero.minOrder.toString());
  setText('hero-delivery-time', config.hero.deliveryTime);
  
  // Hero BG
  const heroBg = document.getElementById('hero-bg-img') as HTMLImageElement;
  if(heroBg) heroBg.src = config.hero.bgImage;

  // Guarantees section
  setText('guarantees-time', config.hero.deliveryTime);
  
  // Delivery section
  setText('delivery-min-free', config.hero.minOrder.toString());

  // Footer
  setText('footer-address', config.global.address);
  setText('footer-phone', config.global.phone);
  setText('footer-hours', config.global.workHours);
  
  const phoneLink = document.getElementById('footer-phone') as HTMLAnchorElement;
  if(phoneLink) phoneLink.href = `tel:${config.global.phone}`;
}

function renderAboutPageImages() {
    if (!config.about.images) return;
    
    setSrc('about-intro-img', config.about.images.intro);
    setSrc('history-parallax-img', config.about.images.historyBg);
    setSrc('about-founder-img', config.about.images.founder);
    setSrc('about-team-img', config.about.images.team);
    setSrc('about-kitchen-img', config.about.images.kitchen);
}

function setText(id: string, text: string, asHtml: boolean = false) {
  const el = document.getElementById(id);
  if (el) {
    if(asHtml) el.innerHTML = text;
    else el.textContent = text;
  }
}

function setSrc(id: string, src: string) {
    const el = document.getElementById(id) as HTMLImageElement;
    if (el && src) el.src = src;
}

// --- Admin Page Logic ---
function initAdminPage() {
  const save = document.getElementById('admin-save');
  const reset = document.getElementById('admin-reset');
  const exportBtn = document.getElementById('admin-export');
  const importInput = document.getElementById('admin-import');
  const tabs = document.querySelectorAll('.admin-tab');

  // Fill Inputs with current config
  fillAdminInputs();

  // File Upload Logic (Base64)
  document.querySelectorAll('.admin-file-upload').forEach(input => {
      input.addEventListener('change', (e) => {
          const file = (e.target as HTMLInputElement).files?.[0];
          const targetId = (e.target as HTMLElement).dataset.target;
          if (file && targetId) {
              const reader = new FileReader();
              reader.onload = (ev) => {
                  const base64 = ev.target?.result as string;
                  const targetInput = document.getElementById(targetId) as HTMLInputElement;
                  if (targetInput) {
                      targetInput.value = base64;
                      
                      // Previews
                      if(targetId === 'admin-hero-bg') {
                          const preview = document.getElementById('admin-hero-preview') as HTMLImageElement;
                          if(preview) preview.src = base64;
                      }
                      if(targetId === 'admin-logo-img') {
                          const preview = document.getElementById('admin-logo-preview') as HTMLImageElement;
                          if(preview) preview.src = base64;
                      }
                  }
              };
              reader.readAsDataURL(file);
          }
      });
  });

  // Export Config
  exportBtn?.addEventListener('click', () => {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(config, null, 2));
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href", dataStr);
      downloadAnchorNode.setAttribute("download", "site-config.json");
      document.body.appendChild(downloadAnchorNode); 
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
  });

  // Import Config
  importInput?.addEventListener('change', (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = async (ev) => {
          try {
              const importedConfig = JSON.parse(ev.target?.result as string);
              // For import we just update local state, not DB until save is clicked
              config = importedConfig;
              fillAdminInputs();
              alert('Конфиг загружен в форму. Введите пароль и нажмите "Сохранить в БД", чтобы применить.');
          } catch (err) {
              alert('Ошибка при чтении файла конфигурации.');
          }
      };
      reader.readAsText(file);
  });

  // Tabs Switching
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Remove active class
      tabs.forEach(t => {
        t.classList.remove('border-b-2', 'border-brand-600', 'text-brand-600', 'bg-white');
        t.classList.add('text-stone-500');
      });
      // Add active class
      tab.classList.remove('text-stone-500');
      tab.classList.add('border-b-2', 'border-brand-600', 'text-brand-600', 'bg-white');
      
      // Show content
      const target = (tab as HTMLElement).dataset.tab;
      document.querySelectorAll('.admin-tab-content').forEach(c => c.classList.add('hidden'));
      document.getElementById(`tab-${target}`)?.classList.remove('hidden');
    });
  });

  // Save Action
  save?.addEventListener('click', async () => {
    const btn = save as HTMLButtonElement;
    const passwordInput = document.getElementById('admin-password') as HTMLInputElement;
    const password = passwordInput.value;

    if(!password) {
        alert('Пожалуйста, введите пароль администратора.');
        return;
    }

    btn.disabled = true;
    btn.textContent = 'Сохранение...';

    const newConfig = { ...config };
    
    // General
    newConfig.seo.title = (document.getElementById('admin-seo-title') as HTMLInputElement).value;
    newConfig.seo.description = (document.getElementById('admin-seo-desc') as HTMLTextAreaElement).value;
    newConfig.seo.favicon = (document.getElementById('admin-seo-fav') as HTMLInputElement).value;
    
    newConfig.global.logoText = (document.getElementById('admin-logo-text') as HTMLInputElement).value;
    newConfig.global.logoImage = (document.getElementById('admin-logo-img') as HTMLInputElement).value;
    
    newConfig.global.phone = (document.getElementById('admin-phone') as HTMLInputElement).value;
    newConfig.global.workHours = (document.getElementById('admin-hours') as HTMLInputElement).value;
    newConfig.global.address = (document.getElementById('admin-address') as HTMLInputElement).value;

    // Hero
    newConfig.hero.title = (document.getElementById('admin-hero-title') as HTMLInputElement).value;
    newConfig.hero.subtitle = (document.getElementById('admin-hero-subtitle') as HTMLInputElement).value;
    newConfig.hero.bgImage = (document.getElementById('admin-hero-bg') as HTMLInputElement).value;
    newConfig.hero.deliveryTime = (document.getElementById('admin-hero-time') as HTMLInputElement).value;
    newConfig.hero.minOrder = parseInt((document.getElementById('admin-hero-min') as HTMLInputElement).value) || 0;

    // About
    newConfig.about.missionTitle = (document.getElementById('admin-about-m-title') as HTMLInputElement).value;
    newConfig.about.missionText = (document.getElementById('admin-about-m-text') as HTMLTextAreaElement).value;
    newConfig.about.historyText = (document.getElementById('admin-about-h-text') as HTMLTextAreaElement).value;
    
    // About Images
    if(!newConfig.about.images) newConfig.about.images = { intro: '', historyBg: '', founder: '', team: '', kitchen: '' };
    newConfig.about.images.intro = (document.getElementById('admin-about-img-intro') as HTMLInputElement).value;
    newConfig.about.images.historyBg = (document.getElementById('admin-about-img-hist') as HTMLInputElement).value;
    newConfig.about.images.founder = (document.getElementById('admin-about-img-founder') as HTMLInputElement).value;
    newConfig.about.images.team = (document.getElementById('admin-about-img-team') as HTMLInputElement).value;
    newConfig.about.images.kitchen = (document.getElementById('admin-about-img-kitchen') as HTMLInputElement).value;

    const success = await saveConfig(newConfig, password);
    
    if(success) {
        btn.textContent = 'Сохранено!';
        setTimeout(() => {
            btn.disabled = false;
            btn.textContent = 'Сохранить в БД';
            window.location.reload(); 
        }, 1000);
    } else {
        btn.textContent = 'Ошибка!';
        setTimeout(() => {
            btn.disabled = false;
            btn.textContent = 'Сохранить в БД';
        }, 2000);
    }
  });

  // Reset Action
  reset?.addEventListener('click', async () => {
      if(confirm('Вы уверены? Это действие необратимо и вернет сайт к заводским настройкам.')) {
          resetConfig();
      }
  });
}

function fillAdminInputs() {
    setInputValue('admin-seo-title', config.seo.title);
    setInputValue('admin-seo-desc', config.seo.description);
    setInputValue('admin-seo-fav', config.seo.favicon);
    
    setInputValue('admin-logo-text', config.global.logoText);
    setInputValue('admin-logo-img', config.global.logoImage || '');
    const logoPreview = document.getElementById('admin-logo-preview') as HTMLImageElement;
    if(logoPreview && config.global.logoImage) logoPreview.src = config.global.logoImage;

    setInputValue('admin-phone', config.global.phone);
    setInputValue('admin-hours', config.global.workHours);
    setInputValue('admin-address', config.global.address);

    setInputValue('admin-hero-title', config.hero.title);
    setInputValue('admin-hero-subtitle', config.hero.subtitle);
    setInputValue('admin-hero-bg', config.hero.bgImage);
    setInputValue('admin-hero-time', config.hero.deliveryTime);
    setInputValue('admin-hero-min', config.hero.minOrder);

    const heroPreview = document.getElementById('admin-hero-preview') as HTMLImageElement;
    if(heroPreview) heroPreview.src = config.hero.bgImage;

    setInputValue('admin-about-m-title', config.about.missionTitle);
    setInputValue('admin-about-m-text', config.about.missionText);
    setInputValue('admin-about-h-text', config.about.historyText);

    if(config.about.images) {
        setInputValue('admin-about-img-intro', config.about.images.intro);
        setInputValue('admin-about-img-hist', config.about.images.historyBg);
        setInputValue('admin-about-img-founder', config.about.images.founder);
        setInputValue('admin-about-img-team', config.about.images.team);
        setInputValue('admin-about-img-kitchen', config.about.images.kitchen);
    }
}

function setInputValue(id: string, val: any) {
    const el = document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement;
    if (el) el.value = val;
}

// --- Menu Logic ---
function renderCategories() {
  const container = document.getElementById('categories-container');
  if (!container) return;

  container.innerHTML = '';
  
  // Inject "Popular" as the first category
  const allCategories = ['Хиты продаж', ...Object.values(Category)];

  allCategories.forEach(cat => {
    const btn = document.createElement('button');
    btn.textContent = cat;
    btn.className = `px-6 py-3 rounded-full font-medium transition-all duration-300 text-sm md:text-base ${
      cat === activeCategory 
        ? 'bg-stone-900 text-white shadow-lg ring-2 ring-stone-900 ring-offset-2' 
        : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200 hover:border-stone-300'
    }`;
    btn.onclick = () => {
      activeCategory = cat;
      renderCategories(); // Re-render to update active state styles
      renderMenu(cat);
    };
    container.appendChild(btn);
  });
}

function renderMenu(category: string) {
  const grid = document.getElementById('menu-grid');
  if (!grid) return;

  grid.innerHTML = '';
  
  let items;
  if (category === 'Хиты продаж') {
    items = MENU_ITEMS.filter(item => item.popular);
  } else {
    items = MENU_ITEMS.filter(item => item.category === category);
  }

  items.forEach(item => {
    const el = document.createElement('div');
    // Added hover:-translate-y-1 for lift effect
    el.className = 'bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 group border border-stone-100 flex flex-col h-full';
    el.innerHTML = `
      <div class="relative h-64 overflow-hidden">
        <!-- Changed scale-105 to scale-110 for more visible zoom -->
        <img src="${item.image}" alt="${item.name}" class="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"/>
        <div class="absolute top-3 left-3 flex flex-col gap-2">
          ${item.new ? '<span class="bg-green-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-md flex items-center gap-1"><i data-lucide="sparkles" class="w-3 h-3 fill-current"></i> НОВИНКА</span>' : ''}
          ${item.popular ? '<span class="bg-amber-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-md flex items-center gap-1"><i data-lucide="star" class="w-3 h-3 fill-current"></i> ХИТ</span>' : ''}
          ${item.spicy ? '<span class="bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-md flex items-center gap-1"><i data-lucide="flame" class="w-3 h-3 fill-current"></i> ОСТРОЕ</span>' : ''}
        </div>
      </div>
      <div class="p-6 flex flex-col flex-1">
        <div class="mb-3">
          <h3 class="font-bold text-xl leading-tight text-stone-900 font-serif mb-1">${item.name}</h3>
        </div>
        
        <p class="text-stone-500 text-sm mb-5 leading-relaxed flex-1">${item.description}</p>
        
        <div class="flex items-center gap-2 mb-6 text-stone-500 text-sm font-medium bg-stone-50 p-2 rounded-lg border border-stone-100 self-start">
             <i data-lucide="scale" class="w-4 h-4 text-brand-600"></i>
             <span class="font-bold text-stone-700">${item.weight}</span>
             <span class="w-1 h-1 bg-stone-300 rounded-full mx-1"></span>
             <span>Честная порция</span>
        </div>

        <div class="flex items-center justify-between mt-auto pt-4 border-t border-stone-100">
          <div class="flex flex-col">
             <span class="text-2xl font-bold text-stone-900">${item.price} ₽</span>
          </div>
          <!-- Added hover:scale-105 and hover:shadow-brand-500/50 -->
          <button class="add-to-cart-btn bg-brand-600 hover:bg-brand-700 text-white px-6 py-3 rounded-xl transition-all shadow-lg hover:shadow-brand-500/50 hover:scale-105 flex items-center gap-2 font-bold group/btn" data-id="${item.id}">
             <span>В корзину</span>
             <i data-lucide="plus" class="w-5 h-5 group-hover/btn:rotate-90 transition-transform"></i>
          </button>
        </div>
      </div>
    `;
    grid.appendChild(el);
  });

  // Re-init icons for new elements
  // @ts-ignore
  if (window.lucide) window.lucide.createIcons();

  // Attach event listeners to new buttons with feedback animation
  document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const button = e.currentTarget as HTMLElement;
      const id = button.dataset.id;
      
      if (id) {
        addToCart(id);
        
        // Button Feedback Animation
        const originalContent = button.innerHTML;
        const originalClass = button.className;
        
        // Change button state to success
        button.innerHTML = `<span>Добавлено</span> <i data-lucide="check" class="w-5 h-5 animate-bounce"></i>`;
        button.classList.remove('bg-brand-600', 'hover:bg-brand-700', 'shadow-lg', 'hover:shadow-brand-500/50', 'hover:scale-105');
        button.classList.add('bg-green-600', 'hover:bg-green-700', 'shadow-inner', 'cursor-default');
        
        // Re-init check icon
        // @ts-ignore
        if (window.lucide) window.lucide.createIcons();

        // Revert after delay
        setTimeout(() => {
            button.className = originalClass;
            button.innerHTML = originalContent;
            // @ts-ignore
            if (window.lucide) window.lucide.createIcons();
        }, 1500);
      }
    });
  });
}

// --- Cart Logic ---
function addToCart(id: string) {
  const item = MENU_ITEMS.find(i => i.id === id);
  if (!item) return;

  const existing = cart.find(i => i.item.id === id);
  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ item, quantity: 1 });
  }
  updateCartUI();
  // Do not auto-open cart to allow user to see button animation feedback
  // openCart(); 
}

function removeFromCart(id: string) {
  cart = cart.filter(i => i.item.id !== id);
  updateCartUI();
}

function changeQuantity(id: string, delta: number) {
  const existing = cart.find(i => i.item.id === id);
  if (existing) {
    existing.quantity += delta;
    if (existing.quantity <= 0) {
      removeFromCart(id);
    } else {
      updateCartUI();
    }
  }
}

function updateCartUI() {
  const badge = document.getElementById('cart-badge');
  const itemsContainer = document.getElementById('cart-items');
  const emptyState = document.getElementById('cart-empty');
  const footer = document.getElementById('cart-footer');
  const totalEl = document.getElementById('cart-total');

  if (!badge || !itemsContainer || !emptyState || !footer || !totalEl) return;

  const totalCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = cart.reduce((sum, i) => sum + (i.item.price * i.quantity), 0);

  // Update Badge
  badge.textContent = totalCount.toString();
  badge.classList.toggle('hidden', totalCount === 0);

  // Toggle Empty/List
  if (cart.length === 0) {
    itemsContainer.classList.add('hidden');
    emptyState.classList.remove('hidden');
    footer.classList.add('hidden');
  } else {
    itemsContainer.classList.remove('hidden');
    emptyState.classList.add('hidden');
    footer.classList.remove('hidden');
  }

  // Render Items
  itemsContainer.innerHTML = '';
  cart.forEach(entry => {
    const el = document.createElement('div');
    el.className = 'flex gap-4';
    el.innerHTML = `
      <img src="${entry.item.image}" alt="${entry.item.name}" class="w-20 h-20 object-cover rounded-lg" />
      <div class="flex-1">
        <h4 class="font-bold text-stone-900 line-clamp-1">${entry.item.name}</h4>
        <p class="text-stone-500 text-sm mb-2">${entry.item.price} ₽</p>
        <div class="flex items-center gap-3">
          <div class="flex items-center border border-stone-200 rounded-lg">
            <button class="cart-qty-btn p-1 hover:bg-stone-100 transition-colors" data-id="${entry.item.id}" data-delta="-1"><i data-lucide="minus" class="w-4 h-4 text-stone-600"></i></button>
            <span class="w-8 text-center text-sm font-medium">${entry.quantity}</span>
            <button class="cart-qty-btn p-1 hover:bg-stone-100 transition-colors" data-id="${entry.item.id}" data-delta="1"><i data-lucide="plus" class="w-4 h-4 text-stone-600"></i></button>
          </div>
          <button class="cart-remove-btn text-stone-400 hover:text-red-500 transition-colors ml-auto" data-id="${entry.item.id}">
            <i data-lucide="trash-2" class="w-5 h-5"></i>
          </button>
        </div>
      </div>
    `;
    itemsContainer.appendChild(el);
  });

  // Render Summary in Footer
  const summaryEl = document.getElementById('cart-summary');
  if (summaryEl) {
     summaryEl.innerHTML = '';
     cart.forEach(item => {
        const div = document.createElement('div');
        div.className = 'flex justify-between text-sm mb-2 text-stone-600';
        div.innerHTML = `
          <span>${item.item.name} <span class="text-xs bg-stone-200 px-1.5 py-0.5 rounded-md ml-1 text-stone-700">x${item.quantity}</span></span>
          <span>${item.item.price * item.quantity} ₽</span>
        `;
        summaryEl.appendChild(div);
     });
  }

  totalEl.textContent = `${totalPrice} ₽`;

  // Re-attach listeners
  // @ts-ignore
  if (window.lucide) window.lucide.createIcons();
  
  document.querySelectorAll('.cart-qty-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
       const id = (e.currentTarget as HTMLElement).dataset.id;
       const delta = parseInt((e.currentTarget as HTMLElement).dataset.delta || '0');
       if (id) changeQuantity(id, delta);
    });
  });

  document.querySelectorAll('.cart-remove-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
       const id = (e.currentTarget as HTMLElement).dataset.id;
       if (id) removeFromCart(id);
    });
  });
}

function openCart() {
  const modal = document.getElementById('cart-modal');
  const cartView = document.getElementById('cart-view');
  const successView = document.getElementById('order-success-view');

  if(modal && cartView && successView) {
      modal.classList.remove('hidden');
      cartView.classList.remove('hidden');
      successView.classList.add('hidden');
  }
  document.body.style.overflow = 'hidden';
  // Ensure UI is up to date
  updateCartUI();
}

function closeCart() {
  document.getElementById('cart-modal')?.classList.add('hidden');
  document.body.style.overflow = '';
}

// --- Review Modal Logic ---
function setupReviewModal() {
    const btn = document.getElementById('open-review-modal-btn');
    const modal = document.getElementById('review-modal');
    const closeBtn = document.getElementById('review-close');
    const backdrop = document.getElementById('review-backdrop');
    const form = document.getElementById('review-form');
    const starsContainer = document.getElementById('review-stars');
    const ratingInput = document.getElementById('review-rating') as HTMLInputElement;

    if (!btn || !modal || !form || !starsContainer) return;

    // Open/Close handlers
    const openReview = () => {
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    };

    const closeReview = () => {
        modal.classList.add('hidden');
        document.body.style.overflow = '';
        // Reset form state if needed, but keeping it simple
    };

    btn.addEventListener('click', openReview);
    closeBtn?.addEventListener('click', closeReview);
    backdrop?.addEventListener('click', closeReview);

    // Star Rating Logic
    const stars = starsContainer.querySelectorAll('.star-btn');
    
    stars.forEach(star => {
        star.addEventListener('click', () => {
            const value = (star as HTMLElement).dataset.value;
            if(value) {
                ratingInput.value = value;
                updateStars(parseInt(value));
            }
        });
        
        star.addEventListener('mouseenter', () => {
             const value = (star as HTMLElement).dataset.value;
             if(value) highlightStars(parseInt(value));
        });
    });
    
    starsContainer.addEventListener('mouseleave', () => {
        const val = ratingInput.value ? parseInt(ratingInput.value) : 0;
        updateStars(val);
    });

    function highlightStars(count: number) {
        stars.forEach((star, idx) => {
            const icon = star.querySelector('svg');
            if (idx < count) {
                icon?.classList.add('fill-amber-400', 'text-amber-400');
                icon?.classList.remove('text-stone-300');
            } else {
                icon?.classList.remove('fill-amber-400', 'text-amber-400');
                icon?.classList.add('text-stone-300');
            }
        });
    }

    function updateStars(count: number) {
        highlightStars(count);
    }

    // Submit Handler
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const btn = document.getElementById('review-submit-btn') as HTMLButtonElement;
        const name = (document.getElementById('review-name') as HTMLInputElement).value;
        const text = (document.getElementById('review-text') as HTMLTextAreaElement).value;
        const rating = parseInt(ratingInput.value) || 5;

        if(btn) {
            btn.textContent = 'Отправка...';
            btn.disabled = true;
        }

        // Simulate network request
        setTimeout(() => {
            document.getElementById('review-form')?.classList.add('hidden');
            document.getElementById('review-success')?.classList.remove('hidden');
            
            // Dynamically add review to the list
            addReviewToPage(name, text, rating);

            if(btn) {
                btn.textContent = 'Отправить отзыв';
                btn.disabled = false;
            }

            // Close after delay
            setTimeout(() => {
                closeReview();
                // Reset form for next time
                (form as HTMLFormElement).reset();
                document.getElementById('review-form')?.classList.remove('hidden');
                document.getElementById('review-success')?.classList.add('hidden');
                updateStars(0);
            }, 2000);
        }, 1000);
    });
}

function addReviewToPage(name: string, text: string, rating: number) {
    const container = document.getElementById('reviews-container');
    if(!container) return;

    const el = document.createElement('div');
    el.className = 'bg-white p-8 rounded-2xl shadow-sm border border-stone-100 flex flex-col hover:shadow-lg transition-shadow duration-300 animate-in fade-in zoom-in duration-500';
    
    // Generate stars HTML
    let starsHtml = '';
    for(let i=0; i<5; i++) {
        starsHtml += `<i data-lucide="star" class="w-5 h-5 ${i < rating ? 'fill-current' : 'text-stone-300'}"></i>`;
    }

    el.innerHTML = `
        <div class="flex text-amber-500 mb-4">
            ${starsHtml}
        </div>
        <p class="text-stone-600 mb-6 flex-1 italic leading-relaxed">«${text}»</p>
        <div class="flex items-center gap-4 mt-auto pt-4 border-t border-stone-50">
            <div class="w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center text-stone-500 font-bold text-xl uppercase">${name.charAt(0)}</div>
            <div>
                <h4 class="font-bold text-stone-900">${name}</h4>
                <p class="text-xs text-stone-500">Только что</p>
            </div>
        </div>
    `;

    // Prepend as first item
    container.insertBefore(el, container.firstChild);
    
    // Re-init icons
    // @ts-ignore
    if (window.lucide) window.lucide.createIcons();
}

// --- AI Chat Logic ---
function setupChat() {
  // Only setup if elements exist
  const chatWindow = document.getElementById('ai-chat-window');
  if(!chatWindow) return;

  document.getElementById('ai-toggle-btn')?.addEventListener('click', () => {
    document.getElementById('ai-toggle-btn')?.classList.add('hidden');
    chatWindow?.classList.remove('hidden');
  });
  document.getElementById('ai-close-btn')?.addEventListener('click', () => {
    chatWindow?.classList.add('hidden');
    document.getElementById('ai-toggle-btn')?.classList.remove('hidden');
  });

  document.getElementById('chat-send-btn')?.addEventListener('click', handleChatSend);
  document.getElementById('chat-input')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleChatSend();
  });
}

async function handleChatSend() {
  const input = document.getElementById('chat-input') as HTMLInputElement;
  const container = document.getElementById('chat-messages');
  if (!input || !container || !input.value.trim()) return;

  const userText = input.value.trim();
  input.value = '';

  // Append User Message
  appendMessage(container, userText, 'user');
  chatHistory.push({ role: 'user', text: userText });

  // Show loading (simple)
  const loadingId = 'loading-' + Date.now();
  appendMessage(container, '...', 'model', loadingId);

  try {
     const response = await sendMessageToGemini(chatHistory, userText);
     // Remove loading
     const loader = document.getElementById(loadingId);
     if(loader) loader.remove();
     
     // Append Model Message
     appendMessage(container, response, 'model');
     chatHistory.push({ role: 'model', text: response });
  } catch (e) {
     const loader = document.getElementById(loadingId);
     if(loader) loader.remove();
     appendMessage(container, 'Ошибка сети.', 'model');
  }
}

function appendMessage(container: HTMLElement, text: string, role: 'user' | 'model', id?: string) {
  const wrapper = document.createElement('div');
  wrapper.className = `flex ${role === 'user' ? 'justify-end' : 'justify-start'}`;
  if(id) wrapper.id = id;
  
  wrapper.innerHTML = `
    <div class="max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
       role === 'user' 
       ? 'bg-brand-600 text-white rounded-br-none' 
       : 'bg-white border border-stone-200 text-stone-800 rounded-bl-none shadow-sm'
    }">
      ${text}
    </div>
  `;
  container.appendChild(wrapper);
  container.scrollTop = container.scrollHeight;
}

// --- Parallax Logic ---
function setupParallax() {
  const section = document.getElementById('history-section');
  const img = document.getElementById('history-parallax-img');
  
  if (!section || !img) return;
  
  // Scale up to cover edges
  img.style.transform = 'scale(1.2)';
  // Optimize for painting
  img.style.willChange = 'transform';
  
  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        const rect = section.getBoundingClientRect();
        const viewHeight = window.innerHeight;
        
        // Only animate if in view
        if (rect.bottom > 0 && rect.top < viewHeight) {
            const speed = 0.1; // Gentle speed
            // Calculate offset based on section position relative to viewport
            const yOffset = (viewHeight - rect.top) * speed - 100;
            
            img.style.transform = `scale(1.2) translateY(${yOffset}px)`;
        }
        ticking = false;
      });
      ticking = true;
    }
  });
}

// --- Event Setup ---
function setupEventListeners() {
  // Cart Toggles
  document.getElementById('cart-btn')?.addEventListener('click', openCart);
  document.getElementById('cart-close')?.addEventListener('click', closeCart);
  document.getElementById('cart-backdrop')?.addEventListener('click', closeCart);
  document.getElementById('cart-to-menu')?.addEventListener('click', () => {
    closeCart();
    document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
  });

  document.getElementById('success-close-btn')?.addEventListener('click', closeCart);

  // Order Form
  document.getElementById('order-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = document.getElementById('order-submit-btn') as HTMLButtonElement;
    if(btn) btn.textContent = 'Отправка...';
    
    // Switch Views inside Modal
    const cartView = document.getElementById('cart-view');
    const successView = document.getElementById('order-success-view');

    setTimeout(() => {
      if(cartView && successView) {
          cartView.classList.add('hidden');
          successView.classList.remove('hidden');
      }
      cart = [];
      updateCartUI(); // Updates badge etc, logic inside updateCartUI won't affect hidden views adversely
      if(btn) btn.textContent = 'Оформить заказ';
    }, 1500);
  });

  // Subscribe Form
  document.getElementById('subscribe-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const btn = form.querySelector('button');
    if(btn) {
        const originalText = btn.textContent;
        btn.textContent = '...';
        
        setTimeout(() => {
            form.classList.add('hidden');
            document.getElementById('subscribe-success')?.classList.remove('hidden');
            btn.textContent = originalText;
        }, 1000);
    }
  });
}
