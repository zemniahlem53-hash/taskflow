require('dotenv').config();
const app = require('./app'); 
const sequelize = require('./db'); //déclenche la création des tables.
require('./models');

const PORT = process.env.PORT || 5000;

sequelize.sync()
  .then(() => {
    console.log('PostgreSQL connecté');
    app.listen(PORT, () => console.log('API sur le port ' + PORT));
  })
  .catch(err => console.error('Erreur PostgreSQL :', err.message));