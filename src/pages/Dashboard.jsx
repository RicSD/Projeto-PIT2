import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  // Buscar dados do usuário
  useEffect(() => {
    async function getUser() {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
    }
    getUser();
  }, []);

  async function sair() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  return (
    <div style={{
      display: "flex",
      justifyContent: "center",
      marginTop: "60px"
    }}>
      <div className="card" style={{ width: "400px", textAlign: "center" }}>
        
        <h2>Dashboard</h2>

        {user ? (
          <>
            <p style={{ fontSize: "18px" }}>
              Olá, <strong>{user.email}</strong> 👋
            </p>

            <p style={{ marginTop: "10px", color: "#777" }}>
              Aqui você pode ver seus pedidos e informações da sua conta.
            </p>

            <button 
              onClick={sair}
              style={{ marginTop: "20px", width: "100%" }}
            >
              Sair da Conta
            </button>
          </>
        ) : (
          <p>Carregando informações...</p>
        )}

      </div>
    </div>
  );
}
