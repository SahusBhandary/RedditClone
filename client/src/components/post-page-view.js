import React from "react";
import DisplayComment from "./comment";

export function DisplayComments (props){
    let {commentID, setReplyViewState, setTempPost, post, setPostPageView, setClickedCommentState, comments,
        BuildThreadedList, user, guestUserState, setPosts, updatedPost, setComments, setUsers} = props

    const commentArray = []
    
    function GetCommentFromCommentID(commentID){
        const commentArray = comments;
        for(let i = 0; i < commentArray.length; i++){
            if (commentArray[i]._id == commentID){
                return commentArray[i];
            }
        }
    }
    const rootComment = GetCommentFromCommentID(commentID);
    commentArray.push(rootComment);
    const testList = BuildThreadedList(rootComment.commentIDs);
    testList.map((comment) => {commentArray.push(comment)});
    let margin = 0;
    let parentMargin = 20;
    
    return (
        <div>
            <div>
                {commentArray.map((comment, index) => {
                    // Increment margin only if the comment is valid
                    if (index > 0 && commentArray[index-1] != null && comment) margin += 20;
                    else if (comment == null) margin -= 20;

                    // if (index == 0) {
                    //     margin = parentMargin;
                    // } else if (comment == null && index != commentArray[commentArray.length - 1]) {
                    //     parentMargin = commentArray[index + 1];
                    //     margin = parentMargin;
                    // }
                    return (
                        comment && (
                            <DisplayComment
                                margin={`${margin}px`} // Ensure margin is a valid CSS value
                                comment={comment}
                                key={index}
                                setReplyViewState={setReplyViewState}
                                post = {post}
                                setPostPageView = {setPostPageView}
                                setTempPost={setTempPost}
                                setClickedCommentState={setClickedCommentState}
                                guestUserState = {guestUserState}
                                setPosts = {setPosts}
                                updatedPost = {updatedPost}
                                setComments = {setComments}
                                user = {user}
                                setUsers = {setUsers}
                            />
                        )
                    );
                })}
            </div>
        </div>
    )
}
export default function DisplayPostPageView (props){

/* A function that takes in an arbitrary array and displays posts in a div */
    const {setReplyViewState, setPostPageView, setAddCommentViewState, post, setTempPost, setClickedCommentState,
        communities, posts, linkFlairs, comments, BuildThreadedList, user, guestUserState, setPosts, updatedPost,
        setComments, createdComment, setUsers} = props;

    function sortByActiveComment(commentArray){
        return (commentArray.sort((a, b) => a.commentedDate - b.commentedDate).reverse());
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

    function GetLinkFlairFromID(linkFlairID){
        for (let i = 0; i < linkFlairs.length; i++){
            if (linkFlairID === linkFlairs[i]._id){ 
                return linkFlairs[i];
            }
        }
    }

    function GetCommunityFromPost(post){
        let postID = post._id;
        const communityArray = communities;
        for (let i = 0; i < communityArray.length; i++){
            if (communityArray[i].postIDs.includes(postID)){
                return communityArray[i];
            }
        }
    }
    let community = GetCommunityFromPost(post).name;
    let timeStamp = GetTimestamp(new Date(post.postedDate));
    let username = post.postedBy;
    let title = post.title;
    let linkFlair = post.linkFlairID ? (GetLinkFlairFromID(post.linkFlairID)).content : "";
    let content = post.content;
    let views = post.views;
    let threadedList = BuildThreadedList(post.commentIDs);
    let commentList = threadedList.filter((comment) => comment);
    let commentCount = commentList.length;
    
    const handleCommentButtonOnClick = () => {
        if (guestUserState == false){
            setTempPost(post);
            setAddCommentViewState(true);
            setPostPageView(false);
        }
        
    }

    return(
        <div className = "postPageView" style = {{margin: "10px", width: "100%"}}>
            <div style = {{color: "grey"}}>{community + " · " + timeStamp}</div>
            <div style = {{color: "grey"}}>{username}</div>
            <div style = {{fontSize: "24px", fontWeight: "bold" }}>{title}</div>
            <div style = {{marginTop: "5px"}}>{linkFlair}</div>
            <div style = {{marginTop: "20px"}}>{content}</div>
            <div style = {{display: "flex", justifyContent: "space-between", margin: "5px"}}>
                <button style = {{borderRadius: "15px", border: "None", backgroundColor: guestUserState ? "darkgray" : ""}} onClick={handleCommentButtonOnClick}> Add Comment </button>
                <div style = {{display: "inline-block"}}> Views: {views} Comments: {commentCount} Upvote Count: {post.upvoteCount - post.downvoteCount}</div>
            </div>
            <div style = {{borderBottom: "1px solid black"}}> </div>
            <div>
                {post.commentIDs.map((commentID, index) => {
                    return <DisplayComments
                        user={user}
                        setClickedCommentState={setClickedCommentState}
                        setTempPost={setTempPost} post={post}
                        setPostPageView={setPostPageView}
                        setReplyViewState={setReplyViewState}
                        commentID={commentID}
                        key={index}
                        comments={comments}
                        BuildThreadedList={BuildThreadedList}
                        guestUserState={guestUserState}
                        setPosts = {setPosts}
                        updatedPost = {updatedPost}
                        setComments = {setComments}
                        setUsers = {setUsers}
                    />
                })}
            </div>
        </div>
    )
}