require("dotenv").config();
const connectDB = require("../config/db");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const path = require("path");
const fs = require("fs");

const Sach = require("../models/Sach");
const NXB = require("../models/NXB");
const NhanVien = require("../models/NhanVien");
const DocGia = require("../models/DocGia");
const MuonSach = require("../models/MuonSach");
const Account = require("../models/Account");

const generateFixedIds = () => {
  const ids = {
    NXB: {},
    SACH: {},
    NHANVIEN: {},
    DOCGIA: {},
    MUONSACH: {},
  };

  const nxbIds = [
    "507f1f77bcf86cd799439011",
    "507f1f77bcf86cd799439012",
    "507f1f77bcf86cd799439013",
    "507f1f77bcf86cd799439014",
    "507f1f77bcf86cd799439015",
  ];

  nxbIds.forEach((id, index) => {
    ids.NXB[`NXB00${index + 1}`] = new mongoose.Types.ObjectId(id);
  });

  const sachBaseId = "607f1f77bcf86cd7994390";
  for (let i = 1; i <= 30; i++) {
    const paddedNum = i.toString().padStart(2, "0");
    const id = `${sachBaseId}${20 + i}`;
    ids.SACH[`S${paddedNum}`] = new mongoose.Types.ObjectId(id);
  }

  const nhanVienIds = [
    "707f1f77bcf86cd799439031",
    "707f1f77bcf86cd799439032",
    "707f1f77bcf86cd799439033",
  ];

  nhanVienIds.forEach((id, index) => {
    ids.NHANVIEN[`NV00${index + 1}`] = new mongoose.Types.ObjectId(id);
  });

  const docGiaIds = [
    "807f1f77bcf86cd799439041",
    "807f1f77bcf86cd799439042",
    "807f1f77bcf86cd799439043",
  ];

  docGiaIds.forEach((id, index) => {
    ids.DOCGIA[`DG00${index + 1}`] = new mongoose.Types.ObjectId(id);
  });

  const muonSachIds = [
    "907f1f77bcf86cd799439051",
    "907f1f77bcf86cd799439052",
    "907f1f77bcf86cd799439053",
    "907f1f77bcf86cd799439054",
    "907f1f77bcf86cd799439055",
  ];

  muonSachIds.forEach((id, index) => {
    ids.MUONSACH[`M00${index + 1}`] = new mongoose.Types.ObjectId(id);
  });

  return ids;
};

const FIXED_IDS = generateFixedIds();

