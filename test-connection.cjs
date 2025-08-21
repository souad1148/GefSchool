// test-connection.cjs
require('dotenv/config');
const { Pool } = require('pg');

async function testConnection() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL
  });

  try {
    console.log('🔍 Test de connexion à la base de données...');
    console.log('URL:', process.env.DATABASE_URL?.replace(/:[^:@]*@/, ':****@'));
    
    const client = await pool.connect();
    console.log('✅ Connexion réussie !');
    
    const result = await client.query('SELECT version()');
    console.log('📊 Version PostgreSQL:', result.rows[0].version.split(' ')[1]);
    
    client.release();
    await pool.end();
    
    console.log('🎉 Tout fonctionne parfaitement !');
    
  } catch (error) {
    console.error('❌ Erreur de connexion:', error.message);
    console.error('Code d\'erreur:', error.code);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('💡 PostgreSQL n\'est pas en cours d\'exécution ou mauvaise adresse');
    } else if (error.code === '28P01') {
      console.log('💡 Erreur d\'authentification - vérifiez le nom d\'utilisateur/mot de passe');
    } else if (error.code === '3D000') {
      console.log('💡 Base de données "gefschool" introuvable - créez-la avec: createdb -U postgres gefschool');
    }
    
    process.exit(1);
  }
}

testConnection();