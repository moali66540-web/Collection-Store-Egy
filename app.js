const PHONE = "201147405828";
const OWNER_EMAIL = "manoreda683@gmail.com";
const KEYS = {
  products: "collection-store-products-v1",
  cart: "collection-store-cart-v1",
  admins: "collection-store-admins-v1",
  links: "collection-store-links-v1",
};

const starterProducts = [
  {
    id: "starter-women",
    name: "إطلالة يومية أنيقة",
    category: "women",
    price: 590,
    description: "قطعة مريحة بتفاصيل بسيطة",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=80",
    badge: "الأكثر طلباً",
  },
  {
    id: "starter-men",
    name: "كاجوال على ذوقك",
    category: "men",
    price: 650,
    description: "ستايل عصري لكل يوم",
    image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80",
    badge: "اختيارنا",
  },
  {
    id: "starter-kids",
    name: "راحة وحركة للصغيرين",
    category: "kids",
    price: 390,
    description: "خامات مريحة للعب والحركة",
    image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=80",
    badge: "جديد",
  },
  {
    id: "starter-style",
    name: "تفاصيل تكمل أناقتك",
    category: "women",
    price: 720,
    description: "اختاري القطعة اللي شبهك",
    image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=800&q=80",
    badge: "",
  },
];

const categoryNames = { women: "حريمي", men: "رجالي", kids: "أطفالي" };
let products = loadJson(KEYS.products, null);
if (!Array.isArray(products)) {
  products = starterProducts;
  saveJson(KEYS.products, products);
}
let cart = loadJson(KEYS.cart, []);
let customLinks = loadJson(KEYS.links, []);
if (!Array.isArray(customLinks)) customLinks = [];
let selectedCategory = "all";
let editingProductId = null;
let toastTimer;

const productGrid = document.querySelector("#product-grid");
const cartCount = document.querySelector("#cart-count");
const cartItems = document.querySelector("#cart-items");
const overlay = document.querySelector("#overlay");
const cartDrawer = document.querySelector("#cart-drawer");
const adminModal = document.querySelector("#admin-modal");
const adminContent = document.querySelector("#admin-content");
const toast = document.querySelector("#toast");

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (error) {
    console.error(`تعذر قراءة بيانات ${key}`, error);
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`تعذر حفظ بيانات ${key}`, error);
    showToast("مساحة التخزين ممتلئة. جرّب صورة أصغر أو احذف بعض المنتجات.");
    return false;
  }
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function formatPrice(value) {
  return `${Number(value || 0).toLocaleString("ar-EG")} ج.م`;
}

function getProduct(id) {
  return products.find((product) => product.id === id);
}

function renderProducts() {
  const visible = selectedCategory === "all"
    ? products
    : products.filter((product) => product.category === selectedCategory);

  if (!visible.length) {
    productGrid.innerHTML = '<div class="empty-products">مفيش منتجات في القسم ده حالياً. تابعنا قريباً!</div>';
    renderProductOptions();
    return;
  }

  productGrid.innerHTML = visible.map((product) => `
    <article class="product-card">
      <div class="product-image-wrap">
        <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy" />
        ${product.badge ? `<span class="product-tag">${escapeHtml(product.badge)}</span>` : ""}
        <button class="quick-add" type="button" data-add="${escapeHtml(product.id)}" aria-label="أضف ${escapeHtml(product.name)} للسلة">+</button>
      </div>
      <div class="product-info">
        <div><h3>${escapeHtml(product.name)}</h3><p>${escapeHtml(categoryNames[product.category] || "منتج")}${product.description ? ` · ${escapeHtml(product.description)}` : ""}</p></div>
        <span class="product-price">${formatPrice(product.price)}${product.oldPrice ? `<del>${formatPrice(product.oldPrice)}</del>` : ""}</span>
      </div>
    </article>
  `).join("");
  renderProductOptions();
}

function renderProductOptions() {
  document.querySelector("#product-options").innerHTML = products
    .map((product) => `<option value="${escapeHtml(product.name)}">${escapeHtml(categoryNames[product.category] || "")}</option>`)
    .join("");
}

