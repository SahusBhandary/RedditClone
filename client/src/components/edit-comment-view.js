import React, { useRef } from "react";
import axios from 'axios'

export default function EditComment(props){
    const {setEditCommentState, setUserProfileState, setComments, tempComment, BuildThreadedList, comments, posts, setPosts} = props;
    const commentInputRef = useRef(null);

    function GetCommentFromCommentID(commentID){
        const commentArray = comments;
        for(let i = 0; i < commentArray.length; i++){
            if (commentArray[i]._id == commentID){
                return commentArray[i];
            }
        }
    }
    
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

    function findComment(commentID){
        const commentArray = comments;
        for (let i = 0; i < commentArray.length; i++){
          if (commentArray[i]._id == commentID){
            return commentArray[i];
          }
        }
      }

    const GetPostFromComment = (comment) => {

        for (let i = 0; i < posts.length; i++) {
            for (let j = 0; j < posts[i].commentIDs.length; j++){    
                let commentList = BuildThreadedList(findComment(posts[i].commentIDs[j]).commentIDs).filter((comment) => comment != null);
                commentList = commentList.map((comment) => comment._id)
                if (commentList.includes(comment._id) || posts[i].commentIDs[j] === comment._id){
                    return posts[i];
                }
            }   
            
        }
        return null;
    }

    

    const handleDeleteOnClick = async () => {
        let deletedList = BuildThreadedList(tempComment.commentIDs);

        try{
            if (deletedList[0] == null){
                console.log("Running");
                
                let commentedPost = GetPostFromComment(tempComment);
                
                const response = await axios.put(`http://localhost:8000/phreddit/post/${commentedPost._id}/removeCommentFromPost`, {commentId: tempComment._id})
                
                const updatedPost = response.data.post
                setPosts((prevPosts) => {
                    const updatedPosts = prevPosts.map((post) =>
                        post._id === updatedPost._id ? updatedPost : post
                    );
                    return updatedPosts;
                });  
            }
            
        }
        catch (error){
            console.error("Error deleting comments:", error);
        }
        
        deletedList = deletedList.filter((comment)=> comment != null);
        deletedList.unshift(tempComment);
        /* array of comment ids that represent the comments that need to be deleted */
        const deleteIds = deletedList.map((comment) => comment._id);
        console.log("Delete Ids: ",deleteIds);
        

        try {
            if(deletedList[0] != null){
                let updatedComments = [];
                for (let i = deleteIds.length - 1; i >= 0; i--) {
                    for (let j = 0; j < comments.length; j++) {
                        console.log("Comments: ", comments[j]);
                        console.log("Delete Ids: ", deleteIds[i]);
                        
                        
                        if (comments[j].commentIDs.includes(deleteIds[i])) {
                            const response = await axios.put(
                                `http://localhost:8000/phreddit/comment/${comments[j]._id}/removeCommentID`,
                                { commentID: deleteIds[i] }
                            );
                            let deletedComment = response.data.comment;
                            console.log("deleted comment: ", deletedComment);
                            
                            updatedComments.push(deletedComment._id)

                            setComments((prevComments) => prevComments.map((comment) => comment._id === deletedComment._id ? deletedComment : comment));
                            
                        }
                    }
                }
                await Promise.all(
                    deleteIds.map((id) => axios.delete(`http://localhost:8000/phreddit/comment/${id}`))
                );

                let commentedPost = GetPostFromComment(tempComment);
                
                const response = await axios.put(`http://localhost:8000/phreddit/post/${commentedPost._id}/removeCommentFromPost`, {commentId: tempComment._id})
                
                const updatedPost = response.data.post
                setPosts((prevPosts) => {
                    const updatedPosts = prevPosts.map((post) =>
                        post._id === updatedPost._id ? updatedPost : post
                    );
                    return updatedPosts;
                });  

                
                
                
            }
            // Update the state by filtering out deleted comments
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