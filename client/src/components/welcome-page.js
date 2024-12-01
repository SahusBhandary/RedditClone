import React, { useState, useEffect } from 'react';
import Phreddit from './phreddit.js'
import DisplayNewUser from './new-user.js';
import DisplayExistingUser from './existing-user.js';

export default function DisplayWelcomePage(props) {
    const [newUserState, setNewUserState] = useState(false);
    const [existingUserState, setExistingUserState] = useState(false);
    const [guestUserState, setGuestUserState] = useState(false);

    const [cancelRequestState, setCancelRequestState] = useState(false);

    const guestUserOnClick = () => {
        setGuestUserState(true);
        setNewUserState(false);
        setExistingUserState(false);
    }
    
    const newUserOnClick = () => {
        /* if valid this should return to welcome page */
        setNewUserState(true);
        setGuestUserState(false);
        setExistingUserState(false);
    }
  
    const existingUserOnClick = () => {
        /* if valid this should render phreddit */
        setExistingUserState(true);
        setNewUserState(false);
        setGuestUserState(false);
    }

    /* resets states on cancel button */
    if (cancelRequestState) {
        setCancelRequestState(false);
        setNewUserState(false);
        setExistingUserState(false);
        setGuestUserState(false);
    }

    if (guestUserState) {
        return <Phreddit/>
    }

    if (newUserState) {
        return <DisplayNewUser
            newUserState = {newUserState}
            setNewUserState = {setNewUserState}
            existingUserState = {existingUserState}
            setExistingUserState = {setExistingUserState}
            guestUserState = {guestUserState}
            setGuestUserState = {setGuestUserState}
            cancelRequestState = {cancelRequestState}
            setCancelRequestState = {setCancelRequestState}
        />
    }

    if (existingUserState) {
        return <DisplayExistingUser
            newUserState = {newUserState}
            setNewUserState = {setNewUserState}
            existingUserState = {existingUserState}
            setExistingUserState = {setExistingUserState}
            guestUserState = {guestUserState}
            setGuestUserState = {setGuestUserState}
            cancelRequestState = {cancelRequestState}
            setCancelRequestState = {setCancelRequestState}
        />
    }

    return (
        <>
            <div className = "welcomePageComponent">
                <button id = "newUser" onClick = {newUserOnClick}> Register as a new user </button>
                <button id = "existingUser" onClick = {existingUserOnClick}> Login as existing user </button>
                <button id = "guestUser" onClick = {guestUserOnClick}> Continue as guest user </button>
            </div> 
        </>
    );
}