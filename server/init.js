/* server/init.JSON
** You must write a script that will create documents in your database according
** to the datamodel you have defined for the application.  Remember that you 
** must at least initialize an admin user account whose credentials are derived
** from command-line arguments passed to this script. But, you should also add
** some communities, posts, comments, and link-flairs to fill your application
** some initial content.  You can use the initializeDB.js script as inspiration, 
** but you cannot just copy and paste it--you script has to do more to handle
** users.
*/

const mongoose = require('mongoose');
const CommunityModel = require('./models/communities');
const PostModel = require('./models/posts');
const CommentModel = require('./models/comments');
const LinkFlairModel = require('./models/linkflairs');
const UserModel = require('./models/users');
const bcrypt = require('bcrypt');

let userArgs = process.argv.slice(2);
console.log("arguments: ", userArgs);

if (!userArgs[0].startsWith('mongodb')) {
    console.log('ERROR: You need to specify a valid mongodb URL as the first argument');
    return
}

let mongoDB = userArgs[0];
mongoose.connect(mongoDB);
let db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));

function createLinkFlair(linkFlairObj) {
    let newLinkFlairDoc = new LinkFlairModel({
        content: linkFlairObj.content,
    });
    return newLinkFlairDoc.save();
}

function createComment(commentObj) {
    let newCommentDoc = new CommentModel({
        content: commentObj.content,
        commentedBy: commentObj.commentedBy,
        commentedDate: commentObj.commentedDate,
        commentIDs: commentObj.commentIDs,
        upvoteCount: commentObj.upvoteCount,
        downvoteCount: commentObj.downvoteCount,
    });
    return newCommentDoc.save();
}

function createPost(postObj) {
    let newPostDoc = new PostModel({
        title: postObj.title,
        content: postObj.content,
        postedBy: postObj.postedBy,
        postedDate: postObj.postedDate,
        views: postObj.views,
        linkFlairID: postObj.linkFlairID,
        commentIDs: postObj.commentIDs,
        upvoteCount: postObj.upvoteCount,
        downvoteCount: postObj.downvoteCount,
    });
    return newPostDoc.save();
}

function createCommunity(communityObj) {
    let newCommunityDoc = new CommunityModel({
        name: communityObj.name,
        description: communityObj.description,
        postIDs: communityObj.postIDs,
        startDate: communityObj.startDate,
        members: communityObj.members,
        createdBy: communityObj.createdBy,
    });
    return newCommunityDoc.save();
}

function createUser(userObj) {
    let newUserDoc = new UserModel({
        firstName: userObj.firstName,
        lastName: userObj.lastName, 
        email: userObj.email,
        displayName: userObj.displayName,
        password: userObj.password, 
        reputation: userObj.reputation, 
        isAdmin: userObj.isAdmin,
    });
    return newUserDoc.save()
}

