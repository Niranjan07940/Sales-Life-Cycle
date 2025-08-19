public class AsyncFuture {
    @future
    public static void updateLeads(List<Id> records){
        List<Lead> leads=[select id,name from Lead where id in:records];
        for(Lead l:leads){
            l.leadSource='web';
        }
        update leads;
        
        
    }

}