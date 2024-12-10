// Run this script to launch the server.
// The server should run on localhost port 8000.
// This is where you should start writing server-side code for this application.
const express = require('express');
const app = express();
const PORT = 8000;
const cors = require('cors'); 
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require("jsonwebtoken");
const dotenv = require('dotenv').config();
const cookieParser = require('cookie-parser');


app.use(cors({
    origin: 'http://localhost:3000', // Frontend origin
    credentials: true, // Allow cookies
}));
app.use(express.json());
app.use(cookieParser());
// Import the mognoose module
const mongoose = require('mongoose');

//Set up default mongoose connection
const mongoDB = 'mongodb://127.0.0.1:27017/phreddit';
mongoose.connect(mongoDB);

const db = mongoose.connection;

db.on('error', console.error.bind(console, 'MongoDB connection error:'));

const Post = require('./models/posts');
const Community = require('./models/communities');
const Comment = require('./models/comments');
const LinkFlair = require('./models/linkflairs');
const User = require('./models/users');


app.get('/phreddit/post', async (req, res) => {
    // const collection = db.collection('posts');
    try{
        const posts = await Post.find();
        res.json(posts);
    }
    catch (error){
        res.status(500).json({message: "Error Fetching Posts"});
    }
});


app.get('/phreddit/community', async (req, res) => {
    // const collection = db.collection('posts');
    try{
        const communities = await Community.find();
        res.json(communities);
    }
    catch (error){
        res.status(500).json({message: "Error Fetching Communities"});
    }
});

app.get('/phreddit/comment', async (req, res) => {
    // const collection = db.collection('posts');
    try{
        const comments = await Comment.find();
        res.json(comments);
    }
    catch (error){
        res.status(500).json({message: "Error Fetching Comments"});
    }
});

app.get('/phreddit/linkflair', async (req, res) => {
    // const collection = db.collection('posts');
    try{
        const linkFlairs = await LinkFlair.find();
        res.json(linkFlairs);
    }
    catch (error){
        res.status(500).json({message: "Error Fetching Link Flairs"});
    }
});

app.get('/phreddit/user', async (req, res) => {
    try{
        const users = await User.find();
        res.json(users)
    }
    catch(error){
        res.status(500).json({message: "Error Fetching Users"})
    }
})

app.get('/phreddit/login', async (req, res) => {
    const {email, password} = req.query;
    console.log(email);
    console.log(password);

    try{
        const user = await User.find({
            email: email
        });
        console.log("User: ", user);
        
    
        const hashedPassword = user[0].password;        
        const isSame = await bcrypt.compare(password, hashedPassword);
        console.log("Is Same: ", isSame);
        
        
        if (isSame){
            if (!process.env.JWT_SECRET) {
                console.error("JWT_SECRET is not defined in the environment variables.");
                return res.status(500).json({ message: "Internal server error" });
            }
    
            const token = jwt.sign({ user: user[0], }, process.env.JWT_SECRET);
            console.log(token);
            res.cookie("token", token, {
                httpOnly: true,
                secure: true,
                sameSite: "none",
            }).status(200).json({
                success: true,
                user: {
                    email: user[0].email,
                    displayName: user[0].displayName,
                    reputation: user[0].reputation,
                    createdAt: user[0].createdAt,
                    isAdmin: user[0].isAdmin,
                },
            });      
            // res.json(user);
        }
    }
    catch(error){
        res.status(500).json({message: "Error Fetching User"});
    }
    
});

app.get('/phreddit/checkUser', async (req, res) => {
    const { email, displayName } = req.query;
    try {
        const existingEmail = await User.findOne({ email: email });
        const existingDisplayName = await User.findOne({ displayName: displayName });

        if (existingEmail || existingDisplayName) {
            return res.status(200).json({
                emailExists: !!existingEmail,
                displayNameExists: !!existingDisplayName,
            });
        }

        res.status(200).json({
            emailExists: false,
            displayNameExists: false,
        });
    } catch (error) {
        console.log("Error checking user: ", error);
    }
});

