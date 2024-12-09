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
            
            setExistingUserState(false);
            setUser(response.data.user);
        }
        catch (error){
            alert("email or password is incorrect");
        }
    }

    return (
        <div className = "existingUserForm" style = {{margin: "10px"}}>
            <div style = {{fontSize: "36px", fontWeight: "bold"}}> Sign In </div>
            <input placeholder = "Email" ref={emailRef} size = "40" style = {{display: "block", margin: "10px 0px", borderRadius: "15px", padding: "6px 12px", border: "none", backgroundColor: "#e5ebee"}} ></input>
            <input placeholder = "Password" ref={passwordRef} type='password' size = "40" style = {{display: "block", margin: "10px 0px", borderRadius: "15px", padding: "6px 12px", border: "none", backgroundColor: "#e5ebee"}}></input>
            <button onClick = {existingUserOnSubmit} style = {{display: "block", margin: "10px 0px", borderRadius: "15px", border: "none", padding: "3px 6px"}}> Sign In </button>
            <button onClick = {cancelOnClick} style = {{borderRadius: "15px", border: "none", padding: "3px 6px"}}> Cancel </button>
        </div>
    );
}