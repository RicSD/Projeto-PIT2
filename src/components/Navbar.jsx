import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { useCart } from "../context/CartContext";
import { useEffect, useState } from "react";

export default function Navbar() {
  const navigate = useNavigate();
  const { cart } = useCart();
  const [user, setUser] = useState(null);

  // Detectar usuário logado
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user || null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setUser(session?.user || null);
      }
    );

    return () => listener.subscription.unsubscribe();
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