app.get('/phreddit/getUserCookie', async(req,res) => {
    const token = req.cookies.token;
    if (!token) {
        return res.status(401).send('No token found');
    }
    res.status(200).send(token);
})

app.post('/phreddit/logout', (req, res) => {
    res.clearCookie('token', {
        httpOnly: true,
        secure: true, // Use true only in HTTPS
        sameSite: 'none', // Adjust based on your CORS policy
    });

    res.status(200).json({ message: 'Logged out successfully' });
});


app.post('/phreddit/post', async (req, res) => {
    const {title, content, linkFlairID, postedBy} = req.body;
    try {
        const newPost = new Post({
            title: title,
            content: content,
            linkFlairID: linkFlairID, 
            postedBy: postedBy,
            postedDate: new Date(),
            commentIDs: [],
            views: 0,
        })
        const savedPost = await newPost.save();
        res.status(201).json(savedPost);
    } catch (error) {
        res.status(500).json({message: "Error saving post", error});
    }
});

app.post('/phreddit/linkflair', async (req, res) => {
    const {content, linkFlairID} = req.body;
    try {
        const newLinkFlair = new LinkFlair({
            content: content,
            linkFlairID: linkFlairID,
        });
        const savedLinkFlair = await newLinkFlair.save();
        res.status(201).json(savedLinkFlair);
    } catch (error) {
        res.status(500).json({message: "Error saving linkflair", error});
    }
})

app.post('/phreddit/community', async (req, res) => {
    const {name, description,createdBy, members} = req.body;
    
    try {
        const newCommunity = new Community({
            name: name,
            description: description, 
            postIDs: [], 
            startDate: new Date(),
            members: members, 
            memberCount: 0,
            createdBy: createdBy,
        });
        const savedCommunity = await newCommunity.save();
        res.status(201).json(savedCommunity);
    } catch (error) {
        res.status(500).json({message: "Error saving community", error});
    }
})

app.post('/phreddit/comment', async (req, res) => {
    const {content, commentedBy} = req.body;
    try {
        const newComment = new Comment({
            content: content,
            commentedBy: commentedBy,
            commentedDate: new Date(),
        });
        const savedComment = await newComment.save();
        res.status(201).json(savedComment);
    } catch (error) {
        res.status(500).json({message: "Error saving comment", error});
    }
})

app.put('/phreddit/community/:id/addPostID', async(req, res) => {
    const { id } = req.params;
    const { postID } = req.body;

    try{
        const updatedCommunity = await Community.findByIdAndUpdate(
            id,
            { $push: {postIDs: postID }},
            { new: true },
        )
        if (!updatedCommunity) {
            return res.status(404).json({ message: 'Community not found' });
        }
        res.status(200).json(updatedCommunity)
    }
    catch(error){
        console.error('Error updating community:', error);
        res.status(500).json({ message: 'Error updating community', error });
    }
})

app.put('/phreddit/community/:id/removePostID', async(req, res) => {
    const { id } = req.params;
    const { postID } = req.body;

    try {
        const updatedCommunity = await Community.findByIdAndUpdate(
            id,
            { $pull: {postIDs: postID }},
            { new: true },
        )
        if (!updatedCommunity) {
            return res.status(404).json({ message: 'Community not found' });
        }
        res.status(200).json(updatedCommunity)
    }
    catch(error){
        console.error('Error updating community:', error);
        res.status(500).json({ message: 'Error updating community', error });
    }
})

app.put('/phreddit/post/:id/addCommentID', async(req, res) => {
    const { id } = req.params;
    const { commentID } = req.body;

    try{
        const updatedPost = await Post.findByIdAndUpdate(
            id,
            { $push : { commentIDs: commentID } },
            { new: true },
        )
        if (!updatedPost){
            return res.status(404).json({ message: "Post not found"});
        }
        res.status(200).json(updatedPost);
    }
    catch(error){
        console.error('Error updating post:', error);
        res.status(500).json({ message: 'Error updating post', error });
    }
})

