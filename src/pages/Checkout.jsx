import { useCart } from "../context/CartContext";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";

export default function Checkout() {
  const { cart, clearCart } = useCart();
  const navigate = useNavigate();

  const total = cart.reduce((acc, item) => acc + Number(item.preco), 0);

  async function finalizarCompra() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      alert("Você precisa estar logado!");
      navigate("/login");
      return;
    }

    // Criar pedido
    const { data: pedido, error: erroPedido } = await supabase
      .from("pedidos")
      .insert([
        {
          user_id: user.id,
          total: total,
        },
      ])
      .select()
      .single();

    if (erroPedido) {
      console.error(erroPedido);
      alert("Erro ao criar pedido");
      return;
    }

    // Inserir itens
    const itens = cart.map((item) => ({
      pedido_id: pedido.id,
      produto_id: item.id,
      nome: item.nome,
      preco: item.preco,
      quantidade: 1,
    }));

    const { error: erroItens } = await supabase
      .from("itens_pedido")
      .insert(itens);

    if (erroItens) {
      console.error(erroItens);
      alert("Erro ao salvar itens");
      return;
    }

    clearCart();
    alert("Pedido realizado com sucesso!");
    navigate("/dashboard");
  }

  return (
    <div style={{ padding: 40 }}>
      <h1>Finalizar Pedido</h1>

      {cart.length === 0 ? (
        <p>Seu carrinho está vazio.</p>
      ) : (
        <>
          <h2>Itens:</h2>
          <ul>
            {cart.map((item) => (
              <li key={item.id}>
                {item.nome} — R$ {item.preco}
              </li>
            ))}
          </ul>

          <h3>Total: R$ {total.toFixed(2)}</h3>

          <button onClick={finalizarCompra}>Finalizar Compra</button>
        </>
      )}
    </div>
  );
}
