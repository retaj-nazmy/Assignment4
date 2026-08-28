import mysql, { Connection } from "mysql2";
import express , {json} from "express";
import productRouter from "./module/products/product.controller.js"
import supplierRouter from "./module/suppliers/supplier.controller.js"
import salesRouter from "./module/sales/sale.controller.js"
const app = express();
const port = 3000;

app.use(json());
app.use(productRouter)
app.use(supplierRouter)
app.use(salesRouter)





app.listen(port , ()=>{
    console.log("server is running on port 3000");    
})

