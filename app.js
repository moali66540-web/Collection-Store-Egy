const PHONE = "201147405828";
const OWNER_EMAIL = "manoreda683@gmail.com";
const KEYS = { products: "collection-store-products-v1", cart: "collection-store-cart-v1", admins: "collection-store-admins-v1", links: "collection-store-links-v1" };
const governorates = ["القاهرة", "الجيزة", "الإسكندرية", "الدقهلية", "البحر الأحمر", "البحيرة", "الفيوم", "الغربية", "الإسماعيلية", "المنوفية", "المنيا", "القليوبية", "الوادي الجديد", "السويس", "أسوان", "أسيوط", "بني سويف", "بورسعيد", "دمياط", "الشرقية", "جنوب سيناء", "كفر الشيخ", "مطروح", "الأقصر", "قنا", "شمال سيناء", "سوهاج"];
const starterProducts = [
  { id: "starter-women", name: "إطلالة يومية أنيقة", category: "women", price: 590, description: "قطعة مريحة بتفاصيل بسيطة", images: ["https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=640&q=72"], badge: "الأكثر طلباً" },
  { id: "starter-men", name: "كاجوال على ذوقك", category: "men", price: 650, description: "ستايل عصري لكل يوم", images: ["https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=640&q=72"], badge: "اختيارنا" },
  { id: "starter-kids", name: "راحة وحركة للصغيرين", category: "kids", price: 390, description: "خامات مريحة ل��عب والحركة", images: ["https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=640&q=72"], badge: "جديد" },
  { id: "starter-style", name: "تفاصيل تكمل أناقتك", category: "women", price: 720, description: "اختاري القطعة اللي شبهك", images: ["https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=640&q=72"], badge: "" },
];
const categoryNames = { women: "حريمي", men: "رجالي", kids: "أطفالي" };
function loadJson(key, fallback) { try { const raw = localStorage.getItem(key); return raw === null ? fallback : JSON.parse(raw); } catch { return fallback; } }
let products = loadJson(KEYS.products, null);
if (!Array.isArray(products)) { products = starterProducts; localStorage.setItem(KEYS.products, JSON.stringify(products)); }
products = products.map((product) => ({ ...product, images: Array.isArray(product.images) ? product.images : (product.image ? [product.image] : []) }));
let cart = loadJson(KEYS.cart, []);
let customLinks = loadJson(KEYS.links, []);
if (!Array.isArray(customLinks)) customLinks = [];
let selectedCategory = "all";
let editingProductId = null;
let toastTimer;
const $ = (selector) => document.querySelector(selector);
const productGrid = $("#product-grid"), cartCount = $("#cart-count"), cartItems = $("#cart-items"), overlay = $("#overlay"), cartDrawer = $("#cart-drawer"), adminModal = $("#admin-modal"), adminContent = $("#admin-content"), toast = $("#toast");
function saveJson(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { showToast("مساحة التخزين ممتلئة. استخدم صوراً أصغر أو احذف بعض المنتجات."); return false; } }
function escapeHtml(value = "") { return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]); }
function formatPrice(value) { return `${Number(value || 0).toLocaleString("ar-EG")} ج.م`; }
function productImages(product) { return product.images?.length ? product.images : (product.image ? [product.image] : []); }
function getProduct(id) { return products.find((product) => product.id === id); }
function renderProducts() {
  const visible = selectedCategory === "all" ? products : products.filter((product) => product.category === selectedCategory);
  if (!visible.length) { productGrid.innerHTML = '<div class="empty-products">لا توجد منتجات في هذا القسم حالياً. تابعينا قريباً!</div>'; renderProductOptions(); return; }
  productGrid.innerHTML = visible.map((product) => {
    const image = productImages(product)[0] || "";
    return `<article class="product-card" tabindex="0" role="button" data-product-details="${escapeHtml(product.id)}" aria-label="عرض تفاصيل ${escapeHtml(product.name)}"><div class="product-image-wrap"><img src="${escapeHtml(image)}" alt="${escapeHtml(product.name)}" loading="lazy" decoding="async" width="480" height="600" />${product.badge ? `<span class="product-tag">${escapeHtml(product.badge)}</span>` : ""}<button class="quick-add" type="button" data-add="${escapeHtml(product.id)}" aria-label="أضف ${escapeHtml(product.name)} للسلة">+</button></div><div class="product-info"><div><h3>${escapeHtml(product.name)}</h3><p>${escapeHtml(categoryNames[product.category] || "منتج")}${product.description ? ` · ${escapeHtml(product.description.slice(0, 75))}${product.description.length > 75 ? "…" : ""}` : ""}</p></div><span class="product-price">${formatPrice(product.price)}${product.oldPrice ? `<del>${formatPrice(product.oldPrice)}</del>` : ""}</span></div><button class="details-link" type="button" data-product-details="${escapeHtml(product.id)}">عرض التفاصيل الكاملة</button></article>`;
  }).join("");
  renderProductOptions();
}
function renderProductOptions() { $("#product-options").innerHTML = products.map((product) => `<option value="${escapeHtml(product.name)}"></option>`).join(""); }
function openProductDetails(id) {
  const product = getProduct(id); if (!product) return;
  const images = productImages(product);
  $("#product-detail-content").innerHTML = `<div class="product-detail-gallery">${images.map((image, index) => `<img src="${escapeHtml(image)}" alt="${escapeHtml(product.name)} - ${index + 1}" loading="lazy" decoding="async" />`).join("")}</div><div class="product-detail-copy"><p class="eyebrow">${escapeHtml(categoryNames[product.category] || "منتج")}</p><h2>${escapeHtml(product.name)}</h2><strong class="product-detail-price">${formatPrice(product.price)}${product.oldPrice ? ` <del>${formatPrice(product.oldPrice)}</del>` : ""}</strong>${product.badge ? `<span class="product-tag detail-badge">${escapeHtml(product.badge)}</span>` : ""}<div class="product-full-description">${escapeHtml(product.description || "لا يوجد وصف إضافي لهذا المنتج.").replace(/\n/g, "<br>")}</div><button class="button button-dark" type="button" data-add="${escapeHtml(product.id)}">أضف إلى السلة</button><a class="text-link" href="#order" data-order-product="${escapeHtml(product.id)}">اطلب الآن</a></div>`;
  const dialog = $("#product-dialog"); if (!dialog.open) dialog.showModal();
}
function renderCustomLinks() { $("#custom-links").innerHTML = customLinks.map((link) => `<a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)}</a>`).join(""); }
function renderGovernorates() { $("#governorate").insertAdjacentHTML("beforeend", governorates.map((name) => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join("")); }
function renderCart() {
  cartCount.textContent = cart.reduce((total, item) => total + item.quantity, 0);
  const validItems = cart.map((item) => ({ ...item, product: getProduct(item.id) })).filter((item) => item.product);
  if (!validItems.length) { cartItems.innerHTML = '<p class="cart-empty">سلتك لسه فاضية، اختاري القطع اللي عجبتك.</p>'; $("#cart-total").textContent = formatPrice(0); return; }
  cartItems.innerHTML = validItems.map(({ id, quantity, product }) => `<article class="cart-item"><img src="${escapeHtml(productImages(product)[0] || "")}" alt="" loading="lazy" /><div><h3>${escapeHtml(product.name)}</h3><p>${quantity} × ${formatPrice(product.price)}</p><button type="button" data-remove="${escapeHtml(id)}">حذف من السلة</button></div><strong>${formatPrice(product.price * quantity)}</strong></article>`).join("");
  $("#cart-total").textContent = formatPrice(validItems.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0));
}
function addToCart(id) { if (!getProduct(id)) return; const existing = cart.find((item) => item.id === id); if (existing) existing.quantity += 1; else cart.push({ id, quantity: 1 }); if (saveJson(KEYS.cart, cart)) { renderCart(); showToast("اتضاف المنتج لسلتك"); } }
function openCart() { overlay.hidden = false; cartDrawer.classList.add("open"); cartDrawer.setAttribute("aria-hidden", "false"); document.body.classList.add("no-scroll"); }
function closeCart() { overlay.hidden = true; cartDrawer.classList.remove("open"); cartDrawer.setAttribute("aria-hidden", "true"); document.body.classList.remove("no-scroll"); }
function showToast(message) { toast.textContent = message; toast.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 2800); }
function openWhatsApp(message) { window.open(`https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer"); }
function submitOrder(form) {
  const data = new FormData(form);
  const lines = ["مرحباً، أريد تأكيد الطلب من كوليكشن ستور:", `الاسم: ${data.get("name")}`, `رقم الهاتف: ${data.get("phone")}`, `العنوان بالتفصيل: ${data.get("address")}`, `المحافظة: ${data.get("governorate")}`, `المنتج: ${data.get("product")}`, `الطول: ${data.get("height") || "غير محدد"} سم`, `الوزن: ${data.get("weight") || "غير محدد"} كجم`, `مصدر الأوردر: ${data.get("source")}`, `معلومات أخرى: ${data.get("extra") || "لا يوجد"}`];
  openWhatsApp(lines.join("\n"));
}
function checkoutCart() { const items = cart.map((item) => ({ ...item, product: getProduct(item.id) })).filter((item) => item.product); if (!items.length) { showToast("السلة فاضية، اختاري منتج الأول."); return; } const lines = ["مرحباً، أريد تأكيد طلب المنتجات التالية من كوليكشن ستور:"]; items.forEach(({ quantity, product }) => lines.push(`- ${product.name} × ${quantity}: ${formatPrice(product.price * quantity)}`)); lines.push(`الإجمالي: ${formatPrice(items.reduce((sum, item) => sum + item.product.price * item.quantity, 0))}`, "برجاء التواصل معي لتأكيد العنوان والطلب."); openWhatsApp(lines.join("\n")); }
function readAdmins() { const stored = loadJson(KEYS.admins, null); return Array.isArray(stored) ? stored : [{ email: OWNER_EMAIL, hash: null }]; }
async function hashPassword(password) { const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(password)); return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join(""); }
function openAdmin() { adminModal.hidden = false; document.body.classList.add("no-scroll"); renderAdmin(); }
function closeAdmin() { adminModal.hidden = true; document.body.classList.remove("no-scroll"); editingProductId = null; }
function renderAdmin() {
  const admins = readAdmins(), email = sessionStorage.getItem("collection-store-admin-session"), admin = admins.find((item) => item.email === email && item.hash);
  if (!admin) { const owner = admins.find((item) => item.email === OWNER_EMAIL), setup = !owner || !owner.hash;
    adminContent.innerHTML = `<div class="admin-notice warning">هذه نسخة تجريبية تحفظ المنتجات والإعدادات على هذا المتصفح فقط.</div><form class="admin-form" id="admin-login"><label>البريد الإلكتروني<input name="email" type="email" value="${setup ? OWNER_EMAIL : ""}" placeholder="name@example.com" autocomplete="username" required /></label><label>${setup ? "أنشئ كلمة مرور للمشرف الرئيسي" : "كلمة المرور"}<input name="password" type="password" minlength="8" autocomplete="${setup ? "new-password" : "current-password"}" placeholder="8 أحرف على الأقل" required /></label>${setup ? '<label>تأكيد كلمة المرور<input name="confirm" type="password" minlength="8" required /></label>' : ""}<button class="button button-dark" type="submit">${setup ? "إنشاء حساب المشرف" : "تسجيل الدخول"}</button></form>${setup ? `<p class="form-footnote">البريد المحدد للمشرف الرئيسي: ${OWNER_EMAIL}</p>` : ""}`;
    $("#admin-login").addEventListener("submit", handleAdminLogin); return;
  }
  renderAdminDashboard();
}
async function handleAdminLogin(event) {
  event.preventDefault(); const data = new FormData(event.currentTarget), email = String(data.get("email")).trim().toLowerCase(), password = String(data.get("password")), admins = readAdmins(); const admin = admins.find((item) => item.email.toLowerCase() === email);
  if (!admin) return showToast("البريد الإلكتروني غير مسجل كمشرف.");
  if (!window.crypto?.subtle) return showToast("يلزم تشغيل الموقع على HTTPS.");
  if (!admin.hash) { if (email !== OWNER_EMAIL || password !== data.get("confirm")) return showToast("تأكد من البريد وتطابق كلمتي المرور."); admin.hash = await hashPassword(password); if (!saveJson(KEYS.admins, admins)) return; }
  else if (admin.hash !== await hashPassword(password)) return showToast("كلمة المرور غير صحيحة.");
  sessionStorage.setItem("collection-store-admin-session", admin.email); renderAdmin();
}
function renderAdminDashboard() {
  const isOwner = sessionStorage.getItem("collection-store-admin-session") === OWNER_EMAIL;
  adminContent.innerHTML = `<div class="admin-notice">أضيفي المنتجات والصور والأوصاف من لوحة الإدارة. يمكن إضافة حتى 10 صور لكل منتج.</div><div class="admin-toolbar"><h3>المنتجات (${products.length})</h3><button class="button button-dark" id="new-product" type="button">+ إضافة منتج</button></div><div id="admin-product-list"></div><div class="admin-footer-actions">${isOwner ? '<button class="small-button" id="manage-admins" type="button">إدارة المشرفين</button>' : ""}<button class="small-button" id="manage-links" type="button">إدارة الروابط</button><button class="small-button" id="admin-logout" type="button">تسجيل الخروج</button></div><div id="admin-extra"></div>`;
  $("#admin-product-list").innerHTML = products.length ? products.map((product) => `<div class="admin-product-row"><img src="${escapeHtml(productImages(product)[0] || "")}" alt="" loading="lazy" /><div><strong>${escapeHtml(product.name)}</strong><small>${escapeHtml(categoryNames[product.category] || "")} · ${formatPrice(product.price)} · ${productImages(product).length} صور</small></div><div class="admin-product-actions"><button class="small-button" data-edit="${escapeHtml(product.id)}" type="button">تعديل</button><button class="small-button danger" data-delete="${escapeHtml(product.id)}" type="button">حذف</button></div></div>`).join("") : '<p class="cart-empty">لا توجد منتجات بعد. أضيفي أول منتج من الزر أعلاه.</p>';
  $("#new-product").addEventListener("click", () => renderProductEditor()); $("#admin-logout").addEventListener("click", () => { sessionStorage.removeItem("collection-store-admin-session"); renderAdmin(); });
  $("#manage-admins")?.addEventListener("click", renderAdminManagement); $("#manage-links").addEventListener("click", renderLinkManagement);
  document.querySelectorAll("[data-edit]").forEach((button) => button.addEventListener("click", () => renderProductEditor(button.dataset.edit)));
  document.querySelectorAll("[data-delete]").forEach((button) => button.addEventListener("click", () => deleteProduct(button.dataset.delete)));
}
function renderProductEditor(id = null) {
  editingProductId = id; const product = id ? getProduct(id) : null;
  $("#admin-extra").innerHTML = `<div class="admin-toolbar"><h3>${product ? "تعديل المنتج" : "إضافة منتج جديد"}</h3></div><form class="admin-form" id="product-form"><div class="admin-grid"><label>اسم المنتج<input name="name" value="${escapeHtml(product?.name || "")}" required maxlength="100" /></label><label>القسم<select name="category" required><option value="women" ${product?.category === "women" ? "selected" : ""}>حريمي</option><option value="men" ${product?.category === "men" ? "selected" : ""}>رجالي</option><option value="kids" ${product?.category === "kids" ? "selected" : ""}>أطفالي</option></select></label><label>السعر بالجنيه<input name="price" type="number" min="1" step="1" value="${escapeHtml(product?.price ?? "")}" required /></label><label>السعر قبل الخصم<input name="oldPrice" type="number" min="1" step="1" value="${escapeHtml(product?.oldPrice ?? "")}" /></label></div><label>التفاصيل الكاملة للمنتج<textarea name="description" rows="6" maxlength="20000" placeholder="اكتبي كل تفاصيل المنتج دون حد قصير للوصف">${escapeHtml(product?.description || "")}</textarea></label><label>صور المنتج (حتى 10 صور)<input name="imageFiles" type="file" accept="image/*" multiple /></label><p class="form-footnote">يمكن تحديد حتى 10 صور جديدة. عند عدم اختيار صور، نحتفظ بصور المنتج الحالية. يتم تصغير الصور لتقليل حجمها.</p><label>ملصق اختياري<input name="badge" maxlength="40" value="${escapeHtml(product?.badge || "")}" placeholder="جديد / الأكثر طلباً" /></label><div class="admin-footer-actions"><button class="button button-dark" type="submit">${product ? "حفظ التعديلات" : "إضافة المنتج"}</button><button class="small-button" id="cancel-product" type="button">إلغاء</button></div></form>`;
  $("#product-form").addEventListener("submit", handleProductSave); $("#cancel-product").addEventListener("click", () => { editingProductId = null; renderAdminDashboard(); });
}
function resizeImage(file) { return new Promise((resolve, reject) => { if (!file.type.startsWith("image/")) return reject(new Error("أحد الملفات المحددة ليس صورة.")); if (file.size > 8 * 1024 * 1024) return reject(new Error("حجم كل صورة يجب ألا يتجاوز 8 ميجابايت.")); const reader = new FileReader(); reader.onerror = () => reject(new Error("تعذرت قراءة الصورة.")); reader.onload = () => { const image = new Image(); image.onerror = () => reject(new Error("إحدى الصور غير صالحة.")); image.onload = () => { const scale = Math.min(1, 1200 / Math.max(image.width, image.height)); const canvas = document.createElement("canvas"); canvas.width = Math.round(image.width * scale); canvas.height = Math.round(image.height * scale); canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height); resolve(canvas.toDataURL("image/jpeg", 0.72)); }; image.src = reader.result; }; reader.readAsDataURL(file); }); }
async function handleProductSave(event) {
  event.preventDefault(); const data = new FormData(event.currentTarget), existing = editingProductId ? getProduct(editingProductId) : null, files = [...data.getAll("imageFiles")].filter((file) => file instanceof File && file.size);
  if (files.length > 10) return showToast("الحد الأقصى 10 صور للمنتج الواحد.");
  let images = productImages(existing || {});
  try { if (files.length) images = await Promise.all(files.map(resizeImage)); } catch (error) { return showToast(error.message); }
  if (!images.length) return showToast("أضيفي صورة واحدة على الأقل للمنتج.");
  const product = { id: existing?.id || `product-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, name: String(data.get("name")).trim(), category: String(data.get("category")), price: Number(data.get("price")), oldPrice: Number(data.get("oldPrice")) || null, description: String(data.get("description") || "").trim(), images, badge: String(data.get("badge") || "").trim() };
  if (!product.name || !Number.isFinite(product.price) || product.price < 1) return showToast("راجعي اسم المنتج والسعر.");
  const updated = existing ? products.map((item) => item.id === existing.id ? product : item) : [...products, product]; if (!saveJson(KEYS.products, updated)) return;
  products = updated; editingProductId = null; renderProducts(); renderCart(); renderAdminDashboard(); showToast(existing ? "تم حفظ تعديلات المنتج" : "تمت إضافة المنتج");
}
function deleteProduct(id) { const product = getProduct(id); if (!product || !confirm(`هل تريد حذف "${product.name}"؟`)) return; products = products.filter((item) => item.id !== id); cart = cart.filter((item) => item.id !== id); saveJson(KEYS.products, products); saveJson(KEYS.cart, cart); renderProducts(); renderCart(); renderAdminDashboard(); showToast("تم حذف المنتج"); }
function renderAdminManagement() {
  const admins = readAdmins(); $("#admin-extra").innerHTML = `<div class="admin-toolbar"><h3>المشرفون</h3></div><div class="admin-notice warning">يمكن للمشرف الرئيسي فقط إضافة مشرفين. بيانات الإدارة في هذه النسخة محفوظة محلياً على المتصفح.</div>${admins.map((admin) => `<div class="admin-product-row"><span></span><div><strong>${escapeHtml(admin.email)}</strong><small>${admin.email === OWNER_EMAIL ? "المشرف الرئيسي" : "مشرف"}</small></div>${admin.email === OWNER_EMAIL ? "" : `<button class="small-button danger" data-remove-admin="${escapeHtml(admin.email)}" type="button">حذف</button>`}</div>`).join("")}<form class="admin-form" id="add-admin-form"><label>إضافة مشرف بالبريد الإلكتروني<input name="email" type="email" placeholder="admin@example.com" required /></label><label>كلمة المرور المؤقتة (8 أحرف على الأقل)<input name="password" type="password" minlength="8" required /></label><button class="button button-dark" type="submit">إضافة مشرف</button></form>`;
  $("#add-admin-form").addEventListener("submit", addAdmin); document.querySelectorAll("[data-remove-admin]").forEach((button) => button.addEventListener("click", () => removeAdmin(button.dataset.removeAdmin)));
}
function renderLinkManagement() {
  const extra = $("#admin-extra"); extra.innerHTML = `<div class="admin-toolbar"><h3>روابط إضافية في تذييل الموقع</h3></div>${customLinks.map((link, index) => `<div class="admin-product-row"><span></span><div><strong>${escapeHtml(link.label)}</strong><small dir="ltr">${escapeHtml(link.url)}</small></div><button class="small-button danger" data-remove-link="${index}" type="button">حذف</button></div>`).join("")}<form class="admin-form" id="add-link-form"><div class="admin-grid"><label>اسم الرابط<input name="label" maxlength="35" required /></label><label>الرابط<input name="url" type="url" placeholder="https://example.com" required /></label></div><button class="button button-dark" type="submit">إضافة الرابط</button></form>`;
  $("#add-link-form").addEventListener("submit", (event) => { event.preventDefault(); const data = new FormData(event.currentTarget); let url; try { url = new URL(String(data.get("url")).trim()); } catch { return showToast("أدخلي رابطاً صحيحاً."); } if (!["https:", "http:"].includes(url.protocol)) return showToast("الرابط يجب أن يبدأ بـ https:// أو http://"); customLinks.push({ label: String(data.get("label")).trim(), url: url.href }); if (saveJson(KEYS.links, customLinks)) { renderCustomLinks(); renderLinkManagement(); showToast("تمت إضافة الرابط"); } });
  document.querySelectorAll("[data-remove-link]").forEach((button) => button.addEventListener("click", () => { customLinks.splice(Number(button.dataset.removeLink), 1); if (saveJson(KEYS.links, customLinks)) { renderCustomLinks(); renderLinkManagement(); } }));
}
async function addAdmin(event) { event.preventDefault(); const data = new FormData(event.currentTarget), email = String(data.get("email")).trim().toLowerCase(), admins = readAdmins(); if (admins.some((admin) => admin.email.toLowerCase() === email)) return showToast("هذا البريد مسجل بالفعل."); if (!window.crypto?.subtle) return showToast("إضافة المشرفين تتطلب HTTPS."); admins.push({ email, hash: await hashPassword(String(data.get("password"))) }); if (saveJson(KEYS.admins, admins)) { renderAdminManagement(); showToast("تمت إضافة المشرف"); } }
function removeAdmin(email) { if (email === OWNER_EMAIL || !confirm(`حذف صلاحية ${email}؟`)) return; const admins = readAdmins().filter((admin) => admin.email !== email); if (saveJson(KEYS.admins, admins)) renderAdminManagement(); }

