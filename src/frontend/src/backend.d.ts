import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface DailyUsage {
    dataUsedMb: bigint;
    date: Time;
    usageLogId: UsageLogId;
}
export interface RechargePlan {
    endDate: Time;
    planId: PlanId;
    totalDataMb: bigint;
    startDate: Time;
}
export type Time = bigint;
export type UsageLogId = bigint;
export interface DashboardData {
    dailyTarget: bigint;
    currentPlan?: RechargePlan;
    todaysUsage: bigint;
    savingsSoFar: bigint;
}
export type PlanId = bigint;
export interface UserProfile {
    name: string;
}
export interface SavedData {
    savingsId: bigint;
    planId: PlanId;
    savingsDate: Time;
    dataSavedMb: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addRechargePlan(totalDataMb: bigint, startDate: Time, endDate: Time): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAllDailyUsageLogs(): Promise<Array<DailyUsage>>;
    getAllRechargePlans(): Promise<Array<RechargePlan>>;
    getAllSavedDataRecords(): Promise<Array<SavedData>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCurrentRechargePlan(): Promise<RechargePlan | null>;
    getDashboardData(): Promise<DashboardData>;
    getTotalSavedData(): Promise<bigint>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    logDailyUsage(dataUsedMb: bigint, date: Time): Promise<void>;
    recordSavings(): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
