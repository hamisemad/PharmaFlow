import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type NotificationsState = {
  viewedAlertIds: string[];
};

const STORAGE_KEY = "pharmaflow-viewed-alerts";

const loadViewedAlertIds = (): string[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);

    return Array.isArray(parsed) &&
      parsed.every((id) => typeof id === "string")
      ? parsed
      : [];
  } catch {
    return [];
  }
};

const initialState: NotificationsState = {
  viewedAlertIds: loadViewedAlertIds(),
};

const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    markAlertsAsViewed: (
      state,
      action: PayloadAction<string[]>
    ) => {
      const viewedIds = new Set(state.viewedAlertIds);

      action.payload.forEach((id) => viewedIds.add(id));

      state.viewedAlertIds = Array.from(viewedIds);

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(state.viewedAlertIds)
      );
    },
  },
});

export const { markAlertsAsViewed } = notificationsSlice.actions;

export default notificationsSlice.reducer;