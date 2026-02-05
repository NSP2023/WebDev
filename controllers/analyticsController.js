const Clothes = require('../models/clothesModel');
const Accessories=require('../models/accessoriesModel');
exports.wardrobeAnalytics = async (req, res) => {
    try {
   
        const allClothes = await Clothes.find();            //fetch clothes
        const allAccessories = await Accessories.find();
        if ((!allClothes || allClothes.length === 0) && (!allAccessories || allAccessories.length === 0)) {
            return res.status(404).json({ message: "No clothes or accessories found in the wardrobe." });
        }

        const currentDate = new Date();
        const oneYearAgo = new Date();
        oneYearAgo.setFullYear(currentDate.getFullYear() - 1);

        const mostUsedClothes=[];
        const leastUsedClothes= [];
         const mostUsedAccessories = [];
        const leastUsedAccessories = [];
        allClothes.forEach(item => {
           
            if (item.wearCount >= 7) {     //Most used: wearCount >= 7
                mostUsedClothes.push(item);
            }

           
           if (item.wearCount <= 2 || (item.lastWorn && item.lastWorn <= oneYearAgo)) {
                leastUsedClothes.push(item);
            }

        });

        allAccessories.forEach(item => {
            if (item.wearCount >= 7) mostUsedAccessories.push(item);
            if (item.wearCount <= 2 || (item.lastWorn && item.lastWorn <= oneYearAgo)) {
                leastUsedAccessories.push(item);
            }

        });
         const donationSuggestions = [
            ...leastUsedClothes.filter(i => i.status === "active"),
            ...leastUsedAccessories.filter(i => i.status === "active")
        ];     //suggest donation

        res.status(200).json({
            message: "Wardrobe analytics retrieved successfully",
            mostUsedClothes,
            leastUsedClothes,
            mostUsedAccessories,
            leastUsedAccessories,
            donationSuggestions
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};
