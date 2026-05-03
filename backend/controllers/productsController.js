const db = require('../db')

/**
     getAllProducts,
    getSingleProduct,
    createNewProduct,
    updateProduct,
    deleteProduct
 */

// Helper to map DB row to frontend format
const mapProduct = (row) => ({
    _id: row.id.toString(),
    image: row.image,
    title: row.title,
    description: row.description,
    price: parseFloat(row.price),
    priceBeforeDeal: parseFloat(row.price_before_deal),
    priceOff: row.price_off,
    stars: parseFloat(row.stars),
    numberOfReview: parseInt(row.number_of_review),
    ukSide: row.uk_side,
    tags: row.tags,
    status: {
        icon: row.status_icon,
        name: row.status_name
    },
    createdAt: row.created_at,
    updatedAt: row.updated_at
})

// get all products
const getAllProducts = async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM products ORDER BY created_at DESC')
        const products = result.rows;

        //   check if there no products
        if (products.length === 0) {
            return res.status(404).json({ message: " No Products Found " })
        }
        // if there is return it
        return res.status(200).json(products.map(mapProduct))
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
}

// get single product with its ID
const getSingleProduct = async (req, res) => {
    try {
        // get its id
        const { id } = req.params;

        // get the post by its id
        const result = await db.query('SELECT * FROM products WHERE id = $1', [id])
        const product = result.rows[0];

        // check if valid product
        if (!product) {
            return res.status(400).json("Not Valid Product")
        }
        // if it's ok return it
        return res.status(200).json(mapProduct(product))

    } catch (error) {
        res.status(500).json({ error: error.message })
    }
}

// create a new product
const createNewProduct = async (req, res) => {
    try {
        // get the input fields
        const { image, title, description, price, priceBeforeDeal, priceOff, stars, numberOfReview, ukSide,
            tags, status } = req.body;
        // destructure status to icon, and name
        const { icon, name } = status;

        const query = `
            INSERT INTO products
            (image, title, description, price, price_before_deal, price_off, stars, number_of_review, uk_side, tags, status_icon, status_name)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
            RETURNING *
        `;
        const values = [image, title, description, price, priceBeforeDeal, priceOff, stars || 0, numberOfReview || 0, ukSide, tags, icon, name];

        const result = await db.query(query, values);
        const newProduct = result.rows[0];

        // return it
        return res.status(200).json(mapProduct(newProduct))

    } catch (error) {
        res.status(500).json({ error: error.message })
    }
}

// update product
const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const fields = req.body;

        // Build dynamic query
        const updates = [];
        const values = [];
        let i = 1;

        const mapping = {
            image: 'image',
            title: 'title',
            description: 'description',
            price: 'price',
            priceBeforeDeal: 'price_before_deal',
            priceOff: 'price_off',
            stars: 'stars',
            numberOfReview: 'number_of_review',
            ukSide: 'uk_side',
            tags: 'tags'
        }

        for (const [key, value] of Object.entries(fields)) {
            if (mapping[key]) {
                updates.push(`${mapping[key]} = $${i}`);
                values.push(value);
                i++;
            } else if (key === 'status') {
                if (value.icon) {
                    updates.push(`status_icon = $${i}`);
                    values.push(value.icon);
                    i++;
                }
                if (value.name) {
                    updates.push(`status_name = $${i}`);
                    values.push(value.name);
                    i++;
                }
            }
        }

        if (updates.length === 0) {
            return res.status(400).json({ error: "No fields to update" })
        }

        values.push(id);
        const query = `UPDATE products SET ${updates.join(', ')} WHERE id = $${i} RETURNING *`;

        const result = await db.query(query, values);
        const updatedProduct = result.rows[0];

        if (!updatedProduct) {
            return res.status(400).json({ error: "Couldn't Update the product, make sure you filled the required fields" })
        }

        // alright
        return res.status(200).json(mapProduct(updatedProduct))

    } catch (error) {
        res.status(500).json({ error: error.message })
    }
}

// delete product
const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await db.query('DELETE FROM products WHERE id = $1 RETURNING *', [id]);
        const deletedProduct = result.rows[0];

        if (!deletedProduct) {
            return res.status(400).json({ error: "No Such ID" })
        }

        // successful
        return res.status(200).json(mapProduct(deletedProduct))
    } catch (error) {
        res.status(500).json({ error: error.message })
    } 
}    
 


module.exports = {
    getAllProducts,
    getSingleProduct,
    createNewProduct,
    updateProduct,
    deleteProduct
}
