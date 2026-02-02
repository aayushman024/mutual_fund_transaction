export const  transactionTypeColorMap = {
  'Registration': 'bg-green-300',
  'Pause': 'bg-yellow-200',
  'Cancellation': 'bg-red-300',
}

export const  transactionTypeTextMap = {
  'Registration': 'Reg',
  'Pause': 'Pause',
  'Cancellation': 'Canc',
}

export const filterKeyMap = {
  'minDate': 'Min Date',
  'maxDate': 'Max Date',
  'amcName': 'AMC',
  'schemeName': 'Scheme',
  'rmName': 'RM',
  'minAmount': 'Min Amount',
  'maxAmount': 'Max Amount',
  'transactionFor': 'Transaction For',
  'status': 'Status',
  'type': 'Type',
  'approvalStatus': 'Approval Status',
  'sort': 'Sort By'
}

export const kycStatusColorMap = {
  'Validated': 'bg-green-300',
  'Registered': 'bg-yellow-200',
  'Rejected': 'bg-red-300',
}

export const reconcileStatusMap = {
  'N/A': 'NOT-EXIST',
  'RECONCILED': 'RECONCILED',
  'MINOR RECONCILED': 'RECONCILED_WITH_MINOR',
  'MAJOR RECONCILED REQUESTED': 'RECONCILED_WITH_MAJOR_REQUESTED',
  'MAJOR RECONCILED': 'RECONCILED_WITH_MAJOR',
  'RECONCILIATION REJECTED REQUEST': 'RECONCILIATION_REJECTED_REQUEST',
  'RECONCILIATION REJECTED': 'RECONCILIATION_REJECTED',
}

//  MF TransForm Map

export const holdingMap = new Map([
  ["SINGLE", "SI"],
  ["JOINT", "JO"],
  ["ANYONE OR SURVIVOR", "AS"],
  [null, "N/A"]
]);

export const taxStatusMap = new Map([
  ["INDIVIDUAL", "IND"],
  ["ON BEHALF OF MINOR", "OBM"],
  ["HUF", "HUF"],
  ["COMPANY", "PVT"],
  ["PRIVATE LIMITED COMPANY", "PVT"],
  ["AOP/BOI", "AOP"],
  ["PARTNERSHIP FIRM", "LLP"],
  ["LLP", "LLP"],
  ["BODY CORPORATE", "BC"],
  ["TRUST", "TRUST"],
  ["SOCIETY", "SOC"],
  ["OTHERS", "OTH"],
  ["NRI-OTHERS", "NRI-O"],
  ["BANKS / FINANCIAL INSTITUTIONS", "BFI"],
  ["SOLE PROPRIETORSHIP", "SP"],
  ["BANKS", "BNK"],
  ["ASSOCIATION OF PERSONS", "AOP"],
  ["NRI - REPATRIABLE (NRE)", "NRE"],
  ["OVERSEAS CORPORATE BODY", "OCB"],
  ["FOREIGN INSTITUTIONAL INVESTOR", "FII"],
  ["NRI - NRO (NON REPATRIATION)", "NRO"],
  ["NRI - REPATRIABLE (NRO)", "NRO"],
  ["OVERSEAS CORPORATE BODY-OTHERS", "OCB-O"],
  ["NRI - MINOR (NRE)", "NRI-M"]
]);
