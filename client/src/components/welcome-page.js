import React, { useState, useEffect } from 'react';
import Phreddit from './phreddit.js'
import DisplayNewUser from './new-user.js';
import DisplayExistingUser from './existing-user.js';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
axios.defaults.withCredentials = true;

export default function DisplayWelcomePage(props) {
    const [newUserState, setNewUserState] = useState(false);
    const [existingUserState, setExistingUserState] = useState(false);
    const [guestUserState, setGuestUserState] = useState(false);
    const [user, setUser] = useState(null);
    const [cancelRequestState, setCancelRequestState] = useState(false);
    const [logOutState, setLogOutState] = useState(true);
    const [isLoading, setIsLoading] = useState(true); 


    useEffect(() => {
        const fetchUser = async () => {
            try{
                const tokenResponse = await axios.get('http://localhost:8000/phreddit/getUserCookie', {
                    withCredentials: true,
                });
                
                if (tokenResponse?.data){
    
                    const user = jwtDecode(tokenResponse.data);
                    if (user != ""){
                        setUser(user.user);
                        setLogOutState(false);
                    }
                }
            }
            catch(error){
                console.log("Error fetching data: ", error);
            }
            finally{
                setIsLoading(false);
            }
        }
        fetchUser();
        
    }, [])


    if (isLoading ) {
        return <div>Loading...</div>; 
    }

    const guestUserOnClick = () => {
        setLogOutState(false);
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
        return <Phreddit 
            setCancelRequestState={setCancelRequestState}
            user={user}
            guestUserState = {guestUserState}
            logOutState = {logOutState}
            setLogOutState = {setLogOutState}
            setUser = {setUser}
        />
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
            user = {user}
            setUser = {setUser}
            setLogOutState = {setLogOutState}
        />
    }

    if (user){
        return <Phreddit 
            user={user}
            guestUserState = {guestUserState}
            setCancelRequestState={setCancelRequestState}
            logOutState = {logOutState}
            setLogOutState = {setLogOutState}
            setUser = {setUser}
        />
    }

    // if (logOutState == false) {
    //     setCancelRequestState(false);
    //     setNewUserState(false);
    //     setExistingUserState(false);
    //     setGuestUserState(false); 
    // }

    return (
        <div className = "welcomePageComponent" >
            <div className = "welcomeForm" style = {{flexDirection: "column", justifyContent: "center"}}>
                <div style = {{fontWeight: "bold", fontSize: "72px", display: "flex", justifyContent: "center"}}> Welcome to Phreddit </div>
                <div style={{display:"flex", width:"100%", justifyContent:"center"}}>
                    <div style = {{width: "25%", display: "flex", flexDirection: "column", justfiyContent: "center"}}>
                        <button id = "newUser" onClick = {newUserOnClick}> Register as a new user </button>
                        <button id = "existingUser" onClick = {existingUserOnClick}> Login as existing user </button>
                        <button id = "guestUser" onClick = {guestUserOnClick}> Continue as guest user </button>
                    </div>
                </div>
            </div> 
        </div>
    );
}