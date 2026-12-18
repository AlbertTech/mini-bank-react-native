import { z } from 'zod';

import { TRANSFER_LIMIT } from '@/features/transfer/constants';

/**
 * Format and limit rules. The balance check needs live data, so the form
 * does it on submit, and the server checks everything again anyway.
 */
export const transferSchema = z.object({
  fromAccountId: z.string().min(1, 'Choose an account'),
  payeeId: z.string().min(1, 'Choose a recipient'),
  amount: z
    .string()
    .trim()
    .regex(/^\d+(\.\d{1,2})?$/, 'Enter a valid amount, e.g. 1500.50')
    .refine((value) => Number(value) > 0, 'Amount must be more than ₱0')
    .refine((value) => Number(value) <= TRANSFER_LIMIT, 'The maximum per transfer is ₱50,000'),
  note: z.string().trim().max(60, 'Keep the note under 60 characters'),
});

export type TransferFormValues = z.infer<typeof transferSchema>;
