import { useState } from "react";
import { supabase } from "../supabaseClient";
import { Link } from "react-router-dom";

export default function Cadastro() {
  const [cpf, setCpf] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mensagem, setMensagem] = useState("");

  function validarSenha(senha) {
    return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/.test(senha);
  }

  async function cadastrar(e) {
    e.preventDefault();

    if (!validarSenha(senha)) {
      setMensagem(
        "A senha deve ter 8 caracteres, incluindo maiúscula, minúscula e número."
      );
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password: senha,
    });

    if (error) {
      setMensagem(error.message);
      return;
    }

    await supabase.from("clientes").insert([{ cpf, user_id: data.user.id }]);

    setMensagem("Cadastro realizado! Faça login.");
  }

  return (
    <div style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      height: "75vh"
    }}>
      <div className="card" style={{ width: "350px" }}>
        <h2 style={{ textAlign: "center" }}>Criar Conta</h2>

        <form onSubmit={cadastrar}>
          <input
            type="text"
            placeholder="CPF"
            value={cpf}
            onChange={(e) => setCpf(e.target.value)}
            required
          />

          <input
            type="email"
            placeholder="Seu e-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Crie uma senha"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
          />

          <button type="submit" style={{ width: "100%", marginTop: "10px" }}>
            Cadastrar
          </button>
        </form>

        {mensagem && (
          <p style={{ marginTop: "10px", textAlign: "center", color: "green" }}>
            {mensagem}
          </p>
        )}

        <p style={{ marginTop: "15px", textAlign: "center" }}>
          Já tem conta?  
          <Link to="/login" style={{ color: "#ff6b8b" }}> Entre aqui</Link>
        </p>
      </div>
    </div>
  );
}
