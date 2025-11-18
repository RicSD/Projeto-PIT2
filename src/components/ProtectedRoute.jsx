import { supabase } from "../supabaseClient";
import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";

export default function ProtectedRoute({ children }) {
  const [carregando, setCarregando] = useState(true);
  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    async function verificarSessao() {
      const { data } = await supabase.auth.getSession();
      setUsuario(data.session?.user || null);
      setCarregando(false);
    }

    verificarSessao();
  }, []);

  if (carregando) return <p>Carregando...</p>;

  if (!usuario) return <Navigate to="/login" />;

  return children;
}
