import React from "react";
import axios from "axios";

export default function DisplayComment(props){
    const {comment, margin, setReplyViewState, setTempPost, post, setPostPageView, setClickedCommentState, guestUserState, setComments, user} = props;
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
        const updatedComment = response.data;
        setComments((prevComments) => 
          prevComments.map((prevComment) => 
            prevComment._id === updatedComment._id ? updatedComment : prevComment
          )
        )
        return updatedComment.upvoteCount;
      }

      if (user.reputation >= 50) {
        triggerUpvoteCount(comment._id);
        const response = await axios.put(`http://localhost:8000/phreddit/user/${comment.commentedBy}/increaseReputation`);
      } else {
        alert("reputation is too low");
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

      if (user.reputation >= 50) {
        triggerDownvoteCount(comment._id);
        const response = await axios.put(`http://localhost:8000/phreddit/user/${comment.commentedBy}/decreaseReputation`);
      } else {
        alert("reputation is too low");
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