import Time "mo:core/Time";
import Map "mo:core/Map";
import List "mo:core/List";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Types
  type PlanId = Nat;
  type UsageLogId = Nat;

  type RechargePlan = {
    planId : PlanId;
    totalDataMb : Nat;
    startDate : Time.Time;
    endDate : Time.Time;
  };

  module RechargePlan {
    public func compareByStartDate(p1 : RechargePlan, p2 : RechargePlan) : Order.Order {
      Int.compare(p1.startDate, p2.startDate);
    };

    public func compareByEndDate(p1 : RechargePlan, p2 : RechargePlan) : Order.Order {
      Int.compare(p1.endDate, p2.endDate);
    };

    public func compareByTotalData(p1 : RechargePlan, p2 : RechargePlan) : Order.Order {
      Nat.compare(p1.totalDataMb, p2.totalDataMb);
    };
  };

  type DailyUsage = {
    usageLogId : UsageLogId;
    date : Time.Time;
    dataUsedMb : Nat;
  };

  module DailyUsage {
    public func compareByDataUsed(usage1 : DailyUsage, usage2 : DailyUsage) : Order.Order {
      Nat.compare(usage1.dataUsedMb, usage2.dataUsedMb);
    };

    public func compareByDate(usage1 : DailyUsage, usage2 : DailyUsage) : Order.Order {
      if (usage1.date < usage2.date) { #less } else if (usage1.date > usage2.date) {
        #greater;
      } else { #equal };
    };
  };

  type SavedData = {
    savingsId : Nat;
    planId : PlanId;
    dataSavedMb : Nat;
    savingsDate : Time.Time;
  };

  module SavedData {
    public func compareBySavingsDate(savings1 : SavedData, savings2 : SavedData) : Order.Order {
      if (savings1.savingsDate < savings2.savingsDate) { #less } else if (savings1.savingsDate > savings2.savingsDate) {
        #greater;
      } else { #equal };
    };
  };

  type DashboardData = {
    currentPlan : ?RechargePlan;
    todaysUsage : Nat;
    savingsSoFar : Nat;
    dailyTarget : Nat;
  };

  public type UserProfile = {
    name : Text;
  };

  // Persistent storage
  let rechargePlans = Map.empty<Principal, List.List<RechargePlan>>();
  let dailyUsageLogs = Map.empty<Principal, List.List<DailyUsage>>();
  let savedDataRecords = Map.empty<Principal, List.List<SavedData>>();
  let dailyTargets = Map.empty<Principal, Nat>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Plan ID and Usage Log ID counters
  var nextPlanId = 1;
  var nextUsageLogId = 1;
  var nextSavingsId = 1;

  // Authorization system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Dashboard data
  public query ({ caller }) func getDashboardData() : async DashboardData {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access dashboard data");
    };

    // Get current plan
    let currentPlans = switch (rechargePlans.get(caller)) {
      case (null) { List.empty<RechargePlan>() };
      case (?list) { list };
    };

    let currentPlanList = currentPlans
      .toArray()
      .filter(
        func(plan) {
          plan.startDate <= Time.now() and plan.endDate > Time.now()
        }
      );

    let currentPlan = switch (currentPlanList.size()) {
      case (0) { null };
      case (_) { ?currentPlanList[0] };
    };

    // Get today's usage & daily target
    let todaysUsage = switch (dailyUsageLogs.get(caller)) {
      case (null) { 0 };
      case (?logs) {
        let today =
          switch (currentPlan) {
            case (?plan) { plan.startDate + (plan.endDate - plan.startDate) / 2 };
            case (null) { Time.now() };
          };
        logs.toArray().filter(func(log) { log.date <= today and log.date > today - 24 * 3600 * 1000000000 }).foldLeft(0, func(acc, log) { acc + log.dataUsedMb });
      };
    };

    let dailyTarget = switch (dailyTargets.get(caller)) {
      case (null) { 0 };
      case (?target) { target };
    };

    // Calculate savings so far
    let savingsSoFar = switch (savedDataRecords.get(caller)) {
      case (null) { 0 };
      case (?savings) {
        savings.toArray().foldLeft(0, func(acc, record) { acc + record.dataSavedMb });
      };
    };

    {
      currentPlan;
      todaysUsage;
      dailyTarget;
      savingsSoFar;
    };
  };

  // Recharge plans
  public query ({ caller }) func getAllRechargePlans() : async [RechargePlan] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access recharge plans");
    };
    switch (rechargePlans.get(caller)) {
      case (null) { [] };
      case (?plans) { plans.toArray() };
    };
  };

  public shared ({ caller }) func addRechargePlan(totalDataMb : Nat, startDate : Time.Time, endDate : Time.Time) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add recharge plans");
    };

    // Validate no active plan exists
    let currentPlans = switch (rechargePlans.get(caller)) {
      case (null) { List.empty<RechargePlan>() };
      case (?list) { list };
    };

    let hasActivePlan = currentPlans.toArray().any(func(plan) { plan.endDate > Time.now() });
    if (hasActivePlan) { Runtime.trap("Cannot have more than one active plan at the same time") };

    // Calculate daily target (saving 25%)
    let duration : Int = (endDate - startDate) / 1000000000;
    if (duration <= 0) { Runtime.trap("Invalid duration") };

    let numDays = duration / (3600 * 24);
    if (numDays <= 0) { Runtime.trap("Invalid duration") };

    let dailyTarget : Nat = Int.abs(totalDataMb.toInt() / numDays * 75 / 100);

    // Add the new plan
    let newPlan : RechargePlan = {
      planId = nextPlanId;
      totalDataMb;
      startDate;
      endDate;
    };

    currentPlans.add(newPlan);
    rechargePlans.add(caller, currentPlans);

    // Update targets and advance ID counters
    dailyTargets.add(caller, dailyTarget);
    nextPlanId += 1;
  };

  public query ({ caller }) func getCurrentRechargePlan() : async ?RechargePlan {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get recharge plans");
    };
    switch (rechargePlans.get(caller)) {
      case (null) { null };
      case (?plans) {
        let currentPlan = plans
          .toArray()
          .filter(
            func(plan) {
              plan.startDate <= Time.now() and plan.endDate > Time.now()
            }
          );

        switch (currentPlan.size()) {
          case (0) { null };
          case (_) { ?currentPlan[0] };
        };
      };
    };
  };

  // Daily usage logging
  public query ({ caller }) func getAllDailyUsageLogs() : async [DailyUsage] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access daily usage logs");
    };
    switch (dailyUsageLogs.get(caller)) {
      case (null) { [] };
      case (?logs) { logs.toArray() };
    };
  };

  public shared ({ caller }) func logDailyUsage(dataUsedMb : Nat, date : Time.Time) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can log daily usage");
    };

    let logs = switch (dailyUsageLogs.get(caller)) {
      case (null) { List.empty<DailyUsage>() };
      case (?list) { list };
    };

    let newLog : DailyUsage = {
      usageLogId = nextUsageLogId;
      date;
      dataUsedMb;
    };

    logs.add(newLog);
    dailyUsageLogs.add(caller, logs);

    nextUsageLogId += 1;
  };

  // Savings tracking
  public query ({ caller }) func getAllSavedDataRecords() : async [SavedData] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access savings records");
    };
    switch (savedDataRecords.get(caller)) {
      case (null) { [] };
      case (?records) { records.toArray() };
    };
  };

  public shared ({ caller }) func getTotalSavedData() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access savings records");
    };

    switch (savedDataRecords.get(caller)) {
      case (null) { 0 };
      case (?records) {
        records.toArray().foldLeft(0, func(acc, record) { acc + record.dataSavedMb });
      };
    };
  };

  public shared ({ caller }) func recordSavings() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can record savings");
    };

    let currentPlans = switch (rechargePlans.get(caller)) {
      case (null) { List.empty<RechargePlan>() };
      case (?list) { list };
    };

    let currentPlanList = currentPlans
      .toArray()
      .filter(
        func(plan) {
          plan.startDate <= Time.now() and plan.endDate > Time.now()
        }
      );

    let maybeCurrentPlan = switch (currentPlanList.size()) {
      case (0) { null };
      case (_) { ?currentPlanList[0] };
    };

    switch (maybeCurrentPlan) {
      case (?plan) {
        // Calculate total data used during the plan period
        let logs = switch (dailyUsageLogs.get(caller)) {
          case (null) { List.empty<DailyUsage>() };
          case (?list) { list };
        };

        let totalUsed = logs
          .toArray()
          .filter(
            func(log) {
              log.date >= plan.startDate and log.date <= plan.endDate
            }
          )
          .foldLeft(0, func(acc, log) { acc + log.dataUsedMb });

        let remainingData = if (totalUsed < plan.totalDataMb) { plan.totalDataMb - totalUsed } else { 0 };

        // Create a new savings record
        let newSavings : SavedData = {
          savingsId = nextSavingsId;
          planId = plan.planId;
          dataSavedMb = remainingData;
          savingsDate = Time.now();
        };

        let existingRecords = switch (savedDataRecords.get(caller)) {
          case (null) { List.empty<SavedData>() };
          case (?records) { records };
        };
        existingRecords.add(newSavings);

        savedDataRecords.add(caller, existingRecords);
        nextSavingsId += 1;
      };
      case (null) {
        Runtime.trap("No active recharge plan found. Cannot record savings.");
      };
    };
  };
};
