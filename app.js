const PHONE = "201147405828";
const OWNER_EMAIL = "manoreda683@gmail.com";
const KEYS = {
  products: "collection-store-products-v1",
  cart: "collection-store-cart-v1",
  admins: "collection-store-admins-v1",
  links: "collection-store-links-v1"
};

const DEFAULT_PRODUCTS = [
  {
    id: "women-1",
    name: "فستان يومي أنيق",
    category: "women",
    price: 850,
    oldPrice: 1050,
    tag: "الأكثر مبيعًا",
    description: "فستان أنيق مناسب للمشاوير واللقاءات اليومية.",
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85",
    images: ["https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85"]
  },
  {
    id: "men-1",
    name: "قميص رجالي كاجوال",
    category: "men",
    price: 650,
    oldPrice: 800,
    tag: "جديد",
    description: "قميص رجالي عملي بتصميم عصري ومريح.",
    image: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=85",
    images: ["https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=85"]
  },
  {
    id: "kids-1",
    name: "طقم أطفال مرح",
    category: "kids",
    price: 550,
    oldPrice: 700,
    tag: "مميز",
    description: "طقم أطفال مريح وخفيف للاستخدام اليومي.",
    image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=85",
    images: ["https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=85"]
  },
  {
    id: "women-2",
    name: "طقم نسائي كاجوال",
    category: "women",
    price: 950,
    oldPrice: 1150,
    tag: "عرض خاص",
    description: "طقم نسائي أنيق من خامات مريحة وعصرية.",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85",
    images: ["https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85"]
  }
];

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

function read(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error("فشل حفظ البيانات:", error);
    return false;
  }
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function money(value) {
  return `${Number(value || 0).toLocaleString("ar-EG")} ج.م`;
}

function products() {
  const saved = read(KEYS.products, null);
  if (Array.isArray(saved)) return saved;
  write(KEYS.products, DEFAULT_PRODUCTS);
  return DEFAULT_PRODUCTS;
}

function cart() {
  const saved = read(KEYS.cart, []);
  return Array.isArray(saved) ? saved : [];
}

function renderProducts(category = "all") {
  const grid = $("#product-grid");
  if (!grid) return;

  const items = products().filter(item => category === "all" || item.category === category);

  if (!items.length) {
    grid.innerHTML = '<p class="empty-products">لا توجد منتجات في هذا القسم حاليًا.</p>';
    return;
  }

  grid.innerHTML = items.map(item => {
    const images = Array.isArray(item.images) && item.images.length
      ? item.images
      : item.image
        ? [item.image]
        : [];
    const image = images[0] || "";

    return `
      <article class="product-card" data-product-details="${escapeHtml(item.id)}">
        <div class="product-image-wrap">
          ${image ? `<img src="${escapeHtml(image)}" alt="${escapeHtml(item.name)}" loading="lazy">` : '<div class="empty-products">لا توجد صورة</div>'}
          ${item.tag ? `<span class="product-tag">${escapeHtml(item.tag)}</span>` : ""}
          <button class="quick-add" type="button" data-add="${escapeHtml(item.id)}" aria-label="أضف ${escapeHtml(item.name)} إلى السلة">+</button>
        </div>
        <div class="product-info">
          <div>
            <h3>${escapeHtml(item.name)}</h3>
            <p>${escapeHtml(item.categoryLabel || ({ women: "حريمي", men: "رجالي", kids: "أطفالي" }[item.category] || "منتجات"))}</p>
            <button class="details-link" type="button" data-product-details="${escapeHtml(item.id)}">عرض التفاصيل</button>
          </div>
          <div class="product-price">
            ${item.oldPrice ? `<del>${money(item.oldPrice)}</del>` : ""}
            ${money(item.price)}
          </div>
        </div>
      </article>`;
  }).join("");
}

