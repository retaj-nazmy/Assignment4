import mysql from "mysql2";

export const connection = await mysql.createConnection({
  host: 'localhost',
  user: 'root',
  database: 'c48',
});

connection.on("connect",()=>{
    console.log("database connected");
    
})