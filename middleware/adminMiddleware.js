const jwt = require('jsonwebtoken')

const adminMiddleware=async(req,res,next)=>
{
    console.log("Inside AdminMiddleware")
    // get token from request folder
    const authHeader=req.headers['authorization']
if(!authHeader)
    
{
    return res.status(401).json({message:"Authorization failed! Token missing"})
}
const token=authHeader.split(" ")[1]
    if(!token)
        
   {
    return res.status(401).json({message:"Authorization failed! Token missing"})
}
      try
    {
        // verify token
        const jwtResponse=jwt.verify(token,process.env.JWT_SECRET_KEY)
        // get user details from token
        req.payload=jwtResponse.userMail
        req.role=jwtResponse.userRole
        // check admin role
        if(jwtResponse.userRole === "admin")
        {
           return next()
        }
    
        else
        {
              return res.status(403).json({
                message:  "Authorization failed! Admin access only"
            })
        }
    }
    catch(err)
    {
        console.log(err)
        return res.status(401).json({
    message:"Authorization failed! Invalid token"
})
    }
}
module.exports=adminMiddleware