import { createSlice } from '@reduxjs/toolkit';
import API from '../api';

const initialState = {
  products: [],
  product: { reviews: [] },
  loading: false,
  error: null,
  success: false,
};

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    productRequest: (state) => {
      state.loading = true;
      state.error = null;
      state.success = false;
    },
    productListSuccess: (state, action) => {
      state.loading = false;
      state.products = action.payload;
    },
    productDetailsSuccess: (state, action) => {
      state.loading = false;
      state.product = action.payload;
    },
    productActionSuccess: (state) => {
      state.loading = false;
      state.success = true;
    },
    productFail: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
  },
});

export const {
  productRequest,
  productListSuccess,
  productDetailsSuccess,
  productActionSuccess,
  productFail,
} = productSlice.actions;

// List Products Action
export const listProducts = (filters = {}) => async (dispatch) => {
  try {
    dispatch(productRequest());
    
    // Build query params
    const { keyword = '', category = '', priceMax = '', sort = '' } = filters;
    let query = `?keyword=${keyword}&category=${category}&priceMax=${priceMax}&sort=${sort}`;
    
    const { data } = await API.get(`/products${query}`);
    dispatch(productListSuccess(data));
  } catch (error) {
    dispatch(
      productFail(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      )
    );
  }
};

// List Single Product Details Action
export const listProductDetails = (id) => async (dispatch) => {
  try {
    dispatch(productRequest());
    const { data } = await API.get(`/products/${id}`);
    dispatch(productDetailsSuccess(data));
  } catch (error) {
    dispatch(
      productFail(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      )
    );
  }
};

// Create Product (Admin Only)
export const createProduct = (productData) => async (dispatch) => {
  try {
    dispatch(productRequest());
    const { data } = await API.post('/products', productData);
    dispatch(productActionSuccess());
    return { success: true, data };
  } catch (error) {
    const errorMsg = error.response && error.response.data.message
      ? error.response.data.message
      : error.message;
    dispatch(productFail(errorMsg));
    return { success: false, error: errorMsg };
  }
};

// Update Product (Admin Only)
export const updateProduct = (id, productData) => async (dispatch) => {
  try {
    dispatch(productRequest());
    const { data } = await API.put(`/products/${id}`, productData);
    dispatch(productActionSuccess());
    return { success: true, data };
  } catch (error) {
    const errorMsg = error.response && error.response.data.message
      ? error.response.data.message
      : error.message;
    dispatch(productFail(errorMsg));
    return { success: false, error: errorMsg };
  }
};

// Delete Product (Admin Only)
export const deleteProduct = (id) => async (dispatch) => {
  try {
    dispatch(productRequest());
    await API.delete(`/products/${id}`);
    dispatch(productActionSuccess());
    return { success: true };
  } catch (error) {
    const errorMsg = error.response && error.response.data.message
      ? error.response.data.message
      : error.message;
    dispatch(productFail(errorMsg));
    return { success: false, error: errorMsg };
  }
};

export default productSlice.reducer;
