export default function Footer() {
  return (
    <footer
      style={{
        marginTop: "60px",
        background: "#ffe6eb",
        padding: "25px 20px",
        textAlign: "center",
        borderTop: "2px solid #ffb8c7",
        color: "#444",
      }}
    >
      <h3 style={{ marginBottom: "8px", color: "#ff6b8b" }}>
        Mr. Cupcakes 🍰
      </h3>

      <p style={{ fontSize: "14px", marginBottom: "8px" }}>
        Os melhores cupcakes artesanais da cidade.
      </p>

      <p style={{ fontSize: "13px", color: "#666" }}>
        © {new Date().getFullYear()} Mr. Cupcakes. Todos os direitos reservados.
      </p>
    </footer>
  );
}
