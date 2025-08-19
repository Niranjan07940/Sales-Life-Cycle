public with sharing class RewardsPoints {

    public static void getLeads() {
        // Step 1: Fetch all leads
        List<Lead> leads = [
            SELECT Id, Name, Status, CreatedDate, ConvertedDateTime__c,
                   User__r.Id, User__r.Name, User__r.Username,IdleState__c
            FROM Lead
            WHERE User__c != null
        ];

        if (leads.isEmpty()) return;
        

        // Step 2: Collect Lead IDs
        Set<Id> leadIds = new Set<Id>();
        for (Lead l : leads) {
            leadIds.add(l.Id);
        }

        // Step 3: Query existing Rewards__c records by LeadId__c
        Map<Id, Rewards__c> existingRewardsMap = new Map<Id, Rewards__c>();
        for (Rewards__c reward : [
            SELECT Id, LeadId__c, LeadStatus__c, RewardPoints__c, ConvertedDate__c, ConvertedIn__c
            FROM Rewards__c
            WHERE LeadId__c IN :leadIds
        ]) {
            existingRewardsMap.put(reward.LeadId__c, reward);
        }

        // Step 4: Define status → reward points mapping
        Map<String, Integer> statusToPoints = new Map<String, Integer>{
            'Very Hot' => 10,
            'Hot Cake' => 20,
            'Warm Lasanga' => 30,
            'Cold Turkey' => -10,
            'Winner Chicken Dinner' => 50
        };

        // Step 5: Prepare insert/update lists
        List<Rewards__c> rewardsToInsert = new List<Rewards__c>();
        List<Rewards__c> rewardsToUpdate = new List<Rewards__c>();

        for (Lead l : leads) {
            // Get points for status; if status is not mapped, assign 0
            Integer points = statusToPoints.containsKey(l.Status) ? statusToPoints.get(l.Status) : 0;
            Rewards__c existingReward = existingRewardsMap.get(l.Id);

            if (existingReward == null) {
                // New reward
                Rewards__c r = new Rewards__c();
                r.LeadId__c = l.Id;
                r.LeadName__c = l.Name;
                r.LeadStatus__c = l.Status;
                r.RewardPoints__c = points;
                r.RewardDateTime__c = System.now();

                // Agent info
                if (l.User__r != null) {
                    r.AgentId__c = l.User__r.Id;
                    r.AgentName__c = l.User__r.Name;
                    r.AgentEmail__c = l.User__r.Username;
                }

                // Set conversion fields if available
                if (l.ConvertedDateTime__c != null) {
                    Integer days = l.ConvertedDateTime__c.date().daysBetween(l.CreatedDate.date());
                    r.ConvertedIn__c = days;
                    r.ConvertedDate__c = l.ConvertedDateTime__c;
                }

                rewardsToInsert.add(r);

            } else {
                // Existing reward — check if update is needed
                Boolean statusChanged = existingReward.LeadStatus__c != l.Status;
                Boolean pointsChanged = existingReward.RewardPoints__c != points;

                if (statusChanged || pointsChanged) {
                    existingReward.LeadStatus__c = l.Status;
                    existingReward.RewardPoints__c = points;
                    existingReward.RewardDateTime__c = System.now();

                    // Update conversion data too, if available
                    if (l.ConvertedDateTime__c != null) {
                        Integer days = l.ConvertedDateTime__c.date().daysBetween(l.CreatedDate.date());
                        existingReward.ConvertedIn__c = days;
                        existingReward.ConvertedDate__c = l.ConvertedDateTime__c;
                    }

                    rewardsToUpdate.add(existingReward);
                }
            }
        }

        // Step 6: Perform DML
        if (!rewardsToInsert.isEmpty()) {
            insert rewardsToInsert;
        }
        if (!rewardsToUpdate.isEmpty()) {
            update rewardsToUpdate;
        }
    }
}
