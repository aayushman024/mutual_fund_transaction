import { configureStore } from "@reduxjs/toolkit";
import { navtab } from "./navtoggle/navreducer";
import UserSlice from "./auth/userSlice"
import GroupedTrxSlice from "./groupedTransaction/GroupedTrxSlice";
import TransactionSlice from "./transactions/TransactionSlice";
import FilterOptionsSlice from "./allFilterOptions/FilterOptionsSlice";
import AllTransactionsSlice from "./allTransactions/AllTransactionsSlice";
import NfoSlice from "./nfoTransaction/NfoSlice";
import ReconciliationSlice from "./reconciliation/ReconciliationSlice";
import SavedFiltersSlice from "./savedFilters/SavedFiltersSlice";
import systematicDataReducer from './mfTransaction/SystematicDataSlice';
import purchRedempDataReducer from './mfTransaction/PurchRedempDataSlice';
import switchDataReducer from './mfTransaction/SwitchDataSlice';
import commonDataReducer from './mfTransaction/CommonDataSlice';
import optionListsReducer from './mfTransaction/OptionListsSlice';
import transactionReducer from './mfTransaction/TransactionSlice';
import toastSlice from './mfTransaction/ToastSlice';


export const store = configureStore({
    reducer:{
        nav: navtab,
        user: UserSlice,
        groupedTransactions: GroupedTrxSlice,
        sessionalTransactions: TransactionSlice,
        allFilterOptions: FilterOptionsSlice,
        allTransactions: AllTransactionsSlice,
        nfoTransactions: NfoSlice,
        reconciliation: ReconciliationSlice,
        savedFilters: SavedFiltersSlice,
        // MF Transaction reducers
        systematicData: systematicDataReducer,
        purchRedempData: purchRedempDataReducer,
        switchData: switchDataReducer,
        commonData: commonDataReducer,
        optionLists: optionListsReducer,
        transactions: transactionReducer,
        toast: toastSlice,
    }
})