import React, { useRef } from "react";
import axios from "axios";

export default function DisplayAddReplyView(props){
    const {setReplyViewState, setPostPageView, post, clickedComment, comments, setComments} = props;
    const usernameInputRef = useRef(null);
    const commentInputRef = useRef(null);

    const updateCommentIDs = async (commentID, createdCommentID) => {
        const response = await axios.put(`http://localhost:8000/phreddit/comment/${commentID}/addNewCommentID`, {
            commentID: createdCommentID
        });
        const updatedComment = response.data;
        setComments((prevComments) => 
            prevComments.map((prevComment) => 
                prevComment._id === updatedComment._id ? updatedComment : prevComment
            )
        )
    }

    const handleReplyOnClick = () => {
        if (usernameInputRef.current.value === "") {
            alert("Username cannot be empty");
        } else if (commentInputRef.current.value === "") {
            alert("Comment cannot be empty");
        } else if (commentInputRef.current.value.length > 500) {
            alert("Comment cannot be longer than 500 characters");
        } else {
            const triggerCommentRequest = async (commentInputRef, usernameInputRef) => {
                const response = await axios.post('http://localhost:8000/phreddit/comment', {
                    content : commentInputRef,
                    commentedBy : usernameInputRef,
                });
                const createdComment = response.data;
                setComments((prevComments) => [...prevComments, createdComment])
                await updateCommentIDs(clickedComment._id, createdComment._id);
                setReplyViewState(false);
                setPostPageView(post);
            }
            triggerCommentRequest(commentInputRef.current.value, usernameInputRef.current.value);
            
        }
    }

    const handleCancelOnClick = () => {
        setReplyViewState(false);
        setPostPageView(post);
    }


    return (
        <div className = "addReplyComponent" style = {{margin: "15px", height: "160px", display: "flex", flexDirection: "column", justifyContent: "space-between"}}>
            <div style = {{fontSize: "24px", fontWeight: "bold"}}>Add a Reply</div>
            <div>
                <input style = {{borderRadius: "15px", border: "none", backgroundColor: "#e5ebee", padding: "4px 6px"}} placeholder="Username*" ref={usernameInputRef}></input>
            </div>
            <div>
                <textarea style = {{borderRadius: "15px", border: "none", backgroundColor: "#e5ebee", padding: "4px 6px", height: "60px", width: "300px"}} placeholder="Add a Comment*" ref={commentInputRef}></textarea>
            </div>
            <div>
                <button style = {{borderRadius: "15px", border: "none", backgroundColor: "#e5ebee"}} onClick={handleReplyOnClick}>Add Comment</button>
                <button style = {{borderRadius: "15px", border: "none", backgroundColor: "#e5ebee", marginLeft: "5px"}} onClick={handleCancelOnClick}>Cancel</button>
            </div>
        </div>
    )
}