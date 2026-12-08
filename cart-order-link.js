// تأكيد الأوردر: نقل السلة إلى قسم اطلب الآن وملء خانة اختيار المنتج فقط.
function setupCartOrderLink() {
  const button = document.querySelector("#cart-checkout");
  if (!button) return;

  button.textContent = "تأكيد الأوردر";
  button.setAttribute("type", "button");

  button.addEventListener("click", event => {
    event.preventDefault();
    event.stopImmediatePropagation();

    const items = Array.isArray(window.cart) ? window.cart() : [];
    if (!items.length) {
      if (typeof window.showToast === "function") window.showToast("السلة فارغة");
      return;
    }

    const catalog = typeof window.products === "function" ? window.products() : [];
    const names = items
      .map(item => catalog.find(entry => entry.id === item.id)?.name)
      .filter(Boolean);

    const orderForm = document.querySelector("#order-form");
    if (orderForm) {
      let productField = orderForm.querySelector('input[name="المنتج"]');

      if (!productField) {
        const submit = orderForm.querySelector(".submit-order");
        const container = document.createElement("div");
        container.id = "order-extra-fields";
        container.className = "form-row form-row-small";
        container.innerHTML = `
          <label>الوزن (كجم)<input name="الوزن" type="number" min="1" step="0.1" placeholder="مثال: 65"></label>
          <label>الطول (سم)<input name="الطول" type="number" min="1" step="0.1" placeholder="مثال: 170"></label>
          <label>اختيار المنتج<input name="المنتج" type="search" list="order-product-options" placeholder="ابحثي عن منتج"></label>
          <datalist id="order-product-options"></datalist>`;

        if (submit) orderForm.insertBefore(container, submit);
        else orderForm.appendChild(container);

        productField = orderForm.querySelector('input[name="المنتج"]');

        const datalist = container.querySelector("#order-product-options");
        if (datalist) {
          datalist.innerHTML = catalog.map(item => {
            const name = String(item.name).replace(/[&<>"']/g, ch => ({
              "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
            })[ch]);
            return `<option value="${name}"></option>`;
          }).join("");
        }
      }

      if (productField) productField.value = names.join("، ");
    }

    if (typeof window.openCart === "function") window.openCart(false);
    const orderSection = document.querySelector("#order");
    if (orderSection) orderSection.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setupCartOrderLink, { once: true });
} else {
  setupCartOrderLink();
}
