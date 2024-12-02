import { useRef } from 'react';
import axios from 'axios';
export default function DisplayNewUser(props) {
    const { newUserState, setNewUserState, existingUserState, setExistingUserState, guestUserState, setGuestUserState, cancelRequestState, setCancelRequestState } = props

    const firstNameRef = useRef(null);
    const lastNameRef = useRef(null);
    const emailRef = useRef(null);
    const displayNameRef = useRef(null);
    const passwordOneRef = useRef(null);
    const passwordTwoRef = useRef(null);

    const cancelOnClick = () => {
        setCancelRequestState(true);
    }

    /* if valid it should create a new user object and insert into database */
    const newUserOnSubmit = () => {
        let createdUser = null;
        const triggerUserRequest = async () => {
            /* send a POST request to create a new user */
            const response = await axios.post("http://localhost:8000/phreddit/register", {
                firstName: firstNameRef.current.value,
                lastName: lastNameRef.current.value,
                email: emailRef.current.value,
                displayName: displayNameRef.current.value,
                password: passwordOneRef.current.value,
            });
            createdUser = response.data;
        }

        if (passwordOneRef.current.value != passwordTwoRef.current.value) {
            alert("passwords don't match!");
        } else if (firstNameRef.current.value === "") {
            alert("first name cannot be empty");
        } else if (lastNameRef.current.value === "") {
            alert("last name cannot be empty");
        } else if (emailRef.current.value === "") {
            alert("email cannot be empty");
        } else if (displayNameRef.current.value === "") {
            alert("display name cannot be empty");
        } else if (passwordOneRef.current.value === "") {
            alert("password cannot be empty");
        } else if (passwordTwoRef.current.value === "") {
            alert("retype the password to confirm");
        } else {
            triggerUserRequest();
            /* upon successful creation of a new user, it should render the welcome page */
            setCancelRequestState(false);
            setNewUserState(false);
            setExistingUserState(false);
            setGuestUserState(false);
        }
    }

    return (
        <div className = "newUserForm">
            <input placeholder = "First Name" ref = {firstNameRef}></input>
            <input placeholder = "Last Name" ref = {lastNameRef}></input>
            <input placeholder = "Email" ref = {emailRef}></input>
            <input placeholder = "Display Name" ref = {displayNameRef}></input>
            <input placeholder = "Password" ref = {passwordOneRef} type = "password"></input>
            <input placeholder = "Verify Password" ref = {passwordTwoRef} type = "password"></input>
            <button onClick = {newUserOnSubmit}> Sign up </button>
            <button onClick = {cancelOnClick}> Cancel </button>
        </div>
    );
}