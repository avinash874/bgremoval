import jwt from 'jsonwebtoken'

// middleware Function to decode jwt token to get clerkId
const authUser = async (req,res,next) => {
    try {
        const {token} = req.headers
        if(!token){
            return res.json({success:false,message:'Not Authorized Login Again'})
        }

        const token_decode = jwt.decode(token)
        const clerkId = token_decode?.clerkId || token_decode?.sub
        if (!clerkId) {
            return res.json({ success: false, message: 'Invalid token' })
        }
        req.body = req.body || {}
        req.body.clerkId = clerkId
        next()

    } catch (error) {
        console.log(error.message);
        res.json({success:false,message:error.message})
    }
}

export default authUser