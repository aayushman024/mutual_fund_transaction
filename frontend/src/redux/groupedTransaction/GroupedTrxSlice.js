import {createSlice} from '@reduxjs/toolkit'
import { getGroupedTransactions, setServiceManager } from './GroupedTrxAction'

const initialState = {
  data: [],
  error: null,
  isLoading: false,
  assignStatus: 'idle', // pending | failed | completed
  showAllDateTrans: false
}
const groupedTrxSlice = createSlice({
  name: 'groupedTransactions',
  initialState,
  reducers: {
    resetGroupedTransanction: (state) => initialState,
    resetError: (state) => {state.error = null},
    resetAssignStatus: (state) => {state.assignStatus = 'idle'},
    setshowAllDateTrans: (state, action) => {
      state.showAllDateTrans = action.payload;
    },
    // new reducer to update state directly from socket
    addTransaction: (state, action) => {
      const newTx = action.payload;
      const transactions = Array.isArray(newTx) ? newTx : [newTx];

      transactions.forEach((newTx) => {
        // console.log("📡 [Socket] New transaction received:", newTx);
        // Try to find an existing group by familyHead
        const existing = state.data.find(
          (item) => item.familyHead === newTx.familyHead);

        if (existing) {
          // Update counters
          existing.count += 1;
          existing.totalPending += 1;
          // mark as unopened when a new tx comes in
          existing.unopened = true;

          // Update breakdowns if available
          if (newTx.systematicData?.length) existing.sysPending += 1;
          if (newTx.purchRedempData?.length) existing.purchRedempPending += 1;
          if (newTx.switchData?.length) existing.switchPending += 1;

          // Update createdAt if this tx is newer
          if (!existing.createdAt || new Date(newTx.transactionPreference) > new Date(existing.createdAt)) {
            existing.createdAt = newTx.transactionPreference;
          }

          // Remove from old position
          state.data = state.data.filter((item) => item.familyHead !== newTx.familyHead);
          // Re-insert at top
          state.data.unshift(existing);
        } else {
          // Create a new group entry
          const newGroup = {
            _id: newTx._id, // if backend sends one
            familyHead: newTx.familyHead,
            relationshipManager: newTx.relationshipManager,
            serviceManager: newTx.serviceManager || null,
            count: 1,
            totalPending: 1,
            sysPending: newTx.systematicData?.length ? 1 : 0,
            purchRedempPending: newTx.purchRedempData?.length ? 1 : 0,
            switchPending: newTx.switchData?.length ? 1 : 0,
            createdAt: newTx.transactionPreference,
            // 👇 keep unopened flag from frontend
            unopened: newTx.unopened || false,
          };
          // console.log("   🔹 New Group Data:", newGroup);
          state.data.unshift(newGroup);
        }
      })
      // console.log("✅ State updated successfully for new transaction.\n");
    },
  },
  extraReducers(builder) {
    builder.addCase(getGroupedTransactions.pending, (state) => {
      state.isLoading = true
      state.error = null
    })
    builder.addCase(getGroupedTransactions.rejected, (state, action) => {
      state.isLoading = false
      state.error = action.payload
    })
    builder.addCase(getGroupedTransactions.fulfilled, (state, action) => {
      state.isLoading = false
      state.error = null
      state.data = action.payload
    })

    builder.addCase(setServiceManager.pending, (state) => {
      state.assignStatus = 'pending'
      state.error = null
    })
    builder.addCase(setServiceManager.rejected, (state, action) => {
      state.assignStatus = 'failed'
      state.error = action.payload
    })
    builder.addCase(setServiceManager.fulfilled, (state, action) => {
      state.assignStatus = 'completed'
      state.error = null
      const {serviceManager, _id} = action.payload
      state.data = state.data.map(item => {
        if(item._id === _id) {
          item.serviceManager = serviceManager
        }
        return item
      })
    })
  }
})

export const { resetAssignStatus, resetError, setshowAllDateTrans, addTransaction } = groupedTrxSlice.actions
export default groupedTrxSlice.reducer