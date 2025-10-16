
import { database } from './firebaseConfig';
import { ref, set } from "firebase/database";

/**
 * Writes user data to the Realtime Database.
 * @param userId The user's unique ID.
 * @param name The user's name.
 * @param email The user's email.
 */
export function writeUserData(userId: string, name: string, email: string) {
  // This will create a `users` node in your database, and under it, a node for the specific userId.
  set(ref(database, 'users/' + userId), {
    username: name,
    email: email
  });
  console.log(`User data for ${name} written to Realtime Database.`);
}
