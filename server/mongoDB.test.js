/* Test 1 */

const mongoose = require('mongoose');
const Post = require('./models/posts'); 
const Comment = require('./models/comments');

describe('MongoDB Test - Post Deletion', () => {
    let testPost, testComments;

    beforeAll(async () => {
        // Connect to a test database
        mongoose.connect('mongodb://localhost:27017/testdb', {})
            .then(() => console.log('Connected to MongoDB'))
            .catch((err) => console.error('MongoDB connection error:', err));

        // Create a test post
        testPost = await Post.create({
            title: 'Test Post',
            content: 'Test Content',
            postedBy: 'Test User'

        });

        // Create test comments
        testComments = await Comment.create([
            { content: 'Test Comment 1', postId: testPost._id , commentedBy: 'Test User 1' },
            { content: 'Test Comment 2', postId: testPost._id , commentedBy: 'Test User 2'},
        ]);
    });

    afterAll(async () => {
        // Clean up the database
        await Post.deleteMany({});
        await Comment.deleteMany({});
        await mongoose.connection.close();
    });

    test('should delete post and its comments', async () => {
        // Collect IDs for deletion
        const postId = testPost._id;
        const commentIds = testComments.map((comment) => comment._id);

        // Delete the post
        await Post.findByIdAndDelete(postId);
        await Comment.deleteMany({ postId });

        // Query the database
        const deletedPost = await Post.findById(postId);
        const deletedComments = await Comment.find({ _id: { $in: commentIds } });
        console.log("Deleted Comments: ", deletedComments);
        

        // Assertions
        expect(deletedPost).toBeNull();
        expect(deletedComments.length).toBe(2);
    });
});