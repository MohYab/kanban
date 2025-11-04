import React, { useMemo, useState } from "react";
import { useParams, useNavigate, useMatch } from "react-router-dom";
import {
  DndContext,
  type DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { SortableContext, rectSortingStrategy } from "@dnd-kit/sortable";
import { useBoard } from "../context/BoardContext";
import TaskModal from "./TaskModal";
import SortableTask from "./SortableTask";
import { useDroppable } from "@dnd-kit/core";

type Props = { singleColumn?: boolean };

const BoardView: React.FC<Props> = () => {
  const { boardId, columnId } = useParams();
  const matchColumn = useMatch("/board/:boardId/column/:columnId");
  const {
    boards,
    createColumn,
    createTask,
    moveTask,
    setBoardTheme,
    setBoardBackground,
  } = useBoard();
  const board = boardId ? boards[boardId] : undefined;
  const navigate = useNavigate();
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [newColTitle, setNewColTitle] = useState("");
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [bgUrl, setBgUrl] = useState("");

  const sensors = useSensors(useSensor(PointerSensor));

  const visibleColumns = useMemo(() => {
    if (!board) return [];
    if (matchColumn && columnId) {
      return [board.columns[columnId]].filter(Boolean);
    }
    return board.columnOrder.map((id) => board.columns[id]);
  }, [board, matchColumn, columnId]);

  if (!board) return <div>Board not found</div>;

  // helper - find the column id that contains a given taskId
  const findColumnByTask = (taskId: string | undefined): string | undefined => {
    if (!taskId) return undefined;
    for (const cid of Object.keys(board.columns)) {
      if (board.columns[cid].taskIds.includes(taskId)) return cid;
    }
    return undefined;
  };

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!active) return;
    const activeId = active.id as string;
    const overId = over?.id as string | undefined;
    if (!overId) return;

    // if over a column droppable (empty column drop), overId starts with 'column-'
    const destColumnId = overId.startsWith("column-")
      ? overId.replace("column-", "")
      : findColumnByTask(overId);
    const sourceColumnId = findColumnByTask(activeId);

    if (!sourceColumnId || !destColumnId) return;

    // same column => reorder
    if (sourceColumnId === destColumnId) {
      const col = board.columns[sourceColumnId];
      const oldIndex = col.taskIds.indexOf(activeId);
      let newIndex = overId.startsWith("column-")
        ? col.taskIds.length - 1
        : col.taskIds.indexOf(overId);
      if (newIndex === -1) newIndex = col.taskIds.length - 1;
      if (oldIndex === -1) return;
      if (oldIndex === newIndex) return;
      // use moveTask to perform the change by moving within same column (fromCol === toCol)
      moveTask(board.id, sourceColumnId, destColumnId, activeId, newIndex);
    } else {
      // moving between columns: determine index in destination
      const destCol = board.columns[destColumnId];
      let destIndex = overId.startsWith("column-")
        ? destCol.taskIds.length
        : destCol.taskIds.indexOf(overId);
      if (destIndex === -1) destIndex = destCol.taskIds.length;
      moveTask(board.id, sourceColumnId, destColumnId, activeId, destIndex);
    }
  };

  return (
    <div
      className="board-view"
      style={{
        backgroundImage: board.background
          ? `url(${board.background})`
          : undefined,
      }}
    >
      <div className="board-header">
        <h2>{board.title}</h2>
        <div>
          <button onClick={() => navigate("/")}>Back</button>
          <select
            onChange={(e) => setBoardTheme(board.id, e.target.value as any)}
            value={board.theme}
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="blue">Blue</option>
          </select>
          <input
            placeholder="Bakgrundsbild URL"
            value={bgUrl}
            onChange={(e) => setBgUrl(e.target.value)}
          />
          <button
            onClick={() => {
              setBoardBackground(board.id, bgUrl);
              setBgUrl("");
            }}
          >
            Set bg
          </button>
        </div>
      </div>

      <div className="columns-container">
        <DndContext sensors={sensors} onDragEnd={onDragEnd}>
          {visibleColumns.map((col) => (
            // Each column gets its own SortableContext (with task ids)
            <div className="column-wrapper" key={col.id}>
              <SortableContext
                items={col.taskIds}
                strategy={rectSortingStrategy}
              >
                <ColumnDroppable column={col}>
                  <div className="column">
                    <h3>
                      {col.title} <small>({col.taskIds.length})</small>
                    </h3>
                    <div className="task-list">
                      {col.taskIds.map((taskId) => {
                        const task = board.tasks[taskId];
                        if (!task || task.hidden) return null;
                        return (
                          <SortableTask
                            key={task.id}
                            task={task}
                            onClick={() => setSelectedTaskId(task.id)}
                          />
                        );
                      })}
                    </div>
                    <div className="column-actions">
                      <input
                        placeholder="Ny task"
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                      />
                      <button
                        onClick={() => {
                          if (!newTaskTitle) return;
                          createTask(board.id, col.id, newTaskTitle);
                          setNewTaskTitle("");
                        }}
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </ColumnDroppable>
              </SortableContext>
            </div>
          ))}

          <div className="add-column">
            <input
              placeholder="Ny kolumn"
              value={newColTitle}
              onChange={(e) => setNewColTitle(e.target.value)}
            />
            <button
              onClick={() => {
                if (!newColTitle) return;
                createColumn(board.id, newColTitle);
                setNewColTitle("");
              }}
            >
              Add Column
            </button>
          </div>
        </DndContext>
      </div>

      {selectedTaskId && (
        <TaskModal
          board={board}
          taskId={selectedTaskId}
          onClose={() => setSelectedTaskId(null)}
        />
      )}
    </div>
  );
};

export default BoardView;

/**
 * ColumnDroppable - wraps column content and exposes a droppable area
 * so we can catch drops into empty columns. It registers a droppable
 * with id `column-<columnId>`.
 */
const ColumnDroppable: React.FC<{
  column: { id: string; title: string; taskIds: string[] };
  children?: React.ReactNode;
}> = ({ column, children }) => {
  const { setNodeRef } = useDroppable({
    id: `column-${column.id}`,
  });

  // Wrap the column with a nodeRef used by the droppable.
  return (
    <div ref={setNodeRef} style={{ minWidth: 260 }}>
      {children}
    </div>
  );
};
