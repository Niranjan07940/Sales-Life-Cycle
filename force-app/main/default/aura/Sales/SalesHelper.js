({
    renderChart: function (data) {
        const labels = Object.keys(data);
        const values = Object.values(data);

        const ctx = document.getElementById("leadStatusChart").getContext("2d");

        if (window.leadStatusChart) {
            window.leadStatusChart.destroy();
        }

        window.leadStatusChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Lead Status Count',
                    data: values,
                    backgroundColor: [
                        '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#F67019'
                    ],
                    hoverOffset: 4
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { position: 'bottom' },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.label}: ${context.raw} leads`;
                            }
                        }
                    }
                }
            }
        });
    },
    getLeadsPerAgent:function(component,event){
        const action = component.get("c.getLeadCountPerAgent");

        action.setCallback(this, function(response) {
            if (response.getState() === "SUCCESS") {
                const data = response.getReturnValue();
                component.set("v.leadAgentData", data);
                console.log(data);
                this.renderBarChart(data);
            } else {
                console.error("Error loading lead count data", response.getError());
            }
        });

        $A.enqueueAction(action);
    },
    renderBarChart: function(data) {
        const labels = Object.keys(data);
        const values = Object.values(data);

        const canvas = document.getElementById("leadsPerAgentChart");
        if (!canvas) return;

        const ctx = canvas.getContext("2d");

        if (window.leadsPerAgentChart) {
            window.leadsPerAgentChart.destroy();
        }

        window.leadsPerAgentChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Number of Leads',
                    data: values,
                    backgroundColor: '#0070d2'
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.label}: ${context.raw} leads`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: { display: true, text: 'Leads Count' }
                    },
                    x: {
                        title: { display: true, text: 'Agent Name' }
                    }
                }
            }
        });
    },
    getLeadAges :function(component,event){
        const action = component.get("c.getLeadAgeBuckets");

        action.setCallback(this, function (response) {
            if (response.getState() === "SUCCESS") {
                const data = response.getReturnValue();
                component.set("v.leadAges", data);
                console.log(data);
                this.renderLeadAgeChart(data);
            } else {
                console.error("Error:", response.getError());
            }
        });

        $A.enqueueAction(action);
    },
    renderLeadAgeChart: function (data) {
        const labels = Object.keys(data);
        const values = Object.values(data);

        const canvas = document.getElementById("leadAgeChart");
        if (!canvas) return;

        const ctx = canvas.getContext("2d");

        if (window.leadAgeChart) {
            window.leadAgeChart.destroy();
        }

        window.leadAgeChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Number of Leads',
                    data: values,
                    backgroundColor: '#29a3a3'
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                return `${context.label}: ${context.raw} leads`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: { display: true, text: 'Leads Count' }
                    },
                    x: {
                        title: { display: true, text: 'Age Bucket' }
                    }
                }
            }
        });
    },
    updatedLeads:function(component,event){
        const action = component.get("c.getLeadsUpdatedThisWeek");

        action.setCallback(this, function (response) {
            if (response.getState() === "SUCCESS") {
                component.set("v.leadsUpdatedThisWeek", response.getReturnValue());
                console.log(response.getReturnValue());
            } else {
                console.error("Error fetching lead update count", response.getError());
            }
        });

        $A.enqueueAction(action);
    },
    getFunnelData:function(component,event){
        const action = component.get("c.getFunnelData");
        action.setCallback(this, function (response) {
            if (response.getState() === "SUCCESS") {
                const result = response.getReturnValue();
                component.set("v.funnelData", result);
                console.log(result);
                this.renderFunnelChart(component);
            } else {
                console.error("Failed to load funnel data", response.getError());
            }
        });
        $A.enqueueAction(action);
    },
    getStackedBar:function(component,event){
        const action = component.get('c.getStatusUpdateHeatmap');
        action.setCallback(this, function (response) {
            if (response.getState() === "SUCCESS") {
                this.renderHeatmap(response.getReturnValue());
            }
        });
        $A.enqueueAction(action);
    
    },
    renderHeatmap: function (data) {
        const days = Object.keys(data);
        const statuses = Object.keys(data[days[0]]);
        const matrix = statuses.map(status => days.map(day => data[day][status]));

        const canvas = document.getElementById('statusHeatmap');
        const ctx = canvas.getContext('2d');

        if (window.statusHeatmapChart) {
            window.statusHeatmapChart.destroy();
        }

        window.statusHeatmapChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: days,
                datasets: statuses.map((status, index) => ({
                    label: status,
                    data: days.map(day => data[day][status]),
                    backgroundColor: `hsl(${index * 50}, 70%, 60%)`,
                    stack: 'Stack 0'
                }))
            },
            options: {
                responsive: true,
                plugins: {
                    tooltip: {
                        mode: 'index',
                        intersect: false
                    },
                    legend: {
                        position: 'bottom'
                    }
                },
                scales: {
                    x: {
                        stacked: true
                    },
                    y: {
                        stacked: true,
                        title: { display: true, text: 'Updates Count' },
                        beginAtZero: true
                    }
                }
            }
        });
    },
    // getTimeLineData: function (component) {
    //     const action = component.get('c.getAgentActivityTimeline');
    //     action.setCallback(this, function (response) {
    //         if (response.getState() === "SUCCESS") {
    //             const data = response.getReturnValue();
    //             console.log("Agent Timeline Data:", data);
    //             this.renderTimelineChart(data);
    //         } else {
    //             console.error("Error:", response.getError());
    //         }
    //     });
    //     $A.enqueueAction(action);
    // },

    // renderTimelineChart: function (data) {
    //     const canvas = document.getElementById('timelineChart');
    //     if (!canvas) {
    //         console.error('Canvas element not found');
    //         return;
    //     }

    //     const ctx = canvas.getContext('2d');
    //     if (!ctx) {
    //         console.error('Canvas context not available');
    //         return;
    //     }

    //     const yLabelsMap = {};
    //     let yIndex = 0;
    //     const grouped = {};

    //     // Parse and group data
    //     data.forEach(item => {
    //         const yLabel = `${item.leadName} (${item.status})`;
    //         if (!(yLabel in yLabelsMap)) {
    //             yLabelsMap[yLabel] = yIndex++;
    //         }

    //         if (!grouped[item.agent]) {
    //             grouped[item.agent] = [];
    //         }

    //         const parsedDate = new Date(item.date);
    //         if (isNaN(parsedDate)) {
    //             console.warn('Invalid date:', item.date);
    //             return;
    //         }

    //         grouped[item.agent].push({
    //             x: parsedDate,
    //             y: yLabelsMap[yLabel],
    //             r: 6,
    //             label: yLabel
    //         });
    //     });

    //     const datasets = Object.keys(grouped).map(agent => {
    //         const color = this.getRandomColor();
    //         return {
    //             label: agent,
    //             data: grouped[agent],
    //             backgroundColor: color,
    //             borderColor: color
    //         };
    //     });

    //     if (window.timelineChart) {
    //         window.timelineChart.destroy();
    //     }

    //     window.timelineChart = new Chart(ctx, {
    //         type: 'bubble',
    //         data: { datasets },
    //         options: {
    //             responsive: true,
    //             plugins: {
    //                 tooltip: {
    //                     callbacks: {
    //                         label: function (context) {
    //                             return context.raw.label + ' @ ' + new Date(context.raw.x).toLocaleString();
    //                         }
    //                     }
    //                 },
    //                 legend: { position: 'bottom' }
    //             },
    //             scales: {
    //                 x: {
    //                     type: 'time',
    //                     time: {
    //                         unit: 'day',
    //                         tooltipFormat: 'MMM dd, yyyy HH:mm'
    //                     },
    //                     title: {
    //                         display: true,
    //                         text: 'Date of Status Update'
    //                     }
    //                 },
    //                 y: {
    //                     type: 'linear',
    //                     min: -1,
    //                     max: yIndex,
    //                     ticks: {
    //                         stepSize: 1,
    //                         callback: function (value) {
    //                             return Object.keys(yLabelsMap).find(key => yLabelsMap[key] === value) || '';
    //                         }
    //                     },
    //                     title: {
    //                         display: true,
    //                         text: 'Lead (Status)'
    //                     }
    //                 }
    //             }
    //         }
    //     });
    // },

    // getRandomColor: function () {
    //     const r = Math.floor(Math.random() * 200);
    //     const g = Math.floor(Math.random() * 200);
    //     const b = Math.floor(Math.random() * 200);
    //     return `rgba(${r}, ${g}, ${b}, 0.7)`;
    // },
    loadPointsData: function (cmp) {
        const action = cmp.get("c.getAgentPosNegPoints");
        const self = this;

        action.setCallback(this, function (response) {
            if (response.getState() === "SUCCESS") {
                const data = response.getReturnValue();
                console.log("Points Data", data);
                self.renderChartPosNeg(data);
            } else {
                console.error("Error:", response.getError());
            }
        });

        $A.enqueueAction(action);
    },

    renderChartPosNeg: function (rows) {

    /* ——— a.  destroy old chart ——— */
    const canvas = document.getElementById("agentPointsBarChart");
    if (!canvas) { console.error("Canvas not found"); return; }
    const ctx = canvas.getContext("2d");
    if (window.agentPointsBarChart) window.agentPointsBarChart.destroy();

    /* ——— b.  transform data ——— */
    const labels      = rows.map(r => r.agentName);
    const posPoints   = rows.map(r => Number(r.positivePoints)           || 0);
    const negPoints   = rows.map(r => Number(r.negativePoints)           || 0); // keep sign!
    const absNeg      = negPoints.map(Math.abs);
    const maxAbsValue = Math.max(...posPoints, ...absNeg) || 1;          // avoid 0 max

    /* ——— c.  build chart ——— */
    window.agentPointsBarChart = new Chart(ctx, {
        type : "bar",
        data : {
            labels,
            datasets : [
                {   /* Positive → right */
                    label: "Positive Points",
                    data : posPoints,                 // positive numbers
                    backgroundColor: "rgba(40,167,69,0.8)",
                    stack: "points"
                },
                {   /* Negative → left  */
                    label: "Negative Points",
                    data : negPoints,                 // negative numbers
                    backgroundColor: "rgba(220,53,69,0.8)",
                    stack: "points"
                }
            ]
        },
        options : {
            indexAxis : "y",          // horizontal bars
            responsive: true,
            maintainAspectRatio : false,
            scales : {
                x : {
                    stacked   : true, // positive + negative share centre
                    min       : -maxAbsValue,
                    max       :  maxAbsValue,
                    grid      : {
                        color: ctx => ctx.tick.value === 0
                                      ? "#000000"        // thick zero‑line
                                      : "rgba(0,0,0,0.1)",
                        lineWidth: ctx => ctx.tick.value === 0 ? 2 : 1
                    },
                    title : { display: true, text: "Points" }
                },
                y : {
                    stacked: true,
                    title  : { display: true, text: "Agents" }
                }
            },
            plugins : {
                legend : { position: "bottom" },
                tooltip: {
                    callbacks: {
                        label: c => {
                            /* show true sign */
                            const raw = c.raw;
                            return `${c.dataset.label}: ${raw}`;
                        }
                    }
                }
            }
        }
    });

    console.log("✅ Divergent bar chart rendered");
}

})