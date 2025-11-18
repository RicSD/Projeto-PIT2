import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { useCart } from "../context/CartContext";

export default function Home() {
  const [produtos, setProdutos] = useState([]);
  const { addToCart } = useCart();

  useEffect(() => {
    async function carregarProdutos() {
      const { data } = await supabase.from("produtos").select("*");
      setProdutos(data || []);
    }
    carregarProdutos();
  }, []);

  return (
    <div className="container" style={{ textAlign: "center" }}>
      <h1>Bem-vindo à Mr. Cupcakes 🍰</h1>
      <p style={{ fontSize: "18px", marginBottom: "30px" }}>
        Cupcakes deliciosos feitos com carinho todos os dias.
      </p>

      {/* Botões de acesso rápido */}
      <div style={{ marginBottom: "30px" }}>
        <Link to="/login">
          <button style={{ marginRight: 10 }}>Entrar</button>
        </Link>

        <Link to="/cadastro">
          <button style={{ marginRight: 10 }}>Cadastrar</button>
        </Link>

        <Link to="/carrinho">
          <button>🛒 Ver Carrinho</button>
        </Link>
      </div>

      <h2>Nossos Cupcakes</h2>

      {/* GRID DE PRODUTOS */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
          gap: "30px",
          marginTop: "30px",
        }}
      >
        {produtos.map((item) => (
          <div key={item.id} className="card" style={{ margin: "auto" }}>
            
            {/* Se tiver imagem */}
            {item.imagem && (
              <img
                src={item.imagem}
                alt={item.nome}
                className="card-img"
              />
            )}

            <h3>{item.nome}</h3>

            <p style={{ fontWeight: "bold", fontSize: "18px" }}>
              R$ {item.preco}
            </p>

            <button onClick={() => addToCart(item)} style={{ marginTop: "10px" }}>
              Comprar
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
