import { useCart } from "../context/CartContext";
import { Link } from "react-router-dom";

export default function Carrinho() {
  const { cart, removeFromCart, clearCart } = useCart();

  const total = cart.reduce((acc, item) => acc + Number(item.preco), 0);

  return (
    <div className="container">
      <h1>Seu Carrinho 🛒</h1>

      {cart.length === 0 && (
        <div style={{ textAlign: "center", marginTop: 40 }}>
          <p style={{ fontSize: "18px" }}>Seu carrinho está vazio.</p>
          <Link to="/">
            <button style={{ marginTop: 20 }}>Voltar à Loja</button>
          </Link>
        </div>
      )}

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
            {cart.map((item, idx) => (
              <div
                key={`${item.id}-${idx}`}
                className="card"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "20px",
                  borderRadius: "12px",
                }}
              >
                <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                  {item.imagem ? (
                    <img
                      src={item.imagem}
                      alt={item.nome}
                      style={{ width: 80, height: 80, objectFit: "cover", borderRadius: 8 }}
                    />
                  ) : (
                    <div
                      style={{
                        width: 80,
                        height: 80,
                        background: "#f0f0f0",
                        borderRadius: 8,
                      }}
                    />
                  )}

                  <div>
                    <h3 style={{ marginBottom: 6 }}>{item.nome}</h3>
                    <p style={{ fontWeight: "500" }}>R$ {Number(item.preco).toFixed(2)}</p>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    style={{ background: "#ff6b8b", padding: "8px 12px", borderRadius: 6 }}
                  >
                    Remover
                  </button>
                </div>
              </div>
            ))}
          </div>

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
