//store cart items
//track restaurant info
//handleloading errors
//update cart when user adds/remove items
//store delivery details

import {createSlice} from "@reduxjs/toolkit"

//Initial 

const initialState ={
    cartItems: [],
    restaurant: {},
    loading: false,
    error:null
};

const cartSlice = createSlice({
    name:"cart",
    initialState,
    reducers:{
        cartRequest: (state) =>{
            state.loading= true;
        },
        cartSuccess:(state,action)=>{
            state.loading = false;
            state.error = null;
            state.cartItems = action.payload?.items || [];
            state.restaurant = action.payload?.restaurant || {}
        },
        cartFail:(state,action)=>{
            state.loading= false;
            state.error = action.payload
        },

        updateCartSuccess:(state,action)=>{
            console.log("REDUX PAYLOAD", action.payload);
            state.loading = false;
            state.error = null;
            state.cartItems = action.payload?.items || []
            state.restaurant = action.payload?.restaurant || state.restaurant
        },
        removeCartSuccess:(state,action)=>{
             state.loading = false;
             state.error = null;
             state.cartItems=action.payload?.cart?.items || [];
        },
        clearCart:(state) =>{
            state.cartItems =[];
        },
        clearErrors:(state) =>{
            state.error = null;
        },
        saveDeliveryInfo: (state,action) =>{
            state.deliveryInfo = action.payload
        }
    }
})

export const {
    cartRequest,
    cartSuccess,
    cartFail,
    updateCartSuccess,
    removeCartSuccess,
    clearCart,
    clearErrors,
    saveDeliveryInfo
} = cartSlice.actions;

export default cartSlice.reducer
