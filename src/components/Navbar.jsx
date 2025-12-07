// src/components/Navbar.jsx
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { useCart } from "../context/CartContext";
import { useEffect, useState } from "react";
import { isAdmin } from "../utils/isAdmin";

export default function Navbar() {
  const navigate = useNavigate();
  const { cart } = useCart();
  const [user, setUser] = useState(null);
  const [adminVisible, setAdminVisible] = useState(false);

  // Detectar usuário logado e checar se é admin
  useEffect(() => {
    let mounted = true;

    async function loadSession() {
      const { data } = await supabase.auth.getSession();
      const currentUser = data?.session?.user || null;
      if (!mounted) return;
      setUser(currentUser);

      if (currentUser) {
        try {
          const adm = await isAdmin(currentUser.id);
          if (mounted) setAdminVisible(adm);
        } catch (err) {
          console.error("Erro ao verificar isAdmin:", err);
          if (mounted) setAdminVisible(false);
        }
      } else {
        if (mounted) setAdminVisible(false);
      }
    }

    loadSession();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const sUser = session?.user || null;
      setUser(sUser);

      // re-check admin visibility on auth change
      (async () => {
        if (sUser) {
          const adm = await isAdmin(sUser.id);
          setAdminVisible(adm);
        } else {
          setAdminVisible(false);
        }
      })();
    });

    return () => {
      mounted = false;
      // safe unsubscribe
      try {
        listener?.subscription?.unsubscribe?.();
      } catch (e) {
        // ignore
      }
    };
  }, []);

  async function sair() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  return (
    <nav style={{
      background: "#ff87a0",
      padding: "15px 30px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      color: "white",
      position: "sticky",
      top: 0,
      zIndex: 1000
    }}>
      <Link to="/" style={{ textDecoration: "none", color: "white" }}>
        <h2 style={{ margin: 0 }}>Mr. Cupcakes 🍰</h2>
      </Link>

      <div style={{ display: "flex", gap: "20px", alignItems: "center" }}>
        <Link to="/" style={{ textDecoration: "none", color: "white" }}>
          Home
        </Link>

        <Link to="/carrinho" style={{ textDecoration: "none", color: "white" }}>
          Carrinho 🛒 ({cart.length})
        </Link>

        {user ? (
          <>
            <Link to="/dashboard" style={{ textDecoration: "none", color: "white" }}>
              Dashboard
            </Link>

            {adminVisible && (
              <Link to="/admin" style={{ textDecoration: "none", color: "white", fontWeight: "700" }}>
                Admin
              </Link>
            )}

            <button
              onClick={sair}
              style={{
                background: "white",
                color: "#ff5c84",
                padding: "6px 12px",
                borderRadius: "6px",
                border: "none",
                cursor: "pointer",
                fontWeight: "bold"
              }}>
              Sair
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={{ textDecoration: "none", color: "white" }}>
              Entrar
            </Link>

            <Link to="/cadastro" style={{ textDecoration: "none", color: "white" }}>
              Cadastrar
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
