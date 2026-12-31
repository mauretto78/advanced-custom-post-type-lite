import {createAsyncThunk, createSlice} from '@reduxjs/toolkit';
import {wpAjaxRequest} from "../utils/ajax";

/**
 * A thunk calling a WordPress AJAX action. When the request fails, the
 * message of the error is the payload of the rejected action.
 *
 * @param {string} type      Prefix of the Redux action types
 * @param {string} action    Name of the AJAX action
 * @param {function} toData  Builds the request data from the thunk argument
 */
export const createAjaxThunk = (type, action, toData = (arg) => arg) => createAsyncThunk(
    type,
    async (arg, {rejectWithValue}) => {
        const data = toData(arg);

        try {
            return await wpAjaxRequest(action, data);
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

// `toData` functions shared by the slices
export const optionalData = (meta) => meta || {};
export const idData = (id) => ({id});

/**
 * State of a request that reads data: {loading, error, data}
 *
 * @param {function} thunk
 * @param {function} emptyData          Returns the value of `data` when there is none (a new one each time)
 * @param {boolean} keepDataWhileLoading  Keep the previous `data` until the new one arrives
 */
export const createFetchSlice = (thunk, {emptyData = () => [], keepDataWhileLoading = false} = {}) => createSlice({
    name: thunk.typePrefix,
    initialState: {
        loading: false,
        error: null,
        data: emptyData(),
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(thunk.pending, (state) => {
                state.loading = true;

                if(!keepDataWhileLoading){
                    state.data = emptyData();
                }

                state.error = null;
            })
            .addCase(thunk.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload;
                state.error = null;
            })
            .addCase(thunk.rejected, (state, action) => {
                state.loading = false;
                state.data = emptyData();
                state.error = action.payload;
            });
    }
});

/**
 * State of a request that changes something (save, delete, ...): {loading, success, error}.
 * The response is only available to the caller of the thunk.
 *
 * @param {function} thunk
 */
export const createCommandSlice = (thunk) => createSlice({
    name: thunk.typePrefix,
    initialState: {
        loading: false,
        success: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(thunk.pending, (state) => {
                state.loading = true;
                state.success = false;
                state.error = null;
            })
            .addCase(thunk.fulfilled, (state) => {
                state.loading = false;
                state.success = true;
                state.error = null;
            })
            .addCase(thunk.rejected, (state, action) => {
                state.loading = false;
                state.success = false;
                state.error = action.payload;
            });
    }
});
