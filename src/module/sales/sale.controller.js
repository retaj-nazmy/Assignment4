import {Router} from "express";
import { connection } from "../../database/connection.js";

const router = Router();
//1
router.post("/add-sale",(req,res)=>{
 let {productId,quantitySolid,saleDate} = req.body;
 connection.execute(`insert into sales (productId,quantitySolid,saleDate) values ('${productId}','${quantitySolid}','${saleDate}')`,(err,result)=>{
    if (err) {
        console.log(err);
        
    }if (result.affectedRows>0) {
        res.json({message:"sale added successfully"})
    }else{
        res.json({message:"something went wrong"})
    }
 })
})

//2
router.get("/get-all-sales",(req,res)=>{
    connection.execute(`select * from sales`,(err,result)=>{
        if(err){
            console.log(err);
            
        }else{
            res.json({message: "sales data", data:result})
        }
    })
})
//3
router.get("/get-sale-by-id",(req,res)=>{
    let {productId} = req.query;
    connection.execute(`select * from sales join products on sales.productId = products.id where productId = ${productId} ` , (err , result)=>{
        if(err){
            console.log(err);
            
        }if (result.length >0) {
            res.json({message:"sale data",data:result})
            
        }else{
            res.json({message:"sale not found"})
        }
    })

})


export default router;