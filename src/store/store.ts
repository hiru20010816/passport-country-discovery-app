import {configureStore} from '@reduxjs/toolkit';
import {countriesApi} from '../api/countriesApi';
import authReducer from '../features/auth/authSlice';
import favouritesReducer from '../features/favourites/favouritesSlice';
export const store=configureStore({reducer:{auth:authReducer,favourites:favouritesReducer,[countriesApi.reducerPath]:countriesApi.reducer},middleware:(gDM)=>gDM().concat(countriesApi.middleware)});
export type RootState=ReturnType<typeof store.getState>;
export type AppDispatch=typeof store.dispatch;
