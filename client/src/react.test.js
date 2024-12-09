/* Test 3*/

import React from 'react';
import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import DisplayBanner from './components/banner';
import CreatePost from './components/create-post'; 
const mockFunction = jest.fn();
const testUser = {
    firstName: "Sahus",
    lastName: "Bhandary",
    email: "sahusbhandary04@gmail.com",
    password: "$2b$10$JqanD8f0T0PvS4.SLXGuZexJEsbHJqHiPPlsP4GQ/tt1IjvICyYzK",
    displayName: "Sahus",
    isAdmin: false,
    reputation: 100
}

describe('React Test - Create Post Button', () => {
    test('should disable the Create Post button for guests', () => {
        render(<DisplayBanner 
            handleSearchBarOnEnter = {mockFunction}
            setCreatePostState = {mockFunction}
            setCreateCommunity = {mockFunction}
            setHomePageState={mockFunction}
            setCommunityViewState = {mockFunction}
            setPostPageView = {mockFunction}
            postArray = {[]}
            setPostArray = {mockFunction}
            setAddCommentViewState = {mockFunction}
            createPostButtonState = {false}
            setCreatePostButtonState = {mockFunction}
            homeButtonState = {false}
            setHomeButtonState = {mockFunction}
            createCommunityButtonState = {false}
            setCreateCommunityButtonState = {mockFunction}
            communityNameLinkState = {false}
            setCommunityNameLinkState = {mockFunction}
            setSearchResultValue = {mockFunction}
            setCommunityName = {mockFunction}
            posts = {[]}
            comments = {[]}
            communities = {[]}
            linkFlairs = {[]}
            BuildThreadedList = {mockFunction}
            user={null}
            guestUserState = {true}
            setLogOutState = {mockFunction}
            setUserProfileState = {mockFunction}
            homePageState = {true}
            subscribedPosts = {mockFunction}
            setEditCommentState = {mockFunction}
            setEditCommunityState = {mockFunction}
            setEditPostState = {mockFunction}
        />);
        const button = screen.getByRole('button', { name: /create post/i });
        expect(button).toBeDisabled();
        // render(<CreatePost guestUserState={true} />);
        // const button = screen.getByRole('button', { name: /create post/i });
        // expect(button).toBeDisabled();
    });

    test('should enable the Create Post button for registered users', () => {
        render(<DisplayBanner guestUserState={false} user = {testUser} />);
        const button = screen.getByRole('button', { name: /create post/i });
        expect(button).not.toBeDisabled();
        // render(<CreatePost guestUserState={false} />);
        // const button = screen.getByRole('button', { name: /create post/i });
        // expect(button).toBeEnabled();
    });
});