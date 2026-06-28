import { Webhook } from 'svix'
import userModel from '../models/userModel.js'
import razorpay from "razorpay";
import transactionModel from '../models/transactionModel.js';
import crypto from 'crypto'
// import { orderBy } from 'lodash';

// API Controller Function to Manage Clerk User with database
// http://localhost:4000/api/user/webhooks
const clerkWebhooks = async (req, res) => {

    try {
        // Create a Svix instance with clerk webhook secret.
        const whook = new Webhook(process.env.CLERK_WEBHOOK_SECRET)
       console.log("Webhook received:", req.body);

        
        await whook.verify(JSON.stringify(req.body), {
            "svix-id": req.headers["svix-id"],
            "svix-timestamp": req.headers["svix-timestamp"],
            "svix-signature": req.headers["svix-signature"],
        })
        const { data, type } = req.body
        console.log('Clerk webhook event:', type, data)
        switch (type) {
            case "user.created": {
                const userData = {
                    clerkId: data.id,
                    email: data.email_addresses[0].email_address,
                    firstName: data.first_name,
                    lastName: data.last_name,
                    photo: data.image_url
                }
                try {
                    await userModel.create(userData)
                    console.log('User created in MongoDB:', userData)
                } catch (err) {
                    if (err.code === 11000) {
                        // Duplicate key error, user already exists
                        console.log('User already exists:', userData.clerkId)
                    } else {
                        throw err
                    }
                }
                res.json({ success: true })
                break;
            }
            case "user.updated": {
                const userData = {
                    email: data.email_addresses[0].email_address,
                    firstName: data.first_name,
                    lastName: data.last_name,
                    photo: data.image_url
                }
                await userModel.findOneAndUpdate({ clerkId: data.id }, userData)
                res.json({ success: true })
                break;
            }
            case "user.deleted": {
                await userModel.findOneAndDelete({ clerkId: data.id })
                res.json({ success: true })
                break;
            }
            default:
                res.json({ success: true, message: 'Unhandled event' })
                break;
        }
    } catch (error) {
        console.log('Webhook error:', error.message);
        res.status(500).json({ success: false, message: error.message })

    }
}

// API Controller function to get user available credit data

const userCredits = async (req, res) => {
    try {
        const { clerkId } = req.body

        const userData = await userModel.findOne({ clerkId })

        if (!userData) {
            return res.json({ success: false, message: 'User not found' })
        }

        res.json({ success: true, credits: userData.creditBalance })


    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message })

    }
}

//gateway initialize
const razorpayInstance = new razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
})

//API to make payment for credits
const paymentRozerPay = async (req, res) => {
    try {

        const { clerkId, planId } = req.body
        const userData = await userModel.findOne({ clerkId })
        // res.json({success: true, credits: userData.creditBalance})

        if (!userData || !planId) {
            return res.json({ success: false, message: 'Invalid credentials' })
        }

        let credits, plan, amount, date

        switch (planId) {
            case 'Basic':
                plan = 'Basic'
                credits = 100
                amount = 10
                break;

            case 'Advanced':
                plan = 'Advanced'
                credits = 500
                amount = 50
                break;

            case 'Business':
                plan = 'Business'
                credits = 5000
                amount = 250
                break;

            default:
                return res.json({ success: false, message: 'Invalid plan selected' })
        }

        date = Date.now()

        //creating Transaction
        const transactionData = {
            clerkId,
            plan, 
            amount, 
            credits, 
            date

        }
// save database
        const newTransaction = await transactionModel.create(transactionData)
        
        const options = {
            amount: amount * 100,
            currency: process.env.CURRENCY || 'INR',
            receipt: newTransaction._id.toString(),
        }

        const order = await razorpayInstance.orders.create(options)
        res.json({ success: true, order })

    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message })
    }
}

// API Controller function to verify razorpay payment
const verifyRazorpay = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.json({ success: false, message: 'Payment verification failed' })
        }

        const sign = razorpay_order_id + "|" + razorpay_payment_id
        const expectedSign = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(sign.toString())
            .digest('hex')

        if (expectedSign !== razorpay_signature) {
            return res.json({ success: false, message: 'Invalid payment signature' })
        }

        const orderInfo = await razorpayInstance.orders.fetch(razorpay_order_id)
        const transactionData = await transactionModel.findById(orderInfo.receipt)

        if (!transactionData) {
            return res.json({ success: false, message: 'Transaction not found' })
        }

        const userData = await userModel.findOne({ clerkId: transactionData.clerkId })
        if (!userData) {
            return res.json({ success: false, message: 'User not found' })
        }

        if (transactionData.payment) {
            return res.json({
                success: true,
                message: 'Credits already added',
                credits: userData.creditBalance,
            })
        }

        const creditBalance = userData.creditBalance + transactionData.credits
        await userModel.findByIdAndUpdate(userData._id, { creditBalance })
        await transactionModel.findByIdAndUpdate(transactionData._id, { payment: true })

        res.json({
            success: true,
            message: 'Credits added',
            credits: creditBalance,
            creditsAdded: transactionData.credits,
        })

    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message })
    }
}

export { clerkWebhooks, userCredits ,paymentRozerPay,verifyRazorpay }
