import { render, screen } from '@testing-library/react';
import { OrderSummary } from '../OrderSummary';

describe('OrderSummary component', () => {
  it('T131: should display order confirmation with order ID', () => {
    render(
      <OrderSummary
        order={{
          orderId: 'order-20260303-001',
          status: 'pending',
          totalPriceInPaise: 55000,
          createdAt: '2026-03-03T10:00:00.000Z',
        }}
      />
    );

    expect(screen.getByText(/order confirmed/i)).toBeInTheDocument();
    expect(screen.getByText(/order-20260303-001/i)).toBeInTheDocument();
    expect(screen.getByText(/pending/i)).toBeInTheDocument();
  });
});
