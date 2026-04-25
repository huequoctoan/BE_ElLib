const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const FacebookStrategy = require('passport-facebook').Strategy;
const DocGia = require('../models/DocGia');

// --- GOOGLE STRATEGY ---
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID || 'dummy_client_id',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'dummy_client_secret',
    callbackURL: "/api/auth/google/callback"
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      let docGia = await DocGia.findOne({ email: profile.emails[0].value });
      if (!docGia) { // Auto-create DocGia
        docGia = await DocGia.create({
          googleId: profile.id,
          Ten: profile.displayName || 'User',
          HoLot: 'Google',
          email: profile.emails[0].value,
          password: 'oauth_dummy_password', // bypass required field
          DienThoai: '0000000000' // bypass required field
        });
      } else if (!docGia.googleId) {
        docGia.googleId = profile.id;
        await docGia.save();
      }
      return done(null, docGia);
    } catch (err) { return done(err, null); }
  }
));

// --- FACEBOOK STRATEGY ---
passport.use(new FacebookStrategy({
    clientID: process.env.FACEBOOK_APP_ID || 'dummy_app_id',
    clientSecret: process.env.FACEBOOK_APP_SECRET || 'dummy_app_secret',
    callbackURL: "/api/auth/facebook/callback",
    profileFields: ['id', 'emails', 'name'] 
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      const email = profile.emails ? profile.emails[0].value : `${profile.id}@facebook.com`;
      let docGia = await DocGia.findOne({ email });
      if (!docGia) { // Auto-create DocGia
        docGia = await DocGia.create({
          facebookId: profile.id,
          Ten: profile.name && profile.name.givenName ? profile.name.givenName : 'User',
          HoLot: profile.name && profile.name.familyName ? profile.name.familyName : 'Facebook',
          email: email,
          password: 'oauth_dummy_password', // bypass required field
          DienThoai: '0000000000' // bypass required field
        });
      } else if (!docGia.facebookId) {
        docGia.facebookId = profile.id;
        await docGia.save();
      }
      return done(null, docGia);
    } catch (err) { return done(err, null); }
  }
));

module.exports = passport;
