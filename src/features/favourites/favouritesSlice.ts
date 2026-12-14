import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
interface FavouritesState { codes:string[] }
const initialState:FavouritesState={codes:[]};
const slice=createSlice({name:'favourites',initialState,reducers:{
 toggleFavourite:(state,action:PayloadAction<string>)=>{const code=action.payload; state.codes=state.codes.includes(code)?state.codes.filter(x=>x!==code):[...state.codes,code];},
 setFavourites:(state,action:PayloadAction<string[]>)=>{state.codes=[...new Set(action.payload.filter(code=>typeof code==='string'&&code.length>0))];},
 clearFavourites:(state)=>{state.codes=[];}
}});
export const {toggleFavourite,setFavourites,clearFavourites}=slice.actions;
export default slice.reducer;
