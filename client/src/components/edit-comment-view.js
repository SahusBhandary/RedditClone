import React, { useRef } from "react";
import axios from 'axios'

export default function EditComment(props){
    const {setEditCommentState, setUserProfileState, setComments, tempComment} = props;
    const commentInputRef = useRef(null);
    console.log(tempComment);
    

    const handleAddCommentOnClick = () => {
        if (commentInputRef.current.value === "") {
            alert("Comment cannot be empty");
        } else if (commentInputRef.current.value.length > 500) {
            alert("Comment cannot be longer than 500 characters");
        } else {
            const triggerCommentRequest = async (commentInputRef) => {
                const response = await axios.put(`http://localhost:8000/phreddit/comment/${tempComment._id}/updateComment`, {
                    content : commentInputRef,
                });
                const createdComment = response.data;
                setComments((prevComments) => 
                    prevComments.map((prevComment) => 
                        prevComment._id === createdComment._id ? createdComment : prevComment
                    )
                )
            }
            triggerCommentRequest(commentInputRef.current.value);
            setUserProfileState(true);
            setEditCommentState(false);
            
        }
    }

    const handleCancelOnClick = () => {
        setUserProfileState(true);
        setEditCommentState(false);
    }

    return (
        <div className = "addCommentComponent" style = {{margin: "15px", height: "160px", display: "flex", flexDirection: "column", justifyContent: "space-between"}}>
            <div style = {{fontSize: "24px", fontWeight: "bold"}}>Edit Comment</div>
            <div>
                <textarea style = {{borderRadius: "15px", border: "none", backgroundColor: "#e5ebee", padding: "4px 6px", height: "60px", width: "300px"}} placeholder="Add a Comment*" ref={commentInputRef} defaultValue={tempComment.content}></textarea>
            </div>
            <div>
                <button style = {{borderRadius: "15px", border: "none", backgroundColor: "#e5ebee"}} onClick={handleAddCommentOnClick}>Edit Comment</button>
                <button style = {{borderRadius: "15px", border: "none", backgroundColor: "#e5ebee", marginLeft: "5px"}} onClick={handleCancelOnClick}>Cancel</button>
            </div>
        </div>
    )
}