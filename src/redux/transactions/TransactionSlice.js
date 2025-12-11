import { createSlice } from "@reduxjs/toolkit"
import { addFraction, generateLink, getTransactionsFilterByFh, removeFraction, saveFractionChanges, saveFractions, updateNote, updateOrderId } from "./TransactionsAction"

const initialState = {
  systematicTransactions: [],
  purchRedempTransactions: [],
  switchTransactions: [],
  isLoading: false,
  error: null,
  linkGenerateStatus: 'idle', // pending | failed | completed
  orderIdStatus: 'idle', // pending | failed | completed
  noteUpdateStatus: 'idle' // pending | failed | completed
}

const transactionSlice = createSlice({
  name: 'sessionalTransactions',
  initialState,
  reducers: {
    //  Add new transaction from socket
    addTransactionDetail: (state, action) => {
      const newTx = action.payload;
     // Attach unopened flag
      newTx.unopened = true;
      //  Normalize createdAt
      if (!newTx.createdAt && newTx.transactionPreference) {
        newTx.createdAt = newTx.transactionPreference;
      }

      //  Normalize numeric fields
      if (newTx.amount) newTx.amount = Number(newTx.amount);
      if (newTx.firstTransactionAmount) newTx.firstTransactionAmount = Number(newTx.firstTransactionAmount);
      if (newTx.sipAmount) newTx.sipAmount = Number(newTx.sipAmount);

      //  Ensure transactionFractions is always an array
      if (!Array.isArray(newTx.transactionFractions)) {
        newTx.transactionFractions = [];
      }
      // console.log("🗂️ Transaction type:", newTx.transactionType);

      //  category based on transactionType
      if (["Purchase", "Redemption"].includes(newTx.transactionType)) {
        newTx.category = "purchredemp";
      } else if (["SIP", "STP", "SWP", "Capital Appreciation STP", "Capital Appreciation SWP"].includes(newTx.transactionType)) {
        newTx.category = "systematic";
      } else if (newTx.transactionType === "Switch") {
        newTx.category = "switch";
      }
      // console.log("🗂️ Categorized as:", newTx.category);

      // bucket to put transaction in
      let targetArray = [];
      if (newTx.category === "systematic") {
        targetArray = state.systematicTransactions;
      } else if (newTx.category === "purchredemp") {
        targetArray = state.purchRedempTransactions;
        state.purchRedempTransactions = [newTx, ...state.purchRedempTransactions];
      } else if (newTx.category === "switch") {
        targetArray = state.switchTransactions;
      }
      // avoid duplication
      const filtered = targetArray.filter((item) => item._id !== newTx._id);
      // console.log(`Before insert, ${newTx.category} bucket length:`, filtered.length);
      // unopened always on top
      state[`${newTx.category}Transactions`] = [
        newTx,
        ...filtered
      ];
      // console.log(`After insert, ${newTx.category} bucket length:`, state[`${newTx.category}Transactions`].length);
      // console.log("Unopened flag preserved for UI:", newTx.unopened);
    },
    switchAddFraction: (state, action) => {
      const { index, amount, status } = action.payload
      if (index <= state.switchTransactions.length - 1 && index >= 0) {
        let updated = state.switchTransactions
        updated[index].transactionFractions.push({ 
          fractionAmount: amount,
          status,
          folioNumber: updated[index].folioNumber
        })
        updated[index].hasFractions = true
        state.switchTransactions = updated
      }
    },
    removeSwitchFraction: (state, action) => {
      const { index, fracIndex, amount } = action.payload
      if (index <= state.switchTransactions.length - 1 && index >= 0) {
        let updated = state.switchTransactions
        updated[index].transactionFractions.splice(fracIndex, 1)
        state.switchTransactions = updated
      }
    },
    updateSwitchApprovalStatus: (state, action) => {
      const { index, approvalStatus } = action.payload
      if (index <= state.switchTransactions.length - 1 && index >= 0) {
        let updated = state.switchTransactions
        updated[index].approvalStatus = approvalStatus
        state.switchTransactions = updated
      }
    },
    updateSwitchExecutionDate: (state, action) => {
      const { index, transactionPreference } = action.payload
      if (index <= state.switchTransactions.length - 1 && index >= 0) {
        let updated = state.switchTransactions
        updated[index].transactionPreference = transactionPreference
        state.switchTransactions = updated
      }
    },

    updateSwitchFractionAmount: (state, action) => {
      const { index, fracIndex, amount } = action.payload
      if (index <= state.switchTransactions.length - 1 && index >= 0) {
        let updated = state.switchTransactions
        updated[index].transactionFractions[fracIndex].fractionAmount = amount
        state.switchTransactions = updated
      }
    },
    updateSwitchFractionFolio: (state, action) => {
      const { index, fracIndex, folioNumber } = action.payload
      if (index <= state.switchTransactions.length - 1 && index >= 0) {
        let updated = state.switchTransactions
        updated[index].transactionFractions[fracIndex].folioNumber = folioNumber
        state.switchTransactions = updated
      }
    },
    updateSwitchFractionApprovalStatus: (state, action) => {
      const { index, fracIndex, approvalStatus } = action.payload
      if (index <= state.switchTransactions.length - 1 && index >= 0) {
        let updated = state.switchTransactions
        updated[index].transactionFractions[fracIndex].approvalStatus = approvalStatus
        state.switchTransactions = updated
      }
    },

    updateSwitchTransactionDate: (state, action) => {
      const { index, fracIndex, value } = action.payload
      if (index <= state.switchTransactions.length - 1 && index >= 0) {
        let updated = state.switchTransactions
        updated[index].transactionFractions[fracIndex].transactionDate = value
        state.switchTransactions = updated
      }
    },

    cancelSwitchFraction: (state, action) => {
      const { index, fracIndex } = action.payload
      if (index <= state.switchTransactions.length - 1 && index >= 0) {
        let updated = state.switchTransactions
        updated[index].transactionFractions[fracIndex].linkStatus = 'deleted'
        state.switchTransactions = updated
      }
    },

    unlockTransaction: (state, action) => {
      let hasUpdated = false

      for (let index = 0; index < state.systematicTransactions.length; index++) {
        const item = state.systematicTransactions[index];
        if (item._id === action.payload) {
          state.systematicTransactions[index].linkStatus = 'unlocked'
          hasUpdated = true
          break
        }
      }

      if (!hasUpdated) {
        for (let index = 0; index < state.purchRedempTransactions.length; index++) {
          const item = state.purchRedempTransactions[index];
          if (item._id === action.payload) {
            state.purchRedempTransactions[index].linkStatus = 'unlocked'
            hasUpdated = true
            break
          }
        }
      }

      if (!hasUpdated) {
        for (let index = 0; index < state.switchTransactions.length; index++) {
          const item = state.switchTransactions[index];
          if (item._id === action.payload) {
            state.switchTransactions[index].linkStatus = 'unlocked'
            hasUpdated = true
            break
          }
        }
      }
    },

    resetError: (state) => {
      state.error = null
    },

    resetLinkGenerateStatus: (state) => {
      state.linkGenerateStatus = 'idle'
    },

    resetOrderIdStatus: (state) => {
      state.orderIdStatus = 'idle'
    },

    resetNoteUpdateStatus: (state) => {
      state.noteUpdateStatus = 'idle'
    },
  },

  extraReducers: (builder) => {
    builder.addCase(getTransactionsFilterByFh.pending, (state) => {
      state.isLoading = true
      state.error = null
      state.systematicTransactions = []
      state.purchRedempTransactions = []
      state.switchTransactions = []
    })
    builder.addCase(getTransactionsFilterByFh.rejected, (state, action) => {
      state.isLoading = false
      state.error = action.payload
    })
    builder.addCase(getTransactionsFilterByFh.fulfilled, (state, action) => {
      state.isLoading = false
      state.error = null
      state.systematicTransactions = []
      state.purchRedempTransactions = []
      state.switchTransactions = []
      action.payload.forEach(item => {
        if (item._id === 'systematic') {
          state.systematicTransactions = item.transactions
        }
        else if (item._id === 'purchredemp') {
          state.purchRedempTransactions = item.transactions
        }
        else if (item._id === 'switch') {
          state.switchTransactions = item.transactions
        }
      });
    })

    builder.addCase(saveFractions.pending, (state) => {
      state.error = null
      state.isLoading = true
    })
    builder.addCase(saveFractions.rejected, (state, action) => {
      state.error = action.payload
      state.isLoading = false
    })
    builder.addCase(saveFractions.fulfilled, (state, action) => {
      state.isLoading = false
      let transaction = action.payload
      if (transaction.category === 'systematic') {
        state.systematicTransactions = state.systematicTransactions.map(item =>
          item._id === transaction._id ? transaction : item
        )
      }
      else if (transaction.category === 'purchredemp') {
        state.purchRedempTransactions = state.purchRedempTransactions.map(item =>
          item._id === transaction._id ? transaction : item
        )
      }
      else if (transaction.category === 'switch') {
        state.switchTransactions = state.switchTransactions.map(item =>
          item._id === transaction._id ? transaction : item
        )
      }
    })

    builder.addCase(generateLink.pending, (state) => {
      state.error = null
      state.linkGenerateStatus = 'pending'
    })
    builder.addCase(generateLink.rejected, (state, action) => {
      state.error = action.payload
      state.linkGenerateStatus = 'failed'
    })
    builder.addCase(generateLink.fulfilled, (state, action) => {
      let transaction = action.payload
      if (transaction.category === 'systematic') {
        state.systematicTransactions = state.systematicTransactions.map(item =>
          item._id === transaction._id ? transaction : item
        )
      }
      else if (transaction.category === 'purchredemp') {
        state.purchRedempTransactions = state.purchRedempTransactions.map(item =>
          item._id === transaction._id ? transaction : item
        )
      }
      else if (transaction.category === 'switch') {
        state.switchTransactions = state.switchTransactions.map(item =>
          item._id === transaction._id ? transaction : item
        )
      }
      state.linkGenerateStatus = 'completed'
    })

    builder.addCase(updateOrderId.pending, (state) => {
      state.error = null
      state.orderIdStatus = 'pending'
    })
    builder.addCase(updateOrderId.rejected, (state, action) => {
      state.error = action.payload
      state.orderIdStatus = 'failed'
    })
    builder.addCase(updateOrderId.fulfilled, (state, action) => {
      let transaction = action.payload
      if (transaction.category === 'systematic') {
        state.systematicTransactions = state.systematicTransactions.map(item =>
          item._id === transaction._id ? transaction : item
        )
      }
      else if (transaction.category === 'purchredemp') {
        state.purchRedempTransactions = state.purchRedempTransactions.map(item =>
          item._id === transaction._id ? transaction : item
        )
      }
      else if (transaction.category === 'switch') {
        state.switchTransactions = state.switchTransactions.map(item =>
          item._id === transaction._id ? transaction : item
        )
      }
      state.orderIdStatus = 'completed'
    })

    builder.addCase(updateNote.pending, (state) => {
      state.error = null
      state.noteUpdateStatus = 'pending'
    })
    builder.addCase(updateNote.rejected, (state, action) => {
      state.error = action.payload
      state.noteUpdateStatus = 'failed'
    })
    builder.addCase(updateNote.fulfilled, (state, action) => {
      let transaction = action.payload
      if (transaction.category === 'systematic') {
        state.systematicTransactions = state.systematicTransactions.map(item =>
          item._id === transaction._id ? transaction : item
        )
      }
      else if (transaction.category === 'purchredemp') {
        state.purchRedempTransactions = state.purchRedempTransactions.map(item =>
          item._id === transaction._id ? transaction : item
        )
      }
      else if (transaction.category === 'switch') {
        state.switchTransactions = state.switchTransactions.map(item =>
          item._id === transaction._id ? transaction : item
        )
      }
      state.noteUpdateStatus = 'completed'
    })
    // Used in Details.jsx to save and monitor changes made to fractions(saveFractionChanges) to keep sessionalTransactions in sync
    builder.addCase(saveFractionChanges.pending, (state) => {
      state.error = null;
      state.isLoading = true;
    });
    builder.addCase(saveFractionChanges.rejected, (state, action) => {
      state.error = action.payload;
      state.isLoading = false;
    });
    builder.addCase(saveFractionChanges.fulfilled, (state, action) => {
      state.isLoading = false;
      const transaction = action.payload;
      if (!transaction) return;

      if (transaction.category === 'systematic') {
        state.systematicTransactions = state.systematicTransactions.map(item =>
          item._id === transaction._id ? transaction : item
        );
      } else if (transaction.category === 'purchredemp') {
        state.purchRedempTransactions = state.purchRedempTransactions.map(item =>
          item._id === transaction._id ? transaction : item
        );
      } else if (transaction.category === 'switch') {
        state.switchTransactions = state.switchTransactions.map(item =>
          item._id === transaction._id ? transaction : item
        );
      }
    })
  }
})

export const {
  addTransactionDetail,
  switchAddFraction,
  removeSwitchFraction,
  updateSwitchFractionAmount,
  updateSwitchTransactionDate,
  cancelSwitchFraction,
  unlockTransaction,
  updateSwitchFractionFolio,
  updateSwitchApprovalStatus,
  updateSwitchExecutionDate,
  updateSwitchFractionApprovalStatus,
  resetError,
  resetLinkGenerateStatus,
  resetNoteUpdateStatus,
  resetOrderIdStatus
} = transactionSlice.actions

export default transactionSlice.reducer