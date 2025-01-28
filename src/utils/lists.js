export const transactionStatusList = [
  'PENDING', 
  'APPROVED',//new
  'REJECTED',//new
  'REQUESTED', 
  '2FA_VALIDATED', 
  'EXPIRED', 
  '2FA_VALIDATED_PAYMENT_PENDING', 
  'PAYMENT_PROCESSED', 
  'PAYMENT_STATUS_PENDING', 
  'SYSTEM_UPDATE_AWAITING',
  'SEND_TO_RTA',
  'INVALID_TRANSACTION',
  'RTA_PROCESSED',
  'RTA_REJECTED',
  'ALLOTTED',
  'ALLOTMENT_PENDING'
]

export const approvalStatusList = [
  "",
  "Approved",
  "Link still Pending",
  "KYC not Compliant",
  "Client Declined",
  "RM Declined",
  "Submitted to RTA",
  "System Update Awaiting",
  "RM Hold the Execution",
  "Folio Creation Awaiting",
  "Onboarding Pending"
]

export const reconcileStatusListForReco = [
  'N/A',
  'MAJOR RECONCILED REQUESTED',
  'RECONCILIATION REJECTED REQUEST'
]