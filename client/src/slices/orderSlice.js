import { createSlice } from '@reduxjs/toolkit';
import API from '../api';

const initialState = {
  orders: [],
  myOrders: [],
  order: null,
  loading: false,
  error: null,
  success: false,
};

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    orderRequest: (state) => {
      state.loading = true;
      state.error = null;
      state.success = false;
    },
    orderCreateSuccess: (state, action) => {
      state.loading = false;
      state.order = action.payload;
      state.success = true;
    },
    orderDetailsSuccess: (state, action) => {
      state.loading = false;
      state.order = action.payload;
    },
    orderPaySuccess: (state) => {
      state.loading = false;
      state.success = true;
    },
    orderDeliverSuccess: (state) => {
      state.loading = false;
      state.success = true;
    },
    orderListMySuccess: (state, action) => {
      state.loading = false;
      state.myOrders = action.payload;
    },
    orderListAllSuccess: (state, action) => {
      state.loading = false;
      state.orders = action.payload;
    },
    orderFail: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    resetOrderState: (state) => {
      state.success = false;
      state.error = null;
    }
  },
});

export const {
  orderRequest,
  orderCreateSuccess,
  orderDetailsSuccess,
  orderPaySuccess,
  orderDeliverSuccess,
  orderListMySuccess,
  orderListAllSuccess,
  orderFail,
  resetOrderState,
} = orderSlice.actions;

// Create Order Action
export const createOrder = (orderData) => async (dispatch) => {
  try {
    dispatch(orderRequest());
    const { data } = await API.post('/orders', orderData);
    dispatch(orderCreateSuccess(data));
    return { success: true, order: data };
  } catch (error) {
    const errorMsg = error.response && error.response.data.message
      ? error.response.data.message
      : error.message;
    dispatch(orderFail(errorMsg));
    return { success: false, error: errorMsg };
  }
};

// Get Order Details Action
export const getOrderDetails = (id) => async (dispatch) => {
  try {
    dispatch(orderRequest());
    const { data } = await API.get(`/orders/${id}`);
    dispatch(orderDetailsSuccess(data));
  } catch (error) {
    dispatch(
      orderFail(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      )
    );
  }
};

// Pay Order Action
export const payOrder = (orderId, paymentResult = {}) => async (dispatch) => {
  try {
    dispatch(orderRequest());
    const { data } = await API.put(`/orders/${orderId}/pay`, paymentResult);
    dispatch(orderPaySuccess(data));
    return { success: true };
  } catch (error) {
    const errorMsg = error.response && error.response.data.message
      ? error.response.data.message
      : error.message;
    dispatch(orderFail(errorMsg));
    return { success: false, error: errorMsg };
  }
};

// Deliver Order (Admin Only)
export const deliverOrder = (orderId) => async (dispatch) => {
  try {
    dispatch(orderRequest());
    const { data } = await API.put(`/orders/${orderId}/deliver`);
    dispatch(orderDeliverSuccess(data));
    return { success: true };
  } catch (error) {
    const errorMsg = error.response && error.response.data.message
      ? error.response.data.message
      : error.message;
    dispatch(orderFail(errorMsg));
    return { success: false, error: errorMsg };
  }
};

// List Logged In User Orders Action
export const listMyOrders = () => async (dispatch) => {
  try {
    dispatch(orderRequest());
    const { data } = await API.get('/orders/myorders');
    dispatch(orderListMySuccess(data));
  } catch (error) {
    dispatch(
      orderFail(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      )
    );
  }
};

// List All Orders (Admin Only)
export const listAllOrders = () => async (dispatch) => {
  try {
    dispatch(orderRequest());
    const { data } = await API.get('/orders');
    dispatch(orderListAllSuccess(data));
  } catch (error) {
    dispatch(
      orderFail(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      )
    );
  }
};

export default orderSlice.reducer;
// 
