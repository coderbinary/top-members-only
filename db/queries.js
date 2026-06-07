const pool = require("./pool");
const bcrypt = require("bcryptjs");

const addUserToDB = async (user) => {
  try{
    const hashedPassword = await bcrypt.hash(user.password,10);

    await pool.query('insert into users(first_name,last_name,username,password) values($1,$2,$3,$4)',
    [user.first_name,user.last_name,user.username,hashedPassword]);

  }catch(err){
    throw err;
  }
}

const getPostsFromDB = async ({isMember}) => {
  try{
    if(isMember){
      const { rows } = await pool.query('select p.post_id as "postId",p.post_title as "postTitle",u.username,p.post_content as "postContent",p.created_at as "createdAt" from posts p join users u on p.user_id=u.user_id');
      return rows;
    }else{
      const { rows } = await pool.query('select p.post_id as "postId",p.post_title as "postTitle",p.post_content as "postContent" from posts p join users u on p.user_id=u.user_id');
      return rows;
    }
  }catch(err){
    throw err
  }
}

const updateUserMemberhipStatus = async ({id}) => {
  try{
    await pool.query('update users set is_member=true where user_id=$1',[id]);
  }catch(err){
    throw err;
  }
}

const addPostToDB = async (post) => {
  try{
    await pool.query('insert into posts(user_id,post_title,post_content) values ($1,$2,$3)',[post.userId,post.postTitle,post.postContent])
  }catch(err){
    throw err;
  }
}

module.exports = {
  addUserToDB,
  getPostsFromDB,
  updateUserMemberhipStatus,
  addPostToDB
}