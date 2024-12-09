import React, { useState, useEffect} from 'react';
import axios from 'axios';
import DisplayBanner from './banner';
import DisplayNavigationBar from './navigation-bar';
import DisplayHomepage from './home-page';
import CreatePost from './create-post';
import CreateCommunity from './create-community';
import DisplayPostPageView from './post-page-view';
import DisplayCommunityView from './community-view';
import DisplaySearchView from './search-results-view';
import DisplayAddCommentView from './add-comment-view';
import DisplayAddReplyView from './add-reply-view';
import DisplayWelcomePage from './welcome-page';
import DisplayUserProfile from './user-profile';
import EditPost from './edit-post-view';
import EditCommunity from './edit-community-view';
import EditComment from './edit-comment-view';

export default function Phreddit(props) {
  const {user, guestUserState, setCancelRequestState, setLogOutState, logOutState, setUser} = props; 
  
  //Import Data From Mongo
  const [posts, setPosts] = useState([]);
  const [linkFlairs, setLinkFlairs] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [comments, setComments] = useState([]);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true); 

  
  // Hooks
  const [searchBarState, handleSearchBarOnEnter] = useState(false);
  const [createPostViewState, setCreatePostState] = useState(false);
  const [createCommunityViewState, setCreateCommunity] = useState(false);
  const [homePageState, setHomePageState] = useState(true);
  const [communityViewState, setCommunityViewState] = useState(false);
  const [postPageViewState, setPostPageView] = useState(false);
  const [postArray, setPostArray] = useState([]);
  const [otherInputState, setOtherInputState] = useState(false);
  const [addCommentViewState, setAddCommentViewState] = useState(false);
  const [tempPost, setTempPost] = useState(null);
  const [tempCommunity, setTempCommunity] = useState(null);
  const [tempComment, setTempComment] = useState(null);
  const [replyViewState, setReplyViewState] = useState(false);
  const [clickedComment, setClickedCommentState] = useState(null);
  const [createPostButtonState, setCreatePostButtonState] = useState(false);
  const [homeButtonState, setHomeButtonState] = useState(true);
  const [createCommunityButtonState, setCreateCommunityButtonState] = useState(false);
  const [communityNameLinkState, setCommunityNameLinkState] = useState(false);
  const [searchResultValue, setSearchResultValue] = useState("");
  const [displayCommunityName, setCommunityName] = useState(true);
  const [threadedList, setThreadedList] = useState([]);
  const [userProfileState, setUserProfileState] = useState(false);
  const [editPostState, setEditPostState] = useState(false);
  const [editCommunityState, setEditCommunityState] = useState(false);
  const [editCommentState, setEditCommentState] = useState(false);
  const [joinedCommunityState, setJoinedCommunityState] = useState(false);
  const [tempUser, setTempUser] = useState(false);
  
  useEffect(() => {
    const fetchData = async () => {
      try{
        const postResponse = axios.get("http://localhost:8000/phreddit/post");
        const linkFlairResponse = axios.get("http://localhost:8000/phreddit/linkflair");
        const communityResponse = axios.get("http://localhost:8000/phreddit/community");
        const commentResponse = axios.get("http://localhost:8000/phreddit/comment");
        const userResponse = axios.get("http://localhost:8000/phreddit/user");
  
        const [postData, linkFlairData, communityData, commentData, userData] = await Promise.all([
          postResponse,
          linkFlairResponse,
          communityResponse,
          commentResponse,
          userResponse,
        ]);
        setPosts(postData.data);
        setLinkFlairs(linkFlairData.data);
        setCommunities(communityData.data);
        setComments(commentData.data);
        setUsers(userData.data);
      }
      catch (error) {
        console.log("Error fetching data: ", error);
      }
      finally{
        setIsLoading(false);
      }
    };
    fetchData();
    
  }, []);

  if (isLoading ) {
    return <div>Loading...</div>; 
  }

console.log("Posts: ", posts);

  
  
