const Laundry = require('../models/laundryModel');

exports.addLaundry = async (req, res) => {
     try {
    const laundry = await Laundry.create({
      items: req.body.items,
      status: req.body.status || "pending",
      scheduledDate: req.body.scheduledDate
    });

    res.status(201).json({
      success: true,
      data: laundry
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


exports.updateLaundry = async (req, res) => {
      try {
    const laundry = await Laundry.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    ).populate("items");

    if (!laundry) {
      return res.status(404).json({
        success: false,
        message: "Laundry record not found"
      });
    }
res.status(200).json({
      success: true,
      data: laundry
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};