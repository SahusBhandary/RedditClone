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
import DisplayNewUser from './new-user';

export default function Phreddit(props) {
  //Welcome Page Use States
  // const [newUserState, setNewUserState] = useState(false);
  // const [existingUserState, setExistingUserState] = useState(false);
  // const [guestUserState, setGuestUserState] = useState(false);

  //Import Data From Mongo
  const [posts, setPosts] = useState([]);
  const [linkFlairs, setLinkFlairs] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [comments, setComments] = useState([]);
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
  const [replyViewState, setReplyViewState] = useState(false);
  const [clickedComment, setClickedCommentState] = useState(null);
  const [createPostButtonState, setCreatePostButtonState] = useState(false);
  const [homeButtonState, setHomeButtonState] = useState(true);
  const [createCommunityButtonState, setCreateCommunityButtonState] = useState(false);
  const [communityNameLinkState, setCommunityNameLinkState] = useState(false);
  const [searchResultValue, setSearchResultValue] = useState("");
  const [displayCommunityName, setCommunityName] = useState(true);
  const [threadedList, setThreadedList] = useState([]);
  useEffect(() => {
    const fetchData = async () => {
      try{
        const postResponse = axios.get("http://localhost:8000/phreddit/post");
        const linkFlairResponse = axios.get("http://localhost:8000/phreddit/linkflair");
        const communityResponse = axios.get("http://localhost:8000/phreddit/community");
        const commentResponse = axios.get("http://localhost:8000/phreddit/comment");
  
        const [postData, linkFlairData, communityData, commentData] = await Promise.all([
          postResponse,
          linkFlairResponse,
          communityResponse,
          commentResponse,
        ]);
        setPosts(postData.data);
        setLinkFlairs(linkFlairData.data);
        setCommunities(communityData.data);
        setComments(commentData.data);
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
// console.log(guestUserState);


// if (guestUserState == false){
//   return <DisplayWelcomePage setGuestUserState={setGuestUserState} setNewUserState = {setNewUserState}></DisplayWelcomePage>
// }
// if (newUserState == true) {
//   return <DisplayNewUser></DisplayNewUser>
// }

// else if (newUserState == false) {
//   return <DisplayWelcomePage setGuestUserState={setGuestUserState} setNewUserState = {setNewUserState}></DisplayWelcomePage>
// } else if (newUserState){
//   console.log("new user state: ", newUserState);
//   return <DisplayNewUser></DisplayNewUser>
// }



// newUserState ? <DisplayNewUser></DisplayNewUser> : <DisplayWelcomePage setNewUserState = {setNewUserState}></DisplayWelcomePage>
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
        />}
        {createCommunityViewState && <CreateCommunity
        setCreateCommunity={setCreateCommunity}
        setCommunityViewState = {setCommunityViewState}
        posts = {posts}
        comments = {comments}
        communities = {communities}
        linkFlairs = {linkFlairs}
        setCommunities = {setCommunities}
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
        setPosts = {setPosts}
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
       />}
      </div>

    </div>
  );
}
