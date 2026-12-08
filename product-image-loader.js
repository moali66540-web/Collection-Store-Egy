
/* Load the optional product image editor after the core storefront scripts. */
(() => {
  const editor = document.createElement("script");
  editor.src = "product-images.js";
  editor.defer = true;
  document.head.appendChild(editor);
})();
