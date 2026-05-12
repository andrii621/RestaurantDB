const express = require('express');

const sql = require('mssql/msnodesqlv8');

const app = express();
app.use(express.json());


const dbConfig = {
    connectionString: 'Driver={ODBC Driver 17 for SQL Server};Server=localhost;Database=RestaurantDB;Trusted_Connection=yes;'
};

const pool = new sql.ConnectionPool(dbConfig);
const poolConnect = pool.connect();

poolConnect.then(() => {
    console.log('Успішно підключено до бази даних RestaurantDB!');
}).catch(err => {
    console.error('Помилка підключення:', err.message);
});




app.get('/dishes', async (req, res) => {
    try {
        await poolConnect;
        let result = await pool.request().query('SELECT * FROM Dishes');
        res.json(result.recordset);
    } catch (err) {
        res.status(500).send("Помилка БД: " + err.message);
    }
});


app.post('/dishes', async (req, res) => {
    const { name, price, menu_id, chef_id } = req.body;
    try {
        await poolConnect;
      
        await pool.request().query(`INSERT INTO Dishes (DishName, Price, MenuID, ChefID) VALUES (N'${name}', ${price}, ${menu_id}, ${chef_id})`);
        res.json({ message: 'Страву успішно додано!' });
    } catch (err) {
        res.status(500).send("Помилка БД: " + err.message);
    }
});


app.put('/dishes/:id', async (req, res) => {
    const { id } = req.params;
    const { price } = req.body;
    try {
        await poolConnect;
        await pool.request().query(`UPDATE Dishes SET Price = ${price} WHERE DishID = ${id}`);
        res.json({ message: 'Ціну страви оновлено!' });
    } catch (err) {
        res.status(500).send("Помилка БД: " + err.message);
    }
});


app.delete('/dishes/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await poolConnect;

        await pool.request().query(`DELETE FROM OrderDishes WHERE DishID = ${id}`);
        await pool.request().query(`DELETE FROM Dishes WHERE DishID = ${id}`);
        res.json({ message: 'Страву успішно видалено!' });
    } catch (err) {
        res.status(500).send("Помилка БД: " + err.message);
    }
});

app.listen(3000, () => {
    console.log('Сервер ресторану запущено на порту 3000');
    console.log('Чекаємо на запити...');
});