# Consuelo · carte

Sito per creare mazzi di carte (una frase per carta) ed estrarle a caso. Non usa database.

- I mazzi si salvano nel browser del dispositivo su cui li crei (localStorage).
- Per estrarre da un altro dispositivo o condividere un mazzo, usa **Copia link**: il contenuto del mazzo è compresso
  nel link stesso, dopo il `#`, quindi non passa mai dal server. Chi apre il link può estrarre e salvarsi una copia,
  ma non può modificare il tuo mazzo.
- Se modifichi le carte, il link cambia: copialo di nuovo.

File:
- `index.html` – tutto il sito
- `api/deck.js` – solo per recuperare i mazzi creati con il vecchio sistema a codice finché il database Upstash
  è ancora collegato. Si può eliminare insieme al database quando non serve più.

## Deploy

Vercel pubblica automaticamente ogni modifica al branch `main`. Nessuna variabile d'ambiente necessaria.
