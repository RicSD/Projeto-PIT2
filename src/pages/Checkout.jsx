import { useState } from "react";
import { useCart } from "../context/CartContext";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";

export default function Checkout() {
  const { cart, clearCart } = useCart();
  const navigate = useNavigate();

  const [formaPagamento, setFormaPagamento] = useState("");

  const total = cart.reduce((acc, item) => acc + Number(item.preco), 0);

  async function finalizarCompra() {
    if (!formaPagamento) {
      alert("Selecione uma forma de pagamento!");
      return;
    }

    const { data } = await supabase.auth.getUser();
    const user = data?.user;

    if (!user) {
      alert("Faça login para continuar.");
      return navigate("/login");
    }

    const { data: pedido, error: pedidoErr } = await supabase
      .from("pedidos")
      .insert([
        {
          user_id: user.id,
          total,
          forma_pagamento: formaPagamento,
        },
      ])
      .select()
      .single();

    if (pedidoErr) {
      console.error(pedidoErr);
      return;
    }

    const itens = cart.map((item) => ({
      pedido_id: pedido.id,
      produto_id: item.id,
      nome: item.nome,
      preco: item.preco,
      quantidade: 1,
      imagem: item.imagem || null,
    }));

    await supabase.from("itens_pedido").insert(itens);

    clearCart();
    alert("Pedido concluído com sucesso!");
    navigate("/dashboard");
  }

  return (
    <div className="container">
      <h1>Finalizar Pedido</h1>

      <h2>Itens:</h2>
      {cart.map((item, idx) => (
        <p key={idx}>
          {item.nome} — R$ {item.preco}
        </p>
      ))}

      <h2 style={{ marginTop: 20 }}>Total: R$ {total.toFixed(2)}</h2>

      <h2>Forma de Pagamento</h2>

      <select
        value={formaPagamento}
        onChange={(e) => setFormaPagamento(e.target.value)}
        style={{ padding: 10, borderRadius: 6, marginBottom: 20 }}
      >
        <option value="">Selecione…</option>
        <option value="pix">Pix</option>
        <option value="boleto">Boleto</option>
        <option value="cartao">Cartão de Crédito</option>
      </select>

      <button onClick={finalizarCompra}>Concluir Pedido</button>
    </div>
  );
}