app.put('/phreddit/comment/:id/addNewCommentID', async(req, res) => {
    const { id } = req.params;
    const { commentID } = req.body;

    try{
        const updatedComment = await Comment.findByIdAndUpdate(
            id,
            { $push : {commentIDs: commentID}},
            { new: true},
        )
        if (!updatedComment){
            return res.status(404).json({ message: "Post not found"});
        }
        res.status(200).json(updatedComment);
    }
    catch(error){
        console.error('Error updating post:', error);
        res.status(500).json({ message: 'Error updating post', error });
    }
})

app.put('/phreddit/post/:id/increaseViewCount', async(req, res) => {
    const { id } = req.params;
    
    try{
        const updatedPost = await Post.findByIdAndUpdate(
            id,
            { $inc : {views: 1} }, 
            { new : true }
        );
        res.status(200).json(updatedPost);
    } catch (error) {
        console.error("Error incrementing views:", error);
        res.status(500).json({ message: "Error incrementing views", error });
    }
})



app.put('/phreddit/user/:displayName/increaseReputation', async(req, res) =>{
    const { displayName } = req.params;
    const updatedUser = await User.findOneAndUpdate({ displayName: displayName }, 
        { $inc : {reputation: 5} },
        { new : true }
    );
    res.status(200).json(updatedUser);
    

    // try{
        
    // }
    // catch (error){
    //     console.error("Error incrementing reputation: ", error);
    //     res.status(500).json({ message: "Error incrementing reputation: ", error })
    // }
})

app.put('/phreddit/user/:displayName/decreaseReputation', async(req, res) =>{
    const { displayName } = req.params;

    try{
        const updatedUser = await User.findOneAndUpdate({displayName: displayName}, 
            { $inc : {reputation: -10} },
            { new : true }
        );
        res.status(200).json(updatedUser);
    }
    catch (error){
        console.error("Error incrementing reputation: ", error);
        res.status(500).json({ message: "Error incrementing reputation: ", error })
    }
})

app.put('/phreddit/post/:id/upvoteCount', async(req, res) => {
    const { id } = req.params;
    
    try{
        const updatedPost = await Post.findByIdAndUpdate(
            id,
            { $inc : {upvoteCount: 1} }, 
            { new : true }
        );
        res.status(200).json(updatedPost);
    } catch (error) {
        console.error("Error incrementing upvote count:", error);
        res.status(500).json({ message: "Error incrementing upvote count", error });
    }
})

app.put('/phreddit/post/:id/downvoteCount', async(req, res) => {
    const { id } = req.params;
    
    try{
        const updatedPost = await Post.findByIdAndUpdate(
            id,
            { $inc : {downvoteCount: 1} }, 
            { new : true }
        );
        res.status(200).json(updatedPost);
    } catch (error) {
        console.error("Error incrementing downvote count:", error);
        res.status(500).json({ message: "Error incrementing downvote count", error });
    }
})

app.put('/phreddit/comment/:id/downvoteCount', async(req, res) => {
    const { id } = req.params;
    
    try{
        const updatedComment = await Comment.findByIdAndUpdate(
            id,
            { $inc : {downvoteCount: 1} }, 
            { new : true }
        );
        res.status(200).json(updatedComment);
    } catch (error) {
        console.error("Error incrementing downvote count:", error);
        res.status(500).json({ message: "Error incrementing downvote count", error });
    }
})

app.put('/phreddit/comment/:id/upvoteCount', async(req, res) => {
    const { id } = req.params;
    
    try{
        const updatedComment = await Comment.findByIdAndUpdate(
            id,
            { $inc : {upvoteCount: 1} }, 
            { new : true }
        );
        res.status(200).json(updatedComment);
    } catch (error) {
        console.error("Error incrementing downvote count:", error);
        res.status(500).json({ message: "Error incrementing downvote count", error });
    }
})

