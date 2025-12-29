const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const User = require('../../models/user.model');
const BoardGame = require('../../models/boardgame.model');
const Friendship = require('../../models/friendship.model');

let mongoServer;

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    await mongoose.connect(mongoUri);
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});

afterEach(async () => {
    const collections = mongoose.connection.collections;
    for (const key in collections) {
        await collections[key].deleteMany();
    }
});

describe('User Model', () => {
    describe('User Creation', () => {
        it('should create a user with valid data', async () => {
            const userData = {
                username: 'testuser',
                email: 'test@example.com',
                password: 'Password123!',
                firstName: 'Test',
                lastName: 'User'
            };

            const user = new User(userData);
            const savedUser = await user.save();

            expect(savedUser._id).toBeDefined();
            expect(savedUser.username).toBe(userData.username);
            expect(savedUser.email).toBe(userData.email);
            expect(savedUser.password).not.toBe(userData.password); // Should be hashed
        });

        it('should require username', async () => {
            const user = new User({
                email: 'test@example.com',
                password: 'Password123!'
            });

            await expect(user.save()).rejects.toThrow();
        });

        it('should require email', async () => {
            const user = new User({
                username: 'testuser',
                password: 'Password123!'
            });

            await expect(user.save()).rejects.toThrow();
        });

        it('should enforce unique username', async () => {
            const userData = {
                username: 'testuser',
                email: 'test1@example.com',
                password: 'Password123!'
            };

            await User.create(userData);

            const duplicateUser = new User({
                username: 'testuser',
                email: 'test2@example.com',
                password: 'Password123!'
            });

            await expect(duplicateUser.save()).rejects.toThrow();
        });

        it('should enforce unique email', async () => {
            const userData = {
                username: 'testuser1',
                email: 'test@example.com',
                password: 'Password123!'
            };

            await User.create(userData);

            const duplicateUser = new User({
                username: 'testuser2',
                email: 'test@example.com',
                password: 'Password123!'
            });

            await expect(duplicateUser.save()).rejects.toThrow();
        });
    });
});

describe('BoardGame Model', () => {
    let testUser;

    beforeEach(async () => {
        testUser = await User.create({
            username: 'testuser',
            email: 'test@example.com',
            password: 'Password123!'
        });
    });

    describe('BoardGame Creation', () => {
        it('should create a board game with valid data', async () => {
            const gameData = {
                name: 'Catan',
                userId: testUser._id,
                playerCount: { min: 3, max: 4 },
                playTime: 60,
                complexity: 2.5
            };

            const game = new BoardGame(gameData);
            const savedGame = await game.save();

            expect(savedGame._id).toBeDefined();
            expect(savedGame.name).toBe(gameData.name);
            expect(savedGame.userId.toString()).toBe(testUser._id.toString());
        });

        it('should require name', async () => {
            const game = new BoardGame({
                userId: testUser._id
            });

            await expect(game.save()).rejects.toThrow();
        });

        it('should require userId', async () => {
            const game = new BoardGame({
                name: 'Catan'
            });

            await expect(game.save()).rejects.toThrow();
        });

        it('should set default values', async () => {
            const game = new BoardGame({
                name: 'Catan',
                userId: testUser._id
            });

            const savedGame = await game.save();

            expect(savedGame.playerCount.min).toBe(1);
            expect(savedGame.playerCount.max).toBe(4);
            expect(savedGame.owned).toBe(true);
            expect(savedGame.forTrade).toBe(false);
            expect(savedGame.wantToBuy).toBe(false);
        });

        it('should allow expansions array', async () => {
            const game = new BoardGame({
                name: 'Catan',
                userId: testUser._id,
                expansions: [
                    { name: 'Seafarers', owned: true },
                    { name: 'Cities & Knights', owned: false }
                ]
            });

            const savedGame = await game.save();

            expect(savedGame.expansions).toHaveLength(2);
            expect(savedGame.expansions[0].name).toBe('Seafarers');
            expect(savedGame.expansions[0].owned).toBe(true);
        });

        it('should track loan status', async () => {
            const game = new BoardGame({
                name: 'Catan',
                userId: testUser._id,
                loanedOut: true,
                loanedTo: 'John Doe',
                loanDate: new Date()
            });

            const savedGame = await game.save();

            expect(savedGame.loanedOut).toBe(true);
            expect(savedGame.loanedTo).toBe('John Doe');
            expect(savedGame.loanDate).toBeDefined();
        });
    });
});

describe('Friendship Model', () => {
    let user1, user2;

    beforeEach(async () => {
        user1 = await User.create({
            username: 'user1',
            email: 'user1@example.com',
            password: 'Password123!'
        });

        user2 = await User.create({
            username: 'user2',
            email: 'user2@example.com',
            password: 'Password123!'
        });
    });

    describe('Friendship Creation', () => {
        it('should create a friendship with valid data', async () => {
            const friendshipData = {
                requester: user1._id,
                recipient: user2._id,
                status: 'pending'
            };

            const friendship = new Friendship(friendshipData);
            const savedFriendship = await friendship.save();

            expect(savedFriendship._id).toBeDefined();
            expect(savedFriendship.requester.toString()).toBe(user1._id.toString());
            expect(savedFriendship.recipient.toString()).toBe(user2._id.toString());
            expect(savedFriendship.status).toBe('pending');
        });

        it('should require requester', async () => {
            const friendship = new Friendship({
                recipient: user2._id,
                status: 'pending'
            });

            await expect(friendship.save()).rejects.toThrow();
        });

        it('should require recipient', async () => {
            const friendship = new Friendship({
                requester: user1._id,
                status: 'pending'
            });

            await expect(friendship.save()).rejects.toThrow();
        });

        it('should default to pending status', async () => {
            const friendship = new Friendship({
                requester: user1._id,
                recipient: user2._id
            });

            const savedFriendship = await friendship.save();

            expect(savedFriendship.status).toBe('pending');
        });

        it('should allow accepted status', async () => {
            const friendship = new Friendship({
                requester: user1._id,
                recipient: user2._id,
                status: 'accepted'
            });

            const savedFriendship = await friendship.save();

            expect(savedFriendship.status).toBe('accepted');
        });

        it('should allow declined status', async () => {
            const friendship = new Friendship({
                requester: user1._id,
                recipient: user2._id,
                status: 'declined'
            });

            const savedFriendship = await friendship.save();

            expect(savedFriendship.status).toBe('declined');
        });

        it('should store timestamps', async () => {
            const friendship = new Friendship({
                requester: user1._id,
                recipient: user2._id
            });

            const savedFriendship = await friendship.save();

            expect(savedFriendship.createdAt).toBeDefined();
            expect(savedFriendship.updatedAt).toBeDefined();
        });
    });
});
