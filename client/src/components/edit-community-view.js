import React, { useRef } from 'react';
import axios from 'axios';

export default function EditCommunity(props) {
    const {setUserProfileState, communities, setCommunities, tempCommunity, setEditCommunityState} = props 
    const communityNameInput = useRef(null);
    const descriptionInput = useRef(null);

    console.log(tempCommunity);

    /* 
        Returns true if community name already exists, false otherwise
    */
    const sameCommunityName = (communityName) => {
        for (let i = 0; i < communities.length; i++){
            if (communities[i].name == communityName){
                return true;
            }
        }
        return false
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
        } else if (sameCommunityName(communityNameInput.current.value)){
            alert("Community Name Already exists")
        }
        else {

            const triggerEditCommunityRequest = async () => {
                const response = await axios.put(`http://localhost:8000/phreddit/community/${tempCommunity._id}/updateCommunity`, {
                    name: communityNameInput.current.value,
                    description: descriptionInput.current.value,
                });
                const updatedCommunity = response.data;
                setCommunities((prevCommunities) => {
                    return prevCommunities.map((community) =>
                        community._id === updatedCommunity._id ? updatedCommunity : community
                    );
                });
                setUserProfileState(true);
                setEditCommunityState(false);
            }
            triggerEditCommunityRequest();
            
            
        }
    }
        
    return (
        <div className="createCommunityComponent">
            <div id="createCommunityHeading" >Edit Community</div>
            <input placeholder="Community Name *" ref={communityNameInput} style = {{padding: "5px", margin: "10px 0px 5px 0px"}} defaultValue={tempCommunity.name}></input>
            <input placeholder="Description * " ref={descriptionInput} style = {{padding: "5px", marginBottom: "5px"}} defaultValue={tempCommunity.description}></input>
            <button onClick={onEngenderCommunityClick}>Engender Community</button>
        </div>
    );
}