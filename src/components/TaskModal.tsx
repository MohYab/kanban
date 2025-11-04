import React, { useState } from "react";
import type { Board } from "../types";
import { useBoard } from "../context/BoardContext";

type Props = { board: Board; taskId: string; onClose: () => void };

const TaskModal: React.FC<Props> = ({ board, taskId, onClose }) => {
  const { updateTask, deleteTask, toggleHideTask } = useBoard();
  const task = board.tasks[taskId];
  const [title, setTitle] = useState(task.title);
  const [desc, setDesc] = useState(task.description || "");

  const save = () => {
    updateTask(board.id, task.id, { title, description: desc });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>Edit task</h3>
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
        <textarea value={desc} onChange={(e) => setDesc(e.target.value)} />
        <div className="modal-actions">
          <button onClick={save}>Save</button>
          <button
            onClick={() => {
              toggleHideTask(board.id, task.id);
              onClose();
            }}
          >
            {task.hidden ? "Unarchive" : "Archive"}
          </button>
          <button
            onClick={() => {
              deleteTask(board.id, task.id);
              onClose();
            }}
          >
            Delete
          </button>
          <button onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

export default TaskModal;
