import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
export interface User {
  id: number;
  username: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  image?: string;
  profilePhotoUri?: string | null;
}
export interface UserProfileChanges {
  firstName: string;
  lastName: string;
  email: string;
  profilePhotoUri: string | null;
}
interface AuthState {user:User|null; token:string|null; isAuthenticated:boolean}
const initialState:AuthState={user:null,token:null,isAuthenticated:false};
const slice=createSlice({name:'auth',initialState,reducers:{
 setSession:(state,action:PayloadAction<{user:User;token:string}>)=>{state.user=action.payload.user;state.token=action.payload.token;state.isAuthenticated=true;},
 updateUserProfile:(state,action:PayloadAction<UserProfileChanges>)=>{if(state.user) state.user={...state.user,...action.payload};},
 clearSession:(state)=>{state.user=null;state.token=null;state.isAuthenticated=false;}
}});
export const {setSession,updateUserProfile,clearSession}=slice.actions;
export default slice.reducer;
