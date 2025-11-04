# Kanbanboard - startmall

Startprojekt (Vite + React + TypeScript) för en Kanbanboard-app.

Snabbstart:

1. Skapa ett Vite-projekt (om du vill): `npm init vite@latest kanban -- --template react-ts`
2. Kopiera in filerna från denna mall.
3. Installera beroenden:
   npm install
4. Starta dev-server:
   npm run dev

Funktioner i mallen:

- Skapa flera boards, varje board har egen URL: `/board/:boardId`
- Kolumnvy för en enskild kolumn: `/board/:boardId/column/:columnId`
- Drag & drop mellan kolumner
- Klicka kort för att öppna modal för visning/ändring/radering/arkivering
- Byt färgtema och bakgrundsbild
- Persistens via localStorage

Bibliotek:

- react-router-dom
- @hello-pangea/dnd
- uuid
