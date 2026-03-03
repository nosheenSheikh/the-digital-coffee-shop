import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App';
import { CartProvider } from '../../contexts/CartContext';

describe('Checkout integration flow', () => {
  it('T132: should complete browse -> add to cart -> checkout -> confirmation flow', async () => {
    const user = userEvent.setup();
    render(
      <CartProvider>
        <App />
      </CartProvider>
    );

    await waitFor(() => {
      expect(screen.getByText(/masala chai/i)).toBeInTheDocument();
    });

    await user.click(screen.getAllByRole('button', { name: /add to cart/i })[0]);
    await user.click(screen.getByRole('button', { name: /cart/i }));

    expect(screen.getByText(/your cart/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /checkout/i }));

    await user.type(screen.getByLabelText(/customer name/i), 'Priya Sharma');
    await user.type(screen.getByLabelText(/email/i), 'priya.sharma@example.com');
    await user.type(screen.getByLabelText(/street/i), '123 MG Road');
    await user.type(screen.getByLabelText(/city/i), 'Bangalore');
    await user.type(screen.getByLabelText(/state/i), 'Karnataka');
    await user.type(screen.getByLabelText(/postal code/i), '560001');

    await user.click(screen.getByRole('button', { name: /place order/i }));

    await waitFor(() => {
      expect(screen.getByText(/order confirmed/i)).toBeInTheDocument();
    });
  });
});
