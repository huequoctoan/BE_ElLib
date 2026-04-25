const cron = require('node-cron');
const nodemailer = require('nodemailer');
const MuonSach = require('../models/MuonSach'); 

const transporter = nodemailer.createTransport({
  service: 'gmail', // Ensure less-secure apps or an App Password is used
  auth: {
    user: process.env.EMAIL_USER || 'test@gmail.com',
    pass: process.env.EMAIL_PASS || 'password'
  }
});

const startEmailRemindersCron = () => {
  // '0 8 * * *' runs every day at 08:00 AM
  cron.schedule('0 8 * * *', async () => {
    try {
      console.log('Running daily job for email reminders...');
      
      const today = new Date();
      
      const tomorrowStart = new Date(today);
      tomorrowStart.setDate(tomorrowStart.getDate() + 1);
      tomorrowStart.setHours(0, 0, 0, 0); // Start of tomorrow
      
      const tomorrowEnd = new Date(tomorrowStart);
      tomorrowEnd.setDate(tomorrowEnd.getDate() + 1); // Start of the day after tomorrow

      // Find records due tomorrow
      const dueRecords = await MuonSach.find({
        status: 'approved',
        NgayTraDuKien: {
          $gte: tomorrowStart,
          $lt: tomorrowEnd 
        }
      }).populate('MaDocGia').populate('MaSach');

      for (const record of dueRecords) {
        if (record.MaDocGia && record.MaDocGia.email) {
          const mailOptions = {
            from: process.env.EMAIL_USER,
            to: record.MaDocGia.email,
            subject: 'Book Return Reminder - Library Management',
            text: `Hello ${record.MaDocGia.ten || 'User'},\n\nYour borrowed book "${record.MaSach.TenSach || 'Book'}" is due tomorrow. Please return it on time to avoid late fees.`
          };
          
          await transporter.sendMail(mailOptions);
          console.log(`Reminder sent to ${record.MaDocGia.email}`);
        }
      }
    } catch (error) {
      console.error('Error in cron job:', error);
    }
  });
};

module.exports = startEmailRemindersCron;
