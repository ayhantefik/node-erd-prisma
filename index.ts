import express from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const app = express();

app.use(express.json());

app.post("/products", async (req, res) => {
  try {
    const newProduct = await prisma.product.create({ data: req.body });
    res.json(newProduct);
  } catch (error) { res.status(500).send(error instanceof Error ? error.message : "Unknown error"); }
});


app.get("/products/:category", async (req, res) => {
    try{
        const categoryName = req.params.category;

        const product = await prisma.product.findMany({
            where: {
                category: {
                    name: categoryName
                }
            }
        });
        res.status(200).json(product);
    } catch (error) {
        if(error instanceof Error) {
            return res.status(500).send(error.message);
        }
        return res.status(500).send("Unknown error");
    }
})

app.get("/products", async (req, res) => {
    try {
        const minPrice = req.query.minPrice ? Number(req.query.minPrice) : undefined;

        const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : undefined;

        const products = await prisma.product.findMany({
            where: {
                price: {
                    gte: minPrice,
                    lte: maxPrice
                }
            }
        });

        res.status(200).json(products);

    } catch (error) {
        if (error instanceof Error) {
            return res.status(500).send(error.message);
        }
        return res.status(500).send("Unknown error");
    }
});

app.get("/products", async (req, res) => {
  try {
    const { category, minPrice, maxPrice } = req.query;
    const products = await prisma.product.findMany({
      where: {
        price: {
          gte: minPrice ? Number(minPrice) : undefined,
          lte: maxPrice ? Number(maxPrice) : undefined
        },
        category: category ? { name: { equals: String(category) } } : undefined
      },
      include: { category: true }
    });
    res.json(products);
  } catch (error) { res.status(500).send(error instanceof Error ? error.message : "Unknown error"); }
});

app.patch("/products/:productId", async (req, res) => {
  try {
    const updated = await prisma.product.update({
      where: { id: Number(req.params.productId) },
      data: req.body
    });
    res.json(updated);
  } catch (error) { res.status(500).send(error instanceof Error ? error.message : "Unknown error"); }
});

app.delete("/orders/:orderId", async (req, res) => {
    try {
        const orderId = Number(req.params.orderId);

        if (isNaN(orderId)) {
            return res.status(400).json({ message: "Invalid order ID" });
        }

        const existingOrder = await prisma.order.findUnique({
            where: { id: orderId }
        });

        if (!existingOrder) {
            return res.status(404).json({ message: "Order not found" });
        }

        await prisma.order.delete({
            where: { id: orderId }
        });

        res.status(200).json({
            message: "Order deleted successfully!"
        });

    } catch (error) {
        if (error instanceof Error) {
            return res.status(500).send(error.message);
        }
        return res.status(500).send("Unknown error");
    }
});

app.listen(3000, () => {
    console.log("Server is running on port 3000");
});