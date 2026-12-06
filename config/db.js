const mongoose=require('mongoose')
const connectionString=process.env.DBCONNECTIONSTRING
mongoose.connect(connectionString).then(()=>
{
    console.log("Database connected");
    console.log(mongoose.connection.name)
}).catch((err)=>
{
    console.log("Database connection failed");
    console.log(err)
})