public with sharing class Rewards {

    public class AgentLeadWrapper {
    @AuraEnabled public String agentId;
    @AuraEnabled public String agentName;
    @AuraEnabled public String agentEmail;
    @AuraEnabled public Integer totalLeads;
    @AuraEnabled public Integer totalPoints;
    @AuraEnabled public List<LeadWrapper> leads;
}

public class LeadWrapper {
    @AuraEnabled public String leadId;
    @AuraEnabled public String leadName;
    @AuraEnabled public String leadStatus;
    @AuraEnabled public Integer rewardPoints;
    @AuraEnabled public Datetime rewardDateTime;
    @AuraEnabled public Integer convertedInDays;
}

    @AuraEnabled
    public static List<AgentLeadWrapper> getAgentRewardsData() {
        List<Rewards__c> rewards = [
            SELECT LeadId__c, LeadName__c, LeadStatus__c,
                   RewardPoints__c, RewardDateTime__c, ConvertedIn__c,
                   AgentId__c, AgentName__c, AgentEmail__c
            FROM Rewards__c
            ORDER BY RewardPoints__c, RewardDateTime__c
        ];

        Map<String, AgentLeadWrapper> agentMap = new Map<String, AgentLeadWrapper>();
        for (Rewards__c r : rewards) {
            if (!agentMap.containsKey(r.AgentId__c)) {
                AgentLeadWrapper agentWrapper = new AgentLeadWrapper();
                agentWrapper.agentId = r.AgentId__c;
                agentWrapper.agentName = r.AgentName__c;
                agentWrapper.agentEmail = r.AgentEmail__c;
                agentWrapper.leads = new List<LeadWrapper>();
                agentWrapper.totalPoints = 0;
                agentMap.put(r.AgentId__c, agentWrapper);
            }

            LeadWrapper lead = new LeadWrapper();
            lead.leadId = r.LeadId__c;
            lead.leadName = r.LeadName__c;
            lead.leadStatus = r.LeadStatus__c;
            lead.rewardPoints = Integer.valueOf(r.RewardPoints__c);
            lead.rewardDateTime = r.RewardDateTime__c;
            
            AgentLeadWrapper wrapper = agentMap.get(r.AgentId__c);
            wrapper.leads.add(lead);
            wrapper.totalPoints += lead.rewardPoints;
        }

        for (AgentLeadWrapper aw : agentMap.values()) {
            aw.totalLeads = aw.leads.size();
        }

        return new List<AgentLeadWrapper>(agentMap.values());
    }
    @AuraEnabled
    public static List<Map<String, Object>> getTopAgents(Date fromDate, Date toDate) {
        List<Map<String, Object>> topAgents = new List<Map<String, Object>>();

        for (AggregateResult ar : [
            SELECT AgentId__c, AgentName__c, COUNT(Id) leadCount, SUM(RewardPoints__c) points
            FROM Rewards__c
            WHERE ConvertedDate__c >= :fromDate AND ConvertedDate__c <= :toDate
            AND AgentId__c != null
            GROUP BY AgentId__c, AgentName__c
            LIMIT 5
        ]) {
            Map<String, Object> agentData = new Map<String, Object>();
            agentData.put('id', ar.get('AgentId__c'));
            agentData.put('name', String.valueOf(ar.get('AgentName__c')).trim());
            agentData.put('points', ar.get('points'));
            agentData.put('leads', ar.get('leadCount'));
            topAgents.add(agentData);
        }
        return topAgents;
    }
    @AuraEnabled
    public static Map<String, Integer> getLeadStatusCounts(String agentSearch) {
    Map<String, Integer> result = new Map<String, Integer>{
        'Total' => 0,
        'Winner Chicken Dinner' => 0,
        'Newbie' => 0,
        'Hot Cake' => 0,
        'Cold Turkey' => 0,
        'Warm Lasanga' => 0
    };

    List<Rewards__c> rewards = [
        SELECT Id, LeadStatus__c, AgentName__c, AgentEmail__c
        FROM Rewards__c
        WHERE (AgentName__c LIKE :('%' + agentSearch + '%') OR
               AgentEmail__c LIKE :('%' + agentSearch + '%'))
    ];

    for (Rewards__c r : rewards) {
        result.put('Total', result.get('Total') + 1);
        if (result.containsKey(r.LeadStatus__c)) {
            result.put(r.LeadStatus__c, result.get(r.LeadStatus__c) + 1);
        }
    }

    return result;
}

@AuraEnabled
public static Map<String, Decimal> getTotalPointsPerAgent() {
    Map<String, Decimal> result = new Map<String, Decimal>();

    for (AggregateResult ar : [
        SELECT AgentName__c name, SUM(RewardPoints__c) totalPoints
        FROM Rewards__c
        WHERE AgentName__c != null
        GROUP BY AgentName__c
    ]) {
        result.put((String) ar.get('name'), (Decimal) ar.get('totalPoints'));
    }

    return result;
}
@AuraEnabled
public static List<Map<String, Object>> getAgentConversionSpeeds(Date fromDate, Date toDate) {
    List<Map<String, Object>> result = new List<Map<String, Object>>();

    for (AggregateResult ar : [
        SELECT AgentName__c agent,
               AVG(ConvertedIn__c) avgDays
        FROM Rewards__c
        WHERE ConvertedDate__c >= :fromDate AND ConvertedDate__c <= :toDate
              AND LeadStatus__c = 'Winner Chicken Dinner'
              AND ConvertedIn__c != null
        GROUP BY AgentName__c
        ORDER BY AVG(ConvertedIn__c)
    ]) {
        Map<String, Object> entry = new Map<String, Object>();
        entry.put('agent', ar.get('agent'));
        entry.put('avgDays', ar.get('avgDays'));
        result.add(entry);
    }

    return result;
}





    
}