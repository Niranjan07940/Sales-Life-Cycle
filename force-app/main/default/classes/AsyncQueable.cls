public class AsyncQueable implements Queueable{
    public void execute(QueueableContext ctx){
        List<Lead> leads=[select id,name from Lead];
        System.debug('Executing after 2 min');
        for(Lead l:leads){
            l.leadSource='web';
        }
        update leads;
    }

}