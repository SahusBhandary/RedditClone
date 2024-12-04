
import React, { useRef } from 'react';
import axios from 'axios';


export default function EditPost(props) {
    const {setHomePageState, setCreatePostState, otherInputState, setOtherInputState, setCreatePostButtonState,
        posts, comments, linkFlairs, communities, setPosts, setLinkFlairs, setCommunities, user, tempPost
    } = props
    
    /* Returns a list of all community names */
    const GetCommunityName = () => {
        const solutionArray = [];
        const communityArray = communities;
        for (let i = 0; i < communityArray.length; i++) {
            solutionArray.push(communityArray[i].name);
        }
        return solutionArray;
    }

    /* Returns a list of all link flair names */
    const GetLinkFlairName = () => {
        const solutionArray = [];
        const linkFlairArray = linkFlairs;
        for (let i = 0; i < linkFlairArray.length; i++) {
            solutionArray.push(linkFlairArray[i].content)
        }
        return solutionArray;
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

    function GetLinkFlairFromContent(linkFlairContent){
        // const linkFlairs = linkFlairs;
        for (let i = 0; i < linkFlairs.length; i++){
            if (linkFlairs[i].content === linkFlairContent){
                return linkFlairs[i];
            } 
        }
    }

    function GetCommunityFromCommunityName(communityName){        
        const communityArray = communities;
        for (let i = 0; i < communityArray.length; i++){
            if (communityArray[i].name === communityName){
                return communityArray[i];
            }
        }
    }


    const communityNames = GetCommunityName();
    const linkFlairNames = GetLinkFlairName();

    const postTitleRef = useRef(null);
    const postContentRef = useRef(null);
    const postCommunityRef = useRef(null);
    const postLinkFlairRef = useRef(null);
    const customLinkFlairRef = useRef(null);

    let createdLinkFlair = null;

    const chooseLinkFlair = async () => {
        let lfContent;

        const triggerLinkFlairRequest = async () => {
            const response = await axios.post("http://localhost:8000/phreddit/linkflair", {
                content: lfContent,
            });
            createdLinkFlair = response.data;
            setLinkFlairs((prevLinkFlairs) => [...prevLinkFlairs, createdLinkFlair]);
            return createdLinkFlair;
        }

        if (postLinkFlairRef.current.value != null){
            if (postLinkFlairRef.current.value === "Other") {
                lfContent = customLinkFlairRef.current.value;
                return await triggerLinkFlairRequest();
            } else if (postLinkFlairRef.current.value != "None") {
                lfContent = postLinkFlairRef.current.value;
                createdLinkFlair = GetLinkFlairFromContent(lfContent);
                return createdLinkFlair;
            } else {
                return "";
            }
        }
    }

    const UpdatePostIDs = async (communityID, postID) => {
        const response = await axios.put(`http://localhost:8000/phreddit/community/${communityID}/addPostID`, {
            postID: postID,
        });
        const updatedCommunity = response.data;
        setCommunities((prevCommunities) =>
            prevCommunities.map((community) =>
                community._id === updatedCommunity._id ? updatedCommunity : community
            )
        );
    }


    const onPostSubmitClick = async () => {
        let createdPost = null;
        const triggerPostRequest = async (postCommunityRef, chosenLinkFlair) => {            
            const response = await axios.post("http://localhost:8000/phreddit/post", {
                title: postTitleRef.current.value,
                content: postContentRef.current.value,
                linkFlairID: chosenLinkFlair._id,
                postedBy: user.displayName,
            });
            createdPost = response.data;
            
            const community = GetCommunityFromCommunityName(postCommunityRef);
            
            // community.postIDs.push(createdPost._id);  // change
            setPosts((prevPosts) => [...prevPosts, createdPost]);
            await UpdatePostIDs(community._id, createdPost._id);
        }

        if (postTitleRef.current.value === "") {
            alert("Post title cannot be empty");
        } else if (postTitleRef.current.value.length > 100) {
            alert("Post title cannot be more than 100 characters");
        } else if (postContentRef.current.value.length === 0) {
            alert("Post content cannot be empty");
        } else if (customLinkFlairRef?.current && customLinkFlairRef.current.value.length > 30){
            alert("Link Flair cannont be greater than 30 characters");
        }
        else {
            const chosenLinkFlair = await chooseLinkFlair();
            triggerPostRequest(postCommunityRef.current.value, chosenLinkFlair);
            setHomePageState(true);
            setCreatePostState(false);
            setCreatePostButtonState(false);
            setOtherInputState(false);
            // community.postIDs.push(post.postID);
            // posts.push(post);      
        }
    }

    function GetCommunityFromPost(post){
        let postID = post._id;
        const communityArray = communities;
        for (let i = 0; i < communityArray.length; i++){
            if (communityArray[i].postIDs.includes(postID)){
                return communityArray[i];
            }
        }
    }

    const onOtherClick = (event) => {
        if (event.target.value === "Other") {
            setOtherInputState(true);
        } else {
            setOtherInputState(false);
        }
        setHomePageState(false);
        setCreatePostState(true);
    }

    console.log(GetLinkFlairFromID(tempPost.linkFlairID).content);
    

    return (
        <div className = "createPostComponent">
            <div id = "postHeading" style = {{fontWeight: "bold", fontSize: "24px"}}> Edit Post </div>
            <select id = "postCommunityNameMenu" ref={postCommunityRef} defaultValue = {GetCommunityFromPost(tempPost).name}>
                {communityNames.map((name, index) => (
                    <option key = {index}> {name} </option>
                ))}
            </select>
            <input id = "postTitle" defaultValue = {tempPost.title} ref = {postTitleRef}/>
            <select id = "postLinkFlairMenu" ref={postLinkFlairRef} onChange = {onOtherClick} defaultValue = {GetLinkFlairFromID(tempPost.linkFlairID).content}>
                {linkFlairNames.map((name, index) => (
                    <option key = {index}> {name} </option>
                ))}
                <option value = "Other"> Other </option>
                <option value = "None"> - </option>
            </select>
            <div>
                {otherInputState && (
                    <input id = "postCustomLinkFlair" placeholder = "Enter custom flair" style = {{marginBottom: "10px"}} ref = {customLinkFlairRef} />
                )}
            </div>
            <textarea id = "postContent" ref = {postContentRef} defaultValue = {tempPost.content} style = {{height: "60px", width: "300px"}}/>
            <div>
                <button id = "postSubmitButton" onClick = {onPostSubmitClick}> Make Changes </button>
            </div>
        </div>
    );
}