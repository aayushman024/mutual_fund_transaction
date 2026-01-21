import { createAsyncThunk } from "@reduxjs/toolkit";
import { reconcileStatusMap } from "../../utils/map";

export const getFilteredTransactions = createAsyncThunk('allTransactions/getFilteredTransactions', 
  async ({filters, page, items, signal}, {rejectWithValue}) => {
    let query = new URLSearchParams()
    query.append('page', page || 1)
    query.append('items', items || 10)
    if(filters.sort) {query.append('sort', filters.sort)}

    for(const [key, value] of Object.entries(filters)) {
      if(key === 'reconcileStatus' && value?.length) {
        value.forEach(item => query.append(key, reconcileStatusMap[item]))
      }
      else if(Array.isArray(value) && key !== 'sort') {
        value.forEach(item => query.append(key, item))
      }
      else if(value && key !== 'sort') {query.append(key, value)}
    }

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/ops-dash/filtered-transactions?${query}`, {signal})
      const resData = await response.json()
  
      if(!response.ok) {
        throw new Error(resData.error || "Internal server error while fetching transactions!")
      }
  
      return resData.data 
    } catch (error) {
      if(error.name === 'AbortError') {
        return
      }
      return rejectWithValue(error.message)
    }
  }
)

// to get the data in Transaction History TH tab as per the opsExecution date i.e validated at field date
export const getfilteredHistoryTransactions = createAsyncThunk('allTransactions/getfilteredHistoryTransactions', 
  async ({filters, page, items, signal}, {rejectWithValue}) => {
    let query = new URLSearchParams()
    query.append('page', page || 1)
    query.append('items', items || 10)
    if(filters.sort) {query.append('sort', filters.sort)}

    for(const [key, value] of Object.entries(filters)) {
      if(key === 'reconcileStatus' && value?.length) {
        value.forEach(item => query.append(key, reconcileStatusMap[item]))
      }
      else if(Array.isArray(value) && key !== 'sort') {
        value.forEach(item => query.append(key, item))
      }
      else if(value && key !== 'sort') {query.append(key, value)}
    }

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/ops-dash/filtered-history-trans?${query}`, {signal})
      const resData = await response.json()
  
      if(!response.ok) {
        throw new Error(resData.error || "Internal server error while fetching transactions!")
      }
  
      return resData.data 
    } catch (error) {
      if(error.name === 'AbortError') {
        return
      }
      return rejectWithValue(error.message)
    }
  }
)

export const getAllSMNames = createAsyncThunk('allTransactions/getAllSMNames',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/ops-dash/get-sm-names`);
      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.error || 'Internal server error while fetching SM names!');
      }
      
      return resData.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Fetch RM Names from Transaction and Zoho People and build a combined list
export const getCombinedRMNames = createAsyncThunk('allTransactions/getCombinedRMNames',
  async (_, { rejectWithValue }) => {
    try {
      const [transactionsRes, zohoRes] = await Promise.all([
        fetch(`${import.meta.env.VITE_API_URL}/api/ops-dash/get-rm-names`),
        fetch(`${import.meta.env.VITE_API_URL}/auth/zoho/fetchRelationshipManager`, {
          credentials: 'include',
        })
      ]);

      const transactionsData = await transactionsRes.json();
      const zohoData = await zohoRes.json();

      if (!transactionsRes.ok) {
        throw new Error(transactionsData.error || 'Error fetching RM names from transactions');
      }
      if (!zohoRes.ok) {
        throw new Error(zohoData.error || 'Error fetching RM names from Zoho');
      }

      const combined = [...(transactionsData.data || []), ...(zohoData.data || [])];

      // console.log("Combined list from Zoho and Txn: ==> ", combined); // debug

      const uniqueNames = combined.filter((name, index, arr) => {
        if (typeof name !== 'string' || !name.trim()) return false;
        const lowerName = name.toLowerCase().trim();
        return !arr
          .slice(0, index)
          .some(prev => typeof prev === 'string' && prev.toLowerCase().includes(lowerName));
      }).map(name => name.trim()).sort();

      return uniqueNames;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

