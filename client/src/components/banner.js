import { useRef, useState } from "react";
import DisplayWelcomePage from "./welcome-page";
import axios from "axios";

export default function DisplayBanner(props) {
    const {handleSearchBarOnEnter, setCreatePostState, setCreateCommunity, setHomePageState, 
        setCommunityViewState, setPostPageView, setPostArray, setAddCommentViewState, 
        createPostButtonState, setCreatePostButtonState, setHomeButtonState,
        setCreateCommunityButtonState, setCommunityNameLinkState, setSearchResultValue, setCommunityName, posts, comments,
        BuildThreadedList, user, guestUserState, setCancelRequestState, setLogOutState, setUserProfileState, homePageState,
        subscribedPosts, setEditCommentState, setEditPostState, setEditCommunityState
    } = props;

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

    function searchByComment(word) {
        const commentArray = comments;
        const caseInsensitiveWord = word.toLowerCase();
        for (let i = 0; i < commentArray.length; i++) {
      
          const content = commentArray[i].content
            .replace(/[.,?!]/g, '')
            .toLowerCase();
          const commentSet = new Set(content.split(" "));
      
          if (commentSet.has(caseInsensitiveWord)) {
            return findPostsFromCommentID(commentArray[i]._id);
          }
        }
        return null;
    }

    function searchByTitleOrContent(input){
        const postArray = posts;
        const solutionArray = [];
        for (let i = 0; i < postArray.length; i++){
            if ((postArray[i].content.toLowerCase().split(" ")).includes(input.toLowerCase())){
                solutionArray.push(postArray[i]);
            }
            if ((postArray[i].title.toLowerCase().split(" ")).includes(input.toLowerCase())){
                solutionArray.push(postArray[i]);
            }
        }
        return solutionArray;
    }
    
    function GetSearchResults(searchBarInput){
        const tokens = searchBarInput.split(" ");
        let postArray = [];
    
        for (let i = 0; i < tokens.length; i++){
            const posts = searchByTitleOrContent(tokens[i]);
            postArray.push(posts)
        }

        for (let i = 0; i < tokens.length; i++){
            const postsFromComments = searchByComment(tokens[i]);
            postArray.push(postsFromComments);
        }
        
        let postSet = new Set();
        for (let i = 0; i < postArray.length; i++){
            if (postArray[i] != null){
                for (let j = 0; j < postArray[i].length; j++){
                    postSet.add(postArray[i][j])
                }
            }
        }
        return Array.from(postSet);
    }

    const searchBarRef = useRef(null);
    
    const searchBarOnEnter = () => {
        const searchTerm = searchBarRef.current.value;
        let results = GetSearchResults(searchTerm);
        
        if (!results) {
            results = [];
        }
        setCommunityNameLinkState(false);
        setCreateCommunityButtonState(false);
        setHomeButtonState(false);
        setCreatePostButtonState(false);
        setPostArray(results);
        setHomePageState(false);
        handleSearchBarOnEnter(true);
        setCreatePostState(false);
        setCreateCommunity(false);
        setCommunityViewState(false);
        setPostPageView(false);
        setAddCommentViewState(false);
        setSearchResultValue(searchBarRef.current.value);
        setCommunityName(false);
        setUserProfileState(false);
        setEditCommentState(false);
        setEditCommunityState(false);
        setEditPostState(false);
    }
    
    const homeButtonOnClick = () => {
        setCommunityNameLinkState(false);
        setCreateCommunityButtonState(false);
        setHomeButtonState(true);
        setCreatePostButtonState(false);
        if(homePageState == false){
            setHomePageState(true);
        }
        if (guestUserState == true){
            setLogOutState(true);
        }
        handleSearchBarOnEnter(false);
        setCreatePostState(false);
        setCreateCommunity(false);
        setCommunityViewState(false);
        setPostPageView(false);
        setAddCommentViewState(false);
        setCommunityName(true);
        setUserProfileState(false);
        setEditCommentState(false);
        setEditCommunityState(false);
        setEditPostState(false);
    }

    const createPostOnClick = () => {
        if (guestUserState == false){
            setCommunityNameLinkState(false);
            setCreateCommunityButtonState(false);
            setHomeButtonState(false);
            setCreatePostButtonState(true);
            setHomePageState(false);
            handleSearchBarOnEnter(false);
            setCreatePostState(true);
            setCreateCommunity(false);
            setCommunityViewState(false);
            setPostPageView(false);
            setAddCommentViewState(false);
            setCommunityName(true);
            setUserProfileState(false);
            setEditCommentState(false);
            setEditCommunityState(false);
            setEditPostState(false);
        }
        
    }
    const logoutOnClick = async () => {
        // setCancelRequestState(true)
        const resposne = await axios.post("http://localhost:8000/phreddit/logout")
        setLogOutState(true);
    }

    const [createPostHoverState, setCreatePostHoverState] = useState(false);

    const userProfileButtonText = guestUserState ? "Guest" : user.displayName;

    const userProfileOnClick = () => {
        if (guestUserState == false){
            setCommunityNameLinkState(false);
            setCreateCommunityButtonState(false);
            setHomeButtonState(false);
            setCreatePostButtonState(false);
            setHomePageState(false);
            handleSearchBarOnEnter(false);
            setCreatePostState(false);
            setCreateCommunity(false);
            setCommunityViewState(false);
            setPostPageView(false);
            setAddCommentViewState(false);
            setCommunityName(false);
            setUserProfileState(true);
            setEditCommentState(false);
            setEditCommunityState(false);
            setEditPostState(false);
        }
    }

    return (
        <div className = "bannerComponent">
            <div id = "logo" onClick = {homeButtonOnClick}> Phreddit </div>
            <input id = "searchBar" type = "text" placeholder = "Search Phreddit..." ref={searchBarRef} onKeyDown = {e => e.key === 'Enter' ? searchBarOnEnter() : ""}/>
            <div style={{display: "flex", gap: "5px"}}>
                <button id = "createPostButton" style={{backgroundColor: guestUserState ? "darkgray" : ""}}onClick={userProfileOnClick}>{userProfileButtonText}</button>
                <button id = "createPostButton" onClick = {createPostOnClick} style = {{backgroundColor: createPostHoverState || createPostButtonState ? "#ff4500" : "#e5ebee", backgroundColor: guestUserState ? "darkgray" : ""}} onMouseEnter={() => setCreatePostHoverState(true)} onMouseLeave={() => setCreatePostHoverState(false)}> Create Post </button>
                <button id = "createPostButton" onClick={logoutOnClick}>Logout</button>
            </div>
        </div>
    );
}