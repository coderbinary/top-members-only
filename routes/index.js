const { Router } = require("express");
const { getHomePage, getSignUpPage, getLogInPage, createUserAccount, getPostCreatePage, registerAsMember, makeMember, createPost } = require("../controllers");
const { validateUserAccountCreation, validateUserPost} = require("../validation");
const passport = require("passport");
const indexRouter = Router();

indexRouter.get("/",getHomePage);
indexRouter.get("/sign-up",getSignUpPage);
indexRouter.get("/log-in",getLogInPage);
indexRouter.get("/log-out",(req,res,next)=>{
  req.logOut((err)=>{
    if(err){
      return next(err);
    }
    res.redirect("/");
  });
});
indexRouter.get("/new",getPostCreatePage)
indexRouter.get("/register-member",registerAsMember)

indexRouter.post("/sign-up",validateUserAccountCreation,createUserAccount);
indexRouter.post("/log-in",passport.authenticate("local",{
  successRedirect: "/",
  failureRedirect: "/log-in",
  failureFlash: '*Invalid username or password configuration.'
}));
indexRouter.post("/register-member",makeMember);
indexRouter.post("/new",validateUserPost,createPost);

module.exports = indexRouter