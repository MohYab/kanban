import React from "react";
import { Routes, Route, Link, useNavigate } from "react-router-dom";
import BoardList from "./components/BoardList";
import BoardView from "./components/BoardView";
import { useBoard } from "./context/BoardContext";

const App: React.FC = () => {
  const { boards } = useBoard();
  const navigate = useNavigate();

  return (
    <div className="app">
      <header>
        <h1>
          <Link to="/">Kanban</Link>
        </h1>
        <nav>
          {Object.values(boards)
            .slice(0, 3)
            .map((b) => (
              <button key={b.id} onClick={() => navigate(`/board/${b.id}`)}>
                {b.title}
              </button>
            ))}
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<BoardList />} />
          <Route path="/board/:boardId" element={<BoardView />} />
          <Route
            path="/board/:boardId/column/:columnId"
            element={<BoardView singleColumn />}
          />
        </Routes>
      </main>
    </div>
  );
};

export default App;
