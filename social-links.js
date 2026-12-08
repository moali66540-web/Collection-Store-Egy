(() => {
  "use strict";
  const STORAGE_KEY = "collection-store-links-v1";
  let editingIndex = -1;

  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  function readLinks() {
    try {
      const links = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(links) ? links.filter(link => link && link.label && link.url) : [];
    } catch (error) {
      console.warn("تعذر قراءة روابط المتجر:", error);
      return [];
    }
  }

  function renderPublicLinks() {
    let nav = document.querySelector("#custom-store-links");
    const footer = document.querySelector(".site-footer");
    if (!footer) return;
    if (!nav) {
      nav = document.createElement("nav");
      nav.id = "custom-store-links";
      nav.className = "custom-links";
      nav.setAttribute("aria-label", "روابط صفحات المتجر");
      footer.append(nav);
    }

    const markup = readLinks().map(link =>
      `<a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)}</a>`
    ).join("");
    // Avoid rewriting identical markup: this function also runs from a MutationObserver.
    if (nav.innerHTML !== markup) nav.innerHTML = markup;
    const shouldHide = nav.children.length === 0;
    if (nav.hidden !== shouldHide) nav.hidden = shouldHide;
  }

  function renderAdminLinks() {
    const root = document.querySelector("#admin-content");
    if (!root || root.querySelector("#social-links-manager")) return;

    const manager = document.createElement("section");
    manager.id = "social-links-manager";
    manager.className = "social-links-manager";
    manager.innerHTML = `
      <div class="admin-toolbar"><h3>روابط صفحات المتجر</h3></div>
      <p class="social-links-help">أضف رابط فيسبوك أو إنستجرام أو أي صفحة أخرى، وسيظهر للزوار في أسفل الموقع.</p>
      <form id="social-link-form" class="social-link-form">
        <input type="hidden" name="editIndex" value="">
        <label>اسم الصفحة<input name="label" type="text" placeholder="مثال: فيسبوك" maxlength="40" required></label>
        <label>رابط الصفحة<input name="url" type="url" placeholder="https://..." required></label>
        <button class="button button-dark" type="submit">إضافة الرابط</button>
        <button class="small-button" type="button" data-cancel-link-edit hidden>إلغاء التعديل</button>
      </form>
      <div id="social-links-list" class="social-links-list"></div>`;
    root.append(manager);
    renderAdminList();
  }

  function renderAdminList() {
    const list = document.querySelector("#social-links-list");
    if (!list) return;
    const links = readLinks();
    list.innerHTML = links.length ? links.map((link, index) => `
      <article class="social-link-row">
        <div><strong>${escapeHtml(link.label)}</strong><a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.url)}</a></div>
        <div class="admin-product-actions">
          <button class="small-button" type="button" data-edit-social-link="${index}">تعديل</button>
          <button class="small-button danger" type="button" data-delete-social-link="${index}">حذف</button>
        </div>
      </article>`).join("") : '<p class="social-links-empty">لم تتم إضافة روابط بعد.</p>';
  }

  function resetForm() {
    const form = document.querySelector("#social-link-form");
    if (!form) return;
    form.reset();
    form.elements.editIndex.value = "";
    form.querySelector('[type="submit"]').textContent = "إضافة الرابط";
    form.querySelector("[data-cancel-link-edit]").hidden = true;
    editingIndex = -1;
  }

  function saveLinks(links) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(links));
      renderPublicLinks();
      renderAdminList();
      return true;
    } catch (error) {
      console.error("تعذر حفظ روابط المتجر:", error);
      window.alert("تعذر حفظ الرابط. تحقق من مساحة التخزين وحاول مرة أخرى.");
      return false;
    }
  }

  document.addEventListener("submit", event => {
    if (event.target.id !== "social-link-form") return;
    event.preventDefault();
    const form = event.target;
    const label = form.elements.label.value.trim();
    let url;
    try {
      url = new URL(form.elements.url.value.trim());
      if (!["http:", "https:"].includes(url.protocol)) throw new Error("unsupported protocol");
    } catch {
      window.alert("اكتب رابطًا صحيحًا يبدأ بـ https:// أو http://");
      return;
    }
    if (!label) return;

    const links = readLinks();
    const index = editingIndex;
    const entry = { label, url: url.href };
    if (index >= 0 && index < links.length) links[index] = entry;
    else links.push(entry);
    if (saveLinks(links)) resetForm();
  });

  document.addEventListener("click", event => {
    const edit = event.target.closest("[data-edit-social-link]");
    if (edit) {
      const index = Number(edit.dataset.editSocialLink);
      const link = readLinks()[index];
      const form = document.querySelector("#social-link-form");
      if (!link || !form) return;
      editingIndex = index;
      form.elements.editIndex.value = String(index);
      form.elements.label.value = link.label;
      form.elements.url.value = link.url;
      form.querySelector('[type="submit"]').textContent = "حفظ التعديلات";
      form.querySelector("[data-cancel-link-edit]").hidden = false;
      form.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    if (event.target.closest("[data-cancel-link-edit]")) {
      resetForm();
      return;
    }

    const remove = event.target.closest("[data-delete-social-link]");
    if (remove) {
      const index = Number(remove.dataset.deleteSocialLink);
      if (!window.confirm("هل تريد حذف هذا الرابط؟")) return;
      const links = readLinks();
      links.splice(index, 1);
      if (saveLinks(links)) resetForm();
    }
  });

  document.addEventListener("DOMContentLoaded", () => {
    renderPublicLinks();
    const observer = new MutationObserver(() => {
      renderAdminLinks();
      renderPublicLinks();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    renderAdminLinks();
  });
})();
