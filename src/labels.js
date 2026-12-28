export const DOC_TYPE_LABELS = {
  invoice: 'Invoice',
  credit_note: 'Credit note',
  email: 'Email',
}

export const STATUS_LABELS = {
  new: 'New',
  filed: 'Filed',
  emailed: 'Supplier emailed',
  bank_details_updated: 'Bank details updated',
  approved: 'Approved',
  waiting_approval: 'Waiting for approval',
  rejected: 'Rejected',
}

export const ACTION_STATUS_LABELS = {
  done: 'Done',
  waiting: 'Waiting for approval',
  approved: 'Approved',
  rejected: 'Rejected',
}

export const ACTION_LABELS = {
  file: 'Filed',
  email_supplier: 'Emailed supplier',
  update_bank_details: 'Updated bank details',
  approve_payment: 'Approved payment',
}

export function formatAmount(amount) {
  return amount > 0 ? amount.toLocaleString(undefined, { minimumFractionDigits: 2 }) : '-'
}

export function formatDate(value) {
  return new Date(value).toLocaleString()
}