app.put('/phreddit/post/:id/updatePost', async(req, res) => {
    const { id } = req.params;
    const {title, content, linkFlairID, postedBy} = req.body;

    try {
        const updatedPost = await Post.findByIdAndUpdate(
            id,
            { $set: { title, content, linkFlairID, postedBy } },
            { new : true }
        );
        res.status(200).json(updatedPost);
    } catch (error) {
        res.status(500).json({ message: "Error updating resource", error});
    }
});

app.put('/phreddit/community/:id/updateCommunity', async(req, res) => {
    const { id } = req.params;
    const { name, description } = req.body;

    try{
        const updatedCommunity = await Community.findByIdAndUpdate(
            id,
            { $set: { name, description } },
            { new : true } 
        );
        res.status(200).json(updatedCommunity);
    }
    catch (error) {
        res.status(500).json({ message: "Error updating community", error});
    }
});

app.put('/phreddit/community/:id/removeMember', async(req, res) => {
    const { id } = req.params;
    const { displayName } = req.body;

    try{
        const updatedCommunity = await Community.findByIdAndUpdate(
            id,
            { $pull: { members: displayName}},
            {new:true}
        );
        res.status(200).json(updatedCommunity)
    }
    catch(error){
        res.status(500).json({ message: "Error Updating Community", error})
    }
})

app.put('/phreddit/community/:id/addMember', async(req, res) => {
    const { id } = req.params;
    const { displayName } = req.body;

    try{
        const updatedCommunity = await Community.findByIdAndUpdate(
            id,
            { $push: { members: displayName}},
            {new:true}
        );
        res.status(200).json(updatedCommunity)
    }
    catch(error){
        res.status(500).json({ message: "Error Updating Community", error})
    }
})

app.put('/phreddit/comment/:id/updateComment', async(req, res) => {
    const { id } = req.params;
    const { content } = req.body;
    
    try{
        const updatedComment = await Comment.findByIdAndUpdate(
            id,
            { $set: { content } },
            { new : true }
        );
        res.status(200).json(updatedComment);
    }
    catch(error) {
        res.status(500).json({ message: "Error Updating Comments", error});
    }
});

app.put('/phreddit/comment/:id/removeCommentID', async(req, res) => {
    const { id } = req.params;
    const { commentID } = req.body;

    console.log("id received in API call:", id);
    console.log("comment id: ", commentID);
    
    try{
        const updatedComment = await Comment.findByIdAndUpdate(
            id,
            { $pull: {commentIDs: commentID}},
            { new: true }
        )
        console.log(updatedComment);
        
        if (!updatedComment){
            return res.status(404).json({ message: "Could not update comment" });
        }
        res.status(200).json({ message: "Comment removed successfully", comment: updatedComment});
    }
    catch (error){
        console.error("Error removing comment:", error);
        res.status(500).json({ message: "Error removing comment", error });
    }
})

app.put('/phreddit/post/:id/removeCommentFromPost', async (req, res) => {
    const { id } = req.params; // ID of the post
    const { commentId } = req.body; // ID of the comment to remove

    console.log("Post ID: ", id);
    console.log("Comment ID: ", commentId);
    
    

    try {
        const updatedPost = await Post.findByIdAndUpdate(
            id,
            { $pull: { commentIDs: commentId } }, // Remove the specific commentId from the comments array
            { new: true } // Return the updated document
        );

        if (!updatedPost) {
            return res.status(404).json({ message: "Post not found" });
        }

        res.status(200).json({ message: "Comment removed successfully", post: updatedPost });
    } catch (error) {
        console.error("Error removing comment:", error);
        res.status(500).json({ message: "Error removing comment", error });
    }
});

