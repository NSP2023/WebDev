const Outfit = require('../models/outfitModel');
const Clothes = require('../models/clothesModel');
const Accessories = require('../models/accessoriesModel');
const analyticsController = require('./analyticsController'); 
const Laundry = require('../models/laundryModel');
const cloudinary = require('../config/cloudinary');
const mongoose = require("mongoose");

exports.addOutfit = async (req, res) => {                  //add new outfit manually
    try {
        const { name, clothingItems, accessories: accessoryIds, weatherCondition } = req.body;

        if (!name || !clothingItems || clothingItems.length === 0) {
            return res.status(400).json({ message: "Name and clothing items are required." });
        }

        let outfitImages = [];
        if (req.files && req.files.length > 0) {
           
            for (let i = 0; i < Math.min(req.files.length, 5); i++) {    
                const b64 = Buffer.from(req.files[i].buffer).toString("base64");
        let dataURI = "data:" + req.files[i].mimetype + ";base64," + b64;
        
        const result = await cloudinary.uploader.upload(dataURI, {
            folder: "stylesync/outfits"
        });
        outfitImages.push({ url: result.secure_url, public_id: result.public_id });
            }
        }

        const newOutfit = new Outfit({
            name,
            clothingItems,
            accessories: accessoryIds || [],
            weatherCondition: weatherCondition || "any",
            outfitImages,
            wearCount: 0,
            createdAt: new Date()
        });

        await newOutfit.save();

       
        await Clothes.updateMany({ _id: { $in: clothingItems } }, { $inc: { wearCount: 0 } });      //update wearcount
        if (accessoryIds && accessoryIds.length > 0) {
            await Accessories.updateMany({ _id: { $in: accessoryIds } }, { $inc: { wearCount: 0 } });
        }

        res.status(201).json({ message: "Outfit added successfully", outfit: newOutfit });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};

exports.generateOutfit = async (req, res) => {                  //generate outfit
    try {
        const { location, occasion } = req.body;

        if (!location) return res.status(400).json({ message: "Location is required for outfit generation." });

   
        const weather = await require('../models/weatherModel').findOne({ location }).sort({ date: -1 });               //latest weather location
        const condition = weather ? weather.conditions : "any";

    
        const laundryItems = await Laundry.find({ status: { $ne: "done" } });                       //active clothes
        const laundryClothesIds = laundryItems.flatMap(l => l.items);

        const clothes = await Clothes.find({
            status: "active",
            _id: { $nin: laundryClothesIds },
            season: { $in: [condition] },
            donated: { $ne: true },
            ...(occasion ? { occasion: { $in: [occasion] } } : {})
        });

        

        if (clothes.length === 0) {
            return res.status(404).json({ message: "No available clothes match the criteria." });
        }

       //random selection 
  
        const selectedClothes = clothes.slice(0, 3).map(c => c._id);  // first 3 clothes
        const accessories = await Accessories.find({
            status: "active",
            compatibleWithSeason: { $in: [condition] }
        });                     
        const selectedAccessories = accessories.slice(0, 2).map(a => a._id);          //first 2 accessories

        const newOutfit = new Outfit({
            name: `Generated Outfit ${new Date().toISOString()}`,
            clothingItems: selectedClothes,
            accessories: selectedAccessories,
            weatherCondition: condition,
            wearCount: 0,
            createdAt: new Date()
        });

        await newOutfit.save();
        await Outfit.findByIdAndUpdate(newOutfit._id, { $inc: { wearCount: 1 } });
  
        //update wearcount
        await Clothes.updateMany(
        { _id: { $in: selectedClothes } },
        { $inc: { wearCount: 1 }, $set: { lastWorn: new Date() } }
        );

        await Accessories.updateMany(
        { _id: { $in: selectedAccessories } },
        { $inc: { wearCount: 1 }, $set: { lastWorn: new Date() } }
        );

        res.status(201).json({ message: "Outfit generated successfully", outfit: newOutfit });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};

exports.getAllOutfits = async (req, res) => {       //all
    try {
        const outfits = await Outfit.find()
            .populate('clothingItems')
            .populate('accessories');
        res.status(200).json({ outfits });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};

exports.getOutfitById = async (req, res) => {       //get with ID
    try {
        const { id } = req.params; 
         if (req.params.id === 'analytics') {
            return analyticsController.wardrobeAnalytics(req, res);
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(404).json({ message: "Outfit not found." });
        }
        const outfit = await Outfit.findById(req.params.id)
            .populate('clothingItems')
            .populate('accessories');

        if (!outfit) return res.status(404).json({ message: "Outfit not found." });

        res.status(200).json({ outfit });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};


exports.modifyOutfitById = async (req, res) => {            //modify outfit
    try {
        const updates = req.body;

      
        if (req.files && req.files.length > 0) {            //if new imagee upload
            
            for (let i = 0; i < Math.min(req.files.length, 5); i++) {
                const b64 = Buffer.from(req.files[i].buffer).toString("base64");
                let dataURI = "data:" + req.files[i].mimetype + ";base64," + b64;
                
                const result = await cloudinary.uploader.upload(dataURI, {
                    folder: "stylesync/outfits"
                });
                updates.outfitImages.push({ url: result.secure_url, public_id: result.public_id });
            }
        }

        const outfit = await Outfit.findByIdAndUpdate(req.params.id, updates, { new: true })
            .populate('clothingItems')
            .populate('accessories');

        if (!outfit) return res.status(404).json({ message: "Outfit not found." });

        res.status(200).json({ message: "Outfit updated successfully", outfit });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};
