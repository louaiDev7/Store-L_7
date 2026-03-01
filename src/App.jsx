import { useState, useEffect, createContext, useContext } from "react";

// ── Context ──────────────────────────────────────────────────────────────────
const CartContext = createContext();
function useCart() { return useContext(CartContext); }

// ── Router (hash-based, no deps) ─────────────────────────────────────────────
function useRoute() {
  const [path, setPath] = useState(window.location.hash || "#/");
  useEffect(() => {
    const handler = () => setPath(window.location.hash || "#/");
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);
  const navigate = (to) => { window.location.hash = to; };
  return { path, navigate };
}

// ── Toast ─────────────────────────────────────────────────────────────────────
function Toast({ toasts }) {
  return (
    <div style={{ position: "fixed", bottom: 28, right: 28, zIndex: 999, display: "flex", flexDirection: "column", gap: 10 }}>
      {toasts.map(t => (
        <div key={t.id} style={{
          background: "#1a1a1a", border: "1px solid #333", color: "#fff",
          padding: "12px 20px", borderRadius: 10, fontSize: 13,
          fontFamily: "'Syne', sans-serif", letterSpacing: "0.02em",
          boxShadow: "0 8px 32px #00000066",
          animation: "slideIn 0.3s cubic-bezier(0.34,1.56,0.64,1)",
        }}>
          {t.msg}
        </div>
      ))}
    </div>
  );
}

// ── Navbar ────────────────────────────────────────────────────────────────────
function Navbar({ navigate, path }) {
  const { cart } = useCart();
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const links = [
    { label: "Shop", hash: "#/" },
    { label: "Cart", hash: "#/cart" },
    { label: "Checkout", hash: "#/checkout" },
  ];
  return (
    <nav style={nav.root}>
      <span style={nav.logo} onClick={() => navigate("#/")}>L_7-store</span>
      <div style={nav.links}>
        {links.map(l => (
          <button key={l.hash} onClick={() => navigate(l.hash)} style={{
            ...nav.link,
            color: path === l.hash ? "#fff" : "#666",
            borderBottom: path === l.hash ? "1px solid #fff" : "1px solid transparent",
          }}>
            {l.label}
            {l.hash === "#/cart" && count > 0 && (
              <span style={nav.badge}>{count}</span>
            )}
          </button>
        ))}
      </div>
    </nav>
  );
}
const nav = {
  root: {
    position: "sticky", top: 0, zIndex: 50,
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "0 48px", height: 64,
    background: "#0a0a0a", borderBottom: "1px solid #1c1c1c",
    backdropFilter: "blur(12px)",
  },
  logo: {
    fontFamily: "'Syne', sans-serif", fontWeight: 800,
    fontSize: 20, letterSpacing: "0.2em", color: "#fff", cursor: "pointer",
  },
  links: { display: "flex", gap: 32 },
  link: {
    background: "none", border: "none", cursor: "pointer",
    fontFamily: "'Syne', sans-serif", fontSize: 12,
    letterSpacing: "0.15em", textTransform: "uppercase",
    padding: "4px 0", transition: "color 0.2s", position: "relative",
  },
  badge: {
    position: "absolute", top: -8, right: -14,
    background: "#E63946", color: "#fff", borderRadius: "50%",
    width: 16, height: 16, fontSize: 9, display: "flex",
    alignItems: "center", justifyContent: "center", fontWeight: 700,
  },
};

// ── ProductCard ───────────────────────────────────────────────────────────────
function ProductCard({ product, navigate }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        background: "#111", border: "1px solid #1e1e1e", borderRadius: 14,
        overflow: "hidden", cursor: "pointer", transition: "transform 0.3s, box-shadow 0.3s",
        transform: hov ? "translateY(-6px)" : "translateY(0)",
        boxShadow: hov ? "0 24px 48px #00000099" : "0 2px 8px #00000033",
      }}
      onClick={() => navigate(`#/product/${product.id}`)}
    >
      <div style={{ background: "#f9f7f4", padding: 24, display: "flex", alignItems: "center", justifyContent: "center", height: 220 }}>
        <img src={product.image} alt={product.title} style={{ maxHeight: 160, maxWidth: "100%", objectFit: "contain", transition: "transform 0.4s", transform: hov ? "scale(1.08)" : "scale(1)" }} />
      </div>
      <div style={{ padding: "18px 20px 20px" }}>
        <p style={{ fontSize: 10, letterSpacing: "0.2em", color: "#555", textTransform: "uppercase", marginBottom: 6, fontFamily: "'Syne', sans-serif" }}>
          {product.category}
        </p>
        <h3 style={{ fontSize: 13, color: "#ddd", fontFamily: "'Playfair Display', serif", fontWeight: 400, lineHeight: 1.4, marginBottom: 12, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {product.title}
        </h3>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, color: "#fff" }}>${product.price}</span>
          <span style={{ fontSize: 10, color: "#444", fontFamily: "'Syne', sans-serif" }}>⭐ {product.rating?.rate}</span>
        </div>
      </div>
    </div>
  );
}

