const MuonSach = require('../models/MuonSach');
const Sach = require('../models/Sach');
const DocGia = require('../models/DocGia');
const NhanVien = require('../models/NhanVien');
const io = require('../socket/socket');

module.exports = {
  checkBorrowStatus: async (req, res) => {
    try {
      const MaDocGia = req.user.id;
      const { bookId } = req.params;
      const existing = await MuonSach.findOne({
        MaDocGia,
        MaSach: bookId,
        status: { $in: ['pending', 'approved', 'waiting'] }
      });
      res.json({ status: existing ? existing.status : null });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  requestBorrow: async (req, res) => {
    try {
      // Lay thong tin tu rq ma sach ngay tra du kien, ma doc gia
      const { MaSach, NgayTraDuKien } = req.body;
      const MaDocGia = req.user.id;

      //Kiem tra trung lap (nguoi dung chi duoc muon 1 quyen sach tai 1 thoi diem)
      const existingReq = await MuonSach.findOne({
        MaDocGia,
        MaSach,
        status: { $in: ['pending', 'approved', 'waiting'] }
      });
      //Neu da muon tra ve loi
      if (existingReq) {
        return res.status(400).json({ message: 'Bạn đã đăng ký hoặc đang mượn sách này.' });
      }

      // Kiem tra LIMIT muon sach (toi da 5 quyen)
      const borrowingCount = await MuonSach.countDocuments({
        MaDocGia,
        status: { $in: ['pending', 'approved'] }
      });

      const LIMIT = 5; // Giới hạn 5 cuốn

      // Neu muon 5 cuon roi thi tra ve loi
      if (borrowingCount >= LIMIT) {
        return res.status(400).json({ 
          message: `Bạn đã đạt giới hạn mượn (Tối đa ${LIMIT} cuốn). Vui lòng trả sách trước khi mượn thêm.` 
        });
      }

      //Kiem tra sach co ton tai khong
      const sach = await Sach.findById(MaSach);
      if (!sach) return res.status(404).json({ message: 'Sách không tồn tại' });

      let newStatus = 'pending';
      let message = 'Yêu cầu mượn đã được gửi (chờ duyệt)';
      //Kiem tra so quyen sach, neu khong con quyen nao thi dat trang thai waiting va thong bao nguoi dung
      if (sach.SoQuyen <= 0) {
        newStatus = 'waiting';
        message = 'Đã đăng ký nhận thông báo khi có sách!';
      }
      // Tao ban ghi muon sach
      const reqRecord = new MuonSach({
        MaDocGia,
        MaSach,
        NgayTraDuKien,
        status: newStatus
      });
      await reqRecord.save();

      if (newStatus === 'pending') {
        try {
          io.getIo().to('admin_room').emit('new_request', {
            message: 'A new book borrowing request has been submitted.',
            data: reqRecord
          });
        } catch (e) { console.error('Socket err:', e); }
      }

      res.json({ message, reqRecord });
    } catch (err) { res.status(500).json({ message: err.message }); }
  },

  
  listPending: async (req, res) => {
    const pending = await MuonSach.find({ status: 'pending' }).populate('MaDocGia', 'HoLot Ten email').populate('MaSach', 'TenSach SoQuyen');
    res.json(pending);
  },

  listApproved: async (req, res) => {
    // Hiển thị cả sách đã duyệt và đã trả
    const approved = await MuonSach.find({
      status: { $in: ['approved', 'returned'] }
    })
      .populate('MaDocGia', 'HoLot Ten email')
      .populate('MaSach', 'TenSach')
      .sort({ createdAt: -1 });
    res.json(approved);
  },

  approveBorrow: async (req, res) => {
    try {
      const id = req.params.id;
      const adminId = req.admin.id;
      const rec = await MuonSach.findById(id);
      if (!rec) return res.status(404).json({ message: 'Record not found' });
      if (rec.status !== 'pending') return res.status(400).json({ message: 'Không phải trạng thái pending' });

      const sach = await Sach.findById(rec.MaSach);
      if (!sach) return res.status(404).json({ message: 'Sách không tồn tại' });

      if (sach.SoQuyen <= 0) {
        rec.status = 'rejected';
        await rec.save();
        return res.status(400).json({ message: 'Không đủ quyển để mượn. Yêu cầu bị từ chối' });
      }

      sach.SoQuyen = sach.SoQuyen - 1;
      await sach.save();

      rec.status = 'approved';
      rec.approvedBy = adminId;
      rec.NgayMuon = rec.NgayMuon || Date.now();
      await rec.save();

      try {
        const userId = String(rec.MaDocGia);
        io.getIo().to(userId).emit('request_approved', {
          message: 'Your book request has been approved!',
          data: rec
        });
      } catch (e) { console.error('Socket err:', e); }

      res.json({ message: 'Đã duyệt yêu cầu mượn', rec });
    } catch (err) { res.status(500).json({ message: err.message }); }
  },

  markReturned: async (req, res) => {
    try {
      const id = req.params.id;
      const { TinhTrangTra } = req.body || {};
      const rec = await MuonSach.findById(id);
      if (!rec) return res.status(404).json({ message: 'Record not found' });
      if (rec.status !== 'approved') return res.status(400).json({ message: 'Chỉ có thể trả khi đang ở trạng thái approved' });

      let tienPhat = 0;
      const now = Date.now();
      if (rec.NgayTraDuKien && now > new Date(rec.NgayTraDuKien).getTime()) {
        const diffMs = now - new Date(rec.NgayTraDuKien).getTime();
        const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
        tienPhat += diffDays * 5000;
      }
      
      if (TinhTrangTra === 'Hư hỏng') tienPhat += 50000;
      if (TinhTrangTra === 'Mất') tienPhat += 100000;

      rec.TinhTrangTra = TinhTrangTra || 'Nguyên vẹn';
      rec.TienPhat = tienPhat;
      rec.status = 'returned';
      rec.NgayTra = now;
      await rec.save();

      if (rec.TinhTrangTra !== 'Mất') {
        const sach = await Sach.findById(rec.MaSach);
        if (sach) {
          sach.SoQuyen = (sach.SoQuyen || 0) + 1;
          await sach.save();

          const waitingUsers = await MuonSach.find({ MaSach: rec.MaSach, status: 'waiting' });
          for (let wUser of waitingUsers) {
            try {
              io.getIo().to(String(wUser.MaDocGia)).emit('book_available', {
                message: `Sách "${sach.TenSach}" bạn quan tâm đã có sẵn!`,
                MaSach: sach._id
              });
            } catch (e) { console.error('Socket notification err:', e); }
          }
        }
      }

      res.json({ message: 'Đã trả sách', rec });
    } catch (err) { res.status(500).json({ message: err.message }); }
  },

  rejectRequest: async (req, res) => {
    try {
      const id = req.params.id;
      const rec = await MuonSach.findById(id);
      if (!rec) return res.status(404).json({ message: 'Record not found' });
      if (rec.status !== 'pending') return res.status(400).json({ message: 'Chỉ đóng yêu cầu đang chờ' });

      rec.status = 'rejected';
      await rec.save();
      res.json({ message: 'Đã từ chối yêu cầu', rec });
    } catch (err) { res.status(500).json({ message: err.message }); }
  },

  getByUser: async (req, res) => {
    const id = req.user.id;
    const items = await MuonSach.find({ MaDocGia: id }).populate('MaSach', 'TenSach HinhBia TacGia').sort({ createdAt: -1 });
    res.json(items);
  },

  getUserBorrowsAdmin: async (req, res) => {
    try {
      const { userId } = req.params;
      const activeBorrows = await MuonSach.find({ MaDocGia: userId, status: 'approved' })
        .populate('MaSach', 'TenSach SoQuyen HinhBia')
        .sort({ createdAt: -1 });

      const historyBorrows = await MuonSach.find({ MaDocGia: userId, status: { $in: ['returned', 'rejected'] } })
        .populate('MaSach', 'TenSach HinhBia TinhTrangTra TienPhat')
        .sort({ createdAt: -1 });

      res.json({ activeBorrows, historyBorrows });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  getAll: async (req, res) => {
    const q = req.query.status;
    const filter = q ? { status: q } : {};
    const items = await MuonSach.find(filter)
      .populate('MaDocGia', 'HoLot Ten email DienThoai')
      .populate('MaSach', 'TenSach TacGia SoQuyen')
      .sort({ createdAt: -1 });
    res.json(items);
  },

  // Thêm vào muon.controller.js, sau hàm getAll
  getStats: async (req, res) => {
    try {
      const totalBooks = await Sach.countDocuments();
      const availableBooks = await Sach.aggregate([
        { $group: { _id: null, total: { $sum: "$SoQuyen" } } }
      ]);

      const totalReaders = await DocGia.countDocuments();

      // Tổng số lượt mượn đã được duyệt (approved + returned)
      const totalApprovedBorrows = await MuonSach.countDocuments({
        status: { $in: ['approved', 'returned'] }
      });

      // Tổng số lượt mượn đang chờ duyệt
      const totalPendingBorrows = await MuonSach.countDocuments({ status: 'pending' });

      // Tổng số lượt mượn đã trả
      const totalReturnedBorrows = await MuonSach.countDocuments({ status: 'returned' });

      // Tổng số lượt mượn đang mượn (chưa trả)
      const totalCurrentBorrows = await MuonSach.countDocuments({ status: 'approved' });

      res.json({
        totalBooks,
        availableBooks: availableBooks[0]?.total || 0,
        totalReaders,
        totalBorrows: totalApprovedBorrows, // Tổng tất cả lượt mượn đã duyệt
        totalPendingBorrows,
        totalApprovedBorrows, // Tổng lượt đã duyệt (approved + returned)
        totalReturnedBorrows,
        totalCurrentBorrows
      });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  getTopBorrowedBooks: async (req, res) => {
    try {
      const topBooks = await MuonSach.aggregate([
        { $group: { _id: "$MaSach", borrowCount: { $sum: 1 } } },
        { $sort: { borrowCount: -1 } },
        { $limit: 5 },
        { $lookup: { from: "saches", localField: "_id", foreignField: "_id", as: "bookDetails" } },
        { $unwind: "$bookDetails" }
      ]);
      res.status(200).json({ success: true, data: topBooks });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  deleteRecord: async (req, res) => {
    try {
      const id = req.params.id;
      const record = await MuonSach.findById(id);

      if (!record) {
        return res.status(404).json({ message: 'Không tìm thấy bản ghi' });
      }

      if (record.status === 'approved') {
        return res.status(400).json({
          message: 'Không thể xoá bản ghi đang mượn. Vui lòng đánh dấu đã trả trước.'
        });
      }

      await MuonSach.findByIdAndDelete(id);
      res.json({ message: 'Đã xoá bản ghi mượn sách' });

    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
};
