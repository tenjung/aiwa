import { create } from "zustand";

type AppState = {
  appName: string;
  selectedNeighborhoodId: string;
  verifiedNeighborhoodId: string | null;
  housingType: "all" | "owner" | "non_owner";
  savedNeighborhoodIds: string[];
  setSelectedNeighborhoodId: (id: string) => void;
  verifyNeighborhood: (id: string) => void;
  clearNeighborhoodVerification: () => void;
  setHousingType: (type: "all" | "owner" | "non_owner") => void;
  toggleSavedNeighborhood: (id: string) => void;
};

export const useAppStore = create<AppState>((set) => ({
  appName: "아이와 (Aiwa)",
  selectedNeighborhoodId: "songdo-gonggu",
  verifiedNeighborhoodId: null,
  housingType: "all",
  savedNeighborhoodIds: ["songdo-gonggu"],
  setSelectedNeighborhoodId: (id) => set({ selectedNeighborhoodId: id }),
  verifyNeighborhood: (id) => set({ verifiedNeighborhoodId: id }),
  clearNeighborhoodVerification: () => set({ verifiedNeighborhoodId: null }),
  setHousingType: (type) => set({ housingType: type }),
  toggleSavedNeighborhood: (id) =>
    set((state) => ({
      savedNeighborhoodIds: state.savedNeighborhoodIds.includes(id)
        ? state.savedNeighborhoodIds.filter((savedId) => savedId !== id)
        : [...state.savedNeighborhoodIds, id],
    })),
}));