function renderCustomLinks() {
  document.querySelector("#custom-links").innerHTML = customLinks.map((link) =>
    `<a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)}</a>`
  ).join("");
}

function renderCart() {
  const totalQuantity = cart.reduce((total, item) => total + item.quantity, 0);
  cartCount.textContent = totalQuantity;
  const validItems = cart.map((item) => ({ ...item, product: getProduct(item.id) })).filter((item) => item.product);

  if (!validItems.length) {
    cartItems.innerHTML = '<p class="cart-empty">سلتك لسه فاضية، اختار القطع اللي عجبتك.</p>';
    document.querySelector("#cart-total").textContent = formatPrice(0);
    return;
  }

  cartItems.innerHTML = validItems.map(({ id, quantity, product }) => `
    <article class="cart-item">
      <img src="${escapeHtml(product.image)}" alt="" />
      <div><h3>${escapeHtml(product.name)}</h3><p>${quantity} × ${formatPrice(product.price)}</p><button type="button" data-remove="${escapeHtml(id)}">حذف من السلة</button></div>
      <strong>${formatPrice(product.price * quantity)}</strong>
    </article>
  `).join("");
  const total = validItems.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
  document.querySelector("#cart-total").textContent = formatPrice(total);
}

function addToCart(id) {
  if (!getProduct(id)) return;
  const existing = cart.find((item) => item.id === id);
  if (existing) existing.quantity += 1;
  else cart.push({ id, quantity: 1 });
  if (saveJson(KEYS.cart, cart)) {
    renderCart();
    showToast("اتضاف المنتج لسلتك");
  }
}

function openCart() {
  overlay.hidden = false;
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
}

