/**
 * @ngdoc directive
 * @name tsMap
 * @module directives
 *
 * @requires commonService
 * @requires rootService
 * @requires tsMapService
 * @requires configHelper
 * @requires $interval
 * @requires $timeout
 * @requires translationHelper
 * @requires $translate
 * @requires eventsService
 * @requires ModalFactory
 * @requires sessionService
 * @requires $http
 *
 * @restrict E
 * @scope
 * @param {Object} mapData Data object containing the details of the resources which are to be shown in the map
 *
 * @description
 * Directive definition for tsMap.
 * Supports display of custom ERP2 map with multiple layers and live refresh of tracking & job progress information.
 **/

(function() {
  "use strict";

  angular.module("directives").directive("tsMap", tsMap);

  tsMap.$inject = [
    "commonService",
    "rootService",
    "tsMapService",
    "configHelper",
    "$interval",
    "$timeout",
    "translationHelper",
    "$translate",
    "eventsService",
    "ModalFactory",
    "sessionService",
    "$http"
  ];

  /**
   * @ngdoc method
   * @name tsMap#tsMap
   *
   * @param {service} commonService Contains common utility service functions.
   * @param {service} rootService Contains service functions that facilitate interaction for overall the application
   * @param {service} tsMapService Contains service functions that facilitate API interactions for tsMap directive
   * @param {service} configHelper Contains the configuration related to static data required for map like location types and job statuses
   * @param {service} $interval AngularJS's wrapper for window.setInterval
   * @param {Object} $timeout Built in service by Angular to provide setTimeout support
   * @param {service} translationHelper Contains service functions that facilitate translation of labels accross the application
   * @param {Object} $translate Built in service by Angular to provide language support
   * @param {service} eventsService Contains service functions that facilitate API interactions related to events
   * @param {Service} ModalFactory Service from Foundation-for-Apps that provides modal functionalities
   * @param {service} sessionService Contains service functions that facilitate API interactions related to sessions
   * @param {service} $http Built in service by Angular to provide http calls
   *
   * @description
   * Defines the element directive `tsMap` to support display of map with multiple layers and live refresh of tracking & job progress information
   *
   * @returns {Object} Object containing the directive definition for tsMap
   */
  function tsMap(
    commonService,
    rootService,
    tsMapService,
    configHelper,
    $interval,
    $timeout,
    translationHelper,
    $translate,
    eventsService,
    ModalFactory,
    sessionService,
    $http
  ) {
    return {
      restrict: "E",
      scope: {
        mode: "@",
        mapData: "=",
        showRoute: "=?",
        showTrack: "=?"
      },
      templateUrl: "views/directives/map/map.directive.html",
      link: function(scope) {
        scope.showFeatursDetails = showFeatursDetails;
        scope.newJobOnLocation = newJobOnLocation;
        /* ======================================== Constants ==================================================== */
        const REFRESH_INTERVAL = 60000; // In milliseconds
        const CLUSTER_DISTANCE = 40;

        /* ======================================== Var ===================================================== */
        var refreshIntervalPromise;
        var getLocationsPromise;
        var getFEEPromise;
        var getJobsPromise;
        var getSpecialEventsPromise;
        var getPairsPromise;
        var getTrackDataPromise;
        var getRouteDataPromise = [];
        var getCurrentPositionsPromise;
        var getZonesPromise;

        scope.readyForNextCall = false;
        scope.baseLayerMode = "day";

        var contextMenuId = "#contextMenuContainer";
        var map, panControl, layersPanelControl, currentZoom;
        var mapElt = document.getElementById("map");
        var currentPositionIntervalPromise;
        var jobAlertIntervalPromise;
        var createJobModal;
        var currentLangObj = translationHelper.getTranslationType(
          $translate.use()
        );
        var colorIndex = [];
        var colorArr = [
          "#4cbd8b",
          "#F7696B",
          "#ffba13",
          "#5FC3F4",
          "#CF49C5",
          "#F0B75B",
          "#5FC3F4"
        ];
        var styleCache = {};
        var locationClusterStyle = function(feature) {
          var size = feature.get("features").length;
          if (size == 1) {
            return feature.get("features")[0].get("oldStyle");
          }
          var style = styleCache["locations" + size];
          if (!style) {
            style = new ol.style.Style({
              image: new ol.style.Circle({
                radius: 20,
                stroke: new ol.style.Stroke({
                  color: "#fff"
                }),
                fill: new ol.style.Fill({
                  color: "rgba(0,103,208," + (0.3 + 0.7 / (100 / size)) + ")"
                })
              }),
              text: new ol.style.Text({
                text: size.toString(),
                font: "14px sans-serif",
                fill: new ol.style.Fill({
                  color: "rgb(0,0,0)"
                }),
                stroke: new ol.style.Stroke({
                  color: "rgb(255,255,255)",
                  width: 3
                })
              })
            });
            styleCache["locations" + size] = style;
          }
          return [style];
        };
        var jobClusterStyle = function(feature) {
          var size = feature.get("features").length;
          if (size == 1) {
            return feature.get("features")[0].get("oldStyle");
          }
          var style = styleCache["jobs" + size];
          if (!style) {
            style = new ol.style.Style({
              image: new ol.style.Circle({
                radius: 15,
                stroke: new ol.style.Stroke({
                  color: "rgba(132,78,35,1)",
                  width: 3
                }),
                fill: new ol.style.Fill({
                  color: "rgba(132,78,35," + (0.5 + 0.5 / (100 / size)) + ")"
                })
              }),
              text: new ol.style.Text({
                text: size.toString(),
                font: "14px sans-serif",
                fill: new ol.style.Fill({
                  color: "rgb(0,0,0)"
                }),
                stroke: new ol.style.Stroke({
                  color: "rgb(255,255,255)",
                  width: 3
                })
              })
            });
            styleCache["jobs" + size] = style;
          }
          return [style];
        };
        var mapBaseLayer = new ol.layer.Tile({
          source: commonService.getMapBaseLayer(scope.baseLayerMode),
          projection: commonService.projection3414
        });
        var layerPanels = {
          locationsLayerPanel: {
            layerName: "enforcement locations",
            layers: {
              location: new ol.layer.AnimatedCluster({
                source: new ol.source.Cluster({
                  distance: CLUSTER_DISTANCE,
                  source: new ol.source.Vector()
                }),
                animationDuration: 700,
                style: locationClusterStyle
              }),
              depot: new ol.layer.Vector({
                source: new ol.source.Vector()
              })
            },
            optionsName: "locations",
            options: [
              {
                val: "all",
                label: "all",
                isSelected: true
              }
            ],
            className: "locationsLayerPanel",
            active: true
          },
          fEELayerPanel: {
            layerName: "fEE",
            layer: new ol.layer.Vector({
              source: new ol.source.Vector()
            }),
            optionsName: "fEE",
            options: [
              {
                val: "all",
                label: "all",
                isSelected: true
              }
            ],
            className: "fEELayerPanel",
            active: true
          },
          zoneLayerPanel: {
            layerName: "zones",
            layer: new ol.layer.Vector({
              source: new ol.source.Vector()
            }),
            optionsName: "zone",
            options: [
              {
                val: "all",
                label: "all",
                isSelected: true
              }
            ],
            className: "zoneLayerPanel",
            active: true
          },
          specialEventsLayerPanel: {
            layerName: "special events",
            layer: new ol.layer.Vector({
              source: new ol.source.Vector()
            }),
            optionsName: "specialEvents",
            options: [
              {
                val: "all",
                label: "all",
                isSelected: true
              }
            ],
            className: "specialEventsLayerPanel",
            active: true
          },
          jobsLayerPanel: {
            layerName: "jobs",
            layers: {
              job: new ol.layer.AnimatedCluster({
                source: new ol.source.Cluster({
                  distance: CLUSTER_DISTANCE,
                  source: new ol.source.Vector()
                }),
                style: jobClusterStyle
              }),
              jobAlert: new ol.layer.Vector({
                source: new ol.source.Vector()
              })
            },
            optionsName: "jobs",
            options: [
              {
                val: "all",
                label: "all",
                isSelected: true
              }
            ],
            className: "jobsLayerPanel",
            active: true
          },
          assetsLayerPanel: {
            layerName: "assets",
            layer: new ol.layer.Vector({
              source: new ol.source.Vector()
            }),
            optionsName: "assets",
            options: [
              {
                val: "all",
                label: "all",
                isSelected: true
              }
            ],
            className: "assetsLayerPanel",
            active: true
          }
        };

        var jobsLayerVectorJob = layerPanels.jobsLayerPanel.layers.job
          .getSource()
          .getSource();
        var jobsLayerVectorJobAlert = layerPanels.jobsLayerPanel.layers.jobAlert.getSource();
        var jobsLayerVectorFeature = [];
        var locationsLayerVectorLocation = layerPanels.locationsLayerPanel.layers.location
          .getSource()
          .getSource();
        var locationsLayerVectorDepot = layerPanels.locationsLayerPanel.layers.depot.getSource();
        var locationsLayerVectorFeature = [];
        var fEELayerVector = layerPanels.fEELayerPanel.layer.getSource();
        var fEELayerVectorFeature = [];
        var zoneVector = layerPanels.zoneLayerPanel.layer.getSource();
        var zoneVectorFeature = [];
        var specialEventsVector = layerPanels.specialEventsLayerPanel.layer.getSource();
        var specialEventsVectorFeature = [];
        var assetsLayerVector = layerPanels.assetsLayerPanel.layer.getSource();
        var assetsLayerVectorFeature = [];

        var locationStyle = function(type, ownership) {
          if (
            !(ownership == "HDB" || ownership == "LTA" || ownership == "URA")
          ) {
            ownership = "URA";
          }
          var x;
          if (type == "H") {
            //"Hot Spot"
            x = new ol.style.Style({
              image: new ol.style.Icon({
                src: SDMS.basePath + "/ng-assets/mapIcons/hotspot.svg",
                anchor: [0.5, 0.5],
                imgSize: [24, 24]
              })
            });
          } else if (type == "B") {
            //"Base / Depot"
            x = new ol.style.Style({
              image: new ol.style.Icon({
                src: SDMS.basePath + "/ng-assets/mapIcons/depot.svg",
                anchor: [0.5, 0.5],
                imgSize: [24, 24]
              })
            });
          } else if (type == "R") {
            //"Road"
            x = new ol.style.Style({
              image: new ol.style.Icon({
                src: SDMS.basePath + "/ng-assets/mapIcons/misc.svg",
                anchor: [0.5, 0.5],
                imgSize: [24, 24]
              })
            });
          } else if (type == "M") {
            //"Misc. locations"
            x = new ol.style.Style({
              image: new ol.style.Icon({
                src: SDMS.basePath + "/ng-assets/mapIcons/misc.svg",
                anchor: [0.5, 0.5],
                imgSize: [24, 24]
              })
            });
          } else if (type == "O") {
            //"Off Road Car Park"
            x = new ol.style.Style({
              image: new ol.style.Icon({
                src:
                  SDMS.basePath +
                  "/ng-assets/mapIcons/parking" +
                  ownership +
                  ".svg",
                anchor: [0.5, 0.5],
                imgSize: [24, 24]
              })
            });
          } else if (type == "S") {
            //"Road Side Car Park"
            x = new ol.style.Style({
              image: new ol.style.Icon({
                src:
                  SDMS.basePath +
                  "/ng-assets/mapIcons/parking" +
                  ownership +
                  ".svg",
                anchor: [0.5, 0.5],
                imgSize: [24, 24]
              })
            });
          } else {
            x = new ol.style.Style({
              image: new ol.style.Icon({
                src: SDMS.basePath + "/ng-assets/mapIcons/misc.svg",
                anchor: [0.25, 0.35],
                imgSize: [24, 24]
              })
            });
          }
          return x;
        };

        var joblocationStyle = new ol.style.Style({
          image: new ol.style.Icon({
            src: SDMS.basePath + "/ng-assets/mapIcons/job.svg",
            anchor: [0.4, 0.5],
            imgSize: [30, 24]
          })
        });

        var jobStyle = function(status) {
          status = status.toLowerCase();
          if (!configHelper.statusCode.hasOwnProperty(status)) {
            status = "";
          } else {
            status = "_" + status;
          }

          var x = new ol.style.Style({
            image: new ol.style.Icon({
              src: SDMS.basePath + "/ng-assets/mapIcons/job" + status + ".svg",
              anchor: [0.4, 0.5],
              imgSize: [30, 24]
            })
          });
          return x;
        };

        var positionStyle = function(type, status, colorIndex) {
          if (
            !(status == "1" || status == "2" || status == "3" || status == "4")
          ) {
            status = "";
          }
          var x;
          if (type == "pair") {
            x = new ol.style.Style({
              image: new ol.style.Icon({
                src:
                  SDMS.basePath + "/ng-assets/mapIcons/mev" + status + ".svg",
                anchor: [0.5, 0.5],
                imgSize: [24, 24]
              })
            });
          } else if (type == "eht") {
            x = new ol.style.Style({
              image: new ol.style.Icon({
                src:
                  SDMS.basePath + "/ng-assets/mapIcons/eht" + status + ".svg",
                anchor: [0.5, 0.5],
                imgSize: [24, 24]
              })
            });
          } else if (type == "mev") {
            x = new ol.style.Style({
              image: new ol.style.Icon({
                src:
                  SDMS.basePath + "/ng-assets/mapIcons/mev" + status + ".svg",
                anchor: [0.5, 0.5],
                imgSize: [24, 24]
              })
            });
          } else {
            x = new ol.style.Style({
              image: new ol.style.Icon({
                src:
                  SDMS.basePath + "/ng-assets/mapIcons/icon-checked-circle.svg",
                anchor: [0.5, 0.5],
                imgSize: [24, 24]
              })
            });
          }
          return x;
        };

        var positionStyleBearing = function(bearing, colorIndex) {
          var x;
          x = new ol.style.Style({
            image: new ol.style.Icon({
              color: colorArr[colorIndex],
              scale: 0.5,
              opacity: 1,
              anchor: [0.5, 0.33],
              rotation: (Number(bearing) + 180) * 0.01745329251,
              crossOrigin: "anonymous",
              src: SDMS.basePath + "/ng-assets/mapIcons/icon-bearing.png" //need to set proper svg,
            })
          });
          return x;
        };

        var trackStyle = function(type, colorIndex, alertType) {
          var x;
          if (type == "latLon") {
            x = new ol.style.Style({
              image: new ol.style.Icon({
                color: colorArr[colorIndex],
                scale: 0.5,
                opacity: 0.6,
                anchor: [0.5, 0.5],
                crossOrigin: "anonymous",
                src: SDMS.basePath + "/ng-assets/mapIcons/dot.png" //need to set proper svg
              })
            });
          } else if (type == "alert") {
            x = new ol.style.Style({
              image: new ol.style.Icon({
                src:
                  SDMS.basePath +
                  "/ng-assets/mapIcons/alertIcons/" +
                  cmnSvc.getAlertIcon(alertType) +
                  ".svg",
                anchor: [0.5, 0.5],
                imgSize: [24, 24]
              })
            });
          } else if (type == "jobAlert") {
            x = new ol.style.Style({
              image: new ol.style.Icon({
                src:
                  SDMS.basePath +
                  "/ng-assets/mapIcons/alertIcons/" +
                  cmnSvc.getAlertIcon(alertType) +
                  ".svg",
                anchor: [0.5, 0.5],
                imgSize: [20, 20]
              })
            });
          } else {
            x = new ol.style.Style({
              image: new ol.style.Icon({
                color: colorArr[colorIndex],
                scale: 0.5,
                opacity: 0.6,
                anchor: [0.5, 0.5],
                crossOrigin: "anonymous",
                src: SDMS.basePath + "/ng-assets/mapIcons/dot.png" //need to set proper svg
              })
            });
          }
          return x;
        };

        var routeStyle = new ol.style.Style({
          image: new ol.style.Icon({
            color: "#8161c9",
            scale: 0.5,
            opacity: 0.6,
            anchor: [0.5, 0.5],
            crossOrigin: "anonymous",
            src: SDMS.basePath + "/ng-assets/mapIcons/dot.png" //need to set proper svg
          })
        });

        var routeStartStyle = function(type) {
          var x;
          if (type == "B") {
            x = new ol.style.Style({
              image: new ol.style.Icon({
                anchor: [0.5, 0.5],
                imgSize: [24, 24],
                src: SDMS.basePath + "/ng-assets/mapIcons/depot.svg" //need to set proper svg
              })
            });
          } else {
            x = new ol.style.Style({
              image: new ol.style.Icon({
                anchor: [0.5, 0.5],
                imgSize: [24, 24],
                src: SDMS.basePath + "/ng-assets/mapIcons/job_previous.svg" //need to set proper svg
              })
            });
          }
          return x;
        };

        var routeLineStyle = function(colorIndex) {
          var x;
          x = new ol.style.Style({
            stroke: new ol.style.Stroke({
              color: colorArr[colorIndex],
              width: 2
            })
          });
          return x;
        };

        var routeLineStyleBorder = function() {
          var x;
          x = new ol.style.Style({
            stroke: new ol.style.Stroke({
              color: "#000000",
              width: 4
            })
          });
          return x;
        };

        var specialEventStyle = new ol.style.Style({
          fill: new ol.style.Fill({
            color: "rgba(47, 47, 47, 0.53)"
          }),
          stroke: new ol.style.Stroke({
            color: "#0080ff",
            width: 2
          })
        });

        var zoneLineStyle = function(colorIndex) {
          var x;

          x = new ol.style.Style({
            fill: new ol.style.Fill({
              color: "rgba(47, 47, 47, 0.53)"
            }),
            stroke: new ol.style.Stroke({
              color: "#20c760",
              width: 2
            })
          });

          return x;
        };

        var feeStyle = function(type) {
          var x;
          if (type == "res") {
            x = new ol.style.Style({
              image: new ol.style.Icon({
                src: SDMS.basePath + "/ng-assets/mapIcons/res2.svg",
                anchor: [0.25, 0.35],
                imgSize: [24, 24]
              })
            });
          } else if (type == "pes") {
            x = new ol.style.Style({
              image: new ol.style.Icon({
                src: SDMS.basePath + "/ng-assets/mapIcons/pes2.svg",
                anchor: [0.25, 0.35],
                imgSize: [24, 24]
              })
            });
          } else {
            x = new ol.style.Style({
              image: ""
            });
          }
          return x;
        };

        var blankImgStyle = new ol.style.Style({
          image: ""
        });

        var overlay = new ol.Overlay({
          element: document.getElementById("tooltip"),
          positioning: "bottom-left"
        });

        var overlayPopup = new ol.Overlay({
          element: document.getElementById("mapPopup"),
          positioning: "bottom-left"
        });

        scope.permissions = {
          jobCreate: sessionService.userData.permissions["manual_job_creation"]
        };

        var apiList = [
          "/api/v1/fee",
          "/api/v1/jobs",
          "/api/v1/special_events",
          "/api/v1/zones",
          "/api/v1/pairs",
          "/api/v1/tracks",
          "/api/v1/routes/pairs",
          "/api/v1/current_positions/multiple_assets"
        ];
        /* ======================================== Services =============================================== */
        var svc = tsMapService;
        var cmnSvc = commonService;
        var rootSvc = rootService;
        scope.rootSvc = rootService;
        var evntSvc = eventsService;

        /* ======================================== Public Methods ========================================= */

        /* ======================================== Private Methods ========================================= */
        /**
         * @private
         * @ngdoc method
         * @name tsMap#initLayersPanelControl
         *
         * @description
         * Defines layer panel control for map.
         * Allows toggling of layers display.
         */
        function initLayersPanelControl() {
          layersPanelControl = function(opt_options) {
            var options = opt_options || {};
            var layersPanelControlContainerDivElt = document.createElement(
              "div"
            );
            layersPanelControlContainerDivElt.className =
              "layersPanelControlContainer flexAcross";
            mapElt.appendChild(layersPanelControlContainerDivElt);
            ol.control.Control.call(this, {
              element: layersPanelControlContainerDivElt,
              target: options.target
            });
          };
          ol.inherits(layersPanelControl, ol.control.Control);

          layersPanelControl.prototype.initLayerPanelsDOM = function() {
            for (var i in layerPanels) {
              if (layerPanels[i].active) {
                var layerPanelDivElt = document.createElement("div");
                layerPanelDivElt.layerName = layerPanels[i].layerName;
                layerPanelDivElt.optionsListToggleState = false;
                layerPanelDivElt.className =
                  layerPanels[i].className + " layerPanel clickable closed";
                var layerPanelSpanElt = document.createElement("span");
                layerPanelSpanElt.className = "layerPanelLbl";
                layerPanelSpanElt.innerHTML = layerPanels[i].layerName;
                layerPanelDivElt.appendChild(layerPanelSpanElt);

                var optionsDropdownContainerDivElt = document.createElement(
                  "div"
                );
                optionsDropdownContainerDivElt.className =
                  "optionsDropdownContainer flexDown";
                for (
                  var j = 0, lengthj = layerPanels[i].options.length;
                  j < lengthj;
                  j++
                ) {
                  var optionContainerDivElt = document.createElement("div");
                  optionContainerDivElt.className =
                    "optionContainer flexAcross";

                  var optionInputElt = document.createElement("input");
                  optionInputElt.type = "checkbox";
                  optionInputElt.name = layerPanels[i].className + "Val";
                  optionInputElt.value = layerPanels[i].options[j].val;
                  if (layerPanels[i].options[j].isSelected == true) {
                    optionInputElt.checked = true;
                  }

                  var optionSpanElt = document.createElement("span");
                  optionSpanElt.innerHTML = layerPanels[i].options[j].label;

                  optionContainerDivElt.appendChild(optionInputElt);
                  optionContainerDivElt.appendChild(optionSpanElt);
                  optionsDropdownContainerDivElt.appendChild(
                    optionContainerDivElt
                  );
                  optionContainerDivElt.addEventListener(
                    "click",
                    this.handleOptionToggle,
                    false
                  );
                }

                layerPanelDivElt.appendChild(optionsDropdownContainerDivElt);
                var layersPanelControlContainerDivElt = document.getElementsByClassName(
                  "layersPanelControlContainer"
                )[0];
                layersPanelControlContainerDivElt.appendChild(layerPanelDivElt);
                layerPanelDivElt.addEventListener(
                  "click",
                  this.handleLayerPanelToggle,
                  false
                );
              }
            }
          };

          layersPanelControl.prototype.handleLayerPanelToggle = function(e) {
            var srcElement;
            if (e.target.tagName == "SPAN") {
              srcElement = e.target.parentElement;
            } else {
              srcElement = e.target;
            }

            for (var i in layerPanels) {
              if (srcElement.layerName == layerPanels[i].layerName) {
                srcElement.optionsListToggleState = !srcElement.optionsListToggleState;
                srcElement.classList.remove("open");
                srcElement.classList.remove("closed");
                if (srcElement.optionsListToggleState == true) {
                  srcElement.className += " open";
                } else {
                  srcElement.className += " closed";
                }
              }
            }
          };

          layersPanelControl.prototype.handleOptionToggle = function(e) {
            var srcElement, optionInputElt, optionSpanElt;
            if (e.target.tagName == "INPUT" || e.target.tagName == "SPAN") {
              srcElement = e.target.parentElement;
            } else {
              srcElement = e.target;
            }
            optionInputElt = srcElement.children[0];
            optionSpanElt = srcElement.children[1];

            var layerPanelId;
            var VectorFeature;
            var VectorLayer;
            if (optionInputElt.name == "locationsLayerPanelVal") {
              layerPanelId = "locationsLayerPanel";
              VectorFeature = locationsLayerVectorFeature;
              VectorLayer = [
                [
                  "location",
                  layerPanels[layerPanelId].layers.location
                    .getSource()
                    .getSource()
                ],
                ["depot", layerPanels[layerPanelId].layers.depot.getSource()]
              ];
            } else if (optionInputElt.name == "fEELayerPanelVal") {
              layerPanelId = "fEELayerPanel";
              VectorFeature = fEELayerVectorFeature;
              VectorLayer = layerPanels[layerPanelId].layer.getSource();
            } else if (optionInputElt.name == "specialEventsLayerPanelVal") {
              layerPanelId = "specialEventsLayerPanel";
              VectorFeature = specialEventsVectorFeature;
              VectorLayer = layerPanels[layerPanelId].layer.getSource();
            } else if (optionInputElt.name == "jobsLayerPanelVal") {
              layerPanelId = "jobsLayerPanel";
              VectorFeature = jobsLayerVectorFeature;
              VectorLayer = [
                [
                  "job",
                  layerPanels[layerPanelId].layers.job.getSource().getSource()
                ],
                [
                  "jobAlert",
                  layerPanels[layerPanelId].layers.jobAlert.getSource()
                ]
              ];
            } else if (optionInputElt.name == "assetsLayerPanelVal") {
              layerPanelId = "assetsLayerPanel";
              VectorFeature = assetsLayerVectorFeature;
              VectorLayer = layerPanels[layerPanelId].layer.getSource();
            } else if (optionInputElt.name == "zoneLayerPanelVal") {
              layerPanelId = "zoneLayerPanel";
              VectorFeature = zoneVectorFeature;
              VectorLayer = layerPanels[layerPanelId].layer.getSource();
            }
            var layerPanel = layerPanels[layerPanelId];
            if (!cmnSvc.isObjPresent(layerPanel)) {
              return;
            }

            if (
              optionSpanElt.innerHTML == layerPanel.options[0].label &&
              optionInputElt.value == layerPanel.options[0].val
            ) {
              var optionContainerEltsList = document
                .getElementsByClassName(layerPanel.className)[0]
                .getElementsByClassName("optionContainer");
              if (layerPanel.options[0].isSelected == true) {
                for (
                  var i = 0, lengthi = layerPanel.options.length;
                  i < lengthi;
                  i++
                ) {
                  layerPanel.options[i].isSelected = false;
                  layerPanel.options[0].isSelected = false; //remove select all
                }
                for (
                  var i = 0, lengthi = optionContainerEltsList.length;
                  i < lengthi;
                  i++
                ) {
                  optionContainerEltsList[i].children[0].checked = false;
                }
                if (Array.isArray(VectorLayer)) {
                  VectorLayer.forEach(function(elem) {
                    elem[1].clear();
                  });
                } else {
                  VectorLayer.clear();
                }
                for (
                  var i = 0, lengthi = VectorFeature.length;
                  i < lengthi;
                  i++
                ) {
                  VectorFeature[i].set("toggleShow", false);
                }
              } else {
                for (
                  var i = 0, lengthi = layerPanel.options.length;
                  i < lengthi;
                  i++
                ) {
                  layerPanel.options[i].isSelected = true;
                }
                for (
                  var i = 0, lengthi = optionContainerEltsList.length;
                  i < lengthi;
                  i++
                ) {
                  optionContainerEltsList[i].children[0].checked = true;
                }
                for (var k in VectorFeature) {
                  VectorFeature[k].set("toggleShow", true);
                }
                if (Array.isArray(VectorLayer)) {
                  VectorLayer.forEach(function(elem) {
                    elem[1].clear();
                    elem[1].addFeatures(
                      filterToggleShow(VectorFeature, elem[0])
                    );
                  });
                } else {
                  VectorLayer.clear();
                  VectorLayer.addFeatures(VectorFeature);
                }
              }
            } else {
              var allckecked = true; //select all
              for (
                var i = 1, lengthi = layerPanel.options.length;
                i < lengthi;
                i++
              ) {
                if (
                  optionSpanElt.innerHTML == layerPanel.options[i].label &&
                  optionInputElt.value == layerPanel.options[i].val
                ) {
                  layerPanel.options[i].isSelected = !layerPanel.options[i]
                    .isSelected;

                  if (layerPanel.options[i].isSelected == true) {
                    optionInputElt.checked = true;
                  } else {
                    optionInputElt.checked = false;
                    srcElement.parentElement.children[0].children[0].checked = false; //remove select all
                    layerPanel.options[0].isSelected = false;
                  }

                  for (var k in VectorFeature) {
                    if (
                      VectorFeature[k].get("toggleId") == optionInputElt.value
                    ) {
                      VectorFeature[k].set(
                        "toggleShow",
                        optionInputElt.checked
                      );
                    }
                  }
                  if (Array.isArray(VectorLayer)) {
                    VectorLayer.forEach(function(elem) {
                      elem[1].clear();
                      elem[1].addFeatures(
                        filterToggleShow(VectorFeature, elem[0])
                      );
                    });
                  } else {
                    VectorLayer.clear();
                    VectorLayer.addFeatures(filterToggleShow(VectorFeature));
                  }
                }

                if (i != 0 && !layerPanel.options[i].isSelected) {
                  allckecked = false;
                }
              }
              if (allckecked) {
                srcElement.parentElement.children[0].children[0].checked = true;
                layerPanel.options[0].isSelected = true;
              }
            }
          };

          layersPanelControl.prototype.updateLayerPanelOptions = function(
            layerPanelId,
            updatedOptions
          ) {
            try {
              var layerPanelDivElt = document.getElementsByClassName(
                layerPanels[layerPanelId].className
              )[0];
              var optionsDropdownContainerDivElt = layerPanelDivElt.getElementsByClassName(
                "optionsDropdownContainer"
              )[0];

              $(optionsDropdownContainerDivElt)
                .children()
                .not(":first")
                .remove();
              var temporaryOptions = layerPanels[layerPanelId].options.slice();
              layerPanels[layerPanelId].options.splice(
                1,
                layerPanels[layerPanelId].options.length - 1
              );

              for (
                var i = 0, lengthi = updatedOptions.length;
                i < lengthi;
                i++
              ) {
                layerPanels[layerPanelId].options.push(updatedOptions[i]);

                var optionContainerDivElt = document.createElement("div");
                optionContainerDivElt.className = "optionContainer flexAcross";

                var optionInputElt = document.createElement("input");
                optionInputElt.type = "checkbox";
                optionInputElt.name =
                  layerPanels[layerPanelId].className + "Val";
                optionInputElt.value = updatedOptions[i].val;
                if (updatedOptions[i].isSelected == true) {
                  optionInputElt.checked = true;
                }

                for (var j = 0; j < temporaryOptions.length; j++) {
                  if (updatedOptions[i].val == temporaryOptions[j].val) {
                    updatedOptions[i].isSelected =
                      temporaryOptions[j].isSelected;
                    optionInputElt.checked = temporaryOptions[j].isSelected;
                  }
                }

                var optionSpanElt = document.createElement("span");

                // This is used to display the eep carpark into 'EEP Carpark'
                // Forcefully updated the text as this is capitalize by css
                if (updatedOptions[i].label == 'eep carpark') {
                  optionSpanElt.innerHTML = currentLangObj.ENFORCEMENT_LOCATIONS.EEP_CARPARK_DISPLAY_TEXT;
                  updatedOptions[i].label = currentLangObj.ENFORCEMENT_LOCATIONS.EEP_CARPARK_DISPLAY_TEXT;
                } else {
                  optionSpanElt.innerHTML = updatedOptions[i].label;
                }
                
                optionContainerDivElt.appendChild(optionInputElt);
                optionContainerDivElt.appendChild(optionSpanElt);
                optionsDropdownContainerDivElt.appendChild(
                  optionContainerDivElt
                );
                optionContainerDivElt.addEventListener(
                  "click",
                  this.handleOptionToggle,
                  false
                );
              }
            } catch (e) {}
          };
        }

        /**
         * @private
         * @ngdoc method
         * @name tsMap#initBaseMap
         *
         * @description
         * Initializes base map using custom ERP2 tile package and sets map view properties like center, zoom leve, etc.
         */
        function initBaseMap() {
          initLayersPanelControl();
          map = new ol.Map({
            target: "map",
            layers: [
              mapBaseLayer,
              layerPanels.zoneLayerPanel.layer,
              layerPanels.specialEventsLayerPanel.layer,
              layerPanels.assetsLayerPanel.layer,
              layerPanels.locationsLayerPanel.layers.location,
              layerPanels.locationsLayerPanel.layers.depot,
              layerPanels.fEELayerPanel.layer,
              layerPanels.jobsLayerPanel.layers.job,
              layerPanels.jobsLayerPanel.layers.jobAlert
            ],
            view: new ol.View({
              projection: cmnSvc.projection3414,
              center: ol.proj.transform(
                [103.828733, 1.344011],
                "EPSG:4326",
                "EPSG:3414"
              ),
              resolutions: configHelper.map.resolutions,
              zoom: 0,
              minZoom: configHelper.map.minZoom,
              maxZoom: configHelper.map.maxZoom
            }),
            controls: ol.control
              .defaults({
                attribution: false
              })
              .extend([
                new ol.control.ZoomSlider(),
                new layersPanelControl(),
                new ol.control.ScaleLine(),
                new ol.control.OverviewMap({
                    view: new ol.View({
                        projection: cmnSvc.projection3414
                    }),
                    layers: [
                    new ol.layer.Tile({
                        source: cmnSvc.getMapBaseLayer(scope.baseLayerMode)
                    })
                  ]
                }),
                new ol.control.MousePosition({
                  coordinateFormat: ol.coordinate.createStringXY(4),
                  projection: "EPSG:4326"
                })
              ])
          });
          currentZoom = map.getView().getZoom();
          map.on("moveend", function() {
            if (currentZoom != map.getView().getZoom()) {
              currentZoom = map.getView().getZoom();
              overlayPopup.getElement().style.display = "none";
              overlay.getElement().style.display = "none";
            }
          });
          initTooltip();
          initContextMenu();
          showHideMenu();
          initFeatureClickEvent();
          map.getControls().forEach(function(control) {
            if (control.initLayerPanelsDOM) {
              control.initLayerPanelsDOM();
            }
          });

          map
            .getView()
            .fit(map.getView().calculateExtent(map.getSize()), map.getSize());
          //Iniializes the context menu
          function initContextMenu() {
            $(".contextMenuContainer").bind("contextmenu", function(e) {
              return false;
            });
            map.getViewport().addEventListener("contextmenu", function(e) {
              e.preventDefault();
              var pixel = [e.layerX, e.layerY];
              scope.lonlat = ol.proj.transform(
                map.getCoordinateFromPixel(pixel),
                "EPSG:3414",
                "EPSG:4326"
              );
              scope.features = [];
              var showMenuFlag = false;
              map.forEachFeatureAtPixel(pixel, function(featureAtPixel) {
                if (
                  featureAtPixel &&
                  featureAtPixel.get("features") &&
                  featureAtPixel.get("features").length == 1
                ) {
                  featureAtPixel = featureAtPixel.get("features")[0];
                }
                if (
                  featureAtPixel.get("tooltip") != undefined &&
                  featureAtPixel.get("featureType") != undefined &&
                  featureAtPixel.get("toggleId") != undefined &&
                  featureAtPixel.get("id") != undefined
                ) {
                  if (featureAtPixel.get("featureType") == "location") {
                    showMenuFlag = true;
                  }
                  scope.features.push(featureAtPixel);
                }
              });

              if ($(contextMenuId).length > 0 && showMenuFlag) {
                if (scope.permissions.jobCreate) {
                  //If job create permission is not allowed, dont show the right click segment.
                  //Currently the right click section has only NEW JOB option, so we are hiding whole part.
                  showMenu();
                }
              }

              function showMenu() {
                $(contextMenuId).css("left", e.pageX);
                $(contextMenuId).css("top", e.pageY);
                $(contextMenuId).fadeIn(200, startFocusOut());
              }

              function startFocusOut() {
                $(document).on("click", function() {
                  $(contextMenuId).hide();
                  $(document).off("click");
                  $(".ol-overlaycontainer-stopevent").off("click");
                });
                $(".ol-overlaycontainer-stopevent").on("click", function() {
                  $(contextMenuId).hide();
                  $(document).off("click");
                  $(".ol-overlaycontainer-stopevent").off("click");
                });
              }
            });
          }

          //Intializes the tooltip component for the map to display details fo the feature being moused over
          function initTooltip() {
            overlay.setMap(map);
            map.on("pointermove", function(e) {
              var feature = map.forEachFeatureAtPixel(e.pixel, function(
                featureAtPixel
              ) {
                overlay.setPosition(e.coordinate);
                if (
                  featureAtPixel &&
                  featureAtPixel.get("features") &&
                  featureAtPixel.get("features").length == 1
                ) {
                  featureAtPixel = featureAtPixel.get("features")[0];
                }
                overlay.getElement().innerHTML =
                  '<div class="featuresDeatils" >' +
                  featureAtPixel.get("tooltip") +
                  "</div>";
                return featureAtPixel;
              });
              overlay.getElement().style.display =
                cmnSvc.isObjPresent(feature) &&
                cmnSvc.isObjPresent(feature.get("tooltip")) &&
                overlayPopup.getElement().style.display == "none"
                  ? ""
                  : "none";
              document.body.style.cursor = cmnSvc.isObjPresent(feature)
                ? "pointer"
                : "";
            });
          }

          //show hide panel menu option based on map mode
          function showHideMenu() {
            if (scope.mode == "default") {
            } else if (scope.mode == "job") {
              layerPanels["locationsLayerPanel"].active = false;
              layerPanels["fEELayerPanel"].active = false;
              layerPanels["zoneLayerPanel"].active = false;
              layerPanels["specialEventsLayerPanel"].active = false;
              layerPanels["jobsLayerPanel"].active = false;
              layerPanels["assetsLayerPanel"].active = false;
            } else if (scope.mode == "assetDetails") {
              layerPanels["locationsLayerPanel"].active = false;
              layerPanels["fEELayerPanel"].active = false;
              layerPanels["zoneLayerPanel"].active = false;
              layerPanels["assetsLayerPanel"].active = false;
            } else if (scope.mode == "location") {
              layerPanels["assetsLayerPanel"].active = false;
              layerPanels["zoneLayerPanel"].active = false;
              layerPanels["jobsLayerPanel"].active = false;
            }
          }

          //Intializes the click event on feature
          function initFeatureClickEvent() {
            overlayPopup.setMap(map);
            overlayPopup.getElement().style.display = "none";
            scope.hideTooltip = function() {
              overlayPopup.getElement().innerHTML = "";
              overlayPopup.getElement().style.display = "none";
            };
            map.on("singleclick", function(e) {
              overlay.getElement().style.display = "none";
              var pixel = e.pixel;
              scope.lonlat = ol.proj.transform(
                map.getCoordinateFromPixel(pixel),
                "EPSG:3414",
                "EPSG:4326"
              );
              scope.features = [];
              map.forEachFeatureAtPixel(pixel, function(featureAtPixel) {
                var featureArray = [];
                if (featureAtPixel && featureAtPixel.get("features")) {
                  featureArray = featureAtPixel.get("features");
                } else {
                  featureArray = [featureAtPixel];
                }
                for (var k in featureArray) {
                  var feature = featureArray[k];
                  if (
                    feature.get("tooltip") != undefined &&
                    feature.get("featureType") != undefined &&
                    feature.get("toggleId") != undefined &&
                    feature.get("id") != undefined
                  ) {
                    scope.features.push(feature);
                  }
                }
              });
              if (scope.features.length > 0) {
                showFeatursDetails(e.coordinate);
              }
            });
          }

          $timeout(function() {
            map.updateSize();
          }, 200);
        }

        /*
         * @private
         * @ngdoc method
         * @name tsMap#populateLocationsLayerPanelOptions
         *
         * @description
         * Populates locations layer panel control with types of enforcement locations list stored in configHelper
         */
        function populateLocationsLayerPanelOptions() {
          if (layerPanels["locationsLayerPanel"].active) {
            var locationsLayerPanelOptions = [];
            var locationTypes = configHelper.locationTypeCode;
            for (var key in locationTypes) {
              if (
                cmnSvc.isObjPresent(locationTypes[key]) &&
                key != "misc_locations"
              ) {
                //remove misc location from map
                locationsLayerPanelOptions.push({
                  val: locationTypes[key],
                  label: key.replace(/_/g, " "),
                  isSelected: true
                });
              }
            }
            map.getControls().forEach(function(control) {
              if (control.updateLayerPanelOptions) {
                control.updateLayerPanelOptions(
                  "locationsLayerPanel",
                  locationsLayerPanelOptions
                );
              }
            });
          }
        }

        /*
         * @private
         * @ngdoc method
         * @name tsMap#populateLocationsLayer
         *
         * @description
         * Populates locations layer with locations list retrieved from server
         */
        function populateLocationsLayer() {
          if (layerPanels["locationsLayerPanel"].active) {
            getLocationsPromise = svc.getLocationsSvc().then(
              function(rs) {
                locationsLayerVectorLocation.clear();
                locationsLayerVectorDepot.clear();
                locationsLayerVectorFeature = [];
                for (var i = 0, lengthi = rs.length; i < lengthi; i++) {
                  var obj = rs[i];
                  if (
                    rs[i].locationType.id !=
                    configHelper.locationTypeCode.misc_locations
                  ) {
                    //remove misc location from map
                    obj.toggleId = rs[i].locationType.id;
                    obj.iconType = "location";
                    addLocationFeature(obj);
                  }
                }
                locationsLayerVectorLocation.addFeatures(
                  filterToggleShow(locationsLayerVectorFeature, "location")
                );
                locationsLayerVectorDepot.addFeatures(
                  filterToggleShow(locationsLayerVectorFeature, "depot")
                );
                return true;
              },
              function(err) {
                return true;
              }
            );
          } else {
            locationsLayerVectorFeature = [];
          }

          if (scope.mapData && scope.mapData.locations) {
            jobsLayerVectorJob.getFeatures().forEach(function(feature) {
              if (feature.get("iconType") == "job") {
                jobsLayerVectorJob.removeFeature(feature);
                $timeout(function() {}, 10);
              }
            });
            var rs = scope.mapData.locations;
            for (var i = 0; i < scope.mapData.locations.length; i++) {
              var obj = scope.mapData.locations[i];
              obj.toggleId = "xxx";
              addLocationFeature(obj);
            }
            locationsLayerVectorLocation.clear();
            locationsLayerVectorDepot.clear();
            locationsLayerVectorLocation.addFeatures(
              filterToggleShow(locationsLayerVectorFeature, "location")
            );
            locationsLayerVectorDepot.addFeatures(
              filterToggleShow(locationsLayerVectorFeature, "depot")
            );
          }

          function addLocationFeature(obj) {
            obj = makeInCommonFormat(obj);

            if (cmnSvc.isValidLonLat(obj.lon, obj.lat)) {
              var locationFeature = new ol.Feature({
                geometry: new ol.geom.Point(
                  ol.proj.transform(
                    cmnSvc.convertToLongLatArray(obj.lon, obj.lat),
                    "EPSG:4326",
                    "EPSG:3414"
                  )
                )
              });
              var locationType =
                obj.locationType && obj.locationType.code
                  ? obj.locationType.code
                  : "job";
              locationFeature.set(
                "featureType",
                locationType == "B" ? "depot" : "location"
              );
              locationFeature.set("toggleId", obj.toggleId);
              locationFeature.set("id", obj.id);
              locationFeature.set("name", obj.name);

              var tooltip = "";
              tooltip +=
                "<h5>location #" +
                obj.id.toString() +
                '</h5><div class="tooltipInfo">';
              if (
                cmnSvc.isObjPresent(obj.locationType) &&
                cmnSvc.isObjPresent(obj.locationType.name)
              ) {
                tooltip +=
                  "<strong>type: </strong>" + obj.locationType.name + "<br/>";
              }
              if (cmnSvc.isObjPresent(obj.name)) {
                tooltip += "<strong>name: </strong>" + obj.name.toUpperCase() + "<br/>";
              }
              tooltip += "</div>";
              locationFeature.set("tooltip", tooltip);

              if (obj.iconType == "job") {
                locationFeature.set("iconType", "job");
                locationFeature.set("oldStyle", joblocationStyle);
                locationFeature.set(
                  "toggleShow",
                  !isUncheckedFromOption("jobsLayerPanel", obj.toggleId)
                );
                locationFeature.setStyle(joblocationStyle);
                jobsLayerVectorJob.addFeature(locationFeature);
              } else {
                locationFeature.set("iconType", "location");
                locationFeature.set(
                  "oldStyle",
                  locationStyle(locationType, obj.locationType.ownership)
                );
                locationFeature.set(
                  "toggleShow",
                  !isUncheckedFromOption("locationsLayerPanel", obj.toggleId)
                );
                locationFeature.setStyle(
                  locationStyle(locationType, obj.locationType.ownership)
                );
                locationsLayerVectorFeature.push(locationFeature);
              }
            }
          }
        }

        /*
         * @private
         * @ngdoc method
         * @name tsMap#populateFEELayerPanelOptions
         *
         * @description
         * Populates fixed enforcement equipment layer panel control with FEE type options stored in configHelper
         */
        function populateFEELayerPanelOptions() {
          if (layerPanels["fEELayerPanel"].active) {
            var fEELayerPanelOptions = [];
            var fEETypes = configHelper.fixedEnfEqpTypeCode;
            for (var key in fEETypes) {
              if (cmnSvc.isObjPresent(fEETypes[key])) {
                fEELayerPanelOptions.push({
                  val: key,
                  label: key,
                  isSelected: true
                });
              }
            }
            map.getControls().forEach(function(control) {
              if (control.updateLayerPanelOptions) {
                control.updateLayerPanelOptions(
                  "fEELayerPanel",
                  fEELayerPanelOptions
                );
              }
            });
          }
        }

        /*
         * @private
         * @ngdoc method
         * @name tsMap#populateFEELayer
         *
         * @description
         * Populates fixed enforcement equipment layer with FEE list retrieved from server
         */
        function populateFEELayer() {
          if (layerPanels["fEELayerPanel"].active) {
            getFEEPromise = svc.getFEESvc().then(
              function(rs) {
                fEELayerVector.clear();
                fEELayerVectorFeature = [];
                for (var i = 0, lengthi = rs.length; i < lengthi; i++) {
                  if (cmnSvc.isValidLonLat(rs[i].lon, rs[i].lat)) {
                    var fEEFeature = new ol.Feature({
                      geometry: new ol.geom.Point(
                        ol.proj.transform(
                          cmnSvc.convertToLongLatArray(rs[i].lon, rs[i].lat),
                          "EPSG:4326",
                          "EPSG:3414"
                        )
                      )
                    });
                    fEEFeature.set("featureType", "fee");
                    fEEFeature.set("toggleId", rs[i].equipmentType.id);
                    fEEFeature.set("id", rs[i].id);
                    fEEFeature.set("name", rs[i].name);
                    var tooltip = "";
                    tooltip +=
                      "<h5>FEE #" +
                      rs[i].id.toString() +
                      '</h5><div class="tooltipInfo">';
                    tooltip +=
                      "<strong>type: </strong>" +
                      rs[i].equipmentType.name +
                      "<br/>";
                    if (cmnSvc.isObjPresent(rs[i].name)) {
                      tooltip +=
                        "<strong>desc: </strong>" + rs[i].name + "<br/>";
                    }
                    tooltip += "</div>";
                    fEEFeature.set("tooltip", tooltip);

                    if (
                      cmnSvc.isObjPresent(rs[i].equipmentType.id) &&
                      cmnSvc.isObjPresent(
                        configHelper.fixedEnfEqpTypeCode[rs[i].equipmentType.id]
                      )
                    ) {
                      fEEFeature.set(
                        "oldStyle",
                        feeStyle(rs[i].equipmentType.id)
                      );
                      fEEFeature.set(
                        "toggleShow",
                        !isUncheckedFromOption(
                          "fEELayerPanel",
                          rs[i].equipmentType.id
                        )
                      );
                      fEEFeature.setStyle(feeStyle(rs[i].equipmentType.id));
                    }
                    fEELayerVectorFeature.push(fEEFeature);
                  }
                }
                fEELayerVector.addFeatures(
                  filterToggleShow(fEELayerVectorFeature)
                );
                return true;
              },
              function(err) {
                return true;
              }
            );
          }
        }

        /*
         * @private
         * @ngdoc method
         * @name tsMap#populateJobsLayerPanelOptions
         *
         * @description
         * Populates jobs layer panel control with job status options retrieved from server
         */
        function populateJobsLayerPanelOptions() {
          if (layerPanels["jobsLayerPanel"].active) {
            var jobsLayerPanelOptions = [];
            var jobStatuses = configHelper.statusCode;
            for (var key in jobStatuses) {
              if (cmnSvc.isObjPresent(jobStatuses[key])) {
                jobsLayerPanelOptions.push({
                  val: jobStatuses[key],
                  label: key,
                  isSelected: true
                });
              }
            }
            map.getControls().forEach(function(control) {
              if (control.updateLayerPanelOptions) {
                control.updateLayerPanelOptions(
                  "jobsLayerPanel",
                  jobsLayerPanelOptions
                );
              }
            });
          }
        }

        /*
         * @private
         * @ngdoc method
         * @name tsMap#populateJobsLayer
         *
         * @description
         * Populates jobs layer with jobs list retrieved from server
         */
        function populateJobsLayer() {
          if (layerPanels["jobsLayerPanel"].active) {
            var date =
              scope.mapData && scope.mapData.date
                ? scope.mapData.date
                : moment().format("YYYY-MM-DD");
            var getJobsSvcDataObj = {
              start_enforcement_date: date,
              end_enforcement_date: date
            };

            if (scope.mode == "default") {
              getJobsPromise = svc.getJobsSvc(getJobsSvcDataObj).then(
                function(rs) {
                  scope.jobsList = rs;
                  populateJobsFeatures();
                  return true;
                },
                function(err) {
                  return true;
                }
              );
            }
            if (
              scope.mode == "assetDetails" &&
              scope.mapData &&
              scope.mapData.asset
            ) {
              if (scope.mapData.asset[0].assetType == "mev") {
                getJobsSvcDataObj["mev_id"] = scope.mapData.asset[0].id;
              } else if (
                scope.mapData.asset[0].assetType == "fieldOperator" ||
                scope.mapData.asset[0].assetType == "fo"
              ) {
                getJobsSvcDataObj["field_operator_id"] =
                  scope.mapData.asset[0].id;
              } else if (scope.mapData.asset[0].assetType == "eht") {
                getJobsSvcDataObj["eht_id"] = scope.mapData.asset[0].id;
              } else if (scope.mapData.asset[0].assetType == "pair") {
                getJobsSvcDataObj["pair_id"] = scope.mapData.asset[0].id;
              }
              getJobsPromise = svc.getJobsSvc(getJobsSvcDataObj).then(
                function(rs) {
                  scope.jobsList = rs;
                  populateJobsFeatures();
                  return true;
                },
                function(err) {
                  return true;
                }
              );
            }
          } else {
            if (
              cmnSvc.isObjPresent(scope.mapData) &&
              cmnSvc.isObjPresent(scope.mapData.job)
            ) {
              scope.jobsList = scope.mapData.job;
              populateJobsFeatures();
            }
          }

          function populateJobsFeatures() {
            jobsLayerVectorJob.clear();
            jobsLayerVectorJobAlert.clear();
            jobsLayerVectorFeature = [];
            for (var i = 0, lengthi = scope.jobsList.length; i < lengthi; i++) {
              if (
                cmnSvc.isObjPresent(scope.jobsList[i].location) &&
                cmnSvc.isValidLonLat(
                  scope.jobsList[i].location.lon,
                  scope.jobsList[i].location.lat
                )
              ) {
                var geometry = new ol.geom.Point(
                  ol.proj.transform(
                    cmnSvc.convertToLongLatArray(
                      scope.jobsList[i].location.lon,
                      scope.jobsList[i].location.lat
                    ),
                    "EPSG:4326",
                    "EPSG:3414"
                  )
                );
                var jobFeature = new ol.Feature({
                  geometry: geometry
                });
                jobFeature.set("featureType", "job");
                jobFeature.set("toggleId", scope.jobsList[i].jobStatus.id);
                jobFeature.set("id", scope.jobsList[i].id);
                jobFeature.set("name", scope.jobsList[i].name);

                var tooltip = "";
                tooltip +=
                  "<h5>job #" +
                  scope.jobsList[i].id.toString() +
                  '</h5><div class="tooltipInfo">';
                tooltip +=
                  "<strong>type: </strong>" +
                  scope.jobsList[i].jobType.name +
                  "<br/>";
                if (cmnSvc.isObjPresent(scope.jobsList[i].name)) {
                  tooltip +=
                    "<strong>name: </strong>" +
                    scope.jobsList[i].name +
                    "<br/>";
                }
                tooltip +=
                  "<strong>status: </strong>" +
                  scope.jobsList[i].jobStatus.name +
                  "<br/>";
                tooltip += "</div>";
                jobFeature.set("tooltip", tooltip);
                jobFeature.set(
                  "oldStyle",
                  jobStyle(
                    scope.jobsList[i].jobStatus.name.toString().toLowerCase()
                  )
                );
                jobFeature.set(
                  "toggleShow",
                  !isUncheckedFromOption(
                    "jobsLayerPanel",
                    scope.jobsList[i].jobStatus.id
                  )
                );
                jobFeature.setStyle(
                  "oldStyle",
                  jobStyle(
                    scope.jobsList[i].jobStatus.name.toString().toLowerCase()
                  )
                );
                jobsLayerVectorFeature.push(jobFeature);
                populateJobAlertFeatures(scope.jobsList[i]);
              }
            }
            jobsLayerVectorJob.addFeatures(
              filterToggleShow(jobsLayerVectorFeature, "job")
            );
            jobsLayerVectorJobAlert.addFeatures(
              filterToggleShow(jobsLayerVectorFeature, "jobAlert")
            );
          }

          function populateJobAlertFeatures(job) {
            if (job && job.alerts && job.alerts.length > 0) {
              plotJobAlerts(job.alerts, job);
            }

            function plotJobAlerts(rs, job) {
              for (var i = 0; i < rs.length; i++) {
                if (
                  cmnSvc.isValidLonLat(rs[i].long, rs[i].lat) &&
                  rs[i].type == "jobAlert"
                ) {
                  var pointFeature = new ol.Feature({
                    geometry: new ol.geom.Point(
                      ol.proj.transform(
                        cmnSvc.convertToLongLatArray(rs[i].long, rs[i].lat),
                        "EPSG:4326",
                        "EPSG:3414"
                      )
                    )
                  });
                  pointFeature.set("featureType", "jobAlert");
                  pointFeature.set("toggleId", job.jobStatus.id);
                  pointFeature.set("id", rs[i].id);
                  pointFeature.set("jobId", job.id);
                  var tooltip = "";
                  tooltip +=
                    "<h5>Job Alert #" +
                    job.id.toString() +
                    '</h5><div class="tooltipInfo">';
                  tooltip +=
                    "<strong>type: </strong>" +
                    rs[i].alertType.toString() +
                    "<br/>";
                  tooltip +=
                    "<strong>time: </strong>" +
                    moment(cmnSvc.getEpochTimeInMs(rs[i].alertTime))
                      .format("HH:mm")
                      .toString() +
                    "</div>";
                  pointFeature.set("tooltip", tooltip);
                  pointFeature.set(
                    "oldStyle",
                    trackStyle("jobAlert", 0, rs[i].alertType)
                  );
                  pointFeature.set(
                    "toggleShow",
                    !isUncheckedFromOption("assetsLayerPanel", job.jobStatus.id)
                  );
                  pointFeature.setStyle(
                    trackStyle("jobAlert", 0, rs[i].alertType)
                  );
                  jobsLayerVectorFeature.push(pointFeature);
                }
              }
            }
          }
        }

        /*
         * @private
         * @ngdoc method
         * @name tsMap#populateSpecialEventsLayer
         *
         * @description
         * Populates special events layer with special events list retrieved from server
         */
        function populateSpecialEventsLayer() {
          if (layerPanels["specialEventsLayerPanel"].active) {
            var specialEventReqObj = {
              start_date: moment().format("YYYY-MM-DD"),
              end_date: moment().format("YYYY-MM-DD")
            };
            if (scope.mapData && scope.mapData.date) {
              specialEventReqObj = {
                start_date: scope.mapData.date,
                end_date: scope.mapData.date
              };
            }
            getSpecialEventsPromise = svc
              .getSpecialEventsSvc(specialEventReqObj)
              .then(
                function(rs) {
                  specialEventsVector.clear();
                  specialEventsVectorFeature = [];
                  for (var i = 0, lengthi = rs.length; i < lengthi; i++) {
                    if (cmnSvc.isObjPresent(rs[i].geometry)) {
                      var featureGeometry =
                        rs[i].geometry.indexOf("POLYGON") > -1
                          ? cmnSvc.formatCoordsVal(rs[i].geometry)
                          : rs[i].geometry;
                      var specialEventFeature = new ol.Feature({
                        geometry: new ol.geom.Polygon([featureGeometry])
                      });
                      specialEventFeature.set("featureType", "specialEvent");
                      specialEventFeature.set("toggleId", rs[i].id);
                      specialEventFeature.set("id", rs[i].id);
                      specialEventFeature.set("name", rs[i].name);
                      var tooltip = "";
                      tooltip +=
                        "<h5>event #" +
                        rs[i].id.toString() +
                        '</h5><div class="tooltipInfo">';
                      tooltip +=
                        "<strong>type: </strong>" + rs[i].eventType + "<br/>";
                      tooltip +=
                        "<strong>name: </strong>" + rs[i].name + "<br/>";
                      tooltip +=
                        "<strong>Start: </strong>" + rs[i].activeDateStart + " - " + rs[i].activeTimeStart + "<br/>";
                      tooltip +=
                        "<strong>End: </strong>" + rs[i].activeDateEnd + " - " + rs[i].activeTimeEnd + "</div>";
                      specialEventFeature.set("tooltip", tooltip);
                      specialEventFeature.set("oldStyle", specialEventStyle);
                      specialEventFeature.set(
                        "toggleShow",
                        !isUncheckedFromOption(
                          "specialEventsLayerPanel",
                          rs[i].id
                        )
                      );
                      specialEventFeature.setStyle(specialEventStyle);
                      specialEventsVectorFeature.push(specialEventFeature);
                    }
                  }
                  specialEventsVector.addFeatures(
                    filterToggleShow(specialEventsVectorFeature)
                  );

                  var optionsToAdd = [];
                  for (
                    var p = 0, lengthp = specialEventsVectorFeature.length;
                    p < lengthp;
                    p++
                  ) {
                    var specialEventProp = specialEventsVectorFeature[
                      p
                    ].getProperties();
                    if (
                      cmnSvc.isObjPresent(specialEventProp) &&
                      cmnSvc.isObjPresent(specialEventProp.id) &&
                      cmnSvc.isObjPresent(specialEventProp.name)
                    ) {
                      optionsToAdd.push({
                        val: specialEventProp.id,
                        label: specialEventProp.name,
                        isSelected: true
                      });
                    }
                  }
                  map.getControls().forEach(function(control) {
                    if (control.updateLayerPanelOptions) {
                      control.updateLayerPanelOptions(
                        "specialEventsLayerPanel",
                        optionsToAdd
                      );
                    }
                  });
                  return true;
                },
                function(err) {
                  return true;
                }
              );
          }
        }

        /**
         * @private
         * @ngdoc method
         * @name tsMap#populateAssetsLayerPanelOptions
         *
         * @description
         * Populates asset layer panel options.
         * If default mode is specified, the options reflect all (available) pairs.
         * If not specified, the options reflect assets list in mapData scope object.
         * Invokes `populateAssetsLayer` to populate positions layers for the assets.
         */
        function populateAssetsLayerPanelOptions() {
          var assetsLayerPanelOptions = [];
          scope.assetsList = [];
          if (layerPanels["assetsLayerPanel"].active) {
            var pairReqObj = {
              start_date: moment().format("YYYY-MM-DD"),
              end_date: moment().format("YYYY-MM-DD")
            };
            if (scope.mapData && scope.mapData.date) {
              pairReqObj = {
                start_date: scope.mapData.date,
                end_date: scope.mapData.date
              };
            }
            getPairsPromise = svc.getPairsSvc(pairReqObj).then(
              function(rs) {
                scope.assetsList = rs;
                for (var i = 0, lengthi = rs.length; i < lengthi; i++) {
                  var label = "";
                  if (
                    cmnSvc.isObjPresent(rs[i].mev) &&
                    cmnSvc.isObjPresent(rs[i].mev.name)
                  ) {
                    label += rs[i].mev.name;
                  }
                  if (
                    cmnSvc.isObjPresent(rs[i].fieldOperator) &&
                    cmnSvc.isObjPresent(rs[i].fieldOperator.name)
                  ) {
                    label += " - " + rs[i].fieldOperator.name;
                  }
                  if (
                    cmnSvc.isObjPresent(rs[i].eht) &&
                    cmnSvc.isObjPresent(rs[i].eht.name)
                  ) {
                    label += " - " + rs[i].eht.name;
                  }
                  assetsLayerPanelOptions.push({
                    val: rs[i].id,
                    label: label,
                    isSelected: true,
                    assetType: rs[i].assetType
                  });
                }
                map.getControls().forEach(function(control) {
                  if (control.updateLayerPanelOptions) {
                    control.updateLayerPanelOptions(
                      "assetsLayerPanel",
                      assetsLayerPanelOptions
                    );
                  }
                });
                populateAssetsLayer();
                return true;
              },
              function(err) {
                return true;
              }
            );
          } else {
            populateAssetsLayer();
          }

          //Populates positions layer with positions from the current week for the assets passed as parameter
          function populateAssetsLayer() {
            var showTrackData = true;
            var startDate = moment()
              .startOf("day")
              .unix();
            var endDate = moment()
              .endOf("day")
              .unix();
            if (scope.mapData && scope.mapData.date) {
              startDate = moment(scope.mapData.date, "YYYY-MM-DD")
                .startOf("day")
                .unix();
              endDate = moment(scope.mapData.date, "YYYY-MM-DD")
                .endOf("day")
                .unix();
              if (scope.mapData.date != moment().format("YYYY-MM-DD")) {
                showTrackData = false;
              }
            }
            var currentPositionReqObj = {};
            var trackDataObj = {
              begin_date: startDate,
              end_date: endDate
            };
            var routeDataObj = {
              start_time: startDate,
              end_time: endDate
            };
            var assetsObj = {};

            if (
              !layerPanels["assetsLayerPanel"].active &&
              cmnSvc.isObjPresent(scope.mapData) &&
              cmnSvc.isObjPresent(scope.mapData.asset)
            ) {
              scope.assetsList = scope.mapData.asset;
            }

            if (scope.assetsList && scope.assetsList.length > 0) {
              for (
                var i = 0, lengthi = scope.assetsList.length;
                i < lengthi;
                i++
              ) {
                colorIndex[scope.assetsList[i].id] = i % 6;
                (function(asset) {
                  if (cmnSvc.isObjPresent(asset)) {
                    //making current pos reqObj
                    if (asset.assetType == "pair") {
                      currentPositionReqObj["pair_ids"]
                        ? (currentPositionReqObj["pair_ids"] =
                            currentPositionReqObj["pair_ids"] + "," + asset.id)
                        : (currentPositionReqObj["pair_ids"] = asset.id);
                    } else if (asset.assetType == "eht") {
                      currentPositionReqObj["eht_ids"]
                        ? (currentPositionReqObj["eht_ids"] =
                            currentPositionReqObj["eht_ids"] + "," + asset.id)
                        : (currentPositionReqObj["eht_ids"] = asset.id);
                    } else if (asset.assetType == "mev") {
                      currentPositionReqObj["mev_ids"]
                        ? (currentPositionReqObj["mev_ids"] =
                            currentPositionReqObj["mev_ids"] + "," + asset.id)
                        : (currentPositionReqObj["mev_ids"] = asset.id);
                    } else if (
                      asset.assetType == "fieldOperator" ||
                      asset.assetType == "fo"
                    ) {
                      currentPositionReqObj["fo_ids"]
                        ? (currentPositionReqObj["fo_ids"] =
                            currentPositionReqObj["fo_ids"] + "," + asset.id)
                        : (currentPositionReqObj["fo_ids"] = asset.id);
                    }

                    //making track data reqObj
                    if (asset.assetType == "pair") {
                      if (
                        cmnSvc.isObjPresent(asset.mev) &&
                        cmnSvc.isObjPresent(asset.mev.id)
                      ) {
                        trackDataObj["mev_id"]
                          ? (trackDataObj["mev_id"] =
                              trackDataObj["mev_id"] + "," + asset.mev.id)
                          : (trackDataObj["mev_id"] = asset.mev.id);
                        assetsObj["MEV" + asset.mev.id] = {
                          assetType: asset.assetType,
                          id: asset.id
                        };
                      } else if (
                        cmnSvc.isObjPresent(asset.eht) &&
                        cmnSvc.isObjPresent(asset.eht.id)
                      ) {
                        trackDataObj["eht_id"]
                          ? (trackDataObj["eht_id"] =
                              trackDataObj["eht_id"] + "," + asset.eht.id)
                          : (trackDataObj["eht_id"] = asset.eht.id);
                        assetsObj["EHT" + asset.mev.id] = {
                          assetType: asset.assetType,
                          id: asset.id
                        };
                      }
                    } else if (asset.assetType == "eht") {
                      trackDataObj["eht_id"]
                        ? (trackDataObj["eht_id"] =
                            trackDataObj["eht_id"] + "," + asset.id)
                        : (trackDataObj["eht_id"] = asset.id);
                      assetsObj["EHT" + asset.id] = {
                        assetType: asset.assetType,
                        id: asset.id
                      };
                    } else if (asset.assetType == "mev") {
                      trackDataObj["mev_id"]
                        ? (trackDataObj["mev_id"] =
                            trackDataObj["mev_id"] + "," + asset.id)
                        : (trackDataObj["mev_id"] = asset.id);
                      assetsObj["MEV" + asset.id] = {
                        assetType: asset.assetType,
                        id: asset.id
                      };
                    } else if (
                      asset.assetType == "fieldOperator" ||
                      asset.assetType == "fo"
                    ) {
                      trackDataObj["field_operator_id"]
                        ? (trackDataObj["field_operator_id"] =
                            trackDataObj["field_operator_id"] + "," + asset.id)
                        : (trackDataObj["field_operator_id"] = asset.id);
                      assetsObj["FIELD_OPERATOR" + asset.id] = {
                        assetType: asset.assetType,
                        id: asset.id
                      };
                    }
                    if (
                      scope.mode == "job" &&
                      scope.mapData.job[0] &&
                      scope.mapData.job[0].id
                    ) {
                      trackDataObj["job_id"] = scope.mapData.job[0].id;
                    }

                    //making route data reqObj

                    routeDataObj["id"]
                      ? (routeDataObj["id"] =
                          routeDataObj["id"] + "," + asset.id)
                      : (routeDataObj["id"] = asset.id);
                    routeDataObj["assetType"] = asset.assetType;
                    if (
                      scope.mode == "job" &&
                      scope.mapData.job[0] &&
                      scope.mapData.job[0].id
                    ) {
                      routeDataObj["job_id"] = scope.mapData.job[0].id;
                    }
                  }
                })(scope.assetsList[i]);
              } 
              
              if (showTrackData && scope.showTrack != false) {
                getTrackDataPromise = svc
                  .getTrackData(trackDataObj, assetsObj)
                  .then(
                    function(rs) {
                      return rs;
                    },
                    function(err) {
                      return true;
                    }
                  );
              } else {
                getTrackDataPromise = [];
              }

              if (scope.showRoute != false) {
                getRouteDataPromise = svc.getRouteData(routeDataObj).then(
                  function(rs) {
                    return rs;
                  },
                  function(err) {
                    return true;
                  }
                );
              } else {
                getRouteDataPromise = [];
              }

              if (!(scope.mapData && scope.mapData.hideCurrentPosition)) {
                getCurrentPositionsPromise = svc
                  .getCurrentPositionsSvc(currentPositionReqObj)
                  .then(
                    function(rs) {
                      return rs;
                    },
                    function(err) {
                      return true;
                    }
                  );
              }

              cmnSvc.$q
                .all([
                  getTrackDataPromise,
                  getRouteDataPromise,
                  getCurrentPositionsPromise
                ])
                .then(function(rs) {
                  assetsLayerVectorFeature = [];
                  if (rs[0] && rs[0].length > 0) {
                    plotTrackPosition(rs[0]);
                  }
                  if (rs[1] && rs[1].length > 0) {
                    plotRoutePosition(rs[1]);
                  }
                  if (rs[2] && rs[2].length > 0) {
                    if (scope.mapData && !scope.mapData.hideCurrentPosition) {
                      plotCurrentPosition(rs[2]);
                    }
                  }

                  assetsLayerVector.clear();
                  assetsLayerVector.addFeatures(
                    filterToggleShow(assetsLayerVectorFeature)
                  );
                });
            }

            function plotCurrentPosition(rsArray) {
              for (var i = 0; i < rsArray.length; i++) {
                var rs = rsArray[i];
                if (cmnSvc.isValidLonLat(rs.long, rs.lat)) {
                  //bearing
                  var positionFeature2 = new ol.Feature({
                    geometry: new ol.geom.Point(
                      ol.proj.transform(
                        cmnSvc.convertToLongLatArray(rs.long, rs.lat),
                        "EPSG:4326",
                        "EPSG:3414"
                      )
                    )
                  });
                  positionFeature2.set("featureType", "assetPosition");
                  positionFeature2.set("toggleId", rs.assetId);
                  positionFeature2.set("id", rs.id);
                  positionFeature2.set(
                    "oldStyle",
                    positionStyleBearing(rs.bearing, colorIndex[rs.assetId])
                  );
                  positionFeature2.set(
                    "toggleShow",
                    !isUncheckedFromOption("assetsLayerPanel", rs.assetId)
                  );
                  positionFeature2.setStyle(
                    positionStyleBearing(rs.bearing, colorIndex[rs.assetId])
                  );
                  assetsLayerVectorFeature.push(positionFeature2);
                  //bearing end
                  var positionFeature = new ol.Feature({
                    geometry: new ol.geom.Point(
                      ol.proj.transform(
                        cmnSvc.convertToLongLatArray(rs.long, rs.lat),
                        "EPSG:4326",
                        "EPSG:3414"
                      )
                    )
                  });
                  positionFeature.set("featureType", "assetPosition");
                  positionFeature.set("toggleId", rs.assetId);
                  positionFeature.set("id", rs.id);
                  var tooltip = "";
                  tooltip +=
                    "<h5>" +
                    rs.assetType +
                    " #" +
                    rs.assetId.toString() +
                    '</h5><div class="tooltipInfo">';
                  if (rs.linkId) {
                    tooltip += "<strong>Link#: </strong>" + rs.linkId + "<br/>";
                  }
                  tooltip +=
                    "<strong>Engine Status: </strong>" +
                    (rs.engineStatus == 0 ? "Off" : "On").toString() +
                    "<br/>";
                  tooltip +=
                    "<strong>Bearing: </strong>" +
                    rs.bearing.toString() +
                    "<br/>";
                  tooltip +=
                    "<strong>Speed: </strong>" +
                    Math.round(Number(rs.speed)).toString() +
                    " Km/Hr<br/>";
                  if (rs.timestamp) {
                    tooltip +=
                      "<strong>Last Updated At: </strong>" +
                      moment(cmnSvc.getEpochTimeInMs(rs.timestamp), "x").format(
                        "YYYY-MM-DD HH:mm"
                      ) +
                      "</div>";
                  }
                  
                  positionFeature.set("tooltip", tooltip);
                  positionFeature.set(
                    "oldStyle",
                    positionStyle(
                      rs.assetType,
                      rs.status,
                      colorIndex[rs.assetId]
                    )
                  );
                  positionFeature.set(
                    "toggleShow",
                    !isUncheckedFromOption("assetsLayerPanel", rs.assetId)
                  );
                  positionFeature.setStyle(
                    positionStyle(
                      rs.assetType,
                      rs.status,
                      colorIndex[rs.assetId]
                    )
                  );
                  assetsLayerVectorFeature.push(positionFeature);
                }
              }
            }

            function plotTrackPosition(rsArray) {
              for (var k in rsArray) {
                var rs = rsArray[k].pos;
                var asset = {
                  assetType: rsArray[k].assetType,
                  id: rsArray[k].id
                };
                for (var i = 0; i < rs.length; i++) {
                  if (
                    cmnSvc.isValidLonLat(rs[i].long, rs[i].lat) &&
                    (rs[i].type == "alert" || rs[i].type == "latLon")
                  ) {
                    var pointFeature = new ol.Feature({
                      geometry: new ol.geom.Point(
                        ol.proj.transform(
                          cmnSvc.convertToLongLatArray(rs[i].long, rs[i].lat),
                          "EPSG:4326",
                          "EPSG:3414"
                        )
                      )
                    });
                    pointFeature.set("featureType", "assetTrack");
                    pointFeature.set("toggleId", asset.id);
                    pointFeature.set("id", rs[i].id);
                    if (rs[i].type == "alert") {
                      var tooltip = "";
                      tooltip +=
                        "<h5>alert " +
                        asset.assetType +
                        " #" +
                        asset.id.toString() +
                        '</h5><div class="tooltipInfo">';
                      tooltip +=
                        "<strong>type: </strong>" +
                        rs[i].alertType.toString() +
                        "<br/>";
                      tooltip +=
                        "<strong>time: </strong>" +
                        moment(cmnSvc.getEpochTimeInMs(rs[i].alertTime))
                          .format("HH:mm")
                          .toString() +
                        "</div>";
                      pointFeature.set("tooltip", tooltip);
                    }
                    pointFeature.set(
                      "oldStyle",
                      trackStyle(
                        rs[i].type,
                        colorIndex[asset.id],
                        rs[i].alertType
                      )
                    );
                    pointFeature.set(
                      "toggleShow",
                      !isUncheckedFromOption("assetsLayerPanel", asset.id)
                    );
                    pointFeature.setStyle(
                      trackStyle(
                        rs[i].type,
                        colorIndex[asset.id],
                        rs[i].alertType
                      )
                    );
                    assetsLayerVectorFeature.push(pointFeature);
                  }
                }
              }
            }

            function plotRoutePosition(rsArray) {
              for (var k in rsArray) {
                var asset = {
                  id: rsArray[k].assetId,
                  assetType: rsArray[k].assetType
                };
                var rs = rsArray[k];
                if (rs.routes) {
                  for (var j = 0; j < rs.routes.length; j++) {
                    var originLocationCode =
                      rs.routes[j].routeInfo.originLocationCode;
                    var routeInfo = rs.routes[j].routeInfo;
                    var points = rs.routes[j].points;

                    if (
                      points.length > 0 &&
                      cmnSvc.isValidLonLat(points[0].long, points[0].lat) &&
                      originLocationCode
                    ) {
                      var pointFeature = new ol.Feature({
                        geometry: new ol.geom.Point(
                          ol.proj.transform(
                            cmnSvc.convertToLongLatArray(
                              points[0].long,
                              points[0].lat
                            ),
                            "EPSG:4326",
                            "EPSG:3414"
                          )
                        )
                      });
                      pointFeature.set("featureType", "assetRoute");
                      pointFeature.set("toggleId", asset.id);
                      pointFeature.set("id", asset.id);
                      pointFeature.set(
                        "oldStyle",
                        routeStartStyle(originLocationCode)
                      );
                      pointFeature.set(
                        "toggleShow",
                        !isUncheckedFromOption("assetsLayerPanel", asset.id)
                      );
                      pointFeature.setStyle(
                        routeStartStyle(originLocationCode)
                      );
                      assetsLayerVectorFeature.push(pointFeature);
                    }

                    var routeArray = [];
                    for (var i = 0; i < points.length; i++) {
                      if (cmnSvc.isValidLonLat(points[i].long, points[i].lat)) {
                        routeArray.push([points[i].long, points[i].lat]);
                      }
                    }
                    var lineFeature2 = new ol.Feature({
                      geometry: new ol.geom.LineString(routeArray).transform(
                        "EPSG:4326",
                        "EPSG:3414"
                      )
                    });
                    lineFeature2.set("featureType", "assetRoute");
                    lineFeature2.set("toggleId", asset.id);
                    lineFeature2.set("id", asset.id);
                    lineFeature2.set("oldStyle", routeLineStyleBorder());
                    lineFeature2.set(
                      "toggleShow",
                      !isUncheckedFromOption("assetsLayerPanel", asset.id)
                    );
                    lineFeature2.setStyle(routeLineStyleBorder());
                    assetsLayerVectorFeature.push(lineFeature2);

                    var lineFeature = new ol.Feature({
                      geometry: new ol.geom.LineString(routeArray).transform(
                        "EPSG:4326",
                        "EPSG:3414"
                      )
                    });
                    lineFeature.set("featureType", "assetRoute");
                    lineFeature.set("toggleId", asset.id);
                    lineFeature.set("id", asset.id);

                    var tooltip = "";
                    tooltip +=
                      "<h5>scheduled route #" +
                      (j + 1).toString() +
                      '</h5><div class="tooltipInfo">';
                    tooltip +=
                      "<strong>mileage(km): </strong>" +
                      routeInfo.mileage +
                      "<br/>";
                    tooltip +=
                      "<strong>distance(km): </strong>" +
                      routeInfo.distance +
                      "<br/>";
                    tooltip +=
                      "<strong>travel time(min): </strong>" +
                      routeInfo.duration +
                      "<br/>";

                    if (routeInfo.startLocation) {
                      tooltip +=
                      "<strong>start location: </strong>" +
                      routeInfo.startLocation.toUpperCase() +
                      "<br/>";
                    }
                    
                    try {
                      if (routeInfo.startTime) {
                        tooltip +=
                          "<strong>start time: </strong>" +
                          moment(
                            cmnSvc.getEpochTimeInMs(routeInfo.startTime),
                            "x"
                          ).format("HH:mm") +
                          "<br/>";
                      }
                      tooltip +=
                        "<strong>end location: </strong>" +
                        routeInfo.endLocation.toUpperCase() +
                        "<br/>";
                      if (routeInfo.endTime) {
                        tooltip +=
                          "<strong>end time: </strong>" +
                          moment(
                            cmnSvc.getEpochTimeInMs(routeInfo.endTime),
                            "x"
                          ).format("HH:mm") +
                          "<br/>";
                      }
                    } catch (e) {}
                    tooltip += "</div>";
                    lineFeature.set("tooltip", tooltip);

                    lineFeature.set(
                      "oldStyle",
                      routeLineStyle(colorIndex[asset.id])
                    );
                    lineFeature.set(
                      "toggleShow",
                      !isUncheckedFromOption("assetsLayerPanel", asset.id)
                    );
                    lineFeature.setStyle(routeLineStyle(colorIndex[asset.id]));
                    assetsLayerVectorFeature.push(lineFeature);
                  }
                }
              }
            }
          }
        }

        /**
         * @private
         * @ngdoc method
         * @name tsMap#populateZoneLayerPanelOptions
         *
         * @description
         * Populates zone layer panel options.
         * The options reflect all (available) zones.
         * Invokes `populateZoneLayer` to populate zone layers.
         */
        function populateZoneLayerPanelOptions() {
          if (layerPanels["zoneLayerPanel"].active) {
            var zoneLayerPanelOptions = [];
            getZonesPromise = svc.getZonesSvc().then(
              function(rs) {
                for (var i = 0, len = rs.length; i < len; i++) {
                  var el = rs[i];
                  zoneLayerPanelOptions.push({
                    val: el.id,
                    label: el.name.toUpperCase(),
                    isSelected: true
                  });
                }
                map.getControls().forEach(function(control) {
                  if (control.updateLayerPanelOptions) {
                    control.updateLayerPanelOptions(
                      "zoneLayerPanel",
                      zoneLayerPanelOptions
                    );
                  }
                });
                scope.mapData.zone = rs;
                populateZoneLayer();
                return true;
              },
              function(err) {
                return true;
              }
            );
          }
        }

        /**
         * @private
         * @ngdoc method
         * @name tsMap#populateZoneLayer
         *
         * @description
         * If zone data is available it will draw the zone polygon on the map.
         */
        function populateZoneLayer() {
          if (scope.mapData && cmnSvc.isObjPresent(scope.mapData.zone)) {
            var zoneData = scope.mapData.zone;
            zoneVector.clear();
            zoneVectorFeature = [];
            for (var i = 0, lengthi = zoneData.length; i < lengthi; i++) {
              if (cmnSvc.isObjPresent(zoneData[i].geometry)) {
                var featureGeometry =
                  zoneData[i].geometry.indexOf("POLYGON") > -1
                    ? cmnSvc.formatCoordsVal(zoneData[i].geometry)
                    : zoneData[i].geometry;
                var zoneFeature = new ol.Feature({
                  geometry: new ol.geom.Polygon([featureGeometry])
                });
                zoneFeature.set("featureType", "zone");
                zoneFeature.set("toggleId", zoneData[i].id);
                zoneFeature.set("id", zoneData[i].id);
                zoneFeature.set("name", zoneData[i].name);

                var tooltip = "";
                tooltip +=
                  "<h5>zone #" +
                  zoneData[i].id.toString() +
                  '</h5><div class="tooltipInfo">';
                tooltip +=
                  "<strong>name: </strong>" + zoneData[i].name.toUpperCase() + "</div>";
                zoneFeature.set("tooltip", tooltip);
                zoneFeature.set("oldStyle", zoneLineStyle());
                zoneFeature.set(
                  "toggleShow",
                  !isUncheckedFromOption("zoneLayerPanel", zoneData[i].id)
                );
                zoneFeature.setStyle(zoneLineStyle());
                zoneVectorFeature.push(zoneFeature);
              }
            }
            zoneVector.addFeatures(filterToggleShow(zoneVectorFeature));
          }
        }

        /**
         * @private
         * @ngdoc method
         * @name tsMap#makeInCommonFormat
         *
         * @param {Object} obj Contains the lat long value may be in different key name
         *
         * @returns {Object} Containg common format for lat long
         *
         * @description
         * Convert and return lat long object in common format
         */
        function makeInCommonFormat(obj) {
          obj = angular.copy(obj);
          if (obj.lat || obj.latitude) {
            obj.lat = obj.lat || obj.latitude;
            delete obj.latitude;
          }
          if (obj.lon || obj.long || obj.longitude) {
            obj.lon = obj.lon || obj.long || obj.longitude;
            delete obj.long;
            delete obj.longitude;
          }
          return obj;
        }

        /**
         * @private
         * @ngdoc method
         * @name tsMap#isUncheckedFromOption
         *
         * @param {String} layer Contains the value of the map vector layer name
         * @param {String} id Contains the value of the option
         *
         * @returns {Boolian} true or false
         *
         * @description
         * To check and return whether the option is already checked in map panel option
         */
        function isUncheckedFromOption(layer, id) {
          for (var i = 0; i < layerPanels[layer].options.length; i++) {
            if (
              layerPanels[layer].options[i].val == id &&
              layerPanels[layer].options[i].isSelected == false
            ) {
              return true;
            }
          }
          return false;
        }

        /**
         * @ngdoc method
         * @name tsMap#showFeatursDetails
         *
         * @description
         * It Shows the fetures details of a perticular lat long on map click
         */
        function showFeatursDetails(coordinate) {
          var template =
            '<div class="mapPopupContainer"><span class="mapPopupClose" onclick="angular.element(document.getElementById(\'contextMenuContainer\')).scope().hideTooltip()"><svg class="icon icon-circle-with-cross"> <use xlink:href="' +
            SDMS.basePath +
            '/ng-assets/iconSprite/icons.svg#icon-circle-with-cross"></use> </svg></span>';
          var uniqueArr = [];
          for (var k in scope.features) {
            var feature = scope.features[k];
            var uniqueKey =
              feature.get("featureType") +
              feature.get("toggleId") +
              feature.get("id");
            if (uniqueArr.indexOf(uniqueKey) < 0) {
              uniqueArr.push(uniqueKey);
              var tooltip = scope.features[k].get("tooltip");
              template =
                template +
                '<div class="featuresDeatils" >' +
                tooltip +
                "</div>";
            }
          }

          template = template + "</div>";

          overlayPopup.getElement().innerHTML = template;
          overlayPopup.setPosition(coordinate);
          overlayPopup.getElement().style.display = "";
        }

        /**
         * @ngdoc method
         * @name tsMap#newJobOnLocation
         *
         * @description
         * It opens a modal for confirmation to create a job on a perticular location
         */
        function newJobOnLocation() {
          var template = "";
          var uniqueArr = [];
          for (var k in scope.features) {
            var feature = scope.features[k];
            if (feature.get("featureType") == "location") {
              locationPointEvent(feature.get("id"), feature.get("name"));
              return;
            }
          }
          //Shows a confirmation popup to create job on clicking location feature
          function locationPointEvent(id, name) {
            var modalObj = {
              icon: "icon-alert",
              iconClass: "changeModeIcon",
              msgHeader: currentLangObj.MISC.CREATE_JOB,
              msgList: [
                currentLangObj.MISC.DO_YOU_WANT_TO_CREATE_JOB_IN_THIS_LOCATION
              ],
              btnList: [
                {
                  icon: "icon-circle-with-cross",
                  label: "NO",
                  class: "btn btnSecondary",
                  fn: function() {
                    createJobModal.deactivate();
                    $timeout(function() {
                      createJobModal.destroy();
                    }, 60);
                  }
                },
                {
                  icon: "icon-circle-with-tick",
                  label: "YES",
                  class: "btn btnPrimary",
                  fn: function() {
                    localStorage.setItem(
                      "create_job_from_map_location",
                      JSON.stringify({
                        id: id,
                        name: name
                      })
                    );
                    rootSvc.goToPage(
                      "root.create_job",
                      undefined,
                      undefined,
                      undefined,
                      true
                    );
                    createJobModal.deactivate();
                    $timeout(function() {
                      createJobModal.destroy();
                    }, 60);
                  }
                }
              ]
            };
            if (!createJobModal || createJobModal.isActive() == false) {
              createJobModal = cmnSvc.openModal("confirmation", modalObj);
            }
          }
        }

        /**
         * @ngdoc method
         * @name tsMap#highlightFeature
         *
         * @param {String} type Contains feature type
         * @param {String} id Contains feature id
         * @param {Boolian} highlight Contains boolian value
         *
         * @description
         * It replace the style of icon and make it bigger if highlight is true depanding upon type and id
         */
        function highlightFeature(type, id, highlight) {
          if (!scope.highlightedFeatures) {
            scope.highlightedFeatures = [];
          }

          if (type && id && highlight) {
            for (var i = scope.highlightedFeatures.length - 1; i >= 0; i--) {
              if (
                scope.highlightedFeatures[i].layer &&
                scope.highlightedFeatures[i].id
              ) {
                var layerVector = scope.highlightedFeatures[
                  i
                ].layer.getSource();
                layerVector.getFeatures().forEach(function(feature) {
                  if (feature.get("id") == scope.highlightedFeatures[i].id) {
                    scope.highlightedFeatures.splice(i, 1);
                    i--;
                    var style = feature.getStyle();
                    if (
                      style.getImage() &&
                      style.getImage().getSrc() &&
                      style
                        .getImage()
                        .getSrc()
                        .indexOf("_large.svg") < 0
                    ) {
                      var newStyle = new ol.style.Style({
                        image: new ol.style.Icon({
                          src: style
                            .getImage()
                            .getSrc()
                            .replace("_large.svg", ".svg"),
                          anchor: [0.4, 0.5],
                          imgSize: [
                            style.getImage().getSize()[0] - 10,
                            style.getImage().getSize()[1] - 8
                          ]
                        }),
                        zIndex: 1
                      });
                      feature.setStyle(newStyle);
                    }
                    return;
                  }
                });
              }
            }
            if (type == "job") {
              jobsLayerVectorJob.getFeatures().forEach(function(feature) {
                if (
                  feature.get("featureType") == "job" &&
                  feature.get("id") == id
                ) {
                  scope.highlightedFeatures.push({
                    layer: layerPanels.jobsLayerPanel.layers.job,
                    id: id
                  });

                  var style = feature.getStyle();
                  if (
                    style.getImage() &&
                    style.getImage().getSrc() &&
                    style
                      .getImage()
                      .getSrc()
                      .indexOf("_large.svg") < 0
                  ) {
                    var newStyle = new ol.style.Style({
                      image: new ol.style.Icon({
                        src: style
                          .getImage()
                          .getSrc()
                          .replace(".svg", "_large.svg"),
                        anchor: [0.4, 0.5],
                        imgSize: [
                          style.getImage().getSize()[0] + 10,
                          style.getImage().getSize()[1] + 8
                        ]
                      }),
                      zIndex: 999
                    });
                    feature.setStyle(newStyle);
                  }
                }
              });
            }
          } else if (!type && !id && highlight) {
            for (key in scope.highlightedFeatures) {
              if (
                scope.highlightedFeatures[key].layer &&
                scope.highlightedFeatures[key].id
              ) {
                var layerVector = scope.highlightedFeatures[
                  key
                ].layer.getSource();
                layerVector.getFeatures().forEach(function(feature) {
                  if (feature.get("id") == scope.highlightedFeatures[key].id) {
                    var style = feature.getStyle();
                    if (
                      style.getImage() &&
                      style.getImage().getSrc() &&
                      style
                        .getImage()
                        .getSrc()
                        .indexOf("_large.svg") < 0
                    ) {
                      var newStyle = new ol.style.Style({
                        image: new ol.style.Icon({
                          src: style
                            .getImage()
                            .getSrc()
                            .replace(".svg", "_large.svg"),
                          anchor: [0.4, 0.5],
                          imgSize: [
                            style.getImage().getSize()[0] + 10,
                            style.getImage().getSize()[1] + 8
                          ]
                        }),
                        zIndex: 999
                      });
                      feature.setStyle(newStyle);
                    }
                  }
                });
              }
            }
          }
        }

        function filterToggleShow(featureArray, featureType) {
          var array = [];
          for (var k in featureArray) {
            if (
              featureArray[k].get("toggleShow") == true &&
              (!featureType ||
                featureArray[k].get("featureType") == featureType)
            ) {
              array.push(featureArray[k]);
            }
          }
          return array;
        }

        /**
         * @private
         * @ngdoc method
         * @name tsMap#init
         *
         * @description
         * Initializes base map and layers.
         * If default mode is set (jobs map view), populates layers with available information for the current date
         * Else, sets a watcher on mapData.asset object to populate layer info after assets list is available in directive scope.
         * Triggers the periodic refresh of positions layer with latest current position.
         */
        function init() {
          initBaseMap();
          refresh();

          var stopMapDataWatcher = scope.$watch(
            "mapData",
            function(newValue, oldValue) {
              if (!angular.equals(newValue, oldValue)) {
                svc.specialEventsList = null;
                svc.jobList = null;
                scope.readyForNextCall = false;
                refresh();
              }
            },
            true
          );

          var stopShowRouteWatcher = scope.$watch(
            "showRoute",
            function(newValue, oldValue) {
              if (!angular.equals(newValue, oldValue)) {
                scope.readyForNextCall = false;
                refresh();
              }
            },
            true
          );

          var stopShowRouteWatcher = scope.$watch(
            "showTrack",
            function(newValue, oldValue) {
              if (!angular.equals(newValue, oldValue)) {
                scope.readyForNextCall = false;
                refresh();
              }
            },
            true
          );

          var stopBaseLayerModeWatcher = scope.$watch(
            "baseLayerMode",
            function(newValue, oldValue) {
              if (!angular.equals(newValue, oldValue)) {
                mapBaseLayer.setSource(
                  cmnSvc.getMapBaseLayer(scope.baseLayerMode)
                );
              }
            },
            true
          );

          refreshIntervalPromise = $interval(function() {
            if (scope.readyForNextCall) {
              scope.readyForNextCall = false;
              refresh();
            }
          }, REFRESH_INTERVAL);

          evntSvc.on_pageContentChange(scope, function(data) {
            //may be we need to include $scope
            if (data.type == "specialEvent") {
              $timeout(function() {
                svc.specialEventsList = null;
              });
            } else if (data.type == "zone") {
              $timeout(function() {
                svc.zoneDataList = null;
              });
            } else if (data.type == "job" || data.type == "alert") {
              $timeout(function() {
                svc.jobList = null;
              });
            }
          });

          scope.$on("highlightFeature", function(event, data) {
            highlightFeature(data.type, data.id, data.highlight);
          });

          window.onresize = function() {
            $timeout(function() {
              map.updateSize();
            }, 200);
          };
          scope.$on("$destroy", function() {
            $http.pendingRequests.forEach(function(request) {
              if (request.cancel && apiList.indexOf(request.url) > -1) {
                request.cancel.resolve({
                  data: []
                });
              }
            });
            $interval.cancel(refreshIntervalPromise);
            svc.specialEventsList = null;
            svc.zoneDataList = null;
            svc.jobList = null;
          });

          function refresh() {
            if (scope.mode == "default") {
              populateLocationsLayerPanelOptions();
              populateFEELayerPanelOptions();
              populateJobsLayerPanelOptions();

              populateLocationsLayer();
              populateFEELayer();
              populateJobsLayer();
              populateSpecialEventsLayer();
              populateZoneLayerPanelOptions();
              populateAssetsLayerPanelOptions();
            } else if (scope.mode == "job") {
              populateLocationsLayer();
              populateJobsLayer();
              populateAssetsLayerPanelOptions();
              populateZoneLayer();
            } else if (scope.mode == "assetDetails") {
              populateJobsLayerPanelOptions();
              populateJobsLayer();
              populateAssetsLayerPanelOptions();
              populateZoneLayer();
              populateLocationsLayer();
              populateSpecialEventsLayer();
              angular.element(mapElt).addClass("mapContainer");
            } else if (scope.mode == "location") {
              populateLocationsLayerPanelOptions();
              populateFEELayerPanelOptions();
              populateLocationsLayer();
              populateFEELayer();
              populateSpecialEventsLayer();
            }
            checkReadyForNextCall();
          }

          function checkReadyForNextCall() {
            cmnSvc.$q
              .all([
                getLocationsPromise,
                getFEEPromise,
                getJobsPromise,
                getSpecialEventsPromise,
                getPairsPromise,
                getZonesPromise
              ])
              .then(function(rs) {
                $timeout(function() {
                  cmnSvc.$q
                    .all([
                      getRouteDataPromise,
                      getTrackDataPromise,
                      getCurrentPositionsPromise
                    ])
                    .then(function(rs) {
                      scope.readyForNextCall = true;
                    });
                }, 1000);
              });
          }
        }

        $timeout(function() {
          init();
        }, 100);
      }
    };
  }
})();