// ── Products Page ─────────────────────────────────────────────────────────────
function Products({ navigate }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetch("https://fakestoreapi.com/products")
      .then(r => r.json())
      .then(d => { setProducts(d); setLoading(false); });
  }, []);

  const categories = ["all", ...new Set(products.map(p => p.category))];
  const filtered = filter === "all" ? products : products.filter(p => p.category === filter);

  return (
    <div style={{ padding: "48px" }}>
      <div style={{ marginBottom: 48 }}>
        <p style={{ fontFamily: "'Syne', sans-serif", fontSize: 10, letterSpacing: "0.4em", color: "#555", textTransform: "uppercase", marginBottom: 10 }}>
          Curated Collection
        </p>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(32px, 4vw, 56px)", color: "#fff", fontWeight: 400, marginBottom: 28 }}>
          All Products
        </h1>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {categories.map(c => (
            <button key={c} onClick={() => setFilter(c)} style={{
              background: filter === c ? "#fff" : "transparent",
              color: filter === c ? "#000" : "#555",
              border: "1px solid", borderColor: filter === c ? "#fff" : "#2a2a2a",
              borderRadius: 100, padding: "6px 16px",
              fontFamily: "'Syne', sans-serif", fontSize: 10,
              letterSpacing: "0.15em", textTransform: "capitalize",
              cursor: "pointer", transition: "all 0.2s",
            }}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 20 }}>
          {Array(8).fill(0).map((_, i) => (
            <div key={i} style={{ background: "#111", borderRadius: 14, height: 340, animation: "pulse 1.5s ease-in-out infinite", animationDelay: `${i * 0.1}s` }} />
          ))}
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 20 }}>
          {filtered.map((p, i) => (
            <div key={p.id} style={{ animation: "fadeUp 0.5s both", animationDelay: `${i * 40}ms` }}>
              <ProductCard product={p} navigate={navigate} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Product Details ───────────────────────────────────────────────────────────
function ProductDetails({ id, navigate }) {
  const [product, setProduct] = useState(null);
  const { addToCart } = useCart();

  useEffect(() => {
    setProduct(null);
    fetch(`https://fakestoreapi.com/products/${id}`)
      .then(r => r.json()).then(setProduct);
  }, [id]);

  if (!product) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}>
      <div style={{ fontFamily: "'Syne', sans-serif", color: "#444", letterSpacing: "0.3em", fontSize: 11 }}>LOADING…</div>
    </div>
  );

  const stars = Math.round(product.rating.rate);

  return (
    <div style={{ padding: "64px 48px", display: "flex", gap: 80, alignItems: "flex-start", flexWrap: "wrap" }}>
      <div style={{ flex: "0 0 360px", background: "#f9f7f4", borderRadius: 20, padding: 48, display: "flex", alignItems: "center", justifyContent: "center", minHeight: 400 }}>
        <img src={product.image} alt={product.title} style={{ maxWidth: "100%", maxHeight: 320, objectFit: "contain" }} />
      </div>
      <div style={{ flex: 1, minWidth: 280 }}>
        <button onClick={() => navigate("#/")} style={{ background: "none", border: "none", color: "#555", fontFamily: "'Syne', sans-serif", fontSize: 11, letterSpacing: "0.2em", cursor: "pointer", marginBottom: 24, padding: 0 }}>
          ← BACK TO SHOP
        </button>
        <p style={{ fontFamily: "'Syne', sans-serif", fontSize: 10, letterSpacing: "0.3em", color: "#555", textTransform: "uppercase", marginBottom: 12 }}>
          {product.category}
        </p>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 30, color: "#fff", fontWeight: 400, lineHeight: 1.3, marginBottom: 20 }}>
          {product.title}
        </h1>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
          <div style={{ color: "#f0c040", fontSize: 14 }}>{Array(stars).fill("★").join("")}{Array(5 - stars).fill("☆").join("")}</div>
          <span style={{ fontFamily: "'Syne', sans-serif", fontSize: 11, color: "#555" }}>
            {product.rating.rate} · {product.rating.count} reviews
          </span>
        </div>
        <p style={{ fontFamily: "'Syne', sans-serif", fontSize: 13, color: "#666", lineHeight: 1.8, marginBottom: 32 }}>
          {product.description}
        </p>
        <div style={{ display: "flex", alignItems: "center", gap: 32, marginBottom: 32 }}>
          <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 36, color: "#fff" }}>${product.price}</span>
        </div>
        <button
          onClick={() => { addToCart(product); }}
          style={{
            background: "#fff", color: "#000", border: "none",
            borderRadius: 10, padding: "16px 40px",
            fontFamily: "'Syne', sans-serif", fontWeight: 700,
            fontSize: 12, letterSpacing: "0.2em", textTransform: "uppercase",
            cursor: "pointer", transition: "all 0.2s",
          }}
          onMouseEnter={e => { e.currentTarget.style.background = "#E63946"; e.currentTarget.style.color = "#fff"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "#fff"; e.currentTarget.style.color = "#000"; }}
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}

