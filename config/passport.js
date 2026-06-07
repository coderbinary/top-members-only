const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const bcrypt = require("bcryptjs");
const pool = require("../db/pool");

const verifyCallback = async (username,password,done) => {
  try{
    const { rows } = await pool.query("select user_id,username,password from users where username=$1",[username]);
    const user = rows[0];
    if(!user){
      return done(null,false);
    }
    const match = await bcrypt.compare(password,user.password);
    if(!match){
      return done(null,false);
    }
    return done(null,user)
  }catch(err){
    done(err)
  }
}

const strategy = new LocalStrategy(verifyCallback);

passport.use(strategy);

passport.serializeUser((user,done)=>{
  done(null,user.user_id);
});

passport.deserializeUser(async (id,done) => {
  try {
    const { rows } = await pool.query('select user_id as "userId",first_name as "firstName",username,is_member as "isMember",is_admin as "isAdmin" from users where user_id=$1',[id]);
    const user = rows[0];
    if(!user){
      return done(null,false);
    }
    return done(null,user);
  }catch(err){
    return done(err);
  }
})