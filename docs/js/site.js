(function () {
  "use strict";
  var root = document.documentElement;
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }

  $("theme-btn").addEventListener("click", function () {
    var t = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", t); store("inv-theme", t);
  });

  /* ================= the API, re-created from backend/ ================= */
  var USERS = [ // routes/authRoutes.js
    { email: "admin@example.com", password: "admin123", role: "admin" },
    { email: "user@example.com", password: "user123", role: "user" }
  ];
  function oid() { var h = Math.floor(Date.now() / 1000).toString(16); while (h.length < 24) h += Math.floor(Math.random() * 16).toString(16); return h; }
  var t0 = Date.parse("2025-12-27T10:30:00.000Z");
  function seed() { // the three products test-api.ps1 adds, oldest first
    return [["Laptop", "Electronics", 999.99, 50], ["Wireless Mouse", "Electronics", 29.99, 5], ["Office Chair", "Furniture", 199.99, 0]].map(function (p, i) {
      var at = new Date(t0 + i * 60000).toISOString();
      return { _id: "6941a3f0c2b9e41d7a1c000" + (i + 1), name: p[0], category: p[1], price: p[2], quantity: p[3], createdAt: at, updatedAt: at, __v: 0 };
    });
  }
  var DB;
  try { DB = JSON.parse(store("inv-demo-v1")) || seed(); } catch (e) { DB = seed(); }
  function save() { store("inv-demo-v1", JSON.stringify(DB)); updateIcon(); }

  var STATUS = { 200: "OK", 201: "Created", 400: "Bad Request", 401: "Unauthorized", 403: "Forbidden", 404: "Not Found" };
  function res(status, json) { return { status: status, json: json }; }
  function requireAdmin(h) { // middleware/authMiddleware.js
    var role = h.role;
    if (!role) return res(401, { success: false, message: "Authentication required" });
    if (role !== "admin") return res(403, { success: false, message: "Access denied. Admin privileges required." });
    return null;
  }
  // models/Product.js: trim, required, min 0.01, min 0, integer
  function schemaErrors(doc, onlyQuantity) {
    var errs = [];
    if (!onlyQuantity) {
      if (typeof doc.name === "string") doc.name = doc.name.trim();
      if (typeof doc.category === "string") doc.category = doc.category.trim();
      if (doc.name === "" || doc.name == null) errs.push("name: Product name is required");
      if (doc.category === "" || doc.category == null) errs.push("category: Category is required");
      if (doc.price == null) errs.push("price: Price is required"); else if (doc.price < 0.01) errs.push("price: Price must be greater than 0");
    }
    if (doc.quantity == null) errs.push("quantity: Quantity is required");
    else if (doc.quantity < 0) errs.push("quantity: Quantity cannot be negative");
    else if (!Number.isInteger(doc.quantity)) errs.push("quantity: Quantity must be an integer");
    return errs;
  }
  function validId(id) { return /^[0-9a-fA-F]{24}$/.test(id); }
  function castErr(id) { return 'Cast to ObjectId failed for value "' + id + '" (type string) at path "_id" for model "Product"'; }

  function server(db, method, path, headers, body) {
    var h = {}; Object.keys(headers || {}).forEach(function (k) { h[k.toLowerCase()] = headers[k]; });
    body = body || {};
    var m;
    if (method === "POST" && path === "/api/login") {
      if (!body.email || !body.password) return res(400, { success: false, message: "Email and password are required" });
      var u = USERS.filter(function (x) { return x.email === body.email && x.password === body.password; })[0];
      if (!u) return res(401, { success: false, message: "Invalid email or password" });
      return res(200, { success: true, role: u.role, email: u.email });
    }
    if (method === "GET" && path === "/api/products") {
      var list = db.slice().sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; });
      return res(200, { success: true, count: list.length, data: list });
    }
    if (method === "POST" && path === "/api/product/add") {
      var g = requireAdmin(h); if (g) return g;
      if (!body.name || !body.category || body.price === undefined || body.quantity === undefined) return res(400, { success: false, message: "All fields are required: name, category, price, quantity" });
      if (body.price <= 0) return res(400, { success: false, message: "Price must be greater than 0" });
      if (body.quantity < 0) return res(400, { success: false, message: "Quantity cannot be negative" });
      var doc = { name: body.name, category: body.category, price: body.price, quantity: body.quantity };
      var errs = schemaErrors(doc);
      if (errs.length) return res(400, { success: false, message: "Error adding product", error: "Product validation failed: " + errs.join(", ") });
      var now = new Date().toISOString();
      var p = { _id: oid(), name: doc.name, category: doc.category, price: doc.price, quantity: doc.quantity, createdAt: now, updatedAt: now, __v: 0 };
      db.push(p);
      return res(201, { success: true, message: "Product added successfully", data: p });
    }
    if (method === "PUT" && (m = path.match(/^\/api\/product\/update\/([^/]+)$/))) {
      var g2 = requireAdmin(h); if (g2) return g2;
      if (body.quantity === undefined) return res(400, { success: false, message: "Quantity is required" });
      if (body.quantity < 0) return res(400, { success: false, message: "Quantity cannot be negative" });
      if (!validId(m[1])) return res(400, { success: false, message: "Error updating product", error: castErr(m[1]) });
      var e2 = schemaErrors({ quantity: body.quantity }, true);
      if (e2.length) return res(400, { success: false, message: "Error updating product", error: "Validation failed: " + e2.join(", ") });
      var hit = db.filter(function (x) { return x._id === m[1]; })[0];
      if (!hit) return res(404, { success: false, message: "Product not found" });
      hit.quantity = body.quantity; hit.updatedAt = new Date().toISOString();
      return res(200, { success: true, message: "Product stock updated successfully", data: hit });
    }
    if (method === "DELETE" && (m = path.match(/^\/api\/product\/delete\/([^/]+)$/))) {
      var g3 = requireAdmin(h); if (g3) return g3;
      if (!validId(m[1])) return res(400, { success: false, message: "Error deleting product", error: castErr(m[1]) });
      var i = -1; db.forEach(function (x, k) { if (x._id === m[1]) i = k; });
      if (i < 0) return res(404, { success: false, message: "Product not found" });
      var gone = db.splice(i, 1)[0];
      return res(200, { success: true, message: "Product deleted successfully", data: gone });
    }
    return res(404, { success: false, message: "Not found" });
  }

  /* ---------- the receipt roll ---------- */
  function call(method, path, headers, body) {
    var r = server(DB, method, path, headers, body);
    if (method !== "GET") save();
    printReceipt(method, path, headers, body, r);
    return r;
  }
  function printReceipt(method, path, headers, body, r) {
    var log = $("log"), first = log.querySelector(".empty-log"); if (first) first.remove();
    var good = r.status < 400;
    var hd = headers && Object.keys(headers).length ? Object.keys(headers).map(function (k) { return k + ": " + headers[k]; }).join("\n") : "";
    var shown = r.json;
    if (r.json.data && Array.isArray(r.json.data) && r.json.data.length > 2) shown = { success: r.json.success, count: r.json.count, data: r.json.data.slice(0, 2).concat(["... " + (r.json.data.length - 2) + " more"]) };
    var el = document.createElement("div"); el.className = "receipt";
    el.innerHTML = '<div class="rl"><span class="meth ' + method + '">' + method + '</span><span class="path">' + esc(path) + "</span></div>" +
      (hd ? '<pre><span class="k">' + esc(hd) + "</span></pre>" : "") +
      (method !== "GET" && method !== "DELETE" ? "<pre>" + esc(JSON.stringify(body)) + "</pre>" : "") +
      '<div class="dash"></div><div class="st ' + (good ? "good" : "bad") + '">' + r.status + " " + STATUS[r.status] + "</div>" +
      "<pre>" + esc(JSON.stringify(shown, null, 2)) + "</pre>" +
      '<span class="stamp' + (good ? " good" : "") + '">' + (good ? "DONE" : "REFUSED") + "</span>";
    log.insertBefore(el, log.firstChild);
    while (log.children.length > 30) log.removeChild(log.lastChild);
  }
  $("clear-log").addEventListener("click", function () { $("log").innerHTML = '<p class="empty-log">Requests to localhost:5000 will print here.</p>'; });

  /* ================= the React app, re-created ================= */
  var S = { role: store("userRole") || "", email: store("userEmail") || "", products: [], form: { name: "", category: "", price: "", quantity: "" }, formMsg: null, cardMsg: {}, confirm: null };
  var toastT;
  function toast(t) { var el = $("toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove("on"); }, 1800); }
  function fetchProducts() { var r = call("GET", "/api/products"); if (r.json.success) S.products = r.json.data; }
  function status(q) { return q === 0 ? ["out-of-stock", "out", "Out of Stock"] : q < 10 ? ["low-stock", "low", "Low Stock"] : ["in-stock", "in", "In Stock"]; }

  function render() {
    var app = $("app");
    if (!S.role) {
      app.innerHTML = '<form class="login" id="login-form" novalidate><h3>Inventory System</h3><p>Login to continue</p>' +
        '<div class="field"><label for="lg-email">Email</label><input id="lg-email" type="email" placeholder="Enter your email" autocomplete="off"></div>' +
        '<div class="field"><label for="lg-pass">Password</label><input id="lg-pass" type="password" placeholder="Enter your password" autocomplete="off"></div>' +
        (S.loginErr ? '<div class="msg err">' + esc(S.loginErr) + "</div>" : "") +
        '<button class="btn primary" type="submit" style="width:100%">Login</button>' +
        '<div class="hints"><p><b>Demo credentials</b> from the app\'s login page. Tap one to fill it in.</p><button type="button" data-fill="admin">Admin: admin@example.com / admin123</button><button type="button" data-fill="user">User: user@example.com / user123</button></div></form>';
      return;
    }
    var admin = S.role === "admin", f = S.form;
    var h = '<div class="app-head"><div><h3>Inventory Management System</h3></div><div class="who"><span class="role' + (admin ? "" : " user") + '">' + (admin ? "Admin" : "User") + "</span>" + esc(S.email) + '<button class="btn tiny" id="logout" type="button">Logout</button></div></div>';
    if (admin) {
      h += '<form class="addform" id="add-form" novalidate><h4>Add New Product</h4><div class="addgrid">' +
        '<div class="field"><label for="f-name">Product Name</label><input id="f-name" name="name" placeholder="Enter product name" value="' + esc(f.name) + '"></div>' +
        '<div class="field"><label for="f-cat">Category</label><input id="f-cat" name="category" placeholder="Enter category" value="' + esc(f.category) + '"></div>' +
        '<div class="field"><label for="f-price">Price ($)</label><input id="f-price" name="price" type="number" step="0.01" placeholder="0.00" value="' + esc(f.price) + '"></div>' +
        '<div class="field"><label for="f-qty">Quantity</label><input id="f-qty" name="quantity" type="number" placeholder="0" value="' + esc(f.quantity) + '"></div>' +
        '<button class="btn primary small" type="submit">Add Product</button></div>' +
        (S.formMsg ? '<div class="msg ' + S.formMsg[0] + '">' + esc(S.formMsg[1]) + "</div>" : "") + "</form>";
    }
    if (!S.products.length) h += '<div class="empty-state">No products yet. ' + (admin ? "Add one above." : "An admin has to add some.") + "</div>";
    else h += '<div class="products">' + S.products.map(function (p) {
      var st = status(p.quantity), cm = S.cardMsg[p._id];
      var c = '<article class="pcard ' + st[0] + '" data-id="' + p._id + '"><div class="ph"><h5>' + esc(p.name) + '</h5><span class="badge ' + st[1] + '">' + st[2] + "</span></div>" +
        "<dl><dt>Category</dt><dd>" + esc(p.category) + "</dd><dt>Price</dt><dd>$" + p.price.toFixed(2) + "</dd><dt>Current Stock</dt><dd>" + p.quantity + " units</dd></dl>";
      if (admin) {
        c += '<div class="upd"><label for="q-' + p._id + '">Update Stock:</label><div class="row"><input id="q-' + p._id + '" type="number" min="0" value="' + (cm && cm.q !== undefined ? esc(cm.q) : p.quantity) + '"><button class="btn small" data-act="update" type="button">Update</button><button class="btn small del" data-act="delete" type="button">Delete</button></div>';
        if (S.confirm === p._id) c += '<div class="confirm">Are you sure you want to delete "' + esc(p.name) + '"? This action cannot be undone.<div class="row"><button class="btn small del" data-act="really" type="button">Delete</button><button class="btn small" data-act="cancel" type="button">Cancel</button></div></div>';
        if (cm && cm.err) c += '<div class="msg err">' + esc(cm.err) + "</div>";
        c += "</div>";
      }
      return c + "</article>";
    }).join("") + "</div>";
    $("app").innerHTML = h;
  }

  $("app").addEventListener("click", function (e) {
    var t = e.target;
    if (t.dataset.fill) { var u = USERS[t.dataset.fill === "admin" ? 0 : 1]; $("lg-email").value = u.email; $("lg-pass").value = u.password; return; }
    if (t.id === "logout") { store("userRole", null); store("userEmail", null); S.role = ""; S.email = ""; S.products = []; S.formMsg = null; S.loginErr = ""; render(); return; }
    var act = t.dataset.act; if (!act) return;
    var card = t.closest(".pcard"), id = card.dataset.id, p = S.products.filter(function (x) { return x._id === id; })[0];
    if (act === "update") {
      var raw = $("q-" + id).value;
      S.cardMsg[id] = { q: raw };
      if (raw < 0) { S.cardMsg[id].err = "Quantity cannot be negative"; render(); return; }
      var q = parseInt(raw, 10);
      var r = call("PUT", "/api/product/update/" + id, { role: S.role }, { quantity: isNaN(q) ? null : q });
      if (r.json.success) { delete S.cardMsg[id]; fetchProducts(); toast("Stock updated successfully!"); }
      else S.cardMsg[id].err = r.json.message || "Failed to update stock";
      render();
    } else if (act === "delete") { S.confirm = id; render(); }
    else if (act === "cancel") { S.confirm = null; render(); }
    else if (act === "really") {
      S.confirm = null;
      var r2 = call("DELETE", "/api/product/delete/" + id, { role: S.role });
      if (r2.json.success) { S.products = S.products.filter(function (x) { return x._id !== id; }); toast("Product deleted successfully!"); }
      else S.cardMsg[id] = { err: r2.json.message || "Failed to delete product" };
      render(); setForge();
    }
  });
  $("app").addEventListener("input", function (e) { if (e.target.closest("#add-form") && e.target.name) S.form[e.target.name] = e.target.value; });
  $("app").addEventListener("submit", function (e) {
    e.preventDefault();
    if (e.target.id === "login-form") {
      var r = call("POST", "/api/login", null, { email: $("lg-email").value, password: $("lg-pass").value });
      if (r.json.success) { store("userRole", r.json.role); store("userEmail", r.json.email); S.role = r.json.role; S.email = r.json.email; S.loginErr = ""; fetchProducts(); }
      else S.loginErr = r.json.message || "Login failed. Please try again.";
      render(); return;
    }
    if (e.target.id === "add-form") {
      var err = formCheck(S.form);
      if (err) { S.formMsg = ["err", err]; render(); return; }
      var r3 = call("POST", "/api/product/add", { role: S.role }, formBody(S.form));
      if (r3.json.success) { S.formMsg = ["ok", "Product added successfully!"]; S.form = { name: "", category: "", price: "", quantity: "" }; fetchProducts(); }
      else S.formMsg = ["err", r3.json.message || "Failed to add product"];
      render(); setForge();
    }
  });
  // components/ProductForm.jsx
  function formCheck(f) {
    if (!f.name || !f.category || !f.price || !f.quantity) return "All fields are required";
    if (parseFloat(f.price) <= 0) return "Price must be greater than 0";
    if (parseInt(f.quantity, 10) < 0) return "Quantity cannot be negative";
    return "";
  }
  function formBody(f) { return { name: f.name, category: f.category, price: parseFloat(f.price), quantity: parseInt(f.quantity, 10) }; }

  $("reset-demo").addEventListener("click", function () { DB = seed(); save(); if (S.role) { S.products = server(DB, "GET", "/api/products").json.data; } S.cardMsg = {}; S.confirm = null; render(); setForge(); toast("Shelves restocked"); });

  var toastEl = document.createElement("div"); toastEl.className = "toast"; toastEl.id = "toast"; toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl);
  if (S.role) S.products = server(DB, "GET", "/api/products").json.data;
  render();

  /* ================= API desk ================= */
  var EPS = [
    { m: "POST", p: "/api/login", lock: false, d: "Checks the email and password against the two built-in accounts and returns the role.", b: '{ "email": "admin@example.com", "password": "admin123" }', c: [[200, '{ success, role: "admin", email }'], [400, "Email and password are required"], [401, "Invalid email or password"]] },
    { m: "GET", p: "/api/products", lock: false, d: "Every product, newest first, with a count.", b: "", c: [[200, "{ success, count, data: [ ... ] }"], [500, "Error fetching products"]] },
    { m: "POST", p: "/api/product/add", lock: true, d: "Creates a product. The controller checks the fields, then the schema trims text and enforces the limits.", b: 'role: admin\n{ "name": "Laptop", "category": "Electronics",\n  "price": 999.99, "quantity": 50 }', c: [[201, "Product added successfully"], [400, "All fields are required: name, category, price, quantity"], [400, "Price must be greater than 0 / Quantity cannot be negative"], [401, "Authentication required"], [403, "Access denied. Admin privileges required."]] },
    { m: "PUT", p: "/api/product/update/:id", lock: true, d: "Sets the stock count. Runs the schema validators on the update, so 2.5 is refused.", b: 'role: admin\n{ "quantity": 75 }', c: [[200, "Product stock updated successfully"], [400, "Quantity is required / cannot be negative"], [404, "Product not found"], [401, "Authentication required"], [403, "Access denied. Admin privileges required."]] },
    { m: "DELETE", p: "/api/product/delete/:id", lock: true, d: "Removes the product and sends the deleted document back.", b: "role: admin", c: [[200, "Product deleted successfully"], [404, "Product not found"], [400, "Error deleting product (bad id)"], [401, "Authentication required"], [403, "Access denied. Admin privileges required."]] }
  ];
  $("desk").innerHTML = EPS.map(function (e) {
    return '<article class="ep"><div class="ep-head"><span class="meth ' + e.m + '">' + e.m + "</span><code>" + e.p + '</code><span class="lock' + (e.lock ? "" : " open") + '">' + (e.lock ? "admin" : "open") + "</span></div><p>" + e.d + "</p>" +
      (e.b ? '<pre class="body">' + esc(e.b) + "</pre>" : "") +
      '<ul class="codes">' + e.c.map(function (c) { return "<li><b class=\"c" + String(c[0])[0] + '">' + c[0] + "</b><span>" + esc(c[1]) + "</span></li>"; }).join("") + "</ul></article>";
  }).join("");

  /* ================= where does a bad number stop ================= */
  var STAGES = [["Form", "ProductForm.jsx"], ["Axios", "role header"], ["requireAdmin", "middleware"], ["Controller", "addProduct"], ["Schema", "Product.js"], ["MongoDB", "inventoryDB"]];
  var CASES = [
    { t: "Price 0 in the form", s: 'price: "0"', form: { name: "Pen", category: "Office", price: "0", quantity: "5" }, role: "admin" },
    { t: "Price 0.005 in the form", s: 'price: "0.005"', form: { name: "Pen", category: "Office", price: "0.005", quantity: "5" }, role: "admin" },
    { t: "A name of only spaces", s: 'name: "   "', form: { name: "   ", category: "Office", price: "2.50", quantity: "5" }, role: "admin" },
    { t: "Quantity 2.5 in the form", s: 'quantity: "2.5"', form: { name: "Pen", category: "Office", price: "2.50", quantity: "2.5" }, role: "admin" },
    { t: "Quantity 2.5 sent to the API", s: "curl, quantity: 2.5", api: { name: "Pen", category: "Office", price: 2.5, quantity: 2.5 }, role: "admin" },
    { t: "Signed in as a user", s: "role: user", api: { name: "Pen", category: "Office", price: 2.5, quantity: 5 }, role: "user" },
    { t: "No role header at all", s: "curl, no headers", api: { name: "Pen", category: "Office", price: 2.5, quantity: 5 }, role: "" },
    { t: "role: admin, never logged in", s: "curl -H \"role: admin\"", api: { name: "Pen", category: "Office", price: 2.5, quantity: 5 }, role: "admin", forged: true }
  ];
  function trace(c) {
    // returns [states per stage, verdict]
    var st = ["", "", "", "", "", ""], body, v;
    if (c.form) {
      var err = formCheck(c.form);
      if (err) { st[0] = "stopped"; return [st, { cls: "stop", h: "Stopped in the browser", p: "ProductForm.jsx shows \"" + err + "\" and never calls the API.", pre: "" }]; }
      st[0] = "passed"; body = formBody(c.form);
      st[1] = "passed";
    } else { st[0] = "skipped"; st[1] = "skipped"; body = c.api; }
    var scratch = JSON.parse(JSON.stringify(DB));
    var r = server(scratch, "POST", "/api/product/add", c.role ? { role: c.role } : {}, body);
    var out = r.status + " " + STATUS[r.status] + "\n" + JSON.stringify(r.json, null, 2);
    if (r.status === 401 || r.status === 403) { st[2] = "stopped"; return [st, { cls: "stop", h: "Stopped at requireAdmin", p: r.json.message, pre: out }]; }
    st[2] = "passed";
    if (r.status === 400 && !r.json.error) { st[3] = "stopped"; return [st, { cls: "stop", h: "Stopped by the controller", p: r.json.message, pre: out }]; }
    st[3] = "passed";
    if (r.status === 400) { st[4] = "stopped"; return [st, { cls: "stop", h: "Stopped by the Mongoose schema", p: r.json.error, pre: out }]; }
    st[4] = "passed"; st[5] = "passed";
    if (c.forged) v = { cls: "warn", h: "Saved, with no login at all", p: "The header is the only check. Nobody signed in, and the product was created anyway.", pre: out };
    else if (c.form && body.quantity !== parseFloat(c.form.quantity)) v = { cls: "warn", h: "Saved, but as " + body.quantity, p: "parseInt turned " + c.form.quantity + " into " + body.quantity + " before it left the browser, so the schema never saw a fraction.", pre: out };
    else v = { cls: "", h: "Saved", p: "Every check passed.", pre: out };
    return [st, v];
  }
  var cur = 0;
  function showCase(i) {
    cur = i;
    $("cases").querySelectorAll("button").forEach(function (b, k) { b.setAttribute("aria-selected", String(k === i)); });
    var tr = trace(CASES[i]), st = tr[0], v = tr[1], stopped = false;
    $("stages").innerHTML = STAGES.map(function (s, k) {
      var cls = st[k] || (stopped ? "unreached" : "unreached");
      if (st[k] === "stopped") stopped = true;
      var mark = cls === "passed" ? "✓" : cls === "stopped" ? "✕" : cls === "skipped" ? "–" : String(k + 1);
      return '<li class="' + cls + '"><span class="dot">' + mark + "</span><b>" + s[0] + "</b><small>" + (cls === "skipped" ? "not used" : s[1]) + "</small></li>";
    }).join("");
    $("verdict").className = "verdict " + v.cls;
    $("verdict").innerHTML = "<h4>" + esc(v.h) + "</h4><p>" + esc(v.p) + "</p>" + (v.pre ? "<pre>" + esc(v.pre) + "</pre>" : "");
  }
  $("cases").innerHTML = CASES.map(function (c, i) { return '<button type="button" role="tab" data-i="' + i + '">' + esc(c.t) + "<small>" + esc(c.s) + "</small></button>"; }).join("");
  $("cases").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) showCase(+b.dataset.i); });
  showCase(0);

  /* ================= forge a request ================= */
  function setForge() {
    var list = server(DB, "GET", "/api/products").json.data, id = list.length ? list[0]._id : "6941a3f0c2b9e41d7a1c01f0";
    $("forge-cmd").textContent = "curl -X DELETE http://localhost:5000/api/product/delete/" + id + ' \\\n  -H "role: admin"';
    $("forge").dataset.id = id;
    $("forge").textContent = list.length ? "Send it, not logged in" : "Send it (shelves are empty)";
  }
  $("forge").addEventListener("click", function () {
    var id = this.dataset.id, name = (DB.filter(function (x) { return x._id === id; })[0] || {}).name;
    var r = call("DELETE", "/api/product/delete/" + id, { role: "admin" });
    $("forge-out").hidden = false;
    $("forge-out").textContent = r.status + " " + STATUS[r.status] + "\n" + JSON.stringify(r.json, null, 2) + (r.status === 200 ? '\n\n"' + name + '" is gone from the demo inventory, and nobody logged in.' : "");
    if (S.role) S.products = server(DB, "GET", "/api/products").json.data;
    render(); setForge();
  });
  setForge();

  /* ================= hero shelf: one box selling out ================= */
  (function () {
    var q = 12, box = $("live-box"), qty = $("live-qty"), badge = $("live-badge");
    function paint() {
      var s = status(q); qty.textContent = q; badge.className = "badge " + s[1]; badge.textContent = s[2];
      box.style.height = (q ? 46 + q * 4.2 : 34) + "px";
      box.classList.toggle("low-state", s[1] === "low"); box.classList.toggle("out-state", s[1] === "out");
    }
    paint();
    if (reduced) return;
    var pause = 0;
    setInterval(function () {
      if (document.hidden) return;
      if (pause) { pause--; return; }
      if (q === 0) { q = 12; pause = 1; } else { q--; if (q === 0) pause = 3; }
      paint();
    }, 850);
  })();

  /* ================= copy buttons ================= */
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".copy"); if (!b) return;
    var text = b.parentElement.querySelector("pre").textContent;
    function done() { b.textContent = "Copied"; b.classList.add("done"); setTimeout(function () { b.textContent = "Copy"; b.classList.remove("done"); }, 1400); }
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () {}); else done();
  });

  /* ================= tab icon: a red count of out-of-stock products in the demo ================= */
  function updateIcon() {
    var n = DB.filter(function (p) { return p.quantity === 0; }).length;
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="14" fill="#16181c"/>' +
      '<path d="M12 24L20 14H44L52 24Z" fill="#b98450"/><rect x="12" y="24" width="40" height="28" rx="2" fill="#c99560"/><rect x="28" y="24" width="8" height="10" fill="#e3bb85"/>' +
      '<rect x="17" y="37" width="22" height="11" rx="1.5" fill="#fff"/><path d="M19.5 39v7M21.5 39v7M24 39v7M25.5 39v7M28 39v7M30.5 39v7M32 39v7M34.5 39v7M36.5 39v7" stroke="#16181c" stroke-width="1.1"/>' +
      (n ? '<circle cx="50" cy="14" r="11" fill="#d93a3a" stroke="#16181c" stroke-width="2.5"/><text x="50" y="18.6" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="13" fill="#fff">' + (n > 9 ? "9+" : n) + "</text>" : "") + "</svg>";
    $("favicon").href = "data:image/svg+xml," + encodeURIComponent(svg);
    document.title = n ? "(" + n + " out) Online Inventory" : "Online Inventory";
  }
  updateIcon();
})();