function findComment(commentID){
  const commentArray = comments;
  for (let i = 0; i < commentArray.length; i++){
    if (commentArray[i]._id == commentID){
      return commentArray[i];
    }
  }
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

// Sorting by joined Communities
const joinedCommunities = () => {
  let res = []
  for (let i = 0; i < communities.length; i++){
    if (communities[i].members.includes(user.displayName)){
      res.push(communities[i])
    }
  }
  return res;
}

const otherCommunities = () => {
  let res = []
  for (let i = 0; i < communities.length; i++){
    if (!(communities[i].members.includes(user.displayName))){
      res.push(communities[i])
    }
  }
  return res;
}

function GetPostFromPostID(postID) {
  const postArray = posts;
  for (let i = 0; i < postArray.length; i++) {
      if (postArray[i]._id == postID) {
          return postArray[i]
      }
  }
}

const subscribedPosts = () => {
  let subscribedPosts = []
  let userCommunities = joinedCommunities(communities)
  for (let i = 0; i < userCommunities.length; i++){
    if (userCommunities[i].members.includes(user.displayName)){
      userCommunities[i].postIDs.map((postID) => subscribedPosts.push(GetPostFromPostID(postID)))
    }
  }
  return subscribedPosts;
}
const otherPosts = () => {
  let otherPosts = []
  let userCommunities = otherCommunities(communities)
  for (let i = 0; i < userCommunities.length; i++){
    userCommunities[i].postIDs.map((postID) => otherPosts.push(GetPostFromPostID(postID)))
  }
  return otherPosts;
}
function GetCommentFromCommentID(commentID){
  const commentArray = comments;
  for(let i = 0; i < commentArray.length; i++){
      if (commentArray[i]._id == commentID){
          return commentArray[i];
      }
  }
}

const deleteCommentsWithPost = async (tempPost) => {
  let commentList = [];
  for (let i = 0; i < tempPost.commentIDs.length; i++){
      commentList.push(tempPost.commentIDs[i])
      let threadedComments = BuildThreadedList(GetCommentFromCommentID(tempPost.commentIDs[i]).commentIDs)
      threadedComments = threadedComments.filter((comment) => comment !== null);
      threadedComments.map((comment) => commentList.push(comment._id));             
  }
  console.log("Comment List from delete comments with post: ", commentList);
  let deletedCommentIDs = commentList.map((comment) => comment)
  for (let i = 0; i < commentList.length; i++){
      console.log("Comment ID: ", commentList[i]);

      const response = await axios.delete(`http://localhost:8000/phreddit/comment/${commentList[i]}`);
      console.log("Response: ", response);
      
      setComments((prevComments) => 
          prevComments.filter((comment) => comment._id != commentList[i])
      )
  }
  return deletedCommentIDs;
  // const response = await axios.delete(`http://localhost:8000/phreddit/post/${tempPost._id}`)
  // console.log("response:", response);
  
  // setPosts((prevPosts) => 
  //     prevPosts.filter((post) => post._id !== tempPost._id)
  // );
}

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

const onDeletePost = async (tempPost) => {
  let commentList = [];
  for (let i = 0; i < tempPost.commentIDs.length; i++){
      commentList.push(tempPost.commentIDs[i])
      let threadedComments = BuildThreadedList(GetCommentFromCommentID(tempPost.commentIDs[i]).commentIDs)
      threadedComments = threadedComments.filter((comment) => comment !== null);
      threadedComments.map((comment) => commentList.push(comment._id));             
  }
  console.log("Comment List: ", commentList);
  
  for (let i = 0; i < commentList.length; i++){
      const response = axios.delete(`http://localhost:8000/phreddit/comment/${commentList[i]}`);
      setComments((prevComments) => 
          prevComments.filter((comment) => comment._id != commentList[i])
      )
  }
  const response = axios.delete(`http://localhost:8000/phreddit/post/${tempPost._id}`)
  setPosts((prevPosts) => 
      prevPosts.filter((post) => post._id !== tempPost._id)
  );

  const commentListIDs = commentList.map((comment) => comment._id);


  let postCommunity = GetCommunityFromPost(tempPost)

  let updatedCommunity = await axios.put(`http://localhost:8000/phreddit/community/${postCommunity._id}/removePostFromCommunity`, {postID: tempPost._id});
  updatedCommunity = updatedCommunity.data.community;
  
  
  setCommunities((prevCommunities) => {
      const updatedCommunities = prevCommunities.map((community) =>
          community._id === updatedCommunity._id ? updatedCommunity : community
      );
      return updatedCommunities;
  });    

  return commentListIDs;
}


if (logOutState){
  return <DisplayWelcomePage/>
}

  return (
    <div>
      <DisplayBanner
        handleSearchBarOnEnter = {handleSearchBarOnEnter}
        setCreatePostState = {setCreatePostState}
        setCreateCommunity = {setCreateCommunity}
        setHomePageState={setHomePageState}
        setCommunityViewState = {setCommunityViewState}
        setPostPageView = {setPostPageView}
        postArray = {postArray}
        setPostArray = {setPostArray}
        setAddCommentViewState = {setAddCommentViewState}
        createPostButtonState = {createPostButtonState}
        setCreatePostButtonState = {setCreatePostButtonState}
        homeButtonState = {homeButtonState}
        setHomeButtonState = {setHomeButtonState}
        createCommunityButtonState = {createCommunityButtonState}
        setCreateCommunityButtonState = {setCreateCommunityButtonState}
        communityNameLinkState = {communityNameLinkState}
        setCommunityNameLinkState = {setCommunityNameLinkState}
        setSearchResultValue = {setSearchResultValue}
        setCommunityName = {setCommunityName}
        posts = {posts}
        comments = {comments}
        communities = {communities}
        linkFlairs = {linkFlairs}
        BuildThreadedList = {BuildThreadedList}
        user={user}
        guestUserState = {guestUserState}
        setLogOutState = {setLogOutState}
        setUserProfileState = {setUserProfileState}
        homePageState = {homePageState}
        subscribedPosts = {subscribedPosts}
        setEditCommentState = {setEditCommentState}
        setEditCommunityState = {setEditCommunityState}
        setEditPostState = {setEditPostState}
      />
      <div className = "pageBody">
        <DisplayNavigationBar
          handleSearchBarOnEnter = {handleSearchBarOnEnter}
          setCreatePostState = {setCreatePostState}
          setCreateCommunity = {setCreateCommunity}
          setHomePageState={setHomePageState}
          setCommunityViewState = {setCommunityViewState}
          setPostPageView = {setPostPageView}
          postArray = {postArray}
          setPostArray = {setPostArray}
          setAddCommentViewState = {setAddCommentViewState}
          setCreatePostButtonState = {setCreatePostButtonState}
          homeButtonState = {homeButtonState}
          setHomeButtonState = {setHomeButtonState}
          createCommunityButtonState = {createCommunityButtonState}
          setCreateCommunityButtonState = {setCreateCommunityButtonState}
          communityNameLinkState = {communityNameLinkState}
          setCommunityNameLinkState = {setCommunityNameLinkState}
          communityViewState = {communityViewState}
          setCommunityName = {setCommunityName}
          displayCommunityName = {displayCommunityName}
          posts = {posts}
          comments = {comments}
          communities = {communities}
          linkFlairs = {linkFlairs}
          guestUserState = {guestUserState}
          setLogOutState = {setLogOutState}
          setUserProfileState = {setUserProfileState}
          user={user}
          joinedCommunities = {joinedCommunities}
          otherCommunities = {otherCommunities}
          setEditCommentState = {setEditCommentState}
          setEditCommunityState = {setEditCommunityState}
          setEditPostState = {setEditPostState}
        />
        {homePageState && <DisplayHomepage
          handleSearchBarOnEnter = {handleSearchBarOnEnter}
          setCreatePostState = {setCreatePostState}
          setCreateCommunity = {setCreateCommunity}
          setHomePageState={setHomePageState}
          setCommunityViewState = {setCommunityViewState}
          setPostPageView = {setPostPageView}
          postArray = {postArray}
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
          subscribedPosts = {subscribedPosts}
          otherPosts = {otherPosts}
          guestUserState = {guestUserState}
          setUsers = {setUsers}
        />}
        {createPostViewState && <CreatePost 
        setHomePageState={setHomePageState}
        setCreatePostState = {setCreatePostState}
        otherInputState = {otherInputState}
        setOtherInputState = {setOtherInputState}
        setCreatePostButtonState = {setCreatePostButtonState}
        posts = {posts}
        comments = {comments}
        communities = {communities}
        linkFlairs = {linkFlairs}
        setPosts = {setPosts}
        setLinkFlairs = {setLinkFlairs}
        setCommunities = {setCommunities}
        user={user}
        setUserProfileState = {setUserProfileState}
        joinedCommunities = {joinedCommunities}
        otherCommunities = {otherCommunities}
        guestUserState = {guestUserState}
        />}
        {createCommunityViewState && <CreateCommunity
        setCreateCommunity={setCreateCommunity}
        setCommunityViewState = {setCommunityViewState}
        posts = {posts}
        comments = {comments}
        communities = {communities}
        linkFlairs = {linkFlairs}
        setCommunities = {setCommunities}
        setUserProfileState = {setUserProfileState}
        user = {user}
        />} 
        {postPageViewState && <DisplayPostPageView 
        setClickedCommentState={setClickedCommentState} 
        setReplyViewState={setReplyViewState} 
        setPostPageView = {setPostPageView} 
        setAddCommentViewState = {setAddCommentViewState} 
        post={postPageViewState} 
        setTempPost={setTempPost}
        posts = {posts}
        comments = {comments}
        communities = {communities}
        linkFlairs = {linkFlairs}
        BuildThreadedList = {BuildThreadedList}
        user={user}
        setUserProfileState = {setUserProfileState}
        guestUserState = {guestUserState}
        setComments = {setComments}
        />}
        {communityViewState && <DisplayCommunityView 
        handleSearchBarOnEnter = {handleSearchBarOnEnter}
        setCreatePostState = {setCreatePostState}
        setCreateCommunity = {setCreateCommunity}
        setHomePageState={setHomePageState}
        setCommunityViewState = {setCommunityViewState}
        setPostPageView = {setPostPageView}
        postArray = {postArray}
        setPostArray = {setPostArray}
        communityName={communityViewState}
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
        joinedCommunityState = {joinedCommunityState}
        setJoinedCommunityState = {setJoinedCommunityState}
        setCommunities = {setCommunities}
        guestUserState = {guestUserState}
        setUsers = {setUsers}
        />}
        {searchBarState && <DisplaySearchView 
        handleSearchBarOnEnter = {handleSearchBarOnEnter}
        setCreatePostState = {setCreatePostState}
        setCreateCommunity = {setCreateCommunity}
        setHomePageState={setHomePageState}
        setCommunityViewState = {setCommunityViewState}
        setPostPageView = {setPostPageView}
        setPostArray = {setPostArray}
        postArray={postArray}
        setAddCommentViewState = {setAddCommentViewState}
        searchResultValue = {searchResultValue}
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
        subscribedPosts = {subscribedPosts}
        otherPosts = {otherPosts}
        guestUserState = {guestUserState}
        setUsers = {setUsers}
       />}
       {addCommentViewState && <DisplayAddCommentView 
        setAddCommentViewState={setAddCommentViewState} 
        setPostPageView={setPostPageView} 
        post={tempPost}
        posts = {posts}
        comments = {comments}
        communities = {communities}
        linkFlairs = {linkFlairs}
        setComments = {setComments}
        setPosts = {setPosts}
        user={user}
       />}
       {replyViewState && <DisplayAddReplyView 
        clickedComment={clickedComment} 
        setPostPageView={setPostPageView} 
        setReplyViewState={setReplyViewState}
        post={tempPost}
        posts = {posts}
        comments = {comments}
        communities = {communities}
        linkFlairs = {linkFlairs}
        setComments = {setComments}
        setPosts = {setPosts}
        user={user}
       />}
       {userProfileState && <DisplayUserProfile 
        handleSearchBarOnEnter = {handleSearchBarOnEnter}
        setCreatePostState = {setCreatePostState}
        setCreateCommunity = {setCreateCommunity}
        setHomePageState={setHomePageState}
        setCommunityViewState = {setCommunityViewState}
        setPostPageView = {setPostPageView}
        postArray = {postArray}
        setPostArray = {setPostArray}
        setAddCommentViewState = {setAddCommentViewState}
        setCreatePostButtonState = {setCreatePostButtonState}
        homeButtonState = {homeButtonState}
        setHomeButtonState = {setHomeButtonState}
        createCommunityButtonState = {createCommunityButtonState}
        setCreateCommunityButtonState = {setCreateCommunityButtonState}
        communityNameLinkState = {communityNameLinkState}
        setCommunityNameLinkState = {setCommunityNameLinkState}
        communityViewState = {communityViewState}
        setCommunityName = {setCommunityName}
        displayCommunityName = {displayCommunityName}
        posts = {posts}
        comments = {comments}
        communities = {communities}
        linkFlairs = {linkFlairs}
        user = {user}
        guestUserState = {guestUserState}
        setLogOutState = {setLogOutState}
        setUserProfileState = {setUserProfileState}
        BuildThreadedList = {BuildThreadedList}
        setPosts = {setPosts}
        setEditPostState = {setEditPostState}
        setTempPost = {setTempPost}
        setEditCommunityState = {setEditCommunityState}
        setTempCommunity = {setTempCommunity}
        setEditCommentState = {setEditCommentState}
        setTempComment = {setTempComment}
        users = {users}
        setUser = {setUser}
        tempUser = {tempUser}
        setTempUser = {setTempUser}
        setCommunities = {setCommunities}
        deleteCommentsWithPost = {deleteCommentsWithPost}
        GetPostFromPostID = {GetPostFromPostID}
        onDeletePost = {onDeletePost}
        setUsers = {setUsers}
        setComments = {setComments}
       />}
       {editPostState && <EditPost 
        tempPost = {tempPost}
        setHomePageState={setHomePageState}
        setCreatePostState = {setCreatePostState}
        otherInputState = {otherInputState}
        setOtherInputState = {setOtherInputState}
        setCreatePostButtonState = {setCreatePostButtonState}
        posts = {posts}
        comments = {comments}
        communities = {communities}
        linkFlairs = {linkFlairs}
        setPosts = {setPosts}
        setLinkFlairs = {setLinkFlairs}
        setCommunities = {setCommunities}
        user={user}
        setUserProfileState = {setUserProfileState}
        setEditPostState = {setEditPostState}
        BuildThreadedList = {BuildThreadedList}
        setComments = {setComments}
       />}
       {editCommunityState && <EditCommunity 
        tempCommunity = {tempCommunity}
        setCommunities = {setCommunities}
        setUserProfileState = {setUserProfileState}
        setEditCommunityState = {setEditCommunityState}
        communities = {communities}
        GetPostFromPostID = {GetPostFromPostID}
        deleteCommentsWithPost = {deleteCommentsWithPost}
       />}
       {editCommentState && <EditComment 
        tempComment = {tempComment}
        setUserProfileState = {setUserProfileState}
        setEditCommentState = {setEditCommentState}
        comments = {comments}
        setComments = {setComments}
        BuildThreadedList = {BuildThreadedList}
        posts = {posts}
        setPosts = {setPosts}
       />}
      </div>

    </div>
  );
}
