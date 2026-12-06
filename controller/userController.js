const User=require('../model/userModel')
const bcrypt=require('bcrypt')
const jwt=require('jsonwebtoken')
const googleAuth=require('google-auth-library')
const OAuth2Client=googleAuth.OAuth2Client

const googleClient=new OAuth2Client(process.env.GOOGLE_CLIENT_ID)
// register and login
// register controller
exports.registerController=async(req,res)=>
{
    console.log("Inside RegisterController")
    const {username,email,password}=req.body 
    try
    {
// 1.all field filled aanonn
if(!username || !email || !password)
{
    return res.status(400).json({message:"please fill the fields"})
}
//2. existinguser aanonn
const existinguser=await User.findOne({email})
if(existinguser)
{
    return res.status(409).json({message:"User already exist"})
}
// 3.hash password
const hashpassword=await bcrypt.hash(password,10)
// 4.create user
const newUser=new User({
    username,
    email,
    password:hashpassword
});
// 5.save user
await newUser.save();

return res.status(200).json("user added successfully")

    }
    catch(err)
    {
        return res.status(500).json({
            message:"Internal server error",
            err:err.message
        })
    }
}
// login controller
exports.loginController=async(req,res)=>
{
    console.log("Inside LoginController");
    const {email,password}=req.body
    try
    {
//    filled field
if(!email || !password)
{
   return res.status(400).json({message:"please filled the field"})
}
 const userEmail= email.trim()
// existinguser aanonn nokkanam
const existinguser=await User.findOne({email:userEmail})
console.log(existinguser)
if(!existinguser)
{
    return res.status(404).json({message:"User not found"})
}
if(!existinguser.password)
{
    return res.status(400).json({
        message:"Please login using Google"
    })
}// /compare password
const comparepassword=await bcrypt.compare(password,existinguser.password)
if(!comparepassword)
{
    return res.status(401).json({message:"Invalid password"})
}
// generate the password
// jwt.sign(payload,secret_key)
// payload means token store cheyunna user data aanu
const token=jwt.sign({userMail:existinguser.email,userRole:existinguser.role},process.env.JWT_SECRET_KEY)
console.log("Generated Token:", token)
 return res.status(200).json({message:"Login successfull",
    user:existinguser,token
})
    }
    catch(err)
    {
     return res.status(500).json({message:"Internal serror error",
        err:err.message
     })   
    }
}
// view all userdetails
exports.viewAllUserController=async(req,res)=>
{
    console.log("Inside viewAllUserController")
    try
    {
     const users=await User.find().select('-password').sort({createdAt:-1})
     console.log(users)
     if(users.length===0)
     {
        return res.status(404).json({message:"No users found"})
     }
     return res.status(200).json({message:"users get successfully",
        users
     })
    }
    catch(err)
    {
        return res.status(500).json({message:"Internal server error",
            err:err.message
        })
    }
}

// userEdit profile
exports.updateUserProfileController=async(req,res)=>
{
   console.log("Inside updateUserProfileController");
   const {id}=req.params
   const email= req.payload
   const {username,password,bio}=req.body
   try
   {
     const updatedata={}
     if(username !== undefined)
     {
        updatedata.username =username
     }
     if(bio !== undefined)
     {
        updatedata.bio =bio
     }
      // Password update
     if(password)
     {
        updatedata.password=await bcrypt.hash(password,10)
     }
    //  upload images
    if(req.file)
    {
        updatedata.picture=`${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`
    }
     const updateuser=await User.findOneAndUpdate({_id:id,email:email},{$set:updatedata},{new:true}).select('-password')

    if(!updateuser)
    {
      return res.status(404).json({message:"user not found"})
    }

     return res.status(200).json({message:"updated user successfull",user:updateuser})
   }
   catch(err)
   {
    console.log(err)
    return res.status(500).json({message:"UserProfile Update failed"})
   }
}
// google login
exports.googleLoginController=async(req,res)=>
{
    const {credential} =req.body
    console.log("Inside GoogleLoginController");
    try
    {
// 1. Check Google credential
if(!credential)
{
    return res.status(400).json({message:"Credential is missing"})
}

   // 2. Verify Google ID token
     const ticket= await googleClient.verifyIdToken(
        {
           idToken: credential,
           audience: process.env.GOOGLE_CLIENT_ID
        }
     )

    //  google details edukkuka
    const payload=ticket.getPayload()

    const googleID=payload.sub
    const username=payload.name
    const email=payload.email
    const picture=payload.picture

 //Google email verified aano ennu chek cheyyunnu.
    if(!payload.email_verified)
    {
        return res.status(401).json({message:"Google Email is not verified"})
    }
     // 5. Check existing user
     let existinguser=await User.findOne({email})
      // 6. Check Google account linking
      if(existinguser)

      {
        if(existinguser.googleID && 
    existinguser.googleID !== googleID)
   {
   return res.status(409).json(
    {message: "This email is linked to another Google account"}
   )
   }
    // Link Google ID
    if(!existinguser.googleID)
    {
        existinguser.googleID=googleID
    }

    // Update profile picture
    if(picture)
    {
        existinguser.picture =picture
    }
    await existinguser.save()

      }
   
    else
    {
          // 7. Create new Google user
         existinguser= new User(
            {
                  username,
                email,
                googleID,
                picture
            }
          )
          await existinguser.save()
    }
     // 8. Generate JWT token
     const token=jwt.sign(
        {
            userMail:existinguser.email,
            userRole:existinguser.role
        },process.env.JWT_SECRET_KEY,{expiresIn:'1d'}
     )
     const userData=existinguser.toObject()
     delete userData.password
      // 10. Send response
      return res.status(200).json({message:"Google Login successful",user:userData,token})
    }
    
    catch(err)
    {
        console.log("Google login error",err.message)
        return res.status(500).json({message:"Google Authentication failed",
            error:err.message
        })
    }
}
// admin view details fetch cheyth kanikkan
exports.viewAdminProfileController=async(req,res)=>
{
    console.log("Inside Admin Profile Fetch Details Contrroller")
      const userMail = req.payload
    try
    {
        const admin=await User.findOne({email:userMail,role:'admin'}).select('-password')
        console.log("Admin Details:", admin)

        if(!admin)
        {
            return res.status(404).json({message:"Admin is not found"})
        }
        return res.status(200).json({message:"Admin profile fetched successfully",admin})
    }
    catch(err)
    {
        console.log(err)
        return res.status(500).json({message:"Admin profile fetch Internal server error"})
    }
}