document.addEventListener("click", (event) => {
  const jump = event.target.closest("[data-category-jump]"); if (jump) { selectedCategory = jump.dataset.categoryJump; document.querySelectorAll(".category-tab").forEach((tab) => { const active = tab.dataset.category === selectedCategory; tab.classList.toggle("active", active); tab.setAttribute("aria-pressed", String(active)); }); renderProducts(); $("#products").scrollIntoView({ behavior: "smooth" }); }
  const details = event.target.closest("[data-product-details]"); if (details) openProductDetails(details.dataset.productDetails);
  const add = event.target.closest("[data-add]"); if (add) { event.stopPropagation(); addToCart(add.dataset.add); }
  const orderProduct = event.target.closest("[data-order-product]"); if (orderProduct) { const product = getProduct(orderProduct.dataset.orderProduct); if (product) $("#product-search").value = product.name; $("#product-dialog").close(); }
});
productGrid.addEventListener("keydown", (event) => { if ((event.key === "Enter" || event.key === " ") && event.target.matches(".product-card")) { event.preventDefault(); openProductDetails(event.target.dataset.productDetails); } });
document.querySelectorAll(".category-tab").forEach((button) => button.addEventListener("click", () => { document.querySelector(".category-tab.active")?.classList.remove("active"); button.classList.add("active"); document.querySelectorAll(".category-tab").forEach((tab) => tab.setAttribute("aria-pressed", String(tab === button))); selectedCategory = button.dataset.category; renderProducts(); }));
cartItems.addEventListener("click", (event) => { const button = event.target.closest("[data-remove]"); if (!button) return; cart = cart.filter((item) => item.id !== button.dataset.remove); saveJson(KEYS.cart, cart); renderCart(); });
$("#cart-open").addEventListener("click", openCart); $("#cart-close").addEventListener("click", closeCart); overlay.addEventListener("click", closeCart); $("#cart-checkout").addEventListener("click", checkoutCart);
$("#order-form").addEventListener("submit", (event) => { event.preventDefault(); submitOrder(event.currentTarget); });
$("#admin-open").addEventListener("click", openAdmin); $("#admin-close").addEventListener("click", closeAdmin); adminModal.addEventListener("click", (event) => { if (event.target === adminModal) closeAdmin(); });
$("#product-dialog").addEventListener("click", (event) => { if (event.target === event.currentTarget || event.target.closest(".product-dialog-close")) event.currentTarget.close(); }); $(".product-dialog-close").addEventListener("click", () => $("#product-dialog").close());
$("#menu-toggle").addEventListener("click", () => $(".main-nav").classList.toggle("open")); document.querySelectorAll(".main-nav a").forEach((link) => link.addEventListener("click", () => $(".main-nav").classList.remove("open")));
$("#current-year").textContent = new Date().getFullYear(); renderGovernorates(); renderProducts(); renderCart(); renderCustomLinks();
