import { useState } from 'react';
import { createOrder, CreateOrderPayload } from '../services/orderService';

export interface UseOrderState {
  submitting: boolean;
  submitError: string | null;
  submittedOrder: any | null;
}

export function useOrder() {
  const [state, setState] = useState<UseOrderState>({
    submitting: false,
    submitError: null,
    submittedOrder: null,
  });

  const submitOrder = async (payload: CreateOrderPayload) => {
    setState((previous) => ({ ...previous, submitting: true, submitError: null }));
    try {
      const order = await createOrder(payload);
      setState({ submitting: false, submitError: null, submittedOrder: order });
      return order;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to place order';
      setState((previous) => ({ ...previous, submitting: false, submitError: message }));
      throw error;
    }
  };

  const clearSubmittedOrder = () => {
    setState((previous) => ({ ...previous, submittedOrder: null }));
  };

  return {
    ...state,
    submitOrder,
    clearSubmittedOrder,
  };
}
