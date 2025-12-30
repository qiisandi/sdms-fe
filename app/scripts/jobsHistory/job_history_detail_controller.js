(function() {
  "use strict";

  angular
    .module("history")
    .controller("jobHistoryDetailController", jobHistoryDetailController);

  jobHistoryDetailController.$inject = [
    "eventsService",
    "jobsService",
    "$stateParams",
    "$timeout",
    "rootService",
    "$scope",
    "commonService",
    "jobsHistoryService",
    "ModalFactory",
    "configHelper",
    "$interval",
    "$translate",
    "translationHelper",
    "$rootScope"
  ];

  function jobHistoryDetailController(
    eventsService,
    jobsService,
    $stateParams,
    $timeout,
    rootService,
    $scope,
    commonService,
    jobsHistoryService,
    ModalFactory,
    configHelper,
    $interval,
    $translate,
    translationHelper,
    $rootScope
  ) {
    var vm = this;
    vm.exportTrackHistory = exportTrackHistory;
    vm.playTrack = playTrack;
    vm.pauseTrackPlay = pauseTrackPlay;
    vm.resumeTrackPlay = resumeTrackPlay;
    vm.stopTrackPlay = stopTrackPlay;
    vm.playbackSpeedChange = playbackSpeedChange;
    vm.playFastForward = playFastForward;
    vm.playFastBackward = playFastBackward;

    /* ======================================== Var ==================================================== */
    const SG_LONG = 103.828733,
      SG_LAT = 1.344011;
    var currentLangObj = translationHelper.getTranslationType($translate.use());
    const DEFAULT_ZOOM = 0;
    const MAX_ZOOM = 15;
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
              cmnSvc.getAlertIcon(alertType) +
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
    var latLongLayer;
    var alertIconLayer = new ol.layer.Vector({
      name: "alertLayer",
      alertId: "1",
      source: new ol.source.Vector()
    });
    var setOfColors = [
      "#7fffd4",
      "#ff6347",
      "#87cefa",
      "#ff00ff",
      "#f0b75b",
      "#ffda64"
    ];
    var mapEl = angular.element(document.querySelector("#map"));
    var timeLineObj = {
      start: 0,
      end: 23,
      total: 24
    };

    /* ======================================== Services =============================================== */
    var svc = jobsHistoryService;
    var cmnSvc = commonService;
    var rootSvc = rootService;
    var jobSvc = jobsService;
    var evntSvc = eventsService;

    /* ======================================== Public Methods ========================================= */
    function exportTrackHistory() {
      if (
        cmnSvc.isObjPresent(vm.job.alerts) ||
        cmnSvc.isObjPresent(vm.job.tracks)
      ) {
        var obj = formatDataForCsv(vm.job);
        cmnSvc.exportCSVFile({
          data: obj,
          fileName: "JobHistory"
        });
      } else {
        var dataObj = {
          msgList: [currentLangObj.NOTIFICATIONS.NO_DATA_TO_DOWNLOAD]
        };
        cmnSvc.openModal("information", undefined, dataObj);
      }
    }

    function playTrack() {
      var tracks = angular.copy(vm.job.tracks);
      vm.isPlaying = true;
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
              animationOverlay.setPosition(undefined);
              resetPlaybackValues();
              return;
            }

            //Create track element based on track id
            var trackPlotArea = angular.element(
              document.querySelector(".historyTrackingTimePlotArea")
            );
            var trackPlotAreaById = angular.element(
              document.querySelector(
                "#track" + tracks[playbackOverlays.trackIndex].trackId
              )
            );
            if (trackPlotAreaById.length == 0) {
              createTrackElement(
                tracks[playbackOverlays.trackIndex].drive_ts,
                tracks[playbackOverlays.trackIndex].drive_ts,
                tracks[playbackOverlays.trackIndex].trackId,
                trackPlotArea
              );
            }

            //timeline draw
            playbackOverlays.createTimeline(
              trackPlotAreaById,
              tracks[playbackOverlays.trackIndex].drive_ts,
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
                color: setOfColors[playbackOverlays.colorIndex],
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
                plotType: "trackPoint" + latLon.id,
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
              playbackOverlays.colorIndex = 0;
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

    function pauseTrackPlay() {
      vm.isPaused = true;
    }

    function resumeTrackPlay() {
      vm.isPaused = false;
    }

    function stopTrackPlay() {
      resetPlaybackValues();

      vm.map.getLayers().forEach(function(layer) {
        if (!!layer.get("trackId")) {
          layer.getSource().clear();
        }
      });
      vm.map.removeOverlay(animationOverlay);
      mapPlot(vm.job);
    }

    function playbackSpeedChange() {
      $interval.cancel(playbackOverlays.interval);
      playbackOverlays.intervalTimeOut = vm.speedOptn;
      playbackOverlays.interval = $interval(
        playbackOverlays.animation,
        playbackOverlays.intervalTimeOut
      );
    }

    function playFastForward() {
      if (vm.isPlaying) {
        var vectorLayers = [],
          index,
          latLon;
        $interval.cancel(playbackOverlays.interval);
        var tracks = angular.copy(vm.job.tracks);
        var style = new ol.style.Style({
          image: new ol.style.Icon({
            color: setOfColors[playbackOverlays.colorIndex],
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
                plotType: "trackPoint" + latLon.id,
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
        var vectorLayers = new ol.layer.Group({
          name: "latLongPlot",
          layers: vectorLayers
        });
        vm.map.addLayer(vectorLayers);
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
            tracks[playbackOverlays.trackIndex].drive_ts,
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
          playbackOverlays.colorIndex = 0;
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

    function playFastBackward() {
      if (vm.isPlaying) {
        var vectorLayers = [],
          index,
          latLon;
        $interval.cancel(playbackOverlays.interval);
        var tracks = angular.copy(vm.job.tracks);
        var style = new ol.style.Style({
          image: new ol.style.Icon({
            color: setOfColors[playbackOverlays.colorIndex],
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
              if (feature.get("plotType") == "trackPoint" + trackLatLon.id) {
                latLongLayer.getSource().removeFeature(feature);
              }
            });

            //alert delete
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
          tracks[playbackOverlays.trackIndex].drive_ts,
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

    /* ======================================== Private Methods ======================================== */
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
        "JOB NO",
        "JOB CODE",
        "JOB NAME",
        "JOB EVENT (START DRIVE)",
        "JOB EVENT (START ENF)",
        "JOB EVENT (END ENF)",
        "LOCATION ID",
        "LOCATION NAME",
        "ALERT ID",
        "ALERT NAME",
        "ALERT TYPE"
      ]);

      var alertArray = angular.copy(obj.alerts);

      for (var i = 0; i < obj.tracks.length; i++) {
        var track = obj.tracks[i];
        for (var j = 0; j < track.latLong.length; j++) {
          var latLong = track.latLong[j];
          var alerts = cmnSvc.getFilteredTimeArray(
            alertArray,
            "start_time",
            latLong.datetime
          ); // latlong being in miliseconds

          if (alerts.length > 0) {
            for (var alertIndex = 0; alertIndex < alerts.length; alertIndex++) {
              var alert = alerts[alertIndex];
              rObj.push([
                obj.assetExternalId, //mev.efe_id//"ASSET ID",
                latLong.id, //"POS ID",
                alert.start_latitude, //"POS LAT",
                alert.start_longitude, //"POS LONG",
                moment(cmnSvc.getEpochTimeInMs(alert.start_time)).format(
                  "YYYY-MM-DD HH:mm:ss"
                ), //"POS DATE TIME",
                latLong.speed, //"POS SPEED",
                latLong.bearing, //"POS BEARING",
                latLong.engineStatus, //"POS ENGINE",
                obj.id,
                obj.jobCode, //job.code,//"JOB ID",
                obj.name, //"JOB NAME",
                obj.driveStartedAt, //"JOB EVENT (START DRIVE)",
                obj.realEnforcementStart, //"JOB EVENT (START ENF)",
                obj.realEnforcementEnd, //"JOB EVENT (END ENF)",
                obj.location.id, //"LOCATION ID",
                obj.location.name, //"LOCATION NAME",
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
              obj.id, //job.code,//"JOB ID",
              obj.jobCode, //job.code,//"JOB ID",
              obj.name, //"JOB NAME",
              obj.driveStartedAt, //"JOB EVENT (START DRIVE)",
              obj.realEnforcementStart, //"JOB EVENT (START ENF)",
              obj.realEnforcementEnd, //"JOB EVENT (END ENF)",
              obj.location.id, //"LOCATION ID",
              obj.location.name, //"LOCATION NAME",
              "", //"ALERT ID",
              "", //"ALERT NAME",
              "" //"ALERT TYPE"
            ]);
          }
        }
      }

      // For alerts which didn't match with lat lon - track timestamp, instead of pushing the content arbitarily
      // adding the content to end of content. #75015
      for (var i = 0; i < alertArray.length; i++) {
        var alert = alertArray[i];
        var latLong = track.latLong[track.latLong.length - 1];
        rObj.push([
          obj.assetExternalId, //mev.efe_id//"ASSET ID",
          latLong.id, //"POS ID",
          alert.start_latitude, //"POS LAT",
          alert.start_longitude, //"POS LONG",
          moment(cmnSvc.getEpochTimeInMs(alert.start_time)).format(
            "YYYY-MM-DD HH:mm:ss"
          ), //"POS DATE TIME",
          latLong.speed, //"POS SPEED",
          latLong.bearing, //"POS BEARING",
          latLong.engineStatus, //"POS ENGINE",
          obj.id,
          obj.jobCode, //job.code,//"JOB ID",
          obj.name, //"JOB NAME",
          obj.driveStartedAt, //"JOB EVENT (START DRIVE)",
          obj.realEnforcementStart, //"JOB EVENT (START ENF)",
          obj.realEnforcementEnd, //"JOB EVENT (END ENF)",
          obj.location.id, //"LOCATION ID",
          obj.location.name, //"LOCATION NAME",
          alert.id, //"ALERT ID",
          alert.name, //"ALERT NAME",
          alert.type //"ALERT TYPE"
        ]);
      }

      return rObj;
    }

    function plotTimeLine(data, domId) {
      domId = domId || "timelinePlot";
      var mainDom = $("#" + domId);
      mainDom.empty();
      var headPart = createHeaderElement();
      var plotArea = $(document.createElement("div"));
      plotArea.addClass("flexAcross historyTrackingTimePlotArea");

      mainDom.addClass("timelineContainer");
      mainDom.append(headPart);
      mainDom.append(plotArea);

      if (data && data.tracks) {
        for (var i = 0; i < data.tracks.length; i++) {
          var track = data.tracks[i];
          createTrackElement(
            track.drive_ts,
            track.end_ts,
            track.trackId,
            plotArea
          );
        }
      }

      if (data && data.alerts) {
        for (var i = 0; i < data.alerts.length; i++) {
          var alert = data.alerts[i];
          if (
            cmnSvc.isValidLonLat(alert.start_longitude, alert.start_latitude)
          ) {
            createAlertElement(
              alert.start_time,
              alert.id,
              alert.type,
              plotArea
            );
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
            alertIconLayer.setZIndex(99);
            alertIconLayer.getSource().addFeature(point);
          }
        }
        vm.map.addLayer(alertIconLayer);
      }

      //Plot job location
      if (
        cmnSvc.isObjPresent(data.location) &&
        cmnSvc.isValidLonLat(data.location.longitude, data.location.latitude)
      ) {
        var jobsLayerVector = new ol.layer.Vector({
          source: new ol.source.Vector()
        });
        var geometry = new ol.geom.Point(
          ol.proj.transform(
            [
              Number(Number(data.location.longitude).toFixed(6)),
              Number(Number(data.location.latitude).toFixed(6))
            ],
            "EPSG:4326",
            "EPSG:3414"
          )
        );
        var jobFeature = new ol.Feature({
          geometry: geometry
        });
        jobFeature.set("featureType", "job");
        jobFeature.set("id", data.id);
        jobFeature.set("name", data.name);
        jobFeature.set("jobStatusName", data.jobStatus.name);
        jobFeature.setStyle(
          new ol.style.Style({
            image: new ol.style.Icon({
              src:
              SDMS.basePath +
                "/ng-assets/mapIcons/job_" +
                data.jobStatus.name.toLowerCase() +
                ".svg",
              anchor: [0.4, 0.5],
              imgSize: [30, 24]
            })
          })
        );
        jobsLayerVector.getSource().addFeature(jobFeature);
        jobsLayerVector.setZIndex(99);
        vm.map.addLayer(jobsLayerVector);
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

    function setWidth(elem, sTs, eTs) {
      try {
        var timeDiff = moment.unix(eTs).diff(moment.unix(sTs), "seconds");
        var percentage = (timeDiff * 100) / (timeLineObj.total * 60 * 60);
        elem.css("width", percentage + "%");
      } catch (e) {}
    }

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

    function createTrackElement(sTs, eTs, id, plotArea) {
      var trackElement = $(document.createElement("div"));
      trackElement.addClass("trackElement");
      trackElement.attr("id", "track" + id);
      $(trackElement).css("background-color", setOfColors[0]);
      trackElement.data("sTs", sTs);
      trackElement.data("eTs", eTs);
      trackElement.data("type", "trackElement");

      setWidth(trackElement, sTs, eTs);
      setPosition(trackElement, sTs);
      plotArea.append(trackElement);
    }

    function createAlertElement(ts, id, type, plotArea) {
      var alertElement = $(document.createElement("div"));
      alertElement.addClass("alertElement " + type);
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

    function mapPlot(job) {
      var tracks = job.tracks;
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

        setTimeout(function() {
          vm.map.updateSize();
        }, 200);
      }
      vm.map.getLayers().forEach(function(layer) {
        if (layer.get("name") == "latLongPlot") {
          vm.map.removeLayer(layer);
        }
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

      var colorIndex = 0;
      var vectorLayers = [];

      if (tracks) {
        for (var i = 0; i < tracks.length; i++) {
          colorIndex = 0;
          var style = new ol.style.Style({
            image: new ol.style.Icon({
              color: setOfColors[colorIndex],
              scale: 0.5,
              opacity: 0.6,
              crossOrigin: "anonymous",
              anchor: [0.25, 0.35],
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
    }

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
            document.querySelectorAll(
              ".historyTrackingTimePlotArea .trackElement"
            )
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
          document.querySelectorAll(
            ".historyTrackingTimePlotArea .alertElement"
          )
        );
        angular
          .element(
            document.querySelectorAll(
              ".historyTrackingTimePlotArea .alertElement img"
            )
          )
          .remove();
      };
      playbackOverlays.createAlertTimeline = function(positionDatetime) {
        playbackOverlays.alerts.forEach(function(element, index) {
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
            vm.map.addLayer(alertIconLayer);
          }
        });
      };

      playbackOverlays.deleteAlertTimeline = function(
        positionDatetime,
        featureList
      ) {
        playbackOverlays.alerts.forEach(function(element, index) {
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
        });
      };
    }

    function resetPlaybackValues() {
      vm.map.getView().setZoom(DEFAULT_ZOOM);
      vm.isPlaying = false;
      vm.isPaused = false;
      playbackOverlays.i = 0;
      playbackOverlays.j = 0;
      playbackOverlays.trackIndex = 0;
      playbackOverlays.colorIndex = 0;
      playbackOverlays.intervalTimeOut = vm.playbackSpeedOptn[1].id;
      $interval.cancel(playbackOverlays.interval);

      if (
        !!playbackOverlays.timelineAlertEl &&
        playbackOverlays.timelineAlertEl.length > 0
      ) {
        playbackOverlays.timelineAlertEl.remove();
      }
      //Reset Track
      if (!!vm.job && !!vm.job.tracks) {
        for (var index = 0, len = vm.job.tracks.length; index < len; index++) {
          var el = vm.job.tracks[index];
          var trackPlotAreaById = angular.element(
            document.querySelector("#track" + el.trackId)
          );
          if (trackPlotAreaById.length > 0) {
            playbackOverlays.createTimeline(
              trackPlotAreaById,
              el.drive_ts,
              el.end_ts
            );
          } else {
            createTrackElement(
              el.drive_ts,
              el.end_ts,
              el.trackId,
              angular.element(
                document.querySelector(".historyTrackingTimePlotArea")
              )
            );
          }
        }
      }
      //Reset Alerts section
      var trackEl = angular.element(
        document.querySelectorAll(".historyTrackingTimePlotArea")
      );
      if (!!vm.job && !!vm.job.alerts) {
        playbackOverlays.alerts = angular.copy(vm.job.alerts);
        for (
          var index = 0, len = playbackOverlays.alerts.length;
          index < len;
          index++
        ) {
          var element = playbackOverlays.alerts[index];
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
          vm.map.addLayer(alertIconLayer);
        }
      }
      //Remove timeline progress marker
      /*if (!!playbackOverlays.timelineEl && playbackOverlays.timelineEl.length > 0) {
              playbackOverlays.timelineEl.forEach(function (el) {
                  el.removeClass('timelineProgress');
              })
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
      });
    }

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

    function init() {
      var stateParamProcessed = Number($stateParams.dataId);
      var obj = {
        lbl: "Job History #" + stateParamProcessed,
        dataId: stateParamProcessed
      };
      evntSvc.event_stateModified(5, obj);

      cmnSvc.loadingMode(true);
      svc
        .getJobHistorySvc({
          job_id: stateParamProcessed
        })
        .then(
          function(rs) {
            cmnSvc.loadingMode(false);
            vm.job = rs;
            if (
              rs.driveStartedAt &&
              rs.realEnforcementEnd &&
              rs.driveStartedAt != "--" &&
              rs.realEnforcementEnd != "--"
            ) {
              timeLineObj.start = Number(
                rs.driveStartedAt.substr(0, rs.driveStartedAt.indexOf(":"))
              );
              timeLineObj.end = Number(
                rs.realEnforcementEnd.substr(
                  0,
                  rs.realEnforcementEnd.indexOf(":")
                )
              );
              timeLineObj.total = Number(
                timeLineObj.end - timeLineObj.start + 1
              );
            } else {
              timeLineObj.start = 0;
              timeLineObj.end = 23;
              timeLineObj.total = 24;
            }
            mapPlot(vm.job);
            stopTrackPlay(); //Stop track play
            plotTimeLine(vm.job);
            initializePlaybackOverlays();
            initTooltip();

            playbackOverlays.alerts = angular.copy(vm.job.alerts);
            if (
              cmnSvc.isObjPresent(vm.job.tracks) &&
              cmnSvc.isObjPresent(vm.job.tracks[0].latLong)
            ) {
              vm.isPlayEnabled = true;
              playbackOverlays.totalTracks = vm.job.tracks.length;
            } else {
              vm.isPlayEnabled = false;
              playbackOverlays.totalTracks = 0;
            }
          },
          function(err) {
            cmnSvc.loadingMode(false);
            var dataObj = {
              msgList: [JSON.parse(JSON.stringify(err.message))],
              okBtn: function() {
                rootSvc.goToPage(
                  "root.history.jobsHistory",
                  undefined,
                  undefined,
                  undefined,
                  undefined,
                  false
                );
              }
            };
            cmnSvc.openModal("error", undefined, dataObj);
          }
        );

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
