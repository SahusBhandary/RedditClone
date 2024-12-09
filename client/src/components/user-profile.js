import { useEffect, useState } from 'react';
import { DisplayPosts } from './display-post';
import { DisplayComments } from './post-page-view';
import Post from './post';
import axios from 'axios';

export function DisplayUserPosts(props){
    const {handleSearchBarOnEnter, setCreatePostState, setCreateCommunity, setHomePageState, 
        setCommunityViewState, setPostPageView, postArray, setPostArray, setAddCommentViewState, displayCommunityName = true,
        posts, communities, comments, linkFlairs, BuildThreadedList, threadedList, setThreadedList, setPosts, user,
        setUserProfileState, setEditPostState, setTempPost, setEditCommunityState, 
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
        setEditPostState(true);
        setUserProfileState(false);
        setTempPost(post);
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
              />
          ))}
      </div>
    )
}

export function DisplayCommentList(props){
    const {comments, setTempComment, setUserProfileState, setEditCommentState, posts, postArray, findComment} = props;
    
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

    const handleCommentOnClick = (comment) => {
        setTempComment(comment);
        setUserProfileState(false);
        setEditCommentState(true);
    }

    function BuildThreadedList(commentList){
        const res = [];
        function dfs(commentList){ 
          
          if (commentList.length == 0){    
            res.push(null);
            return;
          }
          for (let i = 0; i < commentList.length; i++){
            res.push(findComment(commentList[i]));
            
            dfs(findComment(commentList[i]).commentIDs);
          }
        }
        dfs(commentList);
        
        return res;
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

    return (
        <div>
            {comments.map((comment, index) => (
                <div className="comment" key={index} style={{border: "1px solid black", cursor: "pointer"}} onClick={() =>handleCommentOnClick(comment)}>
                    <div>
                        {GetPostFromComment(comment).title}
                    </div>
                    <div>
                        {comment.commentedBy + " · " + GetTimestamp(new Date(comment.commentedDate))}
                    </div>
                    <div>
                        {(comment.content).substring(0,20)}
                    </div>
                </div>
            ))}
        </div>
    );
}

export function DisplayCommunityList(props) {
    const {communities, setEditCommunityState, setUserProfileState, setTempCommunity, postArray} = props;   
    const GetCommunityName = () => {
        const solutionArray = [];
        const communityArray = communities;
        for (let i = 0; i < communityArray.length; i++) {
            solutionArray.push(communityArray[i].name);
        }
        return solutionArray;
    }
    const GetCommunityFromCommunityName = (communityName) => {
        for (let i = 0; i < communities.length; i++){
            if (communities[i].name == communityName){
                return communities[i]
            }
        }
    }
    const handleCommunityNameOnClick = (communityName) => {
        setEditCommunityState(true);
        setUserProfileState(false);
        setTempCommunity(GetCommunityFromCommunityName(communityName))
    }
    const communityNames = GetCommunityName();

    /* Returns a list of all community names */

    return (
        <div className = "communityList">
            {communityNames.map((name, index) => (
               <div name = "communityItem" style = {{padding: "2px 6px", margin: "5px 5px 5px 0px", borderRadius: "15px", cursor: "pointer"}}key={index} onClick={() => handleCommunityNameOnClick(name)}>
                    {name}
               </div>
            ))}
        </div>
    );
}

export function DisplayUserList(props){
    const {users, setUser, tempUser, setTempUser, getCommunitiesFromUser, onDeleteCommunity, onDeletePost,
        getPostsFromUser, getCommentsFromUser, posts, setPosts, setUsers, setComments, GetPostFromComment
    } = props;

    const userOnClick = (user) => {
        setTempUser(user)
    }

    const onDeleteUserClick = async (user) => {
        try {
            // Get user's communities
            let userCommunities = getCommunitiesFromUser(user.displayName);
            
            let allDeletedPostIDs = [];
            let allDeletedCommentIDs = [];
            let updatedPosts = []; // Temporary array for updated posts
    
            // Delete communities and collect deleted post/comment IDs
            for (let i = 0; i < userCommunities.length; i++) {
                let deletedPostsAndComments = await onDeleteCommunity(userCommunities[i]);
                allDeletedPostIDs = [...allDeletedPostIDs, ...deletedPostsAndComments[0]];
                allDeletedCommentIDs = [...allDeletedCommentIDs, ...deletedPostsAndComments[1]];
            }
    
            // Delete user's posts
            const userPosts = getPostsFromUser(user.displayName).filter(
                (post) => !allDeletedPostIDs.includes(post._id)
            );
    
            for (let i = 0; i < userPosts.length; i++) {
                let deletedCommentIDs = await onDeletePost(userPosts[i]);
                allDeletedCommentIDs = [...allDeletedCommentIDs, ...deletedCommentIDs];
            }
    
            // Delete user's comments and update posts
            const userComments = getCommentsFromUser(user.displayName).filter(
                (comment) => !allDeletedCommentIDs.includes(comment._id)
            );
    
            for (let i = 0; i < userComments.length; i++) {
                let deletedComment = await axios.delete(
                    `http://localhost:8000/phreddit/comment/${userComments[i]._id}`
                );
                deletedComment = deletedComment.data.comment;
    
                let commentedPost = GetPostFromComment(deletedComment);
    
                let response = await axios.put(
                    `http://localhost:8000/phreddit/post/${commentedPost._id}/removeCommentFromPost`,
                    { commentId: deletedComment._id }
                );
    
                const updatedPost = response.data.post;
                updatedPosts.push(updatedPost); // Add updated post to the array
                allDeletedCommentIDs.push(deletedComment._id);
            }
    
            // Batch update the posts state
            setPosts((prevPosts) =>
                prevPosts.map((post) =>
                    updatedPosts.find((updatedPost) => updatedPost._id === post._id) || post
                )
            );
    
            // Update comments state
            setComments((prevComments) =>
                prevComments.filter((comment) => !allDeletedCommentIDs.includes(comment._id))
            );
    
            // Delete the user
            const response = await axios.delete(`http://localhost:8000/phreddit/user/${user._id}`);
            const deletedUser = response.data.user;
    
            // Update users state
            setUsers((prevUsers) => prevUsers.filter((u) => u._id !== deletedUser._id));
    
            console.log("User and associated data deleted successfully");
        } catch (error) {
            console.error("Error deleting user and their data:", error);
        }
    };
    
    
    // const onDeleteUserClick = async (user) => {
    //     let userCommunities = getCommunitiesFromUser(user.displayName);
        
    //     let allDeletedPostIDs = [];
    //     let allDeletedCommentIDs = [];
    //     for (let i = 0; i < userCommunities.length; i++){
    //         let deletedPostsAndComments = await onDeleteCommunity(userCommunities[i]);
            
    //         allDeletedPostIDs = [...allDeletedPostIDs, ...deletedPostsAndComments[0]];
    //         allDeletedCommentIDs = [...allDeletedCommentIDs, ...deletedPostsAndComments[1]]
            
    //     }
    //     const userPosts = getPostsFromUser(user.displayName).filter(
    //         (post) => !allDeletedPostIDs.includes(post._id) // Exclude already deleted posts
    //     );
        
    //     for (let i = 0; i < userPosts.length; i++){
    //         let deletedCommentIDs = await onDeletePost(userPosts[i]);
    //         allDeletedCommentIDs = [...allDeletedCommentIDs, ...deletedCommentIDs]
    //     }
        

    //     const userComments = getCommentsFromUser(user.displayName).filter(
    //         (comment) => !allDeletedCommentIDs.includes(comment._id)
    //     )
    //     let deletedPostIDs = []
    //     for (let i = 0; i < userComments.length; i++){
    //         let deletedComment = await axios.delete(`http://localhost:8000/phreddit/comment/${userComments[i]._id}`);
    //         deletedComment = deletedComment.data.comment
    //         let commentedPost = GetPostFromComment(deletedComment)
            
    //         let response = await axios.put(`http://localhost:8000/phreddit/post/${commentedPost._id}/removeCommentFromPost`, {commentId: deletedComment._id})
    //         const updatedPost = response.data.post;
    //         console.log("Updated Post: ", updatedPost);
            
    //         setPosts((prevPosts) =>
    //             prevPosts.map((post) =>
    //                 post._id === updatedPost._id ? updatedPost : post
    //             )
    //         );
    //         deletedPostIDs.push(updatedPost._id)
            
    //         allDeletedCommentIDs.push(deletedComment._id)
    //     }
    
    //     setComments((prevComments) => prevComments.filter((comment) => !allDeletedCommentIDs.includes(comment._id)))
        
    //     const response = await axios.delete(`http://localhost:8000/phreddit/user/${user._id}`);
    //     const deletedUser = response.data.user;

    //     setUsers((prevUsers) => 
    //         prevUsers.filter((user) => user._id !== deletedUser._id)
    //     )
    // }
    
    return (
        <div>
            {users.map((user, index) => (
                <div style={{ display: "flex" }} key={index}>
                    <div
                        style={{ cursor: "pointer" }}
                        onClick={() => userOnClick(user)}
                    >
                        {user.displayName + " " + user.email + " " + user.reputation}
                    </div>
                    {!user.isAdmin && (
                        <button onClick={() => onDeleteUserClick(user)}>Delete User</button>
                    )}
                </div>
            ))}
        </div>
    );
}


export default function DisplayUserProfile(props){  
    const {user, handleSearchBarOnEnter, setCreatePostState, setCreateCommunity, setHomePageState, 
        setCommunityViewState, setPostPageView, setPostArray, setAddCommentViewState, posts, communities, 
        comments, linkFlairs, BuildThreadedList, threadedList, setThreadedList, setPosts, setUserProfileState, 
        setCreateCommunityButtonState, setHomeButtonState, setEditPostState,
        setTempPost, setEditCommunityState, setTempCommunity, setTempComment, setEditCommentState, postArray, users,
        setUser, tempUser, setTempUser, setCommunities, deleteCommentsWithPost, GetPostFromPostID, onDeletePost, setUsers,
        setComments
    } = props;
    const memberSince = new Date(user.createdAt).toString();
    const [communityOnClickState, setCommunityOnClickState] = useState(false);
    const [postOnClickState, setPostOnClickState] = useState(false);
    const [commentOnClickState, setCommentOnClickState] = useState(false);
    const [userButtonOnClickState, setUserButtonOnClickState] = useState(false);

    useEffect(() => {
        setTempUser(user);
    }, [])

    // const onDeleteCommunity = async (community) => {
    //     const postIDsToDelete = [...community.postIDs];
    //     try {
    //         const deletedPostIDs = [];
    
    //         // Delete all posts and their associated comments
    //         for (let i = 0; i < postIDsToDelete.length; i++) {  
    //             await deleteCommentsWithPost(GetPostFromPostID(postIDsToDelete[i])); 
                
    //             console.log("Post Id: ", postIDsToDelete[i]);
    
    //             const response = await axios.delete(`http://localhost:8000/phreddit/post/${postIDsToDelete[i]}`);
    //             console.log("response: ", response.data.post);
    
    //             const deletedPost = response.data.post;
    //             deletedPostIDs.push(deletedPost._id);
    //         }
    
    //         // Batch update posts state after the loop
    //         setPosts((prevPosts) => 
    //             prevPosts.filter((post) => !deletedPostIDs.includes(post._id))
    //         );
    
    //         console.log("Posts updated after deletion:", posts);
    
    //         // Delete the community
    //         await axios.delete(`http://localhost:8000/phreddit/community/${community._id}`);
    
    //         // Update communities state
    //         setCommunities((prevCommunities) =>
    //             prevCommunities.filter((c) => c._id !== community._id)
    //         );
    
    //         // Update the UI states
    //         setUserProfileState(true);
    //         setEditCommunityState(false);
    //     } catch (error) {
    //         console.error("Error deleting community or its posts:", error);
    //     }
    // };
    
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
    
    const onDeleteCommunity = async (community) => {
        const postIDsToDelete = [...community.postIDs];
        const deletedPostIDs = [];
    
        try {
            // Delete all posts and their associated comments
            let allDeletedCommentIDs = []
            for (let i = 0; i < postIDsToDelete.length; i++) {  

                let deletedCommentIDs = await deleteCommentsWithPost(GetPostFromPostID(postIDsToDelete[i]));
                
                allDeletedCommentIDs = [...allDeletedCommentIDs, ...deletedCommentIDs] 
                      
                const response = await axios.delete(`http://localhost:8000/phreddit/post/${postIDsToDelete[i]}`);
                // console.log("response: ", response.data.post);
                const deletedPost = response.data.post;
                deletedPostIDs.push(deletedPost._id);
                
                // setPosts((prevPosts) => 
                //     prevPosts.filter((post) => post._id !== deletedPost._id)
                // );      
            }

            // setPosts((prevPosts) =>
            //     prevPosts.filter((post) => !deletedPostIDs.includes(post._id))
            // );
            let deletedPostsAndComments = [deletedPostIDs, allDeletedCommentIDs]

            // Delete the community
            await axios.delete(`http://localhost:8000/phreddit/community/${community._id}`);
    
            // Update communities state
            setCommunities((prevCommunities) =>
                prevCommunities.filter((c) => c._id !== community._id)
            );
            return deletedPostsAndComments;
        } catch (error) {
            console.error("Error deleting community or its posts:", error);
        }
    };
    
    

    const handleCommunityNameOnClick = (communityName) => {
        setCreateCommunityButtonState(false);
        setHomeButtonState(false);
        setCommunityViewState(communityName);
        setHomePageState(false);
        handleSearchBarOnEnter(false);
        setCreatePostState(false);
        setCreateCommunity(false);
        setPostPageView(false);
        setAddCommentViewState(false);
        setUserProfileState(false);    
    }

    function getCommunitiesFromUser (displayName){
        let res = []
        for (let i = 0; i < communities.length; i++){
            if (communities[i].createdBy === (displayName)) {
                res.push(communities[i]);
            }
        }
        return res;
    }


    function findComment(commentID){
        const commentArray = comments;
        
        for (let i = 0; i < commentArray.length; i++){
          if (commentArray[i]._id == commentID){
            return commentArray[i];
          }
        }
      }

    function getPostsFromUser (displayName) {
        let res = []
        for (let i = 0; i < posts.length; i++){
            if (posts[i].postedBy === displayName){
                res.push(posts[i]);
            }
        }
        return res;
    }

    function getCommentsFromUser (displayName) {
        let res = [];
        for (let i = 0; i < comments.length; i++){
            if (comments[i].commentedBy === displayName){
                res.push(comments[i]);
            }
        }
        return res;
    }

    let communityArray = communities;
    let userPostArray = posts;
    let userCommentArray = comments;
    
    if (tempUser.isAdmin == false){
        communityArray = getCommunitiesFromUser(tempUser.displayName);
        userPostArray = getPostsFromUser(tempUser.displayName);
        userCommentArray = getCommentsFromUser(tempUser.displayName);
    }
    
    
    const communityOnClick = () => {
        /* returns an array of all communities created by the user */
        setCommunityOnClickState(true);
        setPostOnClickState(false);
        setCommentOnClickState(false);
        setUserButtonOnClickState(false);
    }

    const postOnClick = () => {
        setPostOnClickState(true);
        setCommunityOnClickState(false);
        setCommentOnClickState(false);
        setUserButtonOnClickState(false);
    }

    const commentOnClick = () => {
        setPostOnClickState(false);
        setCommunityOnClickState(false);
        setCommentOnClickState(true);
        setUserButtonOnClickState(false);
    }

    const userButtonOnClick = () => {
        setUserButtonOnClickState(true);
        setPostOnClickState(false);
        setCommunityOnClickState(false);
        setCommentOnClickState(false);
    }

    

    return (
        <div style={{ margin: "10px", display: "block", width: "100%"}}>
            <div style={{ borderBottom: "1px solid grey" }}>
                <div>
                    <div style={{fontWeight: "bold", fontSize: "24px"}}>{tempUser.displayName}</div>
                    <div style={{fontWeight: "bold", fontSize: "14px", color: "grey"}}>u/{tempUser.displayName}</div>
                    <div>Email: {tempUser.email}</div>
                    <div>Member Since: {memberSince}</div>
                    <div>Reputation: {tempUser.reputation} </div>
                </div>
                <div>
                    <button className = "userProfileButton" onClick = {communityOnClick}> Communities </button>
                    <button className = "userProfileButton" onClick = {postOnClick}> Posts </button>
                    <button className = "userProfileButton" onClick = {commentOnClick}> Comments </button>
                    {user.isAdmin ? <button className = "userProfileButton" onClick = {userButtonOnClick}>Users</button> : ""}
                </div>
            </div>

            <div>
                {communityOnClickState && <DisplayCommunityList 
                    handleCommunityNameOnClick={handleCommunityNameOnClick} 
                    communities={communityArray}
                    setEditCommunityState = {setEditCommunityState}
                    setUserProfileState = {setUserProfileState}
                    setTempCommunity = {setTempCommunity}
                    />}
                {postOnClickState && <DisplayUserPosts 
                    handleSearchBarOnEnter = {handleSearchBarOnEnter}
                    setCreatePostState = {setCreatePostState}
                    setCreateCommunity = {setCreateCommunity}
                    setHomePageState={setHomePageState}
                    setCommunityViewState = {setCommunityViewState}
                    setPostPageView = {setPostPageView}
                    postArray = {userPostArray}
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
                    user={tempUser}
                    setUserProfileState = {setUserProfileState}
                    setEditPostState = {setEditPostState}
                    setTempPost = {setTempPost}
                />}
                {commentOnClickState && <DisplayCommentList
                    posts = {posts}
                    postArray = {postArray} 
                    comments = {userCommentArray}
                    setEditCommentState = {setEditCommentState}
                    setUserProfileState = {setUserProfileState}
                    setTempComment = {setTempComment}
                    findComment = {findComment}
                />}
                {userButtonOnClickState && <DisplayUserList 
                    users = {users}
                    setUser = {setUser}
                    setTempUser = {setTempUser}
                    tempUser = {tempUser}
                    getCommunitiesFromUser = {getCommunitiesFromUser}
                    onDeleteCommunity = {onDeleteCommunity}
                    onDeletePost = {onDeletePost}
                    getPostsFromUser = {getPostsFromUser}
                    getCommentsFromUser = {getCommentsFromUser}
                    posts = {posts}
                    setPosts = {setPosts}
                    setUsers = {setUsers}
                    setComments = {setComments}
                    GetPostFromComment = {GetPostFromComment}
                />}
            </div>
        </div>
    )
}