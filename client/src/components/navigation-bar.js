import React, { useState } from 'react';

export function DisplayCommunityList(props) {
    const {communityName, handleCommunityNameOnClick, setCommunityNameLinkState, communityNameLinkState, communityViewState, communities} = props;    
    const GetCommunityName = () => {
        const solutionArray = [];
        const communityArray = communities;
        for (let i = 0; i < communityArray.length; i++) {
            solutionArray.push(communityArray[i].name);
        }
        return solutionArray;
    }
    const communityNames = GetCommunityName();

    /* Returns a list of all community names */


    return (
        <div className = "communityList">
            {communityNames.map((name, index) => (
               <div name = "communityItem" style = {{padding: "2px 6px", margin: "5px 5px 5px 0px", backgroundColor: (name == communityViewState ? "#ff4500" : "#e5ebee"), borderRadius: "15px", cursor: "pointer"}}key={index} onClick={() => handleCommunityNameOnClick(name)}>
                    {name}
               </div>
            ))}
        </div>
    );
}

export default function DisplayNavigationBar(props) {
    const {handleSearchBarOnEnter, setCreatePostState, setCreateCommunity, setHomePageState, 
        setCommunityViewState, setPostPageView, postArray, setPostArray, setAddCommentViewState,
        setCreatePostButtonState, homeButtonState, setHomeButtonState, createCommunityButtonState, setCreateCommunityButtonState,
        communityNameLinkState, setCommunityNameLinkState, communityViewState, setCommunityName, displayCommunityName,
        posts, communities, comments, linkFlairs, setLogOutState, guestUserState, setUserProfileState, user, joinedCommunities, otherCommunities, 
        setEditCommentState, setEditPostState, setEditCommunityState
    } = props;
    let sortedArray = []
    if(guestUserState == false){
        
        joinedCommunities(communities).map((community) => sortedArray.push(community))
        otherCommunities(communities).map((community) => sortedArray.push(community))
    }
    else{
        sortedArray = communities
    }
    const handleCreateCommunityButtonOnClick = () => {
        if (guestUserState == false){
            setCommunityNameLinkState(false);
            setCreateCommunityButtonState(true);
            setHomeButtonState(false);
            setCreatePostButtonState(false);
            setHomePageState(false);
            handleSearchBarOnEnter(false);
            setCreatePostState(false);
            setCreateCommunity(true);
            setPostPageView(false);
            setCommunityViewState(false);
            setAddCommentViewState(false);
            setCommunityName(true);      
            setUserProfileState(false); 
            setEditCommentState(false);     
            setEditCommunityState(false);
            setEditPostState(false);
        }

    };
    const handleCommunityNameOnClick = (communityName) => {
        setCommunityNameLinkState(true);
        setCreateCommunityButtonState(false);
        setHomeButtonState(false);
        setCreatePostButtonState(false);
        setCommunityViewState(communityName);
        setHomePageState(false);
        handleSearchBarOnEnter(false);
        setCreatePostState(false);
        setCreateCommunity(false);
        setPostPageView(false);
        setAddCommentViewState(false);
        setCommunityName(false);
        setUserProfileState(false);    
        setEditCommentState(false);
        setEditCommunityState(false);
        setEditPostState(false);
    }
    const handleHomeButtonOnClick = () => {
        setCommunityNameLinkState(false);
        setCreateCommunityButtonState(false);
        setHomeButtonState(true);
        setCreatePostButtonState(false);
        setHomePageState(true);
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

    const [homeButtonHoverState, setHomeButtonHoverState] = useState(false);
    const [createCommunityButtonHoverState, setCreateCommunityButtonHoverState] = useState(false);
    
    return (
        <div className = "navigationBarComponent">
            <div>
                <button id = "homeLink" onClick={handleHomeButtonOnClick} style = {{marginRight: "10px", width: "170px", backgroundColor: homeButtonState || homeButtonHoverState ? "#ff4500" : "#e5ebee"}} onMouseEnter={() => setHomeButtonHoverState(true)} onMouseLeave={() => setHomeButtonHoverState(false)}> Home </button>
            </div>
            <div style={{borderBottom:"1px solid black", marginTop:"10px", marginLeft:"-10px"}}></div>
            <div className = "communitySection">
                <div style = {{fontWeight: "bold", fontSize: "22px", marginBottom: "10px"}}> Communities </div>
                <button id = "createCommunityButton" onClick={handleCreateCommunityButtonOnClick} style = {{width: "170px", backgroundColor: createCommunityButtonState || createCommunityButtonHoverState ? "#ff4500" : "#e5ebee", backgroundColor: guestUserState ? "darkgray" : ""}} onMouseEnter={() => setCreateCommunityButtonHoverState(true)} onMouseLeave={() => setCreateCommunityButtonHoverState(false)}> Create Community </button>
                <DisplayCommunityList communityViewState={communityViewState} handleCommunityNameOnClick={handleCommunityNameOnClick} setCommunityNameLinkState={setCommunityNameLinkState} communityNameLinkState={communityNameLinkState} communities={sortedArray} user={user}/>
            </div>
        </div>
    );
}