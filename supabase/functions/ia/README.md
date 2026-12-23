# Fonction « ia » (OSS v205)

Les clés Groq / Gemini sont gardées dans Supabase (secrets). Le téléphone n'a plus de clé :
il envoie sa session cloud à cette fonction, qui vérifie le compte puis appelle Groq ou Gemini.

Installation (une seule fois, depuis le tableau de bord Supabase) :
1. Edge Functions → Deploy a new function → Via Editor. Nom : `ia`. Coller `index.ts`. Deploy.
2. Dans la fonction → Details : désactiver « Verify JWT » (la fonction vérifie elle-même la session).
3. Edge Functions → Secrets : `GROQ_API_KEY`, `GEMINI_API_KEY`, `ALLOWED_EMAILS` (votre e-mail de connexion).
4. Dans l'app : Assistant IA → ⚙️ → « Activer et tester ».
