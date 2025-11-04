import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useBoard } from "../context/BoardContext";

const BoardList: React.FC = () => {
  const { boards, createBoard, deleteBoard } = useBoard();
  const [title, setTitle] = useState("");
  const navigate = useNavigate();

  return (
    <div className="board-list">
      <h2>Boards</h2>
      <ul>
        {Object.values(boards).map((b) => (
          <li key={b.id}>
            <Link to={`/board/${b.id}`}>{b.title}</Link>
            <button onClick={() => navigate(`/board/${b.id}`)}>Open</button>
            <button onClick={() => deleteBoard(b.id)}>Delete</button>
          </li>
        ))}
      </ul>
      <div className="new-board">
        <input
          placeholder="Nytt board namn"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button
          onClick={() => {
            if (!title) return;
            const id = createBoard(title);
            setTitle("");
            navigate(`/board/${id}`);
          }}
        >
          Create Board
        </button>
      </div>
    </div>
  );
};

export default BoardList;
