import { useCart } from "../context/CartContext";
import { Link } from "react-router-dom";

export default function Carrinho() {
  const { cart, removeFromCart, clearCart } = useCart();

  const total = cart.reduce((acc, item) => acc + Number(item.preco), 0);

  return (
    <div className="container">
      <h1>Seu Carrinho 🛒</h1>

      {/* Carrinho vazio */}
      {cart.length === 0 && (
        <div style={{ textAlign: "center", marginTop: 40 }}>
          <p style={{ fontSize: "18px" }}>Seu carrinho está vazio.</p>
          <Link to="/">
            <button style={{ marginTop: 20 }}>Voltar à Loja</button>
          </Link>
        </div>
      )}

      {/* Lista de itens */}
      {cart.length > 0 && (
        <>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "20px",
              marginTop: "30px",
            }}
          >
            {cart.map((item) => (
              <div
                key={item.id}
                className="card"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "20px",
                  borderRadius: "12px",
                }}
              >
                <div>
                  <h3 style={{ marginBottom: "5px" }}>{item.nome}</h3>
                  <p style={{ fontWeight: "500" }}>R$ {item.preco}</p>
                </div>

                <button
                  onClick={() => removeFromCart(item.id)}
                  style={{
                    background: "#ff6b8b",
                    borderRadius: "6px",
                    padding: "8px 12px",
                  }}
                >
                  Remover
                </button>
              </div>
            ))}
          </div>

          {/* Total e botões */}
          <div
            className="card"
            style={{
              marginTop: "40px",
              padding: "25px",
              textAlign: "center",
            }}
          >
            <h2>Total da compra</h2>
            <p style={{ fontSize: "22px", fontWeight: "600", marginBottom: "20px" }}>
              R$ {total.toFixed(2)}
            </p>

            <div style={{ display: "flex", justifyContent: "center", gap: "15px" }}>
              <button
                onClick={clearCart}
                style={{
                  background: "#bbb",
                }}
              >
                Esvaziar
              </button>

              <Link to="/checkout">
                <button>Finalizar Compra</button>
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
