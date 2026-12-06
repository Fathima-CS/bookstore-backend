const Book=require('../model/bookModel')
const User=require('../model/userModel')
 const stripe = require('stripe')(process.env.STRIPESECRET);
// add Book controller
exports.addBookController=async(req,res)=>
{
    console.log("inside AddBookController")
    const{bookTitle,author,noOfPages,ogPrice,discountPrice,imageURL,language,publisher,isbn,category,abstract}=req.body
    const sellerMail=req.payload
    try
    {

    //1. filled the all field
    if(!bookTitle || !author || !noOfPages || !ogPrice ||!discountPrice || !imageURL || !language || !publisher ||!isbn || !category || !abstract)
    {
        return res.status(400).json({message:"please fill the field"})
    }
    if(!sellerMail)
    {
        return res.status(401).json({message:"please login again"})
    }
    // alredy book existing aanonn
    const existingBook=await Book.findOne({isbn})
    if(existingBook)
    {
        return res.status(409).json({message:"Book already exists"})
    }
    // upload images codes
    const files=req.files || []
    if(files.length === 0)
    {
        return res.status(400).json({message:"Please upload book images"})
    }

    const uploadImages=files.map((file)=>
    {
        return `${req.protocol}://${req.get('host')}/uploads/${file.filename}`
    })
    // create book into databse model book
    const newBook=new Book(
        {
            bookTitle,author,noOfPages,ogPrice,discountPrice,imageURL,language,publisher,isbn,category,abstract,sellerMail,uploadImages
        }
    )
    // save the newbook
    await newBook.save();
    return res.status(200).json({message:"Book Details added successfully"})
    }
    catch(err)
    {
        return res.status(500).json({message:"internal server error",
            err:err.message
        })
    }
}
// view all books
exports.viewallBookController=async(req,res)=>
{
    console.log("Inside viewallBookController")
    try
    {
     const book=await Book.find({status:'available'});
     console.log(book)
     if(book.length === 0)
     {
      return res.status(404).json({message:"No book found"})
     }
     return res.status(200).json({message:"book details get successfully",
     book
     })
    }
    catch(err)
    {
        return res.status(500).json({message:"Internal server error",
            err:err.message
        })
    }
}
exports.viewallBookAdminController=async(req,res)=>
{
    console.log("Inside viewallBookController")
    try
    {
     const book=await Book.find().sort({createdAt:-1});
     console.log(book)
     if(book.length === 0)
     {
      return res.status(404).json({message:"No book found"})
     }
     return res.status(200).json({message:"book details get successfully",
     book
     })
    }
    catch(err)
    {
        return res.status(500).json({message:"Internal server error",
            err:err.message
        })
    }
}
// view one book details
exports.viewSingleBookController=async(req,res)=>
{
    console.log("Inside viewSingleBookController");
    const {id}=req.params
    try
    {
     const singleBook=await Book.findById(id)
     if(!singleBook)
     {
        return res.status(404).json({message:"No book details found"})
     }
     return res.status(200).json({message:"single Book details get successfully",book:singleBook});
    }
    catch(err)
    {
        return res.status(500).json({message:"Internal server error",
            err:err.message
        })
    }
}
// view all latest books
exports.viewAllLatestBooksController=async(req,res)=>
{
console.log("inside viewAllLatestBooks");
try
{
    // 1 ascending and -1 desecending order
    // ascending order means smallest to largest
    // desecending order means largest to smallest
    // .sort({ fieldName: order })
  const books=await Book.find().sort({createdAt:-1}).limit(4)
   if(books.length === 0)
   {
    return res.status(404).json({message:"No books found"})
   }
return res.status(200).
json({message: "Latest books fetched successfully",
    book:books
})
}
catch(err)
{
    return res.status(500).json({message:"Internal  server error",
        err:err.message
    })
}
}
// view seller addbook
exports.viewSellerAddBooks=async(req,res)=> 
{
    console.log("inside View Seller add books")
    const sellerMail=req.payload
    try
    {
        const sellerBooks=await Book.find({sellerMail}).sort({createdAt:-1})

        if(sellerBooks.length == 0)
        {
            return res.status(404).json({message:"No books found"})
        }
        return res.status(200).json({message:"Seller Books fetched successfully",
            books:sellerBooks
        })

    }
     catch(err)
     {
        return res.status(500).json({message:"Internal server error"})
     }
}
// delete book by ID
exports.deleteBookById=async(req,res)=>
{
    console.log("inside DeleteBookbyId");
    const {id}=req.params
    const sellerMail=req.payload
    try
    {
        const bookDetails=await Book.findOneAndDelete({_id:id,sellerMail:sellerMail});
    
        if(!bookDetails)
        {
            return res.status(404).json({message:"Book not found or cannot be deleted"})
        }
        return res.status(200).json({message:"Book deleted successfully",book:bookDetails})

    }
    catch(err)
    {
        return res.status(500).json({message:"Internal server error"})
    }
}
// payment
exports.bookPaymentController =async(req,res)=>
{
    console.log("Inside BookPayment Controller")
    const {id}= req.params
    const email=req.payload
    try
    {
         if(!email)
    {
        return res.status(401).json({message:"Plesae login"})
    }
        // 1. Find book using ID
        const bookDetails=await Book.findById(id)
        if(!bookDetails)
        {
           return res.status(404).json({message:"Books Not Found"})
        }
        // 2. Check book status-available aanonn
          if(bookDetails.status !== "available")
          {
            return res.status(400).json({message:"Book is not available for purchase"})
          }
        // 3. Check seller email-seller cheyunna aalkk own book buy cheyyan pattilla
   

        if(bookDetails.sellerMail === email)
        {
            return res.status(403).json({message:"You cannot buy your own book"})
        }
          // 4. Create Stripe Checkout Session
         

const session = await stripe.checkout.sessions.create({
 
success_url: 'https://bookstore-frontend-frmw.onrender.com/user/payment-success',
cancel_url: 'https://bookstore-frontend-frmw.onrender.com/user/payment-error',

    metadata: {
    bookId: bookDetails._id.toString(),
    buyerEmail: email
  },

  line_items: [
    {
      price_data:{
        currency:'inr',
        product_data:{
            name:bookDetails.bookTitle,
            description:`${bookDetails.author} | ${bookDetails.publisher}`
        },
        unit_amount:Math.round(bookDetails.discountPrice * 100)
      },
      quantity:1
    }
  ],
  mode: 'payment',
});
            // 5. Return checkout URL
            return res.status(200).json({message:"Checkout session created successfully",
                 checkoutURL:session.url
            })
    }
   catch(err) 
   {
    console.log(err)
    res.status(500).json({message:"Internal server Error",
        error:err.message
    })
   }
}
exports.stripeWebhookController = async (req, res) => {
    const sig = req.headers['stripe-signature'];

    let event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET
        );
    }
    catch (err) {
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    try {
        if (event.type === 'checkout.session.completed') {
            const session = event.data.object;

            if (session.payment_status === 'paid') {
                const { bookId, buyerEmail } = session.metadata;

                await Book.findOneAndUpdate(
                    { _id: bookId, status: 'available' },
                    {
                        $set: {
                            status: 'sold',
                            buyerMail: buyerEmail,
                            soldAt:new Date()
                        }
                    }
                );
            }
        }

        return res.status(200).json({ received: true });
    }
    catch (err) {
        console.log(err);
        return res.status(500).json({
            message: "Webhook processing failed"
        });
    }
};
exports.purchaseUserController=async(req,res)=>
{
    console.log("Inside PurchaseUser Controller")
    const buyerMail =req.payload
    try
    {
     const books=await Book.find({buyerMail,status:'sold'})
    
     return res.status(200).json({message: books.length ===0
        ? "User not Purchased yet !!!"
        :"Book Fetched Successfully",books})
    }
    catch(err)
    {
        console.log(err)
        return res.status(500).json({message:"Internal server error"})
    }
}
exports.updateBookStatusController=async(req,res)=>
{
    console.log("Inside updateBookStatusController")
    const {id}=req.params
    try
    {
        const bookDetails=await Book.findById(id)
        if(!bookDetails)
        {
            return res.status(404).json({message:"Book not found"})
        }
       //  2. Check book status
    if(bookDetails.status !=='pending')
    {
        return res.status(400).json({message:"Book is already approved or unavailable"})
    }
   // 3. Update status
  // Update only status
        const updatedBook = await Book.findByIdAndUpdate(
            id,
            { $set: { status: 'available' } },
            { new: true, runValidators: false }
        )
//    send response
return res.status(200).json({message:"Book approved successfully",
    book:updatedBook
})
    }
   catch(err)
{
    console.log("Approve Book Error:", err)
    return res.status(500).json({
        message:"updateBookStatusController Internal server error",
        error:err.message
    })
}
}
exports.adminDashboardController =async(req,res)=>
{
    console.log("inside Admin DashBoard Controller");
    try
    {
// total user and books count
const bookCount=await Book.countDocuments();
const userCount=await User.countDocuments({role:'user'});
// pending book count
const pendingBookCount =await Book.countDocuments({status:'pending'})
// totalrevenue
const revenuetotal=await Book.find({status:'sold'})

const totalrevenue=revenuetotal.reduce((total,book)=>total+book.discountPrice,0)

return res.status(200).json({message:"DashBoard Details fetched successfully",
    bookCount,userCount,pendingBookCount,totalrevenue
})
    }
    catch(err)
    {
        console.log(err)
        return res.status(500).json({message:"Admin Dashboard Internal server error",
            error:err.message
        })
    }
}
exports.adminDashboardChartController = async (req, res) =>
{
    console.log("Inside Admin Dashboard Chart Controller")

    try
    {
        const monthlyStats = await Book.aggregate([
            // Sold books with purchase date only
            {
                $match: {
                    status: 'sold',
                    soldAt: { $ne: null }
                }
            },

            // Group by year and month
            {
                $group: {
                    _id: {
                        year: { $year: '$soldAt' },
                        month: { $month: '$soldAt' }
                    },

                    // Monthly revenue
                    revenue: {
                        $sum: '$discountPrice'
                    },

                    // Monthly purchase count
                    purchases: {
                        $sum: 1
                    }
                }
            },

            // Sort by year and month
            {
                $sort: {
                    '_id.year': 1,
                    '_id.month': 1
                }
            }
        ])

        // Format data for Recharts
        const monthlyData = monthlyStats.map((item) => ({
            month: new Date(
                item._id.year,
                item._id.month - 1
            ).toLocaleString('en-US', {
                month: 'short',
                year: 'numeric'
            }),

            revenue: item.revenue,
            purchases: item.purchases
        }))

        return res.status(200).json({
            message: "Monthly chart data fetched successfully",
            monthlyData
        })
    }
    catch(err)
    {
        console.log(err)

        return res.status(500).json({
            message: "Dashboard chart internal server error",
            error: err.message
        })
    }
}