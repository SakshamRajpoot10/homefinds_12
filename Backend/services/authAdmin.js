const userModel = require('../models/users');
const bcrypt = require('bcrypt');
require('dotenv').config();

async function adminAccount() {
    try {
        const existingadmin = await userModel.findOne({ userName: "saksham1800t" });
        if (!existingadmin) {
            const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
            const admin = new userModel({
                name: "Saksham Rajpoot",
                userName: "saksham1800t",
                password: hashedPassword,
                email: "sakshamrajpoot094@gmail.com",
                contact: "+91-7668579577",
                address: "2318, Mohalla Rathiya, Bharatpur road, Achhnera, Agra",
                pincode: 283101,
                role: "admin"
            });
            const savedAdmin = await admin.save();
            console.log("Admin account created");
        }
    } catch (error) {
        console.log("Error login admin account", error);
    }
}

module.exports = { adminAccount };