public with sharing class Sales {
    @AuraEnabled
    public static Map<String, Integer> getLeadStatusCounts() {
        Map<String, Integer> result = new Map<String, Integer>{
            'Very Hot' => 0,
            'Hot Cake' => 0,
            'Warm Lasanga' => 0,
            'Cold Turkey' => 0,
            'Newbie' => 0,
            'Winner Chicken Dinner' => 0
        };

        for (AggregateResult ar : [
            SELECT Status, COUNT(Id) countVal
            FROM Lead
            WHERE Status IN :result.keySet()
            GROUP BY Status
        ]) {
            result.put((String) ar.get('Status'), (Integer) ar.get('countVal'));
        }

        return result;
    }
    @AuraEnabled
    public static Map<String, Integer> getLeadCountPerAgent() {
    Map<String, Integer> result = new Map<String, Integer>();

    for (AggregateResult ar : [
        SELECT User__r.Name agent, COUNT(Id) leadCount
        FROM Lead
        WHERE User__r.Name != null
        GROUP BY User__r.Name
    ]) {
        result.put((String)ar.get('agent'), (Integer)ar.get('leadCount'));
    }

    return result;
}
@AuraEnabled
public static Map<String, Integer> getLeadAgeBuckets() {
    Map<String, Integer> result = new Map<String, Integer>{
        '0-3 Days' => 0,
        '4-7 Days' => 0,
        '8-14 Days' => 0,
        '15+ Days' => 0
    };

    List<Lead> leads = [
        SELECT Id, CreatedDate
        FROM Lead
        WHERE CreatedDate != null
    ];

    for (Lead l : leads) {
        Integer ageInDays = Date.today().daysBetween(l.CreatedDate.date());
        if (ageInDays <= 3) {
            result.put('0-3 Days', result.get('0-3 Days') + 1);
        } else if (ageInDays <= 7) {
            result.put('4-7 Days', result.get('4-7 Days') + 1);
        } else if (ageInDays <= 14) {
            result.put('8-14 Days', result.get('8-14 Days') + 1);
        } else {
            result.put('15+ Days', result.get('15+ Days') + 1);
        }
    }

    return result;
}
@AuraEnabled
public static Integer getLeadsUpdatedThisWeek() {
    Date startOfWeek = Date.today().toStartOfWeek(); // Sunday
    Date endOfWeek = startOfWeek.addDays(6); // Saturday

    return [
        SELECT COUNT()
        FROM Lead
        WHERE LastStatusUpdate__c >= :startOfWeek
          AND LastStatusUpdate__c <= :endOfWeek
    ];
}
    @AuraEnabled
    public static Map<String, Integer> getFunnelData() {
        List<String> funnelStages = new List<String>{
            'Newbie',
            'Warm Lasanga',
            'Hot Cake',
            'Very Hot',
            'Winner Chicken Dinner'
        };

        Map<String, Integer> stageCounts = new Map<String, Integer>();
        for (String stage : funnelStages) {
            stageCounts.put(stage, 0);
        }

        for (AggregateResult ar : [
            SELECT Status, COUNT(Id) cnt
            FROM Lead
            WHERE Status IN :funnelStages
            GROUP BY Status
        ]) {
            stageCounts.put((String) ar.get('Status'), (Integer) ar.get('cnt'));
        }

        return stageCounts;
    }
    @AuraEnabled
    public static Map<String, Map<String, Integer>> getStatusUpdateHeatmap() {
    Map<String, Map<String, Integer>> heatmap = new Map<String, Map<String, Integer>>();
    List<String> days = new List<String>{ 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday' };
    List<String> statuses = new List<String>{ 'Newbie', 'Warm Lasanga', 'Hot Cake', 'Very Hot', 'Cold Turkey', 'Winner Chicken Dinner' };

    // Initialize heatmap with all days and statuses
    for (String day : days) {
        Map<String, Integer> statusMap = new Map<String, Integer>();
        for (String status : statuses) {
            statusMap.put(status, 0);
        }
        heatmap.put(day, statusMap);
    }

    // Query and populate data
    for (Lead l : [
        SELECT Status, LastStatusUpdate__c
        FROM Lead
        WHERE LastStatusUpdate__c != NULL AND Status IN :statuses
    ]) {
        String dayName = l.LastStatusUpdate__c.format('EEEE');
        if (heatmap.containsKey(dayName)) {
            Map<String, Integer> statusMap = heatmap.get(dayName);
            if (statusMap.containsKey(l.Status)) {
                statusMap.put(l.Status, statusMap.get(l.Status) + 1);
            }
        }
    }

    return heatmap;
}
@AuraEnabled
public static List<Map<String, String>> getAgentActivityTimeline() {
    List<Map<String, String>> result = new List<Map<String, String>>();

    List<Lead> leads = [
        SELECT Id, Name, Status, LastStatusUpdate__c, User__r.Name
        FROM Lead
        WHERE LastStatusUpdate__c != null AND User__c != null
        ORDER BY User__r.Name, LastStatusUpdate__c
    ];

    for (Lead l : leads) {
        Map<String, String> entry = new Map<String, String>();
        entry.put('agent', l.User__r.Name);
        entry.put('leadName', l.Name);
        entry.put('status', l.Status);
        entry.put('date', String.valueOf(l.LastStatusUpdate__c));
        result.add(entry);
    }

    return result;
}
@AuraEnabled
public static Map<String,Object> getCount(){
    Map<String,Object> result=new Map<String,Object>();
    // Total Leads
    List<AggregateResult> totalLeadResult = [
        SELECT COUNT(Id) total FROM Lead
    ];
    result.put('totalLeads', (Integer)totalLeadResult[0].get('total'));

    // Converted Leads
    List<AggregateResult> convertedResult = [
        SELECT COUNT(Id) cnt FROM Lead WHERE Status = 'Winner Chicken Dinner'
    ];
    result.put('convertedLeads', (Integer)convertedResult[0].get('cnt'));

    // Not Converted Leads
    List<AggregateResult> notConvertedResult = [
        SELECT COUNT(Id) cnt FROM Lead WHERE Status != 'Winner Chicken Dinner'
    ];
    result.put('notConvertedLeads', (Integer)notConvertedResult[0].get('cnt'));

    // Total Agents
    List<AggregateResult> agentResult = [
        SELECT COUNT_DISTINCT(User__c) agentCount FROM Lead WHERE User__c != null
    ];
    result.put('totalAgents', (Integer)agentResult[0].get('agentCount'));

    return result;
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
    public static List<Map<String,Object>> getAgentPosNegPoints() {

        /* ---------- 1.  positive totals ---------- */
        Map<Id, Decimal> posMap = new Map<Id, Decimal>();
        for (AggregateResult ar : [
            SELECT AgentId__c aid,
                   SUM(RewardPoints__c) totalPos
            FROM   Rewards__c
            WHERE  RewardPoints__c > 0
            GROUP  BY AgentId__c
        ]) {
            posMap.put((Id)ar.get('aid'), (Decimal)ar.get('totalPos'));
        }

        /* ---------- 2.  negative totals ---------- */
        Map<Id, Decimal> negMap = new Map<Id, Decimal>();
        for (AggregateResult ar : [
            SELECT AgentId__c aid,
                   SUM(RewardPoints__c) totalNeg
            FROM   Rewards__c
            WHERE  RewardPoints__c < 0
            GROUP  BY AgentId__c
        ]) {
            negMap.put((Id)ar.get('aid'), (Decimal)ar.get('totalNeg'));
        }

        /* ---------- 3.  fetch agent names once ---------- */
        Set<Id> allAgentIds = new Set<Id>();
        allAgentIds.addAll(posMap.keySet());
        allAgentIds.addAll(negMap.keySet());

        Map<Id,String> idToName = new Map<Id,String>();
        if (!allAgentIds.isEmpty()) {
            for (Rewards__c rw : [
                SELECT AgentId__c, AgentName__c
                FROM   Rewards__c
                WHERE  AgentId__c IN :allAgentIds
            ]) {
                idToName.put(rw.AgentId__c, rw.AgentName__c);
            }
        }

        /* ---------- 4.  build unified response ---------- */
        List<Map<String,Object>> output = new List<Map<String,Object>>();

        for (Id aid : allAgentIds) {
            Decimal pos = posMap.containsKey(aid) ? posMap.get(aid) : 0;
            Decimal neg = negMap.containsKey(aid) ? negMap.get(aid) : 0;

            Map<String,Object> row = new Map<String,Object>{
                'agentId'        => aid,
                'agentName'      => idToName.get(aid),
                'positivePoints' => (Integer)pos,
                'negativePoints' => (Integer)neg   // will be 0 if none
            };
            output.add(row);
        }
        System.debug(output);
        return output;
    }

    
}