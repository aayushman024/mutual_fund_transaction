import { createSlice } from "@reduxjs/toolkit"
import { getFilteredTransactions, getAllSMNames, getCombinedRMNames, getfilteredHistoryTransactions } from "./AllTransactionsAction"

const initialState = {
  transactions: [],
  page: 0,
  totalCount: 0,
  totalAmount: 0,
  uniqueSMList: [],
  uniqueRMList: [],
  status: 'idle', // pending | failed | completed
  error: null
}

const allTransactionsSlice = createSlice({
  name: 'allTransactions',
  initialState,
  extraReducers: (builder) => {
    builder
      // Handle getFilteredTransactions
      .addCase(getFilteredTransactions.pending, (state) => {
        state.status = 'pending'
        state.error = null
      })
      .addCase(getFilteredTransactions.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload
      })
      .addCase(getFilteredTransactions.fulfilled, (state, action) => {
        state.status = 'completed'
        state.transactions = action.payload.transactions
        state.page = action.payload.page
        state.totalCount = action.payload.totalCount
        state.totalAmount = action.payload.totalAmount
      })
      
      // for transaction History tab
      .addCase(getfilteredHistoryTransactions.pending, (state) => {
        state.status = 'pending'
        state.error = null
      })
      .addCase(getfilteredHistoryTransactions.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload
      })
      .addCase(getfilteredHistoryTransactions.fulfilled, (state, action) => {
        state.status = 'completed'
        state.transactions = action.payload.transactions
        state.page = action.payload.page
        state.totalCount = action.payload.totalCount
        state.totalAmount = action.payload.totalAmount
      })
      // Handle getAllSMNames
      .addCase(getAllSMNames.pending, (state) => {
        state.status = 'pending'
        state.error = null
      })
      .addCase(getAllSMNames.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload
      })
      .addCase(getAllSMNames.fulfilled, (state, action) => {
        state.status = 'completed'
        state.uniqueSMList = action.payload
      })
      // Handle combinedRMNames
      .addCase(getCombinedRMNames.pending, (state) => {
        state.status = 'pending';
        state.error = null;
      })
      .addCase(getCombinedRMNames.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(getCombinedRMNames.fulfilled, (state, action) => {
        state.status = 'completed';
        state.uniqueRMList = action.payload;
      });
  }
})

export default allTransactionsSlice.reducer