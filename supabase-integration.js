/* Collection Store — safe Supabase sync for the static storefront.
 * Load this file AFTER app.js. The publishable key is intended for browser use;
 * all write access is enforced by Supabase Auth + the SQL policies in supabase-setup.sql.
 */
(() => {
  const SUPABASE_URL = "https://ruarmdxovzcskjzljdge.supabase.co";
  const SUPABASE_KEY = "sb_publishable_xtIKDGerP0cf_JlpWAbG9Q_DgRBY4Qy";
  const TABLE = "storefront_data";
  const BUCKET = "product-images";
  const DATA_KEYS = new Set(["collection-store-products-v1", "collection-store-links-v1"]);
  const SESSION_KEY = "collection-store-supabase-session-v1";
  const PRODUCTS_KEY = "collection-store-products-v1";
  const LINKS_KEY = "collection-store-links-v1";
  const nativeSetItem = Storage.prototype.setItem;
  let bootstrapping = true;
  let lastCloudVersion = "";
  let pushTimer;
  let toastTimer;
  let pollInFlight = false;

  const getSession = () => {
    try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null"); }
    catch { return null; }
  };
  const headers = (token, extra = {}) => ({
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${token || SUPABASE_KEY}`,
    ...extra
  });
  
async function rest(path, options = {}, token = null) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: headers(token, options.headers || {})
  });

  const body = await response.text();

  if (!response.ok) {
    throw new Error(body || `Supabase error ${response.status}`);
  }

  if (!body) return null;

  try {
    return JSON.parse(body);
  } catch {
    return body;
  }
}

    const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      ...options,
      headers: headers(token, options.headers || {})
    });
    if (!response.ok) throw new Error((await response.text()) || `Supabase error ${response.status}`);
    return response.status === 204 ? null : response.json();
  }
  function toast(message) {
    const el = document.querySelector("#toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3500);
  }
  function cloudFingerprint(row) {
    return row ? JSON.stringify([row.products, row.links, row.updated_at]) : "empty";
  }
  async function fetchCloud() {
    const rows = await rest(`${TABLE}?id=eq.1&select=id,products,links,updated_at`, { cache: "no-store" });
    return rows[0] || null;
  }
  function applyCloud(row) {
    if (!row) return;
    bootstrapping = true;
    try {
      nativeSetItem.call(localStorage, PRODUCTS_KEY, JSON.stringify(row.products || []));
      nativeSetItem.call(localStorage, LINKS_KEY, JSON.stringify(row.links || []));
    } finally {
      bootstrapping = false;
    }
    // app.js keeps these values in memory, so reload to render the shared state.
    location.reload();
  }
  async function signIn() {
    const email = prompt("اكتب بريد مشرف Supabase المعتمد:");
    if (!email) return null;
    const password = prompt("كلمة مرور حساب Supabase:");
    if (!password) return null;
    const response = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim(), password })
    });
    const result = await response.json();
    if (!response.ok || !result.access_token) throw new Error(result.msg || result.message || "تعذر تسجيل الدخول إلى Supabase.");
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ access_token: result.access_token, refresh_token: result.refresh_token, expires_at: Date.now() + (result.expires_in || 3600) * 1000 }));
    toast("تم تفعيل مزامنة Supabase لهذا المتصفح.");
    return result.access_token;
  }
  async function accessToken() {
    let session = getSession();
    if (session?.access_token && session.expires_at > Date.now() + 60000) return session.access_token;
    if (session?.refresh_token) {
      const response = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
        method: "POST",
        headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: session.refresh_token })
      });
      const result = await response.json();
      if (response.ok && result.access_token) {
        session = { access_token: result.access_token, refresh_token: result.refresh_token, expires_at: Date.now() + (result.expires_in || 3600) * 1000 };
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
        return session.access_token;
      }
    }
    return signIn();
  }
  async function storeDataUri(dataUri, token, index) {
    if (!dataUri.startsWith("data:image/")) return dataUri;
    const match = dataUri.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!match) throw new Error("تعذر قراءة إحدى صور المنتج.");
    const mime = match[1];
    const extension = mime.split("/")[1].replace("jpeg", "jpg").replace(/[^a-z0-9]/gi, "");
    const bytes = Uint8Array.from(atob(match[2]), char => char.charCodeAt(0));
    const path = `${Date.now()}-${index}-${crypto.randomUUID()}.${extension || "jpg"}`;
    const response = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}/${path}`, {
      method: "POST",
      headers: headers(token, { "Content-Type": mime, "x-upsert": "false" }),
      body: bytes
    });
    if (!response.ok) throw new Error((await response.text()) || "تعذر رفع صورة المنتج إلى التخزين.");
    return `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path}`;
  }
  async function cloudPayload(token) {
    const products = JSON.parse(localStorage.getItem(PRODUCTS_KEY) || "[]");
    const links = JSON.parse(localStorage.getItem(LINKS_KEY) || "[]");
    let imageIndex = 0;
    const uploadedProducts = await Promise.all(products.map(async product => {
      const images = Array.isArray(product.images) ? product.images : (product.image ? [product.image] : []);
      return { ...product, images: await Promise.all(images.map(image => storeDataUri(image, token, imageIndex++))) };
    }));
    return { id: 1, products: uploadedProducts, links, updated_at: new Date().toISOString() };
  }
  async function pushCloud() {
    if (bootstrapping) return;
    const token = await accessToken();
    if (!token) return;
    const row = await cloudPayload(token);
    await rest(`${TABLE}?on_conflict=id`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify(row)
    }, token);
    lastCloudVersion = cloudFingerprint(row);
    toast("تم حفظ التعديلات ومزامنتها مع المتجر.");
  }
  function schedulePush() {
    if (bootstrapping) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => pushCloud().catch(error => {
      console.error("Supabase sync failed:", error);
      toast(getSession() ? "تعذرت المزامنة. راجع إعداد Supabase أو أعد تسجيل الدخول." : "حُفظ التعديل على هذا الجهاز. فعّل مزامنة Supabase من لوحة الإدارة.");
    }), 500);
  }
  Storage.prototype.setItem = function(key, value) {
    const result = nativeSetItem.call(this, key, value);
    if (this === localStorage && DATA_KEYS.has(String(key))) schedulePush();
    return result;
  };
  function addSyncControl() {
    const root = document.querySelector("#admin-content");
    if (!root || root.querySelector("#supabase-sync-control")) return;
    const button = document.createElement("button");
    button.id = "supabase-sync-control";
    button.className = "small-button";
    button.type = "button";
    button.textContent = getSession() ? "تسجيل الخروج من مزامنة Supabase" : "تفعيل مزامنة Supabase";
    button.addEventListener("click", async () => {
      if (getSession()) {
        sessionStorage.removeItem(SESSION_KEY);
        button.textContent = "تفعيل مزامنة Supabase";
        toast("تم تسجيل الخروج من مزامنة Supabase.");
        return;
      }
      try {
        if (await signIn()) {
          button.textContent = "تسجيل الخروج من مزامنة Supabase";
          await pushCloud();
        }
      } catch (error) {
        console.error(error);
        toast("فشل تسجيل الدخول. تأكد أن حساب المشرف موجود ومصرح به في Supabase.");
      }
    });
    const notice = root.querySelector(".admin-notice");
    (notice || root).append(button);
  }
  async function pollCloud() {
    if (pollInFlight || document.visibilityState === "hidden") return;
    pollInFlight = true;
    try {
      const row = await fetchCloud();
      const fingerprint = cloudFingerprint(row);
      if (!row) return;
      if (!lastCloudVersion) {
        lastCloudVersion = fingerprint;
        // An existing cloud row is authoritative, even when its product list is empty.
        const localProducts = JSON.parse(localStorage.getItem(PRODUCTS_KEY) || "[]");
        const localLinks = JSON.parse(localStorage.getItem(LINKS_KEY) || "[]");
        if (JSON.stringify(localProducts) !== JSON.stringify(row.products || []) || JSON.stringify(localLinks) !== JSON.stringify(row.links || [])) applyCloud(row);
        return;
      }
      if (fingerprint !== lastCloudVersion) {
        lastCloudVersion = fingerprint;
        applyCloud(row);
      }
    } catch (error) {
      console.warn("Supabase read unavailable; local storefront remains available.", error);
    } finally {
      pollInFlight = false;
    }
  }
  document.addEventListener("DOMContentLoaded", () => {
    // app.js has finished loading its local state; allow subsequent edits to sync.
    // Without this, bootstrapping stayed true for the lifetime of the page and every write was skipped.
    bootstrapping = false;
    const root = document.querySelector("#admin-content");
    if (root) new MutationObserver(addSyncControl).observe(root, { childList: true, subtree: true });
    addSyncControl();
    pollCloud();
    setInterval(pollCloud, 3000);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") pollCloud();
    });
  });
})();
