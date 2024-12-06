import React, { useRef } from "react";
import axios from 'axios'

export default function EditComment(props){
    const {setEditCommentState, setUserProfileState, setComments, tempComment, BuildThreadedList, comments} = props;
    const commentInputRef = useRef(null);
    console.log(tempComment);
    console.log(BuildThreadedList(tempComment.commentIDs));
    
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

    const handleDeleteOnClick = async () => {
        let deletedList = BuildThreadedList(tempComment.commentIDs);
        console.log(deletedList);

        try{
            if (deletedList[0] == null){
                console.log("working");
                await axios.put(`http://localhost:8000/phreddit/post/${tempComment._id}/removeCommentFromPost`)
            }
        }
        catch (error){
            console.error("Error deleting comments:", error);
        }
        
        deletedList = deletedList.filter((comment)=> comment != null);
        deletedList.unshift(tempComment);
        const deleteIds = deletedList.map((comment) => comment._id);

        try {
            if(deletedList[0] != null){
                await Promise.all(
                    deleteIds.map((id) => axios.delete(`http://localhost:8000/phreddit/comment/${id}`))
                );
    
                for (let i = 0; i < deleteIds.length; i++){
                    for (let j = 0; j < comments.length; j++){
                        console.log(comments[j].commentIDs);
                        console.log(deleteIds[i]);
                        
                        if (comments[j].commentIDs.includes(deleteIds[i])){
                            console.log("Working");
                            axios.put(`http://localhost:8000/phreddit/comment/${comments[j]._id}/removeCommentID`, {commentID: deleteIds[i]})
                        }
                    }
                }
            }
            

            // Update the state by filtering out deleted comments
            setComments((prevComments) =>
                prevComments.filter((comment) => !deleteIds.includes(comment._id))
            );


            // Optionally, reset the editing state
            setUserProfileState(true);
            setEditCommentState(false);
        } catch (error) {
            console.error("Error deleting comments:", error);
            alert("An error occurred while deleting comments.");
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
                <button style = {{borderRadius: "15px", border: "none", backgroundColor: "#e5ebee", marginLeft: "5px"}} onClick={handleDeleteOnClick}>Delete Comment</button>
                <button style = {{borderRadius: "15px", border: "none", backgroundColor: "#e5ebee", marginLeft: "5px"}} onClick={handleCancelOnClick}>Cancel</button>
            </div>
        </div>
    )
}