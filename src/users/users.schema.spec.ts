import { createConnection } from 'mongoose'; // Types et outils de Mongoose.
import { UserSchema } from './schemas/user.schema'; // Réutilise le composant ou type défini dans cet autre fichier.
import { ApprenantSchema } from './schemas/apprenant.schema'; // Réutilise le composant ou type défini dans cet autre fichier.
import { FormateurSchema } from './schemas/formateur.schema'; // Réutilise le composant ou type défini dans cet autre fichier.
import { Role } from './enums/role.enum'; // Réutilise le composant ou type défini dans cet autre fichier.

// Teste l'héritage du modèle sans se connecter à un serveur MongoDB.
describe('User discriminators', () => {
  const connection = createConnection(); // Connexion non ouverte.
  const User = connection.model('User', UserSchema.clone());
  const Apprenant = User.discriminator(Role.APPRENANT, ApprenantSchema.clone());
  const Formateur = User.discriminator(Role.FORMATEUR, FormateurSchema.clone());
  it('hérite des champs et partage la collection users', () => {
    const learner = new Apprenant({ name: 'Ali', email: ' ALI@EXAMPLE.COM ', password: 'hash-test' });
    const teacher = new Formateur({ name: 'Sara', email: 'sara@example.com', password: 'hash-test' });
    expect(learner.role).toBe(Role.APPRENANT);
    expect(teacher.role).toBe(Role.FORMATEUR);
    expect(learner.email).toBe('ali@example.com');
    expect(learner.validateSync()).toBeUndefined();
    expect(teacher.validateSync()).toBeUndefined();
    expect(Apprenant.collection.name).toBe(User.collection.name);
    expect(Formateur.collection.name).toBe(User.collection.name);
  });
  it('exige les champs communs', () => {
    expect(new Apprenant().validateSync()).toBeDefined();
  });
  afterAll(async () => { await connection.close(); });
});