app.put('/phreddit/community/:id/removePostFromCommunity', async(req, res) => {
    const { id } = req.params;
    const { postID } = req.body;

    try{
        const updatedCommunity = await Community.findByIdAndUpdate(
            id,
            { $pull: { postIDs: postID }},
            { new: true }
        );
        if (!updatedCommunity){
            return res.status(404).json({ message: "Community Not Found"})
        }
        res.status(200).json({message: "Post Removed Successfully", community: updatedCommunity})
    }
    catch(error){
        console.error("Error Removing Post: ", error);
        res.status(500).json({message: "Error removing post", error});
    }
});

app.put('/phreddit/post/:id/addVoter', async(req, res) => {
    const { id } = req.params;
    const { displayName } = req.body;
    
    try{
        const updatedPost = await Post.findByIdAndUpdate(
            id,
            { $push: { votedBy: displayName }},
            { new: true }
        );
        if (!updatedPost){
            return res.status(404).json({ message: "Cannot updated Post"})
        }
        res.status(200).json({post: updatedPost})
    }
    catch(error){
        res.status(500).json({message:"Error updating post", error})
    }
})

app.put('/phreddit/post/:id/addUpvoter', async(req, res) => {
    const { id } = req.params;
    const { displayName } = req.body;
    
    try{
        const updatedPost = await Post.findByIdAndUpdate(
            id,
            { $push: { upvoters: displayName }},
            { new: true }
        );
        if (!updatedPost){
            return res.status(404).json({ message: "Cannot updated Post"})
        }
        res.status(200).json({post: updatedPost})
    }
    catch(error){
        res.status(500).json({message:"Error updating post", error})
    }
})

app.put('/phreddit/post/:id/removeUpvoter', async(req, res) => {
    const { id } = req.params;
    const { displayName } = req.body;
    
    try{
        const updatedPost = await Post.findByIdAndUpdate(
            id,
            { $pull: { upvoters: displayName }},
            { new: true }
        );
        if (!updatedPost){
            return res.status(404).json({ message: "Cannot updated Post"})
        }
        res.status(200).json({post: updatedPost})
    }
    catch(error){
        res.status(500).json({message:"Error updating post", error})
    }
})

app.put('/phreddit/post/:id/addDownvoter', async(req, res) => {
    const { id } = req.params;
    const { displayName } = req.body;
    
    try{
        const updatedPost = await Post.findByIdAndUpdate(
            id,
            { $push: { downvoters: displayName }},
            { new: true }
        );
        if (!updatedPost){
            return res.status(404).json({ message: "Cannot updated Post"})
        }
        res.status(200).json({post: updatedPost})
    }
    catch(error){
        res.status(500).json({message:"Error updating post", error})
    }
})

app.put('/phreddit/post/:id/removeDownvoter', async(req, res) => {
    const { id } = req.params;
    const { displayName } = req.body;
    
    try{
        const updatedPost = await Post.findByIdAndUpdate(
            id,
            { $pull: { downvoters: displayName }},
            { new: true }
        );
        if (!updatedPost){
            return res.status(404).json({ message: "Cannot updated Post"})
        }
        res.status(200).json({post: updatedPost})
    }
    catch(error){
        res.status(500).json({message:"Error updating post", error})
    }
})

// app.put('/phreddit/post/:id/addVoter', async(req, res) => {
//     const { id } = req.params;
//     const { displayName } = req.body;
    
//     try{
//         const updatedPost = await Post.findByIdAndUpdate(
//             id,
//             { $push: { votedBy: displayName }},
//             { new: true }
//         );
//         if (!updatedPost){
//             return res.status(404).json({ message: "Cannot updated Post"})
//         }
//         res.status(200).json({post: updatedPost})
//     }
//     catch(error){
//         res.status(500).json({message:"Error updating post", error})
//     }
// })

app.put('/phreddit/comment/:id/addUpvoter', async(req, res) => {
    const { id } = req.params;
    const { displayName } = req.body;
    
    try{
        const updatedComment = await Comment.findByIdAndUpdate(
            id,
            { $push: { upvoters: displayName }},
            { new: true }
        );
        if (!updatedComment){
            return res.status(404).json({ message: "Cannot update Comment"})
        }
        res.status(200).json({comment: updatedComment})
    }
    catch(error){
        res.status(500).json({message:"Error updating comment", error})
    }
})

