/**
 * @ngdoc type
 * @name trackingHistoryController
 * @module history
 *
 * @requires $timeout
 * @requires rootService
 * @requires $scope
 * @requires commonService
 * @requires trackingHistoryService
 * @requires configHelper
 * @requires ModalFactory
 * @requires $interval
 * @requires $translate
 * @requires translationHelper
 * @requires $rootScope
 *
 * @description
 * This defines the constructor for trackingHistoryController .This holds all the related functionalities needed, to show and interact with tracking history.
 */
(function() {
  "use strict";

  angular
    .module("history")
    .controller("trackingHistoryController", trackingHistoryController);

  trackingHistoryController.$inject = [
    "$timeout",
    "rootService",
    "$scope",
    "commonService",
    "trackingHistoryService",
    "ModalFactory",
    "$interval",
    "$translate",
    "translationHelper",
    "$rootScope",
    "configHelper"
  ];

  /**
   * @ngdoc method
   * @name trackingHistoryController#trackingHistoryController
   *
   * @param {Object} $timeout Built in service by Angular to provide timeout support
   * @param {service} rootService Contains service functions that facilitate interaction for overall the application
   * @param {service} $scope Built in service by Angular to provide scope support
   * @param {service} commonService Contains common utility service functions
   * @param {service} trackingHistoryService contains service functions that facilitate interaction for tracking history
   * @param {service} configHelper Contains the configuration related to static data required for map like location types and job statuses
   * @param {service} ModalFactory contains functionality to open modal
   * @param {service} $interval Built in service by AngularJS to provide setInterval related functionalities
   * @param {service} translationHelper Contains service functions that facilitate translation of labels accross the application
   * @param {service} $rootScope contains $rootScope ref of AngularJS
   *
   * @description
   * Defines constructor function for the tracking history page controller
   */
  function trackingHistoryController(
    $timeout,
    rootService,
    $scope,
    commonService,
    trackingHistoryService,
    ModalFactory,
    $interval,
    $translate,
    translationHelper,
    $rootScope,
    configHelper
  ) {
    var vm = this;
    vm.openAlertListModal = openAlertListModal;
    vm.openJobListModal = openJobListModal;
    vm.getTrackHistory = getTrackHistory;
    vm.exportTrackHistory = exportTrackHistory;
    vm.playTrack = playTrack;
    vm.pauseTrackPlay = pauseTrackPlay;
    vm.resumeTrackPlay = resumeTrackPlay;
    vm.stopTrackPlay = stopTrackPlay;
    vm.playbackSpeedChange = playbackSpeedChange;
    vm.playFastForward = playFastForward;
    vm.playFastBackward = playFastBackward;
    vm.changeTrackSummaryStatus = changeTrackSummaryStatus;

    /* ======================================== Var ==================================================== */
    var currentLangObj = translationHelper.getTranslationType($translate.use());
    const DEFAULT_ZOOM = 0;
    //Playback related variables :: START
    const NEXT_STEP = 5;
    vm.playback = {
      lat: "--",
      lon: "--",
      time: "--"
    };
    vm.isPlayEnabled = false;
    vm.isPlaying = false;
    vm.isPaused = false;
    vm.playbackSpeedOptn = [
      {
        id: 20 * 100,
        name: currentLangObj.HISTORY.TRACKING.SLOWEST_LABEL
      },
      {
        id: 10 * 100,
        name: currentLangObj.HISTORY.TRACKING.MEDIUM_LABEL
      },
      {
        id: 5 * 100,
        name: currentLangObj.HISTORY.TRACKING.FASTEST_LABEL
      }
    ];
    vm.speedOptn = vm.playbackSpeedOptn[1].id;
    vm.baseLayerMode = "day";
    var baseLayer;
    var playbackOverlays = {
      i: 0,
      j: 0,
      colorIndex: 0,
      trackIndex: 0,
      alerts: [],
      addAnimateMarker: function() {},
      animation: function() {},
      interval: undefined,
      timelineEl: [],
      timelineAlertEl: undefined,
      totalTracks: 0,
      intervalTimeOut: vm.playbackSpeedOptn[1].id,
      createTimeline: function() {},
      removeTimeline: function() {},
      createAlertTimeline: function() {},
      deleteAlertTimeline: function() {},
      removeWholeAlertTimeline: function() {},
      alertStyle: function(alertType) {
        var alertPoint = new ol.style.Style({
          image: new ol.style.Icon({
            src:
              SDMS.basePath +
              "/ng-assets/mapIcons/alertIcons/" +
              commonService.getAlertIcon(alertType) +
              ".svg",
            anchor: [0.5, 0.5],
            imgSize: [24, 24]
          })
        });
        return alertPoint;
      }
    };
    var animationOverlay;
    //Playback related variables :: END
    vm.showTrackSummary = true;
    vm.filterObj = {
      date: {
        maxLimit: moment().format("YYYY-MM-DD"),
        val: "",
        isDisable: false
      },
      assetType: {
        val: null,
        isDisable: false,
        list: [
          {
            value: "EHT",
            text: "EHT"
          },
          {
            value: "MEV",
            text: "MEV"
          },
          {
            value: "FO",
            text: "FO"
          }
        ]
      },
      assetGroup: {
        val: null,
        isDisable: true,
        list: []
      },
      asset: {
        val: null,
        isDisable: true,
        list: []
      }
    };
    vm.isDateInvalid = false;
    vm.isFutureDate = false;
    const SG_LONG = 103.828733,
      SG_LAT = 1.344011;
    var latLongLayer;
    var alertIconLayer = new ol.layer.Vector({
      name: "alertLayer",
      alertId: "1",
      source: new ol.source.Vector()
    });

    var mapEl = angular.element(document.querySelector("#map"));
    var jobListModal = {};

    var setOfColors = [
      "#7fffd4",
      "#ff6347",
      "#87cefa",
      "#ff00ff",
      "#f0b75b",
      "#ffda64"
    ];

    var positionStyle = function(type, status) {
      if (!(status == "1" || status == "2" || status == "3" || status == "4")) {
        status = "";
      }
      var x;
      if (type == "eht") {
        x = new ol.style.Style({
          image: new ol.style.Icon({
            src: SDMS.basePath + "/ng-assets/mapIcons/eht" + status + ".svg",
            anchor: [0.5, 0.5],
            imgSize: [24, 24]
          })
        });
      } else if (type == "mev") {
        x = new ol.style.Style({
          image: new ol.style.Icon({
            src: SDMS.basePath + "/ng-assets/mapIcons/mev" + status + ".svg",
            anchor: [0.5, 0.5],
            imgSize: [24, 24]
          })
        });
      } else {
        x = new ol.style.Style({
          image: new ol.style.Icon({
            src: SDMS.basePath + "/ng-assets/mapIcons/icon-checked-circle.svg",
            anchor: [0.5, 0.5],
            imgSize: [24, 24]
          })
        });
      }
      return x;
    };

    var timeLineObj = {
      start: 0,
      end: 23,
      total: 24
    };

    /* ======================================== Services =============================================== */
    var svc = trackingHistoryService;
    var cmnSvc = commonService;
    var rootSvc = rootService;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name trackingHistoryController#openJobListModal
     *
     * @description
     * Open list of jobs in a modal box realated to a tracking history
     */
    function openJobListModal() {
      var jobListModalObj = new ModalFactory({
        class: "large joblist-modal",
        overlay: true,
        overlayClose: false,
        template:
          '<ts-joblist callback-obj="callbackObj" joblist="jobList"></ts-joblist>',
        contentScope: {
          jobList: vm.details.jobList,
          callbackObj: {
            close: function() {
              jobListModalObj.deactivate();
              setTimeout(function() {
                jobListModalObj.destroy();
              }, 60);
            }
          }
        }
      });
      jobListModalObj.activate();
    }

    /**
     * @ngdoc method
     * @name trackingHistoryController#openAlertListModal
     *
     * @description
     * Open list of alerts in a modal box realated to a tracking history
     */
    function openAlertListModal() {
      var alertListModalObj = new ModalFactory({
        class: "large joblist-modal",
        overlay: true,
        overlayClose: false,
        template:
          '<ts-alertlist callback-obj="callbackObj" alertlist="alertlist"></ts-alertlist>',
        contentScope: {
          alertlist: vm.details.alerts,
          callbackObj: {
            close: function() {
              alertListModalObj.deactivate();
              setTimeout(function() {
                alertListModalObj.destroy();
              }, 60);
            }
          }
        }
      });
      alertListModalObj.activate();
    }

    /**
     * @ngdoc method
     * @name trackingHistoryController#getTrackHistory
     *
     * @description
     * Get details of tracking history for a particular asset in a particular date
     */
    function getTrackHistory() {
      stopTrackPlay();
      vm.details = [];
      vm.foLists = [];
      var reqObj = {
        date: vm.filterObj.date.val,
        asset: vm.filterObj.asset.val,
        asset_type: vm.filterObj.assetType.val
      };
      cmnSvc.loadingMode(true);
      svc.getTrackhistory(reqObj).then(
        function(rs) {
          cmnSvc.loadingMode(false);
          vm.details = rs;
          if (
            rs.assetTrackStartTime &&
            rs.assetTrackEndTime &&
            rs.assetTrackStartTime != "--" &&
            rs.assetTrackEndTime != "--"
          ) {
            timeLineObj.start = Number(
              rs.assetTrackStartTime.substr(
                0,
                rs.assetTrackStartTime.indexOf(":")
              )
            );
            timeLineObj.end = Number(
              rs.assetTrackEndTime.substr(0, rs.assetTrackEndTime.indexOf(":"))
            );
            timeLineObj.total = Number(timeLineObj.end - timeLineObj.start + 1);
          } else {
            timeLineObj.start = 0;
            timeLineObj.end = 23;
            timeLineObj.total = 24;
          }

          plotTimeLine({
            tracks: vm.details.tracks,
            alerts: vm.details.alerts
          });
          mapPlot(vm.details.tracks);
          if (cmnSvc.isObjPresent(vm.details.lastKnownPosition)) {
            plotLastPosition(vm.details.lastKnownPosition);
          }
          playbackOverlays.alerts = angular.copy(vm.details.alerts);
          if (cmnSvc.isObjPresent(vm.details.tracks)) {
            vm.isPlayEnabled = true;
            playbackOverlays.totalTracks = vm.details.tracks.length;
          } else {
            vm.isPlayEnabled = false;
            playbackOverlays.totalTracks = 0;
          }
        },
        function(err) {
          cmnSvc.loadingMode(false);
          var dataObj = {
            msgList: [JSON.stringify(err.message)],
            okBtn: function() {}
          };
          cmnSvc.openModal("error", undefined, dataObj);
        }
      );
    }

    /**
     * @ngdoc method
     * @name trackingHistoryController#exportTrackHistory
     *
     * @description
     * This functions downlods the tracking history details in csv format
     */
    function exportTrackHistory() {
      if (
        cmnSvc.isObjPresent(vm.details.alerts) ||
        cmnSvc.isObjPresent(vm.details.tracks)
      ) {
        var obj = formatDataForCsv(vm.details);
        cmnSvc.exportCSVFile({
          data: obj,
          fileName: "TrackHistory"
        });
      } else {
        var dataObj = {
          msgList: [currentLangObj.NOTIFICATIONS.NO_DATA_TO_DOWNLOAD]
        };
        cmnSvc.openModal("information", undefined, dataObj);
      }
    }

    /**
     * @ngdoc method
     * @name trackingHistoryController#playTrack
     *
     * @description
     * This is called when user clicks on PLAY button to display the track wise sequence of positions data on the map.
     * It resets the existing timeline info and map positions and adds the current position overlay to display the tracks sequentially,
     */
    function playTrack() {
      var tracks = angular.copy(vm.details.tracks);
      vm.isPlaying = true;
      vm.showTrackSummary = false;
      resizeMap();

      //Remove existing timeline and alerts/jobs markers
      playbackOverlays.removeTimeline();
      playbackOverlays.removeWholeAlertTimeline();

      //Clear the map when play button is clicked
      latLongLayer = "";
      vm.map.getLayers().forEach(function(layer) {
        if (layer.get("name") == "latLongPlot") {
          vm.map.removeLayer(layer);
        }
        if (!!layer.get("trackId")) {
          layer.getSource().clear();
        }
        if (!!layer.get("alertId")) {
          layer.getSource().clear();
        }
      });

      playbackOverlays.animation = function() {
        if (vm.isPlaying && !vm.isPaused) {
          if (animationOverlay) {
            if (playbackOverlays.trackIndex >= tracks.length) {
              //track end
              $interval.cancel(playbackOverlays.interval);
              resetPlaybackValues();
              return;
            }
            //Create track element based on track id
            var trackPlotArea = angular.element(
              document.querySelector(".trackingTimePlotArea")
            );
            var trackPlotAreaById = angular.element(
              document.querySelector(
                "#track" + tracks[playbackOverlays.trackIndex].trackId
              )
            );
            if (trackPlotAreaById.length == 0) {
              createTrackElement(
                tracks[playbackOverlays.trackIndex].start_ts,
                tracks[playbackOverlays.trackIndex].start_ts,
                tracks[playbackOverlays.trackIndex].trackId,
                setOfColors[tracks[playbackOverlays.trackIndex].colorIndex],
                trackPlotArea
              );
            }

            //timeline draw
            playbackOverlays.createTimeline(
              trackPlotAreaById,
              tracks[playbackOverlays.trackIndex].start_ts,
              tracks[playbackOverlays.trackIndex].latLong[playbackOverlays.j]
                .datetime / 1000
            );

            //alert draw
            playbackOverlays.createAlertTimeline(
              tracks[playbackOverlays.trackIndex].latLong[playbackOverlays.j]
                .datetime / 1000
            );

            var style = new ol.style.Style({
              image: new ol.style.Icon({
                color:
                  setOfColors[tracks[playbackOverlays.trackIndex].colorIndex],
                scale: 0.5,
                opacity: 0.6,
                src: SDMS.basePath + "/ng-assets/mapIcons/dot.png"
              })
            });

            if (
              !latLongLayer ||
              latLongLayer.get("trackId") !=
                tracks[playbackOverlays.trackIndex].trackId
            ) {
              latLongLayer = new ol.layer.Vector({
                name: "playbackLayer",
                trackId: tracks[playbackOverlays.trackIndex].trackId,
                source: new ol.source.Vector()
              });
              vm.map.addLayer(latLongLayer);
            }

            if (
              tracks[playbackOverlays.trackIndex].latLong &&
              tracks[playbackOverlays.trackIndex].latLong.length > 0
            ) {
              var latLon =
                tracks[playbackOverlays.trackIndex].latLong[playbackOverlays.j];
              var point = new ol.Feature({
                plotType: "trackPoint",
                plotId: "trackPoint" + latLon.id,
                geometry: new ol.geom.Point(
                  ol.proj.transform(
                    [
                      Number(Number(latLon.long).toFixed(6)),
                      Number(Number(latLon.lat).toFixed(6))
                    ],
                    "EPSG:4326",
                    "EPSG:3414"
                  )
                )
              });
              point.setStyle(style);
              latLongLayer.getSource().addFeature(point);
            }

            vm.map
              .getView()
              .fit(latLongLayer.getSource().getExtent(), vm.map.getSize());
            animationOverlay.setPosition(
              ol.proj.transform(
                [
                  Number(Number(latLon.long).toFixed(6)),
                  Number(Number(latLon.lat).toFixed(6))
                ],
                "EPSG:4326",
                "EPSG:3414"
              )
            );
            vm.map
              .getView()
              .setCenter(
                ol.proj.transform(
                  [
                    Number(Number(latLon.long).toFixed(6)),
                    Number(Number(latLon.lat).toFixed(6))
                  ],
                  "EPSG:4326",
                  "EPSG:3414"
                )
              );

            vm.playback = {
              lat: Number(latLon.lat).toFixed(6),
              lon: Number(latLon.long).toFixed(6),
              time: moment(latLon.datetime, "x").format("HH:mm:ss")
            };
            playbackOverlays.i++;
            playbackOverlays.j++;
            if (
              playbackOverlays.i >=
              tracks[playbackOverlays.trackIndex].latLong.length
            ) {
              playbackOverlays.trackIndex++;
              playbackOverlays.i = 0;
              playbackOverlays.j = 0;
              playbackOverlays.colorIndex = !!tracks[
                playbackOverlays.trackIndex
              ]
                ? tracks[playbackOverlays.trackIndex].colorIndex
                : 0;
            }
          } else {
            $interval.cancel(playbackOverlays.interval);
          }
        }
      };

      playbackOverlays.addAnimateMarker();

      playbackOverlays.interval = $interval(
        playbackOverlays.animation,
        playbackOverlays.intervalTimeOut
      );
    }

    /**
     * @ngdoc method
     * @name trackingHistoryController#pauseTrackPlay
     *
     * @description
     * This is called when user clicks on PAUSE button to halt the plotting of track wise sequence of positions data on the map.
     * This will enable user to halt the currently on going sequence of prosition data plotting.
     */
    function pauseTrackPlay() {
      vm.isPaused = true;
    }

    /**
     * @ngdoc method
     * @name trackingHistoryController#resumeTrackPlay
     *
     * @description
     * This is called when user clicks on PLAY after PAUSE button has been clicked previously.
     * This will enable user to resume the plotting of position data on the map.
     */
    function resumeTrackPlay() {
      vm.isPaused = false;
    }

    /**
     * @ngdoc method
     * @name trackingHistoryController#stopTrackPlay
     *
     * @description
     * This is called when user clicks on STOP button to stop the position plotting on the map.
     * This will resets the ongoing position plotting and playback state.
     */
    function stopTrackPlay() {
      resetPlaybackValues();
    }

    /**
     * @ngdoc method
     * @name trackingHistoryController#playbackSpeedChange
     *
     * @description
     * This will change the playback speed of ongoing position plotting.
     */
    function playbackSpeedChange() {
      $interval.cancel(playbackOverlays.interval);
      playbackOverlays.intervalTimeOut = vm.speedOptn;
      playbackOverlays.interval = $interval(
        playbackOverlays.animation,
        playbackOverlays.intervalTimeOut
      );
    }

    /**
     * @ngdoc method
     * @name trackingHistoryController#playFastForward
     *
     * @description
     * This will forward the position plotting as per the specified limit set and continue plotting of positions.
     */
    function playFastForward() {
      if (vm.isPlaying) {
        var vectorLayers = [],
          index,
          latLon;
        $interval.cancel(playbackOverlays.interval);
        var tracks = angular.copy(vm.details.tracks);
        var style = new ol.style.Style({
          image: new ol.style.Icon({
            color: setOfColors[tracks[playbackOverlays.trackIndex].colorIndex],
            scale: 0.5,
            opacity: 0.6,
            src: SDMS.basePath + "/ng-assets/mapIcons/dot.png"
          })
        });
        for (
          index = playbackOverlays.j;
          index <= playbackOverlays.j + NEXT_STEP;
          index++
        ) {
          if (
            !!tracks[playbackOverlays.trackIndex] &&
            tracks[playbackOverlays.trackIndex].latLong &&
            tracks[playbackOverlays.trackIndex].latLong.length > 0 &&
            !!tracks[playbackOverlays.trackIndex].latLong[index]
          ) {
            latLon = tracks[playbackOverlays.trackIndex].latLong[index];
            if (!!latLon) {
              var point = new ol.Feature({
                plotType: "trackPoint",
                plotId: "trackPoint" + latLon.id,
                geometry: new ol.geom.Point(
                  ol.proj.transform(
                    [
                      Number(Number(latLon.long).toFixed(6)),
                      Number(Number(latLon.lat).toFixed(6))
                    ],
                    "EPSG:4326",
                    "EPSG:3414"
                  )
                )
              });
              point.setStyle(style);
              latLongLayer.getSource().addFeature(point);
              //alert draw
              playbackOverlays.createAlertTimeline(latLon.datetime / 1000);
            }
          } else {
            break;
          }
          vectorLayers.push(latLongLayer);
        }
        playbackOverlays.i = index;
        playbackOverlays.j = index;

        vm.map.getLayers().forEach(function(layerGroup) {
          if (layerGroup.get("name") == "latLongPlot") {
            layerGroup.setLayers(vectorLayers);
          }
        });

        if (
          !!latLon &&
          !!tracks[playbackOverlays.trackIndex].latLong[playbackOverlays.j]
        ) {
          animationOverlay.setPosition(
            ol.proj.transform(
              [
                Number(Number(latLon.long).toFixed(6)),
                Number(Number(latLon.lat).toFixed(6))
              ],
              "EPSG:4326",
              "EPSG:3414"
            )
          );
          var trackPlotAreaById = angular.element(
            document.querySelector(
              "#track" + tracks[playbackOverlays.trackIndex].trackId
            )
          );
          //Update time line track
          playbackOverlays.createTimeline(
            trackPlotAreaById,
            tracks[playbackOverlays.trackIndex].start_ts,
            tracks[playbackOverlays.trackIndex].latLong[playbackOverlays.j]
              .datetime / 1000
          );
          vm.playback = {
            lat: Number(latLon.lat).toFixed(6),
            lon: Number(latLon.long).toFixed(6),
            time: moment(latLon.datetime, "x").format("HH:mm:ss")
          };
        } else if (
          playbackOverlays.trackIndex <
          playbackOverlays.totalTracks - 1
        ) {
          playbackOverlays.trackIndex++;
          playbackOverlays.i = 0;
          playbackOverlays.j = 0;
          playbackOverlays.colorIndex =
            tracks[playbackOverlays.trackIndex].colorIndex;
          latLongLayer = new ol.layer.Vector({
            name: "playbackLayer",
            trackId: tracks[playbackOverlays.trackIndex].trackId,
            source: new ol.source.Vector()
          });
          vm.map.addLayer(latLongLayer);
        } else {
          //end point reached
          stopTrackPlay();
        }

        playbackOverlays.interval = $interval(
          playbackOverlays.animation,
          playbackOverlays.intervalTimeOut
        );
      }
    }

    /**
     * @ngdoc method
     * @name trackingHistoryController#playFastBackward
     *
     * @description
     * This will backward the position plotting as per the specified limit set and continue plotting of positions.
     */
    function playFastBackward() {
      if (vm.isPlaying) {
        var index, latLon;
        $interval.cancel(playbackOverlays.interval);
        var tracks = angular.copy(vm.details.tracks);
        var style = new ol.style.Style({
          image: new ol.style.Icon({
            color: setOfColors[tracks[playbackOverlays.trackIndex].colorIndex],
            scale: 0.5,
            opacity: 0.6,
            src: SDMS.basePath + "/ng-assets/mapIcons/dot.png"
          })
        });

        //Checks whether NXT_STEP size and value of j after substraction negative or not and set the value
        var trackResetPointPosition =
          NEXT_STEP > playbackOverlays.j && playbackOverlays.j - NEXT_STEP < 0
            ? 0
            : playbackOverlays.j - NEXT_STEP;
        var featureList = latLongLayer.getSource().getFeatures();
        for (
          index = playbackOverlays.j;
          index >= trackResetPointPosition;
          index--
        ) {
          var trackLatLon = tracks[playbackOverlays.trackIndex].latLong[index];
          if (!!trackLatLon) {
            //Iterate through features and remove them
            featureList.forEach(function(feature) {
              if (feature.get("plotId") == "trackPoint" + trackLatLon.id) {
                latLongLayer.getSource().removeFeature(feature);
              }
            });

            //alert remove
            playbackOverlays.deleteAlertTimeline(
              trackLatLon.datetime / 1000,
              alertIconLayer.getSource().getFeatures()
            );
          }
        }
        index = index < 0 ? 0 : index;
        playbackOverlays.i = index;
        playbackOverlays.j = index;

        latLon = tracks[playbackOverlays.trackIndex].latLong[index];
        animationOverlay.setPosition(
          ol.proj.transform(
            [
              Number(Number(latLon.long).toFixed(6)),
              Number(Number(latLon.lat).toFixed(6))
            ],
            "EPSG:4326",
            "EPSG:3414"
          )
        );
        var trackPlotAreaById = angular.element(
          document.querySelector(
            "#track" + tracks[playbackOverlays.trackIndex].trackId
          )
        );

        //Update time line track
        playbackOverlays.createTimeline(
          trackPlotAreaById,
          tracks[playbackOverlays.trackIndex].start_ts,
          tracks[playbackOverlays.trackIndex].latLong[playbackOverlays.j]
            .datetime / 1000
        );

        vm.playback = {
          lat: Number(latLon.lat).toFixed(6),
          lon: Number(latLon.long).toFixed(6),
          time: moment(latLon.datetime, "x").format("HH:mm:ss")
        };
        playbackOverlays.interval = $interval(
          playbackOverlays.animation,
          playbackOverlays.intervalTimeOut
        );
      }
    }

    /**
     * @ngdoc method
     * @name trackingHistoryController#changeTrackSummaryStatus
     *
     * @description
     * This will toggle the show status of effective track summary section on UI.
     */
    function changeTrackSummaryStatus() {
      vm.showTrackSummary = !vm.showTrackSummary;
      resizeMap();
    }

    /**
     * @ngdoc method
     * @name trackingHistoryController#resizeMap
     *
     * @description
     * This will force a recalculation of the map viewport size.
     */
    function resizeMap() {
      $timeout(function() {
        vm.map.updateSize();
      }, 300);
    }

    /* ======================================== Private Methods ======================================== */
    /**
     * @private
     * @ngdoc method
     * @name trackingHistoryController#formatDataForCsv
     *
     * @param {object} obj It containts total tracking history data
     *
     * @description
     * This function format the object for csv genaration
     */
    function formatDataForCsv(obj) {
      var rObj = [];

      rObj.push([
        "ASSET ID",
        "POS ID",
        "POS LAT",
        "POS LONG",
        "POS DATE TIME",
        "POS SPEED",
        "POS BEARING",
        "POS ENGINE",
        "ALERT ID",
        "ALERT NAME",
        "ALERT TYPE"
      ]);

      var alertArray = angular.copy(obj.alerts);

      for (var i = 0; i < obj.tracks.length; i++) {
        var track = obj.tracks[i];
        for (var j = 0; j < track.latLong.length; j++) {
          var latLong = track.latLong[j];
          var alerts = cmnSvc.getFilteredTimeArray(alertArray,"start_time",latLong.datetime); // latlong being in miliseconds

          if (alerts.length > 0) {
            for (var alertIndex = 0; alertIndex < alerts.length; alertIndex++) {
              var alert = alerts[alertIndex];
              rObj.push([
                obj.assetExternalId, //mev.efe_id//"ASSET ID",
                latLong.id, //"POS ID",
                latLong.lat, //"POS LAT",
                latLong.long, //"POS LONG",
                moment(latLong.datetime).format("YYYY-MM-DD HH:mm:ss"), //"POS DATE TIME",
                latLong.speed, //"POS SPEED",
                latLong.bearing, //"POS BEARING",
                latLong.engineStatus, //"POS ENGINE",
                alert.id, //"ALERT ID",
                alert.name, //"ALERT NAME",
                alert.type //"ALERT TYPE"
              ]);

              var alertArrayIndex = alertArray.findIndex(function(el) {
                return el.id == alert.id;
              });
              alertArray.splice(alertArrayIndex, 1);
            }
          } else {
            rObj.push([
              obj.assetExternalId, //mev.efe_id//"ASSET ID",
              latLong.id, //"POS ID",
              latLong.lat, //"POS LAT",
              latLong.long, //"POS LONG",
              moment(latLong.datetime).format("YYYY-MM-DD HH:mm:ss"), //"POS DATE TIME",
              latLong.speed, //"POS SPEED",
              latLong.bearing, //"POS BEARING",
              latLong.engineStatus, //"POS ENGINE",
              "", //"ALERT ID",
              "", //"ALERT NAME",
              "" //"ALERT TYPE"
            ]);
          }
        }
      }

      return rObj;
    }

    /**
     * @private
     * @ngdoc method
     * @name trackingHistoryController#plotTimeLine
     *
     * @param {object} data It containts alerts and track with time stamp
     * @param {string} domId Id of the div that will be styled as timeline
     *
     * @description
     * Create UI elements and style for timeline part based on alerts and tracks
     */
    function plotTimeLine(data, domId) {
      domId = domId || "timelinePlot";
      var mainDom = $("#" + domId);
      mainDom.empty();
      var headPart = createHeaderElement();
      var plotArea = $(document.createElement("div"));
      plotArea.addClass("flexAcross trackingTimePlotArea");

      mainDom.addClass("timelineContainer");
      mainDom.append(headPart);
      mainDom.append(plotArea);

      if (data && data.tracks) {
        for (var i = 0; i < data.tracks.length; i++) {
          var track = data.tracks[i];
          var foIndex = indexOfFO(track.fieldOfficerId, track.fieldOfficerName);
          var colorIndex = foIndex % 5;
          track.colorIndex = colorIndex;
          createTrackElement(
            track.start_ts,
            track.end_ts,
            track.trackId,
            setOfColors[track.colorIndex],
            plotArea
          );
        }
      }

      if (data && data.alerts) {
        for (var i = 0; i < data.alerts.length; i++) {
          var alert = data.alerts[i];
          createAlertElement(alert.start_time, alert.id, alert.type, plotArea);
          //Adding alert icon on map
          var point = new ol.Feature({
            plotType: "alertPoint",
            plotId: "alertPoint" + alert.id,
            geometry: new ol.geom.Point(
              ol.proj.transform(
                [
                  Number(Number(alert.start_longitude).toFixed(6)),
                  Number(Number(alert.start_latitude).toFixed(6))
                ],
                "EPSG:4326",
                "EPSG:3414"
              )
            )
          });

          var tooltip = "";
          tooltip += "<strong>alert #" + alert.id + "</strong><br/>";
          tooltip += "<strong>type: </strong>" + alert.name + "<br/>";
          tooltip +=
            "<strong>time: </strong>" +
            moment(cmnSvc.getEpochTimeInMs(alert.start_time), "x").format(
              "HH:mm"
            ) +
            "<br/>";
          point.set("tooltip", tooltip);
          point.setStyle(playbackOverlays.alertStyle(alert.type));
          alertIconLayer.getSource().addFeature(point);
          alertIconLayer.setZIndex(99);
        }
      }

      function createHeaderElement() {
        var headPart = $(document.createElement("div"));
        headPart.addClass("flexAcross trackingTimeSpanContainer");
        for (var i = timeLineObj.start; i <= timeLineObj.end; i++) {
          //var span = "<span class='trackingTimeSpan'>" + (((i % 12) || 12).toString() + ' ' + (Math.floor(i / 12) == 1 ? 'PM' : 'AM')) + "</span>";
          var span = "<span class='trackingTimeSpan'>" + i + ":00</span>";
          headPart.append(span);
        }
        return headPart;
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name trackingHistoryController#setWidth
     *
     * @param {object} elem Contains HTML element
     * @param {number} sTs Contains start track timestamp
     * @param {number} eTs Contains end track timestamp
     *
     * @description
     * This will add css width attribute on the `elem` passed in the method, as per the time difference. This is used to set width
     * of timeline.
     */
    function setWidth(elem, sTs, eTs) {
      try {
        var timeDiff = moment.unix(eTs).diff(moment.unix(sTs), "seconds");
        var percentage = (timeDiff * 100) / (timeLineObj.total * 60 * 60);
        elem.css("width", percentage + "%");
      } catch (e) {}
    }

    /**
     * @private
     * @ngdoc method
     * @name trackingHistoryController#setPosition
     *
     * @param {object} elem Contains HTML element
     * @param {number} ts Contains start track timestamp
     *
     * @description
     * This will add css left attribute on the `elem` passed in the method, as per the time provided in `ts`. This is used to set left property on the timeline.
     */
    function setPosition(elem, ts) {
      try {
        var timeDiff = moment
          .unix(ts)
          .diff(
            moment(
              moment.unix(ts).format("YYYY-MM-DD") +
                " " +
                timeLineObj.start +
                ":00:01",
              "YYYY-MM-DD HH:mm:ss"
            ),
            "seconds"
          );
        var percentage = (timeDiff * 100) / (timeLineObj.total * 60 * 60);
        elem.css("left", percentage + "%");
      } catch (e) {}
    }

    /**
     * @private
     * @ngdoc method
     * @name trackingHistoryController#createTrackElement
     *
     * @param {number} sTs Contains start track timestamp
     * @param {number} eTs Contains end track timestamp
     * @param {number} id Contains track id
     * @param {object} plotArea Contains HTML element
     *
     * @description
     * This will create the track element as per the timestamp provided and track id.
     */
    function createTrackElement(sTs, eTs, id, color, plotArea) {
      var trackElement = $(document.createElement("div"));
      $(trackElement).css("background-color", color);
      trackElement.addClass("trackElement");
      trackElement.attr("id", "track" + id);

      trackElement.data("sTs", sTs);
      trackElement.data("eTs", eTs);
      trackElement.data("type", "trackElement");

      setWidth(trackElement, sTs, eTs);
      setPosition(trackElement, sTs);
      plotArea.append(trackElement);
    }

    /**
     * @private
     * @ngdoc method
     * @name trackingHistoryController#createAlertElement
     *
     * @param {number} ts Contains start track timestamp
     * @param {number} id Contains track id
     * @param {string} type Contains type of alert
     * @param {object} plotArea Contains HTML element
     *
     * @description
     * This will create the alert or job element on the timeline passed in `plotArea`, as on generated as per timestamp provided on `ts`.
     */
    function createAlertElement(ts, id, type, plotArea) {
      var alertElement = $(document.createElement("div"));
      alertElement.addClass("alertElement " + type.replace(/ /g, "_"));
      alertElement.attr("id", "alert" + id);

      alertElement.data("ts", ts);
      alertElement.data("type", "alertElement");

      alertElement.append(
        '<img class="icon ' +
          cmnSvc.getAlertIcon(type) +
          '" src="' +
          SDMS.basePath +
          "/ng-assets/mapIcons/alertIcons/" +
          cmnSvc.getAlertIcon(type) +
          '.svg"/>'
      );

      setPosition(alertElement, ts);
      plotArea.append(alertElement);
    }

    /**
     * @private
     * @ngdoc method
     * @name trackingHistoryController#mapPlot
     *
     * @param {array} tracks Is array of tracks
     *
     * @description
     * Create Map if not initialize and plot the asset tracks
     */
    function mapPlot(tracks) {
      if (!vm.map) {
        baseLayer = new ol.layer.Tile({
          projection: cmnSvc.projection3414,
          source: cmnSvc.getMapBaseLayer(vm.baseLayerMode)
        });
        vm.map = new ol.Map({
          target: "map",
          layers: [baseLayer],
          view: new ol.View({
            projection: cmnSvc.projection3414,
            center: ol.proj.transform(
              [SG_LONG, SG_LAT],
              "EPSG:4326",
              "EPSG:3414"
            ),
            zoom: DEFAULT_ZOOM,
            resolutions: configHelper.map.resolutions,
            minZoom: configHelper.map.minZoom,
            maxZoom: configHelper.map.maxZoom
          }),
          controls: ol.control
            .defaults({
              attribution: false
            })
            .extend([
              new ol.control.ScaleLine(),
              new ol.control.MousePosition({
                coordinateFormat: ol.coordinate.createStringXY(4),
                projection: "EPSG:4326"
              })
            ])
        });

        vm.map.on("click", function(e) {
          vm.map.forEachFeatureAtPixel(e.pixel, function(feature, layer) {
            if (feature.get("plotType") == "trackPoint") {
              trackPointEvent(feature, layer);
            }
          });
        });

        vm.map.on("click", function(evt) {
          var lonlat = ol.proj.transform(
            evt.coordinate,
            "EPSG:3414",
            "EPSG:4326"
          );
          $timeout(function() {
            vm.playback.lon = Number(lonlat[0]).toFixed(6);
            vm.playback.lat = Number(lonlat[1]).toFixed(6);
          });
        });

        setTimeout(function() {
          vm.map.updateSize();
        }, 300);
      }
      vm.map.getLayers().forEach(function(layer) {
        if (layer.get("name") == "latLongPlot") {
          vm.map.removeLayer(layer);
        }
      });

      var colorIndex = 0;
      var vectorLayers = [];

      if (tracks) {
        for (var i = 0; i < tracks.length; i++) {
          var foIndex = indexOfFO(
            tracks[i].fieldOfficerId,
            tracks[i].fieldOfficerName
          );
          colorIndex = foIndex % 5;
          tracks[i].colorIndex = colorIndex;
          var style = new ol.style.Style({
            image: new ol.style.Icon({
              color: setOfColors[colorIndex],
              scale: 0.5,
              opacity: 0.6,
              anchor: [0.25, 0.35],
              crossOrigin: "anonymous",
              src: SDMS.basePath + "/ng-assets/mapIcons/dot.png"
            })
          });
          latLongLayer = new ol.layer.Vector({
            trackId: tracks[i].trackId,
            source: new ol.source.Vector()
          });
          if (tracks[i].latLong && tracks[i].latLong.length > 0) {
            var featuresArray = [];
            for (var j = 0; j < tracks[i].latLong.length; j++) {
              var latLon = tracks[i].latLong[j];
              var point = new ol.Feature({
                plotType: "trackPoint",
                plotId: "trackPoint" + latLon.id,
                colorIndex: colorIndex,
                geometry: new ol.geom.Point(
                  ol.proj.transform(
                    [
                      Number(Number(latLon.long).toFixed(6)),
                      Number(Number(latLon.lat).toFixed(6))
                    ],
                    "EPSG:4326",
                    "EPSG:3414"
                  )
                )
              });
              point.setStyle(style);
              featuresArray.push(point);
            }
            latLongLayer.getSource().addFeatures(featuresArray);
          }
          vectorLayers.push(latLongLayer);
        }
      }

      var vectorLayers = new ol.layer.Group({
        name: "latLongPlot",
        layers: vectorLayers
      });
      vm.map.addLayer(vectorLayers);
      vm.map.addLayer(alertIconLayer);

      function trackPointEvent(feature, layer) {
        vm.map.getLayers().forEach(function(layerGroup) {
          if (layerGroup.get("name") == "latLongPlot") {
            layerGroup.getLayers().forEach(function(layer) {
              layer
                .getSource()
                .getFeatures()
                .forEach(function(feactureObj) {
                  var style = new ol.style.Style({
                    image: new ol.style.Icon({
                      color: setOfColors[Number(feactureObj.get("colorIndex"))],
                      scale: 0.5,
                      opacity: 0.6,
                      anchor: [0.25, 0.35],
                      crossOrigin: "anonymous",
                      src: SDMS.basePath + "/ng-assets/mapIcons/dot.png"
                    })
                  });
                  feactureObj.setStyle(style);
                });
            });
          }
        });
        var trackId = layer.get("trackId");
        for (var i = 0, len = vm.details.tracks.length; i < len; i++) {
          var track = vm.details.tracks[i];
          if (track.trackId == trackId) {
            $timeout(function() {
              vm.trackDetails = track;
            });
            break;
          }
        }
        style = new ol.style.Style({
          image: new ol.style.Icon({
            color: setOfColors[5],
            scale: 0.7,
            opacity: 1,
            anchor: [0.25, 0.35],
            crossOrigin: "anonymous",
            src: SDMS.basePath + "/ng-assets/mapIcons/dot.png"
          })
        });
        layer
          .getSource()
          .getFeatures()
          .forEach(function(feactureObj) {
            feactureObj.setStyle(style);
          });
      }
    }

    function indexOfFO(foID, foName) {
      if (!vm.foLists) {
        vm.foLists = [];
      }
      for (var i = 0; i < vm.foLists.length; i++) {
        if (vm.foLists[i].id == foID) {
          return i;
        }
      }
      vm.foLists.push({
        id: foID,
        name: foName || currentLangObj.HISTORY.TRACKING.UNPAIRED_FO_LABEL,
        color: setOfColors[vm.foLists.length % 5]
      });
      return vm.foLists.length - 1;
    }

    /**
     * @private
     * @ngdoc method
     * @name trackingHistoryController#plotLastPosition
     *
     * @param {Object} positionDetails Contains last position details
     *
     * @description
     * Plots last position of asset on the map.
     */
    function plotLastPosition(positionDetails) {
      if (
        cmnSvc.isObjPresent(positionDetails) &&
        cmnSvc.isValidLonLat(
          positionDetails.longitude,
          positionDetails.latitude
        )
      ) {
        var positionFeature = new ol.Feature({
          geometry: new ol.geom.Point(
            ol.proj.transform(
              cmnSvc.convertToLongLatArray(
                positionDetails.longitude,
                positionDetails.latitude
              ),
              "EPSG:4326",
              "EPSG:3414"
            )
          )
        });

        positionFeature.setStyle(
          positionStyle(positionDetails.assetType, positionDetails.status)
        );

        var assetLastPositionLayer = new ol.layer.Vector({
          name: "lastPositionLayer",
          source: new ol.source.Vector()
        });

        assetLastPositionLayer.getSource().addFeature(positionFeature);
        vm.map.addLayer(assetLastPositionLayer);
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name trackingHistoryController#initializePlaybackOverlays
     *
     * @description
     * This will initialize playback overlays i.e the current position marker and related utility functions to support - removal of timeline,
     * alert timelines, and creation of timeline and alert timeline.
     */
    function initializePlaybackOverlays() {
      resetPlaybackValues();

      playbackOverlays.addAnimateMarker = function() {
        //Addition of animation marker
        if (
          angular.element(document.querySelector("#anim-marker")).length == 0
        ) {
          mapEl.append('<div class="anim-marker" id= "anim-marker" ></div>');
        }
        animationOverlay = new ol.Overlay({
          element: angular.element(document.querySelector("#anim-marker"))[0],
          autoPan: true,
          autoPanAnimation: {
            duration: 350
          }
        });
        vm.map.addOverlay(animationOverlay);
      };

      playbackOverlays.removeTimeline = function() {
        angular
          .element(
            document.querySelectorAll(".trackingTimePlotArea .trackElement")
          )
          .remove();
      };

      playbackOverlays.createTimeline = function(
        timeLineEl,
        startTrack,
        endTrack
      ) {
        setWidth(timeLineEl, startTrack, endTrack);
        setPosition(timeLineEl, startTrack);
        //timeLineEl.addClass('timelineProgress');
      };

      playbackOverlays.removeWholeAlertTimeline = function() {
        playbackOverlays.timelineAlertEl = angular.element(
          document.querySelectorAll(".trackingTimePlotArea .alertElement")
        );
        angular
          .element(
            document.querySelectorAll(".trackingTimePlotArea .alertElement img")
          )
          .remove();
      };

      playbackOverlays.createAlertTimeline = function(positionDatetime) {
        for (var i = 0, len = playbackOverlays.alerts.length; i < len; i++) {
          var element = playbackOverlays.alerts[i];
          var alertElem = angular.element(
            document.querySelectorAll("#alert" + element.id + " img")
          );
          if (
            element.start_time <= positionDatetime &&
            positionDatetime <= element.end_time &&
            alertElem.length <= 0
          ) {
            playbackOverlays.timelineOverspeedAlertEl = angular.element(
              document.querySelectorAll("#alert" + element.id)
            );
            playbackOverlays.timelineOverspeedAlertEl.append(
              '<img class="icon ' +
                cmnSvc.getAlertIcon(element.type) +
                '" src="' +
                SDMS.basePath +
                "/ng-assets/mapIcons/alertIcons/" +
                cmnSvc.getAlertIcon(element.type) +
                '.svg"/>'
            );
            setPosition(
              playbackOverlays.timelineOverspeedAlertEl,
              element.start_time
            );

            //Plotting alert icon on Map
            var point = new ol.Feature({
              plotType: "alertPoint",
              plotId: "alertPoint" + element.id,
              geometry: new ol.geom.Point(
                ol.proj.transform(
                  [
                    Number(Number(element.start_longitude).toFixed(6)),
                    Number(Number(element.start_latitude).toFixed(6))
                  ],
                  "EPSG:4326",
                  "EPSG:3414"
                )
              )
            });

            var tooltip = "";
            tooltip += "" + element.name + "<br/>";
            tooltip +=
              "Generated On: " +
              moment(cmnSvc.getEpochTimeInMs(element.start_time), "x").format(
                "YYYY-MM-DD HH:mm"
              ) +
              "<br/>";
            tooltip +=
              Number(element.start_latitude)
                .toFixed(4)
                .toString() +
              ", " +
              Number(element.start_longitude)
                .toFixed(4)
                .toString() +
              "<br/>";
            point.set("tooltip", tooltip);

            point.setStyle(playbackOverlays.alertStyle(element.type));
            alertIconLayer.getSource().addFeature(point);
          }
        }
      };

      playbackOverlays.deleteAlertTimeline = function(
        positionDatetime,
        featureList
      ) {
        for (var i = 0, len = playbackOverlays.alerts.length; i < len; i++) {
          var element = playbackOverlays.alerts[i];
          if (
            element.start_time <= positionDatetime &&
            positionDatetime <= element.end_time
          ) {
            featureList.forEach(function(feature) {
              if (feature.get("plotId") == "alertPoint" + element.id) {
                alertIconLayer.getSource().removeFeature(feature);
              }
            });

            var existingAlert = angular.element(
              document.querySelectorAll("#alert" + element.id + "")
            );
            existingAlert.empty();
          }
        }
      };
    }

    /**
     * @private
     * @ngdoc method
     * @name trackingHistoryController#resetPlaybackValues
     *
     * @description
     * This will reset playback values, map zoom level, along with removal of timeline progress and tracks.
     */
    function resetPlaybackValues() {
      vm.showTrackSummary = true;
      vm.trackDetails = {};

      vm.isPlaying = false;
      vm.isPaused = false;
      playbackOverlays.i = 0;
      playbackOverlays.j = 0;
      playbackOverlays.trackIndex = 0;
      playbackOverlays.colorIndex = 0;
      playbackOverlays.intervalTimeOut = vm.playbackSpeedOptn[1].id;
      $interval.cancel(playbackOverlays.interval);

      if (!!vm.details) {
        vm.map.getLayers().forEach(function(layer) {
          if (!!layer.get("trackId")) {
            layer.getSource().clear();
          }

          if (!!layer.get("alertId")) {
            layer.getSource().clear();
          }

          if (layer.get("name") == "latLongPlot") {
            vm.map.removeLayer(layer);
          }

          if (layer.get("name") == "lastPositionLayer") {
            vm.map.removeLayer(layer);
          }
        });
        vm.map.removeOverlay(animationOverlay);
        mapPlot(vm.details.tracks);
        if (cmnSvc.isObjPresent(vm.details.lastKnownPosition)) {
          plotLastPosition(vm.details.lastKnownPosition);
        }
      }

      //Removes timeline progress element
      if (
        !!playbackOverlays.timelineAlertEl &&
        playbackOverlays.timelineAlertEl.length > 0
      ) {
        playbackOverlays.timelineAlertEl.remove();
      }

      //Reset Track
      if (!!vm.details && !!vm.details.tracks) {
        for (var i = 0, len = vm.details.tracks.length; i < len; i++) {
          var el = vm.details.tracks[i];
          var trackPlotAreaById = angular.element(
            document.querySelector("#track" + el.trackId)
          );
          if (trackPlotAreaById.length > 0) {
            playbackOverlays.createTimeline(
              trackPlotAreaById,
              el.start_ts,
              el.end_ts
            );
          } else {
            createTrackElement(
              el.start_ts,
              el.end_ts,
              el.trackId,
              setOfColors[el.colorIndex],
              angular.element(document.querySelector(".trackingTimePlotArea"))
            );
          }
        }
      }

      //Reset Alerts section
      var trackEl = angular.element(
        document.querySelectorAll(".trackingTimePlotArea")
      );
      if (!!vm.details && !!vm.details.alerts) {
        playbackOverlays.alerts = angular.copy(vm.details.alerts);
        for (var i = 0, len = playbackOverlays.alerts.length; i < len; i++) {
          var element = playbackOverlays.alerts[i];
          if (
            cmnSvc.isValidLonLat(
              element.start_longitude,
              element.start_latitude
            )
          ) {
            createAlertElement(
              element.start_time,
              element.id,
              element.type,
              trackEl
            );

            //Adding alert icon on map
            var point = new ol.Feature({
              plotType: "alertPoint",
              plotId: "alertPoint" + element.id,
              geometry: new ol.geom.Point(
                ol.proj.transform(
                  [
                    Number(Number(element.start_longitude).toFixed(6)),
                    Number(Number(element.start_latitude).toFixed(6))
                  ],
                  "EPSG:4326",
                  "EPSG:3414"
                )
              )
            });

            var tooltip = "";
            tooltip += "<strong>alert #" + element.id + "</strong><br/>";
            tooltip += "<strong>type: </strong>" + element.name + "<br/>";
            tooltip +=
              "<strong>time: </strong>" +
              moment(cmnSvc.getEpochTimeInMs(element.start_time), "x").format(
                "HH:mm"
              ) +
              "<br/>";
            point.set("tooltip", tooltip);

            point.setStyle(playbackOverlays.alertStyle(element.type));
            alertIconLayer.getSource().addFeature(point);
          }
        }
      }

      //Remove timeline progress marker
      /*if (!!playbackOverlays.timelineEl && playbackOverlays.timelineEl.length > 0) {
                playbackOverlays.timelineEl.forEach(function (el) {
                    el.removeClass('timelineProgress');
                });
            }*/
      vm.speedOptn = vm.playbackSpeedOptn[1].id;
      vm.playback = {
        lat: "--",
        lon: "--",
        time: "--"
      };

      $timeout(function() {
        vm.map.getView().setZoom(DEFAULT_ZOOM);
        vm.map
          .getView()
          .setCenter(
            ol.proj.transform([SG_LONG, SG_LAT], "EPSG:4326", "EPSG:3414")
          );
        resizeMap();
      });
    }

    /**
     * @private
     * @ngdoc method
     * @name trackingHistoryController#initTooltip
     *
     * @description
     * Initializes tooltip to show on hover
     */
    function initTooltip() {
      var overlay = new ol.Overlay({
        element: document.getElementById("tooltip"),
        positioning: "bottom-left"
      });
      overlay.setMap(vm.map);
      vm.map.on("pointermove", function(e) {
        var feature = vm.map.forEachFeatureAtPixel(e.pixel, function(
          featureAtPixel
        ) {
          overlay.setPosition(e.coordinate);
          overlay.getElement().innerHTML = featureAtPixel.get("tooltip");
          return featureAtPixel;
        });
        overlay.getElement().style.display =
          cmnSvc.isObjPresent(feature) &&
          cmnSvc.isObjPresent(feature.get("tooltip"))
            ? ""
            : "none";
        document.body.style.cursor = cmnSvc.isObjPresent(feature)
          ? "pointer"
          : "";
      });
    }

    /**
     * @private
     * @ngdoc method
     * @name trackingHistoryController#watchOnFilter
     *
     * @description
     * This function initiate watch on date asset type dropdown to populate asset dropdown list
     */
    function watchOnFilter() {
      $scope.$watch("vm.filterObj.date.val", function(newValue) {
        if (newValue == "" || newValue == null) {
          vm.filterObj.assetType.val = null;
          vm.filterObj.assetType.isDisable = true;
        } else {
          if (!cmnSvc.validateDateTimeFormat(newValue, "YYYY-MM-DD")) {
            vm.isDateInvalid = true;
            vm.isFutureDate = false;
            vm.filterObj.assetType.val = null;
            vm.filterObj.assetType.isDisable = true;
          } else if (moment().isBefore(newValue, "YYYY-MM-DD")) {
            vm.isDateInvalid = false;
            vm.isFutureDate = true;
            vm.filterObj.assetType.val = null;
            vm.filterObj.assetType.isDisable = true;
          } else {
            vm.isDateInvalid = false;
            vm.isFutureDate = false;
            vm.filterObj.assetType.isDisable = false;
          }
        }
        vm.details = {};
        vm.foLists = [];
        stopTrackPlay();
        plotTimeLine();
        mapPlot();
        initializePlaybackOverlays();
      });
      $scope.$watch("vm.filterObj.assetType.val", function(newValue) {
        if (newValue == "" || newValue == null) {
          vm.filterObj.assetGroup.val = null;
          vm.filterObj.assetGroup.list = [];
          vm.filterObj.assetGroup.isDisable = true;
          vm.filterObj.asset.val = null;
          vm.filterObj.asset.list = [];
          vm.filterObj.asset.isDisable = true;
        } else {
          vm.filterObj.assetGroup.isDisable = false;
          vm.filterObj.asset.isDisable = false;
          vm.filterObj.assetGroup.val = null;
          vm.filterObj.assetGroup.list = [];
          vm.filterObj.asset.val = null;
          vm.filterObj.asset.list = [];
          var reqObj = {
            date: vm.filterObj.date.val,
            asset_type: vm.filterObj.assetType.val,
            tag_id: vm.filterObj.assetGroup.val,
            include_deleted: true,
            fields: "id,name,deleted_at"
          };
          var listOfProps = ["id", "name", "deleted_at"];
          cmnSvc.loadingMode(true);
          svc.getAssetsForTrackHistory(reqObj, listOfProps).then(
            function(rs) {
              vm.filterObj.asset.list = rs;
            },
            function(err) {
              var dataObj = {
                msgList: [JSON.stringify(err.message)],
                okBtn: function() {}
              };
              cmnSvc.openModal("error", undefined, dataObj);
            }
          );
          svc.getTagsForAssetType(reqObj).then(
            function(rs) {
              cmnSvc.loadingMode(false);
              vm.filterObj.assetGroup.list = rs;
            },
            function(err) {
              cmnSvc.loadingMode(false);
            }
          );
        }
        vm.details = {};
        vm.foLists = [];
        stopTrackPlay();
        plotTimeLine();
        mapPlot();
        initializePlaybackOverlays();
      });
      $scope.$watch("vm.filterObj.assetGroup.val", function(newValue) {
        var reqObj = {
          date: vm.filterObj.date.val,
          asset_type: vm.filterObj.assetType.val,
          tag_id: vm.filterObj.assetGroup.val,
          include_deleted: true,
          fields: "id,name,deleted_at"
        };
        var listOfProps = ["id", "name", "deleted_at"];
        svc.getAssetsForTrackHistory(reqObj, listOfProps).then(
          function(rs) {
            vm.filterObj.asset.list = rs;
          },
          function(err) {
            var dataObj = {
              msgList: [JSON.stringify(err.message)],
              okBtn: function() {}
            };
            cmnSvc.openModal("error", undefined, dataObj);
          }
        );
      });
      $scope.$watch("vm.filterObj.asset.val", function(newValue) {
        vm.details = {};
        vm.foLists = [];
        vm.trackDetails = {};
        stopTrackPlay();
        plotTimeLine();
        mapPlot();
        initializePlaybackOverlays();
      });
    }

    /**
     * @private
     * @ngdoc method
     * @name trackingHistoryController#init
     *
     * @description
     * Initialization function for `trackingHistoryController`.
     * initiate map and timeline also add watch event.
     */
    function init() {
      watchOnFilter();
      plotTimeLine();
      mapPlot();
      initializePlaybackOverlays();
      initTooltip();
      var stopBaseLayerModeWatcher = $scope.$watch(
        "vm.baseLayerMode",
        function(newValue, oldValue) {
          if (!angular.equals(newValue, oldValue)) {
            baseLayer.setSource(cmnSvc.getMapBaseLayer(vm.baseLayerMode));
          }
        },
        true
      );
    }

    init();

    //Once the controller is destroyed, the underlying interval will be removed.
    $scope.$on("$destroy", function() {
      if (playbackOverlays.interval) {
        $interval.cancel(playbackOverlays.interval);
      }
    });
  }
})();
