({
    doInit : function(component, event, helper) {
        console.log('this is init');
        helper.getAgentData(component,event);

        helper.totalPointsByAgents(component,event);
        
        const today = new Date();

        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
        component.set("v.fromDate", firstDay.toISOString().slice(0, 10));
        component.set("v.toDate", today.toISOString().slice(0, 10));
        helper.loadChartData(component);

    
    const firstDayOfWeek = new Date();
    firstDayOfWeek.setDate(today.getDate() - today.getDay());
    const formatDate = (dateObj) => dateObj.toISOString().slice(0, 10);
    component.set("v.fromDate1", formatDate(firstDayOfWeek));
    component.set("v.toDate1", formatDate(today));
    helper.loadAvgConversionChart(component,event,helper);
    },
    loadAvgConversionChart: function (component, event, helper) {
        helper.loadAvgConversionChart(component);
    },
    handleDateChange: function (component, event, helper) {
        helper.loadChartData(component);
    },
    handleSearch: function (component, event, helper) {
    const search = (component.get("v.searchText") || "").toLowerCase();
    const all = component.get("v.agents");

    const filtered = all.filter(agent =>
        (agent.agentName && agent.agentName.toLowerCase().includes(search)) ||
        (agent.agentEmail && agent.agentEmail.toLowerCase().includes(search))
    );

    component.set("v.filteredAgents", filtered);
    component.set("v.currentPage", 1);
    helper.paginateAgents(component);
    },
    toggleLeads: function (component, event, helper) {
        const agentId = event.getSource().get("v.value");
        let agents = component.get("v.filteredAgents");

        agents.forEach(agent => {
            if (agent.agentId === agentId) {
                agent.showLeads = !agent.showLeads;
                agent.iconName = agent.showLeads ? "utility:chevrondown" : "utility:chevronright";
            }
        });

        component.set("v.filteredAgents", agents);
    },
    goToPreviousPage: function (component, event, helper) {
    let page = component.get("v.currentPage");
    if (page > 1) {
        component.set("v.currentPage", page - 1);
        helper.paginateAgents(component);
    }
},

goToNextPage: function (component, event, helper) {
    let page = component.get("v.currentPage");
    const size = component.get("v.pageSize");
    const total = component.get("v.filteredAgents").length;

    if (page * size < total) {
        component.set("v.currentPage", page + 1);
        helper.paginateAgents(component);
    }
},
fetchChartData: function (component, event, helper) { 
        const action = component.get("c.getLeadStatusCounts");
        const search = component.get("v.searchText1") || "";

        action.setParams({ agentSearch: search });

        action.setCallback(this, function (response) {
            if (response.getState() === "SUCCESS") {
                component.set("v.chartData1", response.getReturnValue());
                console.log(response.getReturnValue());
                helper.renderChart(component);
            } else {
                console.error("Error fetching chart data", response.getError());
            }
        });

        $A.enqueueAction(action);
    },
})