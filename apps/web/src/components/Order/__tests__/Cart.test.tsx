import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Cart } from '../Cart';
import { CartProvider } from '../../../contexts/CartContext';

describe('Cart component', () => {
  it('T129: should display cart items and quantity controls', async () => {
    const user = userEvent.setup();

    render(
      <CartProvider>
        <Cart />
      </CartProvider>
    );

    expect(screen.getByText(/your cart/i)).toBeInTheDocument();

    const increaseButton = screen.getByRole('button', { name: /increase quantity/i });
    await user.click(increaseButton);

    expect(screen.getByText(/quantity/i)).toBeInTheDocument();
  });
});
