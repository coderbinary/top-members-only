const { matchedData } = require("express-validator");
const db = require("../db/queries");

exports.getHomePage = async (req, res, next) => {
  try {
    const isAuth = req.isAuthenticated();
    if (!isAuth) {
      return res.redirect("/sign-up");
    }else {
      const isMember = req.user.isMember;
      const posts = await db.getPostsFromDB({isMember});
      let formattedPosts;
      if(isMember){
        formattedPosts = posts.map(post => {
          const dateObj = new Date(post.createdAt);
          const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          
          const month = months[dateObj.getUTCMonth()];
          const day = dateObj.getUTCDate();
          const year = dateObj.getUTCFullYear();
          
          let hour = dateObj.getUTCHours();
          const minute = String(dateObj.getUTCMinutes()).padStart(2, '0');
          const ampm = hour >= 12 ? 'PM' : 'AM';
          
          hour = hour % 12 || 12;

          return {
            ...post,
            formattedDate: `${month} ${day}, ${year} at ${hour}:${minute} ${ampm}`
          };
        });
      }
      res.render("index", { user: req.user, posts: isMember ? formattedPosts : posts });
    }
  } catch (err) {
    next(err);
  }
};

exports.getSignUpPage = (req, res) => {
  if (req.isAuthenticated()) {
    return res.send("You are already logged in.");
  }

  const flashedErrors = req.flash('validationErrors');
  const flashedInput = req.flash('oldInput');

  const errors = flashedErrors.length > 0 ? flashedErrors[0] : null;
  const userData = flashedInput.length > 0 ? flashedInput[0] : {};

  res.render("sign-up", { userData, errors });
};

exports.createUserAccount = async (req,res,next) => {
  try{
    const user = matchedData(req);
    await db.addUserToDB(user);
    res.redirect("/log-in")
  }catch(err){
    next(err);
  }
}

exports.getLogInPage = (req,res) => {
  if(req.isAuthenticated()){
    return res.send("You are already logged in");
  }
  const flashedErrors = req.flash('error');
  const errorMessage = flashedErrors.length > 0 ? flashedErrors[0] : null;
  res.render("log-in", { errorMessage });
}

exports.getPostCreatePage = (req,res) => {
  if(req.isAuthenticated()){
    if(!req.user.isMember){
      res.send("You are not a member. Only members can make post.")
    }else{
      const flashedErrors = req.flash('validationErrors');
      const flashedInput = req.flash('oldInput');

      const errors = flashedErrors.length > 0 ? flashedErrors[0] : null;
      const userData = flashedInput.length > 0 ? flashedInput[0] : {};
      res.render("create-post",{errors,userData})
    }
  }else{
    return res.send("<div><p>You are not logged in</p><a href='/log-in'>Log In</a></div>")
  }
}

exports.registerAsMember = (req,res) => {
  if(req.isAuthenticated()){
    if(req.user.isMember){
      res.send("<div><p>You are already a member.</p><a href='/'>Go Back</a></div>")
    }else{
      const flashedErrors = req.flash('error');
      const errorMessage = flashedErrors.length > 0 ? flashedErrors[0] : null;
      res.render("register-member",{errorMessage})
    }
  }else{
    res.send("<div><p>You are not logged in.</p><p><a href='/sign-up'>Create an account or </a><a href='/log-in'>Log In</a></p></div>")
  }
}

exports.makeMember = async (req,res,next) => {
  try{
    if(req.body.secretCode !== '99'){
      req.flash('error', '*Wrong Input');
      return res.redirect("/register-member");
    }else{
      const id = req.user.userId;
      await db.updateUserMemberhipStatus({id});
      res.redirect("/")
    }
  }catch(err){
    next(err)
  }
}

exports.createPost = async (req,res,next) => {
  try{ 
    const validatedPost = matchedData(req);
    const userId = req.user.userId;
    const post = {userId,...validatedPost}
    await db.addPostToDB(post);
    res.redirect("/")
  }catch(err){
    next(err);
  }
}