function renderCart() {
  const items = cart();
  const count = items.reduce((sum, item) => sum + Number(item.quantity || 1), 0);
  const counter = $("#cart-count");
  if (counter) counter.textContent = String(count);

  const container = $("#cart-items");
  if (!container) return;

  if (!items.length) {
    container.innerHTML = '<p class="cart-empty">السلة فارغة حاليًا.</p>';
  } else {
    const catalog = products();
    container.innerHTML = items.map((item, index) => {
      const product = catalog.find(entry => entry.id === item.id);
      if (!product) return "";
      const images = Array.isArray(product.images) && product.images.length ? product.images : product.image ? [product.image] : [];
      const image = images[Number(item.imageIndex) || 0] || images[0] || "";

      return `<article class="cart-item">
        ${image ? `<img src="${escapeHtml(image)}" alt="">` : ""}
        <div>
          <h3>${escapeHtml(product.name)}</h3>
          <p>${Number(item.quantity || 1)} × ${money(product.price)}</p>
          ${item.color ? `<p>اللون: ${escapeHtml(item.color)}</p>` : ""}
          <button type="button" data-remove="${index}">حذف</button>
        </div>
        <strong>${money(Number(product.price) * Number(item.quantity || 1))}</strong>
      </article>`;
    }).join("");
  }

  const total = items.reduce((sum, item) => {
    const product = products().find(entry => entry.id === item.id);
    return sum + (product ? Number(product.price) * Number(item.quantity || 1) : 0);
  }, 0);

  const totalNode = $("#cart-total");
  if (totalNode) totalNode.textContent = money(total);
}

