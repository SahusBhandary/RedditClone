import React, { useRef } from 'react';
import axios from 'axios';

export default function CreateCommunity(props) {
    const {setCreateCommunity, setCommunityViewState, posts, communities, comments, linkFlairs, setCommunities} = props 
    const communityNameInput = useRef(null);
    const descriptionInput = useRef(null);
    const usernameInput = useRef(null);

    const GenerateCommunityID = () => {
        const communitiesArray = communities;
        const lastCommunityID = communitiesArray[communitiesArray.length - 1].communityID;
        const newCommunityID = Number(lastCommunityID.slice(9, lastCommunityID.length)) + 1;
        return "community" + newCommunityID;
    }

    const onEngenderCommunityClick = () => {
        if (communityNameInput.current.value === "") {
            alert("Community name cannot be empty");
        } else if (communityNameInput.current.value.length > 100) {
            alert("Community name cannot be more than 100 characters");
        } else if (descriptionInput.current.value === "") {
            alert("Community description cannot be empty");
        } else if (descriptionInput.current.value.length > 500) {
            alert("Community description cannot be more than 500 characters");
        } else if (usernameInput.current.value === "") {
            alert("Username cannot be empty");
        } else {

            const triggerCommunityRequest = async () => {
                const response = await axios.post("http://localhost:8000/phreddit/community", {
                    name: communityNameInput.current.value,
                    description: descriptionInput.current.value
                });
                const createdCommunity = response.data;
                setCommunities((prevCommunities) => [...prevCommunities, createdCommunity]);
                setCommunityViewState(createdCommunity.name);
                setCreateCommunity(false);
                
            }
            triggerCommunityRequest();
            
            
        }
    }
        
    return (
        <div className="createCommunityComponent">
            <div id="createCommunityHeading" >Create Community</div>
            <input placeholder="Community Name *" ref={communityNameInput} style = {{padding: "5px", margin: "10px 0px 5px 0px"}}></input>
            <input placeholder="Description * " ref={descriptionInput} style = {{padding: "5px", marginBottom: "5px"}}></input>
            <input placeholder="Username * " ref={usernameInput} style = {{padding: "5px", marginBottom: "5px"}}></input>
            <button onClick={onEngenderCommunityClick}>Engender Community</button>
        </div>
    );
}