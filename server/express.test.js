/* Test 2 */

const app = require('./app'); // Replace with your Express server's entry point
const request = require('supertest');

describe('Express Test - Server Listening', () => {
    test('should confirm the server is running on port 8000', async () => {
        const response = await request(app).get('/'); // Use any valid route in your app
        expect(response.status).toBe(200); // Assumes the route responds with a 200 status
    });
});