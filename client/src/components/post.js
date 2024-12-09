import React from "react";
import { useState, useEffect } from "react";
import axios from "axios";

export default function Post(props){
    const {post, handlePostOnClick, displayCommunityName = true, posts, comments, linkFlairs, communities,
        BuildThreadedList, threadedList, setThreadedList, incrementUpvoteCount, incrementDownvoteCount, user, setPosts,
        setUsers
    } = props;

    const [commentCount, setCommentCount] = useState(0);
    /*
        Input: Post object
        Output: Returns the commmunity object that post object belongs to.
    */
    function GetCommunityFromPost(post){        
        let postID = post._id;
        
        const communityArray = communities;
        for (let i = 0; i < communityArray.length; i++){
            for (let j = 0; j < communityArray[i].postIDs.length; j++){
                if (communityArray[i].postIDs[j] == (postID)){
                    return communityArray[i];
                }
            }
        }
        return "";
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
    /*
    Input: Link Flair ID
    Return: Link Flair Object matching that ID
    */
    function GetLinkFlairFromID(linkFlairID){
        for (let i = 0; i < linkFlairs.length; i++){
            if (linkFlairID === linkFlairs[i]._id){
                return linkFlairs[i];
            }
        }
    }    
    let community = GetCommunityFromPost(post);
    

    let communityName = community.name;
    communityName = community ? community.name : "Unknown Community";
    let username = post.postedBy;
    let date = GetTimestamp(new Date(post.postedDate));
    
    let title = post.title;
    let linkFlair = post.linkFlairID ? (GetLinkFlairFromID(post.linkFlairID)).content : "";
    let content = post.content;
    let filteredContent = post.content.substring(0, 80);
    let views = post.views;
    const fetchData = async () => {
        let response = await BuildThreadedList(post.commentIDs);
        let commentList = response.filter((comment) => comment);
        setCommentCount(commentList.length);
    };
    fetchData();

    let upvoteCount = post.upvoteCount;
    const upvoteOnClick = async (post) => {  
        
        if (post.upvoters.includes(user.displayName)){
            alert("Cannot vote on a post twice!")
        }
        else if (user.displayName == post.postedBy){
            alert("Cannot vote on your own post")
        }
        else if (user.reputation >= 50){
            upvoteCount = await incrementUpvoteCount(post._id);
            let response = await axios.put(`http://localhost:8000/phreddit/post/${post._id}/addUpvoter`, {displayName: user.displayName});
            let updatedPost = response.data.post;
            post = updatedPost;
            setPosts((prevPosts) =>
                prevPosts.map((post) =>
                    post._id === updatedPost._id ? updatedPost : post
                )
            );
            response = await axios.put(`http://localhost:8000/phreddit/user/${post.postedBy}/increaseReputation`);
            let updatedUser = response.data;
            setUsers((prevUsers) => prevUsers.map((u) => u._id === updatedUser._id ? updatedUser : u));
            setPosts((prevPosts) =>
                prevPosts.map((post) =>
                    post._id === updatedPost._id ? updatedPost : post
                )
            );
            if (post.downvoters.includes(user.displayName)){
                console.log("Post: ", post);
                
                response = await axios.put(`http://localhost:8000/phreddit/post/${post._id}/removeDownvoter`, {displayName: user.displayName});
                updatedPost = response.data.post;
                post = updatedPost;
                setPosts((prevPosts) =>
                    prevPosts.map((post) =>
                        post._id === updatedPost._id ? updatedPost : post
                    )
                );
            }
        }
        else{
            alert("Reputation is too low")
        }
        console.log("Upvoters: ", post.upvoters);
        console.log("Downvoters: ", post.downvoters);   
    }

    let downvoteCount = post.downvoteCount;
    const downvoteOnClick = async (post) => {
        
        if (post.downvoters.includes(user.displayName)){
            alert("Cannot vote on a post twice!")
        }
        else if (user.displayName == post.postedBy){
            alert("Cannot vote on your own post")
        }
        else if (user.reputation >= 50){
            // Increment downvote count
            downvoteCount = await incrementDownvoteCount(post._id);
            // Add to downvote array
            let response = await axios.put(`http://localhost:8000/phreddit/post/${post._id}/addDownvoter`, {displayName: user.displayName});
            let updatedPost = response.data.post;
            console.log(updatedPost);
            post = updatedPost;
            setPosts((prevPosts) =>
                prevPosts.map((post) =>
                    post._id === updatedPost._id ? updatedPost : post
                )
            );
            // Decrease reputation
            response = await axios.put(`http://localhost:8000/phreddit/user/${post.postedBy}/decreaseReputation`);
            let updatedUser = response.data;
            setUsers((prevUsers) => prevUsers.map((u) => u._id === updatedUser._id ? updatedUser : u));

            setPosts((prevPosts) =>
                prevPosts.map((post) =>
                    post._id === updatedPost._id ? updatedPost : post
                )
            );
            // If the post is in the upvote array already remove it
            if (post.upvoters.includes(user.displayName)){
                console.log("Working");
                
                response = await axios.put(`http://localhost:8000/phreddit/post/${post._id}/removeUpvoter`, {displayName: user.displayName});
                updatedPost = response.data.post;
                post = updatedPost;
                console.log(updatedPost);
                
                setPosts((prevPosts) =>
                    prevPosts.map((post) =>
                        post._id === updatedPost._id ? updatedPost : post
                    )
                );
            }
        }
        else{
            alert("Reputation is too low")
        }
        console.log("Upvoters: ", post.upvoters);
        console.log("Downvoters: ", post.downvoters);   
        
    }

    return (
        <div style = {{width: "100%"}}>
            <div className = "newPost" >
                <div onClick={() => handlePostOnClick(post)}>
                    <div>
                        <div>{(displayCommunityName ? communityName + " · " : "") + username + " · " + date} </div>
                    </div>
                    <div style = {{fontWeight: "bold"}}>{title}</div>
                    <div>{linkFlair}</div>
                    <div style = {{marginTop: "7px"}}>{filteredContent}...</div>
                </div>
                
                <div style = {{marginTop: "7px"}}>
                    <button onClick = {() => upvoteOnClick(post)} style = {{border: "1px solid #6c6f70", borderRadius: "15px", marginRight: "3px"}}>Upvote: {upvoteCount - downvoteCount} </button>
                    <button onClick = {() => downvoteOnClick(post)} style = {{border: "1px solid #6c6f70", borderRadius: "15px", marginRight: "3px"}}>Downvote</button>
                    Views: {views} | Comments: {commentCount}  
                </div>
            </div>
            <div style={{borderBottom:"1px dotted black", marginTop:"10px"}}></div>
        </div>   
    );
    
}