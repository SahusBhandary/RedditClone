
import React, { useRef } from 'react';
import axios from 'axios';


export default function EditPost(props) {
    const {setHomePageState, setCreatePostState, otherInputState, setOtherInputState, setCreatePostButtonState,
        posts, comments, linkFlairs, communities, setPosts, setLinkFlairs, setCommunities, user, tempPost, setEditPostState, setUserProfileState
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

    const UpdatePostIDs = async (prevCommunityID, communityID, postID) => {
        const removePostID = await axios.put(`http://localhost:8000/phreddit/community/${prevCommunityID}/removePostID`, {
            postID: postID,
        });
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

    console.log("communities: ", communities);
    console.log("temp post: ", tempPost);

    function GetCommunityFromPost(post){
        let postID = post._id;
        const communityArray = communities;
        for (let i = 0; i < communityArray.length; i++){
            console.log("1", communityArray[i].postIDs);
            console.log("2", postID.toString());
            if (communityArray[i].postIDs.includes(postID)) {
                return communityArray[i];
            }
        }
        return null;
    }

    const onOtherClick = (event) => {
        if (event.target.value === "Other") {
            setOtherInputState(true);
        } else {
            setOtherInputState(false);
        }
        // setHomePageState(false);
        // setCreatePostState(true);
    }

    console.log(GetLinkFlairFromID(tempPost.linkFlairID).content);
    console.log(tempPost._id);
    
    
    let chosenLinkFlair;
    const triggerEditPostRequest = async () => {
        try {
            const response = await axios.put(`http://localhost:8000/phreddit/post/${tempPost._id}/updatePost`, {
                title: postTitleRef.current.value,
                content: postContentRef.current.value,
                linkFlairID: chosenLinkFlair._id,
                postedBy: user.displayName,
            });
            const updatedPost = response.data;
            console.log('Updated Document:', response.data);
            let prevCommunityID = GetCommunityFromPost(tempPost)._id
            console.log("postCommunityRef: ", postCommunityRef);
            
            let newCommunityID = GetCommunityFromCommunityName(postCommunityRef)
            console.log("Prev Community ID: ", prevCommunityID);
            console.log("new Community ID: ", newCommunityID);
            
            
            UpdatePostIDs(prevCommunityID, newCommunityID, tempPost._id)
            setPosts((prevPosts) =>
                prevPosts.map((post) =>
                    post._id === updatedPost._id ? updatedPost : post
                )
            );
        } catch (error) {
            console.error('Error updating resource:', error.response?.data || error.message);
        }
        
        
    }

    const onMakeChangeButtonClick = async () => {

        chosenLinkFlair = await chooseLinkFlair();
        triggerEditPostRequest(chosenLinkFlair);
        setEditPostState(false);
        setUserProfileState(true);
    }

    console.log("Get Community From Post: ", GetCommunityFromPost(tempPost));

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
                <button id = "postSubmitButton" onClick = {onMakeChangeButtonClick}> Make Changes </button>
            </div>
        </div>
    );
}