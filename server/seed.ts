// server/seed.ts
import bcrypt from 'bcryptjs'; // Changed from 'bcrypt' to 'bcryptjs'
import { db } from './db.js'; 
import { users as usersTable } from '../shared/schema.ts';

async function main() {
  try {
    console.log('Création des comptes de test...');
    
    const password = 'password123';
    const hashed = await bcrypt.hash(password, 10);

    const usersData = [
      { username: 'admin', email: 'admin@universite.ma', password: hashed, firstName: 'Admin', lastName: 'User', role: 'admin' as const, isActive: true },
      { username: 'doyen', email: 'doyen@universite.ma', password: hashed, firstName: 'Doyen', lastName: 'User', role: 'dean' as const, isActive: true },
      { username: 'chef', email: 'chef.info@universite.ma', password: hashed, firstName: 'Chef', lastName: 'Info', role: 'department_head' as const, isActive: true },
      { username: 'prof1', email: 'prof1@universite.ma', password: hashed, firstName: 'Prof', lastName: 'One', role: 'teacher' as const, isActive: true },
      { username: 'prof2', email: 'prof2@universite.ma', password: hashed, firstName: 'Prof', lastName: 'Two', role: 'teacher' as const, isActive: true },
      { username: 'etudiant1', email: 'etudiant1@universite.ma', password: hashed, firstName: 'Etudiant', lastName: 'One', role: 'student' as const, isActive: true },
    ];

    for (const user of usersData) {
      try {
        const existingUser = await db.query.users.findFirst({
          where: (users, { eq }) => eq(users.email, user.email)
        });
        
        if (!existingUser) {
          await db.insert(usersTable).values(user);
          console.log(`✓ Utilisateur créé: ${user.email}`);
        } else {
          console.log(`- Utilisateur existe déjà: ${user.email}`);
        }
      } catch (error) {
        console.error(`Erreur pour ${user.email}:`, error);
      }
    }

    console.log('\n🎉 Comptes de test créés avec succès !');
    console.log('\nIdentifiants de connexion :');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Admin: admin@universite.ma / password123');
    console.log('Doyen: doyen@universite.ma / password123');
    console.log('Chef: chef.info@universite.ma / password123');
    console.log('Prof1: prof1@universite.ma / password123');
    console.log('Prof2: prof2@universite.ma / password123');
    console.log('Étudiant: etudiant1@universite.ma / password123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
  } catch (error) {
    console.error('Erreur lors de la création des comptes:', error);
    throw error;
  }
}

main()
  .catch((error) => {
    console.error('Erreur fatale:', error);
    process.exit(1);
  })
  .finally(() => {
    console.log('Script terminé.');
    process.exit(0);
  });