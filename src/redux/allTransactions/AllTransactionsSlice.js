import { createSlice } from "@reduxjs/toolkit"
import { getFilteredTransactions, getAllSMNames, getCombinedRMNames, getfilteredHistoryTransactions } from "./AllTransactionsAction"
import { updateNote } from "../transactions/TransactionsAction";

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
      })
      .addCase(updateNote.pending, (state) => {
        state.error = null
        state.noteUpdateStatus = 'pending'
      })
      .addCase(updateNote.rejected, (state, action) => {
        state.error = action.payload
        state.noteUpdateStatus = 'failed'
      })
      .addCase(updateNote.fulfilled, (state, action) => {
        const updatedTransaction = action.payload;
        // console.log(" [AT] Note update success for transaction:", updatedTransaction);

        const updatedTransactions = state.transactions.map((txn) => {
          // Case 1: Replace entire transaction (no fractions)
          if (!updatedTransaction.hasFractions && txn._id === updatedTransaction._id) {
            // console.log(" [AT] Transaction matched and replaced in Redux state.");
            return updatedTransaction;
          }

          // Case 2: Update a note inside one of the transaction's fractions
          if (updatedTransaction.hasFractions && txn._id === updatedTransaction._id) {
            const matchingFraction = updatedTransaction.transactionFractions.find(
              (fraction) => fraction._id === txn.transactionFractions?._id
            );

            if (matchingFraction) {
              // console.log('mathed fraction: ', matchingFraction);
              return {
                ...txn,
                transactionFractions: {
                  ...txn.transactionFractions,
                  note: matchingFraction.note,
                },
              };
            }
          }
          // No match → return original transaction
          return txn;
        });

        state.transactions = updatedTransactions;
        state.noteUpdateStatus = "completed";
        // console.log(" [AT] Redux transactions updated successfully after note update.");
      });
  }
})

export default allTransactionsSlice.reducer