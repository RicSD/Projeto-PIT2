import { useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';

export default function Sucesso() {
  const { clearCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    // Limpa o carrinho após a compra
    clearCart();

    // Opcional: redireciona depois de alguns segundos
    const timer = setTimeout(() => navigate('/'), 5000);
    return () => clearTimeout(timer);
  }, [clearCart, navigate]);

  return (
    <div style={{ padding: 40 }}>
      <h1>Compra realizada com sucesso! 🎉</h1>
      <p>Obrigado por comprar nossos cupcakes! Você será redirecionado para a página inicial em breve.</p>
    </div>
  );
}
