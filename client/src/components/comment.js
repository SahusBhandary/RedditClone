import React from "react";
import axios from "axios";

export default function DisplayComment(props){
    const {comment, margin, setReplyViewState, setTempPost, post, setPostPageView, setClickedCommentState, guestUserState, setComments, user, setUsers} = props;
    const handleReplyOnClick = () => {
      if(guestUserState == false){
        setReplyViewState(true);
        setPostPageView(false);
        setTempPost(post);
        setClickedCommentState(comment);
      }
    }

    const upvoteOnClick = async() => {
      const triggerUpvoteCount = async(commentID) => {
        const response = await axios.put(`http://localhost:8000/phreddit/comment/${commentID}/upvoteCount`, {});
        let updatedComment = response.data;
        setComments((prevComments) => 
          prevComments.map((prevComment) => 
            prevComment._id === updatedComment._id ? updatedComment : prevComment
          )
        )
        
        return updatedComment.upvoteCount;
      }
      if (comment.upvoters.includes(user.displayName)){
        alert("Cannot vote on a comment twice")
      }
      else if (comment.commentedBy == user.displayName){
        alert("Cannot vote on your own comment")
      }
      else if (user.reputation >= 50) {
        triggerUpvoteCount(comment._id);
        const addUpvoterResponse = await axios.put(`http://localhost:8000/phreddit/comment/${comment._id}/addUpvoter`, {displayName: user.displayName})
        console.log(addUpvoterResponse);
        
        const updatedComment = addUpvoterResponse.data.comment;
        console.log("Updated Comment: ", updatedComment);
        
        setComments((prevComments) => 
          prevComments.map((prevComment) => 
            prevComment._id === updatedComment._id ? updatedComment : prevComment
          )
        )
        
        const response = await axios.put(`http://localhost:8000/phreddit/user/${comment.commentedBy}/increaseReputation`);
        console.log("Response: ", response);
        
        let updatedUser = response.data;
        console.log("Updated User: ", updatedUser);
        
        setUsers((prevUsers) => prevUsers.map((u) => u._id === updatedUser._id ? updatedUser : u));
        if (comment.downvoters.includes(user.displayName)){
          let response = await axios.put(`http://localhost:8000/phreddit/comment/${comment._id}/removeDownvoter`, {displayName: user.displayName})
          let updatedComment = response.data.comment;
          setComments((prevComments) => 
            prevComments.map((prevComment) => 
              prevComment._id === updatedComment._id ? updatedComment : prevComment
            )
          )
        }
      } else {
        alert("Reputation is too low");
      }
    }

    const downvoteOnClick = async() => {
      const triggerDownvoteCount = async(commentID) => {
        const response = await axios.put(`http://localhost:8000/phreddit/comment/${commentID}/downvoteCount`, {});
        const updatedComment = response.data;
        setComments((prevComments) => 
          prevComments.map((prevComment) => 
            prevComment._id === updatedComment._id ? updatedComment : prevComment
          )
        )
        return updatedComment.downvoteCount;
      }

      if (comment.downvoters.includes(user.displayName)){
        alert("Cannot vote on a comment twice")
      }
      else if (comment.commentedBy == user.displayName){
        alert("Cannot vote on your own comment")
      }
      else if (user.reputation >= 50) {
        triggerDownvoteCount(comment._id);
        console.log("Comment ID: ", comment._id);
        
        const addDownvoterResponse = await axios.put(`http://localhost:8000/phreddit/comment/${comment._id}/addDownvoter`, {displayName: user.displayName})
        console.log(addDownvoterResponse);

        
        const updatedComment = addDownvoterResponse.data.comment;
        console.log("Updated Comment: ", updatedComment);
        
        setComments((prevComments) => 
          prevComments.map((prevComment) => 
            prevComment._id === updatedComment._id ? updatedComment : prevComment
          )
        )
        const response = await axios.put(`http://localhost:8000/phreddit/user/${comment.commentedBy}/decreaseReputation`);
        let updatedUser = response.data;
        setUsers((prevUsers) => prevUsers.map((u) => u._id === updatedUser._id ? updatedUser : u));
        if (comment.upvoters.includes(user.displayName)){
          let response = await axios.put(`http://localhost:8000/phreddit/comment/${comment._id}/removeUpvoter`, {displayName: user.displayName})
          let updatedComment = response.data.comment;
          setComments((prevComments) => 
            prevComments.map((prevComment) => 
              prevComment._id === updatedComment._id ? updatedComment : prevComment
            )
          )
        }
      } else {
        alert("Reputation is too low");
      }
    } 

    function GetTimestamp(date) {
        let timeDifference = new Date().getTime() - date.getTime();
        let timeStamp = 0; 
        let unitOfTime = "";
        if (timeDifference < 86400000) {
          if (timeDifference < 60000) {
            timeStamp = Math.round((timeDifference / 1000)); // seconds
            unitOfTime = "second(s)";
          } else if (timeDifference < 3600000) {
            timeStamp = Math.round((timeDifference / 60000)); // minutes
            unitOfTime = "minute(s)";
          } else {
            timeStamp = Math.round((timeDifference / 3600000)); // hours
            unitOfTime = "hour(s)";
          }
        }
        if (timeDifference > 86400000 && timeDifference < 2629746000) { 
          timeStamp = Math.floor(timeDifference / 86400000); // days
          unitOfTime = "day(s)";
        }
        if (timeDifference > 2629746000 && timeDifference < 31556952000) {
          timeStamp = Math.floor(timeDifference / 2629746000); // months
          unitOfTime = "month(s)";
        }
        if (timeDifference > 31556952000) {
          timeStamp = Math.floor(timeDifference / 31556952000); // years
          unitOfTime = "year(s)";
        }
        return timeStamp + " " + unitOfTime;
    }
    return(
        <div className = "comment" style={{marginLeft:margin}}>
            <div>
                {comment.commentedBy + " · " + GetTimestamp(new Date(comment.commentedDate))}
            </div>
            <div>
                {comment.content}
            </div>
            <div>
                <button style = {{borderRadius: "15px", border: "none", backgroundColor: guestUserState ? "darkgray" : "", marginRight: "2px"}} onClick={handleReplyOnClick}>Reply</button>
                <button style = {{borderRadius: "15px", border: "none", backgroundColor: guestUserState ? "darkgray" : "", marginRight: "2px"}} onClick = {upvoteOnClick}> Upvote: {comment.upvoteCount - comment.downvoteCount} </button>
                <button style = {{borderRadius: "15px", border: "none", backgroundColor: guestUserState ? "darkgray" : "", marginRight: "2px"}} onClick = {downvoteOnClick}> Downvote </button>
            </div>
        </div>
    )
}