async function initializeDB() {
    const saltRounds = 10;
    const hashedPassword1 = await bcrypt.hash(userArgs[3], saltRounds);
    const hashedPassword2 = await bcrypt.hash("password", saltRounds);
    const hashedPassword3 = await bcrypt.hash("password123", saltRounds);

    /* USERS */
    const adminUser = {
        firstName: 'Tiffany',
        lastName: 'Wang',
        email: userArgs[1],
        displayName: userArgs[2],
        password: hashedPassword1,
        reputation: 1000,
        isAdmin: true,
    };

    const user1 = {
        firstName: 'Sahus',
        lastName: 'Bhandary',
        email: 'sahusbhandary04@gmail.com',
        displayName: 'Sahus',
        password: hashedPassword2,
        reputation: 100,
        isAdmin: false,
    }

    const user2 = {
        firstName: 'Jane',
        lastName: 'Doe',
        email: 'janedoe@gmail.com',
        displayName: 'Jane',
        password: hashedPassword3,
        reputation: 100,
        isAdmin: false,
    }

    let adminUserRef = await createUser(adminUser);
    let user1Ref = await createUser(user1);
    let user2Ref = await createUser(user2);

    /* LINK FLAIRS */
    const linkFlair1 = { // link flair 1
        content: 'The jerkstore called...', 
    };
    const linkFlair2 = { //link flair 2
        content: 'Literal Saint',
    };
    const linkFlair3 = { //link flair 3
        content: 'They walk among us',
    };

    let linkFlairRef1 = await createLinkFlair(linkFlair1);
    let linkFlairRef2 = await createLinkFlair(linkFlair2);
    let linkFlairRef3 = await createLinkFlair(linkFlair3);

    /* COMMENTS */
    const comment3 = { // comment 3
        content: 'Drake had so many contradictions and reversals in this beef its crazy',
        commentIDs: [],
        commentedBy: 'Unlikely_Sunshine_9',
        commentedDate: new Date('September 9, 2024 12:47:00'),
        upvoteCount: 0,
        downvoteCount: 0,
        upvoters: [],
        downvoters: [],
    };
    let commentRef3 = await createComment(comment3);

    const comment2 = { // comment 2
        content: 'MUSTARDDD',
        commentIDs: [commentRef3],
        commentedBy: 'ImaGoodKidinMAADcity',
        commentedDate: new Date('September 9, 2024 12:47:00'),
        upvoteCount: 0,
        downvoteCount: 0,
        upvoters: [],
        downvoters: [],
    };
    let commentRef2 = await createComment(comment2);

    const comment1 = { // comment 1
        content: 'Espresso saved hundreds of lives just from me not killing them on my comute to the office.',
        commentIDs: [],
        commentedBy: 'Unhappy_Researcher68',
        commentedDate: new Date('September 9, 2024 12:47:00'),
        upvoteCount: 0,
        downvoteCount: 0,
        upvoters: [],
        downvoters: [],
    };
    let commentRef1 = await createComment(comment1);

    /* POSTS */
    const post1 = { // post 1
        title: 'Italian Study Suggests Espresso Can Help Fend Off Death',
        content: 'The researchers determined that “moderate consumption” of 3-4 cups of Italian-style coffee (espresso) per day was the sweet spot associated with lower risks of all-cause mortality and, particularly, cardiovascular disease-related mortality.',
        linkFlairID: linkFlairRef1,
        postedBy: 'Jane',
        postedDate: new Date('December 06, 2024 12:46:00'),
        commentIDs: [commentRef1],
        views: 14,
        upvoteCount: 0,
        downvoteCount: 0,
        upvoters: [],
        downvoters: [],
    };
    const post2 = { // post 2
        title: "A hearing date for Drake’s petition against UMG & Spotify over Not Like Us is set.",
        content: 'Does anyone else remember when they used to show actual historical content on this channel and not just an endless stream of alien encounters, conspiracy theories, and cryptozoology? I do.\n\nBut, I am pretty sure I was abducted last night just as described in that show from last week, "Finding the Alien Within".  Just thought I\'d let you all know.',
        linkFlairID: linkFlairRef3,
        postedBy: 'Sahus',
        postedDate: new Date('September 9, 2024 14:24:00'),
        commentIDs: [commentRef2],
        views: 1023,
        upvoteCount: 0,
        downvoteCount: 0,
        upvoters: [],
        downvoters: [],
    };
    let postRef1 = await createPost(post1);
    let postRef2 = await createPost(post2);

    /* COMMUNITIES */

    const community1 = {// community object 1
        name: 'Kendrick Lamar',
        description: 'A forum to discuss Kendrick',
        postIDs: [postRef2],
        startDate: new Date('August 10, 2014 04:18:00'),
        members: ['rollo', 'shemp', 'catlady13', 'astyanax', 'trucknutz69'],
        memberCount: 4,
        createdBy: "Sahus",
    };
    const community2 = { // community object 2
        name: 'Espresso',
        description: 'The place to discuss the beans, brewing, and tools used to make the style of coffee known as "espresso", and all the forms it takes.',
        postIDs: [postRef1],
        startDate: new Date('May 4, 2017 08:32:00'),
        members: ['MarcoArelius', 'astyanax', 'outtheretruth47', 'bigfeet'],
        memberCount: 4,
        createdBy: "Jane",
    };
    let communityRef1 = await createCommunity(community1);
    let communityRef2 = await createCommunity(community2);

    if (db) {
        db.close();
    }
    console.log("done");

}

initializeDB()
    .catch((err) => {
        console.log('ERROR: ' + err);
        console.trace();
        if (db) {
            db.close();
        }
    });

console.log('processing...');

