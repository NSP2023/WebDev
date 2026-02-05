const Clothes = require('../models/clothesModel');
const cloudinary = require('../config/cloudinary');

exports.addClothes = async (req, res) => {
  try {
    let uploadedImages = [];

    if (req.files && req.files.length > 0) {
      if (req.files.length > 5) {
        return res.status(400).json({
          success: false,
          message: "Maximum 5 images allowed"
        });
      }

      for (const file of req.files) {
        const result = await cloudinary.uploader.upload(
      `data:${file.mimetype};base64,${file.buffer.toString("base64")}`,
      { folder: "stylesync/clothes" }
      );


        uploadedImages.push({
          url: result.secure_url,
          public_id: result.public_id
        });
      }
    }

    const clothes = await Clothes.create({
      name: req.body.name,
      category: req.body.category,
      color: req.body.color,
      season: req.body.season,
      occasion: req.body.occasion,
      images: uploadedImages
    });

    res.status(201).json({
      success: true,
      data: clothes
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};