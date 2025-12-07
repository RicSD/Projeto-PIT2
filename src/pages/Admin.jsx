// src/pages/Admin.jsx
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import "./Admin.css";
import { useNavigate } from "react-router-dom";

const PAGE_SIZE = 8;
const STATUSES = ["Recebido", "Preparando", "Enviado", "Entregue", "Cancelado"];

export default function Admin() {
  const [loading, setLoading] = useState(true);
  const [pedidos, setPedidos] = useState([]);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selected, setSelected] = useState(null); // pedido selecionado (modal)
  const [updating, setUpdating] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, q, statusFilter]);

  async function load() {
    setLoading(true);
    try {
      // Monta filtros
      let query = supabase
        .from("pedidos")
        .select("*, itens_pedido(*), clientes(cpf,endereco,cidade)", { count: "exact" })
        .order("id", { ascending: false })
        .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

      if (q) {
        // pesquisa por id, user_id ou cpf (fuzzy)
        query = query.ilike("id", `%${q}%`);
        // If server doesn't accept ilike on id, fallback below filters after fetch
      }

      // aplica status filter se houver
      if (statusFilter) {
        query = query.eq("status", statusFilter);
      }

      const res = await query;

      // fallback: se PostgREST não aceitar join com clientes (ou erro PGRST200), fazemos fallback manual
      if (res.error && res.error.code === "PGRST200") {
        // buscar pedidos com count
        const countRes = await supabase
          .from("pedidos")
          .select("id", { count: "exact", head: false })
          .eq(statusFilter ? "status" : "status", statusFilter || undefined);

        const { data: pedidosOnly, error: pErr } = await supabase
          .from("pedidos")
          .select("*")
          .order("id", { ascending: false })
          .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

        if (pErr) throw pErr;

        const pedidoIds = (pedidosOnly || []).map(p => p.id);
        let itens = [];
        if (pedidoIds.length > 0) {
          const { data: itensData } = await supabase.from("itens_pedido").select("*").in("pedido_id", pedidoIds);
          itens = itensData || [];
        }

        // agrupar
        const itensPorPedido = {};
        itens.forEach(it => {
          if (!itensPorPedido[it.pedido_id]) itensPorPedido[it.pedido_id] = [];
          itensPorPedido[it.pedido_id].push(it);
        });

        const combined = (pedidosOnly || []).map(p => ({ ...p, itens_pedido: itensPorPedido[p.id] || [] }));
        setPedidos(combined);
        setTotalCount(countRes?.count || 0);
        setLoading(false);
        return;
      }

      if (res.error) throw res.error;

      setPedidos(res.data || []);
      setTotalCount(res.count || 0);
    } catch (err) {
      console.error("Erro ao buscar pedidos:", err);
      setPedidos([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }

  function openDetails(p) {
    setSelected(p);
  }

  function closeDetails() {
    setSelected(null);
  }

  async function changeStatus(pedidoId, novoStatus) {
    setUpdating(true);
    try {
      const { error } = await supabase
        .from("pedidos")
        .update({ status: novoStatus })
        .eq("id", pedidoId);

      if (error) {
        console.error("Erro ao atualizar status:", error);
        alert("Erro ao atualizar status: " + error.message);
      } else {
        // atualizar lista localmente
        setPedidos(prev => prev.map(p => (p.id === pedidoId ? { ...p, status: novoStatus } : p)));
        if (selected && selected.id === pedidoId) {
          setSelected(prev => ({ ...prev, status: novoStatus }));
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdating(false);
    }
  }

  function totalPages() {
    return Math.max(1, Math.ceil((totalCount || pedidos.length) / PAGE_SIZE));
  }

  return (
    <div className="admin-root">
      <div className="admin-header">
        <h1>Painel Admin</h1>
        <div className="admin-actions">
          <input
            placeholder="Pesquisar por ID, user_id ou CPF..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="input"
          />
          <select className="input" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">Todos status</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <button className="btn" onClick={() => { setPage(1); load(); }}>Buscar</button>
        </div>
      </div>

      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Cliente</th>
              <th>Itens</th>
              <th>Total</th>
              <th>Pagamento</th>
              <th>Status</th>
              <th>Data</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr><td colSpan="8">Carregando...</td></tr>
            ) : pedidos.length === 0 ? (
              <tr><td colSpan="8">Nenhum pedido encontrado.</td></tr>
            ) : pedidos.map(p => (
              <tr key={p.id}>
                <td>#{p.id}</td>
                <td>
                  {p.clientes?.cpf || p.user_id}
                  <div className="muted">{p.clientes?.endereco || ""}</div>
                </td>
                <td>
                  {p.itens_pedido?.slice(0,3).map(it => (<div key={it.id}>{it.nome} x{it.quantidade}</div>))}
                  {p.itens_pedido && p.itens_pedido.length > 3 && <div className="muted">+{p.itens_pedido.length - 3} itens</div>}
                </td>
                <td>R$ {Number(p.total || 0).toFixed(2)}</td>
                <td>{p.forma_pagamento || "—"}</td>
                <td>
                  <span className={`badge status-${(p.status || "Recebido").toLowerCase()}`}>{p.status || "Recebido"}</span>
                </td>
                <td>{p.created_at ? new Date(p.created_at).toLocaleString() : ""}</td>
                <td>
                  <button className="btn small" onClick={() => openDetails(p)}>Ver</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <button onClick={() => setPage(1)} disabled={page === 1} className="btn">«</button>
        <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn">‹</button>
        <span>Página {page} / {totalPages()}</span>
        <button onClick={() => setPage(p => Math.min(totalPages(), p + 1))} disabled={page === totalPages()} className="btn">›</button>
        <button onClick={() => setPage(totalPages())} disabled={page === totalPages()} className="btn">»</button>
      </div>

      {/* Modal de detalhes */}
      {selected && (
        <div className="modal-backdrop" onClick={closeDetails}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Pedido #{selected.id}</h3>

            <div className="modal-grid">
              <div>
                <p><strong>Cliente:</strong> {selected.clientes?.cpf || selected.user_id}</p>
                <p><strong>Endereço:</strong> {selected.clientes?.endereco || "—"}</p>
                <p><strong>Pagamento:</strong> {selected.forma_pagamento || "—"}</p>
                <p><strong>Total:</strong> R$ {Number(selected.total || 0).toFixed(2)}</p>
                <p><strong>Status atual:</strong> {selected.status || "Recebido"}</p>

                <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
                  {STATUSES.map(s => (
                    <button key={s} className="btn" disabled={updating || selected.status === s} onClick={() => changeStatus(selected.id, s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4>Itens</h4>
                <div className="items-list">
                  {selected.itens_pedido && selected.itens_pedido.length > 0 ? selected.itens_pedido.map(it => (
                    <div key={it.id} className="item-row">
                      {it.imagem ? <img src={it.imagem} alt={it.nome} /> : <div className="thumb-placeholder" />}
                      <div>
                        <div className="item-title">{it.nome}</div>
                        <div className="muted">R$ {Number(it.preco).toFixed(2)} x {it.quantidade}</div>
                      </div>
                    </div>
                  )) : <div className="muted">Sem itens.</div>}
                </div>
              </div>
            </div>

            <div style={{ marginTop: 12, display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button className="btn" onClick={closeDetails}>Fechar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
