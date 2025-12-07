# 🎂 Mr. Cupcakes — Sistema de Pedidos com Autenticação e Dashboard Administrativo

O **Mr. Cupcakes** é uma aplicação web desenvolvida como projeto acadêmico, simulando uma loja virtual de cupcakes com carrinho de compras, autenticação de usuários, sistema de pedidos e um painel administrativo para gerenciamento.

A plataforma permite que usuários realizem cadastro, login, adicionem cupcakes ao carrinho, façam pedidos e acompanhem sua compra.  
Administradores possuem acesso a um dashboard especial para visualizar e atualizar o status dos pedidos.

---

## 🚀 **Tecnologias Utilizadas**

### **Frontend**
- React.js (Vite)
- React Router DOM
- Context API (gerenciamento do carrinho)
- CSS puro (customizado)

### **Backend como serviço**
- Supabase  
  - Autenticação  
  - Banco de Dados  
  - Policies (RLS)  
  - Storage (imagens dos cupcakes)

### **Outras libs**
- @supabase/supabase-js

---

## 🎯 **Principais Funcionalidades**

### 🛍️ **Cliente**
- Cadastro e login de usuários
- Cadastro inclui **endereço**
- Listagem de cupcakes com imagens
- Adicionar produtos ao carrinho
- Escolha de forma de pagamento:
  - PIX
  - Boleto
  - Cartão de crédito (simulação)
- Checkout simulando compra
- Acompanhamento dos seus pedidos no **Dashboard do Cliente**
- Logout

---

### 🛠️ **Administração**
- Login como admin
- Dashboard exclusivo com:
  - Listagem de todos os pedidos
  - Nome do cliente, itens, valor total, método de pagamento, status
  - Botão para atualizar o status:
    - "Pendente"
    - "Preparando"
    - "Enviado"
    - "Concluído"

---

## 🗂️ **Modelagem do Banco — Supabase**

### **Tabela: produtos**
| Campo     | Tipo     |
|-----------|----------|
| id        | integer (PK) |
| nome      | text |
| preco     | numeric |
| imagem    | text ([URL Supabase Storage](https://supabase.com/dashboard/project/nuuuibrssufskdibozky/storage/files)) |

---

### **Tabela: clientes**
| Campo     | Tipo |
|-----------|------|
| id        | uuid (PK) |
| user_id   | uuid (FK → auth.users.id) |
| cpf       | text |
| endereco  | text |
| cidade    | text |

RLS ativa — somente o próprio usuário e admins podem ver.

---

### **Tabela: pedidos**
| Campo          | Tipo |
|----------------|------|
| id             | integer (PK) |
| cliente_id     | uuid (FK clientes.id) |
| total          | numeric |
| pagamento      | text |
| status         | text |
| criado_em      | timestamp |

---

### **Tabela: itens_pedido**
| Campo         | Tipo |
|---------------|------|
| id            | integer (PK) |
| pedido_id     | integer (FK pedidos.id) |
| produto_id    | integer (FK produtos.id) |
| quantidade    | integer |
| preco_unitario| numeric |

---

### **Tabela: admins**
| Campo | Tipo |
|--------|------|
| id     | uuid (FK → auth.users.id) |

> Usuários administradores são gerenciados manualmente inserindo o `user_id` na tabela `admins`.

---

## 🧭 **Fluxo do Usuário**

1. Acessa Home → vê cupcakes
2. Faz login/cadastro
3. Adiciona produtos ao carrinho
4. Vai ao checkout
5. Escolhe método de pagamento (simulação)
6. Pedido é registrado no Supabase
7. Usuário acompanha no dashboard
8. Admin vê todos os pedidos e altera status

---

## 📦 **Instalação e Execução Local**

### 1️⃣ Clonar o repositório

```bash
git clone https://github.com/RicSD/mr-cupcakes.git
cd mr-cupcakes

## 📦 **Estrutura do Projeto**

src/
 ├─ components/
 │   ├─ Navbar.jsx
 │   ├─ Footer.jsx
 │   └─ ProtectedRoute.jsx
 ├─ pages/
 │   ├─ Home.jsx
 │   ├─ Login.jsx
 │   ├─ Cadastro.jsx
 │   ├─ Carrinho.jsx
 │   ├─ Checkout.jsx
 │   ├─ Dashboard.jsx
 │   └─ AdminDashboard.jsx
 ├─ context/
 │   └─ CartContext.jsx
 ├─ supabaseClient.js
 ├─ App.jsx
 └─ main.jsx