function showToast(message) {
  const toast = $("#toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function addToCart(id) {
  const product = products().find(item => item.id === id);
  if (!product) return;

  const items = cart();
  const existing = items.find(item => item.id === id);
  if (existing) existing.quantity = Number(existing.quantity || 1) + 1;
  else items.push({ id, quantity: 1, imageIndex: 0 });

  if (write(KEYS.cart, items)) {
    renderCart();
    showToast("تمت إضافة المنتج إلى السلة");
  }
}

function removeFromCart(index) {
  const items = cart();
  items.splice(index, 1);
  if (write(KEYS.cart, items)) {
    renderCart();
    showToast("تم حذف المنتج من السلة");
  }
}

function openCart(open) {
  const drawer = $("#cart-drawer");
  const overlay = $("#overlay");
  if (!drawer) return;

  drawer.classList.toggle("open", open);
  drawer.setAttribute("aria-hidden", open ? "false" : "true");
  if (overlay) overlay.hidden = !open;
  document.body.classList.toggle("no-scroll", open);
}

function openProduct(id) {
  const product = products().find(item => item.id === id);
  const dialog = $("#product-dialog");
  const content = $("#product-detail-content");
  if (!product || !dialog || !content) return;

  const images = Array.isArray(product.images) && product.images.length
    ? product.images
    : product.image
      ? [product.image]
      : [];

  content.innerHTML = `
    <div class="product-detail-copy">
      <div class="product-detail-gallery">
        ${images.map(image => `<img src="${escapeHtml(image)}" alt="${escapeHtml(product.name)}">`).join("")}
      </div>
      <h2>${escapeHtml(product.name)}</h2>
      <span class="product-detail-price">
        ${product.oldPrice ? `<del>${money(product.oldPrice)}</del>` : ""}${money(product.price)}
      </span>
      <p class="product-full-description">${escapeHtml(product.description || "")}</p>
      <button class="button button-dark" type="button" data-add="${escapeHtml(product.id)}">أضف إلى السلة</button>
    </div>`;

  if (typeof dialog.showModal === "function") dialog.showModal();
}

function checkoutCart() {
  const items = cart();
  if (!items.length) {
    showToast("السلة فارغة");
    return;
  }

  const orderForm = $("#order-form");
  const productField = orderForm?.querySelector('input[name="المنتج"]');
  if (productField) {
    productField.value = "";
    productField.closest("label")?.setAttribute("hidden", "");
  }

  openCart(false);
  const orderSection = $("#order");
  orderSection?.scrollIntoView({ behavior: "smooth", block: "start" });
  window.setTimeout(() => orderForm?.querySelector("input[required]")?.focus({ preventScroll: true }), 350);
}

function setupMenu() {
  const toggle = $("#menu-toggle");
  const nav = $("#main-nav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });

  $$('[data-category-jump]').forEach(button => {
    button.addEventListener("click", () => {
      const category = button.dataset.categoryJump;
      const tab = $(`[data-category="${category}"]`);
      if (tab) tab.click();
      nav.classList.remove("open");
    });
  });
}

function setupCategories() {
  $$('[data-category]').forEach(button => {
    button.addEventListener("click", () => {
      $$('[data-category]').forEach(tab => {
        tab.classList.remove("active");
        tab.setAttribute("aria-pressed", "false");
      });
      button.classList.add("active");
      button.setAttribute("aria-pressed", "true");
      renderProducts(button.dataset.category);
    });
  });
}

function setupCart() {
  $("#cart-open")?.addEventListener("click", () => openCart(true));
  $("#cart-close")?.addEventListener("click", () => openCart(false));
  $("#overlay")?.addEventListener("click", () => openCart(false));
  $("#cart-checkout")?.addEventListener("click", checkoutCart);
}

function setupAdmin() {
  const open = $("#admin-open");
  const modal = $("#admin-modal");
  const close = $("#admin-close");
  if (!open || !modal) return;

  open.addEventListener("click", () => {
    modal.hidden = false;
    renderAdmin();
  });

  close?.addEventListener("click", () => { modal.hidden = true; });
  modal.addEventListener("click", event => {
    if (event.target === modal) modal.hidden = true;
  });
}

function renderAdmin() {
  const root = $("#admin-content");
  if (!root) return;

  root.innerHTML = `
    <p class="admin-notice">أضف المنتجات أو عدّلها وستحفظ هذه البيانات على جهاز المتصفح.</p>
    <form class="admin-form" id="admin-product-form">
      <input type="hidden" name="id">
      <div class="admin-grid">
        <label>اسم المنتج<input name="name" required></label>
        <label>السعر<input name="price" type="number" min="1" required></label>
        <label>القسم
          <select name="category" required>
            <option value="women">حريمي</option>
            <option value="men">رجالي</option>
            <option value="kids">أطفالي</option>
          </select>
        </label>
        <label>السعر القديم<input name="oldPrice" type="number" min="1"></label>
      </div>
      <label>رابط الصورة<input name="image" type="url" placeholder="https://..."></label>
      <label>وصف المنتج<textarea name="description" rows="3"></textarea></label>
      <button class="button button-dark" type="submit">حفظ المنتج</button>
    </form>
    <div class="admin-toolbar"><h3>المنتجات</h3></div>
    <div id="admin-products-list"></div>`;

  const form = $("#admin-product-form", root);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(form);
    const id = String(data.get("id") || "");
    const item = {
      id: id || `product-${Date.now()}`,
      name: String(data.get("name") || "").trim(),
      price: Number(data.get("price") || 0),
      oldPrice: Number(data.get("oldPrice") || 0) || undefined,
      category: String(data.get("category") || "women"),
      description: String(data.get("description") || "").trim(),
      image: String(data.get("image") || "").trim(),
      images: String(data.get("image") || "").trim() ? [String(data.get("image") || "").trim()] : []
    };

    if (!item.name || item.price < 1) return;
    const items = products();
    const index = items.findIndex(entry => entry.id === id);
    if (index >= 0) items[index] = item;
    else items.push(item);

    if (write(KEYS.products, items)) {
      form.reset();
      renderAdmin();
      renderProducts();
      setupOrderMeasurements();
      showToast("تم حفظ المنتج");
    }
  });

  renderAdminProducts();
}

function renderAdminProducts() {
  const root = $("#admin-products-list");
  if (!root) return;

  root.innerHTML = products().map(item => {
    const image = item.image || (item.images?.[0] || "");
    return `<article class="admin-product-row">
      ${image ? `<img src="${escapeHtml(image)}" alt="">` : '<span aria-hidden="true">📦</span>'}
      <div><strong>${escapeHtml(item.name)}</strong><small>${money(item.price)}</small></div>
      <div class="admin-product-actions">
        <button class="small-button" type="button" data-edit="${escapeHtml(item.id)}">تعديل</button>
        <button class="small-button danger" type="button" data-delete="${escapeHtml(item.id)}">حذف</button>
      </div>
    </article>`;
  }).join("");
}

