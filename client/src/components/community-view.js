import {DisplayPosts} from './display-post.js';
import React from 'react';
import { useState, useEffect } from 'react';
import axios from 'axios';

function oldestPost(postArray) {
  return [...postArray].sort((a, b) => new Date(a.postedDate) - new Date(b.postedDate));
}

function sortByActiveComment(commentArray){
    return (commentArray.sort((a, b) => a.commentedDate - b.commentedDate).reverse());
}

function newestPost(postArray) {
  return [...postArray].sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate));
}
export default function DisplayCommunityView(props) {
  const {handleSearchBarOnEnter, setCreatePostState, setCreateCommunity, setHomePageState, 
        setCommunityViewState, setPostPageView, setPostArray, communityName, setAddCommentViewState, displayCommunityName,
        BuildThreadedList, comments, posts, linkFlairs, communities, setPosts, user, setUserProfileState,
        joinedCommunityState, setJoinedCommunityState, setCommunities, guestUserState, setUsers
    } = props;
    const communityArray = communities; 
    const community = communityArray.find((comm) => comm.name === communityName);
    
    useEffect(() => {
        // Update `joinedCommunityState` only when `community` or `user` changes
        if (guestUserState == false){
            if (community && community.members.includes(user.displayName)) {
                setJoinedCommunityState(true);
            } else {
                setJoinedCommunityState(false);
            }
        }
        
    }, [community, user, setJoinedCommunityState]);

    const postArray = []
    function GetPostFromPostID(postID) {
        const postArray = posts;
        for (let i = 0; i < postArray.length; i++) {
            if (postArray[i]._id == postID) {
                return postArray[i]
            }
        }
    }
    for (let i = 0; i < community.postIDs.length; i++) {
        postArray.push(GetPostFromPostID(community.postIDs[i]));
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
    function findPostsFromCommentID(searchCommentID) {
        const postArray = posts;
        const res = [];
        
        for (let i = 0; i < postArray.length; i++) {
            const allComments = BuildThreadedList(postArray[i].commentIDs);
            for (let j = 0; j < allComments.length; j++) {
                if ((allComments[j] != null) && (String(allComments[j]._id) === String(searchCommentID))) {
                    res.push(postArray[i]);
                }
            }
        }
        return res;
    }
    
    const sortByActive = (postArray) => {
        const allComments = [];
        for (let i = 0; i < postArray.length; i++){
            let threadedList = BuildThreadedList(postArray[i].commentIDs);
            let commentList = sortByActiveComment(threadedList.filter((comment) => comment));
            commentList.map((comment) => {allComments.push(comment)});
        }
        return sortByActiveComment(allComments)
    }
    function sortByActiveComments(postArray) {
        const postSet = new Set();
        const activeSortedArray = sortByActive(postArray);
        for (let i = 0; i < activeSortedArray.length; i++){
            const activePostArray = findPostsFromCommentID(activeSortedArray[i]._id);
            activePostArray.map((post) => postSet.add(post))
        }
        for (let i = 0; i < postArray.length; i++){
            if (postArray[i].commentIDs.length == 0){
                postSet.add(postArray[i]);
            }
        }
        return Array.from(postSet);
        
    }
    
    let newestSortedArray = newestPost(postArray);
    let oldestSortedArray = oldestPost(postArray);
    let activeSortedArray = sortByActiveComments(postArray);

    const [oldestPostState, handleOldestOnClick] = useState(false);
    const handleOldestButtonView = () => {
        handleOldestOnClick(true);
        handleNewestOnClick(false);
        handleActiveOnClick(false);
        setPostArray(newestSortedArray);
    }
    const [newestPostState, handleNewestOnClick] = useState(true);
    const handleNewestButtonView = () => {
        handleNewestOnClick(true);
        handleOldestOnClick(false);
        handleActiveOnClick(false);
        setPostArray(oldestSortedArray);
    }
    const [activePostState, handleActiveOnClick] = useState(false);
    const handleActiveButtonView = () => {
        handleOldestOnClick(false);
        handleNewestOnClick(false);
        handleActiveOnClick(true);
        setPostArray(activeSortedArray);
    }

    const joinedCommunityStateOnClick = async () => {
        if (joinedCommunityState) {
            const response = await axios.put(`http://localhost:8000/phreddit/community/${community._id}/removeMember`,
                {displayName: user.displayName}
            );
            const updatedCommunity = response.data;
            setCommunities((prevCommunities) => {
                return prevCommunities.map((community) =>
                    community._id === updatedCommunity._id ? updatedCommunity : community
                );
            });

            setJoinedCommunityState(true);

        } else {
            const response = await axios.put(`http://localhost:8000/phreddit/community/${community._id}/addMember`,
                {displayName: user.displayName}
            );
            const updatedCommunity = response.data;
            setCommunities((prevCommunities) => {
                return prevCommunities.map((community) =>
                    community._id === updatedCommunity._id ? updatedCommunity : community
                );
            });
            setJoinedCommunityState(false);
            /* PUT request to join the community */
        }
    }

    return (
      <div className = "communityViewComponent" style = {{width: "100%"}}>
            <div className = "communityViewHeader" style = {{margin: "10px", borderBottom: "1px solid black"}}>
                <div style={{display: "flex", justifyContent: "space-between"}}>
                    <div style = {{fontWeight: "bold", fontSize: "24px"}}> {community.name} </div>
                    <div className = "buttonDiv" style = {{display: "flex", justifyContent: "space-between", width: "180px", margin: "5px 5px 0px 0px"}}>
                            <button onClick={handleNewestButtonView}>Newest</button>
                            <button onClick={handleOldestButtonView}>Oldest</button>
                            <button onClick={handleActiveButtonView}>Active</button>
                    </div>
                </div>
                <div style = {{marginTop: "5px"}}> {community.description} </div>
                <div style = {{display: "flex", justifyContent: "space-between"}}>
                    <div> {community.createdBy} </div>
                    <div> Created {GetTimestamp(new Date(community.startDate))} </div>
                </div>
                <div style = {{display: "flex", justifyContent: "space-between"}}>
                    <div style = {{display: "inline-block"}}> Posts: {community.postIDs.length} Members: {community.members.length} </div>
                    {guestUserState == false ? <button onClick = {joinedCommunityStateOnClick} style = {{borderRadius: "15px", border: "none", padding: "3px 6px"}}> {joinedCommunityState ? "Leave" : "Join"} </button> : ""}
                </div>
            </div>
            <div>
                {newestPostState && <DisplayPosts 
                    handleSearchBarOnEnter = {handleSearchBarOnEnter}
                    setCreatePostState = {setCreatePostState}
                    setCreateCommunity = {setCreateCommunity}
                    setHomePageState={setHomePageState}
                    setCommunityViewState = {setCommunityViewState}
                    setPostPageView = {setPostPageView}
                    postArray = {newestSortedArray}
                    setPostArray = {setPostArray}
                    setAddCommentViewState = {setAddCommentViewState}
                    displayCommunityName = {displayCommunityName}
                    posts = {posts}
                    comments = {comments}
                    communities = {communities}
                    linkFlairs = {linkFlairs}
                    BuildThreadedList = {BuildThreadedList}
                    setPosts = {setPosts}
                    user={user}
                    setUserProfileState = {setUserProfileState}
                    setUsers = {setUsers}
                />}
                {oldestPostState && <DisplayPosts 
                    handleSearchBarOnEnter = {handleSearchBarOnEnter}
                    setCreatePostState = {setCreatePostState}
                    setCreateCommunity = {setCreateCommunity}
                    setHomePageState={setHomePageState}
                    setCommunityViewState = {setCommunityViewState}
                    setPostPageView = {setPostPageView}
                    postArray = {oldestSortedArray}
                    setPostArray = {setPostArray}
                    setAddCommentViewState = {setAddCommentViewState}
                    displayCommunityName = {displayCommunityName}
                    posts = {posts}
                    comments = {comments}
                    communities = {communities}
                    linkFlairs = {linkFlairs}
                    BuildThreadedList = {BuildThreadedList}
                    setPosts = {setPosts}
                    user={user}
                    setUserProfileState = {setUserProfileState}
                    setUsers = {setUsers}
                />}
                {activePostState && <DisplayPosts 
                    handleSearchBarOnEnter = {handleSearchBarOnEnter}
                    setCreatePostState = {setCreatePostState}
                    setCreateCommunity = {setCreateCommunity}
                    setHomePageState={setHomePageState}
                    setCommunityViewState = {setCommunityViewState}
                    setPostPageView = {setPostPageView}
                    postArray = {activeSortedArray}
                    setPostArray = {setPostArray}
                    setAddCommentViewState = {setAddCommentViewState}
                    displayCommunityName = {displayCommunityName}
                    posts = {posts}
                    comments = {comments}
                    communities = {communities}
                    linkFlairs = {linkFlairs}
                    BuildThreadedList = {BuildThreadedList}
                    setPosts = {setPosts}
                    user={user}
                    setUserProfileState = {setUserProfileState}
                    setUsers = {setUsers}
                />}
                
            </div>
      </div>
    );
}