public with sharing class SchedulePriority implements Schedulable{
    public void execute(SchedulableContext ctx){
        List<Lead> leads=[select id,status,Priority__c,LastUpdatedDateTime__c,LastStatusUpdate__c from Lead where IdleState__c=false];
        Long currentTime = System.now().getTime();
       
        //This is Priority update independent
        for(Lead l:leads){
            Long diffMillis=currentTime-l.LastUpdatedDateTime__c.getTime();
            Decimal diffHours = diffMillis / (1000 * 60 * 60);
            System.debug(diffHours);
            if(l.Status=='Very Hot' && diffHours >=24){
                l.Priority__c='High';
            }
            if(l.Status=='Hot Cake' && diffHours >=48){
                l.Priority__c='High';
            }
            if((l.Status=='Warm Lasanga' || l.Status=='Newbie') && diffHours >=72){
                l.Priority__c='High';
            }
            if(l.Status=='Cold Turkey' && diffHours >=96){
                l.Priority__c='High';
            }
        }


        //This is Transitions independent
        for(Lead l:leads){
            Long diffMillis=currentTime-l.LastStatusUpdate__c.getTime();
            Decimal diffHours = diffMillis / (1000 * 60 * 60);
            System.debug(diffHours);
            if(l.Status=='Very Hot' && diffHours >=48){
                l.Status='Hot Cake';
            }
            if(l.Status=='Hot Cake' && diffHours >=72){
                l.Status='Warm Lasanga';
            }
            if(l.Status=='Warm Lasanga' && diffHours >=120){
                l.Status='Newbie';
            }
        }
        update leads;

        // IdleState changing after 1 week by defualt
        List<Lead> idleLeads=[select id,status,Priority__c,LastUpdatedDateTime__c,LastStatusUpdate__c,IdleStateUpdate__c from Lead where IdleState__c=true];
        for(Lead idleLead:idleLeads){
            Long diffMillis=currentTime-idleLead.IdleStateUpdate__c.getTime();
            Decimal diffHours = diffMillis / (1000 * 60 * 60);
            System.debug(diffHours);
            if(diffHours > 168){
                idleLead.IdleState__c=false;
            }
        } 
        update idleLeads;
    
   }
    
}