app.put('/phreddit/comment/:id/removeUpvoter', async(req, res) => {
    const { id } = req.params;
    const { displayName } = req.body;
    
    try{
        const updatedComment = await Comment.findByIdAndUpdate(
            id,
            { $pull: { upvoters: displayName }},
            { new: true }
        );
        if (!updatedComment){
            return res.status(404).json({ message: "Cannot update Comment"})
        }
        res.status(200).json({comment: updatedComment})
    }
    catch(error){
        res.status(500).json({message:"Error updating comment", error})
    }
})

app.put('/phreddit/comment/:id/addDownvoter', async(req, res) => {
    const { id } = req.params;
    const { displayName } = req.body;
    
    try{
        const updatedComment = await Comment.findByIdAndUpdate(
            id,
            { $push: { downvoters: displayName }},
            { new: true }
        );
        if (!updatedComment){
            return res.status(404).json({ message: "Cannot updated Comment"})
        }
        res.status(200).json({comment: updatedComment})
    }
    catch(error){
        res.status(500).json({message:"Error updating comment", error})
    }
})

app.put('/phreddit/comment/:id/removeDownvoter', async(req, res) => {
    const { id } = req.params;
    const { displayName } = req.body;
    
    try{
        const updatedComment = await Comment.findByIdAndUpdate(
            id,
            { $pull: { downvoters: displayName }},
            { new: true }
        );
        if (!updatedComment){
            return res.status(404).json({ message: "Cannot updated Comment"})
        }
        res.status(200).json({comment: updatedComment})
    }
    catch(error){
        res.status(500).json({message:"Error updating comment", error})
    }
})


app.post('/phreddit/register', async (req, res) => {
    const {firstName, lastName, email, displayName, password} = req.body;
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    try {
        const newUser = new User({
            firstName: firstName,
            lastName: lastName,
            email: email,
            displayName: displayName,
            password: hashedPassword,
        });
        const savedUser = await newUser.save();
        res.status(201).json(savedUser);
    } catch (error) {
        res.status(500).json({message: "Error saving comment", error});
    }
});

app.delete('/phreddit/comment/:id', async (req, res) => {
    const { id } = req.params;
    console.log("Comment ID: ", id);
    

    try {
        const deletedComment = await Comment.findByIdAndDelete(id);
        res.status(200).json({ message: "Comment successfully deleted", comment: deletedComment});
    } catch (error) {
        console.error("Error deleting comment:", error);
        res.status(500).json({ message: "Error deleting comment", error });
    }
});

app.delete('/phreddit/post/:id', async(req, res) => {
    const { id } = req.params;

    try{
        const deletedPost = await Post.findByIdAndDelete(id);
        res.status(200).json({message:"Post Successfully deleted", post: deletedPost})
    } catch(error){
        res.status(500).json({message: "Error deleting post"})
    }
})

app.delete('/phreddit/community/:id', async(req, res) => {
    const { id } = req.params;
    try {        
        const deletedCommunity = await Community.findByIdAndDelete(id);
        if (!deletedCommunity) {
            return res.status(404).json({ message: "Community not found" });
        }
        return res.status(200).json({message:"Community Successfully deleted"});
    } catch (error) {
        return res.status(500).json({message: "Error deleting community"});
    }
})

app.delete('/phreddit/user/:id', async(req, res) => {
    const { id } = req.params;
    try {        
        const deletedUser = await User.findByIdAndDelete(id);
        return res.status(200).json({message:"User Successfully deleted", user: deletedUser});
    } catch (error) {
        return res.status(500).json({message: "Error deleting user"});
    }
})

// app.get("/", function (req, res) {
//     res.send("Hello Phreddit!");
// });

if(require.main === module) {
    app.listen(PORT, () =>{
        console.log(`Server is running on port ${PORT}`);
    });
}