export default function DisplayExistingUser(props) {
    const { cancelRequestState, setCancelRequestState } = props

    const cancelOnClick = () => {
        setCancelRequestState(true);
    }

    return (
        <div className = "existingUserForm">
            <input placeholder = "Email"></input>
            <input placeholder = "Password"></input>
            <button> Sign In </button>
            <button onClick = {cancelOnClick}> Cancel </button>
        </div>
    );
}