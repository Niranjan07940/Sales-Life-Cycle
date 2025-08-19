trigger LastUpdatedDateTrigger on Lead (before insert, before update) {

    for (Lead l : Trigger.new) {
        if (Trigger.isInsert) {
            //Always set on insert
            l.LastUpdatedDateTime__c = System.now();
            l.LastStatusUpdate__c = System.now();
        }
        else if (Trigger.isUpdate) {
            Lead oldLead = Trigger.oldMap.get(l.Id);
            if (l.Status != oldLead.Status) {
                l.LastStatusUpdate__c = System.now();
            }
            if(l.Priority__c != oldLead.Priority__c){
                l.LastUpdatedDateTime__c = System.now();
            }
            if(l.IdleState__c != oldLead.IdleState__c && l.idleState__c == true){
                l.IdleStateUpdate__c = System.now();
            }   
            if(l.status=='Winner Chicken Dinner' && l.status != oldLead.Status){
                l.ConvertedDateTime__c= System.now();
            }
        }
    }
}
