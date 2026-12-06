// import controller,express,middleware
const express=require('express')
const userController=require('../controller/userController');
const bookController = require('../controller/bookController');
const jwtMiddleware = require('../middleware/jwtMiddleware');
const contactController=require('../controller/contactController')
const multerMiddleware=require('../middleware/multerMiddleware')
 const adminMiddleware=require('../middleware/adminMiddleware')
const router=express.Router();
// userController Route
// ---------------------
// create register router
router.post('/register',userController.registerController)
// create login router
router.post('/login',userController.loginController)
// update user
router.put('/updateuser/:id',jwtMiddleware,multerMiddleware.single('picture'),userController.updateUserProfileController)
// google login
router.post('/google-login',userController.googleLoginController)
// -----------------------------------------------------------
// -----------------------------------------------------------
// BookController Route
// ----------------------
// addbook-upload images
router.post('/addbook',jwtMiddleware,multerMiddleware.array('uploadImages',5),bookController.addBookController)
// viewall books
router.get('/allbooks',bookController.viewallBookController)
// view single book
router.get('/singlebookview/:id',bookController.viewSingleBookController)
// latestbook view
router.get('/latestbook',bookController.viewAllLatestBooksController)
    // view seller added books
    // login cheytha userinte added bookinu vendiyaanu evde namml jwt add cheythath
router.get('/selleraddedbooks',jwtMiddleware,bookController.viewSellerAddBooks)
router.delete('/deletebookUser/:id',jwtMiddleware,bookController.deleteBookById)
router.post('/makepayment/:id',jwtMiddleware,bookController.bookPaymentController)
router.get('/purchaseduser',jwtMiddleware,bookController.purchaseUserController)
router.get('/adminDashboard-countvalue',adminMiddleware,bookController.adminDashboardController)
// upload images

// contactController
// -----------------------------------------------------
router.post('/contactsdetails',contactController.addContactsDetailsController)

// adminController
router.get('/admin/allbook-Details',adminMiddleware,bookController.viewallBookAdminController)
router.get('/admin/alluser-Details',adminMiddleware,userController.viewAllUserController)
router.put('/admin/:id/update-approve',adminMiddleware,bookController.updateBookStatusController)
router.get('/admin/contentsdisplay',adminMiddleware,contactController.viewAllContactsController)
router.get(
    '/adminDashboard-chartdata',
    adminMiddleware,
    bookController.adminDashboardChartController
)
router.get(
    '/admin-profilefetched-details',
    jwtMiddleware,
    adminMiddleware,
    userController.viewAdminProfileController
)
router.put('/admin/update-profile/:id',adminMiddleware,multerMiddleware.single('picture'),userController.updateUserProfileController)
module.exports=router