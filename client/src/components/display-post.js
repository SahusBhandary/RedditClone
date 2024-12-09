import React from "react";
import Post from "./post";
import { useState } from "react";
import axios from "axios";

export function DisplayPosts(props){
    const {handleSearchBarOnEnter, setCreatePostState, setCreateCommunity, setHomePageState, 
        setCommunityViewState, setPostPageView, postArray, setPostArray, setAddCommentViewState, displayCommunityName = true,
        posts, communities, comments, linkFlairs, BuildThreadedList, threadedList, setThreadedList, setPosts, user, setUserProfileState,
        setUsers
    } = props;

    const incrementViewCount = async(postID) => {
        const response = await axios.put(`http://localhost:8000/phreddit/post/${postID}/increaseViewCount`, {});
        const updatedPost = response.data;
        setPosts((prevPosts) => 
            prevPosts.map((prevPost) =>
                prevPost._id === updatedPost._id ? { ...prevPost, ...updatedPost } : prevPost
            )
        );
        return updatedPost;
    }

    const incrementUpvoteCount = async(postID) => {
        const response = await axios.put(`http://localhost:8000/phreddit/post/${postID}/upvoteCount`, {});
        const updatedPost = response.data;
        setPosts((prevPosts) => 
            prevPosts.map((prevPost) => 
                prevPost._id === updatedPost._id ? { ...prevPost, ...updatedPost } : prevPost
            )
        );
        return updatedPost.upvoteCount;
    }

    const incrementDownvoteCount = async(postID) => {
        const response = await axios.put(`http://localhost:8000/phreddit/post/${postID}/downvoteCount`, {});
        const updatedPost = response.data;
        setPosts((prevPosts) => 
            prevPosts.map((prevPost) => 
                prevPost._id === updatedPost._id ? { ...prevPost, ...updatedPost } : prevPost
            )
        );
        return updatedPost.downvoteCount;
    }
    
    const handlePostOnClick = async (post) =>{
        setHomePageState(false);
        handleSearchBarOnEnter(false);
        setCreatePostState(false);
        setCreateCommunity(false);
        setCommunityViewState(false);
        setAddCommentViewState(false);
        const updatedPost = await incrementViewCount(post._id);
        setUserProfileState(false);
        setPostPageView(updatedPost);
    }
    
    
    return(
      <div className = "mainContentSection" style={{maxHeight: "650px", overflowY: "scroll", width: "99%", padding: "5px"}}>
          {postArray.map((post, index) => (
              <Post 
                key={index} 
                post={post} 
                handlePostOnClick={handlePostOnClick} 
                displayCommunityName={displayCommunityName}
                posts = {posts}
                comments = {comments}
                communities = {communities}
                linkFlairs = {linkFlairs}
                BuildThreadedList = {BuildThreadedList}
                threadedList = {threadedList}
                setThreadedList = {setThreadedList}
                incrementUpvoteCount = {incrementUpvoteCount}
                incrementDownvoteCount = {incrementDownvoteCount}
                user={user}
                setPosts = {setPosts}
                setUsers = {setUsers}
              />
          ))}
      </div>
    )
}