/* =========================================================
    Papelera Cesar — funcionalidad
    - Menú mobile
    - Catálogo con filtros y búsqueda
    - Promos
    - "Mi consulta": lista de artículos que se envía por WhatsApp
   ========================================================= */

(() => {
  "use strict";

  /* ---------- Configuración ---------- */
  const WHATSAPP = "5491164880114"; // formato internacional sin "+" ni espacios

  /* ---------- Datos ----------
      IMPORTANTE: artículos y promos son de ejemplo.
      Reemplazar por el catálogo real (nombre, medidas, precio, foto).
      - price: número (ARS) o null para mostrar "Consultar precio".
      - img:   ruta a una foto (ej. "img/film-stretch.jpg") o null para usar el ícono.
  */
  const CATEGORIES = {
    bolsas:       "Bolsas",
    embalaje:     "Embalaje",
    papel:        "Papel",
    descartables: "Descartables",
    higiene:      "Higiene",
  };

  const PRODUCTS = [
    { id: "bolsa-camiseta",  cat: "bolsas",       name: "Bolsas camiseta",          spec: "Polietileno · 40×50 / 45×60 / 50×70 cm", price: null, img: null },
    { id: "bolsa-kraft",     cat: "bolsas",       name: "Bolsas de papel kraft",    spec: "Con manija · varias medidas",           price: null, img: null },
    { id: "bolsa-rollo",     cat: "bolsas",       name: "Bolsas en rollo",          spec: "Arranque · 20×30 / 30×40 cm",           price: null, img: null },
    { id: "film-stretch",    cat: "embalaje",     name: "Film stretch",             spec: "Rollo 50 cm · manual",                  price: null, img: null },
    { id: "cinta-embalar",   cat: "embalaje",     name: "Cinta de embalar",         spec: "48 mm · transparente / marrón",         price: null, img: null },
    { id: "cajas-carton",    cat: "embalaje",     name: "Cajas de cartón",          spec: "Corrugado · varias medidas",            price: null, img: null },
    { id: "papel-burbuja",   cat: "embalaje",     name: "Film de burbujas",         spec: "Rollo · ancho a consultar",             price: null, img: null },
    { id: "papel-madera",    cat: "papel",        name: "Papel madera",             spec: "Bobina o pliego",                        price: null, img: null },
    { id: "papel-obra",      cat: "papel",        name: "Papel obra / termico",     spec: "Bobina para mostrador",                 price: null, img: null },
    { id: "vasos",           cat: "descartables", name: "Vasos descartables",       spec: "Plástico · 180 / 220 / 300 cc",         price: null, img: null },
    { id: "bandejas",        cat: "descartables", name: "Bandejas",                 spec: "Telgopor / aluminio · varias medidas",  price: null, img: null },
    { id: "servilletas",     cat: "higiene",      name: "Servilletas",              spec: "Paquete · blancas",                     price: null, img: null },
    { id: "toallas",         cat: "higiene",      name: "Toallas intercaladas",     spec: "Caja por bulto",                        price: null, img: null },
    { id: "higienico",       cat: "higiene",      name: "Papel higiénico",          spec: "Institucional / hogar",                 price: null, img: null },
  ];

  const PROMOS = [
    { tag: "Mayorista",  value: "-10%",   title: "Film stretch por bulto",     text: "Descuento llevando la caja cerrada de rollos.",           msg: "Hola! Quiero la promo de film stretch por bulto." },
    { tag: "Combo",      value: "3×2",    title: "Cinta de embalar",           text: "Llevando 3 rollos, pagás 2. Transparente o marrón.",      msg: "Hola! Quiero la promo 3x2 en cinta de embalar." },
    { tag: "Comercios",  value: "Kit",    title: "Kit mostrador",              text: "Bolsas camiseta + papel obra + cinta, precio especial.",  msg: "Hola! Quiero info del kit mostrador." },
  ];

  /* ---------- Íconos (SVG simples por categoría) -> visibles cuando no hay fotos ---------- */
  const ICONS = {
    bolsas: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"><path d="M14 22h36l-3 34H17z"/><path d="M24 22v-5a8 8 0 0 1 16 0v5"/></svg>',
    embalaje: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"><path d="M8 20l24-10 24 10v26L32 56 8 46z"/><path d="M8 20l24 10 24-10M32 30v26"/><path d="M20 15l24 10" stroke-dasharray="4 3"/></svg>',
    papel: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"><ellipse cx="18" cy="32" rx="8" ry="18"/><path d="M18 14h30v36H18"/><ellipse cx="18" cy="32" rx="3" ry="6"/></svg>',
    descartables: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"><path d="M16 14h32l-4 40H20z"/><path d="M17 24h30"/></svg>',
    higiene: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"><rect x="12" y="18" width="40" height="34" rx="3"/><path d="M24 18c0-6 16-6 16 0M12 30h40"/></svg>',
  };

  /* ---------- Utilidades ---------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const money = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });
  const normalize = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const waLink = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

  let toastTimer; //mensaje flotante
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2200);
  }

  /* ---------- Menú mobile ---------- */
  function initNav() {
    const toggle = $("#navToggle");
    const nav = $("#nav");
    const close = () => { nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); };

    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    $$("a", nav).forEach((a) => a.addEventListener("click", close));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  }

  /* ---------- Links de WhatsApp ---------- */
  function initWhatsAppLinks() {
    $$(".js-wa").forEach((a) => {
      a.href = waLink(a.dataset.msg || "Hola!");
      a.target = "_blank";
      a.rel = "noopener";
    });
  }

  /* ---------- Catálogo ---------- */
  const state = { cat: "todos", query: "" };

  function renderFilters() {
    const wrap = $("#filters");
    const entries = [["todos", "Todos"], ...Object.entries(CATEGORIES)];
    wrap.innerHTML = entries
      .map(([key, label]) =>
        `<button class="chip" role="tab" type="button" data-cat="${key}" aria-selected="${key === state.cat}">${label}</button>`)
      .join("");

    wrap.addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      state.cat = btn.dataset.cat;
      $$(".chip", wrap).forEach((c) => c.setAttribute("aria-selected", String(c === btn)));
      renderProducts();
    });
  }

  function productCard(p) {
    const media = p.img
      ? `<img src="${p.img}" alt="${p.name}" loading="lazy">`
      : ICONS[p.cat];
    const price = p.price != null
      ? `<span class="product__price">${money.format(p.price)}</span>`
      : `<span class="product__price product__price--ask">Consultar</span>`;
    const inCart = cart.has(p.id);

    return `
      <article class="product">
        <div class="product__media">
          <span class="product__cat">${CATEGORIES[p.cat]}</span>
          ${media}
        </div>
        <div class="product__body">
          <h3 class="product__name">${p.name}</h3>
          <p class="product__spec">${p.spec}</p>
          <div class="product__foot">
            ${price}
            <button class="add ${inCart ? "is-added" : ""}" type="button" data-id="${p.id}">
              ${inCart ? "Agregado" : "Agregar"}
            </button>
          </div>
        </div>
      </article>`;
  }

  function renderProducts() {
    const q = normalize(state.query.trim());
    const list = PRODUCTS.filter((p) =>
      (state.cat === "todos" || p.cat === state.cat) &&
      (!q || normalize(`${p.name} ${p.spec} ${CATEGORIES[p.cat]}`).includes(q))
    );
    $("#products").innerHTML = list.map(productCard).join("");
    $("#empty").hidden = list.length > 0;
  }

  function initCatalog() {
    renderFilters();
    renderProducts();

    let t;
    $("#search").addEventListener("input", (e) => {
      clearTimeout(t);
      t = setTimeout(() => { state.query = e.target.value; renderProducts(); }, 150);
    });

    $("#products").addEventListener("click", (e) => {
      const btn = e.target.closest(".add");
      if (!btn) return;
      addToCart(btn.dataset.id);
    });
  }

  /* ---------- Promos ---------- */
  function renderPromos() {
    $("#promoList").innerHTML = PROMOS.map((p) => `
      <article class="promo">
        <span class="promo__tag">${p.tag}</span>
        <div class="promo__value">${p.value}</div>
        <h3>${p.title}</h3>
        <p>${p.text}</p>
        <a class="btn btn--outline btn--small" href="${waLink(p.msg)}" target="_blank" rel="noopener">La quiero</a>
      </article>`).join("");
  }

  /* ---------- Mi consulta (carrito) ---------- */
  const cart = new Map(); // id -> cantidad
  const STORAGE_KEY = "pc-consulta";

  function saveCart() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...cart])); } catch { /* sin storage */ }
  }
  function loadCart() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      raw.forEach(([id, qty]) => { if (PRODUCTS.some((p) => p.id === id)) cart.set(id, qty); });
    } catch { /* sin storage */ }
  }

  function addToCart(id) {
    cart.set(id, (cart.get(id) || 0) + 1);
    const p = PRODUCTS.find((x) => x.id === id);
    toast(`${p.name} agregado a tu consulta`);
    const fab = $("#cartFab");
    fab.classList.remove("bump"); void fab.offsetWidth; fab.classList.add("bump");
    updateCart();
  }

  function changeQty(id, delta) {
    const qty = (cart.get(id) || 0) + delta;
    if (qty <= 0) cart.delete(id); else cart.set(id, qty);
    updateCart();
  }

  function buildMessage() {
    const lines = [...cart].map(([id, qty]) => {
      const p = PRODUCTS.find((x) => x.id === id);
      return `• ${qty} × ${p.name} (${p.spec})`;
    });
    return `Hola Papelera Cesar! Quiero consultar precio y stock de:\n${lines.join("\n")}\n\nGracias!`;
  }

  function updateCart() {
    const count = [...cart.values()].reduce((a, b) => a + b, 0);
    $("#cartCount").textContent = count;

    $("#cartList").innerHTML = [...cart].map(([id, qty]) => {
      const p = PRODUCTS.find((x) => x.id === id);
      return `
        <li class="cart__item">
          <div>
            <div class="cart__item-name">${p.name}</div>
            <div class="cart__item-spec">${p.spec}</div>
          </div>
          <div class="qty" aria-label="Cantidad de ${p.name}">
            <button type="button" data-id="${id}" data-delta="-1" aria-label="Restar">−</button>
            <span>${qty}</span>
            <button type="button" data-id="${id}" data-delta="1" aria-label="Sumar">+</button>
          </div>
        </li>`;
    }).join("");

    const empty = cart.size === 0;
    $("#cartEmpty").hidden = !empty;
    $("#cartSend").classList.toggle("is-disabled", empty);
    $("#cartSend").href = empty ? "#" : waLink(buildMessage());

    saveCart();
    renderProducts();
  }

  function initCart() {
    const panel = $("#cart");
    const fab = $("#cartFab");

    const open = () => { panel.hidden = false; fab.setAttribute("aria-expanded", "true"); $(".cart__close").focus(); };
    const close = () => { panel.hidden = true; fab.setAttribute("aria-expanded", "false"); fab.focus(); };

    fab.addEventListener("click", open);
    panel.addEventListener("click", (e) => {
      if (e.target.closest("[data-close]")) close();
      const btn = e.target.closest("[data-delta]");
      if (btn) changeQty(btn.dataset.id, Number(btn.dataset.delta));
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) close(); });

    $("#cartClear").addEventListener("click", () => { cart.clear(); updateCart(); });

    const send = $("#cartSend");
    send.target = "_blank";
    send.rel = "noopener";
    send.addEventListener("click", (e) => {
      if (cart.size === 0) { e.preventDefault(); toast("Agregá al menos un artículo"); }
    });

    loadCart();
    updateCart();
  }

  /* ---------- Copiar teléfono ---------- */
  function initCopy() {
    const btn = $("#copyPhone");
    const text = $("#phoneText").textContent.trim();
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(text);
        toast("Número copiado");
      } catch {
        const range = document.createRange();
        range.selectNodeContents($("#phoneText"));
        const sel = window.getSelection();
        sel.removeAllRanges(); sel.addRange(range);
        toast("Seleccionado: copialo con Ctrl+C");
      }
    });
  }

  /* ---------- Tema (claro/oscuro) ---------- */
  const THEME_KEY = "pc-theme";
  const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  const ICON_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>';
  const ICON_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z"/></svg>';

  let themePref = null; // null = sigue al sistema; "light" | "dark" = elegido a mano

  function systemTheme() {
    return darkQuery.matches ? "dark" : "light";
  }

  function applyTheme() {
    const mode = themePref || systemTheme();
    document.documentElement.dataset.theme = mode;

    const btn = $("#themeToggle");
    btn.dataset.effective = mode;
    btn.setAttribute("aria-pressed", String(mode === "dark"));
    btn.setAttribute("aria-label", mode === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
    $("#themeToggleThumb").innerHTML = mode === "dark" ? ICON_MOON : ICON_SUN;
  }

  function initTheme() {
    themePref = localStorage.getItem(THEME_KEY);
    applyTheme();

    $("#themeToggle").addEventListener("click", () => {
      themePref = (themePref || systemTheme()) === "dark" ? "light" : "dark";
      try { localStorage.setItem(THEME_KEY, themePref); } catch { /* sin storage */ }
      applyTheme();
    });

    darkQuery.addEventListener("change", () => {
      if (!themePref) applyTheme();
    });
  }

  /* ---------- Varios ---------- */
  function initMisc() {
    $("#year").textContent = new Date().getFullYear();
    // Número de "envío" en la etiqueta del hero, generado al azar para darle vida
    const n = String(Math.floor(Math.random() * 900000) + 100000);
    $("#labelCode").textContent = `PC-${n}`;
  }

  document.addEventListener("DOMContentLoaded", () => {
    initNav();
    initWhatsAppLinks();
    initCatalog();
    renderPromos();
    initCart();
    initCopy();
    initMisc();
    initTheme();
  });
})();
