({
    getAgentData: function(component, event) {
    let action = component.get("c.getAgentRewardsData");

    action.setCallback(this, function(response) {
        let state = response.getState();
        if (state === "SUCCESS") {
            let data = response.getReturnValue();
            console.log('Agent Rewards:', data);
            data.forEach(dat => {
                    dat.showLeads = false;
                    dat.iconName = "utility:chevronright";
                });
            component.set("v.agents", data);
            component.set("v.filteredAgents", data); 
            component.set("v.currentPage", 1);
            this.paginateAgents(component);
        } else {
            console.error('Error fetching rewards data:', response.getError());
        }
    });
    $A.enqueueAction(action);
},
    loadChartData: function (component) {
        const fromDate = component.get("v.fromDate");
        const toDate = component.get("v.toDate");

        if (!fromDate || !toDate) return;

        const action = component.get("c.getTopAgents");
        action.setParams({ fromDate: fromDate, toDate: toDate });

        action.setCallback(this, function (response) {
            const state = response.getState();
            if (state === "SUCCESS") {
                const data = response.getReturnValue();
                console.log(data);

                const labels = data.map(d => d.name);
                const points = data.map(d => d.points);
                const leads = data.map(d => d.leads);

                this.renderBarChart(labels, points, leads);
            } else {
                console.error("Error fetching chart data:", response.getError());
            }
        });

        $A.enqueueAction(action);
    },

    renderBarChart: function (labels, points, leads) {
        const ctx = document.getElementById("topAgentsChart").getContext("2d");

        if (window.barChartInstance) {
            window.barChartInstance.destroy();
        }

        window.barChartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Reward Points',
                    data: points,
                    backgroundColor: 'rgba(54, 162, 235, 0.6)',
                    borderColor: 'rgba(54, 162, 235, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                const index = context.dataIndex;
                                return `Points: ${points[index]} | Leads: ${leads[index]}`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Reward Points'
                        }
                    }
                }
            }
        });
    },
    paginateAgents: function (component) {
    const filtered = component.get("v.filteredAgents");
    const page = component.get("v.currentPage");
    const pageSize = component.get("v.pageSize");
    const start = (page - 1) * pageSize;
    const end = start + pageSize;

    component.set("v.paginatedAgents", filtered.slice(start, end));

    // Handle Next/Previous button states
    component.set("v.isPrevDisabled", page <= 1);
    component.set("v.isNextDisabled", end >= filtered.length);
},

    renderChart: function (component) {
        const data = component.get("v.chartData1");

        setTimeout(() => {
            const canvas = document.getElementById('customLeadStatusChart');
            if (!canvas) {
                console.error("Canvas not found");
                return;
            }

            const ctx = canvas.getContext('2d');
            const labels = ['Assigned', 'Winner Chicken Dinner', 'Newbie', 'Hot Cake', 'Cold Turkey', 'Warm Lasanga'];
            const values = [
                data.Total || 0,
                data['Winner Chicken Dinner'] || 0,
                data.Newbie || 0,
                data['Hot Cake'] || 0,
                data['Cold Turkey'] || 0,
                data['Warm Lasanga'] || 0
            ];

            if (window.customLeadStatusChart) {
                window.customLeadStatusChart.destroy();
            }

            window.customLeadStatusChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Lead Count',
                        data: values,
                        fill: true,
                        borderColor: '#0070d2',
                        backgroundColor: 'rgba(0,112,210,0.1)',
                        tension: 0.3
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        x: {
                            type: 'category',
                            title: { display: true, text: 'Lead Status' },
                            ticks: {
                                autoSkip: false
                            }
                        },
                        y: {

                            beginAtZero: true,
                            title: { display: true, text: 'Number of Leads' }
                        }
                    },
                    plugins: {
                        legend: { display: true, position: 'bottom' },
                        tooltip: {
                            callbacks: {
                                label: function (context) {
                                    return `${context.raw} Leads`;
                                }
                            }
                        }
                    }
                }
            });
        }, 0);
    },
    totalPointsByAgents :function(component,event){
        const action = component.get("c.getTotalPointsPerAgent");
        action.setCallback(this, function (response) {
            if (response.getState() === "SUCCESS") {
                const result = response.getReturnValue();
                component.set("v.agentPointsData", result);
                console.log(result);
                this.renderHorizontalBarChart(result);
            } else {
                console.error("Error fetching data", response.getError());
            }
        });
        $A.enqueueAction(action);

    },

    renderHorizontalBarChart: function (data) {
        setTimeout(() => {
            const canvas = document.getElementById('agentPointsChart');
            if (!canvas) {
                console.error("Canvas not found");
                return;
            }

            const ctx = canvas.getContext('2d');
            const agentNames = Object.keys(data);
            const totalPoints = Object.values(data);

            if (window.agentPointsChartInstance) {
                window.agentPointsChartInstance.destroy();
            }

            window.agentPointsChartInstance = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: agentNames,
                    datasets: [{
                        label: 'Total Points',
                        data: totalPoints,
                        backgroundColor: '#0070d2'
                    }]
                },
                options: {
                    indexAxis: 'y', // Horizontal bars
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            callbacks: {
                                label: function (context) {
                                    return `${context.label}: ${context.raw} pts`;
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            beginAtZero: true,
                            title: {
                                display: true,
                                text: 'Reward Points'
                            }
                        },
                        y: {
                            ticks: {
                                autoSkip: false
                            }
                        }
                    }
                }
            });
        }, 0);
    },
    loadAvgConversionChart: function (component, event, helper) {
        const action = component.get("c.getAgentConversionSpeeds");
        action.setParams({
            fromDate: component.get("v.fromDate1"),
            toDate: component.get("v.toDate1")
        });

        action.setCallback(this, function (response) {
            if (response.getState() === "SUCCESS") {
                this.renderAvgConversionChart(response.getReturnValue());
                console.log(response.getReturnValue()+'executing');
            } else {
                console.error("Error loading chart", response.getError());
            }
        });

        $A.enqueueAction(action);
    },   
    renderAvgConversionChart: function (data) {
        const labels = data.map(item => item.agent);
        const values = data.map(item => parseFloat(item.avgDays).toFixed(2));

        const canvas = document.getElementById('avgConversionChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');

        if (window.avgConversionChart) {
            window.avgConversionChart.destroy();
        }

        window.avgConversionChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Avg. Days to Convert',
                    data: values,
                    backgroundColor: '#f4ae40'
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                return `${context.label}: ${context.raw} days`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: { display: true, text: 'Days' }
                    }
                }
            }
        });
    }

      
})
