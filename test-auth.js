import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import config from './firebase-applet-config.json' with { type: 'json' };

const app = initializeApp(config);
const auth = getAuth(app);

signInWithEmailAndPassword(auth, "gspoocky@gmail.com", "password123")
  .then(async (userCredential) => {
    const token = await userCredential.user.getIdToken();
    console.log("TOKEN:", token);
    const res = await fetch("http://localhost:3000/api/user/profile", {
      headers: { "Authorization": `Bearer ${token}` }
    });
    console.log("STATUS:", res.status);
    console.log("BODY:", await res.text());
    process.exit(0);
  })
  .catch(err => {
    console.error("FIREBASE ERROR:", err.message);
    process.exit(1);
  });
