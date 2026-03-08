# Data Savings Tracker

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- A mobile data savings tracker app
- Users can log their daily mobile data usage (in MB/GB)
- App tracks how much data was "saved" vs total recharge plan data
- Dashboard showing: total recharge data, daily usage, data saved, days remaining
- Goal: user must use at least 75% of their daily average data allowance
- Saved/unused data is stored and can be viewed after recharge expires
- History of past recharges and savings
- Visual indicators showing daily 75% target achievement

### Modify
N/A

### Remove
N/A

## Implementation Plan

### Backend (Motoko)
- Data types: Recharge plan (total data, start date, end date), DailyUsage (date, MB used), SavedData record
- Functions:
  - addRecharge(totalDataMB, startDate, endDate) -- adds a new recharge plan
  - logDailyUsage(date, usedMB) -- logs data used for a given day
  - getSavings() -- returns total saved data from completed recharges
  - getCurrentPlan() -- returns active recharge plan details
  - getDailyUsageHistory() -- returns all daily usage logs
  - getRechargeHistory() -- returns all past recharges with savings
  - getDailyTarget() -- returns 75% of daily average allowance

### Frontend
- Home Dashboard: active recharge plan, today's usage input, data saved counter, daily target status
- Add/Edit daily usage entry with date picker
- Recharge setup form: enter total data + start/end dates
- History page: past recharges, savings per cycle
- Progress bars showing daily usage vs 75% target
- Summary card: "Saved Data Available" after recharge ends
