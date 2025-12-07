import { useState } from "react";
import { supabase } from "../supabaseClient";

export default function Cadastro() {
  const [cpf, setCpf] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [endereco, setEndereco] = useState("");
  const [cidade, setCidade] = useState("");
  const [mensagem, setMensagem] = useState("");

  const validarSenha = (senha) =>
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/.test(senha);

  const cadastrar = async (e) => {
    e.preventDefault();

    if (!validarSenha(senha)) {
      setMensagem("A senha deve ter ao menos 8 caracteres, letras maiúsculas, minúsculas e números.");
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password: senha,
    });

    if (error) {
      setMensagem("Erro: " + error.message);
      return;
    }

    const user = data.user;

    await supabase.from("clientes").insert([
      {
        cpf,
        user_id: user.id,
        endereco,
        cidade,
      },
    ]);

    setMensagem("Cadastro realizado!");
  };

  return (
    <div className="container">
      <h2>Criar Conta</h2>

      <form onSubmit={cadastrar} className="card">
        <input type="text" placeholder="CPF" value={cpf} onChange={(e) => setCpf(e.target.value)} required />

        <input type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required />

        <input type="password" placeholder="Senha" value={senha} onChange={(e) => setSenha(e.target.value)} required />

        <input type="text" placeholder="Endereço" value={endereco} onChange={(e) => setEndereco(e.target.value)} required />

        <input type="text" placeholder="Cidade" value={cidade} onChange={(e) => setCidade(e.target.value)} required />

        <button type="submit">Cadastrar</button>
      </form>

      {mensagem && <p>{mensagem}</p>}
    </div>
  );
}
