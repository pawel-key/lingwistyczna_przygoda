/* =========================================================
   STICKY HEADER
   EN: Toggle compact header when scrolling (rAF for perf)
   PL: Przełącz kompaktowy nagłówek przy scrollu (rAF dla wydajności)
   ========================================================= */
(function () {
  const header = document.getElementById('main-header');
  if (!header) return;

  let ticking = false;
  const onScroll = () => {
    const run = () => {
      if (window.scrollY > 50) header.classList.add('scrolled');
      else header.classList.remove('scrolled');
      ticking = false;
    };
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(run);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* =========================================================
   BURGER / NAV
   EN: ARIA, inert, close on click-out/ESC, simple focus trap
   PL: ARIA, inert, zamykanie po kliknięciu poza/ESC, prosty focus trap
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
    nav.classList.remove('active'); // CSS robi płynne zamknięcie
    burger.classList.remove('active');
    burger.setAttribute('aria-expanded', 'false');
    if (isMobile()) setInert(true);
    if (lastFocus && document.contains(lastFocus)) {
      lastFocus.focus({ preventScroll: true });
    } else {
      burger.focus({ preventScroll: true });
    }
  };

  burger.addEventListener('click', () => {
    if (isOpen()) closeMenu(); else openMenu();
  });

  // Zamknij po kliknięciu linku w menu
  nav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      if (isOpen()) closeMenu();
    });
  });

  // Klik poza nawigacją
  document.addEventListener('click', (e) => {
    if (!isOpen()) return;
    const clickInsideNav = nav.contains(e.target);
    const clickBurger = burger.contains(e.target);
    if (!clickInsideNav && !clickBurger) closeMenu();
  });

  // ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) closeMenu();
  });

  // Focus trap: TAB w obrębie menu (tylko mobile)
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

  // Desktop: nie trzymaj „otwartego” stanu i zsynchronizuj inert
  window.addEventListener('resize', () => {
    if (window.innerWidth > MOBILE_MAX && isOpen()) closeMenu();
    syncInert();
  });

  syncInert();
})();

/* =========================================================
   SMOOTH SCROLL + OFFSET + FLASH OFERTY
   EN: Smooth anchor scroll within SAME page only (no load jump)
   PL: Płynne przewijanie TYLKO w obrębie tej samej strony (bez skoku po load)
   ========================================================= */
