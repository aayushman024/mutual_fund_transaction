import { createSlice } from "@reduxjs/toolkit"
import { approveReconciliation, getRecoTransactions, reconcileTransaction } from "./ReconciliationAction"
import { updateNote } from "../transactions/TransactionsAction"

const initialState = {
  transactions: [],
  status: 'idle', // pending | failed | completed 
  error: null,
  totalCount: 0,
  totalAmount: 0,
  page: 0,
  updateStatus: 'idle', // pending | failed | completed 
  updateError: null
}

const reconciliationSlice = createSlice({
  name: 'reconciliation',
  initialState,
  reducers: {
    resetErrors(state) {
      state.status = 'idle'
      state.error = null
      state.updateError = null
      state.updateStatus = 'idle'
    }
  },
  extraReducers: (builder) => {
    builder.addCase(getRecoTransactions.pending, (state) => {
      state.status = 'pending'
      state.error = null
    })
    builder.addCase(getRecoTransactions.rejected, (state, action) => {
      state.status = 'failed'
      state.error = action.payload
    })
    builder.addCase(getRecoTransactions.fulfilled, (state, action) => {
      const { transactions, totalAmount, totalCount, page } = action.payload
      state.status = 'completed'
      state.transactions = transactions
      state.totalCount = totalCount
      state.totalAmount = totalAmount
      state.page = page
    })


    builder.addCase(reconcileTransaction.pending, (state) => {
      state.updateStatus = 'pending'
      state.updateError = null
    })
    builder.addCase(reconcileTransaction.rejected, (state, action) => {
      state.updateStatus = 'failed'
      state.updateError = action.payload
    })
    builder.addCase(reconcileTransaction.fulfilled, (state, action) => {
      const transaction = action.payload
      state.transactions = state.transactions.map(item =>
        item._id === transaction._id ? transaction : item
      )
      state.updateStatus = 'completed'
    })


    builder.addCase(approveReconciliation.pending, (state) => {
      state.updateStatus = 'pending'
      state.updateError = null
    })
    builder.addCase(approveReconciliation.rejected, (state, action) => {
      state.updateStatus = 'failed'
      state.updateError = action.payload
    })
    builder.addCase(approveReconciliation.fulfilled, (state, action) => {
      const transaction = action.payload;

      state.transactions = state.transactions.map(item => 
        item._id === transaction._id ? transaction : item
      );

      state.updateStatus = 'completed';
    });
    // ============================================================
    builder.addCase(updateNote.pending, (state) => {
      state.noteUpdateStatus = "pending";
      state.updateError = null;
      // console.log(" [TPR] Note update started...");
    });
    builder.addCase(updateNote.rejected, (state, action) => {
      state.noteUpdateStatus = "failed";
      state.updateError = action.payload;
      // console.log(" [TPR] Note update failed:", action.payload);
    });
    builder.addCase(updateNote.fulfilled, (state, action) => {
      const updatedTransaction = action.payload;
      // console.log(" [TPR] Note update success for transaction:", updatedTransaction);

      const updatedTransactions = state.transactions.map((txn) => {
        //  Case 1: Main transaction note update (no fractions)
        if (!updatedTransaction.hasFractions && txn._id === updatedTransaction._id) {
          // console.log(" [TPR] Case 1 - Replacing full transaction (no fractions).");
          return updatedTransaction;
        }

        //  Case 2: Fraction note update (hasFractions = true)
        if (updatedTransaction.hasFractions && txn._id === updatedTransaction._id) {
          // console.log(" [TPR] Case 2 - Handling fractions update.");
          // Try to use fractionId from backend if available
          let fractionId = updatedTransaction.fractionId;
          // If backend didn't provide fractionId, infer it
          if (!fractionId) {
            const foundFraction = updatedTransaction.transactionFractions?.find(
              (fr) => Array.isArray(fr.note) && fr.note.length > (txn.transactionFractions?.find(f => f._id === fr._id)?.note?.length || 0)
            );
            fractionId = foundFraction?._id;
          }

          // console.log(" [TPR] Detected fractionId:", fractionId);

          // If fractionId found → update only that fraction’s note
          if (fractionId) {
            const updatedFractions = txn.transactionFractions.map((fraction) =>
              fraction._id === fractionId
                ? { ...fraction, note: updatedTransaction.transactionFractions.find(fr => fr._id === fractionId)?.note || fraction.note }
                : fraction
            );
            // console.log(" [TPR] Updated specific fraction notes.");
            return { ...txn, transactionFractions: updatedFractions };
          }

          // If no fractionId → fallback: replace full transaction
          // console.log(" [TPR] No fractionId found, replacing full transaction as fallback.");
          return updatedTransaction;
        }

        // Default: return unchanged transaction
        return txn;
      });

      state.transactions = updatedTransactions;
      state.noteUpdateStatus = "completed";
      // console.log(" [TPR] Redux transactions updated successfully after note update.");
    });
  }
})

export const { resetErrors } = reconciliationSlice.actions
export default reconciliationSlice.reducer