function closeCart() {
  overlay.hidden = true;
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

function openWhatsApp(message) {
  window.open(`https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
}

function submitOrder(form) {
  const data = new FormData(form);
  const lines = [
    "مرحباً، أريد تأكيد الطلب من كوليكشن ستور:",
    `الاسم: ${data.get("name")}`,
    `رقم الهاتف: ${data.get("phone")}`,
    `العنوان: ${data.get("address")}`,
    `المحافظة: ${data.get("governorate")}`,
    `المنتج: ${data.get("product")}`,
    `الطول: ${data.get("height") || "غير محدد"} سم`,
    `الوزن: ${data.get("weight") || "غير محدد"} كجم`,
    `مصدر الأوردر: ${data.get("source")}`,
  ];
  openWhatsApp(lines.join("\n"));
}

function checkoutCart() {
  const items = cart.map((item) => ({ ...item, product: getProduct(item.id) })).filter((item) => item.product);
  if (!items.length) {
    showToast("السلة فاضية، اختار منتج الأول.");
    return;
  }
  const lines = ["مرحباً، أريد تأكيد طلب المنتجات التالية من كوليكشن ستور:"];
  items.forEach(({ quantity, product }) => lines.push(`- ${product.name} × ${quantity}: ${formatPrice(product.price * quantity)}`));
  lines.push(`الإجمالي: ${formatPrice(items.reduce((sum, item) => sum + item.product.price * item.quantity, 0))}`);
  lines.push("برجاء التواصل معي لتأكيد العنوان والطلب.");
  openWhatsApp(lines.join("\n"));
}

function readAdmins() {
  const stored = loadJson(KEYS.admins, null);
  if (Array.isArray(stored)) return stored;
  return [{ email: OWNER_EMAIL, hash: null }];
}

async function hashPassword(password) {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function openAdmin() {
  adminModal.hidden = false;
  document.body.classList.add("no-scroll");
  renderAdmin();
}

function closeAdmin() {
  adminModal.hidden = true;
  document.body.classList.remove("no-scroll");
  editingProductId = null;
}

function renderAdmin() {
  const admins = readAdmins();
  const email = sessionStorage.getItem("collection-store-admin-session");
  const admin = admins.find((item) => item.email === email && item.hash);

  if (!admin) {
    const owner = admins.find((item) => item.email === OWNER_EMAIL);
    const setup = !owner || !owner.hash;
    adminContent.innerHTML = `
      <div class="admin-notice warning">
        هذه نسخة تجريبية تحفظ المنتجات والإعدادات على هذا المتصفح فقط. لا تستخدمها لإدارة متجر منشور أو بيانات حقيقية قبل ربطها بخادم آمن.
      </div>
      <form class="admin-form" id="admin-login">
        <label>البريد الإلكتروني<input name="email" type="email" value="${setup ? OWNER_EMAIL : ""}" placeholder="name@example.com" autocomplete="username" required /></label>
        <label>${setup ? "أنشئ كلمة مرور للمشرف الرئيسي" : "كلمة المرور"}
          <input name="password" type="password" minlength="8" autocomplete="${setup ? "new-password" : "current-password"}" placeholder="8 أحرف على الأقل" required />
        </label>
        ${setup ? '<label>تأكيد كلمة المرور<input name="confirm" type="password" minlength="8" required /></label>' : ""}
        <button class="button button-dark" type="submit">${setup ? "إنشاء حساب المشرف" : "تسجيل الدخول"} <span>←</span></button>
      </form>
      ${setup ? `<p class="form-footnote">البريد المحدد للمشرف الرئيسي: ${OWNER_EMAIL}</p>` : ""}
    `;
    document.querySelector("#admin-login").addEventListener("submit", handleAdminLogin);
    return;
  }

  renderAdminDashboard();
}

async function handleAdminLogin(event) {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const email = String(data.get("email")).trim().toLowerCase();
  const password = String(data.get("password"));
  const admins = readAdmins();
  let admin = admins.find((item) => item.email.toLowerCase() === email);
  if (!admin) {
    showToast("البريد الإلكتروني غير مسجل كمشرف.");
    return;
  }

  if (!admin.hash) {
    if (email !== OWNER_EMAIL || password !== data.get("confirm")) {
      showToast("تأكد من البريد وتطابق كلمتي المرور.");
      return;
    }
    if (!window.crypto?.subtle) {
      showToast("يلزم تشغيل الموقع على HTTPS لإنشاء كلمة المرور.");
      return;
    }
    admin.hash = await hashPassword(password);
    if (!saveJson(KEYS.admins, admins)) return;
  } else {
    if (!window.crypto?.subtle) {
      showToast("تسجيل الدخول يتطلب تشغيل الموقع على HTTPS.");
      return;
    }
    if (admin.hash !== await hashPassword(password)) {
      showToast("كلمة المرور غير صحيحة.");
      return;
    }
  }
  sessionStorage.setItem("collection-store-admin-session", admin.email);
  renderAdmin();
}

function renderAdminDashboard() {
  adminContent.innerHTML = `
    <div class="admin-notice">مرحباً ${escapeHtml(sessionStorage.getItem("collection-store-admin-session"))}. أضف المنتجات أو عدّلها واحفظها على هذا المتصفح.</div>
    <div class="admin-toolbar"><h3>المنتجات (${products.length})</h3><button class="button button-dark" id="new-product" type="button">+ إضافة منتج</button></div>
    <div id="admin-product-list"></div>
    <div class="admin-footer-actions">
      ${sessionStorage.getItem("collection-store-admin-session") === OWNER_EMAIL ? '<button class="small-button" id="manage-admins" type="button">إدارة المشرفين</button>' : ""}
      <button class="small-button" id="manage-links" type="button">إدارة الروابط</button>
      <button class="small-button" id="admin-logout" type="button">تسجيل الخروج</button>
    </div>
    <div id="admin-extra"></div>
  `;
  document.querySelector("#admin-product-list").innerHTML = products.length
    ? products.map((product) => `
      <div class="admin-product-row">
        <img src="${escapeHtml(product.image)}" alt="" />
        <div><strong>${escapeHtml(product.name)}</strong><small>${escapeHtml(categoryNames[product.category] || "")} · ${formatPrice(product.price)}</small></div>
        <div class="admin-product-actions">
          <button class="small-button" data-edit="${escapeHtml(product.id)}" type="button">تعديل</button>
          <button class="small-button danger" data-delete="${escapeHtml(product.id)}" type="button">حذف</button>
        </div>
      </div>
    `).join("")
    : '<p class="cart-empty">لا توجد منتجات بعد. أضف أول منتج من الزر أعلاه.</p>';
  document.querySelector("#new-product").addEventListener("click", () => renderProductEditor());
  document.querySelector("#admin-logout").addEventListener("click", () => {
    sessionStorage.removeItem("collection-store-admin-session");
    renderAdmin();
  });
  document.querySelector("#manage-admins")?.addEventListener("click", renderAdminManagement);
  document.querySelector("#manage-links").addEventListener("click", renderLinkManagement);
  document.querySelectorAll("[data-edit]").forEach((button) => button.addEventListener("click", () => renderProductEditor(button.dataset.edit)));
  document.querySelectorAll("[data-delete]").forEach((button) => button.addEventListener("click", () => deleteProduct(button.dataset.delete)));
}

function renderProductEditor(id = null) {
  editingProductId = id;
  const product = id ? getProduct(id) : null;
  const extra = document.querySelector("#admin-extra");
  extra.innerHTML = `
    <div class="admin-toolbar"><h3>${product ? "تعديل المنتج" : "إضافة منتج جديد"}</h3></div>
    <form class="admin-form" id="product-form">
      <div class="admin-grid">
        <label>اسم المنتج<input name="name" value="${escapeHtml(product?.name || "")}" required maxlength="70" /></label>
        <label>القسم<select name="category" required>
          <option value="women" ${product?.category === "women" ? "selected" : ""}>حريمي</option>
          <option value="men" ${product?.category === "men" ? "selected" : ""}>رجالي</option>
          <option value="kids" ${product?.category === "kids" ? "selected" : ""}>أطفالي</option>
        </select></label>
        <label>السعر بالجنيه<input name="price" type="number" min="1" step="1" value="${escapeHtml(product?.price ?? "")}" required /></label>
        <label>السعر قبل الخصم (اختياري)<input name="oldPrice" type="number" min="1" step="1" value="${escapeHtml(product?.oldPrice ?? "")}" /></label>
      </div>
      <label>وصف مختصر<input name="description" maxlength="100" value="${escapeHtml(product?.description || "")}" placeholder="مثال: خامة قطن مريحة" /></label>
      <label>صورة المنتج (حتى 8 ميجابايت)<input name="imageFile" type="file" accept="image/*" /></label>
      <label>أو رابط صورة<input name="imageUrl" type="url" value="${product && !product.image.startsWith("data:") ? escapeHtml(product.image) : ""}" placeholder="https://example.com/image.jpg" /></label>
      <label>ملصق اختياري<input name="badge" maxlength="24" value="${escapeHtml(product?.badge || "")}" placeholder="جديد / الأكثر طلباً" /></label>
      <div class="admin-footer-actions">
        <button class="button button-dark" type="submit">${product ? "حفظ التعديلات" : "إضافة المنتج"}</button>
        <button class="small-button" id="cancel-product" type="button">إلغاء</button>
      </div>
      <p class="form-footnote">يتم تصغير الصور المرفوعة تلقائياً لتقليل مساحة التخزين.</p>
    </form>
  `;
  document.querySelector("#product-form").addEventListener("submit", handleProductSave);
  document.querySelector("#cancel-product").addEventListener("click", () => {
    editingProductId = null;
    renderAdminDashboard();
  });
}

function resizeImage(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("الملف المحدد ليس صورة."));
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      reject(new Error("حجم الصورة أكبر من 8 ميجابايت."));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("تعذرت قراءة الصورة."));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("الصورة غير صالحة."));
      image.onload = () => {
        const scale = Math.min(1, 1200 / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

async function handleProductSave(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const existing = editingProductId ? getProduct(editingProductId) : null;
  let image = existing?.image || "";
  const file = data.get("imageFile");
  try {
    if (file instanceof File && file.size) image = await resizeImage(file);
  } catch (error) {
    showToast(error.message);
    return;
  }
  const imageUrl = String(data.get("imageUrl") || "").trim();
  if (imageUrl) image = imageUrl;
  if (!image) {
    showToast("ارفع صورة للمنتج أو أضف رابط صورة.");
    return;
  }

  const product = {
    id: existing?.id || `product-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: String(data.get("name")).trim(),
    category: String(data.get("category")),
    price: Number(data.get("price")),
    oldPrice: Number(data.get("oldPrice")) || null,
    description: String(data.get("description") || "").trim(),
    image,
    badge: String(data.get("badge") || "").trim(),
  };
  if (!product.name || !Number.isFinite(product.price) || product.price < 1) {
    showToast("راجع اسم المنتج والسعر.");
    return;
  }
  const updated = existing
    ? products.map((item) => item.id === existing.id ? product : item)
    : [...products, product];
  if (!saveJson(KEYS.products, updated)) return;
  products = updated;
  editingProductId = null;
  renderProducts();
  renderCart();
  renderAdminDashboard();
  showToast(existing ? "تم حفظ تعديلات المنتج" : "تمت إضافة المنتج");
}

function deleteProduct(id) {
  const product = getProduct(id);
  if (!product || !window.confirm(`هل تريد حذف "${product.name}"؟`)) return;
  const updated = products.filter((item) => item.id !== id);
  if (!saveJson(KEYS.products, updated)) return;
  products = updated;
  cart = cart.filter((item) => item.id !== id);
  saveJson(KEYS.cart, cart);
  renderProducts();
  renderCart();
  renderAdminDashboard();
  showToast("تم حذف المنتج");
}

function renderAdminManagement() {
  const extra = document.querySelector("#admin-extra");
  const admins = readAdmins();
  extra.innerHTML = `
    <div class="admin-toolbar"><h3>المشرفون</h3></div>
    <div class="admin-notice warning">يمكن للمشرف الرئيسي فقط إضافة مشرفين. هذا الإعداد محلي على المتصفح ولا يمنح صلاحية حقيقية على خادم.</div>
    ${admins.map((admin) => `<div class="admin-product-row"><div></div><div><strong>${escapeHtml(admin.email)}</strong><small>${admin.email === OWNER_EMAIL ? "المشرف الرئيسي" : "مشرف"}</small></div>${admin.email === OWNER_EMAIL ? "" : `<button class="small-button danger" data-remove-admin="${escapeHtml(admin.email)}" type="button">حذف</button>`}</div>`).join("")}
    <form class="admin-form" id="add-admin-form">
      <label>إضافة مشرف بالبريد الإلكتروني<input name="email" type="email" placeholder="admin@example.com" required /></label>
      <label>كلمة المرور المؤقتة (8 أحرف على الأقل)<input name="password" type="password" minlength="8" required /></label>
      <button class="button button-dark" type="submit">إضافة مشرف</button>
    </form>
  `;
  document.querySelector("#add-admin-form").addEventListener("submit", addAdmin);
  document.querySelectorAll("[data-remove-admin]").forEach((button) => button.addEventListener("click", () => removeAdmin(button.dataset.removeAdmin)));
}

function renderLinkManagement() {
  const extra = document.querySelector("#admin-extra");
  extra.innerHTML = `
    <div class="admin-toolbar"><h3>روابط إضافية في تذييل الموقع</h3></div>
    ${customLinks.map((link, index) => `
      <div class="admin-product-row">
        <div></div><div><strong>${escapeHtml(link.label)}</strong><small dir="ltr">${escapeHtml(link.url)}</small></div>
        <button class="small-button danger" data-remove-link="${index}" type="button">حذف</button>
      </div>
    `).join("")}
    <form class="admin-form" id="add-link-form">
      <div class="admin-grid">
        <label>اسم الرابط<input name="label" maxlength="35" placeholder="مثال: إنستجرام" required /></label>
        <label>الرابط (يبدأ بـ https://)<input name="url" type="url" placeholder="https://instagram.com/..." required /></label>
      </div>
      <button class="button button-dark" type="submit">إضافة الرابط</button>
    </form>
  `;
  document.querySelector("#add-link-form").addEventListener("submit", addCustomLink);
  document.querySelectorAll("[data-remove-link]").forEach((button) => button.addEventListener("click", () => {
    customLinks.splice(Number(button.dataset.removeLink), 1);
    if (saveJson(KEYS.links, customLinks)) {
      renderCustomLinks();
      renderLinkManagement();
      showToast("تم حذف الرابط");
    }
  }));
}

function addCustomLink(event) {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const label = String(data.get("label")).trim();
  let url;
  try {
    url = new URL(String(data.get("url")).trim());
  } catch {
    showToast("أدخل رابطاً صحيحاً.");
    return;
  }
  if (!["https:", "http:"].includes(url.protocol)) {
    showToast("الروابط المسموح بها تبدأ بـ https:// أو http://");
    return;
  }
  customLinks.push({ label, url: url.href });
  if (saveJson(KEYS.links, customLinks)) {
    renderCustomLinks();
    renderLinkManagement();
    showToast("تمت إضافة الرابط");
  }
}

async function addAdmin(event) {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const email = String(data.get("email")).trim().toLowerCase();
  const admins = readAdmins();
  if (admins.some((admin) => admin.email.toLowerCase() === email)) {
    showToast("هذا البريد مسجل بالفعل.");
    return;
  }
  if (!window.crypto?.subtle) {
    showToast("إضافة المشرفين تتطلب تشغيل الموقع على HTTPS.");
    return;
  }
  admins.push({ email, hash: await hashPassword(String(data.get("password"))) });
  if (!saveJson(KEYS.admins, admins)) return;
  showToast("تمت إضافة المشرف على هذا المتصفح");
  renderAdminManagement();
}

function removeAdmin(email) {
  if (email === OWNER_EMAIL || !window.confirm(`حذف صلاحية ${email}؟`)) return;
  const admins = readAdmins().filter((admin) => admin.email !== email);
  if (!saveJson(KEYS.admins, admins)) return;
  if (sessionStorage.getItem("collection-store-admin-session") === email) {
    sessionStorage.removeItem("collection-store-admin-session");
  }
  renderAdminManagement();
  showToast("تم حذف المشرف");
}

document.querySelectorAll(".category-tab").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(".category-tab.active")?.classList.remove("active");
    button.classList.add("active");
    selectedCategory = button.dataset.category;
    renderProducts();
  });
});

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(button.dataset.add);
});
cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove]");
  if (!button) return;
  cart = cart.filter((item) => item.id !== button.dataset.remove);
  saveJson(KEYS.cart, cart);
  renderCart();
});
document.querySelector("#cart-open").addEventListener("click", openCart);
document.querySelector("#cart-close").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);
document.querySelector("#cart-checkout").addEventListener("click", checkoutCart);
document.querySelector("#order-form").addEventListener("submit", (event) => {
  event.preventDefault();
  submitOrder(event.currentTarget);
});
document.querySelector("#admin-open").addEventListener("click", openAdmin);
document.querySelector("#admin-close").addEventListener("click", closeAdmin);
adminModal.addEventListener("click", (event) => {
  if (event.target === adminModal) closeAdmin();
});
document.querySelector("#menu-toggle").addEventListener("click", () => {
  document.querySelector(".main-nav").classList.toggle("open");
});
document.querySelectorAll(".main-nav a").forEach((link) => link.addEventListener("click", () => {
  document.querySelector(".main-nav").classList.remove("open");
}));
document.querySelector("#current-year").textContent = new Date().getFullYear();

renderProducts();
renderCart();
renderCustomLinks();
