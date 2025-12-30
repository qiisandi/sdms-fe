/**
 * @ngdoc directive
 * @name tsMapMultipleShapes
 * @module directives
 *
 * @requires $timeout
 * @requires commonService
 * @requires configHelper
 * @requires $compile
 *
 * @restrict A
 * @scope
 * @param {Boolean} zoomIn Contains true or false value to denote whether the map is to be zoomed in or not
 * @param {string} geometryObjPoly Contains coordinates for the polygon to draw on the map
 * @param {string} geometryObjPoint Contains coordinates for the point to draw on the map
 *
 * @description
 * This directive supports drawing and display of points on a map.
 *
 * @usage
 *
 * ### How to use
 * The directive has to be configured with these pre-determined scope values corresponding to the page where the directive is to be shown.
 * e.g - `<div id="#" class="map" ts-map-shapes zoom-in="true" geometry-obj-poly="polygonCoordinateInfo" geometry-obj-point="pointCoordinateInfo"></div>`
 **/
(function() {
  "use strict";

  angular
    .module("directives")
    .directive("tsMapMultipleShapes", tsMapMultipleShapes);

  tsMapMultipleShapes.$inject = [
    "$timeout",
    "commonService",
    "configHelper",
    "$compile"
  ];

  /**
   * @ngdoc method
   * @name tsMapMultipleShapes#tsMapMultipleShapes
   *
   * @param {service} $timeout AngularJS's wrapper for `window.setTimeout`
   * @param {service} commonService Contains common utility service functions.
   * @param {service} configHelper Contains the configuration related to static data required for map like location types and job statuses
   *
   * @description
   * Defines the attribute directive `tsMapMultipleShapes` to show the map and display/draw a point and polygon on a map
   *
   * @returns {Object} Object containing the directive definition for `tsMapMultipleShapes`
   */
  function tsMapMultipleShapes(
    $timeout,
    commonService,
    configHelper,
    $compile
  ) {
    return {
      restrict: "A",
      scope: {
        zoomIn: "=?",
        geometryObjPoly: "=?",
        geometryObjPoint: "=?"
      },
      link: function(scope, element, attr) {
        /* ======================================== Constants ================================================ */
        const SG_CENTER_LONGITUDE = 103.828733;
        const SG_CENTER_LATITUDE = 1.344011;
        const DEFAULT_ZOOM = 0;

        /* ======================================== Var ==================================================== */
        var polygonLayer, pointLayer, draw, ring, modeFeature;
        var mapUniqueId = attr.id;
        var mapStyleObj = new ol.style.Style({
          image: new ol.style.Icon({
            src: SDMS.basePath + "/ng-assets/mapIcons/depot.svg",
            anchor: [0.5, 0.5],
            imgSize: [24, 24]
          })
        });
        var baseLayer = new ol.layer.Tile({
          title: "OSM",
          type: "base",
          visible: true,
          projection: commonService.projection3414,
          source: commonService.getMapBaseLayer(scope.baseLayerMode)
        });

        scope.baseLayerMode = "day";
        scope["container_" + mapUniqueId] = document.getElementById(
          mapUniqueId
        );
        scope.mapCenter = [SG_CENTER_LONGITUDE, SG_CENTER_LATITUDE];

        scope.view = new ol.View({
          projection: commonService.projection3414,
          resolutions: configHelper.map.resolutions,
          zoom: DEFAULT_ZOOM,
          minZoom: configHelper.map.minZoom,
          maxZoom: configHelper.map.maxZoom
        });

        /* ======================================== Services =============================================== */
        var cmnSvc = commonService;

        /* ======================================== Public Methods ========================================= */

        /* ======================================== Private Methods ======================================== */

        /**
         * @private
         * @ngdoc event
         * @name tsMapMultipleShapes#update_zone_info
         * @eventOf tsNewAssetForm
         * @eventType broadcast on scope
         *
         * @description
         * For use with zone polygon in MEV edit view.
         * Checks the map id and clears the map state and calls `drawPolygonInfo()` method with geometry data to plot the zone information.
         */
        scope.$on("update_zone_info", function(event, data) {
          if (cmnSvc.isObjPresent(data) && !data.zoneEdit) { // #77782
            if (mapUniqueId == "zoneViewMap") {
              polygonLayer.getSource().clear();
              drawPolygonInfo(data.geometry);
            }
          }
        });

        /**
         * @private
         * @ngdoc event
         * @name tsMapMultipleShapes#update_location_info
         * @eventOf tsNewAssetForm
         * @eventType broadcast on scope
         *
         * @description
         * For use with location point in MEV edit view.
         * Checks the map id and clears the map state and calls `drawPointInfo()` method with geometry data to plot the location information.
         */
        scope.$on("update_location_info", function(event, data) {
          if (cmnSvc.isObjPresent(data)) {
            if (mapUniqueId == "zoneViewMap") {
              pointLayer.getSource().clear();
              drawPointInfo(data.geometry);
            }
          }
        });

        /**
         * @private
         * @ngdoc method
         * @name tsMapMultipleShapes#drawPointInfo
         *
         * @param {Object} geometryInfo Contains the co-ordinate information
         *
         * @description
         * It draws the co-ordinate information passed as an argument on the map.
         */
        function drawPointInfo(geometryInfo) {
          var geometryInfo = [geometryInfo.longitude, geometryInfo.latitude];
          if (
            cmnSvc.isObjPresent(geometryInfo) &&
            cmnSvc.isValidLonLat(geometryInfo[0], geometryInfo[1])
          ) {
            //Remove existing interaction
            scope["map_" + mapUniqueId].removeInteraction(draw);

            modeFeature = new ol.Feature({
              geometry: new ol.geom.Point(
                ol.proj.transform(
                  cmnSvc.convertToLongLatArray(
                    geometryInfo[0],
                    geometryInfo[1]
                  ),
                  "EPSG:4326",
                  "EPSG:3414"
                )
              )
            });

            scope.vectorSourceForPoint = new ol.source.Vector();
            scope.vectorSourceForPoint.addFeature(modeFeature);

            if (scope.zoomIn) {
              scope["map_" + mapUniqueId]
                .getView()
                .fit(
                  scope.vectorSourceForPoint.getExtent(),
                  scope["map_" + mapUniqueId].getSize()
                );
            }

            pointLayer = new ol.layer.Vector({
              source: scope.vectorSourceForPoint,
              style: mapStyleObj
            });
            scope["map_" + mapUniqueId].addLayer(pointLayer);
          }
        }

        /**
         * @private
         * @ngdoc method
         * @name tsMapMultipleShapes#drawPolygonInfo
         *
         * @param {String} geometryInfo It contains the coordinates details for the polygon to be drawn
         *
         * @description
         * It draws the existing geometry polygon information on the map.
         */
        function drawPolygonInfo(geometryInfo) {
          if (cmnSvc.isObjPresent(geometryInfo)) {
            if (geometryInfo.indexOf("POLYGON") > -1) {
              geometryInfo = cmnSvc.formatCoordsVal(geometryInfo);
            }
            if (mapUniqueId == "zoneViewMap") {
              // Draw existing polygon - zone in map below zone dropdown or special-event info in special-event form
              modeFeature = new ol.Feature({
                geometry: new ol.geom.Polygon([geometryInfo])
              });

              scope.vectorSourceForPolygon = new ol.source.Vector();
              scope.vectorSourceForPolygon.addFeature(modeFeature);
              if (scope.zoomIn) {
                scope["map_" + mapUniqueId]
                  .getView()
                  .fit(
                    scope.vectorSourceForPolygon.getExtent(),
                    scope["map_" + mapUniqueId].getSize()
                  );
              }
              polygonLayer = new ol.layer.Vector({
                source: scope.vectorSourceForPolygon,
                style: new ol.style.Style({
                  fill: new ol.style.Fill({
                    color: "rgba(47, 47, 47, 0.53)"
                  }),
                  stroke: new ol.style.Stroke({
                    color: "#0080ff",
                    width: 2
                  })
                })
              });

              scope["map_" + mapUniqueId].addLayer(polygonLayer);
            }
          }
        }

        /**
         * @private
         * @ngdoc method
         * @name tsMapMultipleShapes#setMapLayers
         *
         * @description
         * It defines the layers which will be used in our map.
         * - `baseLayer` defines the base layer as a Tile source
         * - `pointLayer` defines the layer where the point is to be drawn with appropriate style settings
         * - `polygonLayer` defines the layer where the polygon is to be drawn with appropriate style settings
         *
         * @returns {Array} Array containing the layers to be shown on the map
         */
        function setMapLayers() {
          scope.source = new ol.source.Vector({
            wrapX: false
          });

          pointLayer = new ol.layer.Vector({
            projection: cmnSvc.projection3414,
            source: scope.source,
            style: mapStyleObj
          });

          polygonLayer = new ol.layer.Vector({
            source: scope.source,
            style: new ol.style.Style({
              fill: new ol.style.Fill({
                color: "rgba(255, 255, 255, 0.2)"
              }),
              stroke: new ol.style.Stroke({
                color: "#3bdb00",
                width: 2
              })
            })
          });

          var layers = [baseLayer, pointLayer, polygonLayer];
          return layers;
        }

        /**
         * @private
         * @ngdoc method
         * @name tsMapMultipleShapes#createMap
         *
         * @description
         * It initializes the base map with config parameters.
         */
        function createMap() {
          var olmap = document.getElementById("olmap" + mapUniqueId);
          if (olmap == null) {
            angular
              .element(scope["container_" + mapUniqueId])
              .append(
                $compile(
                  "<div ng-class=\"{'night':baseLayerMode=='night'}\" id=\"olmap" +
                    mapUniqueId +
                    '" class="fill"></div>'
                )(scope)
              );

            // angular.element(scope['container_' + mapUniqueId]).append($compile(
            //     '<div class="routeProjection"><span class="routeProjectionOption mapViewMode" ng-class="{\'active\':baseLayerMode==\'night\'}" ng-click="baseLayerMode==\'day\'?baseLayerMode=\'night\':baseLayerMode=\'day\'"><svg class="icon icon-night-mode"><use xlink:href="{{::$root.iconPath(\'icon-night-mode\', false)}}"></use></svg></span></div>'
            // )(scope));
          }

          scope["map_" + mapUniqueId] = new ol.Map({
            target: "olmap" + mapUniqueId,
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
              ]),
            interactions: ol.interaction
              .defaults({
                altShiftDragRotate: false,
                dragPan: true,
                rotate: false
              })
              .extend([
                new ol.interaction.DragPan({
                  kinetic: null
                })
              ]),
            layers: [
              new ol.layer.Group({
                title: "Base maps",
                layers: setMapLayers()
              })
            ],
            view: scope.view
          });

          scope.view.setCenter(
            ol.proj.transform(scope.mapCenter, "EPSG:4326", "EPSG:3414")
          );
          scope.view.setZoom(DEFAULT_ZOOM);
        }

        /**
         * @private
         * @ngdoc method
         * @name tsMapMultipleShapes#init
         *
         * @description
         * Initialization function for `tsMapMultipleShapes` directive. It initialzes the base layer for the map.
         */
        function init() {
          createMap();
          if (cmnSvc.isObjPresent(scope.geometryObjPoint)) {
            if (mapUniqueId == "zoneViewMap") {
              pointLayer.getSource().clear();
              drawPointInfo(scope.geometryObjPoint);
            }
          }

          var stopBaseLayerModeWatcher = scope.$watch(
            "baseLayerMode",
            function(newValue, oldValue) {
              if (!angular.equals(newValue, oldValue)) {
                baseLayer.setSource(
                  cmnSvc.getMapBaseLayer(scope.baseLayerMode)
                );
              }
            },
            true
          );
        }

        init();
      }
    };
  }
})();
