export type WorkspaceTask = {
  id: string;
  text: string;
  done: boolean;
};

export type WorkspaceList = {
  id: string;
  name: string;
  tone: "indigo" | "teal" | "amber";
  items: WorkspaceTask[];
};

// Illustrative data for the dashboard preview. Live lists will come from the API.
export const previewLists: WorkspaceList[] = [
  {
    id: "launch",
    name: "Launch planning",
    tone: "indigo",
    items: [
      { id: "l1", text: "Finalize the launch brief", done: true },
      { id: "l2", text: "Confirm the release timeline", done: false },
      { id: "l3", text: "Prepare launch assets", done: false },
      { id: "l4", text: "Review rollout checklist", done: true },
    ],
  },
  {
    id: "design",
    name: "Product design",
    tone: "teal",
    items: [
      { id: "d1", text: "Review onboarding screens", done: false },
      { id: "d2", text: "Update component library", done: true },
      { id: "d3", text: "Share prototype feedback", done: false },
    ],
  },
  {
    id: "ops",
    name: "Operations",
    tone: "amber",
    items: [
      { id: "o1", text: "Schedule the team check-in", done: false },
      { id: "o2", text: "Organize project notes", done: true },
      { id: "o3", text: "Review weekly priorities", done: false },
    ],
  },
];

export function getListProgress(list: WorkspaceList) {
  const completed = list.items.filter((item) => item.done).length;
  const total = list.items.length;
  return {
    completed,
    total,
    outstanding: total - completed,
    percent: total ? Math.round((completed / total) * 100) : 0,
  };
}
