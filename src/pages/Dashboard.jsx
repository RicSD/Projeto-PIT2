// src/pages/Dashboard.jsx

import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [cliente, setCliente] = useState(null);
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    async function load() {
      setLoading(true);

      try {
        // 1) Checar usuário logado
        const { data: userData } = await supabase.auth.getUser();
        const currentUser = userData?.user;

        if (!currentUser) {
          navigate("/login");
          return;
        }

        setUser(currentUser);

        // 2) Buscar cliente
        let { data: clienteData, error: clienteErr } = await supabase
          .from("clientes")
          .select("*")
          .eq("user_id", currentUser.id)
          .maybeSingle();

        if (clienteErr) {
          console.error("Erro ao buscar cliente:", clienteErr);
        }

        // 3) Se não existir registro, criar automaticamente
        if (!clienteData) {
          const { data: novoCliente, error: insertErr } = await supabase
            .from("clientes")
            .insert([
              {
                user_id: currentUser.id,
                cpf: null,
                endereco: null,
                cidade: null,
              },
            ])
            .select()
            .maybeSingle();

          if (insertErr) {
            console.error("Erro ao criar cliente default:", insertErr);
          } else {
            clienteData = novoCliente;
          }
        }

        setCliente(clienteData);

        // 4) Buscar pedidos com join (tenta de forma nativa)
        const res = await supabase
          .from("pedidos")
          .select("*, itens_pedido(*)")
          .eq("user_id", currentUser.id)
          .order("id", { ascending: false });

        if (!res.error) {
          setPedidos(res.data || []);
          setLoading(false);
          return;
        }

        // 5) Caso FK não esteja configurada → fallback manual
        if (res.error && res.error.code === "PGRST200") {
          console.warn("Relacionamento não encontrado — usando fallback:", res.error);

          const { data: pedidosOnly, error: pErr } = await supabase
            .from("pedidos")
            .select("*")
            .eq("user_id", currentUser.id)
            .order("id", { ascending: false });

          if (pErr) {
            console.error("Erro ao buscar pedidos no fallback:", pErr);
            setPedidos([]);
            setLoading(false);
            return;
          }

          const pedidoIds = (pedidosOnly || []).map((p) => p.id);

          let itensAll = [];
          if (pedidoIds.length > 0) {
            const { data: itensData, error: itensErr } = await supabase
              .from("itens_pedido")
              .select("*")
              .in("pedido_id", pedidoIds);

            if (!itensErr) itensAll = itensData;
          }

          const itensPorPedido = {};
          itensAll.forEach((it) => {
            if (!itensPorPedido[it.pedido_id]) itensPorPedido[it.pedido_id] = [];
            itensPorPedido[it.pedido_id].push(it);
          });

          const pedidosComItens = (pedidosOnly || []).map((p) => ({
            ...p,
            itens_pedido: itensPorPedido[p.id] || [],
          }));

          setPedidos(pedidosComItens);
          setLoading(false);
          return;
        }

        // 6) Outros erros
        console.error("Erro ao carregar pedidos:", res.error);
        setPedidos([]);
        setLoading(false);
      } catch (err) {
        console.error("Erro inesperado no dashboard:", err);
        setLoading(false);
      }
    }

    load();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- RENDERIZAÇÃO ---
  if (loading) {
    return (
      <div style={{ padding: 40 }}>
        <h2>Carregando seus dados...</h2>
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ padding: 40 }}>
        <h2>Faça login para acessar o Dashboard.</h2>
      </div>
    );
  }

  return (
    <div style={{ padding: 30, maxWidth: 800, margin: "0 auto" }}>
      <h1>Olá, {user.email}</h1>

      <h3>Seus Dados</h3>
      {cliente ? (
        <div style={{ marginBottom: 30 }}>
          <p><strong>CPF:</strong> {cliente.cpf || "Não informado"}</p>
          <p><strong>Endereço:</strong> {cliente.endereco || "Não informado"}</p>
          <p><strong>Cidade:</strong> {cliente.cidade || "Não informado"}</p>
        </div>
      ) : (
        <p>Carregando informações do cliente...</p>
      )}

      <h3>Seus Pedidos</h3>

      {pedidos.length === 0 ? (
        <p>Você ainda não fez nenhum pedido.</p>
      ) : (
        pedidos.map((p) => (
          <div
            key={p.id}
            style={{
              border: "1px solid #ccc",
              borderRadius: 10,
              padding: 20,
              marginBottom: 20,
            }}
          >
            <h4>Pedido #{p.id}</h4>
            <p>
              <strong>Data:</strong>{" "}
              {new Date(p.created_at).toLocaleString()}
            </p>
            <p>
              <strong>Total:</strong> R$ {Number(p.total).toFixed(2)}
            </p>
            <p>
              <strong>Pagamento:</strong> {p.forma_pagamento || "—"}
            </p>

            <h5>Itens:</h5>
            <ul>
              {p.itens_pedido.map((it) => (
                <li key={it.id}>
                  {it.nome} — R$ {it.preco} x {it.quantidade}
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </div>
  );
}