// ── Cart Page ─────────────────────────────────────────────────────────────────
function Cart({ navigate }) {
  const { cart, removeFromCart, updateQty } = useCart();
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);

  if (cart.length === 0) return (
    <div style={{ textAlign: "center", padding: "120px 48px" }}>
      <p style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, color: "#444", marginBottom: 24 }}>Your cart is empty.</p>
      <button onClick={() => navigate("#/")} style={{ background: "#fff", color: "#000", border: "none", borderRadius: 8, padding: "12px 28px", fontFamily: "'Syne', sans-serif", fontSize: 11, letterSpacing: "0.2em", cursor: "pointer" }}>
        BROWSE SHOP
      </button>
    </div>
  );

  return (
    <div style={{ padding: "48px", maxWidth: 860, margin: "0 auto" }}>
      <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 40, color: "#fff", fontWeight: 400, marginBottom: 40 }}>Shopping Cart</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 1, marginBottom: 40 }}>
        {cart.map(item => (
          <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 20, padding: "20px 0", borderBottom: "1px solid #1c1c1c" }}>
            <div style={{ width: 72, height: 72, background: "#f9f7f4", borderRadius: 10, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <img src={item.image} alt={item.title} style={{ maxWidth: 56, maxHeight: 56, objectFit: "contain" }} />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontFamily: "'Playfair Display', serif", fontSize: 14, color: "#ddd", marginBottom: 4 }}>{item.title}</p>
              <p style={{ fontFamily: "'Syne', sans-serif", fontSize: 11, color: "#555" }}>${item.price} each</p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <button onClick={() => updateQty(item.id, item.qty - 1)} style={qtyBtn}>−</button>
              <span style={{ fontFamily: "'Syne', sans-serif", color: "#fff", fontSize: 13, minWidth: 20, textAlign: "center" }}>{item.qty}</span>
              <button onClick={() => updateQty(item.id, item.qty + 1)} style={qtyBtn}>+</button>
            </div>
            <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, color: "#fff", fontSize: 14, minWidth: 70, textAlign: "right" }}>
              ${(item.price * item.qty).toFixed(2)}
            </span>
            <button onClick={() => removeFromCart(item.id)} style={{ background: "none", border: "none", color: "#444", cursor: "pointer", fontSize: 16, padding: 4 }}>✕</button>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 32 }}>
        <div style={{ textAlign: "right" }}>
          <p style={{ fontFamily: "'Syne', sans-serif", fontSize: 10, color: "#555", letterSpacing: "0.2em", marginBottom: 4 }}>TOTAL</p>
          <p style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, color: "#fff" }}>${total.toFixed(2)}</p>
        </div>
        <button onClick={() => navigate("#/checkout")} style={{
          background: "#fff", color: "#000", border: "none", borderRadius: 10,
          padding: "14px 32px", fontFamily: "'Syne', sans-serif", fontWeight: 700,
          fontSize: 11, letterSpacing: "0.2em", cursor: "pointer",
        }}>
          CHECKOUT →
        </button>
      </div>
    </div>
  );
}
const qtyBtn = {
  background: "#1a1a1a", border: "1px solid #2a2a2a", color: "#fff",
  width: 28, height: 28, borderRadius: 6, cursor: "pointer",
  fontFamily: "'Syne', sans-serif", fontSize: 14, display: "flex",
  alignItems: "center", justifyContent: "center",
};

