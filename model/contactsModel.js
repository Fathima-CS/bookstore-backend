const mongoose=require('mongoose')

const contactSchema=new mongoose.Schema({
    username:{
        type:String,
        required:true,
        trim:true
    },
    email:
    {
        type:String,
        required:true,
        trim:true
    },
    message:
    {
        type:String,
        required:true,
        trim:true
   } },
    {
        timestamps:true
    }

)
const contacts=mongoose.model('contacts',contactSchema)
module.exports=contacts