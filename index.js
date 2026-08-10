import dotenv from "dotenv"
dotenv.config({
    path : "./.env"
})
console.log("Start of the project!");
let myusername = process.env.username
console.log(myusername);


