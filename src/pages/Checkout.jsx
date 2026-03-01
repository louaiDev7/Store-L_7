import { useContext } from "react";
import { CartContext } from "../context/CartContext";

function Checkout() {
  const { cart } = useContext(CartContext);

  const total = cart.reduce((sum, item) => sum + item.price, 0);

  return (
    <div>
      <h2>Checkout</h2>
      <p>Total items: {cart.length}</p>
      <h3>Total price: ${total.toFixed(2)}</h3>

      <button>Confirm Purchase</button>
    </div>
  );
}

export default Checkout;