function setupOrderForm() {
  const form = $("#order-form");
  if (!form) return;

  form.addEventListener("submit", event => {
    event.preventEvent?.();
    event.preventDefault();
    const data = new FormData(form);
    const items = cart();
    const lines = ["مرحباً، أريد تقديم طلب جديد:"];

    for (const [key, value] of data.entries()) {
      if (value) lines.push(`${key}: ${value}`);
    }

    if (items.length) {
      lines.push("المنتجات:");
      const catalog = products();
      items.forEach(item => {
        const product = catalog.find(entry => entry.id === item.id);
        if (product) lines.push(`- ${product.name} × ${Number(item.quantity || 1)} | ${money(product.price)}`);
      });
    }

    window.open(`https://wa.me/${PHONE}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener,noreferrer");
  });
}

function setupGovernorates() {
  const select = $("#governorate");
  if (!select) return;

  const governorates = ["القاهرة", "الجيزة", "الإسكندرية", "القليوبية", "الدقهلية", "الغربية", "الشرقية", "المنوفية", "البحيرة", "كفر الشيخ", "دمياط", "بورسعيد", "الإسماعيلية", "السويس", "الفيوم", "بني سويف", "المنيا", "أسيوط", "سوهاج", "قنا", "الأقصر", "أسوان", "البحر الأحمر", "الوادي الجديد", "مطروح", "شمال سيناء", "جنوب سيناء"];
  select.innerHTML = '<option value="" disabled selected>اختاري المحافظة</option>' + governorates.map(name => `<option value="${name}">${name}</option>`).join("");
}

function setupOrderMeasurements() {
  const form = $("#order-form");
  if (!form || $("#order-extra-fields", form)) return;

  const submit = $(".submit-order", form);
  const container = document.createElement("div");
  container.id = "order-extra-fields";
  container.className = "form-row form-row-small";
  container.innerHTML = `
    <label>الوزن (كجم)
      <input name="الوزن" type="number" min="1" step="0.1" placeholder="مثال: 65">
    </label>
    <label>الطول (سم)
      <input name="الطول" type="number" min="1" step="0.1" placeholder="مثال: 170">
    </label>
    <label>اختيار المنتج
      <input name="المنتج" type="search" list="order-product-options" placeholder="ابحثي عن منتج">
    </label>
    <datalist id="order-product-options"></datalist>`;

  if (submit) form.insertBefore(container, submit);
  else form.appendChild(container);

  const datalist = $("#order-product-options", container);
  datalist.innerHTML = products().map(item => `<option value="${escapeHtml(item.name)}"></option>`).join("");
}

function setupGlobalEvents() {
  document.addEventListener("click", event => {
    const add = event.target.closest("[data-add]");
    if (add) {
      event.preventDefault();
      event.stopPropagation();
      addToCart(add.dataset.add);
      return;
    }

    const details = event.target.closest("[data-product-details]");
    if (details) {
      event.preventDefault();
      openProduct(details.dataset.productDetails);
      return;
    }

    const remove = event.target.closest("[data-remove]");
    if (remove) {
      removeFromCart(Number(remove.dataset.remove));
      return;
    }

    const edit = event.target.closest("[data-edit]");
    if (edit) {
      const item = products().find(entry => entry.id === edit.dataset.edit);
      if (!item) return;
      const form = $("#admin-product-form");
      if (!form) return;
      form.elements.id.value = item.id;
      form.elements.name.value = item.name || "";
      form.elements.price.value = item.price || "";
      form.elements.oldPrice.value = item.oldPrice || "";
      form.elements.category.value = item.category || "women";
      form.elements.image.value = item.image || item.images?.[0] || "";
      form.elements.description.value = item.description || "";
      form.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    const deleteButton = event.target.closest("[data-delete]");
    if (deleteButton) {
      if (!confirm("هل تريد حذف هذا المنتج؟")) return;
      const items = products().filter(entry => entry.id !== deleteButton.dataset.delete);
      if (write(KEYS.products, items)) {
        renderAdminProducts();
        renderProducts();
        setupOrderMeasurements();
        showToast("تم حذف المنتج");
      }
    }
  });

  $$(".product-dialog-close").forEach(button => {
    button.addEventListener("click", () => $("#product-dialog")?.close());
  });
}

function initialize() {
  setupMenu();
  setupCategories();
  setupCart();
  setupAdmin();
  setupGovernorates();
  setupOrderMeasurements();
  setupOrderForm();
  setupGlobalEvents();
  renderProducts();
  renderCart();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initialize, { once: true });
} else {
  initialize();
}
