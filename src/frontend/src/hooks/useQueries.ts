import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  DailyUsage,
  DashboardData,
  RechargePlan,
  SavedData,
} from "../backend.d";
import { useActor } from "./useActor";

// ---- Query Hooks ----

export function useDashboard() {
  const { actor, isFetching } = useActor();
  return useQuery<DashboardData>({
    queryKey: ["dashboard"],
    queryFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.getDashboardData();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCurrentPlan() {
  const { actor, isFetching } = useActor();
  return useQuery<RechargePlan | null>({
    queryKey: ["currentPlan"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCurrentRechargePlan();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllDailyUsage() {
  const { actor, isFetching } = useActor();
  return useQuery<DailyUsage[]>({
    queryKey: ["dailyUsage"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllDailyUsageLogs();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllRechargePlans() {
  const { actor, isFetching } = useActor();
  return useQuery<RechargePlan[]>({
    queryKey: ["rechargePlans"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllRechargePlans();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllSavedData() {
  const { actor, isFetching } = useActor();
  return useQuery<SavedData[]>({
    queryKey: ["savedData"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllSavedDataRecords();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useTotalSaved() {
  const { actor, isFetching } = useActor();
  return useQuery<bigint>({
    queryKey: ["totalSaved"],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getTotalSavedData();
    },
    enabled: !!actor && !isFetching,
  });
}

// ---- Mutation Hooks ----

export function useLogUsage() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      dataUsedMb,
      date,
    }: { dataUsedMb: bigint; date: bigint }) => {
      if (!actor) throw new Error("No actor");
      return actor.logDailyUsage(dataUsedMb, date);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["dailyUsage"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useAddRechargePlan() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      totalDataMb,
      startDate,
      endDate,
    }: {
      totalDataMb: bigint;
      startDate: bigint;
      endDate: bigint;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.addRechargePlan(totalDataMb, startDate, endDate);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["rechargePlans"] });
      void qc.invalidateQueries({ queryKey: ["currentPlan"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useRecordSavings() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.recordSavings();
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["savedData"] });
      void qc.invalidateQueries({ queryKey: ["totalSaved"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
