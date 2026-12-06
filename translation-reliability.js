(() => {
  "use strict";

  // Keep the Arabic source text as the canonical value. Each locale is rendered
  // from that source so changing languages never translates an already-translated
  // string or progressively corrupts text after repeated language switches.
  const LANGUAGE_KEY = "collection-store-language";
  const translations = {
    en: {
      "المنتجات": "Products", "حريمي": "Women", "رجالي": "Men", "أطفالي": "Kids", "ليه إحنا": "Why us", "تواصل معنا": "Contact us", "اطلب الآن": "Order now", "إدارة المتجر": "Store management", "السلة": "Cart", "اللغة": "Language", "اختر اللغة": "Choose language",
      "اختاري إطلالتك بطريقتك": "Choose your look, your way", "أناقة": "Elegance", "تشبهك": "That feels like you", "تسوقي حسب اختيارك": "Shop your way", "قطع": "Pieces", "مختارة": "Selected", "لك": "for you", "عرض كل المنتجات": "View all products", "الكل": "All", "اختاري القسم": "Choose a category",
      "اختيارك المضمون": "A choice you can trust", "ليه": "Why", "إحنا؟": "us?", "شحن آمن وسريع": "Safe and fast shipping", "شحن آمن وسريع لجميع محافظات مصر.": "Safe, fast shipping to all governorates in Egypt.", "خامات مضمونة وعالية الجودة": "Quality materials you can trust", "أسعار تناسب الجميع": "Prices for everyone", "نحن هنا لمساعدتك": "We're here to help", "خطوة واحدة تفصلك عن طلبك": "One step away from your order", "اطلبي الآن": "Order now", "اطلبي": "Order",
      "الاسم بالكامل": "Full name", "رقم الهاتف": "Phone number", "العنوان بالتفصيل": "Full address", "المحافظة": "Governorate", "اختاري المحافظة": "Choose a governorate", "الطول (سم)": "Height (cm)", "الوزن (كجم)": "Weight (kg)", "معلومات أخرى": "Additional information", "اختياري": "Optional", "أرسلي الطلب عبر واتساب": "Send order via WhatsApp", "أضيفي للسلة": "Add to cart", "إضافة للسلة": "Add to cart", "تفاصيل المنتج": "Product details", "إغلاق": "Close", "اختياراتك": "Your selections", "سلة التسوق": "Shopping cart", "سلتك لسه فاضية، اختاري القطع اللي عجبتك.": "Your cart is empty. Choose the pieces you like.", "إتمام الطلب عبر واتساب": "Checkout via WhatsApp", "الإجمالي": "Total", "حذف": "Remove", "اللون": "Color", "اللون المختار": "Selected color", "اختاري اللون المناسب": "Choose a color", "لون الصورة": "Image color",
      "إضافة منتج جديد": "Add a new product", "تعديل المنتج": "Edit product", "حفظ المنتج": "Save product", "حفظ التعديلات": "Save changes", "إلغاء": "Cancel", "حذف المنتج": "Delete product", "اسم المنتج": "Product name", "السعر": "Price", "الوصف": "Description", "القسم": "Category", "الصور": "Images", "تسجيل الدخول": "Log in", "تسجيل الخروج": "Log out", "البريد الإلكتروني": "Email", "كلمة المرور": "Password", "تأكيد كلمة المرور": "Confirm password", "تمت إضافة المنتج للسلة": "Product added to cart", "تمت إضافة المنتج للسلة بنجاح": "Product added to cart successfully", "تمت إضافة المنتج للسلة": "Product added to cart"
    },
    fr: {
      "المنتجات": "Produits", "حريمي": "Femme", "رجالي": "Homme", "أطفالي": "Enfants", "ليه إحنا": "Pourquoi nous", "تواصل معنا": "Contact", "اطلب الآن": "Commander", "إدارة المتجر": "Gestion de la boutique", "السلة": "Panier", "اللغة": "Langue", "اختر اللغة": "Choisir la langue",
      "اختاري إطلالتك بطريقتك": "Choisissez votre style", "أناقة": "Élégance", "تشبهك": "À votre image", "تسوقي حسب اختيارك": "Achetez selon vos envies", "قطع": "Articles", "مختارة": "Sélectionnés", "لك": "pour vous", "عرض كل المنتجات": "Voir tous les produits", "الكل": "Tout", "اختاري القسم": "Choisir une catégorie",
      "اختيارك المضمون": "Un choix sûr", "ليه": "Pourquoi", "إحنا؟": "nous ?", "شحن آمن وسريع": "Livraison sûre et rapide", "شحن آمن وسريع لجميع محافظات مصر.": "Livraison sûre et rapide dans tous les gouvernorats d'Égypte.", "خامات مضمونة وعالية الجودة": "Des matières de qualité", "أسعار تناسب الجميع": "Des prix pour tous", "نحن هنا لمساعدتك": "Nous sommes là pour vous aider", "خطوة واحدة تفصلك عن طلبك": "Votre commande à une étape", "اطلبي الآن": "Commander", "اطلبي": "Commander",
      "الاسم بالكامل": "Nom complet", "رقم الهاتف": "Téléphone", "العنوان بالتفصيل": "Adresse complète", "المحافظة": "Gouvernorat", "اختاري المحافظة": "Choisissez un gouvernorat", "الطول (سم)": "Taille (cm)", "الوزن (كجم)": "Poids (kg)", "معلومات أخرى": "Informations complémentaires", "اختياري": "Facultatif", "أرسلي الطلب عبر واتساب": "Envoyer la commande sur WhatsApp", "أضيفي للسلة": "Ajouter au panier", "إضافة للسلة": "Ajouter au panier", "تفاصيل المنتج": "Détails du produit", "إغلاق": "Fermer", "اختياراتك": "Vos choix", "سلة التسوق": "Panier", "سلتك لسه فاضية، اختاري القطع اللي عجبتك.": "Votre panier est vide. Choisissez les articles qui vous plaisent.", "إتمام الطلب عبر واتساب": "Commander sur WhatsApp", "الإجمالي": "Total", "حذف": "Supprimer", "اللون": "Couleur", "اللون المختار": "Couleur choisie", "اختاري اللون المناسب": "Choisissez une couleur", "لون الصورة": "Couleur de l'image",
      "إضافة منتج جديد": "Ajouter un produit", "تعديل المنتج": "Modifier le produit", "حفظ المنتج": "Enregistrer le produit", "حفظ التعديلات": "Enregistrer les modifications", "إلغاء": "Annuler", "حذف المنتج": "Supprimer le produit", "اسم المنتج": "Nom du produit", "السعر": "Prix", "الوصف": "Description", "القسم": "Catégorie", "الصور": "Images", "تسجيل الدخول": "Connexion", "تسجيل الخروج": "Déconnexion", "البريد الإلكتروني": "E-mail", "كلمة المرور": "Mot de passe", "تأكيد كلمة المرور": "Confirmer le mot de passe", "تمت إضافة المنتج للسلة": "Produit ajouté au panier", "تمت إضافة المنتج للسلة بنجاح": "Produit ajouté au panier"
    },
    es: {
      "المنتجات": "Productos", "حريمي": "Mujer", "رجالي": "Hombre", "أطفالي": "Niños", "ليه إحنا": "Por qué nosotros", "تواصل معنا": "Contacto", "اطلب الآن": "Pedir ahora", "إدارة المتجر": "Administrar tienda", "السلة": "Carrito", "اللغة": "Idioma", "اختر اللغة": "Elige el idioma",
      "اختاري إطلالتك بطريقتك": "Elige tu estilo", "أناقة": "Elegancia", "تشبهك": "A tu manera", "تسوقي حسب اختيارك": "Compra a tu manera", "قطع": "Prendas", "مختارة": "Seleccionadas", "لك": "para ti", "عرض كل المنتجات": "Ver todos los productos", "الكل": "Todo", "اختاري القسم": "Elige una categoría",
      "اختيارك المضمون": "Una elección segura", "ليه": "Por qué", "إحنا؟": "nosotros?", "شحن آمن وسريع": "Envío rápido y seguro", "شحن آمن وسريع لجميع محافظات مصر.": "Envío rápido y seguro a todas las provincias de Egipto.", "خامات مضمونة وعالية الجودة": "Materiales de calidad", "أسعار تناسب الجميع": "Precios para todos", "نحن هنا لمساعدتك": "Estamos aquí para ayudarte", "خطوة واحدة تفصلك عن طلبك": "Tu pedido está a un paso", "اطلبي الآن": "Pedir ahora", "اطلبي": "Pedir",
      "الاسم بالكامل": "Nombre completo", "رقم الهاتف": "Teléfono", "العنوان بالتفصيل": "Dirección completa", "المحافظة": "Provincia", "اختاري المحافظة": "Elige una provincia", "الطول (سم)": "Altura (cm)", "الوزن (كجم)": "Peso (kg)", "معلومات أخرى": "Información adicional", "اختياري": "Opcional", "أرسلي الطلب عبر واتساب": "Enviar pedido por WhatsApp", "أضيفي للسلة": "Añadir al carrito", "إضافة للسلة": "Añadir al carrito", "تفاصيل المنتج": "Detalles del producto", "إغلاق": "Cerrar", "اختياراتك": "Tus selecciones", "سلة التسوق": "Carrito", "سلتك لسه فاضية، اختاري القطع اللي عجبتك.": "Tu carrito está vacío. Elige las prendas que te gusten.", "إتمام الطلب عبر واتساب": "Finalizar por WhatsApp", "الإجمالي": "Total", "حذف": "Eliminar", "اللون": "Color", "اللون المختار": "Color elegido", "اختاري اللون المناسب": "Elige un color", "لون الصورة": "Color de la imagen",
      "إضافة منتج جديد": "Añadir producto", "تعديل المنتج": "Editar producto", "حفظ المنتج": "Guardar producto", "حفظ التعديلات": "Guardar cambios", "إلغاء": "Cancelar", "حذف المنتج": "Eliminar producto", "اسم المنتج": "Nombre del producto", "السعر": "Precio", "الوصف": "Descripción", "القسم": "Categoría", "الصور": "Imágenes", "تسجيل الدخول": "Iniciar sesión", "تسجيل الخروج": "Cerrar sesión", "البريد الإلكتروني": "Correo electrónico", "كلمة المرور": "Contraseña", "تأكيد كلمة المرور": "Confirmar contraseña", "تمت إضافة المنتج للسلة": "Producto añadido al carrito", "تمت إضافة المنتج للسلة بنجاح": "Producto añadido al carrito"
    },
    de: {
      "المنتجات": "Produkte", "حريمي": "Damen", "رجالي": "Herren", "أطفالي": "Kinder", "ليه إحنا": "Warum wir", "تواصل معنا": "Kontakt", "اطلب الآن": "Jetzt bestellen", "إدارة المتجر": "Shopverwaltung", "السلة": "Warenkorb", "اللغة": "Sprache", "اختر اللغة": "Sprache auswählen",
      "اختاري إطلالتك بطريقتك": "Finde deinen eigenen Look", "أناقة": "Eleganz", "تشبهك": "Wie du", "تسوقي حسب اختيارك": "Shoppe nach deinem Geschmack", "قطع": "Teile", "مختارة": "Ausgewählt", "لك": "für dich", "عرض كل المنتجات": "Alle Produkte ansehen", "الكل": "Alle", "اختاري القسم": "Kategorie auswählen",
      "اختيارك المضمون": "Eine sichere Wahl", "ليه": "Warum", "إحنا؟": "wir?", "شحن آمن وسريع": "Sicherer und schneller Versand", "شحن آمن وسريع لجميع محافظات مصر.": "Sicherer, schneller Versand in alle Gouvernements Ägyptens.", "خامات مضمونة وعالية الجودة": "Hochwertige Materialien", "أسعار تناسب الجميع": "Preise für alle", "نحن هنا لمساعدتك": "Wir helfen dir gerne", "خطوة واحدة تفصلك عن طلبك": "Nur ein Schritt bis zu deiner Bestellung", "اطلبي الآن": "Jetzt bestellen", "اطلبي": "Bestellen",
      "الاسم بالكامل": "Vollständiger Name", "رقم الهاتف": "Telefonnummer", "العنوان بالتفصيل": "Vollständige Adresse", "المحافظة": "Gouvernement", "اختاري المحافظة": "Gouvernement auswählen", "الطول (سم)": "Größe (cm)", "الوزن (كجم)": "Gewicht (kg)", "معلومات أخرى": "Zusätzliche Informationen", "اختياري": "Optional", "أرسلي الطلب عبر واتساب": "Bestellung per WhatsApp senden", "أضيفي للسلة": "In den Warenkorb", "إضافة للسلة": "In den Warenkorb", "تفاصيل المنتج": "Produktdetails", "إغلاق": "Schließen", "اختياراتك": "Deine Auswahl", "سلة التسوق": "Warenkorb", "سلتك لسه فاضية، اختاري القطع اللي عجبتك.": "Dein Warenkorb ist leer. Wähle deine Lieblingsstücke aus.", "إتمام الطلب عبر واتساب": "Mit WhatsApp bestellen", "الإجمالي": "Gesamt", "حذف": "Entfernen", "اللون": "Farbe", "اللون المختار": "Ausgewählte Farbe", "اختاري اللون المناسب": "Farbe auswählen", "لون الصورة": "Bildfarbe",
      "إضافة منتج جديد": "Neues Produkt hinzufügen", "تعديل المنتج": "Produkt bearbeiten", "حفظ المنتج": "Produkt speichern", "حفظ التعديلات": "Änderungen speichern", "إلغاء": "Abbrechen", "حذف المنتج": "Produkt löschen", "اسم المنتج": "Produktname", "السعر": "Preis", "الوصف": "Beschreibung", "القسم": "Kategorie", "الصور": "Bilder", "تسجيل الدخول": "Anmelden", "تسجيل الخروج": "Abmelden", "البريد الإلكتروني": "E-Mail", "كلمة المرور": "Passwort", "تأكيد كلمة المرور": "Passwort bestätigen", "تمت إضافة المنتج للسلة": "Produkt zum Warenkorb hinzugefügt", "تمت إضافة المنتج للسلة بنجاح": "Produkt zum Warenkorb hinzugefügt"
    },
    ru: {
      "المنتجات": "Товары", "حريمي": "Женское", "رجالي": "Мужское", "أطفالي": "Детское", "ليه إحنا": "Почему мы", "تواصل معنا": "Контакты", "اطلب الآن": "Заказать", "إدارة المتجر": "Управление магазином", "السلة": "Корзина", "اللغة": "Язык", "اختر اللغة": "Выберите язык",
      "اختاري إطلالتك بطريقتك": "Выбери свой образ", "أناقة": "Элегантность", "تشبهك": "В твоём стиле", "تسوقي حسب اختيارك": "Покупай на свой вкус", "قطع": "Вещи", "مختارة": "Подборка", "لك": "для тебя", "عرض كل المنتجات": "Все товары", "الكل": "Все", "اختاري القسم": "Выберите категорию",
      "اختيارك المضمون": "Надёжный выбор", "ليه": "Почему", "إحنا؟": "мы?", "شحن آمن وسريع": "Быстрая и безопасная доставка", "شحن آمن وسريع لجميع محافظات مصر.": "Быстрая и безопасная доставка по всем провинциям Египта.", "خامات مضمونة وعالية الجودة": "Качественные материалы", "أسعار تناسب الجميع": "Доступные цены", "نحن هنا لمساعدتك": "Мы готовы помочь", "خطوة واحدة تفصلك عن طلبك": "До заказа всего один шаг", "اطلبي الآن": "Заказать", "اطلبي": "Заказать",
      "الاسم بالكامل": "Полное имя", "رقم الهاتف": "Номер телефона", "العنوان بالتفصيل": "Полный адрес", "المحافظة": "Провинция", "اختاري المحافظة": "Выберите провинцию", "الطول (سم)": "Рост (см)", "الوزن (كجم)": "Вес (кг)", "معلومات أخرى": "Дополнительная информация", "اختياري": "Необязательно", "أرسلي الطلب عبر واتساب": "Отправить заказ через WhatsApp", "أضيفي للسلة": "В корзину", "إضافة للسلة": "В корзину", "تفاصيل المنتج": "Описание товара", "إغلاق": "Закрыть", "اختياراتك": "Ваш выбор", "سلة التسوق": "Корзина", "سلتك لسه فاضية، اختاري القطع اللي عجبتك.": "Корзина пуста. Выберите понравившиеся вещи.", "إتمام الطلب عبر واتساب": "Оформить через WhatsApp", "الإجمالي": "Итого", "حذف": "Удалить", "اللون": "Цвет", "اللون المختار": "Выбранный цвет", "اختاري اللون المناسب": "Выберите цвет", "لون الصورة": "Цвет изображения",
      "إضافة منتج جديد": "Добавить товар", "تعديل المنتج": "Изменить товар", "حفظ المنتج": "Сохранить товар", "حفظ التعديلات": "Сохранить изменения", "إلغاء": "Отмена", "حذف المنتج": "Удалить товар", "اسم المنتج": "Название товара", "السعر": "Цена", "الوصف": "Описание", "القسم": "Категория", "الصور": "Изображения", "تسجيل الدخول": "Войти", "تسجيل الخروج": "Выйти", "البريد الإلكتروني": "Электронная почта", "كلمة المرور": "Пароль", "تأكيد كلمة المرور": "Подтвердите пароль", "تمت إضافة المنتج للسلة": "Товар добавлен в корзину", "تمت إضافة المنتج للسلة بنجاح": "Товар добавлен в корзину"
    }
  };

  const textSources = new WeakMap();
  const attributeSources = new WeakMap();
  const supported = new Set(["ar", ...Object.keys(translations)]);
  let language = "ar";
  try {
    const stored = localStorage.getItem(LANGUAGE_KEY);
    if (supported.has(stored)) language = stored;
  } catch { /* Storage can be disabled; the page still works in Arabic. */ }

  function translated(source) {
    return language === "ar" ? source : (translations[language]?.[source] || source);
  }

  function updateText(node) {
    if (!textSources.has(node)) textSources.set(node, node.nodeValue);
    const source = textSources.get(node);
    const whitespace = source.match(/^\s*|\s*$/g) || ["", ""];
    const leading = /^\s*/.exec(source)?.[0] || "";
    const trailing = /\s*$/.exec(source)?.[0] || "";
    const core = source.slice(leading.length, source.length - trailing.length || undefined);
    const result = `${leading}${translated(core)}${trailing}`;
    if (node.nodeValue !== result) node.nodeValue = result;
  }

  function updateElement(element) {
    if (element.matches("script, style, noscript, template, #language-select")) return;
    for (const attribute of ["placeholder", "aria-label", "title", "alt"]) {
      if (!element.hasAttribute(attribute)) continue;
      let sources = attributeSources.get(element);
      if (!sources) attributeSources.set(element, sources = new Map());
      if (!sources.has(attribute)) sources.set(attribute, element.getAttribute(attribute));
      const result = translated(sources.get(attribute));
      if (element.getAttribute(attribute) !== result) element.setAttribute(attribute, result);
    }
  }

  function localize(root) {
    if (!root) return;
    if (root.nodeType === Node.TEXT_NODE) {
      updateText(root);
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) return;
    if (root.nodeType === Node.ELEMENT_NODE) updateElement(root);
    root.childNodes.forEach(localize);
  }

  function setLanguage(nextLanguage) {
    language = supported.has(nextLanguage) ? nextLanguage : "ar";
    try { localStorage.setItem(LANGUAGE_KEY, language); } catch { /* The current page still changes language. */ }
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    const picker = document.querySelector("#language-select");
    if (picker) picker.value = language;
    localize(document.body);
  }

  // Register before the legacy enhancement so this canonical-source translator
  // runs first; legacy behavior remains available for strings not in this map.
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === "characterData") updateText(record.target);
      else if (record.type === "attributes") updateElement(record.target);
      else record.addedNodes.forEach(localize);
    }
  });

  document.addEventListener("change", (event) => {
    if (event.target.matches("[data-language-control]")) setLanguage(event.target.value);
  });
  observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["placeholder", "aria-label", "title", "alt"] });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setLanguage(language), { once: true });
  } else {
    setLanguage(language);
  }
})();
