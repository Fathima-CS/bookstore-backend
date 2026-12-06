// 1.import express,cors,dotenv
require('dotenv').config()
const express=require('express')
const cors=require('cors');
require('./config/db')
const route=require('./routes/routing')
const bookController=require('./controller/bookController')
// create server using express
const bookstoreServer=express();
const path=require('path')
// enable cors in express server
bookstoreServer.use(cors())
// Stripe Webhook
bookstoreServer.post(
    '/webhook',
    express.raw({type:'application/json'}),
    bookController.stripeWebhookController
)
// middleware
bookstoreServer.use(express.json())
// Make uploaded images accessible
bookstoreServer.use('/uploads',express.static(path.join(__dirname,'uploads')))
// Routes
bookstoreServer.use(route)

const PORT=3000
bookstoreServer.listen(PORT,()=>
{
    console.log("BookStore Server Started");

})
bookstoreServer.get('/',(req,res)=>
{
    res.status(200).send(`<h1>Bookstore server started...And waiting for client request</h1>`)
})