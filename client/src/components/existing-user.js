import { useRef } from 'react';
import axios from 'axios';
import Phreddit from './phreddit';
export default function DisplayExistingUser(props) {
    axios.defaults.withCredentials = true;
    const { cancelRequestState, setCancelRequestState, setExistingUserState, setUser, user, setLogOutState } = props

    const emailRef = useRef(null);
    const passwordRef = useRef(null);

    const cancelOnClick = () => {
        setCancelRequestState(true);
    }

    const existingUserOnSubmit = async () => {
        setLogOutState(false);
        try{
            const response = await axios.get('http://localhost:8000/phreddit/login', {
                params: {
                    email: emailRef.current.value,
                    password: passwordRef.current.value,
                }
            })
            console.log(response.data.user);
            
            setExistingUserState(false);
            setUser(response.data.user);
        }
        catch (error){
            console.log(error);
            alert("email or password is incorrect");
        }
    }

    return (
        <div className = "existingUserForm">
            <input placeholder = "Email" ref={emailRef}></input>
            <input placeholder = "Password" ref={passwordRef} type='password'></input>
            <button onClick = {existingUserOnSubmit}> Sign In </button>
            <button onClick = {cancelOnClick}> Cancel </button>
        </div>
    );
}