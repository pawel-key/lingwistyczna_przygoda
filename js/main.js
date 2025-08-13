/* =========================================================
   STICKY HEADER
   ========================================================= */
(function () {
  const header = document.getElementById('main-header');
  if (!header) return;

  const onScroll = () => {
    if (window.scrollY > 50) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* =========================================================
   BURGER / NAV (ARIA, inert, zamykanie po kliknięciu, poza, ESC)
   ========================================================= */
(function () {
  const burger = document.getElementById('burger');
  const nav = document.getElementById('main-nav');
  if (!burger || !nav) return;

  const MOBILE_MAX = 768;
  let lastFocus = null;

  const setInert = (value) => {
    if (value) {
      nav.setAttribute('inert', '');
      nav.setAttribute('aria-hidden', 'true');
    } else {
      nav.removeAttribute('inert');
      nav.setAttribute('aria-hidden', 'false');
    }
  };

  const isMobile = () => window.innerWidth <= MOBILE_MAX;
  const isOpen = () => nav.classList.contains('active');

  const syncInert = () => {
    if (isMobile() && !isOpen()) setInert(true);
    else setInert(false);
  };

  const openMenu = () => {
    nav.classList.add('active');
    burger.classList.add('active');
    burger.setAttribute('aria-expanded', 'true');
    setInert(false);
    lastFocus = document.activeElement;
    const firstLink = nav.querySelector('a, button, [tabindex]:not([tabindex="-1"])');
    if (firstLink) firstLink.focus({ preventScroll: true });
  };

  const closeMenu = () => {
    nav.classList.remove('active'); // CSS zrobi płynne zamknięcie
    burger.classList.remove('active');
    burger.setAttribute('aria-expanded', 'false');
    if (isMobile()) setInert(true);
    burger.focus({ preventScroll: true });
  };

  burger.addEventListener('click', () => {
    if (isOpen()) closeMenu(); else openMenu();
  });

  nav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      if (isOpen()) closeMenu();
    });
  });

  document.addEventListener('click', (e) => {
    if (!isOpen()) return;
    const clickInsideNav = nav.contains(e.target);
    const clickBurger = burger.contains(e.target);
    if (!clickInsideNav && !clickBurger) closeMenu();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) closeMenu();
  });

  // trap prosty: TAB w obrębie menu
  document.addEventListener('keydown', (e) => {
    if (!isOpen() || !isMobile() || e.key !== 'Tab') return;
    const focusables = nav.querySelectorAll('a, button, [tabindex]:not([tabindex="-1"])');
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > MOBILE_MAX && isOpen()) closeMenu();
    syncInert();
  });

  syncInert();
})();

/* =========================================================
   SMOOTH SCROLL Z OFFSETEM POD STICKY HEADER
   + flash wybranej karty w sekcji OFERTA
   ========================================================= */
(function () {
  const header = document.getElementById('main-header');
  const getOffset = () => (header ? header.offsetHeight + 20 : 0);

  const smoothScrollTo = (targetEl) => {
    const y = targetEl.getBoundingClientRect().top + window.pageYOffset - getOffset();
    window.scrollTo({ top: y, behavior: 'smooth' });
  };

  // Funkcja do krótkiego, płynnego podświetlenia karty oferty (opacity)
  const flashOfferCard = (id) => {
    if (!id || !id.startsWith('oferta-')) return;
    const card = document.getElementById(id);
    if (!card) return;

    // restart animacji
    card.classList.remove('flash');
    requestAnimationFrame(() => {
      card.classList.add('flash');
      setTimeout(() => card.classList.remove('flash'), 900);
    });
  };

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;

    const hash = link.getAttribute('href');
    if (!hash || hash === '#') return;

    const id = hash.slice(1);
    const target = document.getElementById(id);
    if (!target) return;

    e.preventDefault();
    smoothScrollTo(target);
    history.pushState(null, '', hash);

    flashOfferCard(id);
  });

  window.addEventListener('load', () => {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    setTimeout(() => {
      smoothScrollTo(target);
      flashOfferCard(id);
    }, 0);
  });
})();

/* =========================================================
   (USUNIĘTO) CENNIK → podświetlanie kafelka
   — już nie podświetlamy pricing-card, flash jest tylko na karcie oferty
   ========================================================= */

/* =========================================================
   FORMULARZ KONTAKTOWY (walidacja a11y + pseudo-wysyłka)
   ========================================================= */
