export interface CanonicalField {
  key: string;
  label: string;
  required: boolean;
  dataType: 'text' | 'number' | 'date';
  description: string;
  aliases: string[];
}

export const CANONICAL_FIELDS: CanonicalField[] = [
  {
    key: 'loan_id',
    label: 'Loan ID',
    required: true,
    dataType: 'text',
    description: 'Unique identifier for the loan account',
    aliases: ['loan id', 'account no', 'account number', 'loan number', 'loan no', 'a/c no'],
  },
  {
    key: 'member_name',
    label: 'Member Name',
    required: true,
    dataType: 'text',
    description: 'Name of the borrower',
    aliases: ['member name', 'borrower name', 'customer name', 'name', 'member'],
  },
  {
    key: 'product_code',
    label: 'Product Code',
    required: false,
    dataType: 'text',
    description: 'Loan product type or code',
    aliases: ['product code', 'product', 'loan type', 'scheme', 'product name'],
  },
  {
    key: 'disbursement_date',
    label: 'Disbursement Date',
    required: true,
    dataType: 'date',
    description: 'Date when the loan was disbursed',
    aliases: ['disbursement date', 'disburse date', 'loan date', 'sanction date', 'issue date'],
  },
  {
    key: 'maturity_date',
    label: 'Maturity Date',
    required: false,
    dataType: 'date',
    description: 'Date when the loan matures',
    aliases: ['maturity date', 'due date', 'expiry date', 'end date', 'maturity'],
  },
  {
    key: 'installment_amount',
    label: 'Installment Amount',
    required: false,
    dataType: 'number',
    description: 'Regular installment payment amount',
    aliases: ['installment', 'emi', 'installment amount', 'payment amount', 'monthly payment'],
  },
  {
    key: 'outstanding_principal',
    label: 'Outstanding Principal',
    required: true,
    dataType: 'number',
    description: 'Current outstanding principal balance',
    aliases: [
      'outstanding',
      'outstanding principal',
      'principal outstanding',
      'balance',
      'loan balance',
      'os principal',
      'outstanding amount',
    ],
  },
  {
    key: 'overdue_days',
    label: 'Overdue Days',
    required: false,
    dataType: 'number',
    description: 'Number of days the loan is overdue (blank if not overdue)',
    aliases: ['overdue days', 'dpd', 'days past due', 'overdue', 'days overdue', 'od days'],
  },
];

export function getCanonicalField(key: string): CanonicalField | undefined {
  return CANONICAL_FIELDS.find((f) => f.key === key);
}

export function getRequiredFields(): CanonicalField[] {
  return CANONICAL_FIELDS.filter((f) => f.required);
}
