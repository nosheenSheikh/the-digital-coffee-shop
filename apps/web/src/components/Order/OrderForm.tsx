import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCart } from '../../contexts/CartContext';

export interface OrderFormValues {
  customerName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
}

interface OrderFormProps {
  onSubmit: (values: OrderFormValues) => void | Promise<void>;
  isSubmitting: boolean;
  submitError?: string | null;
  onOrderPlaced?: () => void;
}

const orderFormSchema = z
  .object({
    customerName: z.string().min(1, 'Customer name is required'),
    email: z.string().email('Please enter a valid email address').or(z.literal('')),
    phone: z
      .string()
      .regex(/^\+91-[6-9]\d{9}$/, 'Phone must match +91-XXXXXXXXXX')
      .or(z.literal('')),
    street: z.string().min(1, 'Street is required'),
    city: z.string().min(1, 'City is required'),
    state: z.string().min(1, 'State is required'),
    postalCode: z.string().regex(/^[1-9]\d{5}$/, 'Postal code must be 6-digit'),
  })
  .superRefine((values, context) => {
    if (!values.email && !values.phone) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Email or phone is required',
        path: ['email'],
      });
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Email or phone is required',
        path: ['phone'],
      });
    }
  });

export function OrderForm({ onSubmit, isSubmitting, submitError, onOrderPlaced }: OrderFormProps) {
  const { clearCart } = useCart();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OrderFormValues>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      customerName: '',
      email: '',
      phone: '',
      street: '',
      city: '',
      state: '',
      postalCode: '',
    },
  });

  const handleValidSubmit = async (values: OrderFormValues) => {
    await onSubmit(values);
    clearCart();
    onOrderPlaced?.();
  };

  return (
    <form onSubmit={handleSubmit(handleValidSubmit)} className="space-y-3 rounded-lg border border-gray-200 bg-white p-4">
      <h2 className="text-xl font-semibold">Checkout</h2>

      <label className="block text-sm">
        <span className="mb-1 block">Customer Name</span>
        <input
          aria-label="Customer Name"
          className="w-full rounded border border-gray-300 px-3 py-2"
          {...register('customerName')}
        />
        {errors.customerName && <p className="mt-1 text-xs text-red-700">{errors.customerName.message}</p>}
      </label>

      <label className="block text-sm">
        <span className="mb-1 block">Email</span>
        <input
          aria-label="Email"
          className="w-full rounded border border-gray-300 px-3 py-2"
          {...register('email')}
        />
        {errors.email && <p className="mt-1 text-xs text-red-700">{errors.email.message}</p>}
      </label>

      <label className="block text-sm">
        <span className="mb-1 block">Phone</span>
        <input
          aria-label="Phone"
          className="w-full rounded border border-gray-300 px-3 py-2"
          {...register('phone')}
        />
        {errors.phone && <p className="mt-1 text-xs text-red-700">{errors.phone.message}</p>}
      </label>

      <label className="block text-sm">
        <span className="mb-1 block">Street</span>
        <input
          aria-label="Street"
          className="w-full rounded border border-gray-300 px-3 py-2"
          {...register('street')}
        />
        {errors.street && <p className="mt-1 text-xs text-red-700">{errors.street.message}</p>}
      </label>

      <label className="block text-sm">
        <span className="mb-1 block">City</span>
        <input
          aria-label="City"
          className="w-full rounded border border-gray-300 px-3 py-2"
          {...register('city')}
        />
        {errors.city && <p className="mt-1 text-xs text-red-700">{errors.city.message}</p>}
      </label>

      <label className="block text-sm">
        <span className="mb-1 block">State</span>
        <input
          aria-label="State"
          className="w-full rounded border border-gray-300 px-3 py-2"
          {...register('state')}
        />
        {errors.state && <p className="mt-1 text-xs text-red-700">{errors.state.message}</p>}
      </label>

      <label className="block text-sm">
        <span className="mb-1 block">Postal Code</span>
        <input
          aria-label="Postal Code"
          className="w-full rounded border border-gray-300 px-3 py-2"
          {...register('postalCode')}
        />
        {errors.postalCode && <p className="mt-1 text-xs text-red-700">{errors.postalCode.message}</p>}
      </label>

      <div className="space-y-1 text-sm text-gray-600">
        <p>+91-XXXXXXXXXX</p>
        <p>6-digit</p>
        <p>Provide one contact method</p>
      </div>

      {submitError && <p className="text-sm text-red-700">{submitError}</p>}

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded bg-blush-dark px-4 py-2 text-white hover:bg-blush disabled:opacity-50"
      >
        {isSubmitting ? 'Placing...' : 'Place Order'}
      </button>
    </form>
  );
}
