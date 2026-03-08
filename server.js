// Afegeix dependències de mongodb i dotenv.
require('dotenv').config();
const { MongoClient, ObjectId } = require('mongodb');
const express = require('express');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Instancia un client de MongoDB
const client = new MongoClient(process.env.MONGO_URI);

// Substitueix la lògica del servidor per adaptar-la a treballar amb la bbdd de Mongo:
async function connectarDB() {
  try {
    await client.connect();
    const db = client.db('meteoDB');
    const alertesCol = db.collection('alertes');
    console.log("Connectat a MongoDB Atlas");

    // GET - Llistar
    app.get('/api/alertes', async (req, res) => {
      const resultat = await alertesCol.find().toArray();
      res.json(resultat);
    });

    // POST - Crear
    app.post('/api/alertes', async (req, res) => {
      const resultat = await alertesCol.insertOne(req.body);
      res.status(201).json(resultat);
    });

    // PUT - Editar
    app.put('/api/alertes/:id', async (req, res) => {
      const id = req.params.id;
      await alertesCol.updateOne(
        { _id: new ObjectId(id) },
        { $set: req.body }
      );
      res.json({ missatge: "Actualitzat" });
    });

    // DELETE - Eliminar
    app.delete('/api/alertes/:id', async (req, res) => {
      const id = req.params.id;
      await alertesCol.deleteOne({ _id: new ObjectId(id) });
      res.json({ missatge: "Eliminat" });
    });

  } catch (err) {
    console.error("Error connectant a Mongo:", err);
  }
}

connectarDB();

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor a http://localhost:${PORT}`));