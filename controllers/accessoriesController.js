const Accessories = require('../models/accessoriesModel');
const cloudinary = require('../config/cloudinary');

exports.addAccessory = async (req, res) => {
    try {
        const { name, type, color, compatibleWith } = req.body;

        if (!name || !type || !color) {
            return res.status(400).json({ message: "Name, type, and color are required." });
        }

        
        if (!req.file) {                                //check image
            return res.status(400).json({ message: "Accessory image is required." });
        }
        
        const b64 = Buffer.from(req.file.buffer).toString("base64");
        let dataURI = "data:" + req.file.mimetype + ";base64," + b64;
        if (req.file.size > 10 * 1024 * 1024) {        //check file size
            return res.status(400).json({ message: "Image size should not exceed 10MB." });
        }

        
        const result = await cloudinary.uploader.upload(dataURI, {        //image upload
            folder: "accessories",
        });

       
        const newAccessory = new Accessories({              //new accessory 
            name,
            type,
            color,
            compatibleWith: compatibleWith ? compatibleWith.split(",") : [],
            image: {
                url: result.secure_url,
                public_id: result.public_id,
            },
            wearCount: 0,
            lastWorn: null,
            status: "active",
        });

       
        await newAccessory.save();                  //save to DB

        res.status(201).json({ message: "Accessory added successfully", accessory: newAccessory });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};
