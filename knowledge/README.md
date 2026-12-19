# Your documents for the Ask Spotter chatbot

Put your documents in this folder, then run:

    npm run kb:ingest

- Use **.md** or **.txt** files (plain text works best). This README is ignored.
- Use headings (`# Title`, `## Section`) so the chatbot can find the right part.
- One topic per file works well, for example `leg-press.md`, `gym-etiquette.md`, `faq.md`.
- Only add text you're happy to send to Pinecone (storage) and, when someone asks a related question, to the AI model. No passwords, personal data or private documents.
- Re-run the command after you edit or add files. If you delete a file, its old passages stay in Pinecone until you remove them there.
- This folder is kept out of git (your GitHub repo is public), so your documents stay on your computer and in Pinecone.
