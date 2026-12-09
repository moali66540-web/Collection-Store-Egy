(() => {
  const translations = {
    en: { "المنتجات":"Products", "حريمي":"Women", "رجالي":"Men", "أطفالي":"Kids", "ليه إحنا":"Why us", "تواصل معنا":"Contact us", "اطلب الآن":"Order now", "إدارة المتجر":"Store admin", "السلة":"Cart", "اختاري إطلالتك":"Choose your style", "قطع":"Pieces", "مختارة":"Selected", "ليه":"Why", "إحنا؟":"us?", "اختيارك المضمون":"Your trusted choice", "نحن هنا لمساعدتك":"We're here to help", "اطلب":"Order", "خطوة واحدة تفصلك عن طلبك":"One step from your order", "الاسم بالكامل":"Full name", "رقم الهاتف":"Phone number", "العنوان بالكامل":"Full address", "المحافظة":"Governorate", "معلومات إضافية":"Additional information", "إرسال الطلب عبر واتساب":"Send order via WhatsApp", "اختاري لون من صور المنتج":"Choose colors from product photos", "اللون":"Color", "الكمية":"Quantity", "أضف للسلة":"Add to cart", "تمت إضافة المنتج للسلة":"Product added to cart", "إزالة":"Remove", "تأكيد الأوردر عبر واتساب":"Confirm order via WhatsApp" },
    fr: { "المنتجات":"Produits", "حريمي":"Femme", "رجالي":"Homme", "أطفالي":"Enfant", "ليه إحنا":"Pourquoi nous", "تواصل معنا":"Contact", "اطلب الآن":"Commander", "إدارة المتجر":"Gestion", "السلة":"Panier", "اختاري لون من صور المنتج":"Choisissez les couleurs", "اللون":"Couleur", "الكمية":"Quantité", "أضف للسلة":"Ajouter au panier", "تمت إضافة المنتج للسلة":"Produit ajouté", "إزالة":"Retirer", "تأكيد الأوردر عبر واتساب":"Confirmer via WhatsApp" },
    es: { "المنتجات":"Productos", "حريمي":"Mujer", "رجالي":"Hombre", "أطفالي":"Niños", "ليه إحنا":"Por qué nosotros", "تواصل معنا":"Contacto", "اطلب الآن":"Pedir ahora", "إدارة المتجر":"Administración", "السلة":"Carrito", "اختاري لون من صور المنتج":"Elige colores", "اللون":"Color", "الكمية":"Cantidad", "أضف للسلة":"Añadir al carrito", "تمت إضافة المنتج للسلة":"Producto añadido", "إزالة":"Quitar", "تأكيد الأوردر عبر واتساب":"Confirmar por WhatsApp" },
    de: { "المنتجات":"Produkte", "حريمي":"Damen", "رجالي":"Herren", "أطفالي":"Kinder", "ليه إحنا":"Warum wir", "تواصل معنا":"Kontakt", "اطلب الآن":"Jetzt bestellen", "إدارة المتجر":"Verwaltung", "السلة":"Warenkorb", "اختاري لون من صور المنتج":"Farben auswählen", "اللون":"Farbe", "الكمية":"Menge", "أضف للسلة":"Zum Warenkorb", "تمت إضافة المنتج للسلة":"Produkt hinzugefügt", "إزالة":"Entfernen", "تأكيد الأوردر عبر واتساب":"Per WhatsApp bestätigen" },
    ru: { "المنتجات":"Товары", "حريمي":"Женское", "رجالي":"Мужское", "أطفالي":"Детское", "ليه إحنا":"Почему мы", "تواصل معنا":"Контакт", "اطلب الآن":"Заказать", "إدارة المتجر":"Управление", "السلة":"Корзина", "اختاري لون من صور المنتج":"Выберите цвета", "اللون":"Цвет", "الكمية":"Количество", "أضف للسلة":"В корзину", "تمت إضافة المنتج للسلة":"Добавлено", "إزالة":"Удалить", "تأكيد الأوردر عبر واتساب":"Подтвердить в WhatsApp" }
  };
  const languageKey = "collection-store-language";
  let language = localStorage.getItem(languageKey) || "ar";
  const originals = new WeakMap();
  const savedAttributes = new WeakMap();
  const translate = text => Object.entries(translations[language] || {}).sort((a, b) => b[0].length - a[0].length).reduce((result, [source, target]) => result.split(source).join(target), text);
  function localize(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (!originals.has(node)) originals.set(node, node.nodeValue);
      node.nodeValue = translate(originals.get(node));
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE || node.id === "language-select" || node.closest("#product-detail-content, #cart-items")) return;
    for (const attr of ["placeholder", "aria-label", "title", "alt"]) {
      if (!node.hasAttribute(attr)) continue;
      let values = savedAttributes.get(node);
      if (!values) savedAttributes.set(node, values = {});
      if (!(attr in values)) values[attr] = node.getAttribute(attr);
      node.setAttribute(attr, translate(values[attr]));
    }
    node.childNodes.forEach(localize);
  }
  function setLanguage(value) {
    language = value === "ar" || translations[value] ? value : "ar";
    localStorage.setItem(languageKey, language);
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    const picker = document.querySelector("#language-select");
    if (picker) picker.value = language;
    localize(document.body);
  }
  document.addEventListener("change", event => {
    if (event.target.matches("[data-language-control]")) setLanguage(event.target.value);
  });
  new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(localize))).observe(document.body, { childList: true, subtree: true });

  const PRODUCT_KEY = "collection-store-products-v1";
  const CART_KEY = "collection-store-cart-v1";
  const SHOP_PHONE = "201147405828";
  const $ = (selector, root = document) => root.querySelector(selector);
  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[char]);
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const imagesFor = product => Array.isArray(product.images) && product.images.length ? product.images : product.image ? [product.image] : [];
  const products = () => read(PRODUCT_KEY, []);
  const price = amount => `${Number(amount || 0).toLocaleString("ar-EG")} ج.م`;
  const colorNames = { black:"أسود", white:"أبيض", gray:"رمادي", red:"أحمر", orange:"برتقالي", yellow:"أصفر", green:"أخضر", blue:"أزرق", purple:"بنفسجي", pink:"وردي", brown:"بني", beige:"بيج", navy:"كحلي" };
  function guessImageColor(src, index) {
    return new Promise(resolve => {
      const fallback = `لون الصورة ${index + 1}`;
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = canvas.height = 24;
          const context = canvas.getContext("2d", { willReadFrequently: true });
          context.drawImage(image, 0, 0, 24, 24);
          const pixels = context.getImageData(0, 0, 24, 24).data;
          let r = 0, g = 0, b = 0, count = 0;
          for (let i = 0; i < pixels.length; i += 4) {
            const brightness = (pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3;
            if (pixels[i + 3] < 180 || brightness > 247 || brightness < 8) continue;
            r += pixels[i]; g += pixels[i + 1]; b += pixels[i + 2]; count++;
          }
          if (!count) return resolve(fallback);
          r /= count; g /= count; b /= count;
          const max = Math.max(r, g, b), min = Math.min(r, g, b), delta = max - min;
          let hue = 0;
          if (delta) hue = max === r ? 60 * (((g - b) / delta) % 6) : max === g ? 60 * ((b - r) / delta + 2) : 60 * ((r - g) / delta + 4);
          if (hue < 0) hue += 360;
          const saturation = max ? delta / max : 0;
          const name = max < 65 ? "black" : saturation < .13 ? (max > 205 ? "white" : "gray") : hue < 15 || hue >= 345 ? "red" : hue < 40 ? "orange" : hue < 65 ? "yellow" : hue < 160 ? "green" : hue < 255 ? "blue" : hue < 290 ? "purple" : hue < 330 ? "pink" : "red";
          resolve(colorNames[name]);
        } catch { resolve(fallback); }
      };
      image.onerror = () => resolve(fallback);
      image.src = src;
    });
  }

  let activeProduct = null, activeColors = [], activeIndex = 0;
  const selectedColorIndexes = new Set();
  function showColorPicker(id) {
    const product = products().find(item => item.id === id);
    if (!product) return;
    const images = imagesFor(product);
    if (!images.length) return;
    activeProduct = product;
    activeIndex = 0;
    selectedColorIndexes.clear();
    const dialog = $("#product-dialog"), content = $("#product-detail-content");
    content.innerHTML = `<section class="color-order"><div class="color-order-gallery" id="color-order-gallery"></div><div class="color-order-copy"><p class="eyebrow">${escapeHtml(product.category || "")}</p><h2>${escapeHtml(product.name)}</h2><strong class="product-detail-price">${price(product.price)}</strong><p class="color-order-description">${escapeHtml(product.description || "")}</p><h3>اختاري لونًا أو أكثر من صور المنتج</h3><div class="color-choice-list" id="color-choice-list" role="group" aria-label="اختيار ألوان متعددة"></div><p class="selected-color" id="selected-color">لم يتم اختيار لون</p><label class="color-quantity-label">الكمية لكل لون<input id="color-quantity" type="number" min="1" step="1" value="1" inputmode="numeric"></label><button class="button button-dark" id="color-add-to-cart" type="button">أضف للسلة</button></div></section>`;
    const gallery = $("#color-order-gallery", content), choices = $("#color-choice-list", content);
    activeColors = images.map((src, index) => ({ src, index, label: `لون الصورة ${index + 1}` }));
    gallery.innerHTML = `<img class="color-main-image" id="color-main-image" src="${escapeHtml(images[0])}" alt="${escapeHtml(product.name)}">`;
    choices.innerHTML = activeColors.map(option => `<button class="color-choice" type="button" data-color-index="${option.index}" aria-pressed="false" aria-label="${option.label}"><img src="${escapeHtml(option.src)}" alt=""><span>${option.label}</span></button>`).join("");
    dialog.showModal();
    Promise.all(activeColors.map(option => guessImageColor(option.src, option.index))).then(labels => {
      if (activeProduct?.id !== product.id || !$("#color-choice-list")) return;
      activeColors.forEach((option, index) => {
        option.label = labels[index];
        const button = $(`[data-color-index="${index}"]`, content);
        if (button) { button.querySelector("span").textContent = labels[index]; button.setAttribute("aria-label", labels[index]); }
      });
      updateSelectedColors();
    });
  }
  function updateSelectedColors() {
    const list = $("#color-choice-list");
    if (!list) return;
    list.querySelectorAll(".color-choice").forEach(button => {
      const selected = selectedColorIndexes.has(Number(button.dataset.colorIndex));
      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    const names = [...selectedColorIndexes].map(index => activeColors[index]?.label).filter(Boolean);
    const label = $("#selected-color");
    if (label) label.textContent = names.length ? `الألوان المختارة: ${names.join("، ")}` : "لم يتم اختيار لون";
  }
  function renderColorCart() {
    const cart = read(CART_KEY, []);
    const count = cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    const counter = $("#cart-count");
    if (counter) counter.textContent = String(count);
    const container = $("#cart-items");
    if (!container) return;
    const catalog = products();
    const rows = cart.map((item, index) => ({ ...item, index, product: catalog.find(product => product.id === item.id) })).filter(item => item.product);
    if (!rows.length) container.innerHTML = '<p class="cart-empty">سلتك لسه فاضية، اختاري القطع اللي عجبتك.</p>';
    else container.innerHTML = rows.map(({ quantity, product, color, imageIndex, index }) => {
      const src = imagesFor(product)[Number(imageIndex) || 0] || imagesFor(product)[0] || "";
      return `<article class="cart-item"><img src="${escapeHtml(src)}" alt=""><div><h3>${escapeHtml(product.name)}</h3><p>${quantity} × ${price(product.price)}</p><p>اللون: ${escapeHtml(color || "غير محدد")}</p><button type="button" data-color-remove="${index}">إزالة</button></div><strong>${price(Number(product.price) * Number(quantity || 1))}</strong></article>`;
    }).join("");
    const total = rows.reduce((sum, item) => sum + Number(item.product.price) * Number(item.quantity || 1), 0);
    const totalNode = $("#cart-total");
    if (totalNode) totalNode.textContent = price(total);
  }
  function addSelectedColors() {
    if (!activeProduct || !selectedColorIndexes.size) {
      const toast = $("#toast");
      if (toast) { toast.textContent = "اختاري لونًا واحدًا على الأقل"; toast.classList.add("show"); setTimeout(() => toast.classList.remove("show"), 2600); }
      return;
    }
    const quantity = Math.max(1, Math.floor(Number($("#color-quantity")?.value) || 1));
    const cart = read(CART_KEY, []);
    for (const imageIndex of selectedColorIndexes) {
      const selected = activeColors[imageIndex];
      if (!selected) continue;
      const existing = cart.find(item => item.id === activeProduct.id && Number(item.imageIndex || 0) === imageIndex && item.color === selected.label);
      if (existing) existing.quantity = Number(existing.quantity || 1) + quantity;
      else cart.push({ id: activeProduct.id, quantity, imageIndex, color: selected.label });
    }
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { return; }
    renderColorCart();
    $("#product-dialog").close();
    const toast = $("#toast");
    if (toast) { toast.textContent = "تمت إضافة المنتجات للسلة"; toast.classList.add("show"); setTimeout(() => toast.classList.remove("show"), 2600); }
  }
  function checkoutColors() {
    const catalog = products(), cart = read(CART_KEY, []);
    const rows = cart.map(item => ({ ...item, product: catalog.find(product => product.id === item.id) })).filter(item => item.product);
    if (!rows.length) return;
    const lines = ["مرحباً، أريد تأكيد الطلب من كوليكشن ستور:", ...rows.map(item => `- ${item.product.name} | اللون: ${item.color || "غير محدد"} | الكمية: ${item.quantity} | السعر: ${price(item.product.price * item.quantity)}`), `الإجمالي: ${price(rows.reduce((sum, item) => sum + Number(item.product.price) * Number(item.quantity), 0))}`];
    window.open(`https://wa.me/${SHOP_PHONE}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener,noreferrer");
  }

  document.addEventListener("click", event => {
    const choice = event.target.closest("[data-color-index]");
    if (choice) {
      activeIndex = Number(choice.dataset.colorIndex);
      if (selectedColorIndexes.has(activeIndex)) selectedColorIndexes.delete(activeIndex);
      else selectedColorIndexes.add(activeIndex);
      const image = $("#color-main-image");
      if (image) { image.src = activeColors[activeIndex].src; image.alt = `${activeProduct.name} - ${activeColors[activeIndex].label}`; }
      updateSelectedColors();
      return;
    }
    if (event.target.closest("#color-add-to-cart")) { addSelectedColors(); return; }
    const remove = event.target.closest("[data-color-remove]");
    if (remove) {
      const cart = read(CART_KEY, []);
      cart.splice(Number(remove.dataset.colorRemove), 1);
      try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {}
      renderColorCart();
      event.stopImmediatePropagation();
      return;
    }
    if (event.target.closest("#cart-checkout")) {
      checkoutColors();
      event.stopImmediatePropagation();
      event.preventDefault();
      return;
    }
    const add = event.target.closest("[data-add]");
    if (add) { event.preventDefault(); event.stopImmediatePropagation(); showColorPicker(add.dataset.add); return; }
    const details = event.target.closest("[data-product-details]");
    if (details) { event.preventDefault(); event.stopImmediatePropagation(); showColorPicker(details.dataset.productDetails); }
  }, true);
  document.addEventListener("keydown", event => {
    if ((event.key === "Enter" || event.key === " ") && event.target.matches(".product-card[data-product-details]")) {
      event.preventDefault(); event.stopImmediatePropagation(); showColorPicker(event.target.dataset.productDetails);
    }
  }, true);
  const styles = document.createElement("style");
  styles.textContent = `.color-order{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(260px,.95fr);gap:28px;align-items:start;padding-top:34px}.color-order-gallery{min-width:0}.color-main-image{display:block;width:100%;height:min(62vh,560px);object-fit:contain;background:#ebe9e1}.color-order-copy h2{margin:8px 0;font-size:clamp(24px,4vw,36px)}.color-order-description{line-height:1.9;color:var(--muted)}.color-choice-list{display:flex;flex-wrap:wrap;gap:9px}.color-choice{width:88px;padding:5px;border:1px solid var(--line);background:var(--white);cursor:pointer;font:inherit;font-size:9px}.color-choice.active{border:2px solid var(--green);box-shadow:0 0 0 2px #314b3b20}.color-choice img{display:block;width:100%;height:76px;object-fit:cover}.color-choice span{display:block;padding:5px 0 2px}.selected-color{margin:12px 0;color:var(--green);font-size:11px;font-weight:700}.color-quantity-label{display:grid;gap:6px;margin:12px 0;color:var(--muted);font-size:11px}.color-quantity-label input{width:100%;height:42px;padding:0 12px;border:1px solid var(--line);background:var(--white);font:inherit}.color-order-copy .button{margin-top:5px}@media(max-width:650px){.color-order{grid-template-columns:1fr;gap:16px}.color-main-image{height:40vh}.color-choice{width:74px}.color-choice img{height:65px}}`;
  document.head.append(styles);
  document.addEventListener("DOMContentLoaded", () => { setLanguage(language); renderColorCart(); });
  setLanguage(language);
  renderColorCart();
})();
