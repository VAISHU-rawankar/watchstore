const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Explicitly load .env
dotenv.config({ path: path.join(__dirname, '.env') });

const checkData = async () => {
    try {
        console.log("Checking database connection...");
        console.log("URI:", process.env.MONGO_URI);

        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected.");

        const connection = mongoose.connection;
        console.log("Database Name:", connection.name);

        const collections = await connection.db.listCollections().toArray();
        console.log("Collections:", collections.map(c => c.name));

        if (collections.find(c => c.name === 'watches')) {
            const count = await connection.db.collection('watches').countDocuments();
            console.log(`'watches' collection has ${count} documents.`);
        } else {
            console.log("'watches' collection does NOT exist.");
        }

        process.exit(0);
    } catch (error) {
        console.error("Error:", error);
        process.exit(1);
    }
};

checkData();
