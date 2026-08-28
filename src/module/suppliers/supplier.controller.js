import {Router} from "express";
import { connection } from "../../database/connection.js";

const router = Router();
//1
router.post("/add-supplier",(req,res)=>{
 let {supplierName,contactNumber} = req.body;
 connection.execute(`insert into suppliers (supplierName,contactNumber) values ('${supplierName}','${contactNumber}')`,(err,result)=>{
    if (err) {
        console.log(err);
        
    }if (result.affectedRows>0) {
        res.json({message:"supplier added successfully"})
    }else{
        res.json({message:"something went wrong"})
    }
 })
})

//2
router.get("/get-all-suppliers",(req,res)=>{
    connection.execute(`select * from suppliers`,(err,result)=>{
        if(err){
            console.log(err);
            
        }else{
            res.json({message: "suppliers data", data:result})
        }
    })
})
//3
router.get("/get-supplier-by-id",(req,res)=>{
    let {id} = req.query;
    connection.execute(`select * from suppliers where id = '${id}'` , (err , result)=>{
        if(err){
            console.log(err);
            
        }if (result.length >0) {
            res.json({message:"supplier data",data:result})
            
        }else{
            res.json({message:"supplier not found"})
        }
    })

})
//4
router.put("/update-supplier/:id",(req,res)=>{
    let {id} = req.params;
     let {supplierName,contactNumber} = req.body;
     connection.execute(`update suppliers set supplierName='${supplierName}' , contactNumber = '${contactNumber}'  where id = ${id}` ,(err,result)=>{
        if(err){
            console.log(err);
            
        }if (result.affectedRows>0) {
           res.json({message:"supplier updated successfully"})
            
        }else{
            res.json({message:"something went wrong"})
        }
     })
})
//5
router.delete("/delete-supplier",(req,res)=>{
    let {id} = req.query;
    connection.execute (`delete from suppliers where id = ${id}` ,(err,result)=>{
        if(err){
            console.log(err);
            
        }else if (result.affectedRows>0) {
            res.json({message:"supplier deleted successfully"})
        }else{
            res.json({message:"something went wrong"})
        }
    })
})

//q5
router.put("/modify-contactnumber", (req, res) => {
  connection.execute(
    `ALTER TABLE suppliers MODIFY COLUMN ContactNumber VARCHAR(15)`,
    (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ message: "something went wrong" });
      }
      res.json({ message: "ContactNumber column updated successfully" });
    }
  );
});



export default router;