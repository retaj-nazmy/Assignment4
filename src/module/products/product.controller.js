import { Router } from "express";
import { connection } from "../../database/connection.js";

const router = Router();
//1
router.post("/add-product", (req, res) => {
  let { productName, price, stockQuantity, supplierId } = req.body;
  connection.execute(
    `insert into products (productName,price,stockQuantity,supplierId) values ('${productName}','${price}','${stockQuantity}','${supplierId}')`,
    (err, result) => {
      if (err) {
        console.log(err);
      }
      if (result.affectedRows > 0) {
        res.json({ message: "product added successfully" });
      } else {
        res.json({ message: "something went wrong" });
      }
    },
  );
});
//2
router.get("/get-all-products", (req, res) => {
  connection.execute(`select * from products`, (err, result) => {
    if (err) {
      console.log(err);
    } else {
      res.json({ message: "products data", data: result });
    }
  });
});
//3
router.get("/get-product-by-id", (req, res) => {
  let { id } = req.query;
  connection.execute(
    `select * from products where id = '${id}'`,
    (err, result) => {
      if (err) {
        console.log(err);
      }
      if (result.length > 0) {
        res.json({ message: "product data", data: result });
      } else {
        res.json({ message: "product not found" });
      }
    },
  );
});
//4
router.put("/update-product/:id", (req, res) => {
  let { id } = req.params;
  let { productName, price, stockQuantity } = req.body;
  connection.execute(
    `update products set productName='${productName}' , price = '${price}' , stockQuantity = '${stockQuantity}' where id = ${id}`,
    (err, result) => {
      if (err) {
        console.log(err);
      }
      if (result.affectedRows > 0) {
        res.json({ message: "product updated successfully" });
      } else {
        res.json({ message: "something went wrong" });
      }
    },
  );
});
//5
router.delete("/delete-product", (req, res) => {
  let { id } = req.query;
  connection.execute(`delete from products where id = ${id}`, (err, result) => {
    if (err) {
      console.log(err);
    } else if (result.affectedRows > 0) {
      res.json({ message: "product deleted successfully" });
    } else {
      res.json({ message: "something went wrong" });
    }
  });
});





//q5
router.post("/add-category-column", (req, res) => {
  connection.execute(
    `ALTER TABLE products ADD COLUMN Category VARCHAR(50)`,
    (err, result) => {
      if (err) {
        console.log(err);
      }
      res.json({ message: "Category column added successfully" });
    },
  );
});

router.delete("/remove-category-column", (req, res) => {
  connection.execute(
    `ALTER TABLE products DROP COLUMN Category`,
    (err, result) => {
      if (err) {
        console.log(err);
      }
      res.json({ message: "Category column removed successfully" });
    },
  );
});

router.put("/set-productname-notnull", (req, res) => {
  connection.execute(
    `ALTER TABLE products MODIFY COLUMN productName VARCHAR(100) NOT NULL`,
    (err, result) => {
      if (err) {
        console.log(err);
      }
      res.json({ message: "NOT NULL constraint added to ProductName" });
    },
  );
});

//q6
router.post("/init-data", (req, res) => {
  // 1. Insert supplier
  connection.execute(
    `INSERT INTO suppliers (supplierName, contactNumber) VALUES (?, ?)`,
    ["FreshFoods", "01001234567"],
    (err, supplierResult) => {
      if (err) {
        console.log(err);
        return res.json({ message: "failed to insert supplier" });
      }

      const supplierId = supplierResult.insertId;

      // 2. Insert products
      const products = [
        ["Milk", 15.0, 50],
        ["Bread", 10.0, 30],
        ["Eggs", 20.0, 40],
      ];

      const productQuery = `INSERT INTO products (productName, price, stockQuantity, supplierId) VALUES (?, ?, ?, ?)`;

      let insertedCount = 0;
      let milkProductId = null;

      products.forEach(([name, price, stock]) => {
        connection.execute(
          productQuery,
          [name, price, stock, supplierId],
          (err, productResult) => {
            if (err) {
              console.log(err);
              return res
                .status(500)
                .json({ message: `failed to insert ${name}` });
            }

            if (name === "Milk") {
              milkProductId = productResult.insertId;
            }

            insertedCount++;

            // 3.
            if (insertedCount === products.length) {
              connection.execute(
                `INSERT INTO sales (productId, quantitySolid, saleDate) VALUES (?, ?, ?)`,
                [milkProductId, 2, "2025-05-20"],
                (err, saleResult) => {
                  if (err) {
                    console.log(err);
                    return res
                      .status(500)
                      .json({ message: "failed to insert sale" });
                  }
                  res.json({
                    message: "initialization data inserted successfully",
                  });
                },
              );
            }
          },
        );
      });
    },
  );
});

