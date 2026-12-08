(() => {
  "use strict";

  const MAX_IMAGES = 10;
  const MAX_BYTES = 180 * 1024;
  let pendingFiles = [];
  let existingImages = [];

  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  function getForm() {
    return document.querySelector("#admin-product-form");
  }

  function renderPreviews() {
    const form = getForm();
    if (!form) return;

    const previews = form.querySelector("#product-image-previews");
    const count = form.querySelector("#product-image-count");
    if (!previews) return;

    const cards = [];
    existingImages.forEach((src, index) => {
      cards.push(`<div class="product-image-preview"><img src="${escapeHtml(src)}" alt="صورة المنتج ${index + 1}"><button type="button" data-remove-existing="${index}" aria-label="حذف الصورة">×</button></div>`);
    });
    pendingFiles.forEach((file, index) => {
      cards.push(`<div class="product-image-preview"><img src="${URL.createObjectURL(file)}" alt="صورة جديدة ${index + 1}"><button type="button" data-remove-pending="${index}" aria-label="حذف الصورة">×</button></div>`);
    });
    previews.innerHTML = cards.join("");
    if (count) count.textContent = `الصور المختارة: ${existingImages.length + pendingFiles.length} من ${MAX_IMAGES}`;
  }

  function enhanceAdminForm() {
    const form = getForm();
    if (!form || form.dataset.localImagesReady === "true") return;

    const oldImageLabel = form.querySelector('label:has(input[name="image"])');
    if (!oldImageLabel) return;

    form.dataset.localImagesReady = "true";
    oldImageLabel.insertAdjacentHTML("afterend", `
      <div class="product-image-uploader">
        <label for="product-device-images">صور المنتج من الجهاز (حتى ${MAX_IMAGES} صور)</label>
        <input id="product-device-images" name="deviceImages" type="file" accept="image/jpeg,image/png,image/webp" multiple>
        <small>اختر الصور من هاتفك أو جهاز الكمبيوتر. يمكن معاينة وحذف الصور قبل الحفظ.</small>
        <div id="product-image-previews" class="product-image-previews"></div>
        <span id="product-image-count">الصور المختارة: 0 من ${MAX_IMAGES}</span>
      </div>`);

    const picker = form.querySelector("#product-device-images");
    picker.addEventListener("change", () => {
      const available = Math.max(0, MAX_IMAGES - existingImages.length);
      const chosen = Array.from(picker.files || []).filter(file => file.type.startsWith("image/")).slice(0, available);
      pendingFiles = chosen;
      if ((picker.files?.length || 0) > available) alert(`الحد الأقصى ${MAX_IMAGES} صور للمنتج.`);
      renderPreviews();
    });

    form.querySelector("#product-image-previews").addEventListener("click", event => {
      const existingButton = event.target.closest("[data-remove-existing]");
      const pendingButton = event.target.closest("[data-remove-pending]");
      if (existingButton) existingImages.splice(Number(existingButton.dataset.removeExisting), 1);
      if (pendingButton) pendingFiles.splice(Number(pendingButton.dataset.removePending), 1);
      if (existingButton || pendingButton) {
        picker.value = "";
        renderPreviews();
      }
    });

    // This capture listener saves the product itself, including converted device files.
    form.addEventListener("submit", event => {
      event.preventDefault();
      event.stopImmediatePropagation();
      saveProduct(form).catch(error => {
        console.error(error);
        alert(error.message || "تعذر حفظ صور المنتج.");
      });
    }, true);

    renderPreviews();
  }

  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const objectUrl = URL.createObjectURL(file);
      const image = new Image();
      image.onload = () => {
        try {
          const ratio = Math.min(1, 1400 / Math.max(image.naturalWidth, image.naturalHeight));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
          canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
          canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(objectUrl);

          let quality = 0.78;
          const attempt = () => canvas.toBlob(blob => {
            if (!blob) return reject(new Error("تعذر ضغط الصورة."));
            if (blob.size <= MAX_BYTES) {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result);
              reader.onerror = () => reject(new Error("تعذرت قراءة الصورة."));
              reader.readAsDataURL(blob);
            } else if (quality > 0.42) {
              quality -= 0.12;
              attempt();
            } else {
              reject(new Error(`الصورة «${file.name}» كبيرة جدًا بعد الضغط. اختر صورة أصغر.`));
            }
          }, "image/jpeg", quality);
          attempt();
        } catch (error) {
          URL.revokeObjectURL(objectUrl);
          reject(error);
        }
      };
      image.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error(`تعذر فتح الصورة «${file.name}».`));
      };
      image.src = objectUrl;
    });
  }

  async function saveProduct(form) {
    const data = new FormData(form);
    const id = String(data.get("id") || "");
    const legacyUrl = String(data.get("image") || "").trim();

    if (existingImages.length + pendingFiles.length > MAX_IMAGES) {
      throw new Error(`الحد الأقصى ${MAX_IMAGES} صور للمنتج.`);
    }

    const converted = await Promise.all(pendingFiles.map(fileToDataUrl));
    const images = [...existingImages, ...converted].filter(Boolean).slice(0, MAX_IMAGES);

    if (!images.length && legacyUrl) images.push(legacyUrl);

    const item = {
      id: id || `product-${Date.now()}`,
      name: String(data.get("name") || "").trim(),
      price: Number(data.get("price") || 0),
      oldPrice: Number(data.get("oldPrice") || 0) || undefined,
      category: String(data.get("category") || "women"),
      description: String(data.get("description") || "").trim(),
      image: images[0] || "",
      images
    };

    if (!item.name || item.price < 1) {
      form.reportValidity();
      return;
    }

    const catalog = window.products ? window.products() : [];
    const index = catalog.findIndex(entry => entry.id === id);
    if (index >= 0) catalog[index] = item;
    else catalog.push(item);

    if (!window.write || !window.write(window.KEYS?.products || "collection-store-products-v1", catalog)) {
      throw new Error("لم يتم حفظ البيانات. قلل عدد أو حجم الصور وحاول مرة أخرى.");
    }

    form.reset();
    pendingFiles = [];
    existingImages = [];
    if (typeof window.renderAdmin === "function") window.renderAdmin();
    if (typeof window.renderProducts === "function") window.renderProducts();
    if (typeof window.showToast === "function") window.showToast("تم حفظ المنتج وصوره");
  }

  document.addEventListener("DOMContentLoaded", () => {
    const observer = new MutationObserver(() => enhanceAdminForm());
    observer.observe(document.documentElement, { childList: true, subtree: true });
    enhanceAdminForm();
  });

  document.addEventListener("click", event => {
    const edit = event.target.closest("[data-edit]");
    if (!edit) return;
    setTimeout(() => {
      enhanceAdminForm();
      const catalog = window.products ? window.products() : [];
      const item = catalog.find(entry => entry.id === edit.dataset.edit);
      if (!item) return;
      existingImages = (Array.isArray(item.images) && item.images.length
        ? item.images
        : item.image ? [item.image] : []).slice(0, MAX_IMAGES);
      pendingFiles = [];
      renderPreviews();
    }, 0);
  }, true);
})();
