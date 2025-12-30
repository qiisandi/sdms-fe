(function() {
  "use strict";

  angular
    .module("dashboard")
    .controller("dashboardController", dashboardController);

  dashboardController.$inject = [
    "$timeout",
    "eventsService",
    "rootService",
    "$scope",
    "dashboardService",
    "commonService"
  ];

  function dashboardController(
    $timeout,
    eventsService,
    rootService,
    $scope,
    dashboardService,
    commonService
  ) {
    var vm = this;
    /* ======================================== Var ==================================================== */
    vm.alert = {
      distance: 0,
      duration: 0,
      idle: 0,
      overSpeed: 0,
      faulty: 0,
      emergency: 0,
      engineOnOff: 0,
      maintenance: 0,
      outOfRange: 0
    };
    vm.urgentJobCount = 0;
    vm.overviewDonutChartTotalCount = 0;
    vm.inprogressDonutChartTotalCount = 0;
    vm.fleetBarDetails = {
      currentPageIndex: 0,
      showPrevious: false,
      showNext: false,
      pageSize: 10,
      totalDataLength: 1,
      columns: [],
      categories: [],
      tooltipCategories: [],
      next: function() {
        vm.fleetBarDetails.currentPageIndex++;
        fleetBar();
      },
      previous: function() {
        vm.fleetBarDetails.currentPageIndex--;
        fleetBar();
      }
    };
    var heatmapLayer;
    var map;
    var overviewDonutChart;
    var inprogressDonutChart;
    var scheduleBarChart;
    var fleetBarChart;
    var responseGuageChart;
    var responseBarsChart;
    /* ======================================== Services =============================================== */
    var evntSvc = eventsService;
    var cmnSvc = commonService;
    var svc = dashboardService;

    /* ======================================== Private Methods ======================================== */

    function overviewDonut() {
      overviewDonutChart = c3.generate({
        bindto: "#overviewDonutChart",
        data: {
          columns: [["Loading", 1]],
          type: "donut",
          colors: {
            Assigned: "#4471c2",
            Unassigned: "#8caac9",
            Cancelled: "#d55821"
          }
        },
        donut: {
          title: "...",
          label: {
            show: false
          }
        },
        legend: {
          position: "right"
        }
      });
    }

    function inprogressDonut() {
      inprogressDonutChart = c3.generate({
        bindto: "#inprogressDonutChart",
        data: {
          columns: [["Loading", 1]],
          type: "donut",
          colors: {
            Assigned: "#4471c2",
            Started: "#5bc8cc",
            Driving: "#ffcd34",
            Arrived: "#96247a",
            Completed: "#1ca03e",
            Pending: "#f26522",
            Missed: "#676766"
          }
        },
        donut: {
          title: "...",
          label: {
            show: false
          }
        },
        legend: {
          position: "right"
        }
      });
    }

    function scheduleBar() {
      scheduleBarChart = c3.generate({
        bindto: "#scheduleBarChart",
        data: {
          x: "x",
          columns: [
            [
              "x",
              "2 AM",
              "4 AM",
              "6 AM",
              "8 AM",
              "10 AM",
              "Noon",
              "2 PM",
              "4 PM",
              "6 PM",
              "8 PM",
              "10 PM",
              "12 AM"
            ],
            ["Jobs Count", 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
          ],
          type: "bar"
        },
        bar: {
          width: {
            ratio: 0.9
          }
        },
        legend: {
          show: false
        },
        axis: {
          x: {
            type: "category"
          },
          y: {
            tick: {
              format: function(x) {
                return x % 1 === 0 ? x : "";
              }
            }
          }
        }
      });
    }

    function fleetBar(columns, categories, tooltipCategories) {
      if (columns && categories && tooltipCategories) {
        vm.fleetBarDetails.columns = columns;
        vm.fleetBarDetails.categories = categories;
        vm.fleetBarDetails.tooltipCategories = tooltipCategories;
      }
      if (
        vm.fleetBarDetails.categories &&
        vm.fleetBarDetails.categories.length > vm.fleetBarDetails.pageSize
      ) {
        var maxPage, startIndex, endIndex, maxEndIndex; //variable related only to this block
        maxPage = Math.ceil(
          vm.fleetBarDetails.categories.length / vm.fleetBarDetails.pageSize
        );
        maxEndIndex = vm.fleetBarDetails.categories.length;
        if (vm.fleetBarDetails.currentPageIndex >= maxPage) {
          vm.fleetBarDetails.currentPageIndex = maxPage;
          vm.fleetBarDetails.showPrevious = true;
          vm.fleetBarDetails.showNext = false;
        } else {
          vm.fleetBarDetails.showPrevious =
            vm.fleetBarDetails.currentPageIndex > 1 ? true : false;
          vm.fleetBarDetails.showNext = true;
        }
        startIndex =
          (vm.fleetBarDetails.currentPageIndex - 1) *
          vm.fleetBarDetails.pageSize;
        endIndex = startIndex + vm.fleetBarDetails.pageSize;
        endIndex = endIndex > maxEndIndex ? maxEndIndex : endIndex;
        columns = vm.fleetBarDetails.columns.map(function(cl) {
          var arr = cl
            .slice(0, 1)
            .concat(cl.slice(startIndex + 1, endIndex + 1));
          return arr;
        });
        categories = vm.fleetBarDetails.categories.slice(startIndex, endIndex);
        tooltipCategories = vm.fleetBarDetails.tooltipCategories.slice(
          startIndex,
          endIndex
        );
      } else {
        vm.fleetBarDetails.currentPageIndex = 1;
        vm.fleetBarDetails.showPrevious = false;
        vm.fleetBarDetails.showNext = false;
      }

      fleetBarChart = c3.generate({
        bindto: "#fleetBarChart",
        data: {
          columns: columns || [],
          type: "bar",
          groups: [
            ["Pending", "Inprogress", "Completed", "Missed"],
            ["Alerts"]
          ],
          order: null,
          colors: {
            Inprogress: "#9cc83f",
            Completed: "#1ca03e",
            Pending: "#5a97c5",
            Alerts: "#F2A654",
            Missed: "#d55821"
          }
        },
        bar: {
          width: {
            ratio: 0.5 // this makes bar width 50% of length between ticks
          }
        },
        size: {
          height: 400
        },
        subchart: {
          show: false,
          size: {
            height: 40
          }
        },
        axis: {
          rotated: false,

          x: {
            type: "category",
            categories: categories || []
          },
          y: {
            tick: {
              format: function(x) {
                return x % 1 === 0 ? x : "";
              }
            }
          }
        },
        legend: {
          position: "bottom"
        },
        tooltip: {
          format: {
            title: function(x) {
              return tooltipCategories[x];
            }
          }
        }
      });
    }

    function responseGuage() {
      responseGuageChart = c3.generate({
        bindto: "#responseGuageChart",
        data: {
          columns: [["Response Time", 0]],
          type: "gauge"
        },
        color: {
          pattern: ["#1ca03e", "#d55821"],
          threshold: {
            values: [31, 45]
          }
        },
        gauge: {
          min: 0,
          max: 45,
          units: "Min",
          label: {
            format: function(value, ratio) {
              return value; //returning here the value and not the ratio
            }
          }
        },
        legend: {
          show: false
        }
      });
    }

    function responseBars(columns, categories, tooltipCategories) {
      responseBarsChart = c3.generate({
        bindto: "#responseBarsChart",
        data: {
          columns: columns || [],
          type: "bar",
          order: null
        },
        size: {
          height: 400
        },
        bar: {
          width: {
            ratio: 0.5 // this makes bar width 50% of length between ticks
          }
        },
        subchart: {
          show: false
        },
        axis: {
          rotated: true,
          x: {
            type: "category",
            categories: categories || []
          },
          y: {
            label: "Jobs",
            tick: {
              format: function(x) {
                return x % 1 === 0 ? x : "";
              }
            }
          }
        },
        legend: {
          position: "right",
          show: false
        },
        tooltip: {
          format: {
            title: function(x) {
              return tooltipCategories[x];
            }
          }
        }
      });
    }

    function initHeatMap() {
      heatmapLayer = new ol.layer.Heatmap({
        source: new ol.source.Vector(),
        opacity: 0.9
      });

      map = new ol.Map({
        target: "map",
        renderer: "canvas",

        layers: [
          new ol.layer.Tile({
            projection: cmnSvc.projection3414,
            source: cmnSvc.getMapBaseLayer("day")
          }),
          heatmapLayer
        ],

        view: new ol.View({
          projection: cmnSvc.projection3414,
          center: ol.proj.transform(
            [103.828733, 1.344011],
            "EPSG:4326",
            "EPSG:3414"
          ),
          zoom: 0,
          minZoom: 0,
          maxZoom: 0
        }),
        controls: ol.control.defaults({
          zoom: false,
          attribution: false,
          rotate: false
        }),
        interactions: ol.interaction.defaults({
          dragPan: false
        })
      });
    }

    function initCharts() {
      overviewDonut();
      inprogressDonut();
      scheduleBar();
      fleetBar();
      responseGuage();
      responseBars();
      initHeatMap();
    }

    function refreshOverviewDonutAndInprogressDonut() {
      svc
        .getJobCountByDate({
          date: moment().format("YYYY-MM-DD")
        })
        .then(function(rs) {
          var overviewDonutChartColumns = [];
          var inprogressDonutChartColumns = [];

          overviewDonutChartColumns = [
            [
              "Assigned",
              rs.assigned +
                rs.pending +
                rs.driving +
                rs.arrived +
                rs.completed +
                rs.started +
                rs.missed
            ],
            ["Unassigned", rs.unassigned + rs.expired + rs.processing],
            ["Cancelled", rs.cancelled + rs.skipped]
          ];

          inprogressDonutChartColumns = [
            ["Assigned", rs.assigned],
            ["Started", rs.started],
            ["Driving", rs.driving],
            ["Arrived", rs.arrived],
            ["Completed", rs.completed],
            ["Pending", rs.pending],
            ["Missed", rs.missed]
          ];

          vm.overviewDonutChartTotalCount =
            rs.unassigned +
            rs.expired +
            rs.processing +
            rs.cancelled +
            rs.skipped +
            rs.assigned +
            rs.pending +
            rs.started +
            rs.driving +
            rs.arrived +
            rs.completed +
            rs.missed;
          vm.inprogressDonutChartTotalCount =
            rs.assigned +
            rs.started +
            rs.driving +
            rs.arrived +
            rs.completed +
            rs.pending +
            rs.missed;

          $("#overviewDonutChart .c3-chart-arcs-title")[0].textContent =
            vm.overviewDonutChartTotalCount;

          $("#inprogressDonutChart .c3-chart-arcs-title")[0].textContent =
            vm.inprogressDonutChartTotalCount;

          overviewDonutChart.load({
            columns: overviewDonutChartColumns
          });
          inprogressDonutChart.load({
            columns: inprogressDonutChartColumns
          });
          overviewDonutChart.unload({
            ids: "Loading"
          });
          inprogressDonutChart.unload({
            ids: "Loading"
          });
        });
    }

    function refreshScheduleBar() {
      svc
        .getScheduledJobsHourly({
          date: moment().format("YYYY-MM-DD")
        })
        .then(function(rs) {
          var columns = [
            [
              "x",
              "2 AM",
              "4 AM",
              "6 AM",
              "8 AM",
              "10 AM",
              "Noon",
              "2 PM",
              "4 PM",
              "6 PM",
              "8 PM",
              "10 PM",
              "12 AM"
            ]
          ];
          columns.push([
            rs["2"],
            rs["4"],
            rs["6"],
            rs["8"],
            rs["10"],
            rs["12"],
            rs["14"],
            rs["16"],
            rs["18"],
            rs["20"],
            rs["22"],
            rs["24"]
          ]);
          columns[1].unshift("Jobs Count");

          scheduleBarChart.load({
            columns: columns
          });
        });
    }

    function refreshFleetBarAndResponseBars() {
      svc
        .getJobsAndAlertsPairWise({
          date: moment().format("YYYY-MM-DD")
        })
        .then(function(rs) {
          var fleetColumns = [
            ["Inprogress"],
            ["Completed"],
            ["Pending"],
            ["Alerts"],
            ["Missed"]
          ];
          var fleetCatagory = [];
          var fleetTooltipCategories = [];
          for (var i = 0; i < rs.length; i++) {
            fleetCatagory.push("Pair#" + rs[i].id);
            fleetTooltipCategories.push(
              "Pair#" +
                rs[i].id +
                ": " +
                rs[i].mev_name +
                " - " +
                rs[i].field_operator_name
            );

            fleetColumns[0].push(rs[i].inprogress_count);
            fleetColumns[1].push(rs[i].completed_count);
            fleetColumns[2].push(rs[i].pending_count);
            fleetColumns[3].push(rs[i].alert_count);
            fleetColumns[4].push(rs[i].missed_count);
          }
          fleetBar(fleetColumns, fleetCatagory, fleetTooltipCategories);

          var responseColumns = [["Assign jobs"]];
          var responseCatagory = [];
          var responseTooltipCategories = [];

          for (var i = 0; i < rs.length; i++) {
            if (rs[i].urgent_job_count > 0) {
              responseCatagory.push("Pair#" + rs[i].id);
              responseTooltipCategories.push(
                "Pair#" +
                  rs[i].id +
                  ": " +
                  rs[i].mev_name +
                  " - " +
                  rs[i].field_operator_name
              );
              responseColumns[0].push(rs[i].urgent_job_count);
            }
          }
          responseBars(
            responseColumns,
            responseCatagory,
            responseTooltipCategories
          );
        });
    }

    function refreshResponseGuage() {
      svc
        .getAverageResponseTime({
          date: moment().format("YYYY-MM-DD")
        })
        .then(function(rs) {
          vm.urgentJobCount = rs.urgent_job_count;
          var columns = [["Response Time", rs.avg_response_time]];
          responseGuageChart.load({
            columns: columns
          });
        });
    }

    function refreshAlertCount() {
      svc
        .getAlertCounts({
          date: moment().format("YYYY-MM-DD")
        })
        .then(function(rs) {
          vm.alert = {
            distance: (rs.total_distance || 0) / 1000,
            duration: (rs.total_duration || 0) / 60,
            idle: rs.idling,
            overSpeed: rs.over_speeding,
            faulty: rs.faulty_equipment,
            emergency: rs.emergency,
            engineOnOff: Number(rs.engine_on) + Number(rs.engine_off),
            maintenance: rs.maintenance,
            outOfRange: rs.out_of_range
          };
        });
    }

    function refreashHeatMap() {
      svc
        .getUrgentJobsLatLong({
          date: moment().format("YYYY-MM-DD")
        })
        .then(function(rs) {
          heatmapLayer
            .getSource()
            .getFeatures()
            .forEach(function(feature) {
              heatmapLayer.getSource().removeFeature(feature);
              $timeout(function() {}, 10);
            });
          for (var i = 0, lengthi = rs.length; i < lengthi; i++) {
            if (cmnSvc.isValidLonLat(rs[i].lng, rs[i].lat)) {
              heatmapLayer.getSource().addFeature(
                new ol.Feature({
                  geometry: new ol.geom.Point(
                    ol.proj.transform(
                      cmnSvc.convertToLongLatArray(rs[i].lng, rs[i].lat),
                      "EPSG:4326",
                      "EPSG:3414"
                    )
                  )
                })
              );
            }
          }
        });
    }

    function refreshCharts() {
      refreshOverviewDonutAndInprogressDonut();
      refreshScheduleBar();
      refreshFleetBarAndResponseBars();
      refreshResponseGuage();
      refreshAlertCount();
      refreashHeatMap();
    }

    function init() {
      initCharts();
      refreshCharts();
      evntSvc.on_pageContentChange($scope, function(data) {
        if (
          data.type == "job" ||
          data.type == "pair" ||
          data.type == "alert" ||
          data.type == "job_list"
        ) {
          $timeout(function() {
            refreshCharts();
          });
        }
      });
    }

    init();
  }
})();
