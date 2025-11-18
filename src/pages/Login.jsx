import { useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mensagem, setMensagem] = useState("");

  const navigate = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: senha,
    });

    if (error) {
      setMensagem("Senha ou e-mail inválidos!");
      return;
    }

    navigate("/dashboard");
  }

  return (
    <div style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      height: "70vh"
    }}>
      <div className="card" style={{ width: "350px" }}>
        <h2 style={{ textAlign: "center" }}>Entrar</h2>

        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Seu e-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Sua senha"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
          />

          <button type="submit" style={{ width: "100%", marginTop: "10px" }}>
            Entrar
          </button>
        </form>

        {mensagem && (
          <p style={{ color: "red", marginTop: "10px", textAlign: "center" }}>
            {mensagem}
          </p>
        )}

        <p style={{ marginTop: "15px", textAlign: "center" }}>
          Não tem conta?  
          <Link to="/cadastro" style={{ color: "#ff6b8b" }}> Cadastre-se</Link>
        </p>
      </div>
    </div>
  );
}
