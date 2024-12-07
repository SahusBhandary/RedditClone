import { useState } from 'react';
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
          console.log("comment list [i]: ", commentList);
          for (let i = 0; i < commentList.length; i++){
            res.push(findComment(commentList[i]));
            
            dfs(findComment(commentList[i]).commentIDs);
          }
        }
        dfs(commentList);
        
        return res;
    }
    
    const GetPostFromComment = (comment) => {
        console.log(comment);
        console.log(posts);
        
        for (let i = 0; i < posts.length; i++) {
            for (let j = 0; j < posts[i].commentIDs.length; j++){    
                console.log(findComment(posts[i].commentIDs[j]));
                
                let commentList = BuildThreadedList(findComment(posts[i].commentIDs[j]).commentIDs).filter((comment) => comment != null);
                console.log(commentList);
                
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

export default function DisplayUserProfile(props){  
    const {user, handleSearchBarOnEnter, setCreatePostState, setCreateCommunity, setHomePageState, 
        setCommunityViewState, setPostPageView, setPostArray, setAddCommentViewState, posts, communities, 
        comments, linkFlairs, BuildThreadedList, threadedList, setThreadedList, setPosts, setUserProfileState, 
        setCreateCommunityButtonState, setHomeButtonState, setEditPostState,
        setTempPost, setEditCommunityState, setTempCommunity, setTempComment, setEditCommentState, postArray
    } = props;
    const memberSince = new Date(user.createdAt).toString();
    const [communityOnClickState, setCommunityOnClickState] = useState(false);
    const [postOnClickState, setPostOnClickState] = useState(false);
    const [commentOnClickState, setCommentOnClickState] = useState(false);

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
        console.log("Comment Array: ", commentArray);
        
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
    
    if (user.isAdmin == false){
        communityArray = getCommunitiesFromUser(user.displayName);
        userPostArray = getPostsFromUser(user.displayName);
        userCommentArray = getCommentsFromUser(user.displayName);
    }
    
    
    const communityOnClick = () => {
        /* returns an array of all communities created by the user */
        setCommunityOnClickState(true);
        setPostOnClickState(false);
        setCommentOnClickState(false);
    }

    const postOnClick = () => {
        setPostOnClickState(true);
        setCommunityOnClickState(false);
        setCommentOnClickState(false);
    }

    const commentOnClick = () => {
        setPostOnClickState(false);
        setCommunityOnClickState(false);
        setCommentOnClickState(true);
    }
    

    return (
        <div style={{ margin: "10px", display: "block", width: "100%"}}>
            <div style={{ borderBottom: "1px solid grey" }}>
                <div>
                    <div style={{fontWeight: "bold", fontSize: "24px"}}>{user.displayName}</div>
                    <div style={{fontWeight: "bold", fontSize: "14px", color: "grey"}}>u/{user.displayName}</div>
                    <div>Email: {user.email}</div>
                    <div>Member Since: {memberSince}</div>
                    <div>Reputation: {user.reputation} </div>
                </div>
                <div>
                    <button className = "userProfileButton" onClick = {communityOnClick}> Communities </button>
                    <button className = "userProfileButton" onClick = {postOnClick}> Posts </button>
                    <button className = "userProfileButton" onClick = {commentOnClick}> Comments </button>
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
                    user={user}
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
            </div>
        </div>
    )
}