(function () {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const consent = form.querySelector('#consent');
  const submitBtn = form.querySelector('button[type="submit"]');
  const status = form.querySelector('#formStatus');

  const fields = {
    name: form.querySelector('#name'),
    email: form.querySelector('#email'),
    topic: form.querySelector('#topic'),
    message: form.querySelector('#message')
  };

  const errors = {
    name: document.getElementById('name-error'),
    email: document.getElementById('email-error'),
    topic: document.getElementById('topic-error'),
    message: document.getElementById('message-error')
  };

  const setError = (input, elError, msg) => {
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (elError) elError.textContent = msg || '';
  };

  const validate = () => {
    let ok = true;

    if (!fields.name.value.trim()) {
      setError(fields.name, errors.name, 'Podaj imię.');
      ok = false;
    } else {
      setError(fields.name, errors.name, '');
    }

    if (!fields.email.value.trim()) {
      setError(fields.email, errors.email, 'Podaj adres e-mail.');
      ok = false;
    } else if (!fields.email.checkValidity()) {
      setError(fields.email, errors.email, 'Wpisz poprawny adres e-mail.');
      ok = false;
    } else {
      setError(fields.email, errors.email, '');
    }

    if (!fields.message.value.trim()) {
      setError(fields.message, errors.message, 'Napisz wiadomość.');
      ok = false;
    } else {
      setError(fields.message, errors.message, '');
    }

    return ok;
  };

  const toggleBtn = () => { submitBtn.disabled = !consent.checked; };
  toggleBtn();
  consent.addEventListener('change', toggleBtn);

  Object.values(fields).forEach(input => {
    input.addEventListener('input', () => {
      validate();
      status.textContent = '';
      status.classList.remove('error');
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    status.classList.remove('error');
    status.textContent = '';

    const hp = form.querySelector('input[name="_hp"]');
    if (hp && hp.value) {
      form.reset();
      toggleBtn();
      status.textContent = 'Dziękuję! Wiadomość została wysłana.';
      return;
    }

    const ok = validate();
    if (!ok) {
      status.textContent = 'Uzupełnij wymagane pola.';
      status.classList.add('error');
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    submitBtn.disabled = true;
    setTimeout(() => {
      status.textContent = 'Dziękuję! Wiadomość została wysłana. Odpiszę jak najszybciej.';
      form.reset();
      toggleBtn();
      submitBtn.disabled = false;
    }, 400);
  });
})();

/* =========================================================
   ROK W STOPCE
   ========================================================= */
(function () {
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();

/* =========================================================
   SKLEP – prosta lista produktów + koszyk w localStorage
   ========================================================= */

// --- KONFIGURACJA PRODUKTÓW (podmień wg potrzeb) ---
const PRODUCTS = [
  {
    id: "ebook-osm",
    title: "E-book: Ósmoklasista – powtórka",
    price: 39,
    image: "https://picsum.photos/seed/ebook-osm/1200/900",
    desc: "Materiały i strategie pod egzamin ósmoklasisty."
  },
  {
    id: "karty-czasy",
    title: "Karty pracy: Czasy angielskie",
    price: 29,
    image: "https://picsum.photos/seed/karty-czasy/1200/900",
    desc: "Przejrzyste ćwiczenia z odpowiedziami."
  },
  {
    id: "pakiet-senso",
    title: "Pakiet ćwiczeń – SensoGimnastyka",
    price: 49,
    image: "https://picsum.photos/seed/pakiet-senso/1200/900",
    desc: "Gotowe zabawy wspierające koncentrację i pamięć."
  }
];

// --- POMOCNIKI ---
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
const money = (n) => (Math.round(n * 100) / 100).toLocaleString("pl-PL", { minimumFractionDigits: 0 });

// --- STORAGE ---
const CART_KEY = "lp_cart_v1";
const readCart = () => {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch { return []; }
};
const writeCart = (items) => localStorage.setItem(CART_KEY, JSON.stringify(items));

// --- STAN ---
let cart = readCart();

// --- RENDER PRODUKTÓW ---
function renderProducts() {
  const grid = $("#shopGrid");
  if (!grid) return;

  grid.innerHTML = PRODUCTS.map(p => `
    <article class="product-card" data-id="${p.id}">
      <a class="p-img" href="#" aria-hidden="true" tabindex="-1">
        <img src="${p.image}" alt="${p.title}" loading="lazy">
      </a>
      <div class="p-body">
        <h3 class="p-title">${p.title}</h3>
        <p class="p-desc">${p.desc}</p>
        <div class="p-meta">
          <span class="p-price">${money(p.price)} zł</span>
          <div class="p-actions">
            <button class="btn btn--small add" data-id="${p.id}">Dodaj</button>
          </div>
        </div>
      </div>
    </article>
  `).join("");

  grid.addEventListener("click", (e) => {
    const btn = e.target.closest(".add");
    if (!btn) return;
    e.preventDefault();
    addToCart(btn.dataset.id, 1);
  });
}

// --- OPERACJE NA KOSZYKU ---
function addToCart(id, qty = 1) {
  const item = cart.find(i => i.id === id);
  if (item) item.qty += qty;
  else cart.push({ id, qty });
  persistAndRender();
  openCart(); // pokaż koszyk po dodaniu
}

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  persistAndRender();
}

function setQty(id, qty) {
  const it = cart.find(i => i.id === id);
  if (!it) return;
  it.qty = Math.max(1, qty | 0);
  persistAndRender();
}

function clearCart() {
  cart = [];
  persistAndRender();
}

function persistAndRender() {
  writeCart(cart);
  renderCart();
  updateBadge();
}

// --- RENDER KOSZYKA ---
function renderCart() {
  const list = $("#cartItems");
  if (!list) return;

  if (!cart.length) {
    list.innerHTML = `<p>Twój koszyk jest pusty.</p>`;
    $("#cartTotal").textContent = "0";
    return;
  }

  list.innerHTML = cart.map(i => {
    const p = PRODUCTS.find(p => p.id === i.id);
    if (!p) return "";
    const line = p.price * i.qty;
    return `
      <div class="cart-item" data-id="${i.id}">
        <img src="${p.image}" alt="">
        <div>
          <h4>${p.title}</h4>
          <div class="price">${money(line)} zł</div>
        </div>
        <div>
          <div class="qty" role="group" aria-label="Ilość">
            <button class="qminus" aria-label="Zmniejsz ilość">−</button>
            <input class="qval" type="text" inputmode="numeric" value="${i.qty}" aria-label="Ilość sztuk">
            <button class="qplus" aria-label="Zwiększ ilość">+</button>
          </div>
          <button class="btn btn--small remove" style="margin-top:.4rem">Usuń</button>
        </div>
      </div>
    `;
  }).join("");

  // suma
  const total = cart.reduce((s, i) => {
    const p = PRODUCTS.find(p => p.id === i.id);
    return s + (p ? p.price * i.qty : 0);
  }, 0);
  $("#cartTotal").textContent = money(total);

  // obsługa zdarzeń w wierszach
  list.querySelectorAll(".cart-item").forEach(row => {
    const id = row.dataset.id;
    $(".qminus", row).addEventListener("click", () => setQty(id, (getQty(row) - 1)));
    $(".qplus", row).addEventListener("click", () => setQty(id, (getQty(row) + 1)));
    $(".qval", row).addEventListener("input", (e) => {
      const v = parseInt(e.target.value.replace(/\D/g, "") || "1", 10);
      setQty(id, v);
    });
    $(".remove", row).addEventListener("click", () => removeFromCart(id));
  });
}

function getQty(row) {
  return parseInt($(".qval", row).value || "1", 10);
}

function updateBadge() {
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const badge = $("#cartCount");
  if (badge) badge.textContent = String(count);
}

// --- SZUFLADA KOSZYKA ---
const cartDrawer = $("#cartDrawer");
const cartOverlay = $("#cartOverlay");
const cartBtn = $("#cartBtn");
const cartClose = $("#cartClose");

function openCart() {
  cartDrawer.classList.add("active");
  cartOverlay.classList.add("active");
  cartOverlay.hidden = false;
  cartDrawer.setAttribute("aria-hidden", "false");
  cartBtn?.setAttribute("aria-expanded", "true");
  cartDrawer.focus({ preventScroll: true });
}
function closeCart() {
  cartDrawer.classList.remove("active");
  cartOverlay.classList.remove("active");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartBtn?.setAttribute("aria-expanded", "false");
  setTimeout(() => { cartOverlay.hidden = true; }, 280);
}
cartBtn?.addEventListener("click", openCart);
cartClose?.addEventListener("click", closeCart);
cartOverlay?.addEventListener("click", closeCart);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCart(); });

// --- CHECKOUT (mailto) ---
$("#checkoutBtn")?.addEventListener("click", () => {
  if (!cart.length) return;
  const lines = cart.map(i => {
    const p = PRODUCTS.find(p => p.id === i.id);
    return `${i.qty} × ${p?.title} — ${money((p?.price || 0) * i.qty)} zł`;
  }).join("%0D%0A");
  const total = money(cart.reduce((s, i) => {
    const p = PRODUCTS.find(p => p.id === i.id);
    return s + (p ? p.price * i.qty : 0);
  }, 0));

  const subject = encodeURIComponent("Zamówienie ze sklepu – Lingwistyczna Przygoda");
  const body = `Dzień dobry,%0D%0A%0D%0AChcę zamówić:%0D%0A${lines}%0D%0A%0D%0ASuma: ${total} zł%0D%0A%0D%0AImię i nazwisko:%0D%0AAdres e-mail do wysyłki materiałów:%0D%0A%0D%0AZgoda na kontakt zgodnie z Polityką prywatności: TAK`;
  const email = "kontakt@lingwistycznaprzygoda.pl";

  window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
});

$("#clearBtn")?.addEventListener("click", clearCart);

// --- INIT ---
renderProducts();
persistAndRender();
