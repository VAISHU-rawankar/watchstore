const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const app = require('./server'); // Import app without starting it
const importData = require('./seeder'); // Import seeder

const start = async () => {
    try {
        console.log("Starting InMemory MongoDB...");
        const mongod = await MongoMemoryServer.create();
        const uri = mongod.getUri();
        console.log(`InMemory Mongo URI: ${uri}`);

        // Set the env var so other modules could potentially use it if they check process.env inside functions
        process.env.MONGO_URI = uri;

        await mongoose.connect(uri);
        console.log("MongoDB Connected (InMemory)");

        // Seed data
        console.log("Seeding data...");
        await importData(false); // pass false to not exit process

        const PORT = 5000;
        app.listen(PORT, () => {
            console.log(`Standalone Backend running on port ${PORT}`);
            console.log(`API Base: http://localhost:${PORT}/api`);
            console.log(`Ready to accept connections.`);
        });
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

start();
