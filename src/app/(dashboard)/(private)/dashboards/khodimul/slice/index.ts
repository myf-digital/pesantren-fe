'use client'

import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

import api from '@/libs/axios'

/* --------------------------
   1. Types
--------------------------- */
export interface InitialState {
  dataKhodimul: []
  dataKepesantrenan: any
  dataLembagaFormal: any
  dataLembagaNonFormal: any
  dataRumahTangga: any
  dataExecutive: any
  dataKepesantrenanLevelTwo: any
  dataFormalLevelTwo: any
  dataNonFormalLevelTwo: any
  dataKeuanganLevelTwo: any
  loading: boolean
}

/* --------------------------
   2. Initial State
--------------------------- */
const initialState: InitialState = {
  dataKhodimul: [],
  dataKepesantrenan: {},
  dataLembagaFormal: {},
  dataLembagaNonFormal: {},
  dataRumahTangga: {},
  dataExecutive: {},
  dataKepesantrenanLevelTwo: {},
  dataFormalLevelTwo: {},
  dataNonFormalLevelTwo: {},
  dataKeuanganLevelTwo: {},
  loading: false
}

/* --------------------------
   3. Async Thunks
--------------------------- */

export const fetchSummaryKhodimul = createAsyncThunk<any, any>(
  'summary-khodimul/fetchAll',
  async (params, thunkAPI) => {
    try {
      const response = await api.get(`/summary-khodimul`, { params })

      return response.data
    } catch (e: any) {
      return thunkAPI.fulfillWithValue(e.response?.data)
    }
  }
)

export const fetchSummaryKepesantrenan = createAsyncThunk<any, any>(
  'summary-kepesantrenan/fetchAll',
  async (params, thunkAPI) => {
    try {
      const response = await api.get(`/summary-kepesantrenan`, { params })

      return response.data
    } catch (e: any) {
      return thunkAPI.fulfillWithValue(e.response?.data)
    }
  }
)

export const fetchSummaryLembagaFormal = createAsyncThunk<any, any>(
  'summary-lembaga-formal/fetchAll',
  async (params, thunkAPI) => {
    try {
      const response = await api.get(`/summary-lembaga-formal`, { params })

      return response.data
    } catch (e: any) {
      return thunkAPI.fulfillWithValue(e.response?.data)
    }
  }
)

export const fetchSummaryLembagaNonFormal = createAsyncThunk<any, any>(
  'summary-lembaga-non-formal/fetchAll',
  async (params, thunkAPI) => {
    try {
      const response = await api.get(`/summary-lembaga-non-formal`, { params })

      return response.data
    } catch (e: any) {
      return thunkAPI.fulfillWithValue(e.response?.data)
    }
  }
)

export const fetchSummaryRumahTangga = createAsyncThunk<any, any>(
  'summary-rumah-tangga/fetchAll',
  async (params, thunkAPI) => {
    try {
      const response = await api.get(`/summary-rumah-tangga`, { params })

      return response.data
    } catch (e: any) {
      return thunkAPI.fulfillWithValue(e.response?.data)
    }
  }
)

export const fetchSummaryExecutive = createAsyncThunk<any, any>(
  'summary-executive/fetchAll',
  async (params, thunkAPI) => {
    try {
      const response = await api.get(`/summary-executive`, { params, signal: thunkAPI.signal })

      return response.data
    } catch (e: any) {
      return thunkAPI.fulfillWithValue(e.response?.data)
    }
  }
)

export const fetchKepesantrenanLevelTwo = createAsyncThunk<any, any>(
  'kepesantrenan-level-two/fetchAll',
  async (params, thunkAPI) => {
    try {
      const response = await api.get(`/kepesantrenan-level-two`, { params, signal: thunkAPI.signal })

      return response.data
    } catch (e: any) {
      return thunkAPI.fulfillWithValue(e.response?.data)
    }
  }
)

export const fetchFormalLevelTwo = createAsyncThunk<any, any>('formal-level-two/fetchAll', async (params, thunkAPI) => {
  try {
    const response = await api.get(`/formal-level-two`, { params, signal: thunkAPI.signal })

    return response.data
  } catch (e: any) {
    return thunkAPI.fulfillWithValue(e.response?.data)
  }
})

export const fetchNonFormalLevelTwo = createAsyncThunk<any, any>(
  'non-formal-level-two/fetchAll',
  async (params, thunkAPI) => {
    try {
      const response = await api.get(`/non-formal-level-two`, { params, signal: thunkAPI.signal })

      return response.data
    } catch (e: any) {
      return thunkAPI.fulfillWithValue(e.response?.data)
    }
  }
)

export const fetchKeuanganLevelTwo = createAsyncThunk(
  'keuangan-level-two/fetchAll',
  async (params: { tanggal?: string; tanggal_mulai?: string; tanggal_selesai?: string }, { signal }) => {
    const response = await api.get('/keuangan-level-two', { params, signal })

    return response.data
  }
)

export const summaryKhodimulSlice = createSlice({
  name: 'khodimul',
  initialState,
  reducers: {
    resetRedux: state => {}
  },
  extraReducers: builder => {
    builder.addCase(fetchSummaryKhodimul.fulfilled, (state, action) => {
      state.dataKhodimul = action.payload.data || []
    })

    builder.addCase(fetchSummaryKepesantrenan.fulfilled, (state, action) => {
      state.dataKepesantrenan = action.payload.data
    })

    builder.addCase(fetchSummaryLembagaFormal.fulfilled, (state, action) => {
      state.dataLembagaFormal = action.payload.data
    })

    builder.addCase(fetchSummaryLembagaNonFormal.fulfilled, (state, action) => {
      state.dataLembagaNonFormal = action.payload.data
    })

    builder.addCase(fetchSummaryRumahTangga.fulfilled, (state, action) => {
      state.dataRumahTangga = action.payload.data
    })

    builder.addCase(fetchSummaryExecutive.fulfilled, (state, action) => {
      state.dataExecutive = action.payload.data
    })

    builder.addCase(fetchKepesantrenanLevelTwo.fulfilled, (state, action) => {
      state.dataKepesantrenanLevelTwo = action.payload.data
    })

    builder.addCase(fetchFormalLevelTwo.fulfilled, (state, action) => {
      state.dataFormalLevelTwo = action.payload.data
    })

    builder.addCase(fetchNonFormalLevelTwo.fulfilled, (state, action) => {
      state.dataNonFormalLevelTwo = action.payload.data
    })

    builder.addCase(fetchKeuanganLevelTwo.fulfilled, (state, action) => {
      state.dataKeuanganLevelTwo = action.payload?.data ?? null
    })

    builder.addMatcher(
      a => a.type.endsWith('/pending'),
      state => {
        state.loading = true
      }
    )
    builder.addMatcher(
      a => a.type.endsWith('/fulfilled') || a.type.endsWith('/rejected'),
      state => {
        state.loading = false
      }
    )
  }
})

export const { resetRedux } = summaryKhodimulSlice.actions
export default summaryKhodimulSlice.reducer
