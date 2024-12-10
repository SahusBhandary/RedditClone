import { useRef } from 'react';
import axios from 'axios';

export default function DisplayNewUser(props) {
    const { newUserState, setNewUserState, existingUserState,
        setExistingUserState, guestUserState, setGuestUserState,
        cancelRequestState, setCancelRequestState
    } = props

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
    const newUserOnSubmit = async () => {
        let createdUser = null;
        const specialCharacters = new Set(["_", "-", "&", "'", "*", "!"]);

        const triggerCheckUserRequest = async (email, displayName) => {
            /* send a GET request to check if email or display name has been taken */
            const response = await axios.get("http://localhost:8000/phreddit/checkUser", {
                params: { email, displayName }
            });
            const { emailExists, displayNameExists } = response.data;

            if (emailExists) {
                alert("email is already associated with an user");
                return false;
            }
    
            if (displayNameExists) {
                alert("display name is already taken. please choose another one.");
                return false;
            }
            
            return true;
        }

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

        /* email validation */
        let emailID = emailRef.current.value.substring(0,emailRef.current.value.indexOf("@"));
        let domain = emailRef.current.value.substring(emailRef.current.value.indexOf("@")+1,);

        for (let i of specialCharacters) {
            if (domain.includes(i)) {
                alert("email domain shouldn't include special characters");
                break;
            }
        }
     
        if ((passwordOneRef.current.value).includes(firstNameRef.current.value)) {
            alert("password cannot contain first name");
        } else if ((passwordOneRef.current.value).includes(lastNameRef.current.value)) {
            alert("password cannot contain last name");
        } else if ((passwordOneRef.current.value).includes(displayNameRef.current.value)) {
            alert("password cannot contain display name");
        } else if ((passwordOneRef.current.value).includes(emailID)) {
            alert("password cannot contain email id");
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
            const isValid = await triggerCheckUserRequest(emailRef.current.value, displayNameRef.current.value);
            if (isValid) {
                triggerUserRequest();
                /* upon successful creation of a new user, it should render the welcome page */
                setCancelRequestState(false);
                setNewUserState(false);
                setExistingUserState(false);
                setGuestUserState(false);
            }
        }
    }
    
    return (
        <>
            <div style = {{fontSize: "36px", fontWeight: "bold", marginLeft: "10px"}}> Register a New User </div>
            <div className = "newUserForm">
                <input placeholder = "First Name" ref = {firstNameRef} size = "40"></input>
                <input placeholder = "Last Name" ref = {lastNameRef} size = "40"></input>
                <input placeholder = "Email" ref = {emailRef} size = "40"></input>
                <input placeholder = "Display Name" ref = {displayNameRef} size = "40"></input>
                <input placeholder = "Password" ref = {passwordOneRef} type = "password" size = "40"></input>
                <input placeholder = "Verify Password" ref = {passwordTwoRef} type = "password" size = "40"></input>
            </div>
            <div style = {{marginLeft: "10px"}}>
                <button onClick = {newUserOnSubmit} style = {{display: "block", margin: "10px 0px", borderRadius: "15px", border: "none", padding: "3px 6px"}}> Sign up </button>
                <button onClick = {cancelOnClick} style = {{display: "block", margin: "10px 0px", borderRadius: "15px", border: "none", padding: "3px 6px"}}> Cancel </button>
            </div>
        </>
    );
}