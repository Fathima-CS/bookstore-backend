const contacts=require('../model/contactsModel')

exports.addContactsDetailsController=async(req,res)=>
{
    console.log("Inside AddContactsController");
    const{username,email,message}=req.body
    try
    {
        if(!username || !email || !message)
        {
            return res.status(400).json({message:"Please fill the form completely !!!"})
        }
        const emailPattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/

        if(!emailPattern.test(email))
        {
            return res.status(400).json({message:"Please fill all fields"})
        }
        const newContacts=new contacts(
            {
                username,
                email,
                message
            })
            await newContacts.save()

        return res.status(200).json({message:"contacts added successfully",contacts:newContacts})

    }
    catch(err)
    {
        console.log(err)
        return res.status(500).json({message:"Internal server error",error:err.message})
    }
}

exports.viewAllContactsController=async(req,res)=>
{
    console.log("Inside viewAllContactsController")

    try
    {
    const allContents=await contacts.find().sort({createdAt:-1})
if(allContents.length === 0)
{
return res.status(404).json({message: "No contacts found"})
}
return res.status(200).json({message:"Contents fetched successfully",contacts:allContents})
    }
    catch(err)
    {
        console.log(err)
        return res.status(500).json({message:"Contact message display internal server error",
            error:err.message
        })
    }
}