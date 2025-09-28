import express from "express";
import dotenv from "dotenv";
import { sql } from "./config/db.js";

dotenv.config();

const app = express();

// Middleware
app.use(express.json())
const PORT = process.env.PORT ||5001

async function initDB(){
    try {
        await sql `CREATE TABLE IF NOT EXISTS transactions(
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL,
        title VARCHAR(255) NOT NULL,
        amount DECIMAL(10,2) NOT NULL,
        category VARCHAR(255) NOT NULL,
        created_at DATE NOT NULL DEFAULT CURRENT_DATE
        
        )`
        console.log("Database initialized successfully")
    } catch (error) {
        console.log("Error initializing DB",error);
        process.exit(1) //status code 1 means failure, 0 success
        
    }
}

app.get("/api/transactions/:userId", async(req,res)=>{
    
    
    try {
        const {userId} = req.params;
        const transactions = await sql `SELECT * FROM transactions where user_id = ${userId} ORDER BY created_at DESC`
        res.status(200).json(transactions)
    } catch (error) {
        console.log("Error getting the transactions", error);
        res.status(500).json({message:"Internal server error"})
        
        
    }

})

app.post("/api/transactions",async (req,res)=>{
    try {
        const {title, amount, category, user_id} = req.body;
        if(!title || !user_id || !category || amount ===undefined){
            return res.status(400).json({message: "All fields are required"})
        }
       const transaction = await sql `
        INSERT INTO transactions(user_id,title,amount,category)
        Values(${user_id}, ${title}, ${amount},${category})
        RETURNING *
        
        `;
        
        res.status(201).json(transaction[0])
    } catch (error) {
        console.log("Error creating the transactions", error);
        res.status(500).json({message:"Internal server error"})
        
    }

})
app.delete("/api/transactions/:id", async(req,res)=>{
    try {
        const {id} = req.params;
        const result = await sql `
        DELETE FROM transactions where id =${id}
        returning *
        
        `
        if(result.length ===0){
            return res.status(404).json({message: "Transaction not found"})
        }
        res.status(200).json({message: "Transaction deleted successfully"})
    } catch (error) {
        console.log("Error deleting the transactions", error);
        res.status(500).json({message:"Internal server error"})
        
    }
})

// specific user transaction summary
// Here 0 as default value, otherwise it will be undefined
app.get("/api/transactions/summary/:userId",async(req,res)=>{
    try {
        const {userId} = req.params;
        const balanceResult = await sql`
        SELECT COALESCE(SUM(amount),0) as balance FROM transactions where user_id = ${userId}
        
        `
        const incomeResult = await sql `
        SELECT COALESCE(SUM(amount),0) as income FROM transactions
        WHERE user_id = ${userId} AND amount >0
        
        `
        const expenseResult = await sql `
        SELECT COALESCE(Sum(amount),0) as expenses FROM transactions
        Where user_id = ${userId} AND amount < 0
        
        `
        res.status(200).json({
        balance: balanceResult[0].balance,
        balance: incomeResult[0].income,
        balance: expenseResult[0].expenses,
        })

        
    } catch (error) {
        console.log("Error getting the summary", error);
        res.status(500).json({message:"Internal server error"});
        
    }
})
initDB().then(()=>{
    app.listen(PORT, ()=>{
    console.log("Server is up and running on port ", PORT)
})
})