// ── Checkout Page ─────────────────────────────────────────────────────────────
function Checkout({ navigate }) {
  const { cart, clearCart } = useCart();
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", card: "" });

  const handleConfirm = () => {
    if (!form.name || !form.email || !form.card) return;
    setDone(true);
    clearCart();
  };

  if (done) return (
    <div style={{ textAlign: "center", padding: "120px 48px" }}>
      <div style={{ fontSize: 56, marginBottom: 24 }}>✓</div>
      <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 36, color: "#fff", fontWeight: 400, marginBottom: 12 }}>Order Confirmed!</h2>
      <p style={{ fontFamily: "'Syne', sans-serif", color: "#555", fontSize: 13, marginBottom: 32 }}>Thank you for your purchase. A confirmation has been sent.</p>
      <button onClick={() => navigate("#/")} style={{ background: "#fff", color: "#000", border: "none", borderRadius: 8, padding: "12px 28px", fontFamily: "'Syne', sans-serif", fontSize: 11, letterSpacing: "0.2em", cursor: "pointer" }}>
        BACK TO SHOP
      </button>
    </div>
  );

  return (
    <div style={{ padding: "48px", maxWidth: 760, margin: "0 auto", display: "flex", gap: 60, flexWrap: "wrap" }}>
      <div style={{ flex: 1, minWidth: 280 }}>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 36, color: "#fff", fontWeight: 400, marginBottom: 32 }}>Checkout</h1>
        {[
          { key: "name", label: "Full Name", placeholder: "Jane Doe", type: "text" },
          { key: "email", label: "Email", placeholder: "jane@example.com", type: "email" },
          { key: "card", label: "Card Number", placeholder: "4242 4242 4242 4242", type: "text" },
        ].map(f => (
          <div key={f.key} style={{ marginBottom: 20 }}>
            <label style={{ fontFamily: "'Syne', sans-serif", fontSize: 10, letterSpacing: "0.25em", color: "#555", display: "block", marginBottom: 8, textTransform: "uppercase" }}>{f.label}</label>
            <input
              type={f.type} placeholder={f.placeholder}
              value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })}
              style={{
                width: "100%", background: "#111", border: "1px solid #2a2a2a",
                borderRadius: 8, padding: "12px 16px", color: "#fff",
                fontFamily: "'Syne', sans-serif", fontSize: 13, outline: "none",
              }}
            />
          </div>
        ))}
        <button onClick={handleConfirm} style={{
          width: "100%", background: "#fff", color: "#000", border: "none",
          borderRadius: 10, padding: "14px", fontFamily: "'Syne', sans-serif",
          fontWeight: 700, fontSize: 12, letterSpacing: "0.2em", cursor: "pointer", marginTop: 8,
        }}>
          CONFIRM PURCHASE
        </button>
      </div>

      <div style={{ flex: "0 0 240px" }}>
        <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 10, letterSpacing: "0.3em", color: "#555", textTransform: "uppercase", marginBottom: 20 }}>Order Summary</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
          {cart.map(i => (
            <div key={i.id} style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontFamily: "'Syne', sans-serif", fontSize: 12, color: "#666", maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {i.title} ×{i.qty}
              </span>
              <span style={{ fontFamily: "'Syne', sans-serif", fontSize: 12, color: "#aaa" }}>${(i.price * i.qty).toFixed(2)}</span>
            </div>
          ))}
        </div>
        <div style={{ borderTop: "1px solid #1c1c1c", paddingTop: 16, display: "flex", justifyContent: "space-between" }}>
          <span style={{ fontFamily: "'Syne', sans-serif", fontSize: 11, color: "#666", letterSpacing: "0.1em" }}>TOTAL</span>
          <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: "#fff" }}>${total.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}

// ── Root App ──────────────────────────────────────────────────────────────────
function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [toasts, setToasts] = useState([]);

  const toast = (msg) => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 2500);
  };

  const addToCart = (product) => {
    setCart(c => {
      const existing = c.find(i => i.id === product.id);
      if (existing) return c.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      return [...c, { ...product, qty: 1 }];
    });
    toast(`Added "${product.title.slice(0, 30)}…" to cart`);
  };

  const removeFromCart = (id) => setCart(c => c.filter(i => i.id !== id));
  const updateQty = (id, qty) => {
    if (qty <= 0) return removeFromCart(id);
    setCart(c => c.map(i => i.id === id ? { ...i, qty } : i));
  };
  const clearCart = () => setCart([]);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQty, clearCart }}>
      {children}
      <Toast toasts={toasts} />
    </CartContext.Provider>
  );
}

export default function App() {
  const { path, navigate } = useRoute();

  const productMatch = path.match(/^#\/product\/(\d+)$/);
  const productId = productMatch ? productMatch[1] : null;

  return (
    <CartProvider>
      <div style={{ minHeight: "100vh", background: "#0a0a0a" }}>
        <Navbar navigate={navigate} path={path} />
        <main>
          {path === "#/" && <Products navigate={navigate} />}
          {productId && <ProductDetails id={productId} navigate={navigate} />}
          {path === "#/cart" && <Cart navigate={navigate} />}
          {path === "#/checkout" && <Checkout navigate={navigate} />}
        </main>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;700;800&family=Playfair+Display:wght@400;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0a0a; }
        input::placeholder { color: #333; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #0a0a0a; }
        ::-webkit-scrollbar-thumb { background: #2a2a2a; border-radius: 4px; }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.6; }
        }
      `}</style>
    </CartProvider>
  );
}