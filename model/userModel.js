const mongoose=require('mongoose')

const userSchema=new mongoose.Schema
({
    username:
    {
        type:String,
        required:true
    },
    email:
    {
        type:String,
        required:true,
        unique:true
    },
    // google login cheyyumbo password venda
    // so required enmn koduthitt parassword koduthal ath reject aayi povum
    password:
    {
        type:String,
        required:function()
        {
            return !this.googleID;
        }
    },
    picture: {
    type: String,
     default: "https://th.bing.com/th/id/OIP.u__lnS7VeRD27KDXfxKzBgHaHa?w=258&h=260&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3"
    },
    bio:
    {
        type:String,
        default:"Bookstore User"
    },
    role:
    {
        type:String,
        default:"user"
    },
    // google authentication nu vendi
    googleID:
    {
        type:String,
        default:null
    }
});
const  User=mongoose.model('User',userSchema);
module.exports=User