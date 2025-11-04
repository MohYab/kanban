import React, { createContext, useContext, useEffect, useState } from "react";
import { type Board, type Column, type Task } from "../types";
import { v4 as uuid } from "uuid";

type BoardState = {
  boards: Record<string, Board>;
  currentBoardId?: string;
  createBoard: (title: string) => string;
  deleteBoard: (boardId: string) => void;
  createColumn: (boardId: string, title: string) => string;
  renameColumn: (boardId: string, columnId: string, title: string) => void;
  createTask: (
    boardId: string,
    columnId: string,
    title: string,
    description?: string
  ) => string;
  updateTask: (boardId: string, taskId: string, data: Partial<Task>) => void;
  moveTask: (
    boardId: string,
    fromCol: string,
    toCol: string,
    taskId: string,
    index?: number
  ) => void;
  deleteTask: (boardId: string, taskId: string) => void;
  toggleHideTask: (boardId: string, taskId: string) => void;
  setCurrentBoard: (boardId?: string) => void;
  setBoardTheme: (boardId: string, theme: Board["theme"]) => void;
  setBoardBackground: (boardId: string, url?: string) => void;
};

const STORAGE_KEY = "kanban_boards_v1";

const BoardContext = createContext<BoardState | undefined>(undefined);

const defaultBoard = (): Board => {
  const id = uuid();
  const todoId = uuid();
  const board: Board = {
    id,
    title: "My Board",
    columns: {
      [todoId]: { id: todoId, title: "Todo", taskIds: [] },
    },
    columnOrder: [todoId],
    tasks: {},
    theme: "light",
    background: "",
  };
  return board;
};

export const BoardProvider: React.FC<React.PropsWithChildren> = ({
  children,
}) => {
  const [boards, setBoards] = useState<Record<string, Board>>(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        return JSON.parse(raw) as Record<string, Board>;
      } catch {
        return { [defaultBoard().id]: defaultBoard() };
      }
    }
    const b = defaultBoard();
    return { [b.id]: b };
  });
  const [currentBoardId, setCurrentBoardId] = useState<string | undefined>(
    undefined
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(boards));
  }, [boards]);

  const createBoard = (title: string) => {
    const id = uuid();
    const colId = uuid();
    const newBoard: Board = {
      id,
      title,
      columns: {
        [colId]: { id: colId, title: "Todo", taskIds: [] },
      },
      columnOrder: [colId],
      tasks: {},
      theme: "light",
      background: "",
    };
    setBoards((s) => ({ ...s, [id]: newBoard }));
    return id;
  };

  const deleteBoard = (boardId: string) => {
    setBoards((s) => {
      const copy = { ...s };
      delete copy[boardId];
      return copy;
    });
    if (currentBoardId === boardId) setCurrentBoardId(undefined);
  };

  const createColumn = (boardId: string, title: string) => {
    setBoards((s) => {
      const b = { ...s[boardId] } as Board;
      const id = uuid();
      b.columns = { ...b.columns, [id]: { id, title, taskIds: [] } };
      b.columnOrder = [...b.columnOrder, id];
      return { ...s, [boardId]: b };
    });
    const ids = Object.keys(boards);
    return ids[ids.length - 1];
  };

  const renameColumn = (boardId: string, columnId: string, title: string) => {
    setBoards((s) => {
      const b = { ...s[boardId] } as Board;
      b.columns = {
        ...b.columns,
        [columnId]: { ...b.columns[columnId], title },
      };
      return { ...s, [boardId]: b };
    });
  };

  const createTask = (
    boardId: string,
    columnId: string,
    title: string,
    description?: string
  ) => {
    const id = uuid();
    const task: Task = {
      id,
      title,
      description,
      createdAt: new Date().toISOString(),
      hidden: false,
    };
    setBoards((s) => {
      const b = { ...s[boardId] } as Board;
      b.tasks = { ...b.tasks, [id]: task };
      b.columns = {
        ...b.columns,
        [columnId]: {
          ...b.columns[columnId],
          taskIds: [...b.columns[columnId].taskIds, id],
        },
      };
      return { ...s, [boardId]: b };
    });
    return id;
  };

  const updateTask = (boardId: string, taskId: string, data: Partial<Task>) => {
    setBoards((s) => {
      const b = { ...s[boardId] } as Board;
      b.tasks = { ...b.tasks, [taskId]: { ...b.tasks[taskId], ...data } };
      return { ...s, [boardId]: b };
    });
  };

  const moveTask = (
    boardId: string,
    fromCol: string,
    toCol: string,
    taskId: string,
    index?: number
  ) => {
    setBoards((s) => {
      const b = { ...s[boardId] } as Board;
      const from = {
        ...b.columns[fromCol],
        taskIds: [...b.columns[fromCol].taskIds],
      };
      from.taskIds = from.taskIds.filter((id) => id !== taskId);
      const to = {
        ...b.columns[toCol],
        taskIds: [...b.columns[toCol].taskIds],
      };
      if (index === undefined) to.taskIds.push(taskId);
      else to.taskIds.splice(index, 0, taskId);
      b.columns = { ...b.columns, [fromCol]: from, [toCol]: to };
      return { ...s, [boardId]: b };
    });
  };

  const deleteTask = (boardId: string, taskId: string) => {
    setBoards((s) => {
      const b = { ...s[boardId] } as Board;
      // remove from tasks and from any column
      const tasks = { ...b.tasks };
      delete tasks[taskId];
      const columns: Record<string, Column> = {};
      for (const cid of Object.keys(b.columns)) {
        columns[cid] = {
          ...b.columns[cid],
          taskIds: b.columns[cid].taskIds.filter((id) => id !== taskId),
        };
      }
      b.tasks = tasks;
      b.columns = columns;
      return { ...s, [boardId]: b };
    });
  };

  const toggleHideTask = (boardId: string, taskId: string) => {
    setBoards((s) => {
      const b = { ...s[boardId] } as Board;
      const t = { ...b.tasks[taskId] };
      t.hidden = !t.hidden;
      b.tasks = { ...b.tasks, [taskId]: t };
      return { ...s, [boardId]: b };
    });
  };

  const setBoardTheme = (boardId: string, theme: Board["theme"]) => {
    setBoards((s) => {
      const b = { ...s[boardId] } as Board;
      b.theme = theme;
      return { ...s, [boardId]: b };
    });
  };

  const setBoardBackground = (boardId: string, url?: string) => {
    setBoards((s) => {
      const b = { ...s[boardId] } as Board;
      b.background = url || "";
      return { ...s, [boardId]: b };
    });
  };

  const setCurrentBoard = (id?: string) => {
    setCurrentBoardId(id);
  };

  return (
    <BoardContext.Provider
      value={{
        boards,
        currentBoardId,
        createBoard,
        deleteBoard,
        createColumn,
        renameColumn,
        createTask,
        updateTask,
        moveTask,
        deleteTask,
        toggleHideTask,
        setCurrentBoard,
        setBoardTheme,
        setBoardBackground,
      }}
    >
      {children}
    </BoardContext.Provider>
  );
};

export const useBoard = () => {
  const ctx = useContext(BoardContext);
  if (!ctx) throw new Error("useBoard must be used within BoardProvider");
  return ctx;
};
