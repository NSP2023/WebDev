const User = require('../models/userModel');
const cloudinary = require('../config/cloudinary')

exports.createUser = async (req, res) => {
       // write the code here
       try{
              const {name,location,stylePreferences}=req.body;
              if(!name||!location){
                     return res.status(400).json({message:"Name and location data are required"});
              }
              if (!req.file) {
                     return res.status(400).json({ message: "Profile picture is required" });
              }
              if(req.file){
                     const b64 = Buffer.from(req.file.buffer).toString("base64");
                     let dataURI = "data:" + req.file.mimetype + ";base64," + b64;
                     const result = await cloudinary.uploader.upload(dataURI, {
                            folder: "stylesync/users",
                            resource_type: "auto"
                     });
                     profilePicture = {
                            url: result.secure_url,
                            public_id: result.public_id,
                     };
              }
              const newUser = await User.create({
              name,
              location,
              stylePreferences: stylePreferences || [],
              profilePicture,
              });
              res.status(201).json({message:"User created successfully", user:newUser});
       }
       catch(error){
              res.status(500).json({message:error.message})
       }
};

