import { createSlice } from '@reduxjs/toolkit';
import API from '../api';

const userInfoFromStorage = localStorage.getItem('userInfo')
  ? JSON.parse(localStorage.getItem('userInfo'))
  : null;

const initialState = {
  userInfo: userInfoFromStorage,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    authRequest: (state) => {
      state.loading = true;
      state.error = null;
    },
    authSuccess: (state, action) => {
      state.loading = false;
      state.userInfo = action.payload;
      state.error = null;
    },
    authFail: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    logout: (state) => {
      state.userInfo = null;
      state.error = null;
      localStorage.removeItem('userInfo');
    },
  },
});

export const { authRequest, authSuccess, authFail, logout } = authSlice.actions;

// Login Action Thunk
export const login = (email, password) => async (dispatch) => {
  try {
    dispatch(authRequest());
    const { data } = await API.post('/auth/login', { email, password });
    dispatch(authSuccess(data));
    localStorage.setItem('userInfo', JSON.stringify(data));
    return { success: true };
  } catch (error) {
    const errorMsg = error.response && error.response.data.message
      ? error.response.data.message
      : error.message;
    dispatch(authFail(errorMsg));
    return { success: false, error: errorMsg };
  }
};

// Register Action Thunk
export const register = (name, email, password) => async (dispatch) => {
  try {
    dispatch(authRequest());
    const { data } = await API.post('/auth/register', { name, email, password });
    dispatch(authSuccess(data));
    localStorage.setItem('userInfo', JSON.stringify(data));
    return { success: true };
  } catch (error) {
    const errorMsg = error.response && error.response.data.message
      ? error.response.data.message
      : error.message;
    dispatch(authFail(errorMsg));
    return { success: false, error: errorMsg };
  }
};

export default authSlice.reducer;
