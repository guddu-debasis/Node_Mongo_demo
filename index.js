const express = require('express');
const app=express();
const port = 3000 ;
const users=require('./MOCK_DATA.json')
const fs = require('fs');
const mongoose = require('mongoose');

app.use(express.urlencoded({extended:true}));
app.use(express.json());


mongoose.connect("url...")
.then(()=>{
    console.log("Connected to MongoDB");
})
.catch((err)=>{
    console.log("Error connecting to MongoDB",err);
});
const userSchema = new mongoose.Schema({
  first_name:{
    type:String,
    required:true
  },
  last_name:{
    type:String,
    required:false
},
  email:{
    type:String,
    required:true,
    unique:true
  },
  job_title:{
    type:String,
    required:true 
  },
  gender:{
    type:String,
    required:true
  }
},
{timestamps:true});

const User = mongoose.model('User', userSchema);




app.get('/api/users',(req,res)=>{
  res.header('X-MyHeader','Debasis');
  console.log(req.headers);
    return res.json(users);
});

app.get('/users', async(req, res) => {
  const allDbUsers = await User.find({})
  const html = `
    <ul>
      ${allDbUsers.map(user => `<li>${user.first_name}-${user.email}</li>`).join('')}
    </ul>
  `;
  res.send(html);
});

app.route("/api/users/:id")
.get(async(req,res)=>{
     
  const user= await User.findById(req.params.id)
     if(user){
        return res.json(user);
     }else{
        return res.status(404).json({message:'User not found'});
     }
})
.patch(async(req,res)=>{
    const user = await User.findByIdAndUpdate(req.params.id,{last_name:"Changed"});
    return res.json({status:"Success"});

  })
.delete(async(req,res)=>{
      const user = await User.findByIdAndDelete(req.params.id)
        return res.json({ message: `User with ID ${id} deleted successfully` });
    })



app.post('/api/users', async (req, res) => {
  const body = req.body;
  console.log("BODY RECEIVED:", body);  // ← ADD THIS

  if (!body || !body.first_name || !body.last_name || !body.email || !body.gender || !body.job_title) {
    return res.status(400).json({ message: "Invalid user data" });
  }

  try {
    const result = await User.create(body);
    return res.status(201).json({
      message: "User created successfully",
      user: result
    });

  } catch (error) {
    console.error("Error creating user:", error);
    return res.status(500).json({ message: "Database error", error });
  }
});

app.listen(port,()=>{
    console.log(`Server is running on http://localhost:${port}`);
})