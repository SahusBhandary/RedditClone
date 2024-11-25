import React, { useRef } from "react";
import axios from 'axios'

export default function DisplayAddCommentView(props){
    const {setAddCommentViewState, setPostPageView, post, posts, communities, linkFlairs, comments, setComments, setPosts} = props;
    const usernameInputRef = useRef(null);
    const commentInputRef = useRef(null);

    const updateCommentIDs = async (postID, commentID) => {
        const response = await axios.put(`http://localhost:8000/phreddit/post/${postID}/addCommentID`, {
            commentID: commentID
        });
        const updatedPost = response.data;

        setPosts((prevPosts) => {
            return prevPosts.map((prevPost) =>
                prevPost._id === updatedPost._id ? { ...prevPost, ...updatedPost } : prevPost
            );
        });        
    }

    const handleAddCommentOnClick = () => {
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
                await updateCommentIDs(post._id, createdComment._id);
                setAddCommentViewState(false);
                setPostPageView({ ...post, commentIDs: [...post.commentIDs, createdComment._id] });
            }
            triggerCommentRequest(commentInputRef.current.value, usernameInputRef.current.value);
            
        }
    }

    const handleCancelOnClick = () => {
        setAddCommentViewState(false);
        setPostPageView(post);
    }

    return (
        <div className = "addCommentComponent" style = {{margin: "15px", height: "160px", display: "flex", flexDirection: "column", justifyContent: "space-between"}}>
            <div style = {{fontSize: "24px", fontWeight: "bold"}}>Add a Comment</div>
            <div>
                <input style = {{borderRadius: "15px", border: "none", backgroundColor: "#e5ebee", padding: "4px 6px"}} placeholder="Username*" ref={usernameInputRef}></input>
            </div>
            <div>
                <textarea style = {{borderRadius: "15px", border: "none", backgroundColor: "#e5ebee", padding: "4px 6px", height: "60px", width: "300px"}} placeholder="Add a Comment*" ref={commentInputRef}></textarea>
            </div>
            <div>
                <button style = {{borderRadius: "15px", border: "none", backgroundColor: "#e5ebee"}} onClick={handleAddCommentOnClick}>Add Comment</button>
                <button style = {{borderRadius: "15px", border: "none", backgroundColor: "#e5ebee", marginLeft: "5px"}} onClick={handleCancelOnClick}>Cancel</button>
            </div>
        </div>
    )
}