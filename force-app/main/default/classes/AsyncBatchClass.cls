public class AsyncBatchClass implements Database.Batchable<SObject> {
    public Database.QueryLocator start(Database.BatchableContext ctx){
        String query='select id from Lead';
        return Database.getQueryLocator(query);
        
    }
    public void execute(Database.BatchableContext ctx,List<Lead> scope){
        for(Lead l:scope){
            l.leadSource='web';
        }
        update scope;
        
    }
    public void finish(Database.BatchableContext ctx){
        System.debug('finished');
        
    }

}