//q7
router.put("/update-bread-price", (req, res) => {
  connection.execute(
    `UPDATE products SET price = ? WHERE productName = ?`,
    [25.0, "Bread"],
    (err, result) => {
      if (err) {
        console.log(err);
        res.json({ message: "something went wrong" });
      }
      res.json({ message: "Bread price updated successfully" });
    },
  );
});

//q8
router.delete("/delete-eggs", (req, res) => {
  connection.execute(
    `DELETE FROM products WHERE productName = ?`,
    ["Eggs"],
    (err, result) => {
      if (err) {
        console.log(err);
        res.json({ message: "something went wrong" });
      }
      res.json({ message: "Eggs deleted successfully" });
    },
  );
});

//q9
router.get("/report/total-sold-per-product", (req, res) => {
  connection.execute(
    `SELECT p.productName, SUM(s.quantitySolid) AS totalSold
     FROM sales s
     JOIN products p ON s.productId = p.id
     GROUP BY p.productName`,
    (err, result) => {
      if (err) {
        console.log(err);
        res.json({ message: "something went wrong" });
      }
      res.json(result);
    },
  );
});

//q10
router.get("/report/highest-stock-product", (req, res) => {
  connection.execute(
    `SELECT * FROM products ORDER BY stockQuantity DESC LIMIT 1`,
    (err, result) => {
      if (err) {
        console.log(err);
        res.json({ message: "something went wrong" });
      }
      res.json(result[0]);
    },
  );
});

//q11
router.get("/report/suppliers-starting-f", (req, res) => {
  connection.execute(
    `SELECT * FROM suppliers WHERE supplierName LIKE 'F%'`,
    (err, result) => {
      if (err) {
        console.log(err);
        return res.json({ message: "something went wrong" });
      }
      res.json(result);
    },
  );
});

//q12
router.get("/report/never-sold-products", (req, res) => {
  connection.execute(
    `SELECT p.* FROM products p
     LEFT JOIN sales s ON p.id = s.productId
     WHERE s.productId IS NULL`,
    (err, result) => {
      if (err) {
        console.log(err);
        res.json({ message: "something went wrong" });
      }
      res.json(result);
    },
  );
});

//q13
router.get("/report/all-sales", (req, res) => {
  connection.execute(
    `SELECT p.productName, s.quantitySolid, s.saleDate
     FROM sales s
     JOIN products p ON s.productId = p.id`,
    (err, result) => {
      if (err) {
        console.log(err);
        return res.json({ message: "something went wrong" });
      }
      res.json(result);
    },
  );
});

//q14
/***
 CREATE USER 'store_manager'@'localhost' IDENTIFIED BY 'StrongPassword123!';
GRANT SELECT, INSERT, UPDATE ON your_database_name.* TO 'store_manager'@'localhost';
FLUSH PRIVILEGES;
 */

//q15
router.post("/admin/revoke-update-store-manager", (req, res) => {
  connection.execute(
    `REVOKE UPDATE ON your_database_name.* FROM 'store_manager'@'localhost'`,
    (err) => {
      if (err) {
        console.log(err);
        return res.json({ message: "failed to revoke permission" });
      }
      res.json({ message: "UPDATE permission revoked from store_manager" });
    },
  );
});

//q16
router.post("/admin/grant-delete-sales-store-manager", (req, res) => {
  connection.execute(
    `GRANT DELETE ON c48.sales TO 'store_manager'@'localhost'`,
    (err) => {
      if (err) {
        console.log(err);
        return res.json({ message: "failed to grant DELETE" });
      }
      res.json({
        message: "DELETE permission on Sales granted to store_manager",
      });
    },
  );
});
export default router;
