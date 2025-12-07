// src/pages/Home.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { useCart } from "../context/CartContext";
import { isAdmin } from "../utils/isAdmin";
import "./Home.css";

export default function Home() {
  const [produtos, setProdutos] = useState([]);
  const { addToCart } = useCart();
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(true);

  // sessão + checar admin
  useEffect(() => {
    let mounted = true;

    async function loadUser() {
      const { data } = await supabase.auth.getSession();
      const currentUser = data?.session?.user || null;
      if (!mounted) return;
      setUser(currentUser);

      if (currentUser) {
        try {
          const adm = await isAdmin(currentUser.id);
          if (mounted) setAdmin(adm);
        } catch (err) {
          console.error("Erro ao verificar isAdmin:", err);
          if (mounted) setAdmin(false);
        }
      } else {
        if (mounted) setAdmin(false);
      }
    }

    loadUser();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user || null;
      setUser(u);

      (async () => {
        if (u) {
          const adm = await isAdmin(u.id);
          setAdmin(adm);
        } else {
          setAdmin(false);
        }
      })();
    });

    return () => {
      mounted = false;
      try { listener.subscription.unsubscribe(); } catch (e) {}
    };
  }, []);

  // produtos
  useEffect(() => {
    async function carregarProdutos() {
      setLoadingProducts(true);
      const { data, error } = await supabase
        .from("produtos")
        .select("*")
        .order("id", { ascending: true });

      if (error) {
        console.error("Erro ao carregar produtos:", error);
        setProdutos([]);
      } else {
        setProdutos(data || []);
      }
      setLoadingProducts(false);
    }

    carregarProdutos();
  }, []);

  return (
    <div className="home-root">
      <header className="hero">
        <div className="hero-inner">
          <h1 className="hero-title">Bem-vindo à <span>Mr. Cupcakes</span> 🍰</h1>
          <p className="hero-sub">Cupcakes deliciosos feitos com carinho todos os dias.</p>

          {/* CTAs: escondem se o usuário já estiver logado (Navbar já tem ações) */}
          {!user && (
            <div className="hero-ctas">
              <Link to="/login" className="btn btn-primary">Entrar</Link>
              <Link to="/cadastro" className="btn btn-ghost">Cadastrar</Link>
              <Link to="/carrinho" className="btn btn-outline">🛒 Ver Carrinho</Link>
            </div>
          )}

          {/* Usuário logado — mostrar Minha Conta / Admin */}
          {user && (
            <div className="hero-ctas">
              <Link to="/dashboard" className="btn btn-primary">Minha Conta</Link>
              <Link to="/carrinho" className="btn btn-outline">🛒 Ver Carrinho</Link>
              {admin && (
                <Link to="/admin" className="btn btn-admin">Painel Admin ⚙️</Link>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="container">
        <h2 className="section-title">Nossos Cupcakes</h2>

        {loadingProducts ? (
          <p className="center">Carregando produtos...</p>
        ) : produtos.length === 0 ? (
          <p className="center">Ainda não há produtos cadastrados.</p>
        ) : (
          <section className="grid">
            {produtos.map((item) => (
              <article key={item.id} className="card">
                <div className="card-media">
                  {item.imagem ? (
                    <img src={item.imagem} alt={item.nome} className="card-img" />
                  ) : (
                    <div className="card-placeholder">Sem imagem</div>
                  )}
                </div>

                <div className="card-body">
                  <h3 className="card-title">{item.nome}</h3>
                  <p className="card-price">R$ {Number(item.preco).toFixed(2)}</p>

                  <div className="card-actions">
                    <button
                      onClick={() => {
                        addToCart(item);
                        // subtile feedback customizado
                        const previous = document.querySelector(".toast-temp");
                        if (previous) previous.remove();
                        const toast = document.createElement("div");
                        toast.className = "toast-temp";
                        toast.textContent = `${item.nome} adicionado ao carrinho`;
                        document.body.appendChild(toast);
                        setTimeout(() => toast.remove(), 1500);
                      }}
                      className="btn btn-buy"
                    >
                      Comprar
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
