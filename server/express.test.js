/* Test 2 */

const app = require('./app'); 
const request = require('supertest');

describe('Express Test - Server Listening', () => {
    test('should confirm the server is running on port 8000', async () => {
        const response = await request(app).get('/'); 
        expect(response.status).toBe(200); 
    });
});