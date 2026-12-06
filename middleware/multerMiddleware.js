const multer=require('multer')

// store images files in uploads folder
const storage=multer.diskStorage(
    {
        destination:(req,file,cb)=>
        {
            cb(null,'./uploads')
        },
        filename:(req,file,cb)=>
        {
          cb(null,`Image-${
            Date.now()}-${file.originalname}`)
        }
    }
)
// allow only images files
const fileFilter=(req,file,cb)=>
{
    if(file.mimetype === 'image/jpeg' ||
        file.mimetype === 'image/jpg' ||
        file.mimetype === 'image/png' ||
        file.mimetype === 'image/webp'
    )
    {
        cb(null,true)
    }
    else{
        cb(new Error('Only image files are allowed'))
    }
}
// configuration multer
const multerMiddleware =multer({
    storage,
    fileFilter,
    limits:
    {
        files:5,
        fileSize:5*1024*1024
    }
})
module.exports = multerMiddleware