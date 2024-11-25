import { useState } from 'react';
import Phreddit from './phreddit.js'

export default function DisplayWelcomePage(props) {
    const {setGuestUserState} = props
    const guestUserOnClick = () => {
        setGuestUserState(true);
    }

    const newUserOnClick = () => {
        /* if valid this should return to welcome page */
  
    }
  
    const existingUserOnClick = () => {
        /* if valid this should return to home page */
    }


    return (
        <div className = "welcomePageComponent">
            <button id = "newUser" onClick = {newUserOnClick}> Register as a new user </button>
            <button id = "existingUser" onClick = {existingUserOnClick}> Login as existing user </button>
            <button id = "guestUser" onClick = {guestUserOnClick}> Continue as guest user </button>
        </div> 
    );
}