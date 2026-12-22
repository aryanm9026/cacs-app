import { QueryClient, useQuery } from "@tanstack/react-query";
import { getChampionship } from "./championship.js";
import { readFestival, refreshFestival } from "./festival.js";

export const queryClient = new QueryClient();

export function useFestival() {
  return useQuery({
    queryKey: ["festival", 2027],
    queryFn: refreshFestival,
    initialData: readFestival,
    staleTime: Infinity,
    networkMode: "offlineFirst",
  });
}

export function useChampionship() {
  return useQuery({
    queryKey: ["championship", 2027],
    queryFn: getChampionship,
    staleTime: 60_000,
    networkMode: "offlineFirst",
  });
}
