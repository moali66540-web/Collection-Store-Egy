/* Multi-image product editor enhancement (loaded by supabase-integration.js). */
(() => {
  "use strict";

  const MAX_IMAGES = 10;
  const MAX_IMAGE_BYTES = 180 * 1024;
  const formState = new WeakMap();

  const escape = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  const styles = document.createElement("style");
  styles.textContent = `
    .product-image-manager { margin: 4px 0 8px; }
    .product-image-manager > small { display:block; margin:6px 0 10px; color:#788078; font-size:10px; line-height:1.8; }
    .product-image-previews { display:grid; grid-template-columns:repeat(auto-fill,minmax(78px,1fr)); gap:8px; }
    .product-image-preview { position:relative; height:95px; overflow:hidden; background:#ebe9e1; border:1px solid #e7e5df; }
    .product-image-preview img { width:100%; height:100%; object-fit:cover; }
    .product-image-preview button { position:absolute; top:4px; inset-inline-end:4px; width:24px; height:24px; border:0; border-radius:50%; color:#fff; background:#8a3d35; cursor:pointer; }
    .product-image-count { display:block; margin-top:7px; color:#536446; font-size:10px; }
    .admin-form input[type=file] { height:auto; padding:10px; }
  `;
  document.head.append(styles);

  function stateFor(form) {
    let state = formState.get(form);
    if (!state) {
      state = { kept: [], files: [] };
      formState.set(form, state);
    }
    return state;
  }

  function renderPreviews(form) {
    const state = stateFor(form);
    const root = form.querySelector("[data-product-image-previews]");
    const count = form.querySelector("[data-product-image-count]");
    if (!root || !count) return;

    root.innerHTML = [
      ...state.kept.map((src, index) => `
        <div class="product-image-preview">
          <img src="${escape(src)}" alt="صورة المنتج ${index + 1}">
          <button type="button" data-remove-kept="${index}" aria-label="حذف الصورة">×</button>
        </div>`),
      ...state.files.map((file, index) => {
        const url = URL.createObjectURL(file);
        return `<div class="product-image-preview">
          <img src="${url}" alt="الصورة الجديدة ${index + 1}">
          <button type="button" data-remove-file="${index}" aria-label="حذف الصورة">×</button>
        </div>`;
      })
    ].join("");
    count.textContent = `الصور المختارة: ${state.kept.length + state.files.length} من ${MAX_IMAGES}`;
  }

  function enhanceForm() {
    const form = document.querySelector("#admin-product-form");
    if (!form || form.dataset.multiImagesReady) return;
    form.dataset.multiImagesReady = "true";
    const state = stateFor(form);
    const urlInput = form.elements.image;
    const urlLabel = urlInput?.closest("label");
    if (!urlLabel) return;

    urlLabel.insertAdjacentHTML("afterend", `
      <div class="product-image-manager">
        <label>صور المنتج (حتى ${MAX_IMAGES} صور)
          <input name="productImages" type="file" accept="image/jpeg,image/png,image/webp" multiple>
        </label>
        <small>يمكنك اختيار عدة صور مرة واحدة. الصور القديمة تظل محفوظة عند تعديل المنتج إلا إذا حذفتها من المعاينة. يتم تصغير الصور تلقائيًا لتوفير مساحة التخزين.</small>
        <div class="product-image-previews" data-product-image-previews></div>
        <span class="product-image-count" data-product-image-count>الصور المختارة: 0 من ${MAX_IMAGES}</span>
      </div>`);

    const picker = form.elements.productImages;
    picker.addEventListener("change", () => {
      const remaining = Math.max(0, MAX_IMAGES - state.kept.length);
      state.files = Array.from(picker.files || []).slice(0, remaining);
      if ((picker.files?.length || 0) > remaining) {
        window.alert(`الحد الأقصى ${MAX_IMAGES} صور للمنتج.`);
      }
      renderPreviews(form);
    });

    form.querySelector("[data-product-image-previews]").addEventListener("click", event => {
      const removeKept = event.target.closest("[data-remove-kept]");
      const removeFile = event.target.closest("[data-remove-file]");
      if (removeKept) state.kept.splice(Number(removeKept.dataset.removeKept), 1);
      if (removeFile) state.files.splice(Number(removeFile.dataset.removeFile), 1);
      if (removeKept || removeFile) {
        picker.value = "";
        renderPreviews(form);
      }
    });

    form.addEventListener("submit", event => {
      event.preventDefault();
      event.stopImmediatePropagation();
      saveProduct(form).catch(error => {
        console.error("تعذر حفظ صور المنتج:", error);
        window.alert(error.message || "تعذر حفظ المنتج. حاول استخدام صور أصغر.");
      });
    }, true);

    renderPreviews(form);
  }

  function imageToDataUrl(file) {
    if (!file.type.startsWith("image/")) {
      return Promise.reject(new Error("اختر ملفات صور فقط."));
    }
    return new Promise((resolve, reject) => {
      const objectUrl = URL.createObjectURL(file);
      const image = new Image();
      image.onload = async () => {
        try {
          const scale = Math.min(1, 1400 / Math.max(image.naturalWidth, image.naturalHeight));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
          canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
          canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(objectUrl);

          for (const quality of [0.8, 0.68, 0.56, 0.44]) {
            const blob = await new Promise(done => canvas.toBlob(done, "image/jpeg", quality));
            if (!blob) continue;
            if (blob.size <= MAX_IMAGE_BYTES) {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result);
              reader.onerror = () => reject(new Error("تعذرت قراءة الصورة."));
              reader.readAsDataURL(blob);
              return;
            }
          }
          reject(new Error(`الصورة «${file.name}» كبيرة جدًا بعد الضغط. اختر صورة أصغر.`));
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
    const state = stateFor(form);
    const url = String(data.get("image") || "").trim();
    const baseImages = [...state.kept];
    if (url && !baseImages.includes(url)) baseImages.push(url);

    if (baseImages.length + state.files.length > MAX_IMAGES) {
      window.alert(`الحد الأقصى ${MAX_IMAGES} صور للمنتج. احذف بعض الصور أولًا.`);
      return;
    }

    const submit = form.querySelector('[type="submit"]');
    if (submit) submit.disabled = true;
    try {
      const newImages = await Promise.all(state.files.map(imageToDataUrl));
      const images = [...baseImages, ...newImages].slice(0, MAX_IMAGES);
      const name = String(data.get("name") || "").trim();
      const price = Number(data.get("price") || 0);
      if (!name || price < 1) {
        form.reportValidity();
        return;
      }

      const item = {
        id: id || `product-${Date.now()}`,
        name,
        price,
        oldPrice: Number(data.get("oldPrice") || 0) || undefined,
        category: String(data.get("category") || "women"),
        description: String(data.get("description") || "").trim(),
        // Keep local data URLs only once in `images`; cloud sync converts them to hosted URLs.
        image: images[0] && !images[0].startsWith("data:image/") ? images[0] : "",
        images
      };

      const items = products();
      const index = items.findIndex(entry => entry.id === id);
      if (index >= 0) items[index] = item;
      else items.push(item);

      if (!write(KEYS.products, items)) {
        throw new Error("لم تُحفظ البيانات. مساحة المتصفح غير كافية؛ قلل عدد الصور أو حجمها.");
      }

      form.reset();
      renderAdmin();
      renderProducts();
      showToast("تم حفظ المنتج والصور");
    } finally {
      if (submit?.isConnected) submit.disabled = false;
    }
  }

  // Wrap the existing admin renderer so its current controls and behavior remain intact.
  const originalRenderAdmin = window.renderAdmin;
  if (typeof originalRenderAdmin === "function") {
    window.renderAdmin = function(...args) {
      const result = originalRenderAdmin.apply(this, args);
      enhanceForm();
      return result;
    };
  }

  // The existing edit handler runs after this capture listener; populate the gallery
  // from the saved product and clear the legacy single-URL field to avoid duplicates.
  document.addEventListener("click", event => {
    const edit = event.target.closest("[data-edit]");
    if (!edit) return;
    const product = products().find(item => item.id === edit.dataset.edit);
    if (!product) return;
    window.setTimeout(() => {
      const form = document.querySelector("#admin-product-form");
      if (!form) return;
      enhanceForm();
      const state = stateFor(form);
      state.kept = (Array.isArray(product.images) && product.images.length
        ? product.images
        : product.image ? [product.image] : []).slice(0, MAX_IMAGES);
      state.files = [];
      if (form.elements.image) form.elements.image.value = "";
      if (form.elements.productImages) form.elements.productImages.value = "";
      renderPreviews(form);
    }, 0);
  }, true);

  // On the unlikely case the admin UI is already present when this enhancement loads.
  enhanceForm();
})();