const seed = async () => {
  await connectDB();
  
  console.log('📦 Connected to MongoDB for seeding...');

  try {
    const db = mongoose.connection.db;
    await db.dropCollection('docgias');
    await db.dropCollection('accounts');
    await db.dropCollection('nhanviens');
    console.log('🧹 Dropped old collections to clear faulty indexes.');
  } catch (e) {
    console.log('ℹ️ Collections already clean or not found.');
  }

  await Sach.deleteMany({});
  await NXB.deleteMany({});
  await MuonSach.deleteMany({});

  const uploadsDir = path.join(__dirname, "../public/uploads/book-covers");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const nxbs = await NXB.create([
    {
      _id: FIXED_IDS.NXB.NXB001,
      MaNXB: "NXB001",
      TenNXB: "NXB Giáo Dục",
      DiaChi: "Hà Nội",
    },
    {
      _id: FIXED_IDS.NXB.NXB002,
      MaNXB: "NXB002",
      TenNXB: "NXB Kim Đồng",
      DiaChi: "TP.HCM",
    },
    {
      _id: FIXED_IDS.NXB.NXB003,
      MaNXB: "NXB003",
      TenNXB: "NXB Trẻ",
      DiaChi: "Hà Nội",
    },
    {
      _id: FIXED_IDS.NXB.NXB004,
      MaNXB: "NXB004",
      TenNXB: "NXB Dân Trí",
      DiaChi: "Hà Nội",
    },
    {
      _id: FIXED_IDS.NXB.NXB005,
      MaNXB: "NXB005",
      TenNXB: "NXB Tổng Hợp TP.HCM",
      DiaChi: "TP.HCM",
    },
  ]);

  const sachList = [
    {
      _id: FIXED_IDS.SACH.S01,
      MaSach: "S001",
      TenSach: "Get Programming with Node.js",
      TacGia: "Jonathan Wexler",
      NamXuatBan: 2024,
      DonGia: 1300000,
      SoQuyen: 3,
      MoTa: "Sách dạy lập trình Node.js dành cho người mới bắt đầu.",
      HinhBia: "/uploads/book-covers/hinh1.jpg",
      isFeatured: true,
      MaNXB: FIXED_IDS.NXB.NXB003,
    },
    {
      _id: FIXED_IDS.SACH.S02,
      MaSach: "S002",
      TenSach: "Vue.js – Up and running",
      TacGia: "Callum Macrae",
      NamXuatBan: 2024,
      DonGia: 140000,
      SoQuyen: 2,
      MoTa: "Sách hướng dẫn sử dụng Vue.js để xây dựng ứng dụng web hiện đại.",
      HinhBia: "/uploads/book-covers/hinh2.png",
      isFeatured: true,
      MaNXB: FIXED_IDS.NXB.NXB005,
    },
    {
      _id: FIXED_IDS.SACH.S03,
      MaSach: "S003",
      TenSach: "Cấu trúc dữ liệu và giải thuật",
      TacGia: "Nguyễn Trung Trực",
      NamXuatBan: 2019,
      DonGia: 120000,
      SoQuyen: 1,
      MoTa: "Giáo trình về cấu trúc dữ liệu và các thuật toán cơ bản phục vụ học tập.",
      HinhBia: "/uploads/book-covers/hinh3.jpg",
      isFeatured: true,
      MaNXB: FIXED_IDS.NXB.NXB001,
    },
    {
      _id: FIXED_IDS.SACH.S04,
      MaSach: "S004",
      TenSach: "Learning Web Design",
      TacGia: "O'Reilly Media",
      NamXuatBan: 2024,
      DonGia: 200000,
      SoQuyen: 4,
      MoTa: "Sách hướng dẫn thiết kế website dành cho người mới với HTML, CSS và JS.",
      HinhBia: "/uploads/book-covers/hinh4.png",
      isFeatured: true,
      MaNXB: FIXED_IDS.NXB.NXB004,
    },
    {
      _id: FIXED_IDS.SACH.S05,
      MaSach: "S005",
      TenSach: "Machine Learning cơ bản",
      TacGia: "Vũ Hữu Tiệp",
      NamXuatBan: 2024,
      DonGia: 200000,
      SoQuyen: 2,
      MoTa: "Giới thiệu về Machine Learning và các ứng dụng thực tế thông qua các ví dụ cụ thể.",
      HinhBia: "/uploads/book-covers/hinh5.jpg",
      isFeatured: true,
      MaNXB: FIXED_IDS.NXB.NXB005,
    },
    {
      _id: FIXED_IDS.SACH.S06,
      MaSach: "S006",
      TenSach: "7 Thói Quen Hiệu Quả",
      TacGia: "Stephen R. Covey",
      NamXuatBan: 2024,
      DonGia: 99000,
      SoQuyen: 3,
      MoTa: "Cẩm nang phát triển bản thân bền vững, định hướng lại tư duy and hành động.",
      HinhBia: "/uploads/book-covers/hinh6.jpg",
      isFeatured: true,
      MaNXB: FIXED_IDS.NXB.NXB003,
    },
    {
      _id: FIXED_IDS.SACH.S07,
      MaSach: "S007",
      TenSach: "Dế Mèn Phiêu Lưu Ký",
      TacGia: "Tô Hoài",
      NamXuatBan: 2024,
      DonGia: 65000,
      SoQuyen: 5,
      MoTa: "Câu chuyện về chú dế nhỏ gan dạ, thông qua đó truyền tải những bài học quý giá về cuộc sống.",
      HinhBia: "/uploads/book-covers/hinh7.jpg",
      isFeatured: false,
      MaNXB: FIXED_IDS.NXB.NXB002,
    },
    {
      _id: FIXED_IDS.SACH.S08,
      MaSach: "S008",
      TenSach: "React 18 Mastery",
      TacGia: "Carlos Santana Roldán",
      NamXuatBan: 2024,
      DonGia: 1200000,
      SoQuyen: 3,
      MoTa: "Làm chủ React 18 với các tính năng mới nhất như Concurrent Rendering and Server Components.",
      HinhBia: "/uploads/book-covers/hinh8.jpg",
      isFeatured: false,
      MaNXB: FIXED_IDS.NXB.NXB005,
    },
    {
      _id: FIXED_IDS.SACH.S09,
      MaSach: "S009",
      TenSach: "Cho Tôi Xin Một Vé Đi Tuổi Thơ",
      TacGia: "Nguyễn Nhật Ánh",
      NamXuatBan: 2024,
      DonGia: 72000,
      SoQuyen: 4,
      MoTa: "Hồi tưởng thời thơ ấu đầy xúc cảm với những câu chuyện hồn nhiên, trong sáng.",
      HinhBia: "/uploads/book-covers/hinh9.jpg",
      isFeatured: false,
      MaNXB: FIXED_IDS.NXB.NXB003,
    },
    {
      _id: FIXED_IDS.SACH.S10,
      MaSach: "S010",
      TenSach: "Nhà Giả Kim",
      TacGia: "Paulo Coelho",
      NamXuatBan: 2024,
      DonGia: 87000,
      SoQuyen: 6,
      MoTa: "Hành trình theo đuổi ước mơ (truyền thuyết cá nhân) của chàng chăn cừu Santiago.",
      HinhBia: "/uploads/book-covers/hinh10.jpg",
      isFeatured: false,
      MaNXB: FIXED_IDS.NXB.NXB004,
    },
    {
      _id: FIXED_IDS.SACH.S11,
      MaSach: "S011",
      TenSach: "The Devops Handbook",
      TacGia: "Gene Kim & Jez Humble",
      NamXuatBan: 2023,
      DonGia: 300000,
      SoQuyen: 2,
      MoTa: "Cẩm nang DevOps giúp doanh nghiệp phát triển and triển khai sản phẩm ổn định, nhanh chóng.",
      HinhBia: "/uploads/book-covers/hinh11.jpg",
      isFeatured: true,
      MaNXB: FIXED_IDS.NXB.NXB005,
    },
    {
      _id: FIXED_IDS.SACH.S12,
      MaSach: "S012",
      TenSach: "Clean Code",
      TacGia: "Robert C. Martin",
      NamXuatBan: 2023,
      DonGia: 300000,
      SoQuyen: 8,
      MoTa: "Nghệ thuật viết code sạch để cải thiện khả năng bảo trì and đọc hiểu của phần mềm.",
      HinhBia: "/uploads/book-covers/hinh12.png",
      isFeatured: true,
      MaNXB: FIXED_IDS.NXB.NXB005,
    },
    {
      _id: FIXED_IDS.SACH.S13,
      MaSach: "S013",
      TenSach: "Design Patterns",
      TacGia: "GoF",
      NamXuatBan: 2023,
      DonGia: 2300000,
      SoQuyen: 6,
      MoTa: "Các mẫu thiết kế chuẩn trong lập trình hướng đối tượng giúp giải quyết các vấn đề phổ biến.",
      HinhBia: "/uploads/book-covers/hinh13.jpeg",
      isFeatured: true,
      MaNXB: FIXED_IDS.NXB.NXB004,
    },
    {
      _id: FIXED_IDS.SACH.S14,
      MaSach: "S014",
      TenSach: "Eloquent JavaScript",
      TacGia: "Marijn Haverbeke",
      NamXuatBan: 2023,
      DonGia: 800000,
      SoQuyen: 5,
      MoTa: "Cuốn sách kinh điển giúp bạn học JavaScript một cách sâu sắc and hiệu quả.",
      HinhBia: "/uploads/book-covers/hinh14.jpg",
      isFeatured: true,
      MaNXB: FIXED_IDS.NXB.NXB004,
    },
    {
      _id: FIXED_IDS.SACH.S15,
      MaSach: "S015",
      TenSach: "The Pragmatic Programmer",
      TacGia: "David Thomas",
      NamXuatBan: 2023,
      DonGia: 170000,
      SoQuyen: 4,
      MoTa: "Lập trình viên thực dụng: Tư duy and kỹ năng để trở thành chuyên gia lập trình thực sự.",
      HinhBia: "/uploads/book-covers/hinh15.jpg",
      isFeatured: true,
      MaNXB: FIXED_IDS.NXB.NXB005,
    },
    {
      _id: FIXED_IDS.SACH.S16,
      MaSach: "S016",
      TenSach: "Introduction to Algorithms",
      TacGia: "Thomas H. Cormen",
      NamXuatBan: 2022,
      DonGia: 2750000,
      SoQuyen: 3,
      MoTa: "Cuốn sách gối đầu giường về thuật toán cho bất kỳ kỹ sư phần mềm nào.",
      HinhBia: "/uploads/book-covers/hinh16.png",
      isFeatured: true,
      MaNXB: FIXED_IDS.NXB.NXB001,
    },
    {
      _id: FIXED_IDS.SACH.S17,
      MaSach: "S017",
      TenSach: "Database System Concepts",
      TacGia: "Abraham Silberschatz",
      NamXuatBan: 2022,
      DonGia: 1100000,
      SoQuyen: 5,
      MoTa: "Kiến thức nền tảng về hệ thống quản trị cơ sở dữ liệu hiện đại.",
      HinhBia: "/uploads/book-covers/hinh17.jpg",
      isFeatured: true,
      MaNXB: FIXED_IDS.NXB.NXB001,
    },
    {
      _id: FIXED_IDS.SACH.S18,
      MaSach: "S018",
      TenSach: "Nhập môn HTML và CSS",
      TacGia: "Nguyễn Quang Hải",
      NamXuatBan: 2022,
      DonGia: 90000,
      SoQuyen: 0,
      MoTa: "Giáo trình nhập môn giúp sinh viên dễ dàng tiếp cận lập trình web.",
      HinhBia: "/uploads/book-covers/hinh18.jpg",
      isFeatured: true,
      MaNXB: FIXED_IDS.NXB.NXB001,
    },
    {
      _id: FIXED_IDS.SACH.S19,
      MaSach: "S019",
      TenSach: "100 bài tập Javascript có lời giải",
      TacGia: "Lưu Trường Hải Lân",
      NamXuatBan: 2022,
      DonGia: 120000,
      SoQuyen: 4,
      MoTa: "Rèn luyện kỹ năng giải quyết thuật toán với 100 bài tập JS thực hành.",
      HinhBia: "/uploads/book-covers/hinh19.jpg",
      isFeatured: true,
      MaNXB: FIXED_IDS.NXB.NXB005,
    },
    {
      _id: FIXED_IDS.SACH.S20,
      MaSach: "S020",
      TenSach: "Lập trình Python cho người mới bắt đầu",
      TacGia: "Nguyễn Ngọc Tân",
      NamXuatBan: 2021,
      DonGia: 100000,
      SoQuyen: 2,
      MoTa: "Học Python từ con số không thông qua các bài tập thú vị.",
      HinhBia: "/uploads/book-covers/hinh20.jpg",
      isFeatured: true,
      MaNXB: FIXED_IDS.NXB.NXB001,
    },
    {
      _id: FIXED_IDS.SACH.S21,
      MaSach: "S021",
      TenSach: "Bảy Viên Ngọc Rồng Siêu Cấp - Chương 12",
      TacGia: "Akira Toriyama",
      NamXuatBan: 2021,
      DonGia: 28000,
      SoQuyen: 10,
      MoTa: "Tiếp nối hành trình bảo vệ vũ trụ của Son Goku and những người bạn.",
      HinhBia: "/uploads/book-covers/hinh21.jpg",
      isFeatured: false,
      MaNXB: FIXED_IDS.NXB.NXB002,
    },
    {
      _id: FIXED_IDS.SACH.S22,
      MaSach: "S022",
      TenSach: "Nàng Búp Bê Thử Đồ Biết Yêu - Vol. 7",
      TacGia: "Fukuda Shinichi",
      NamXuatBan: 2021,
      DonGia: 190000,
      SoQuyen: 5,
      MoTa: "Truyện tranh về chủ đề Cosplay đầy màu sắc and tình cảm.",
      HinhBia: "/uploads/book-covers/hinh22.jpg",
      isFeatured: false,
      MaNXB: FIXED_IDS.NXB.NXB002,
    },
    {
      _id: FIXED_IDS.SACH.S23,
      MaSach: "S023",
      TenSach: "Thất Hình Đại Tội - Chương 1",
      TacGia: "Suzuki Nakaba",
      NamXuatBan: 2021,
      DonGia: 20000,
      SoQuyen: 3,
      MoTa: "Hành trình tập hợp các hiệp sĩ huyền thoại để giải cứu vương quốc.",
      HinhBia: "/uploads/book-covers/hinh23.webp",
      isFeatured: false,
      MaNXB: FIXED_IDS.NXB.NXB002,
    },
    {
      _id: FIXED_IDS.SACH.S24,
      MaSach: "S024",
      TenSach: "Đại chiến Titan - Chương 11",
      TacGia: "Hajime Isayama",
      NamXuatBan: 2020,
      DonGia: 22000,
      SoQuyen: 6,
      MoTa: "Cuộc chiến sinh tồn của nhân loại trước sự đe dọa của các Titan khổng lồ.",
      HinhBia: "/uploads/book-covers/hinh24.webp",
      isFeatured: false,
      MaNXB: FIXED_IDS.NXB.NXB002,
    },
    {
      _id: FIXED_IDS.SACH.S25,
      MaSach: "S025",
      TenSach: "Chỉ mình tôi thăng cấp - Chương 1",
      TacGia: "Chugong",
      NamXuatBan: 2020,
      DonGia: 85000,
      SoQuyen: 4,
      MoTa: "Siêu phẩm Manhwa về thợ săn yếu nhất thế giới tìm thấy một hệ thống nhiệm vụ bí ẩn.",
      HinhBia: "/uploads/book-covers/hinh25.webp",
      isFeatured: false,
      MaNXB: FIXED_IDS.NXB.NXB002,
    },
    {
      _id: FIXED_IDS.SACH.S26,
      MaSach: "S026",
      TenSach: "Thất nghiệp chuyển sinh (Light Novel) Vol. 1",
      TacGia: "Rifujin na Magonote",
      NamXuatBan: 2020,
      DonGia: 615000,
      SoQuyen: 3,
      MoTa: "Cơ hội thứ hai tại thế giới khác dành cho một người đàn ông thất nghiệp.",
      HinhBia: "/uploads/book-covers/hinh26.jpg",
      isFeatured: false,
      MaNXB: FIXED_IDS.NXB.NXB003,
    },
    {
      _id: FIXED_IDS.SACH.S27,
      MaSach: "S027",
      TenSach: "KonoSuba (Light Novel) Vol. 1",
      TacGia: "Akatsuki Natsume",
      NamXuatBan: 2020,
      DonGia: 530000,
      SoQuyen: 2,
      MoTa: "Cuộc hành trình kỳ quặc and hài hước ở dị giới sau khi một học sinh qua đời.",
      HinhBia: "/uploads/book-covers/hinh27.jpg",
      isFeatured: false,
      MaNXB: FIXED_IDS.NXB.NXB003,
    },
    {
      _id: FIXED_IDS.SACH.S28,
      MaSach: "S028",
      TenSach: "Về Chuyện Tôi Chuyển Sinh Thành Slime - Vol. 1",
      TacGia: "Fuse",
      NamXuatBan: 2019,
      DonGia: 135000,
      SoQuyen: 7,
      MoTa: "Khám phá thế giới mới dưới hình dạng một con slime mạnh mẽ.",
      HinhBia: "/uploads/book-covers/hinh28.jpg",
      isFeatured: false,
      MaNXB: FIXED_IDS.NXB.NXB003,
    },
    {
      _id: FIXED_IDS.SACH.S29,
      MaSach: "S029",
      TenSach: "Nhất Quyền Nhân - Chương 30",
      TacGia: "ONE",
      NamXuatBan: 2019,
      DonGia: 30000,
      SoQuyen: 9,
      MoTa: "Người hùng 'Đấm phát chết luôn' Saitama chán nản vì quá mạnh.",
      HinhBia: "/uploads/book-covers/hinh29.jpg",
      isFeatured: false,
      MaNXB: FIXED_IDS.NXB.NXB002,
    },
    {
      _id: FIXED_IDS.SACH.S30,
      MaSach: "S030",
      TenSach: "Overlord (Light Novel) Vol. 1",
      TacGia: "Kugane Maruyama",
      NamXuatBan: 2019,
      DonGia: 130000,
      SoQuyen: 4,
      MoTa: "Thị vương Momonga kẹt lại trong trò chơi ảo chuẩn bị đóng cửa.",
      HinhBia: "/uploads/book-covers/hinh30.jpg",
      isFeatured: false,
      MaNXB: FIXED_IDS.NXB.NXB003,
    },
  ];

  await Sach.insertMany(sachList);

  const nhanVienData = [
    {
      personal: { _id: FIXED_IDS.NHANVIEN.NV001, MSNV: "admin001", HoTenNV: "Quản trị viên hệ thống", ChucVu: "admin", SoDienThoai: "0123456789", DiaChi: "Hà Nội" },
      account: { tendangnhap: "admin001", email: "admin001@library.com", password: "admin123", role: "nhanvien" }
    },
    {
      personal: { _id: FIXED_IDS.NHANVIEN.NV002, MSNV: "staff001", HoTenNV: "Nhân viên thư viện", ChucVu: "staff", SoDienThoai: "0987654321", DiaChi: "TP.HCM" },
      account: { tendangnhap: "staff001", email: "staff001@library.com", password: "staff123", role: "nhanvien" }
    },
    {
      personal: { _id: FIXED_IDS.NHANVIEN.NV003, MSNV: "staff002", HoTenNV: "Nhân viên lễ tân", ChucVu: "staff", SoDienThoai: "0909123456", DiaChi: "Đà Nẵng" },
      account: { tendangnhap: "staff002", email: "staff002@library.com", password: "staff123", role: "nhanvien" }
    }
  ];

  for (const item of nhanVienData) {
    const newNV = new NhanVien(item.personal);
    const savedNV = await newNV.save();
    
    const newAcc = new Account({
      ...item.account,
      refId: savedNV._id,
      refModel: 'NhanVien'
    });
    await newAcc.save();
  }

  const readersData = [
    {
      personal: { _id: FIXED_IDS.DOCGIA.DG001, MaDocGia: "DG001", HoLot: "Nguyễn Thị", Ten: "Ngọc", DienThoai: "0987654321", NgaySinh: new Date("1990-05-15"), Phai: "Nu", DiaChi: "TP.HCM" },
      account: { tendangnhap: "user@example.com", email: "user@example.com", password: "user123", role: "docgia" }
    },
    {
      personal: { _id: FIXED_IDS.DOCGIA.DG002, MaDocGia: "DG002", HoLot: "Trần Văn", Ten: "Minh", DienThoai: "0912345678", NgaySinh: new Date("1995-08-20"), Phai: "Nam", DiaChi: "Hà Nội" },
      account: { tendangnhap: "minh@example.com", email: "minh@example.com", password: "user123", role: "docgia" }
    },
    {
      personal: { _id: FIXED_IDS.DOCGIA.DG003, MaDocGia: "DG003", HoLot: "Lê Thị", Ten: "Hương", DienThoai: "0934567890", NgaySinh: new Date("1988-12-10"), Phai: "Nu", DiaChi: "Đà Nẵng" },
      account: { tendangnhap: "huong@example.com", email: "huong@example.com", password: "user123", role: "docgia" }
    }
  ];

  for (const item of readersData) {
    const newDG = new DocGia(item.personal);
    const savedDG = await newDG.save();
    
    const newAcc = new Account({
      ...item.account,
      refId: savedDG._id,
      refModel: 'DocGia'
    });
    await newAcc.save();
  }

  const borrowRecords = [
    {
      _id: FIXED_IDS.MUONSACH.M003,
      MaDocGia: FIXED_IDS.DOCGIA.DG002,
      MaSach: FIXED_IDS.SACH.S01,
      NgayMuon: new Date("2025-03-20"),
      NgayTraDuKien: new Date("2025-04-03"),
      status: "approved",
      approvedBy: FIXED_IDS.NHANVIEN.NV001,
    },
    {
      _id: FIXED_IDS.MUONSACH.M004,
      MaDocGia: FIXED_IDS.DOCGIA.DG003,
      MaSach: FIXED_IDS.SACH.S14,
      NgayMuon: new Date("2025-03-25"),
      NgayTraDuKien: new Date("2025-04-08"),
      status: "pending",
    },
    {
      _id: FIXED_IDS.MUONSACH.M005,
      MaDocGia: FIXED_IDS.DOCGIA.DG002,
      MaSach: FIXED_IDS.SACH.S08,
      NgayMuon: new Date("2025-03-28"),
      NgayTraDuKien: new Date("2025-04-11"),
      status: "pending",
    },
  ];

  await MuonSach.insertMany(borrowRecords);

  console.log("✅ Database seeded successfully!");
  process.exit(0);
};

seed().catch((err) => {
  console.error("❌ Seed error:", err);
  process.exit(1);
});