(function () {
  const header = document.getElementById('main-header');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const getOffset = () => (header ? header.offsetHeight + 20 : 0);

  const smoothScrollTo = (targetEl) => {
    const y = Math.max(
      0,
      targetEl.getBoundingClientRect().top + window.pageYOffset - getOffset()
    );
    window.scrollTo({ top: y, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  // EN: Subtle highlight for .oferta-card after in-page nav
  // PL: Delikatne podświetlenie .oferta-card po nawigacji w obrębie strony
  const flashOfferCard = (id) => {
    if (!id || !id.startsWith('oferta-')) return;
    const card = document.getElementById(id);
    if (!card) return;
    card.classList.remove('flash');
    requestAnimationFrame(() => {
      card.classList.add('flash');
      setTimeout(() => card.classList.remove('flash'), 900);
    });
  };

  // EN: Intercept anchors pointing to IDs on THIS page only.
  // PL: Przechwytuj odnośniki do ID TYLKO na tej stronie.
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;

    const id = link.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (!target) return;

    e.preventDefault();
    smoothScrollTo(target);
    history.pushState(null, '', `#${id}`);
    flashOfferCard(id);
  });

  // EN: No scroll-on-load with initial hash — lets the browser do a single jump,
  //     which avoids the visible "double move" when coming from subpages.
  // PL: NIE przewijamy na window.load przy początkowym hash — przeglądarka
  //     zrobi jeden skok, więc znika widoczny „dwuskok” z podstron.

  // EN: Still handle manual hash changes (back/forward).
  // PL: Obsłuż zmiany hasha (wstecz/dalej).
  window.addEventListener('hashchange', () => {
    const id = location.hash.replace('#', '');
    if (!id) return;
    const target = document.getElementById(id);
    if (target) {
      smoothScrollTo(target);
      flashOfferCard(id);
    }
  });
})();


/* =========================================================
   (USUNIĘTO) CENNIK → podświetlanie kafelka
   — flash jest tylko na karcie oferty
   ========================================================= */

/* =========================================================
   FORMULARZ KONTAKTOWY
   EN: a11y validation + pseudo send (to be replaced with backend)
   PL: walidacja dostępności + pseudo-wysyłka (do podmiany na backend)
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
    if (!input) return;
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (elError) elError.textContent = msg || '';
  };

  const validate = () => {
    let ok = true;

    if (!fields.name?.value.trim()) {
      setError(fields.name, errors.name, 'Podaj imię.');
      ok = false;
    } else {
      setError(fields.name, errors.name, '');
    }

    if (!fields.email?.value.trim()) {
      setError(fields.email, errors.email, 'Podaj adres e-mail.');
      ok = false;
    } else if (!fields.email.checkValidity()) {
      setError(fields.email, errors.email, 'Wpisz poprawny adres e-mail.');
      ok = false;
    } else {
      setError(fields.email, errors.email, '');
    }

    if (!fields.message?.value.trim()) {
      setError(fields.message, errors.message, 'Napisz wiadomość.');
      ok = false;
    } else {
      setError(fields.message, errors.message, '');
    }

    return ok;
  };

  const toggleBtn = () => {
    if (!submitBtn) return;
    submitBtn.disabled = consent ? !consent.checked : false;
  };
  toggleBtn();
  consent?.addEventListener('change', toggleBtn);

  Object.values(fields).forEach(input => {
    input?.addEventListener('input', () => {
      validate();
      if (status) {
        status.textContent = '';
        status.classList.remove('error');
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    status?.classList.remove('error');
    if (status) status.textContent = '';

    const hp = form.querySelector('input[name="_hp"]');
    if (hp && hp.value) {
      form.reset();
      toggleBtn();
      if (status) status.textContent = 'Dziękuję! Wiadomość została wysłana.';
      return;
    }

    const ok = validate();
    if (!ok) {
      if (status) {
        status.textContent = 'Uzupełnij wymagane pola.';
        status.classList.add('error');
      }
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    setTimeout(() => {
      if (status) status.textContent = 'Dziękuję! Wiadomość została wysłana. Odpiszę jak najszybciej.';
      form.reset();
      toggleBtn();
      if (submitBtn) submitBtn.disabled = false;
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
   SKLEP – lista produktów + koszyk (localStorage)
   EN: Simple demo shop (no backend). Replace later with real checkout.
   PL: Prosty sklep demo (bez backendu). Docelowo podmień na prawdziwy checkout.
   ========================================================= */

// --- KONFIGURACJA PRODUKTÓW (placeholdery do podmiany) ---
const PRODUCTS = [
  { id: "ebook-osm",   title: "E-book: Ósmoklasista – powtórka", price: 39, image: "https://picsum.photos/seed/ebook-osm/1200/900",   desc: "Materiały i strategie pod egzamin ósmoklasisty." },
  { id: "karty-czasy", title: "Karty pracy: Czasy angielskie",   price: 29, image: "https://picsum.photos/seed/karty-czasy/1200/900", desc: "Przejrzyste ćwiczenia z odpowiedziami." },
  { id: "pakiet-senso",title: "Pakiet ćwiczeń – SensoGimnastyka",price: 49, image: "https://picsum.photos/seed/pakiet-senso/1200/900",desc: "Gotowe zabawy wspierające koncentrację i pamięć." }
];

// --- POMOCNIKI ---
const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
const money = (n) => (Math.round(n * 100) / 100).toLocaleString("pl-PL", { minimumFractionDigits: 0 });

// --- STORAGE ---
const CART_KEY = "lp_cart_v1";
const readCart = () => {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch { return []; }
};
const writeCart = (items) => {
  try { localStorage.setItem(CART_KEY, JSON.stringify(items)); }
  catch { /* private mode/full storage – ignore */ }
};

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

  // Suma
  const total = cart.reduce((s, i) => {
    const p = PRODUCTS.find(p => p.id === i.id);
    return s + (p ? p.price * i.qty : 0);
  }, 0);
  $("#cartTotal").textContent = money(total);

  // Zdarzenia w wierszach
  list.querySelectorAll(".cart-item").forEach(row => {
    const id = row.dataset.id;
    $(".qminus", row).addEventListener("click", () => setQty(id, (getQty(row) - 1)));
    $(".qplus", row).addEventListener("click", () => setQty(id, (getQty(row) + 1)));
    $(".qval", row).addEventListener("input", (e) => {
      const v = parseInt(e.target.value.replace(/\D/g, "") || "1", 10);
      setQty(id, v);
    });
    // Zmiana ilości strzałkami ↑/↓
    $(".qval", row).addEventListener("keydown", (e) => {
      if (e.key === "ArrowUp") { e.preventDefault(); setQty(id, getQty(row) + 1); }
      if (e.key === "ArrowDown") { e.preventDefault(); setQty(id, getQty(row) - 1); }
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

// --- SZUFLADA KOSZYKA (dialog) ---
const cartDrawer = $("#cartDrawer");
const cartOverlay = $("#cartOverlay");
const cartBtn = $("#cartBtn");
const cartClose = $("#cartClose");

let lastFocusInPage = null;

function getFocusables(root) {
  return Array.from(root.querySelectorAll('a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])'))
    .filter(el => !el.hasAttribute('disabled') && !el.getAttribute('aria-hidden'));
}

function trapKeydown(e) {
  if (e.key !== "Tab") return;
  const focusables = getFocusables(cartDrawer);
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
}

function openCart() {
  if (!cartDrawer || !cartOverlay) return;
  lastFocusInPage = document.activeElement;
  cartDrawer.classList.add("active");
  cartOverlay.classList.add("active");
  cartOverlay.hidden = false;
  cartDrawer.setAttribute("aria-hidden", "false");
  cartBtn?.setAttribute("aria-expanded", "true");
  document.body.style.overflow = 'hidden'; // blokuj scroll tła
  cartDrawer.focus({ preventScroll: true });
  document.addEventListener('keydown', trapKeydown);
}
function closeCart() {
  if (!cartDrawer || !cartOverlay) return;
  cartDrawer.classList.remove("active");
  cartOverlay.classList.remove("active");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartBtn?.setAttribute("aria-expanded", "false");
  document.body.style.overflow = ''; // przywróć scroll
  setTimeout(() => { cartOverlay.hidden = true; }, 280);
  document.removeEventListener('keydown', trapKeydown);
  // Przywróć fokus tam, gdzie był przed otwarciem
  if (lastFocusInPage && document.contains(lastFocusInPage)) {
    lastFocusInPage.focus({ preventScroll: true });
  } else {
    cartBtn?.focus({ preventScroll: true });
  }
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
    const title = p ? p.title : i.id;
    const lineTotal = p ? p.price * i.qty : 0;
    return `${i.qty} × ${title} — ${money(lineTotal)} zł`;
  }).join("\n");

  const total = money(cart.reduce((s, i) => {
    const p = PRODUCTS.find(p => p.id === i.id);
    return s + (p ? p.price * i.qty : 0);
  }, 0));

  const subject = "Zamówienie ze sklepu – Lingwistyczna Przygoda";
  const bodyText =
    `Dzień dobry,\n\n` +
    `Chcę zamówić:\n${lines}\n\n` +
    `Suma: ${total} zł\n\n` +
    `Imię i nazwisko:\n` +
    `Adres e-mail do wysyłki materiałów:\n\n` +
    `Zgoda na kontakt zgodnie z Polityką prywatności: TAK`;

  const email = "kontakt@lingwistycznaprzygoda.pl";
  const href = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
  window.location.href = href;
});

$("#clearBtn")?.addEventListener("click", clearCart);

// --- INIT ---
renderProducts();
persistAndRender();
