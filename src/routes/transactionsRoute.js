import express from "express";

import { createTransaction, deleteTransaction, getSummaryByUserId, getTransactionsByUserId } from "../controllers/transactionsController.js";

const router =express.Router();

router.get("/:userId",getTransactionsByUserId )

router.post("/", createTransaction)
router.delete("/:id",deleteTransaction )
// specific user transaction summary
// Here 0 as default value, otherwise it will be undefined
// income then - amount > 0 expense then amount < 0
router.get("/summary/:userId",getSummaryByUserId )


export default router;