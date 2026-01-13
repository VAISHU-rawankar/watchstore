const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Watch = require('./models/Watch');
const connectDB = require('./config/db');

dotenv.config();

const watches = [
    {
        name: "JACOB & CO. EPIC X",
        desc: "Automatic • Sport Strap",
        price: "₹ 6,19,000",
        img: "http://localhost:5000/uploads/W1.png",
        gender: "men",
    },
    {
        name: "H. MOSER & CIE.",
        desc: "Chronograph • Leather",
        price: "₹ 10,69,200",
        img: "http://localhost:5000/uploads/W2.png",
        gender: "men",
    },
    {
        name: "BVLGARI OCTO",
        desc: "Limited Edition • Bold",
        price: "₹ 31,00,000",
        img: "http://localhost:5000/uploads/W3.png",
        gender: "men",
    },
    {
        name: "IWC PORTUGIESER",
        desc: "Skeleton • Titanium",
        price: "₹ 24,50,000",
        img: "http://localhost:5000/uploads/W4.png",
        gender: "men",
    },
    {
        name: "BELL & ROSS URBAN",
        desc: "Minimal • Purple Dial",
        price: "₹ 33,00,000",
        img: "http://localhost:5000/uploads/W5.png",
        gender: "men",
    },
    {
        name: "D1 MILANO",
        desc: "Classic • Dress",
        price: "₹ 38,40,000",
        img: "http://localhost:5000/uploads/W6.png",
        gender: "men",
    },
    {
        name: "LONGINES ELEGANCE",
        desc: "Quartz • Mesh Strap",
        price: "₹ 2,99,000",
        img: "http://localhost:5000/uploads/W7.png",
        gender: "women",
    },
    {
        name: "RADO CENTRIX",
        desc: "Slim • Steel",
        price: "₹ 1,49,000",
        img: "http://localhost:5000/uploads/W8.png",
        gender: "women",
    },
    {
        name: "BVLGARI SERPENTI",
        desc: "Slim • Steel",
        price: "₹ 1,49,000",
        img: "http://localhost:5000/uploads/W9.png",
        gender: "women",
    },
    {
        name: "ORIS AQUIS",
        desc: "Slim • Steel",
        price: "₹ 1,49,000",
        img: "http://localhost:5000/uploads/W10.png",
        gender: "women",
    },
    {
        name: "OMEGA",
        desc: "Slim • Steel",
        price: "₹ 1,49,000",
        img: "http://localhost:5000/uploads/W11.png",
        gender: "women",
    },
    {
        name: "MASERATI LIFESTYLE",
        desc: "Slim • Steel",
        price: "₹ 1,49,000",
        img: "http://localhost:5000/uploads/W12.png",
        gender: "women",
    },
];

const importData = async (exitProcess = true) => {
    try {
        await Watch.deleteMany();
        await User.deleteMany();

        await Watch.insertMany(watches);

        const adminUser = new User({
            name: 'Admin User',
            email: 'admin@example.com',
            password: 'password123',
            isAdmin: true,
        });

        await adminUser.save();

        const normalUser = new User({
            name: 'John Doe',
            email: 'user@example.com',
            password: 'password123',
            isAdmin: false,
        });

        await normalUser.save();

        console.log('Data Imported!');
        if (exitProcess) {
            process.exit();
        }
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

if (require.main === module) {
    connectDB();
    importData();
}

module.exports = importData;
