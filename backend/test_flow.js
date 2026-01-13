// Using global fetch (Node 18+)
// If node-fetch is not installed, we might need to rely on global fetch if Node 18+.
// Let's assume global fetch exists or we can write a simple http wrapper.
// Actually, safer to use http module if unsure, but fetch is much cleaner.
// I will attempt to use global fetch first.

const BASE_URL = 'http://localhost:5000/api';

async function runTest() {
    console.log("=== STARTING END-TO-END BACKEND TEST ===");

    // 1. Register User
    const userEmail = `testuser_${Date.now()}@example.com`;
    const userPass = 'password123';
    console.log(`\n1. Registering user: ${userEmail}`);

    let res = await fetch(`${BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Test User', email: userEmail, password: userPass })
    });

    let data = await res.json();
    if (!res.ok) {
        console.error('Registration failed:', data);
        if (data.message !== 'User already exists') process.exit(1);
        // If exists, try login
    } else {
        console.log('Registration successful:', data._id);
    }

    // 2. Login User
    console.log(`\n2. Logging in user...`);
    res = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail, password: userPass })
    });
    const userData = await res.json();
    if (!res.ok) {
        console.error('Login failed:', userData);
        process.exit(1);
    }
    const token = userData.token;
    const userId = userData._id;
    console.log('Login successful. Token received.');

    // 3. Get Watches
    console.log(`\n3. Fetching watches...`);
    res = await fetch(`${BASE_URL}/watches?limit=5`);
    const watchesData = await res.json();
    console.log(`Fetched ${watchesData.watches.length} watches.`);

    if (watchesData.watches.length === 0) {
        console.error("No watches found! Run seeder first.");
        process.exit(1);
    }
    const targetWatch = watchesData.watches[0];
    console.log(`Selected Watch: ${targetWatch.name} (ID: ${targetWatch._id})`);

    // 4. Add to Cart
    console.log(`\n4. Adding watch to cart...`);
    res = await fetch(`${BASE_URL}/cart/${userId}/items`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ watchId: targetWatch._id, quantity: 2 })
    });
    const cartData = await res.json();
    console.log(`Added to cart. User cart has ${cartData.length} items.`);

    // 5. Place Order
    console.log(`\n5. Placing Order...`);
    const orderItems = [{
        name: targetWatch.name,
        qty: 2,
        img: targetWatch.img,
        price: targetWatch.price,
        watch: targetWatch._id
    }];

    // Parse price just to be safe for total calculation, though backend might not validate math strictly
    const priceNum = parseFloat(targetWatch.price.replace(/[^0-9.]/g, '')) || 1000;
    const totalPrice = priceNum * 2;

    res = await fetch(`${BASE_URL}/orders`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
            orderItems,
            totalPrice,
            paymentInfo: { id: 'TEST_PAY_1', status: 'Paid' },
            userId: userId // Backend expects this or uses req.user
        })
    });
    const orderData = await res.json();
    if (res.ok) {
        console.log(`Order placed successfully! Order ID: ${orderData._id}`);
    } else {
        console.error('Order placement failed:', orderData);
    }

    // 6. Admin Login
    console.log(`\n6. Logging in as Admin...`);
    // Seeder creates admin@example.com / password123
    res = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'admin@example.com', password: 'password123' })
    });
    const adminData = await res.json();
    if (!res.ok) {
        console.error('Admin login failed:', adminData);
        process.exit(1);
    }
    const adminToken = adminData.token;
    console.log('Admin logged in.');

    // 7. Admin Add Watch
    console.log(`\n7. Admin: Adding new watch...`);
    const newWatch = {
        name: "TEST WATCH " + Date.now(),
        desc: "Automated Test Watch",
        price: "₹ 99,999",
        img: "http://localhost:5000/uploads/W1.png",
        gender: "men",
        brand: "TEST BRAND"
    };

    res = await fetch(`${BASE_URL}/watches`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(newWatch)
    });
    const createdWatch = await res.json();
    if (res.ok) {
        console.log(`Watch created: ${createdWatch.name} (ID: ${createdWatch._id})`);
    } else {
        console.error('Watch creation failed:', createdWatch);
    }

    // 8. Verify Watch in Public List
    console.log(`\n8. Verifying new watch in public list...`);
    res = await fetch(`${BASE_URL}/watches?search=${createdWatch.name}`);
    const searchData = await res.json();
    const found = searchData.watches.find(w => w._id === createdWatch._id);
    if (found) {
        console.log("SUCCESS: New watch is visible in public store.");
    } else {
        console.error("FAILURE: New watch not found in public list.");
    }

    // 9. Admin view orders
    console.log(`\n9. Admin: Checking orders...`);
    res = await fetch(`${BASE_URL}/orders`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    const allOrders = await res.json();
    console.log(`Admin sees ${allOrders.length} orders total.`);
    const myOrder = allOrders.find(o => o._id === orderData._id);
    if (myOrder) {
        console.log(`SUCCESS: Admin successfully sees the new user order (ID: ${myOrder._id}, Status: ${myOrder.status}).`);
    } else {
        console.error("FAILURE: Admin cannot find the new order.");
    }

    console.log("\n=== TEST COMPLETED ===");
}

runTest().catch(err => console.error("Test Script Error:", err));
