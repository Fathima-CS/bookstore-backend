const jwt=require('jsonwebtoken')

const jwtMiddleware=(req,res,next)=>
{
    console.log("Inside JWT Middleware");
    const token=req.headers['authorization']?.split(" ")[1]
    if(token)
    {
        try{
            // jwt.verify(token,secret_key)
          const jwtResponse=jwt.verify(token,process.env.JWT_SECRET_KEY)
          console.log(jwtResponse)
        //   email req payloadikk koduthu
          req.payload=jwtResponse.userMail
           // Move to next middleware/controller
          next()
        }
        catch(err)
        {
         res.status(401).json({message:"Authorisation failed !!! Invalid token...."})
        }
        
    }
    else{
        res.status(401).json({message:"Authorisation failed !!! Token Missing...."}) 
        }
}
module.exports=jwtMiddleware