import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OrderForm } from '../OrderForm';

describe('OrderForm component', () => {
  it('T130: should validate Indian phone format, PIN code, and contact method', async () => {
    const user = userEvent.setup();
    const handleSubmit = jest.fn();

    render(<OrderForm onSubmit={handleSubmit} isSubmitting={false} />);

    await user.type(screen.getByLabelText(/customer name/i), 'Priya Sharma');
    await user.type(screen.getByLabelText(/phone/i), '9876543210');
    await user.type(screen.getByLabelText(/postal code/i), '56001');

    await user.click(screen.getByRole('button', { name: /place order/i }));

    expect(screen.getByText(/\+91-XXXXXXXXXX/)).toBeInTheDocument();
    expect(screen.getByText(/6-digit/i)).toBeInTheDocument();

    await user.clear(screen.getByLabelText(/phone/i));
    await user.click(screen.getByRole('button', { name: /place order/i }));

    expect(screen.getByText(/email or phone/i)).toBeInTheDocument();
  });
});
