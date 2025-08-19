({
    doInit : function(component, event, helper) {
        console.log('this is init');

        


        let action1=component.get("c.getCount");
        action1.setCallback(this, function(response) {
            let data=response.getReturnValue();
            component.set("v.totalLeads", data.totalLeads);
            component.set("v.totalConverted", data.convertedLeads);
            component.set("v.totalNotConverted", data.notConvertedLeads);
            component.set("v.totalAgents", data.totalAgents);
        })
        $A.enqueueAction(action1);   


        const action = component.get("c.getLeadStatusCounts");
        action.setCallback(this, function (response) {
            if (response.getState() === "SUCCESS") {
                const data = response.getReturnValue();
                component.set("v.statusCounts", data);
                console.log(data);
                helper.renderChart(data);
            } else {
                console.error("Error fetching status data", response.getError());
            }
        });
        $A.enqueueAction(action);
        helper.getLeadsPerAgent(component,event);
        helper.getLeadAges(component,event);
        helper.updatedLeads(component,event);
        //  helper.getFunnelData(component,event);
        helper.getStackedBar(component,event);
        // helper.getTimeLineData(component);
        helper.loadPointsData(component);
    

    },
    handleDateChange: function (component, event, helper) {
        helper.loadChartData(component);
    },
    
})