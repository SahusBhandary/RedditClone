import React from "react";
import { DisplayPosts } from "./display-post";
import { useState } from "react";

function sortByActiveComment(commentArray){
    return (commentArray.sort((a, b) => a.commentedDate - b.commentedDate).reverse());
}

function oldestPost(postArray) {
    return [...postArray].sort((a, b) => new Date(a.postedDate) - new Date(b.postedDate));
}

function newestPost(postArray) {
    return [...postArray].sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate));
}

export default function DisplayHomepage(props){
    const {handleSearchBarOnEnter, setCreatePostState, setCreateCommunity, setHomePageState, 
        setCommunityViewState, setPostPageView, postArray, setPostArray, setAddCommentViewState, posts,
        comments, linkFlairs, communities, BuildThreadedList, threadedList, setThreadedList, setPosts, user, setUserProfileState,
        subscribedPosts, otherPosts, guestUserState, setUsers, otherPostArray, setOtherPostArray
    
    } = props;

    // Helper Functions
    const sortByActive = (postArray) => {
        const allComments = [];
        for (let i = 0; i < postArray.length; i++){
            let threadedList = BuildThreadedList(postArray[i].commentIDs);
            let commentList = sortByActiveComment(threadedList.filter((comment) => comment));
            commentList.map((comment) => {allComments.push(comment)});
        }
        return sortByActiveComment(allComments)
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

    // Subscribed posts and Other posts
    let userSubscribedPosts = [];
    let userOtherPosts = [];
    if (guestUserState == false){
        userSubscribedPosts = subscribedPosts();
        userOtherPosts = otherPosts();
    }
    else{
        userOtherPosts = posts;
    }
    
    

    let subscribedNewestSortedArray = newestPost(userSubscribedPosts);
    let subscribedOldestSortedArray = oldestPost(userSubscribedPosts);
    let subscribedActiveSortedArray = sortByActiveComments(userSubscribedPosts);
    
    let otherNewestSortedArray = newestPost(userOtherPosts);
    let otherOldestSortedArray = oldestPost(userOtherPosts);
    let otherActiveSortedArray = sortByActiveComments(userOtherPosts)

    const [oldestPostState, handleOldestOnClick] = useState(false);
    const handleOldestButtonView = () => {
        handleOldestOnClick(true);
        handleNewestOnClick(false);
        handleActiveOnClick(false);
        setPostArray(subscribedOldestSortedArray);
    }
    const [newestPostState, handleNewestOnClick] = useState(true);
    const handleNewestButtonView = () => {
        handleNewestOnClick(true);
        handleOldestOnClick(false);
        handleActiveOnClick(false);
        setPostArray(subscribedNewestSortedArray);
    }
    const [activePostState, handleActiveOnClick] = useState(false);
    const handleActiveButtonView = () => {
        handleOldestOnClick(false);
        handleNewestOnClick(false);
        handleActiveOnClick(true);
        setPostArray(subscribedActiveSortedArray);
    }
    
    return(
        <div className = "homePage" style = {{width: "100%"}}>
            <div style ={{borderBottom:"1px solid black"}}>
                {guestUserState ? 
                <div style={{display:"flex", justifyContent:"space-between"}}>
                    <div style = {{margin: "5px 0px 0px 5px"}}> All Posts </div>
                    <div className = "buttonDiv" style = {{width: "190px", margin: "5px 5px 0px 0px"}}>
                        <button onClick={handleNewestButtonView}>Newest</button>
                        <button onClick={handleOldestButtonView}>Oldest</button>
                        <button onClick={handleActiveButtonView}>Active</button>
                    </div>
                </div> : ""}
                
                <div style = {{margin: "5px 0px 5px 5px"}}>{posts.length + " Post(s)"}</div>
            </div>
            <div>
                
                <div style={{borderBottom: "1px solid black"}}>
                    <div>
                    {guestUserState == false && userSubscribedPosts.length > 0 ? 
                    <div style={{display:"flex", justifyContent:"space-between"}}>
                        <div style = {{margin: "5px"}}>Subscribed Posts</div>
                        <div className = "buttonDiv" style = {{width: "190px", margin: "5px 5px 0px 0px"}}>
                            <button onClick={handleNewestButtonView}>Newest</button>
                            <button onClick={handleOldestButtonView}>Oldest</button>
                            <button onClick={handleActiveButtonView}>Active</button>
                        </div>
                    </div> : ""}
                    </div>
                    {guestUserState == false ? newestPostState && <DisplayPosts 
                        handleSearchBarOnEnter = {handleSearchBarOnEnter}
                        setCreatePostState = {setCreatePostState}
                        setCreateCommunity = {setCreateCommunity}
                        setHomePageState={setHomePageState}
                        setCommunityViewState = {setCommunityViewState}
                        setPostPageView = {setPostPageView}
                        postArray = {subscribedNewestSortedArray}
                        setPostArray = {setPostArray}
                        setAddCommentViewState = {setAddCommentViewState}
                        posts = {posts}
                        comments = {comments}
                        communities = {communities}
                        linkFlairs = {linkFlairs}
                        BuildThreadedList = {BuildThreadedList}
                        threadedList = {threadedList}
                        setThreadedList = {setThreadedList}
                        setPosts = {setPosts}
                        user={user}
                        setUserProfileState = {setUserProfileState}
                        setUsers = {setUsers}
                    /> : ""}
                    {guestUserState == false ? oldestPostState && <DisplayPosts 
                        handleSearchBarOnEnter = {handleSearchBarOnEnter}
                        setCreatePostState = {setCreatePostState}
                        setCreateCommunity = {setCreateCommunity}
                        setHomePageState={setHomePageState}
                        setCommunityViewState = {setCommunityViewState}
                        setPostPageView = {setPostPageView}
                        postArray = {subscribedOldestSortedArray}
                        setPostArray = {setPostArray}
                        setAddCommentViewState = {setAddCommentViewState}
                        posts = {posts}
                        comments = {comments}
                        communities = {communities}
                        linkFlairs = {linkFlairs}
                        BuildThreadedList = {BuildThreadedList}
                        threadedList = {threadedList}
                        setThreadedList = {setThreadedList}
                        setPosts = {setPosts}
                        user={user}
                        setUserProfileState = {setUserProfileState}
                        setUsers = {setUsers}
                    /> : ""}
                    {guestUserState == false ? activePostState && <DisplayPosts 
                        handleSearchBarOnEnter = {handleSearchBarOnEnter}
                        setCreatePostState = {setCreatePostState}
                        setCreateCommunity = {setCreateCommunity}
                        setHomePageState={setHomePageState}
                        setCommunityViewState = {setCommunityViewState}
                        setPostPageView = {setPostPageView}
                        postArray = {subscribedActiveSortedArray}
                        setPostArray = {setPostArray}
                        setAddCommentViewState = {setAddCommentViewState}
                        posts = {posts}
                        comments = {comments}
                        communities = {communities}
                        linkFlairs = {linkFlairs}
                        BuildThreadedList = {BuildThreadedList}
                        threadedList = {threadedList}
                        setThreadedList = {setThreadedList}
                        setPosts = {setPosts}
                        user={user}
                        setUserProfileState = {setUserProfileState}
                        setUsers = {setUsers}
                    /> : ""}
                </div>
                <div>
                    {guestUserState == false ? 
                    <div style={{display:"flex", justifyContent:"space-between"}}>
                        <div style = {{margin: "5px"}}>Other Posts</div>
                        <div className = "buttonDiv" style = {{width: "190px", margin: "5px 5px 0px 0px"}}>
                            <button onClick={handleNewestButtonView}>Newest</button>
                            <button onClick={handleOldestButtonView}>Oldest</button>
                            <button onClick={handleActiveButtonView}>Active</button>
                        </div>
                    </div> : ""}
                    {newestPostState && <DisplayPosts 
                        handleSearchBarOnEnter = {handleSearchBarOnEnter}
                        setCreatePostState = {setCreatePostState}
                        setCreateCommunity = {setCreateCommunity}
                        setHomePageState={setHomePageState}
                        setCommunityViewState = {setCommunityViewState}
                        setPostPageView = {setPostPageView}
                        postArray = {otherNewestSortedArray}
                        setPostArray = {setPostArray}
                        setAddCommentViewState = {setAddCommentViewState}
                        posts = {posts}
                        comments = {comments}
                        communities = {communities}
                        linkFlairs = {linkFlairs}
                        BuildThreadedList = {BuildThreadedList}
                        threadedList = {threadedList}
                        setThreadedList = {setThreadedList}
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
                        postArray = {otherOldestSortedArray}
                        setPostArray = {setPostArray}
                        setAddCommentViewState = {setAddCommentViewState}
                        posts = {posts}
                        comments = {comments}
                        communities = {communities}
                        linkFlairs = {linkFlairs}
                        BuildThreadedList = {BuildThreadedList}
                        threadedList = {threadedList}
                        setThreadedList = {setThreadedList}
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
                        postArray = {otherActiveSortedArray}
                        setPostArray = {setPostArray}
                        setAddCommentViewState = {setAddCommentViewState}
                        posts = {posts}
                        comments = {comments}
                        communities = {communities}
                        linkFlairs = {linkFlairs}
                        BuildThreadedList = {BuildThreadedList}
                        threadedList = {threadedList}
                        setThreadedList = {setThreadedList}
                        setPosts = {setPosts}
                        user={user}
                        setUserProfileState = {setUserProfileState}
                        setUsers = {setUsers}
                    />}
                </div>
                
            </div>
        </div>
    )
}