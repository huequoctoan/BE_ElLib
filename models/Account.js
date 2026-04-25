const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const AccountSchema = new mongoose.Schema({
  tendangnhap: {
    type: String,
    unique: true,
    required: true,
  },
  email: {
    type: String,
    unique: true,
    required: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Email không hợp lệ']
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['docgia', 'nhanvien'],
    default: 'docgia'
  },
  refModel: {
    type: String,
    required: true,
    enum: ['DocGia', 'NhanVien'],
    default: 'DocGia'
  },
  refId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: 'refModel'
  },
  status: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Sync refModel based on role before validating
AccountSchema.pre('validate', function (next) {
  if (this.role === 'nhanvien') {
    this.refModel = 'NhanVien';
  } else {
    this.refModel = 'DocGia';
  }
  next();
});

// Middleware pre-save to hash password
AccountSchema.pre('save', async function (next) {
  if (this.isModified('password')) {
    try {
      const salt = await bcrypt.genSalt(10);
      this.password = await bcrypt.hash(this.password, salt);
    } catch (err) {
      return next(err);
    }
  }
  next();
});

module.exports = mongoose.model('Account', AccountSchema);
