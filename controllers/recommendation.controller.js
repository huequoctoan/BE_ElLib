const mongoose = require('mongoose');
const MuonSach = require('../models/MuonSach');
const Sach = require('../models/Sach');

exports.getSmartRecommendations = async (req, res) => {
  try {
    const userId = req.user.id; // From authUser middleware

    // 1. Get user's history
    const userHistory = await MuonSach.find({ MaDocGia: userId }).populate('MaSach');
    
    // Extract unique ID's of books the user already borrowed
    const borrowedBookIds = userHistory
      .filter(record => record.MaSach != null)
      .map(record => record.MaSach._id);

    // 2. Count publishers based on history
    const publisherCounts = {};
    userHistory.forEach(record => {
      if (record.MaSach && record.MaSach.MaNXB) {
        const nxbId = record.MaSach.MaNXB.toString();
        publisherCounts[nxbId] = (publisherCounts[nxbId] || 0) + 1;
      }
    });

    // 3. Keep publishers sorted by most frequently borrowed
    const topPublishers = Object.entries(publisherCounts)
      .sort(([, a], [, b]) => b - a)
      .map(([nxbId]) => new mongoose.Types.ObjectId(nxbId));

    // Fallback: Default randomized recommendation if they have no valid history
    if (topPublishers.length === 0) {
      const randomBooks = await Sach.aggregate([
          { $match: { _id: { $nin: borrowedBookIds } } },
          { $sample: { size: 5 } }
      ]);
      return res.status(200).json({ success: true, data: randomBooks });
    }

    // 4. Retrieve 5 fresh recommendations based on exact publishers
    const recommendedBooks = await Sach.aggregate([
      { 
        $match: { 
          MaNXB: { $in: topPublishers },
          _id: { $nin: borrowedBookIds } // Enforce unborrowed books only
        } 
      },
      { 
        $sample: { size: 5 } 
      }
    ]);

    res.status(200).json({ success: true, data: recommendedBooks });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
